# Gift Finder

Site d'aide au choix de cadeaux : on voit une idée de cadeau (visuel + courte description) et on la note « plutôt oui / plutôt non / indécis ». Après 15 à 30 idées (ou plus tôt si on clique sur « Dévoiler maintenant »), le site propose 5 idées adaptées avec un lien d'achat (dont jusqu'à 2 déjà aimées et 1 « idée surprise »), plus un rappel des autres coups de cœur.

## Lancer
Double-clic sur `index.html` (ou Live Server dans VS Code). Aucun serveur ni installation nécessaires.
Réponses rapides : boutons, clavier (← non, ↓ indécis, → oui) ou glisser la carte (droite = oui, gauche = non).

Contre la lassitude : dès la 6e carte, un bouton sur le côté (en bas à droite sur mobile) permet de **dévoiler les résultats avec les réponses déjà données**. Au-dessus, le nombre de choix restants (« Encore ~17 choix », exact pendant le départage). Depuis les résultats, « Continuer à affiner » reprend là où on s'était arrêté.

## Fichiers
- `index.html` : structure de la page (carte d'idée, écran résultats avec filtres).
- `style.css` : mise en forme.
- `app.js` : interface, textes FR/EN, clavier, glisser. Aucune logique de décision.
- `tags.csv` : **source de vérité** de l'arbre de tags (intérêts + groupes transversaux).
- `tags.js` : généré depuis `tags.csv` par `python build_tags.py` (à relancer après chaque modif du CSV).
- `data.js` : la base d'idées (285 idées, 3 à 5 tags chacune, au moins 3 idées par sous-thème).
- `results.js` : enregistre les notes dans le navigateur (`localStorage`, rien n'est envoyé).
- `decision.js` : moteur de décision v2.
- `tools/simulate.js` : valide la base et mesure la qualité de l'algo avec des utilisateurs simulés.
- `tools/archive/decision_v1.js` : l'ancien moteur, gardé pour comparaison.
- `A_FAIRE.md` : ce qui est gardé pour plus tard (recherche web des marchands et des délais de livraison, photos, données de sessions…).

## Algorithme v2

### Socle : filtrage par contenu (score par tags)
1. **Vecteur d'une idée** : tags propres = 1 × poids du groupe (intérêts 1, destinataire 0.8, personnalité 0.7, style 0.6, occasion 0.5). Parents hérités × 0.6 par niveau (`randonnee` 1 → `outdoor` 0.6 → `sport` 0.36). Les tags présents sur beaucoup d'idées pèsent un peu moins (pondération IDF).
2. **Profil** : oui = +1, non = −0.6, indécis = 0. Préférence d'un tag = votes / (observations + 1), entre −1 et +1.
3. **Score d'une idée** = moyenne pondérée des préférences de ses tags.

### Parcours en 3 phases
| Phase | Cartes | Principe |
|---|---|---|
| 1. On fait le tour de ses goûts | 1 à 12 | Tirage au hasard **réparti** : une idée par grande famille jamais montrée, tirée au hasard dans la famille, en variant aussi les styles. |
| 2. On creuse ce qui lui plaît | 13 à ~25 | **Thompson sampling** : chaque famille, puis chaque sous-thème, a une loi Beta(1 + oui, 1 + non). On tire un nombre dans chaque loi et on creuse celui qui sort le plus haut. On évite de répéter le sous-thème de la carte précédente. 10 % des cartes vont à une famille jamais aimée. |
| 3. Derniers départages | 4 cartes | Commence quand le top 5 a peu bougé sur les 4 dernières réponses (3 idées sur 5 en commun, au moins 3 « oui ») et pas avant la carte 16, ou au plus tard à la carte 26. On montre l'idée dont la réponse changerait le plus le top 5 (**gain d'information**). |

Le bouton latéral « Dévoiler maintenant » apparaît dès la carte 6 (`REVEAL_FROM`). Maximum : 30 cartes. Le nombre de choix restants est estimé par `Decision.remainingEstimate` : exact pendant le départage, sinon basé sur la durée typique d'une session (26 cartes, `EXPECTED_END`).

### Résultats
- Classement de toutes les idées non rejetées. Les idées notées « oui » sont autorisées (2 au maximum, petit bonus de score).
- Diversification (MMR) : on pénalise les idées trop proches d'une idée déjà retenue.
- La 5e place est une **idée surprise** : la mieux notée parmi les familles absentes des 4 premières.
- Filtres proposés seulement à la fin (on sonde d'abord les envies, puis on filtre) : type, budget, **délai de livraison maximal** (immédiat, 24 h, 3 jours, 1 semaine, 2 semaines).
- Explication « Parce qu'il ou elle aime : … ».

Tous les réglages sont dans `Decision.CONFIG`. Débogage dans la console du navigateur : `Decision.debug(Results.all(), GF_DATA)`.

### Algorithmes dont on s'inspire
- Filtrage par contenu (Music Genome Project de Pandora) : profil de goûts à partir des caractéristiques des objets.
- Bandits manchots : Thompson sampling pour équilibrer explorer et exploiter.
- Akinator / jeu des 20 questions : choisir la question qui apporte le plus d'information.
- Démarrage à froid des applis de swipe : commencer par un échantillon large et varié.
- MMR (Carbonell et Goldstein, 1998) : diversifier les résultats.
- Lissage bayésien des préférences.

## Résultats de simulation
1500 utilisateurs simulés qui aiment chacun 2 ou 3 thèmes précis et un style, avec 10 % de réponses bruitées. Commande : `node tools/simulate.js 1500 tools/archive/decision_v1.js decision.js`

| | Bonne idée (≥ 1 sur 5) | Précision | Goûts couverts | Familles vues (12 premières cartes) | Cartes |
|---|---|---|---|---|---|
| Hasard | 19 % | 4 % | 8 % | 9.7 | 11 |
| v1 (102 idées) | 46 % | 13 % | 20 % | 12.7 | 11 |
| v1 (285 idées) | 52 % | 19 % | 23 % | 11.9 | 10 |
| **v2 (285 idées)** | **81 %** | **44 %** | **42 %** | **15.7** | **27** |

« Goûts couverts » = part des 2-3 goûts de l'utilisateur représentés dans les 5 idées finales. Sans les idées déjà aimées dans les résultats, la v2 obtient encore 78 % de « bonne idée ». À nombre de cartes égal, la v2 fait nettement mieux que la v1 : le gain vient des phases, pas seulement du nombre de cartes. Les réglages (exploration, diversité, durée du ratissage…) changent le résultat de ± 2 points seulement.

## Ajouter une idée (règles de tagging)
- 3 à 5 tags, **les plus précis possible** (les parents sont hérités automatiquement).
- Au moins 1 tag d'intérêt et 1 ou 2 tags transversaux (style, personnalité, âge, relation, occasion).
- Garder au moins 3 idées par sous-thème (niveau 2) ; `tools/simulate.js` liste ceux qui en manquent.
- Lancer `node tools/simulate.js` : il signale tags inconnus, ids ou noms en double, nombre de tags incorrect, prix incohérents.

## Délais de livraison
Chaque idée a un champ `delivery` (jours ; 0 = bon cadeau ou e-billet envoyé immédiatement), affiché dans sa fiche et utilisé par le filtre. **Pour l'instant, les délais sont estimés** (fonction `estimateDelivery` dans `data.js` : activité ou abonnement 0, objet « dernière minute » 1, objet standard 3, fait main 7, personnalisé 10). Les vrais délais viendront de la recherche des marchands : voir `A_FAIRE.md`. Pour renseigner un vrai délai : `{ delivery: 2 }` en dernier argument de l'idée.

## Photos et liens
Ajouter `{ image: "img/nom.jpg" }` en dernier argument d'une idée dans `data.js` ; sans image, l'emoji est affiché.
Lien marchand : `{ link: "https://..." }` ; sans lien, une recherche Google Shopping est générée à partir du nom.

## Pistes suivantes
- Enregistrer les sessions anonymes (réponses + clics sur « Voir / acheter ») pour apprendre les poids des tags (régression logistique) ou faire du filtrage collaboratif. Le tirage aléatoire des phases 1 et 2 rend ces données peu biaisées.
- Embeddings de texte pour aider à tagger automatiquement les nouvelles idées et repérer les doublons.
- Vraies photos et liens affiliés.
