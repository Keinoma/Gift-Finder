// MOTEUR DE DÉCISION v2 : score par tags + parcours en 3 phases.
//
// Socle (identique à la v1) : filtrage par contenu
//   - Chaque idée est un vecteur de tags pondérés : tags propres = 1 × poids du groupe,
//     parents hérités × 0.6 par niveau (randonnee 1 → outdoor 0.6 → sport 0.36).
//     Les tags très fréquents (ex. « Pratique et utile ») pèsent moins (pondération IDF).
//   - oui = +1, non = −0.6, indécis = 0. Préférence d'un tag = votes / (observations + 1).
//   - Score d'une idée = moyenne pondérée des préférences de ses tags (entre −1 et +1).
//
// Parcours
//   Phase 1 « ratissage »  (cartes 1 à 12) : une idée par grande famille, tirée au hasard dans
//     la famille (échantillonnage stratifié), en variant aussi les styles.
//   Phase 2 « approfondissement » : Thompson sampling (bandit manchot). Chaque famille puis
//     chaque sous-thème a une loi Beta(1 + oui, 1 + non) ; on tire un nombre dans chaque loi et
//     on creuse celui qui sort le plus haut. Les familles qui plaisent sortent souvent, les
//     autres gardent une chance (exploration naturelle). Dans le sous-thème choisi, on montre
//     la meilleure idée selon le score, en évitant de répéter le thème précis de la carte d'avant.
//   Phase 3 « départage » (4 cartes) : commence quand le top 5 ne bouge plus depuis 4 réponses
//     (ou au plus tard à la carte 27). On montre l'idée dont la réponse changerait le plus le
//     top 5 (gain d'information, comme dans Akinator / le jeu des 20 questions).
//   Bouton « dévoiler maintenant » : dès la carte 5, on peut voir les résultats avec les
//     réponses déjà données, puis reprendre l'affinage si on veut.
//   Résultats : meilleurs scores parmi toutes les idées non rejetées (les coups de cœur sont
//     autorisés, 2 au maximum), diversifiés (MMR), + 1 idée « surprise » hors des thèmes dominants.
//
// Entrées communes :
//   answers : [{ ideaId, value: "yes" | "no" | "undecided" }]   (voir results.js)
//   data    : window.GF_DATA = { tags, ideas }                    (voir data.js / tags.js)

