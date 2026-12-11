// MOTEUR DE DÉCISION : score additif par tags.
//
// Principe
//   1. Chaque idée est un vecteur de tags pondérés. Ses tags propres valent 1 (× poids du groupe),
//      ses parents sont hérités avec un poids réduit (× 0.6 à chaque niveau).
//      Ex. "randonnee" => randonnee 1, outdoor 0.6, sport 0.36.
//   2. Chaque réponse met à jour un profil de goûts par tag :
//         oui => + poids, non => − 0.6 × poids, indécis => 0 (mais compte comme « déjà exploré »).
//      La préférence d'un tag = somme des votes / (nombre d'observations + 1)   (lissage : un seul
//      vote ne donne pas une certitude absolue). Elle est comprise entre −1 et +1.
//   3. Le score d'une idée = moyenne, pondérée par ses tags, des préférences de ces tags.
//      (Une simple somme favoriserait mécaniquement les idées qui ont plus de tags.)
//   4. Prochaine idée : d'abord on EXPLORE (familles d'intérêts différentes, tags jamais vus),
//      puis on EXPLOITE (idées au meilleur score, avec un bonus pour ce qui reste incertain).
//      On tire au hasard parmi les 3 meilleures pour varier les parcours.
//   5. Idées finales : idées jamais montrées aux meilleurs scores, filtrés (type, budget, pays), puis diversifiés
//      (on évite de proposer 5 variantes de la même chose).
//
// Entrées communes :
//   answers : [{ ideaId, value: "yes" | "no" | "undecided" }]   (voir results.js)
//   data    : window.GF_DATA = { tags, ideas }                    (voir data.js / tags.js)

