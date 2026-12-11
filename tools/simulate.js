// Vérifie la base et mesure la qualité de l'algorithme avec des utilisateurs simulés.
// Usage (depuis le dossier du projet) :
//   node tools/simulate.js                       -> 2000 utilisateurs, moteur decision.js
//   node tools/simulate.js 3000 decision.js autre_moteur.js   -> compare plusieurs moteurs
//   GF_CONFIG='{"MAX_IDEAS":20}' node tools/simulate.js       -> teste d'autres réglages
//
// Utilisateur simulé : il aime en secret 2 ou 3 thèmes (tags d'intérêt de niveau 2 ou 3)
// et 1 style ou trait de personnalité. Il répond :
//   - « oui » aux idées de ses thèmes (sauf 10 % de bruit),
//   - « oui » ou « indécis » aux thèmes voisins (même parent),
//   - « indécis » ou « non » à la même grande famille, « non » au reste.
//
// Mesures :
//   bonne idée     : au moins 1 des 5 idées finales est dans un thème qu'il aime
//   précision      : part des 5 idées finales qu'il aime
//   goûts couverts : part de ses 2-3 thèmes représentés dans les 5 idées finales
//   familles vues  : nombre de grandes familles différentes montrées sur les 12 premières cartes
//   répétition     : part des cartes consécutives qui partagent le même sous-thème (« basique »)

const fs = require("fs"), path = require("path"), vm = require("vm");
const root = path.join(__dirname, "..");
const args = process.argv.slice(2);
const N = parseInt(args.find(a => /^\d+$/.test(a)) || "2000", 10);
const engines = args.filter(a => a.endsWith(".js"));
if (!engines.length) engines.push("decision.js");

function load(engineFile) {
  const ctx = { window: {}, console, Math, Object, Set, Map, Infinity, Array, JSON, Number };
  vm.createContext(ctx);
  ["tags.js", "data.js", engineFile].forEach(f =>
    vm.runInContext(fs.readFileSync(path.join(root, f), "utf8"), ctx, { filename: f }));
  const D = ctx.window.Decision;
  if (process.env.GF_CONFIG) Object.assign(D.CONFIG, JSON.parse(process.env.GF_CONFIG));
  return { data: ctx.window.GF_DATA, D };
}

const { data } = load(engines[0]);
const tagById = Object.fromEntries(data.tags.map(t => [t.id, t]));
const rootOf = t => { while (tagById[t].parent) t = tagById[t].parent; return t; };
const ancestors = t => { const out = []; while (t) { out.push(t); t = tagById[t].parent; } return out; };

// ---------- 1. Validation de la base ----------
const problems = [];
const ids = new Set(), names = new Set();
data.ideas.forEach(i => {
  if (ids.has(i.id)) problems.push(i.id + " : id en double");
  ids.add(i.id);
  if (names.has(i.name.fr)) problems.push(i.id + " : nom en double « " + i.name.fr + " »");
  names.add(i.name.fr);
  if (i.tags.length < 3 || i.tags.length > 5) problems.push(i.id + " : " + i.tags.length + " tags (3 à 5 attendus)");
  if (new Set(i.tags).size !== i.tags.length) problems.push(i.id + " : tag répété");
  i.tags.forEach(t => { if (!tagById[t]) problems.push(i.id + " : tag inconnu " + t); });
  if (!i.tags.some(t => tagById[t] && tagById[t].group === "interets")) problems.push(i.id + " : aucun tag d'intérêt");
  if (!["object", "activity", "subscription"].includes(i.type)) problems.push(i.id + " : type invalide");
  if (!(i.price[0] <= i.price[1])) problems.push(i.id + " : prix incohérent");
  if (!(i.delivery >= 0)) problems.push(i.id + " : délai de livraison manquant");
});
const perRoot = {}, perLevel2 = {};
data.ideas.forEach(i => {
  const anc = new Set(i.tags.filter(t => tagById[t]?.group === "interets").flatMap(ancestors));
  anc.forEach(t => {
    if (tagById[t].level === 1) perRoot[t] = (perRoot[t] || 0) + 1;
    if (tagById[t].level === 2) perLevel2[t] = (perLevel2[t] || 0) + 1;
  });
});
const level2 = data.tags.filter(t => t.group === "interets" && t.level === 2).map(t => t.id);
const thin = level2.filter(t => (perLevel2[t] || 0) < 3);

console.log("=== Base ===");
console.log(data.ideas.length + " idées, " + data.tags.length + " tags");
console.log("Idées par grande famille :", Object.entries(perRoot).map(([k, v]) => k + " " + v).join(", "));
console.log("Sous-thèmes avec moins de 3 idées (" + thin.length + "/" + level2.length + ") :",
  thin.map(t => t + "(" + (perLevel2[t] || 0) + ")").join(", ") || "aucun");
