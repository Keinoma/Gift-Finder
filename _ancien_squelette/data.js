// BASE DE DONNÉES (version simple).
// Chargée comme un script classique pour fonctionner en double-cliquant sur index.html
// (fetch() d'un fichier .json est bloqué en local par le navigateur).
//
// Champs d'une idée :
//   name, description : { fr, en }
//   emoji  : affiché si aucune image n'est fournie
//   image  : (optionnel) chemin ou URL d'une photo, ex. "img/gourde.jpg"
//   type   : "object" | "activity" | "subscription"
//   price  : [min, max] en EUR, approximatif
//   tags   : identifiants de l'arbre ci-dessous (servira au scoring)
//   countries : pays où l'idée est achetable (codes ISO)
//   link   : lien marchand (à remplacer par un lien affilié plus tard)

window.GF_DATA = {

  // Arbre de catégories, du général (parent = null) au précis.
  tags: [
    { id: "sport",    parent: null,      label: { fr: "Sport",               en: "Sports" } },
    { id: "outdoor",  parent: "sport",   label: { fr: "Plein air",           en: "Outdoor" } },
    { id: "cuisine",  parent: null,      label: { fr: "Cuisine",             en: "Cooking" } },
    { id: "gourmand", parent: "cuisine", label: { fr: "Produits gourmands",  en: "Gourmet food" } },
    { id: "lecture",  parent: null,      label: { fr: "Lecture",             en: "Reading" } },
    { id: "tech",     parent: null,      label: { fr: "Technologie",         en: "Technology" } },
    { id: "detente",  parent: null,      label: { fr: "Détente",             en: "Relaxing" } }
  ],

  ideas: [
    { id: "i001", emoji: "🧴", type: "object",       price: [20, 40],  tags: ["sport", "outdoor"],    countries: ["CH","FR","DE"], link: "https://example.com/search?q=gourde+isotherme",
      name: { fr: "Gourde isotherme", en: "Insulated bottle" },
      description: { fr: "Garde le chaud ou le froid pendant des heures, idéale en balade.", en: "Keeps drinks hot or cold for hours, great for walks." } },

    { id: "i002", emoji: "🌲", type: "activity",     price: [25, 60],  tags: ["sport", "outdoor"],    countries: ["FR"], link: "https://example.com/search?q=accrobranche",
      name: { fr: "Sortie accrobranche", en: "Treetop adventure day" },
      description: { fr: "Une journée de parcours dans les arbres, en famille ou entre amis.", en: "A day of treetop courses with family or friends." } },

    { id: "i003", emoji: "🍫", type: "object",       price: [15, 35],  tags: ["cuisine", "gourmand"], countries: ["CH","FR","DE"], link: "https://example.com/search?q=chocolats",
      name: { fr: "Coffret de chocolats fins", en: "Fine chocolate box" },
      description: { fr: "Une sélection de chocolats d'artisans à partager ou à garder pour soi.", en: "A selection of artisan chocolates to share or keep." } },

    { id: "i004", emoji: "🍵", type: "subscription", price: [20, 30],  tags: ["detente", "gourmand"], countries: ["CH","FR","DE"], link: "https://example.com/search?q=box+the",
      name: { fr: "Abonnement box de thés", en: "Tea subscription box" },
      description: { fr: "Chaque mois, de nouveaux thés à découvrir livrés à la maison.", en: "New teas to discover, delivered home every month." } },

    { id: "i005", emoji: "📖", type: "object",       price: [90, 160], tags: ["lecture", "tech"],     countries: ["CH","FR","DE"], link: "https://example.com/search?q=liseuse",
      name: { fr: "Liseuse électronique", en: "E-reader" },
      description: { fr: "Toute une bibliothèque dans la poche, agréable à lire même au soleil.", en: "A whole library in your pocket, readable even in sunlight." } },

    { id: "i006", emoji: "🎧", type: "subscription", price: [10, 20],  tags: ["lecture", "detente"],  countries: ["CH","FR","DE"], link: "https://example.com/search?q=livres+audio",
      name: { fr: "Abonnement livres audio", en: "Audiobook subscription" },
      description: { fr: "Des milliers de livres à écouter en route, en cuisinant ou avant de dormir.", en: "Thousands of books to listen to on the go or before bed." } },

    { id: "i007", emoji: "🕯️", type: "object",      price: [15, 40],  tags: ["detente"],             countries: ["CH","FR","DE"], link: "https://example.com/search?q=bougie+parfumee",
      name: { fr: "Bougie parfumée artisanale", en: "Handmade scented candle" },
      description: { fr: "Une ambiance chaleureuse pour les soirées tranquilles.", en: "A cozy atmosphere for quiet evenings." } },

    { id: "i008", emoji: "🔊", type: "object",       price: [30, 80],  tags: ["tech", "detente"],     countries: ["CH","FR","DE"], link: "https://example.com/search?q=enceinte+bluetooth",
      name: { fr: "Enceinte Bluetooth portable", en: "Portable Bluetooth speaker" },
      description: { fr: "Du bon son partout, à la maison comme en pique-nique.", en: "Good sound anywhere, at home or on a picnic." } }
  ]
};