window.Decision = (function () {

  const CONFIG = {
    MIN_IDEAS: 6,          // jamais de résultats avant ce nombre de réponses
    MAX_IDEAS: 12,         // résultats forcés à ce nombre de réponses
    EXPLORE_ROUNDS: 3,     // nb de réponses en mode exploration pure
    VOTE: { yes: 1, no: -0.6, undecided: 0 },  // un « non » vise souvent l'objet, pas tout le thème
    INHERIT_DECAY: 0.6,    // poids transmis au parent à chaque niveau
    GROUP_WEIGHT: {        // importance relative des familles de tags
      interets: 1, destinataire: 0.8, personnalite: 0.7, style: 0.6, occasion: 0.5
    },
    PRIOR: 1,              // lissage des préférences
    RANDOM_TOP: 3,         // tirage parmi les N meilleures idées candidates
    STOP_SCORE: 0.18,      // arrêt anticipé si le 3e meilleur score dépasse ce seuil...
    STOP_MIN_YES: 2,       // ... et qu'il y a eu au moins 2 « oui »
    RESULTS: 5,            // nombre d'idées finales
    DIVERSITY: 0.2         // pénalité de ressemblance entre idées finales (0 = aucune)
  };

  let random = Math.random;           // remplaçable pour les tests (setRandom)

  // ---------- Pré-calcul des vecteurs (fait une seule fois par jeu de données) ----------
  let cache = null;
  function prepare(data) {
    if (cache && cache.data === data) return cache;
    const tagById = {};
    data.tags.forEach(t => { tagById[t.id] = t; });

    const vectors = {}, roots = {}, ideaById = {};
    data.ideas.forEach(idea => {
      ideaById[idea.id] = idea;
      const vec = {};
      const ideaRoots = new Set();
      idea.tags.forEach(id => {
        let tag = tagById[id];
        if (!tag) { console.warn("Tag inconnu", id, "dans", idea.id); return; }
        let w = CONFIG.GROUP_WEIGHT[tag.group] ?? 1;
        while (tag) {
          // Les racines des groupes transversaux (« age », « style »...) ne sont que des
          // conteneurs : les hériter rapprocherait artificiellement toutes les idées.
          const isContainer = !tag.parent && tag.group !== "interets";
          if (!isContainer) vec[tag.id] = Math.max(vec[tag.id] || 0, w);
          if (!tag.parent && tag.group === "interets") ideaRoots.add(tag.id);
          w *= CONFIG.INHERIT_DECAY;
          tag = tag.parent ? tagById[tag.parent] : null;
        }
      });
      vectors[idea.id] = vec;
      roots[idea.id] = ideaRoots;
    });
    cache = { data, tagById, vectors, roots, ideaById };
    return cache;
  }

  // ---------- Profil de goûts ----------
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

  // Score entre −1 et +1 : moyenne pondérée des préférences des tags de l'idée.
  function scoreIdea(vec, profile) {
    let s = 0;
    for (const t in vec) s += vec[t] * (profile.pref[t] || 0);
    return s / weightTotal(vec);
  }

  // Entre 0 et 1 : part de l'idée qui porte sur des tags encore peu explorés.
  function uncertainty(vec, profile) {
    let s = 0;
    for (const t in vec) s += vec[t] / (1 + (profile.evidence[t] || 0));
    return s / weightTotal(vec);
  }

  function cosine(a, b) {
    let dot = 0, na = 0, nb = 0;
    for (const t in a) { na += a[t] * a[t]; if (b[t]) dot += a[t] * b[t]; }
    for (const t in b) nb += b[t] * b[t];
    return dot / (Math.sqrt(na * nb) || 1);
  }

  // Tirage parmi les meilleurs (le 1er a plus de chances que le 2e, etc.)
  function pickAmongTop(ranked) {
    const top = ranked.slice(0, CONFIG.RANDOM_TOP);
    const weights = top.map((_, i) => 1 / (i + 1));
    let r = random() * weights.reduce((a, b) => a + b, 0);
    for (let i = 0; i < top.length; i++) { r -= weights[i]; if (r <= 0) return top[i]; }
    return top[0];
  }

  // ---------- Prochaine idée à montrer ----------
  function getNextIdea(answers, data) {
    const { vectors, roots } = prepare(data);
    const seen = new Set(answers.map(a => a.ideaId));
    const candidates = data.ideas.filter(i => !seen.has(i.id));
    if (!candidates.length) return null;

    const profile = buildProfile(answers, data);
    const n = answers.length;
    const yesCount = answers.filter(a => a.value === "yes").length;
    const shownRoots = new Set();
    answers.forEach(a => (roots[a.ideaId] || []).forEach(r => shownRoots.add(r)));
    const exploring = n < CONFIG.EXPLORE_ROUNDS || yesCount === 0;
    const explorationBonus = 0.6 * Math.max(0, 1 - n / CONFIG.MAX_IDEAS);

    const ranked = candidates.map(idea => {
      const vec = vectors[idea.id];
      const score = scoreIdea(vec, profile);
      const unc = uncertainty(vec, profile);
      const newRoot = [...roots[idea.id]].some(r => !shownRoots.has(r)) ? 1 : 0;
      const utility = exploring
        ? unc + 0.5 * newRoot + 0.5 * score     // couvrir large, en évitant ce qui a été rejeté
        : score + explorationBonus * unc + 0.1 * newRoot;
      return { idea, utility };
    }).sort((a, b) => b.utility - a.utility);

    return pickAmongTop(ranked).idea;
  }

  // ---------- Faut-il s'arrêter et montrer les résultats ? ----------
  function shouldStop(answers, data) {
    const n = answers.length;
    if (n >= CONFIG.MAX_IDEAS) return true;
    if (n >= data.ideas.length) return true;
    if (n < CONFIG.MIN_IDEAS) return false;
    const yesCount = answers.filter(a => a.value === "yes").length;
    if (yesCount < CONFIG.STOP_MIN_YES) return false;
    const { vectors } = prepare(data);
    const profile = buildProfile(answers, data);
    const rated = new Set(answers.map(a => a.ideaId));
    const scores = data.ideas.filter(i => !rated.has(i.id))
      .map(i => scoreIdea(vectors[i.id], profile)).sort((a, b) => b - a);
    return (scores[2] ?? -1) >= CONFIG.STOP_SCORE;
  }

  // ---------- Idées finales ----------
  // filters (optionnel) : { type: "object"|"activity"|"subscription", maxPrice: number, country: "FR" }
  // Retourne des idées NOUVELLES (jamais montrées), copiées avec en plus :
  //   score (−1 à +1) et reasons (ids des tags qui expliquent la proposition).
  // Les idées déjà notées « oui » sont données à part par getLikedIdeas.
  function getFinalIdeas(answers, data, filters) {
    filters = filters || {};
    const { vectors } = prepare(data);
    const profile = buildProfile(answers, data);
    const valueOf = {};
    answers.forEach(a => { valueOf[a.ideaId] = a.value; });

    const pool = data.ideas
      .filter(i => !valueOf[i.id])
      .filter(i => !filters.type || i.type === filters.type)
      .filter(i => !filters.maxPrice || i.price[0] <= filters.maxPrice)
      .filter(i => !filters.country || !i.countries || i.countries.includes(filters.country))
      .map(i => ({ idea: i, score: scoreIdea(vectors[i.id], profile) }))
      .sort((a, b) => b.score - a.score);

    // Diversification (Maximal Marginal Relevance)
    const picked = [];
    while (picked.length < CONFIG.RESULTS && pool.length) {
      let bestIdx = 0, bestVal = -Infinity;
      pool.forEach((c, idx) => {
        const maxSim = picked.reduce((m, p) =>
          Math.max(m, cosine(vectors[c.idea.id], vectors[p.idea.id])), 0);
        const val = c.score - CONFIG.DIVERSITY * maxSim;
        if (val > bestVal) { bestVal = val; bestIdx = idx; }
      });
      picked.push(pool.splice(bestIdx, 1)[0]);
    }

    return picked.map(p => Object.assign({}, p.idea, {
      score: p.score,
      reasons: explain(p.idea, profile, data)
    }));
  }

  // Idées notées « plutôt oui » pendant la session (coups de cœur), dans l'ordre des réponses.
  function getLikedIdeas(answers, data) {
    const { ideaById } = prepare(data);
    return answers.filter(a => a.value === "yes").map(a => ideaById[a.ideaId]).filter(Boolean);
  }

  // Les 2 tags qui contribuent le plus positivement au score (pour « Parce que... »)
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
    console.table(rows);
    return rows;
  }

  return {
    getNextIdea, getFinalIdeas, getLikedIdeas, shouldStop, debug, CONFIG,
    MIN_IDEAS: CONFIG.MIN_IDEAS, MAX_IDEAS: CONFIG.MAX_IDEAS,
    setRandom: fn => { random = fn || Math.random; },
    _internal: { prepare, buildProfile, scoreIdea }
  };
})();
