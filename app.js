// INTERFACE : affiche une idée de cadeau, récupère la note (oui / non / indécis),
// puis affiche les résultats. Ne contient aucune logique de décision (voir decision.js).
//
// Réponses rapides : boutons, clavier (← non, ↓ indécis, → oui) ou glisser la carte
// (vers la droite = oui, vers la gauche = non) sur mobile comme à la souris.

(function () {
  const TEXTS = {
    fr: {
      title: "Trouve le cadeau idéal",
      intro: "Pense à la personne à qui tu veux offrir un cadeau. Cette idée lui plairait ?",
      yes: "Plutôt oui", no: "Plutôt non", undecided: "Indécis",
      phases: {
        sweep: "On fait le tour de ses goûts",
        deepen: "On creuse ce qui lui plaît",
        duel: "Derniers départages"
      },
      progress: (n) => "Idée " + n,
      hint: "Astuce : ← non · ↓ indécis · → oui, ou fais glisser la carte",
      reveal: "Dévoiler maintenant",
      revealSub: "avec mes réponses jusqu'ici",
      remaining: (n, exact) => n <= 1 ? "Plus qu'un choix !" : (exact ? "Plus que " : "Encore ~") + n + " choix",
      continue: (n) => "Continuer à affiner (encore ~" + n + " choix)",
      resultsTitle: "Nos idées pour toi",
      because: "Parce qu'il ou elle aime : ",
      likedBadge: "Tu l'as aimée",
      surpriseBadge: "Idée surprise",
      likedTitle: "Tes autres coups de cœur",
      noMatch: "Aucune idée ne correspond à ces filtres. Essaie un budget plus large.",
      weak: "On n'a pas encore bien cerné ses goûts : voici quand même quelques pistes variées.",
      buy: "Voir / acheter",
      restart: "Recommencer",
      filterType: "Type", filterBudget: "Budget", filterDelivery: "Livrable en",
      any: "Tous", upTo: (p) => "jusqu'à " + p + " €", anyDelay: "Peu importe",
      delays: { 0: "immédiat (bon cadeau)", 1: "24 h", 3: "3 jours", 7: "1 semaine", 14: "2 semaines" },
      deliveryText: (d) => d === 0 ? "bon cadeau envoyé immédiatement" : d === 1 ? "livré en ~24 h" : "livré en ~" + d + " j",
      types: { object: "Objet", activity: "Activité", subscription: "Abonnement" }
    },
    en: {
      title: "Find the perfect gift",
      intro: "Think of the person you want to give a gift to. Would they like this idea?",
      yes: "Rather yes", no: "Rather no", undecided: "Undecided",
      phases: {
        sweep: "Getting a broad picture of their taste",
        deepen: "Digging into what they like",
        duel: "Final tie-breakers"
      },
      progress: (n) => "Idea " + n,
      hint: "Tip: ← no · ↓ undecided · → yes, or swipe the card",
      reveal: "Reveal now",
      revealSub: "with my answers so far",
      remaining: (n, exact) => n <= 1 ? "Just one more!" : (exact ? "Only " : "About ") + n + " left",
      continue: (n) => "Keep refining (about " + n + " more)",
      resultsTitle: "Our ideas for you",
      because: "Because they like: ",
      likedBadge: "You liked it",
      surpriseBadge: "Surprise idea",
      likedTitle: "Your other favourites",
      noMatch: "No idea matches these filters. Try a larger budget.",
      weak: "We haven't quite figured out their taste yet: here are a few varied ideas anyway.",
      buy: "View / buy",
      restart: "Start over",
      filterType: "Type", filterBudget: "Budget", filterDelivery: "Delivered within",
      any: "Any", upTo: (p) => "up to €" + p, anyDelay: "Any time",
      delays: { 0: "instant (gift voucher)", 1: "24 h", 3: "3 days", 7: "1 week", 14: "2 weeks" },
      deliveryText: (d) => d === 0 ? "voucher sent instantly" : d === 1 ? "delivered in ~24 h" : "delivered in ~" + d + " days",
      types: { object: "Object", activity: "Activity", subscription: "Subscription" }
    }
  };
  const BUDGETS = [30, 60, 100, 200];
  const SWIPE_THRESHOLD = 80;   // pixels

  let lang = "fr";
  let currentIdea = null;
  let forceResults = false;
  const DELAYS = [0, 1, 3, 7, 14];
  const filters = { type: "", maxPrice: 0, maxDelivery: "" };
  const tagLabel = {};
  GF_DATA.tags.forEach(t => { tagLabel[t.id] = t.label; });
  const $ = (id) => document.getElementById(id);

  // Lien marchand : celui de la base, sinon une recherche produit à partir du nom.
  function linkFor(idea) {
    return idea.link || "https://www.google.com/search?tbm=shop&q=" + encodeURIComponent(idea.name[lang]);
  }

  function renderStaticTexts() {
    const t = TEXTS[lang];
    document.documentElement.lang = lang;
    $("title").textContent = t.title;
    $("intro").textContent = t.intro;
    $("hint").textContent = t.hint;
    $("results-title").textContent = t.resultsTitle;
    $("restart").textContent = t.restart;
    $("reveal-btn").textContent = t.reveal;
    $("reveal-sub").textContent = t.revealSub;
    $("label-type").textContent = t.filterType;
    $("label-budget").textContent = t.filterBudget;
    $("label-delivery").textContent = t.filterDelivery;
    $("liked-title").textContent = t.likedTitle;
    $("lang-toggle").textContent = lang === "fr" ? "EN" : "FR";
    document.querySelectorAll("[data-answer]").forEach(b => { b.textContent = t[b.dataset.answer]; });

    const typeSel = $("filter-type");
    typeSel.innerHTML = "";
    [["", t.any]].concat(Object.entries(t.types)).forEach(([v, label]) => typeSel.add(new Option(label, v)));
    typeSel.value = filters.type;
    const budgetSel = $("filter-budget");
    budgetSel.innerHTML = "";
    budgetSel.add(new Option(t.any, "0"));
    BUDGETS.forEach(p => budgetSel.add(new Option(t.upTo(p), String(p))));
    budgetSel.value = String(filters.maxPrice);
    const delaySel = $("filter-delivery");
    delaySel.innerHTML = "";
    delaySel.add(new Option(t.anyDelay, ""));
    DELAYS.forEach(d => delaySel.add(new Option(t.delays[d], String(d))));
    delaySel.value = String(filters.maxDelivery);
  }

  function renderVisual(container, idea) {
    container.innerHTML = "";
    if (idea.image) {
      const img = document.createElement("img");
      img.src = idea.image;
      img.alt = idea.name[lang];
      img.draggable = false;
      container.appendChild(img);
    } else {
      container.textContent = idea.emoji || "🎁";
    }
  }

  function metaText(idea) {
    const t = TEXTS[lang];
    let text = t.types[idea.type] + " · " + idea.price[0] + "–" + idea.price[1] + " €";
    if (idea.delivery != null) text += " · " + t.deliveryText(idea.delivery);
    return text;
  }

  function renderIdea(idea) {
    renderVisual($("idea-visual"), idea);
    $("idea-name").textContent = idea.name[lang];
    $("idea-description").textContent = idea.description[lang];
    $("idea-meta").textContent = metaText(idea);
  }

  function renderProgress(answers) {
    const t = TEXTS[lang];
    $("phase").textContent = t.phases[Decision.getPhase(answers, GF_DATA)];
    // Barre de progression calée sur la fin estimée (et non sur le maximum de 30) : plus motivant
    const left = Decision.remainingEstimate(answers, GF_DATA);
    $("progress").textContent = t.progress(answers.length + 1);
    $("progress-bar").style.width = Math.round(100 * answers.length / (answers.length + left)) + "%";
    renderReveal(answers);
  }

  // Bouton latéral « dévoiler maintenant » + nombre de choix restants
  function renderReveal(answers) {
    const t = TEXTS[lang];
    const visible = answers.length >= Decision.REVEAL_FROM;
    const box = $("reveal");
    if (visible && box.hidden) { box.hidden = false; box.classList.add("pop"); }
    if (!visible) box.hidden = true;
    const exact = Decision.getPhase(answers, GF_DATA) === "duel";
    $("remaining").textContent = t.remaining(Decision.remainingEstimate(answers, GF_DATA), exact);
  }

  function showNext() {
    const answers = Results.all();
    const done = forceResults || Decision.shouldStop(answers, GF_DATA);
    currentIdea = done ? null : Decision.getNextIdea(answers, GF_DATA);

    if (!currentIdea) { showResults(); return; }

    $("screen-idea").hidden = false;
    $("screen-results").hidden = true;
    renderIdea(currentIdea);
    renderProgress(answers);
  }

  function showResults() {
    const t = TEXTS[lang];
    const answers = Results.all();
    const ideas = Decision.getFinalIdeas(answers, GF_DATA, filters);
    $("screen-idea").hidden = true;
    $("screen-results").hidden = false;
    $("reveal").hidden = true;

    // Résultats dévoilés avant la fin : on propose de reprendre l'affinage
    const left = Decision.shouldStop(answers, GF_DATA) ? 0 : Decision.remainingEstimate(answers, GF_DATA);
    $("continue").hidden = !left;
    $("continue").textContent = left ? t.continue(left) : "";

    const notice = $("results-notice");
    notice.hidden = true;
    if (!ideas.length) { notice.textContent = t.noMatch; notice.hidden = false; }
    else if (ideas[0].score <= 0) { notice.textContent = t.weak; notice.hidden = false; }

    renderList($("results-list"), ideas, true);
    const shownIds = new Set(ideas.map(i => i.id));
    const liked = Decision.getLikedIdeas(answers, GF_DATA).filter(i => !shownIds.has(i.id));
    $("liked-block").hidden = !liked.length;
    renderList($("liked-list"), liked, false);
  }

  function renderList(list, ideas, detailed) {
    const t = TEXTS[lang];
    list.innerHTML = "";
    ideas.forEach(idea => {
      const li = document.createElement("li");
      li.className = "result";
      const visual = document.createElement("div");
      visual.className = "result-visual";
      renderVisual(visual, idea);

      const body = document.createElement("div");
      if (detailed && (idea.liked || idea.surprise)) {
        const badge = document.createElement("span");
        badge.className = "badge " + (idea.surprise ? "surprise" : "liked");
        badge.textContent = idea.surprise ? t.surpriseBadge : t.likedBadge;
        body.appendChild(badge);
      }
      const name = document.createElement("strong");
      name.textContent = idea.name[lang];
      body.appendChild(name);
      if (detailed) {
        const desc = document.createElement("p");
        desc.textContent = idea.description[lang];
        body.appendChild(desc);
      }
      const meta = document.createElement("p");
      meta.className = "meta";
      meta.textContent = metaText(idea);
      body.appendChild(meta);

      if (detailed && !idea.liked && idea.reasons && idea.reasons.length) {
        const p = document.createElement("p");
        p.className = "reason";
        p.textContent = t.because + idea.reasons.map(id => tagLabel[id][lang]).join(", ");
        body.appendChild(p);
      }

      const a = document.createElement("a");
      a.href = linkFor(idea); a.target = "_blank"; a.rel = "noopener noreferrer sponsored";
      a.className = "buy";
      a.textContent = t.buy;
      body.appendChild(a);

      li.append(visual, body);
      list.appendChild(li);
    });
  }

  // Petite animation de sortie de carte, puis enregistrement de la réponse.
  let busy = false;
  function onAnswer(value) {
    if (!currentIdea || busy) return;
    busy = true;
    const card = $("card");
    card.classList.add("leave-" + value);
    setTimeout(() => {
      Results.save(currentIdea.id, value);
      card.classList.remove("leave-yes", "leave-no", "leave-undecided");
      card.style.transform = "";
      busy = false;
      showNext();
    }, 180);
  }

  // ---------- Glisser la carte (souris et tactile) ----------
  (function enableSwipe() {
    const card = $("card");
    let startX = null, startY = null, dx = 0;
    card.addEventListener("pointerdown", e => {
      if (busy) return;
      startX = e.clientX; startY = e.clientY; dx = 0;
      card.setPointerCapture(e.pointerId);
      card.classList.add("dragging");
    });
    card.addEventListener("pointermove", e => {
      if (startX === null) return;
      dx = e.clientX - startX;
      if (Math.abs(dx) < Math.abs(e.clientY - startY) && Math.abs(dx) < 10) return; // défilement vertical
      card.style.transform = "translateX(" + dx + "px) rotate(" + dx / 20 + "deg)";
      card.dataset.hint = dx > SWIPE_THRESHOLD / 2 ? "yes" : dx < -SWIPE_THRESHOLD / 2 ? "no" : "";
    });
    const end = () => {
      if (startX === null) return;
      startX = null;
      card.classList.remove("dragging");
      card.dataset.hint = "";
      if (dx > SWIPE_THRESHOLD) onAnswer("yes");
      else if (dx < -SWIPE_THRESHOLD) onAnswer("no");
      else card.style.transform = "";
    };
    card.addEventListener("pointerup", end);
    card.addEventListener("pointercancel", end);
  })();

  // ---------- Clavier ----------
  document.addEventListener("keydown", e => {
    if ($("screen-idea").hidden || e.target.tagName === "SELECT") return;
    const map = { ArrowRight: "yes", ArrowLeft: "no", ArrowDown: "undecided" };
    if (map[e.key]) { e.preventDefault(); onAnswer(map[e.key]); }
  });

  document.querySelectorAll("[data-answer]").forEach(b =>
    b.addEventListener("click", () => onAnswer(b.dataset.answer)));
  $("reveal-btn").addEventListener("click", () => { forceResults = true; showNext(); });
  $("continue").addEventListener("click", () => { forceResults = false; showNext(); window.scrollTo(0, 0); });
  $("restart").addEventListener("click", () => { Results.clear(); forceResults = false; $("reveal").hidden = true; showNext(); });
  $("filter-type").addEventListener("change", e => { filters.type = e.target.value; showResults(); });
  $("filter-budget").addEventListener("change", e => { filters.maxPrice = +e.target.value; showResults(); });
  $("filter-delivery").addEventListener("change", e => {
    filters.maxDelivery = e.target.value === "" ? "" : +e.target.value; showResults();
  });
  $("lang-toggle").addEventListener("click", () => {
    lang = lang === "fr" ? "en" : "fr";
    renderStaticTexts();
    if (!$("screen-results").hidden) showResults();
    else if (currentIdea) {      // même idée, seulement traduite (pas de nouveau tirage)
      renderIdea(currentIdea);
      renderProgress(Results.all());
    }
  });

  Results.clear();          // chaque visite repart de zéro
  renderStaticTexts();
  showNext();
})();
