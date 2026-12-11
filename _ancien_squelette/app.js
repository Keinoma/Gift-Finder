// INTERFACE : affiche une idée de cadeau, récupère la note (oui / non / indécis),
// puis affiche les résultats. Ne contient aucune logique de décision (voir decision.js).

(function () {
  const TEXTS = {
    fr: {
      title: "Trouve le cadeau idéal",
      intro: "Pense à la personne à qui tu veux offrir un cadeau. Cette idée lui plairait ?",
      yes: "Plutôt oui", no: "Plutôt non", undecided: "Indécis",
      progress: (n, max) => "Idée " + n + " sur " + max,
      resultsTitle: "Nos idées pour toi",
      buy: "Voir / acheter",
      restart: "Recommencer",
      types: { object: "Objet", activity: "Activité", subscription: "Abonnement" }
    },
    en: {
      title: "Find the perfect gift",
      intro: "Think of the person you want to give a gift to. Would they like this idea?",
      yes: "Rather yes", no: "Rather no", undecided: "Undecided",
      progress: (n, max) => "Idea " + n + " of " + max,
      resultsTitle: "Our ideas for you",
      buy: "View / buy",
      restart: "Start over",
      types: { object: "Object", activity: "Activity", subscription: "Subscription" }
    }
  };

  let lang = "fr";
  let currentIdea = null;
  const $ = (id) => document.getElementById(id);

  function renderStaticTexts() {
    const t = TEXTS[lang];
    document.documentElement.lang = lang;
    $("title").textContent = t.title;
    $("intro").textContent = t.intro;
    $("results-title").textContent = t.resultsTitle;
    $("restart").textContent = t.restart;
    $("lang-toggle").textContent = lang === "fr" ? "EN" : "FR";
    document.querySelectorAll("[data-answer]").forEach(b => {
      b.textContent = t[b.dataset.answer];
    });
  }

  function renderIdea(idea) {
    const t = TEXTS[lang];
    const visual = $("idea-visual");
    visual.innerHTML = "";
    if (idea.image) {
      const img = document.createElement("img");
      img.src = idea.image;
      img.alt = idea.name[lang];
      visual.appendChild(img);
    } else {
      visual.textContent = idea.emoji || "🎁";
    }
    $("idea-name").textContent = idea.name[lang];
    $("idea-description").textContent = idea.description[lang];
    $("idea-meta").textContent = t.types[idea.type] + " · " + idea.price[0] + "–" + idea.price[1] + " €";
  }

  function showNext() {
    const answers = Results.all();
    const t = TEXTS[lang];
    const done = answers.length >= Decision.MAX_IDEAS;
    currentIdea = done ? null : Decision.getNextIdea(answers, GF_DATA);

    if (!currentIdea) { showResults(); return; }

    $("screen-idea").hidden = false;
    $("screen-results").hidden = true;
    renderIdea(currentIdea);
    $("progress").textContent = t.progress(answers.length + 1, Decision.MAX_IDEAS);
  }

  function showResults() {
    const t = TEXTS[lang];
    const ideas = Decision.getFinalIdeas(Results.all(), GF_DATA, {});
    $("screen-idea").hidden = true;
    $("screen-results").hidden = false;
    $("results-list").innerHTML = "";
    ideas.forEach(idea => {
      const li = document.createElement("li");
      const strong = document.createElement("strong");
      strong.textContent = idea.name[lang];
      const a = document.createElement("a");
      a.href = idea.link; a.target = "_blank"; a.rel = "noopener sponsored";
      a.textContent = t.buy;
      li.append(strong, document.createTextNode(" — "), a);
      $("results-list").appendChild(li);
    });
  }

  function onAnswer(value) {
    if (!currentIdea) return;
    Results.save(currentIdea.id, value);
    showNext();
  }

  document.querySelectorAll("[data-answer]").forEach(b =>
    b.addEventListener("click", () => onAnswer(b.dataset.answer)));
  $("restart").addEventListener("click", () => { Results.clear(); showNext(); });
  $("lang-toggle").addEventListener("click", () => {
    lang = lang === "fr" ? "en" : "fr";
    renderStaticTexts();
    showNext();
  });

  Results.clear();          // chaque visite repart de zéro
  renderStaticTexts();
  showNext();
})();
