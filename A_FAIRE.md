# À faire plus tard

## 1. Recherche web des marchands (prioritaire pour la mise en ligne)
But : savoir où acheter chaque idée, pour remplir les **vrais** délais de livraison, les liens et les prix.

Aujourd'hui, le délai de chaque idée est **estimé** dans `data.js` (fonction `estimateDelivery`) :
| Cas | Délai estimé |
|---|---|
| Activité ou abonnement (bon cadeau / e-billet) | 0 jour (immédiat) |
| Objet avec le tag « Dernière minute » | 1 jour |
| Objet standard | 3 jours |
| Objet « Fait main » | 7 jours |
| Objet « Personnalisé » | 10 jours |

`node tools/simulate.js` affiche combien de délais sont renseignés et combien sont estimés.

Pour chaque idée, il faudra trouver :
- 1 à 3 marchands par pays (CH, FR, DE) : nom, URL du produit, prix, délai de livraison annoncé, frais de port.
- Si possible, un programme d'affiliation (Amazon Partenaires, Awin, Tradedoubler, programmes directs des marchands…).

Format prévu dans `data.js`, en dernier argument de `idea(...)` :
```js
{ delivery: 2, link: "https://...",
  merchants: [ { name: "…", url: "https://…", price: 34.9, delivery: 2, countries: ["FR"] } ] }
```
Le site utilise déjà `delivery` et `link` ; `merchants` (plusieurs liens, choix selon le pays) reste à brancher dans l'interface.

Points d'attention :
- Les délais et les prix changent : prévoir une date de dernière vérification par marchand et une revérification régulière.
- La recherche peut être faite avec l'aide d'une IA, mais **dans un environnement séparé** (pas d'accès au compte Claude ni au PC depuis le site). Le site reste un site statique sans clé d'API.

## 2. Autres pistes
- Vraies photos pour chaque idée (`image: "img/…"`), avec des droits d'utilisation vérifiés.
- Enregistrement anonyme des sessions (réponses + clics « Voir / acheter ») pour apprendre les poids des tags (régression logistique) ou faire du filtrage collaboratif. Cela demande un petit serveur ou un service de stockage, et une mention RGPD.
- Embeddings de texte pour aider à tagger automatiquement les nouvelles idées et repérer les doublons.
- Détecter le pays de l'utilisateur pour activer le filtre `country` déjà prévu dans `decision.js`.