window.Decision = (function () {

  const CONFIG = {
    SWEEP_ROUNDS: 12,      // phase 1 : nombre de cartes de ratissage
    DUEL_FROM: 16,         // la phase 3 ne peut pas commencer avant cette carte
    DUEL_ROUNDS: 4,        // phase 3 : nombre de cartes de départage
    MAX_IDEAS: 30,         // jamais plus de cartes
    REVEAL_FROM: 5,        // le bouton latéral « dévoiler maintenant » apparaît à partir de là
    EXPECTED_END: 26,      // nombre de cartes typique d'une session (simulation), pour estimer le reste
    STABLE_WINDOW: 4,      // top 5 considéré stable s'il a peu bougé depuis 4 réponses...
    STABLE_OVERLAP: 3,     // ... (au moins 3 idées communes sur 5)
    STABLE_MIN_YES: 3,     // et au moins 3 « oui » au total
    EXPLORE_RATE: 0.1,     // phase 2 : part de cartes prises au hasard dans une famille jamais aimée
    VOTE: { yes: 1, no: -0.6, undecided: 0 },
    ARM_UNDECIDED: 0.3,    // pour les lois Beta : un « indécis » compte 0.3 oui + 0.3 non
    INHERIT_DECAY: 0.6,
    GROUP_WEIGHT: { interets: 1, destinataire: 0.8, personnalite: 0.7, style: 0.6, occasion: 0.5 },
    USE_IDF: true,         // atténuer les tags présents sur beaucoup d'idées
    PRIOR: 1,
    RESULTS: 5,
    MAX_LIKED_IN_RESULTS: 2,
    LIKED_BONUS: 0.1,
    DIVERSITY: 0.2,
    SURPRISE: true
  };

  let random = Math.random;

  // ---------- Pré-calcul ----------
  let cache = null;
  function prepare(data) {
    if (cache && cache.data === data) return cache;
    const tagById = {};
    data.tags.forEach(t => { tagById[t.id] = t; });
    const ancestorsOf = id => { const out = []; let t = tagById[id]; while (t) { out.push(t); t = t.parent ? tagById[t.parent] : null; } return out; };

    // Fréquence des tags (comptée avec héritage) pour la pondération IDF
    const df = {};
    data.ideas.forEach(i => new Set(i.tags.flatMap(id => ancestorsOf(id).map(t => t.id)))
      .forEach(id => { df[id] = (df[id] || 0) + 1; }));
    const N = data.ideas.length;
    const idf = id => CONFIG.USE_IDF ? Math.min(1.5, Math.log(1 + N / (df[id] || 1)) / Math.log(1 + N / 8)) : 1;

    const vectors = {}, ideaById = {}, roots = {}, subs = {}, leaves = {};
    data.ideas.forEach(idea => {
      ideaById[idea.id] = idea;
      const vec = {}, r = new Set(), s = new Set(), l = new Set();
      idea.tags.forEach(id => {
        const chain = ancestorsOf(id);
        if (!chain.length) { console.warn("Tag inconnu", id, "dans", idea.id); return; }
        let w = CONFIG.GROUP_WEIGHT[chain[0].group] ?? 1;
        chain.forEach(tag => {
          const isContainer = !tag.parent && tag.group !== "interets";
          if (!isContainer) vec[tag.id] = Math.max(vec[tag.id] || 0, w * idf(tag.id));
          w *= CONFIG.INHERIT_DECAY;
        });
        if (chain[0].group === "interets") {
          l.add(id);
          chain.forEach(t => { if (t.level === 1) r.add(t.id); if (t.level === 2) s.add(t.id); });
        }
      });
      vectors[idea.id] = vec; roots[idea.id] = r; subs[idea.id] = s; leaves[idea.id] = l;
    });
    const allRoots = [...new Set(data.ideas.flatMap(i => [...roots[i.id]]))];
    cache = { data, tagById, vectors, ideaById, roots, subs, leaves, allRoots };
    return cache;
  }

  // ---------- Profil et score ----------
  function buildProfile(answers, data) {
    const { vectors } = prepare(data);
    const sum = {}, evidence = {};
    answers.forEach(a => {
      const vec = vectors[a.ideaId];
      if (!vec) return;
      const vote = CONFIG.VOTE[a.value] ?? 0;
      for (const t in vec) {
        sum[t] = (sum[t] || 0) + vote * vec[t];
        evidence[t] = (evidence[t] || 0) + vec[t];
      }
    });
    const pref = {};
    for (const t in sum) pref[t] = sum[t] / (evidence[t] + CONFIG.PRIOR);
    return { pref, evidence };
  }
  function weightTotal(vec) { let s = 0; for (const t in vec) s += vec[t]; return s || 1; }
  function scoreIdea(vec, profile) {
    let s = 0;
    for (const t in vec) s += vec[t] * (profile.pref[t] || 0);
    return s / weightTotal(vec);
  }
  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (const t in a) { na += a[t] * a[t]; if (b[t]) dot += a[t] * b[t]; }
    for (const t in b) nb += b[t] * b[t];
    return dot / (Math.sqrt(na * nb) || 1);
  }

  // ---------- Outils aléatoires ----------
  function pick(arr) { return arr[Math.floor(random() * arr.length)]; }
  function normal() {
    let u = 0; while (u === 0) u = random();
    return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * random());
  }
  function gamma(k) {                     // Marsaglia & Tsang
    if (k < 1) return gamma(k + 1) * Math.pow(random() || 1e-12, 1 / k);
    const d = k - 1 / 3, c = 1 / Math.sqrt(9 * d);
    for (;;) {
      let x, v;
      do { x = normal(); v = 1 + c * x; } while (v <= 0);
      v = v * v * v;
      const u = random();
      if (u < 1 - 0.0331 * x * x * x * x || Math.log(u) < 0.5 * x * x + d * (1 - v + Math.log(v))) return d * v;
    }
  }
  function beta(a, b) { const x = gamma(a); return x / (x + gamma(b)); }

  // ---------- Classement (sans diversification) ----------
  function ranking(answers, data, profile) {
    const { vectors } = prepare(data);
    profile = profile || buildProfile(answers, data);
    const valueOf = {};
    answers.forEach(a => { valueOf[a.ideaId] = a.value; });
    return data.ideas
      .filter(i => valueOf[i.id] !== "no")
      .map(i => ({ idea: i, score: scoreIdea(vectors[i.id], profile) + (valueOf[i.id] === "yes" ? CONFIG.LIKED_BONUS : 0) }))
      .sort((a, b) => b.score - a.score);
  }
  function topIds(answers, data, k) {
    return ranking(answers, data).slice(0, k || CONFIG.RESULTS).map(x => x.idea.id);
  }

  // ---------- Phases ----------
  function duelStart(answers, data) {
    const yesBefore = k => answers.slice(0, k).filter(a => a.value === "yes").length;
    for (let k = CONFIG.DUEL_FROM; k <= answers.length; k++) {
      if (k >= CONFIG.MAX_IDEAS - CONFIG.DUEL_ROUNDS) return k;
      if (yesBefore(k) < CONFIG.STABLE_MIN_YES) continue;
      const now = topIds(answers.slice(0, k), data);
      const before = new Set(topIds(answers.slice(0, k - CONFIG.STABLE_WINDOW), data));
      if (now.filter(id => before.has(id)).length >= CONFIG.STABLE_OVERLAP) return k;
    }
    return null;
  }
  function getPhase(answers, data) {
    if (answers.length < CONFIG.SWEEP_ROUNDS) return "sweep";
    return duelStart(answers, data) === null ? "deepen" : "duel";
  }
  function shouldStop(answers, data) {
    const n = answers.length;
    if (n >= CONFIG.MAX_IDEAS || n >= data.ideas.length) return true;
    const ds = duelStart(answers, data);
    return ds !== null && n >= ds + CONFIG.DUEL_ROUNDS;
  }

  // Nombre de choix restants (estimation affichée pour rassurer l'utilisateur).
  // Exact pendant le départage ; sinon basé sur la durée typique d'une session.
  function remainingEstimate(answers, data) {
    const n = answers.length;
    if (shouldStop(answers, data)) return 0;
    const ds = duelStart(answers, data);
    const end = ds !== null ? ds + CONFIG.DUEL_ROUNDS
      : Math.max(CONFIG.EXPECTED_END, n + 1 + CONFIG.DUEL_ROUNDS);
    return Math.max(1, Math.min(CONFIG.MAX_IDEAS, end, data.ideas.length) - n);
  }

  // Phase 1 : une famille pas encore montrée, au hasard ; dans la famille, une idée au hasard,
  // de préférence avec des tags transversaux (styles, personnalité) pas encore vus.
  function sweepPick(candidates, answers, data) {
    const { roots, vectors, tagById } = prepare(data);
    const shownRoots = new Set(), shownSoft = new Set();
    answers.forEach(a => {
      (roots[a.ideaId] || []).forEach(r => shownRoots.add(r));
      Object.keys(vectors[a.ideaId] || {}).forEach(t => { if (tagById[t].group !== "interets") shownSoft.add(t); });
    });
    let pool = candidates.filter(i => [...roots[i.id]].length && [...roots[i.id]].every(r => !shownRoots.has(r)));
    if (!pool.length) pool = candidates;
    const root = pick([...new Set(pool.flatMap(i => [...roots[i.id]]))]);
    const inRoot = pool.filter(i => roots[i.id].has(root));
    const fresh = inRoot.filter(i => Object.keys(vectors[i.id]).some(t => tagById[t].group !== "interets" && !shownSoft.has(t)));
    return pick(fresh.length ? fresh : inRoot);
  }

  // Statistiques oui/non par famille ou sous-thème (pour les lois Beta)
  function armStats(answers, data, keyOf) {
    const stats = {};
    answers.forEach(a => {
      const yes = a.value === "yes" ? 1 : a.value === "undecided" ? CONFIG.ARM_UNDECIDED : 0;
      const no = a.value === "no" ? 1 : a.value === "undecided" ? CONFIG.ARM_UNDECIDED : 0;
      (keyOf(a.ideaId) || []).forEach(k => {
        stats[k] = stats[k] || { yes: 0, no: 0 };
        stats[k].yes += yes; stats[k].no += no;
      });
    });
    return stats;
  }
  function thompson(keys, stats) {
    let best = null, bestVal = -1;
    keys.forEach(k => {
      const s = stats[k] || { yes: 0, no: 0 };
      const v = beta(1 + s.yes, 1 + s.no);
      if (v > bestVal) { bestVal = v; best = k; }
    });
    return best;
  }

  // Phase 2 : Thompson sampling famille → sous-thème, puis meilleure idée du sous-thème.
  function deepenPick(candidates, answers, data) {
    const { roots, subs, leaves, vectors } = prepare(data);
    const profile = buildProfile(answers, data);
    const rootStats = armStats(answers, data, id => roots[id]);
    const last = answers.length ? answers[answers.length - 1].ideaId : null;
    const lastSubs = last ? subs[last] : new Set(), lastLeaves = last ? leaves[last] : new Set();

    let pool;
    const likedRoots = Object.keys(rootStats).filter(r => rootStats[r].yes >= 1);
    if (random() < CONFIG.EXPLORE_RATE) {
      // Exploration : une famille jamais aimée (ou jamais vue), au hasard
      const others = candidates.filter(i => [...roots[i.id]].some(r => !likedRoots.includes(r)));
      if (others.length) return pick(others);
    }
    const availableRoots = [...new Set(candidates.flatMap(i => [...roots[i.id]]))];
    const root = thompson(availableRoots, rootStats);
    pool = candidates.filter(i => roots[i.id].has(root));

    // Sous-thème : Thompson aussi, en évitant celui de la carte précédente s'il y a le choix
    const subStats = armStats(answers, data, id => subs[id]);
    let subKeys = [...new Set(pool.flatMap(i => [...subs[i.id]]))];
    const notLast = subKeys.filter(s => !lastSubs.has(s));
    if (notLast.length) subKeys = notLast;
    if (subKeys.length) {
      const sub = thompson(subKeys, subStats);
      const inSub = pool.filter(i => subs[i.id].has(sub));
      if (inSub.length) pool = inSub;
    }

    // Meilleure idée : score + petite part de hasard ; pénalité si même thème précis que la carte d'avant
    const ranked = pool.map(i => ({
      idea: i,
      u: scoreIdea(vectors[i.id], profile) + 0.15 * random()
        - ([...leaves[i.id]].some(l => lastLeaves.has(l)) ? 0.3 : 0)
    })).sort((a, b) => b.u - a.u);
    return ranked[0].idea;
  }

  // Phase 3 : l'idée dont la réponse (oui ou non) changerait le plus le top 5.
  function duelPick(candidates, answers, data) {
    const { vectors } = prepare(data);
    const profile = buildProfile(answers, data);
    const contenders = ranking(answers, data, profile).slice(0, 20).map(x => x.idea.id);
    const baseTop = new Set(contenders.slice(0, CONFIG.RESULTS));
    const pool = candidates
      .map(i => ({ idea: i, s: scoreIdea(vectors[i.id], profile) }))
      .sort((a, b) => b.s - a.s).slice(0, 30);
    let best = null, bestGain = -1;
    pool.forEach(({ idea, s }) => {
      const pYes = Math.min(0.9, Math.max(0.1, 0.5 + s));       // probabilité estimée d'un « oui »
      const change = value => {
        const p = buildProfile(answers.concat([{ ideaId: idea.id, value }]), data);
        const top = contenders.filter(id => !(value === "no" && id === idea.id))
          .map(id => ({ id, s: scoreIdea(vectors[id], p) }))
          .sort((a, b) => b.s - a.s).slice(0, CONFIG.RESULTS);
        return top.filter(x => !baseTop.has(x.id)).length;   // nb d'idées qui entrent dans le top 5
      };
      const gain = pYes * change("yes") + (1 - pYes) * change("no") + 0.01 * random();
      if (gain > bestGain) { bestGain = gain; best = idea; }
    });
    return best || candidates[0];
  }

  // ---------- Prochaine idée à montrer ----------
  function getNextIdea(answers, data) {
    const seen = new Set(answers.map(a => a.ideaId));
    const candidates = data.ideas.filter(i => !seen.has(i.id));
    if (!candidates.length) return null;
    const phase = getPhase(answers, data);
    if (phase === "sweep") return sweepPick(candidates, answers, data);
    if (phase === "deepen") return deepenPick(candidates, answers, data);
    return duelPick(candidates, answers, data);
  }

  // ---------- Idées finales ----------
  // filters (optionnel) : { type, maxPrice, maxDelivery (jours), country }
  // Retourne des copies des idées avec en plus : score, reasons (ids de tags), liked, surprise
  function getFinalIdeas(answers, data, filters) {
    filters = filters || {};
    const { vectors, roots } = prepare(data);
    const profile = buildProfile(answers, data);
    const valueOf = {};
    answers.forEach(a => { valueOf[a.ideaId] = a.value; });

    const pool = ranking(answers, data, profile)
      .filter(c => !filters.type || c.idea.type === filters.type)
      .filter(c => !filters.maxPrice || c.idea.price[0] <= filters.maxPrice)
      .filter(c => filters.maxDelivery == null || filters.maxDelivery === "" || (c.idea.delivery ?? 99) <= filters.maxDelivery)
      .filter(c => !filters.country || !c.idea.countries || c.idea.countries.includes(filters.country));

    const picked = [];
    const mainCount = CONFIG.SURPRISE ? CONFIG.RESULTS - 1 : CONFIG.RESULTS;
    const likedCount = () => picked.filter(p => valueOf[p.idea.id] === "yes").length;
    while (picked.length < mainCount && pool.length) {
      let bestIdx = -1, bestVal = -Infinity;
      pool.forEach((c, idx) => {
        if (valueOf[c.idea.id] === "yes" && likedCount() >= CONFIG.MAX_LIKED_IN_RESULTS) return;
        const maxSim = picked.reduce((m, p) => Math.max(m, cosine(vectors[c.idea.id], vectors[p.idea.id])), 0);
        const val = c.score - CONFIG.DIVERSITY * maxSim;
        if (val > bestVal) { bestVal = val; bestIdx = idx; }
      });
      if (bestIdx < 0) break;
      picked.push(pool.splice(bestIdx, 1)[0]);
    }

    // Idée surprise : la mieux notée hors des familles déjà présentes, jamais montrée
    if (CONFIG.SURPRISE && pool.length) {
      const usedRoots = new Set(picked.flatMap(p => [...roots[p.idea.id]]));
      const surprise = pool.find(c => !valueOf[c.idea.id] && c.score > 0 && [...roots[c.idea.id]].every(r => !usedRoots.has(r)))
        || pool.find(c => !valueOf[c.idea.id]);
      if (surprise) { surprise.surprise = true; picked.push(surprise); }
    }

    return picked.map(p => Object.assign({}, p.idea, {
      score: p.score,
      liked: valueOf[p.idea.id] === "yes",
      surprise: !!p.surprise,
      reasons: explain(p.idea, profile, data)
    }));
  }

  function getLikedIdeas(answers, data) {
    const { ideaById } = prepare(data);
    return answers.filter(a => a.value === "yes").map(a => ideaById[a.ideaId]).filter(Boolean);
  }

  function explain(idea, profile, data) {
    const { vectors } = prepare(data);
    const vec = vectors[idea.id];
    return Object.keys(vec)
      .map(t => ({ t, c: vec[t] * (profile.pref[t] || 0) }))
      .filter(x => x.c > 0.05)
      .sort((a, b) => b.c - a.c)
      .slice(0, 2)
      .map(x => x.t);
  }

  // Débogage dans la console : Decision.debug(Results.all(), GF_DATA)
  function debug(answers, data) {
    const profile = buildProfile(answers, data);
    const rows = Object.keys(profile.pref)
      .map(t => ({ tag: t, preference: +profile.pref[t].toFixed(2), observations: +profile.evidence[t].toFixed(2) }))
      .sort((a, b) => b.preference - a.preference);
    console.log("Phase :", getPhase(answers, data));
    console.table(rows.slice(0, 25));
    return rows;
  }

  return {
    getNextIdea, getFinalIdeas, getLikedIdeas, getPhase, shouldStop, remainingEstimate, debug, CONFIG,
    get REVEAL_FROM() { return CONFIG.REVEAL_FROM; },
    get MAX_IDEAS() { return CONFIG.MAX_IDEAS; },
    setRandom: fn => { random = fn || Math.random; },
    _internal: { prepare, buildProfile, scoreIdea, ranking }
  };
})();