const estimated = data.ideas.filter(i => i.deliveryEstimated).length;
console.log("Délais de livraison : " + (data.ideas.length - estimated) + " renseignés, " + estimated + " estimés (voir A_FAIRE.md)");
console.log(problems.length ? "PROBLÈMES :\n  " + problems.join("\n  ") : "Aucun problème détecté.");

// ---------- 2. Simulation ----------
let seed;
const rnd = () => { seed = (seed * 1664525 + 1013904223) % 4294967296; return seed / 4294967296; };
const ideaAnc = {};
data.ideas.forEach(i => { ideaAnc[i.id] = new Set(i.tags.flatMap(ancestors)); });
const interestTags = [...new Set(data.ideas.flatMap(i => i.tags))]
  .filter(t => tagById[t].group === "interets" && tagById[t].level >= 2);
const softTags = [...new Set(data.ideas.flatMap(i => i.tags))]
  .filter(t => ["style", "personnalite"].includes(tagById[t].group));

function makeUser() {
  const likes = new Set();
  const k = rnd() < 0.5 ? 2 : 3;
  while (likes.size < k) likes.add(interestTags[Math.floor(rnd() * interestTags.length)]);
  return { likes: [...likes], soft: softTags[Math.floor(rnd() * softTags.length)] };
}
const lovedTag = (u, i) => u.likes.find(t => ideaAnc[i.id].has(t));
const loves = (u, i) => !!lovedTag(u, i);
function answer(u, i) {
  const s = ideaAnc[i.id];
  const r = rnd();
  if (r < 0.05) return "undecided";
  if (r < 0.10) return rnd() < 0.5 ? "yes" : "no";
  let v = 0;
  if (loves(u, i)) v = 1;
  else if (u.likes.some(t => tagById[t].parent && tagById[tagById[t].parent].level >= 2 && s.has(tagById[t].parent))) v = 0.6;
  else if (u.likes.some(t => s.has(rootOf(t)))) v = 0.3;
  if (s.has(u.soft)) v += 0.3;
  if (v >= 0.8) return "yes";
  if (v >= 0.5) return rnd() < 0.5 ? "yes" : "undecided";
  if (v >= 0.3) return rnd() < 0.4 ? "undecided" : "no";
  return "no";
}
const mainLevel2 = i => {
  for (const t of i.tags) {
    if (tagById[t].group !== "interets") continue;
    const a = ancestors(t).find(x => tagById[x].level === 2);
    if (a) return a;
  }
  return null;
};

function run(engine) {
  seed = 12345;
  const { data, D } = engine === "hasard" ? load(engines[0]) : load(engine);
  if (D.setRandom) D.setRandom(rnd);
  const m = { hit: 0, prec: 0, cover: 0, roots: 0, repeat: 0, q: 0, n: 0 };
  for (let s = 0; s < N; s++) {
    const u = makeUser();
    const answers = [], shown = [];
    while (!D.shouldStop(answers, data)) {
      let idea;
      if (engine === "hasard") {
        const rest = data.ideas.filter(i => !shown.includes(i));
        idea = rest[Math.floor(rnd() * rest.length)];
      } else idea = D.getNextIdea(answers, data);
      if (!idea) break;
      shown.push(idea);
      answers.push({ ideaId: idea.id, value: answer(u, idea) });
    }
    const finals = engine === "hasard"
      ? [...data.ideas].sort(() => rnd() - 0.5).slice(0, 5)
      : D.getFinalIdeas(answers, data, {});
    const good = finals.filter(i => loves(u, i));
    m.n++;
    m.q += answers.length;
    if (good.length) m.hit++;
    m.prec += good.length / Math.max(1, finals.length);
    m.cover += new Set(good.map(i => lovedTag(u, i))).size / u.likes.length;
    m.roots += new Set(shown.slice(0, 12).flatMap(i => i.tags.filter(t => tagById[t].group === "interets").map(rootOf))).size;
    let rep = 0;
    for (let k = 1; k < shown.length; k++) if (mainLevel2(shown[k]) && mainLevel2(shown[k]) === mainLevel2(shown[k - 1])) rep++;
    m.repeat += rep / Math.max(1, shown.length - 1);
  }
  const pct = x => (100 * x / m.n).toFixed(1).padStart(5) + " %";
  console.log(engine.padEnd(18) + " | bonne idée " + pct(m.hit) + " | précision " + pct(m.prec) +
    " | goûts couverts " + pct(m.cover) + " | familles vues (12 1res) " + (m.roots / m.n).toFixed(1) +
    " | répétition " + pct(m.repeat) + " | cartes " + (m.q / m.n).toFixed(1));
}

console.log("\n=== Simulation (" + N + " utilisateurs à 2-3 goûts) ===");
["hasard"].concat(engines).forEach(run);
