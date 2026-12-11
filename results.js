// ENREGISTREMENT DES RÉSULTATS d'un utilisateur.
// Stockage : localStorage du navigateur (rien n'est envoyé à un serveur).
// Une réponse = { ideaId: "i001", value: "yes" | "no" | "undecided", time: 1234567890 }

window.Results = (function () {
  const KEY = "giftfinder_session";

  function all() {
    try { return JSON.parse(localStorage.getItem(KEY)) || []; }
    catch (e) { return []; }
  }

  function save(ideaId, value) {
    const answers = all();
    answers.push({ ideaId: ideaId, value: value, time: Date.now() });
    try { localStorage.setItem(KEY, JSON.stringify(answers)); } catch (e) {}
    return answers;
  }

  function clear() {
    try { localStorage.removeItem(KEY); } catch (e) {}
  }

  // Pratique pour déboguer : Results.exportJSON() dans la console du navigateur.
  function exportJSON() {
    return JSON.stringify(all(), null, 2);
  }

  return { all, save, clear, exportJSON };
})();
