# Gift Finder (squelette)

Site d'aide au choix de cadeaux : on voit une idée de cadeau (visuel + courte description) et on la note « plutôt oui / plutôt non / indécis ». Après quelques idées, le site propose une sélection finale avec un lien d'achat.

## Lancer
Double-clic sur `index.html` (ou Live Server dans VS Code). Aucun serveur ni installation nécessaires.

## Fichiers
- `index.html` : structure de la page (carte d'idée, écran résultats).
- `style.css` : mise en forme minimale.
- `app.js` : interface et textes FR/EN. Affiche l'idée en cours, enregistre la note, affiche les résultats. Aucune logique de décision.
- `data.js` : « base de données » : arbre de tags et liste d'idées (nom, description, emoji ou image, type, prix, tags, pays, lien).
- `results.js` : enregistre les notes de l'utilisateur dans le navigateur (`localStorage`).
- `decision.js` : moteur de décision. **Squelette** : `getNextIdea` et `getFinalIdeas` sont des placeholders à remplacer.

## Fonctionnement
1. `app.js` demande à `decision.js` la prochaine idée à montrer.
2. L'utilisateur la note ; `results.js` enregistre la note.
3. Après `MAX_IDEAS` idées notées, `decision.js` renvoie les idées finales.
4. `app.js` les affiche avec leur lien.

## Photos
Ajouter `image: "img/nom.jpg"` à une idée dans `data.js` ; sans image, l'emoji est affiché.
