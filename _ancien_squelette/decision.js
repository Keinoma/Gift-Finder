// MOTEUR DE DÉCISION (SQUELETTE).
// Les deux fonctions ci-dessous sont des PLACEHOLDERS : elles font tourner le site
// mais ne sont pas intelligentes. La vraie logique (scoring via les tags) viendra ici.
//
// Entrées communes :
//   answers : [{ ideaId, value }]   (voir results.js)
//   data    : window.GF_DATA        (voir data.js)

window.Decision = (function () {

  // Nombre d'idées que l'utilisateur note avant d'afficher les résultats.
  const MAX_IDEAS = 5;

  // Retourne la prochaine idée à montrer à l'utilisateur, ou null s'il n'y en a plus.
  // TODO : choisir l'idée la plus utile à noter compte tenu des réponses précédentes
  //        (du plus général au plus précis, en explorant d'abord des familles variées).
  function getNextIdea(answers, data) {
    const seen = answers.map(a => a.ideaId);
    const next = data.ideas.find(i => !seen.includes(i.id));
    return next || null;
  }

  // Retourne les idées finales à proposer (3 à 5).
  // filters (optionnel) : { type: "object" | "activity" | "subscription", maxPrice: number }
  // TODO : calculer un score par idée à partir des tags des idées notées (oui / non / indécis),
  //        appliquer les filtres, puis diversifier le résultat.
  function getFinalIdeas(answers, data, filters) {
    return data.ideas.slice(0, 3);
  }

  return { getNextIdea, getFinalIdeas, MAX_IDEAS };
})();
