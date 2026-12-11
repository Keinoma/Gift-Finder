// BASE DE DONNÉES (version simple, chargée comme script classique pour fonctionner
// en double-cliquant sur index.html : fetch() d'un .json est bloqué en local).
//
// L'arbre de tags vient de tags.js (généré depuis tags.csv par build_tags.py).
//
// Une idée = idea(id, emoji, type, [prixMin, prixMax], [tags], nomFR, nomEN, descFR, descEN, options)
//   type   : "object" | "activity" | "subscription"
//   tags   : 3 à 5 tags LES PLUS PRÉCIS possible. Les parents sont hérités automatiquement
//            par decision.js (ex. "randonnee" => aussi "outdoor" et "sport", avec un poids moindre).
//            Mettre au moins 1 tag d'intérêt + 1 ou 2 tags transversaux (style, personnalité,
//            âge, relation) : ce sont eux qui relient des idées de familles différentes.
//   options (facultatif) : { image: "img/x.jpg", link: "https://...", countries: ["FR"], delivery: 3 }
//            Sans link, le site génère une recherche marchande à partir du nom.
//            Sans countries, l'idée est considérée achetable en CH, FR, DE.
//            delivery = délai de livraison maximal en jours (0 = bon cadeau / e-billet envoyé
//            immédiatement). Sans delivery, le délai est ESTIMÉ par estimateDelivery() ci-dessous
//            (deliveryEstimated = true) en attendant la recherche des marchands (voir A_FAIRE.md).

(function () {
  const ideas = [];

  // Délai estimé tant qu'on ne connaît pas le marchand :
  //   activité ou abonnement -> bon cadeau / e-billet envoyé tout de suite (0 jour)
  //   objet « dernière minute » -> 1 jour ; objet standard -> 3 jours
  //   fait main -> 7 jours ; personnalisé (gravure, impression...) -> 10 jours
  function estimateDelivery(type, tags) {
    if (type !== "object") return 0;
    if (tags.includes("sty_personnalise")) return 10;
    if (tags.includes("sty_fait_main")) return 7;
    if (tags.includes("sty_dernier_moment")) return 1;
    return 3;
  }

  function idea(id, emoji, type, price, tags, nameFr, nameEn, descFr, descEn, opt) {
    opt = opt || {};
    ideas.push({
      id, emoji, type, price, tags,
      name: { fr: nameFr, en: nameEn },
      description: { fr: descFr, en: descEn },
      image: opt.image, link: opt.link,
      countries: opt.countries || ["CH", "FR", "DE"],
      delivery: opt.delivery ?? estimateDelivery(type, tags),
      deliveryEstimated: opt.delivery == null
    });
  }

  // ---------- SPORT ----------
  idea("i001", "🧴", "object", [20, 40], ["randonnee", "sty_pratique", "sty_ecolo", "per_aventurier"],
    "Gourde isotherme", "Insulated bottle",
    "Garde le chaud ou le froid pendant des heures, idéale en balade.", "Keeps drinks hot or cold for hours, great for walks.");
  idea("i002", "🌲", "activity", [25, 60], ["outdoor", "sensations", "sty_a_partager", "per_aventurier"],
    "Sortie accrobranche", "Treetop adventure day",
    "Une journée de parcours dans les arbres, en famille ou entre amis.", "A day of treetop courses with family or friends.", { countries: ["FR", "CH"] });
  idea("i003", "🎒", "object", [50, 120], ["randonnee", "accessoires_voyage", "sty_pratique", "per_aventurier"],
    "Sac à dos de randonnée", "Hiking backpack",
    "Léger, ventilé et plein de poches, pour les sorties à la journée.", "Light, ventilated and full of pockets, for day hikes.");
  idea("i004", "🔦", "object", [25, 60], ["camping", "randonnee", "sty_pratique"],
    "Lampe frontale rechargeable", "Rechargeable headlamp",
    "Mains libres pour le camping, les bivouacs ou les pannes de courant.", "Hands-free light for camping, bivouacs or power cuts.");
  idea("i005", "🏕️", "object", [25, 60], ["camping", "detente", "accessoires_voyage", "per_aventurier"],
    "Hamac de voyage ultraléger", "Ultralight travel hammock",
    "Se plie dans une poche et s'accroche entre deux arbres en deux minutes.", "Folds into a pouch and hangs between two trees in minutes.");
  idea("i006", "🚲", "object", [20, 45], ["velo", "bricolage", "sty_pratique"],
    "Multi-outil vélo", "Bike multi-tool",
    "Tout pour réparer une crevaison ou régler son vélo en route.", "Everything to fix a flat or adjust a bike on the road.");
  idea("i007", "🏃", "object", [150, 300], ["course_a_pied", "objets_connectes", "per_aventurier"],
    "Montre GPS de course", "GPS running watch",
    "Distance, allure, cardio : pour suivre ses progrès à chaque sortie.", "Distance, pace, heart rate: track progress on every run.");
  idea("i008", "🧘", "object", [40, 80], ["yoga_pilates", "meditation", "sty_ecolo"],
    "Tapis de yoga en liège", "Cork yoga mat",
    "Naturel, antidérapant et agréable au toucher.", "Natural, non-slip and pleasant to the touch.");
  idea("i009", "🤿", "activity", [60, 120], ["plongee", "sensations", "per_aventurier", "sty_original"],
    "Baptême de plongée", "Try-dive experience",
    "Une première respiration sous l'eau, encadrée par un moniteur.", "A first breath underwater, with an instructor.");
  idea("i010", "🎿", "activity", [40, 90], ["ski", "snowboard", "sty_a_partager", "per_aventurier"],
    "Journée de ski (forfait)", "Ski day pass",
    "Un forfait journée dans une station, pour profiter de la neige.", "A day pass at a resort to enjoy the snow.");
  idea("i011", "🧗", "activity", [25, 50], ["escalade", "sty_a_partager", "per_aventurier"],
    "Initiation escalade en salle", "Indoor climbing intro",
    "Une séance encadrée pour découvrir la grimpe, sans matériel à acheter.", "A guided session to try climbing, no gear needed.");
  idea("i012", "👕", "object", [60, 100], ["supporter", "football", "vetements"],
    "Maillot de son équipe", "Team jersey",
    "Le maillot officiel de son club préféré, éventuellement floqué.", "The official shirt of their favourite club, optionally printed.");
  idea("i013", "🏟️", "activity", [30, 120], ["supporter", "sty_a_partager", "per_sociable"],
    "Places pour un match", "Match tickets",
    "Vivre l'ambiance du stade plutôt que devant la télé.", "Feel the stadium atmosphere instead of watching on TV.");
  idea("i014", "💪", "object", [20, 50], ["fitness", "sty_pratique", "per_aventurier"],
    "Kit d'élastiques de musculation", "Resistance band set",
    "Un mini-salle de sport qui tient dans un tiroir.", "A mini gym that fits in a drawer.");
  idea("i015", "🎾", "object", [40, 90], ["tennis", "padel_badminton", "sty_pratique"],
    "Raquette de padel", "Padel racket",
    "Pour s'initier au sport de raquette qui monte.", "To get into the fast-growing racket sport.");
  idea("i016", "⛳", "activity", [40, 90], ["golf", "sty_original", "age_adulte"],
    "Initiation au golf", "Golf taster lesson",
    "Une leçon découverte avec un pro sur un practice.", "An intro lesson with a pro on a driving range.");

  // ---------- CUISINE & BOISSONS ----------
  idea("i017", "🍫", "object", [15, 35], ["chocolat", "sty_fait_main", "rel_hote", "sty_dernier_moment"],
    "Coffret de chocolats fins", "Fine chocolate box",
    "Une sélection de chocolats d'artisans à partager ou à garder pour soi.", "A selection of artisan chocolates to share or keep.");
  idea("i018", "🍵", "subscription", [20, 30], ["the", "detente", "per_casanier"],
    "Abonnement box de thés", "Tea subscription box",
    "Chaque mois, de nouveaux thés à découvrir livrés à la maison.", "New teas to discover, delivered home every month.");
  idea("i019", "👩‍🍳", "activity", [50, 90], ["cuisine_monde", "cours_en_ligne", "per_curieux", "sty_a_partager"],
    "Cours de cuisine du monde", "World cuisine cooking class",
    "Apprendre à cuisiner thaï, libanais ou mexicain avec un chef.", "Learn Thai, Lebanese or Mexican cooking with a chef.");
  idea("i020", "🧁", "object", [25, 45], ["patisserie", "livres_pratiques", "per_createur"],
    "Kit pâtisserie et livre de recettes", "Baking kit and recipe book",
    "Moules, douilles et recettes pas à pas pour se lancer.", "Moulds, piping tips and step-by-step recipes.");
  idea("i021", "🔥", "object", [30, 70], ["barbecue", "equipement_cuisine", "per_sociable"],
    "Set d'ustensiles barbecue", "Barbecue tool set",
    "Pinces, spatule et thermomètre dans une mallette.", "Tongs, spatula and thermometer in a case.");
  idea("i022", "☕", "object", [40, 90], ["cafe", "equipement_cuisine", "sty_pratique"],
    "Moulin à café manuel", "Manual coffee grinder",
    "Pour moudre ses grains juste avant l'extraction : le goût change tout.", "Grind beans right before brewing: it changes everything.");
  idea("i023", "🫘", "subscription", [20, 35], ["cafe", "sty_fait_main", "per_curieux"],
    "Abonnement café de torréfacteur", "Craft coffee subscription",
    "Des cafés de spécialité fraîchement torréfiés chaque mois.", "Freshly roasted specialty coffee every month.");
  idea("i024", "🍷", "object", [35, 80], ["vin", "sty_a_partager", "rel_hote"],
    "Coffret dégustation de vins", "Wine tasting box",
    "Plusieurs petites bouteilles et des fiches pour comparer les cépages.", "Several small bottles and cards to compare grapes.");
  idea("i025", "🍇", "activity", [50, 100], ["vin", "cours_en_ligne", "per_curieux", "per_sociable"],
    "Atelier œnologie", "Wine tasting workshop",
    "Une soirée pour apprendre à déguster avec un sommelier.", "An evening learning to taste with a sommelier.");
  idea("i026", "🍺", "object", [40, 80], ["biere", "per_createur", "sty_original"],
    "Kit de brassage de bière maison", "Home brewing kit",
    "Brasser sa propre bière dans sa cuisine, en quelques semaines.", "Brew your own beer in your kitchen in a few weeks.");
  idea("i027", "🍸", "object", [30, 60], ["cocktails", "per_sociable", "sty_a_partager"],
    "Kit à cocktails", "Cocktail kit",
    "Shaker, doseur, cuillère et recettes pour jouer au barman.", "Shaker, jigger, spoon and recipes to play bartender.");
  idea("i028", "🧺", "object", [35, 80], ["epicerie_fine", "fromage_charcuterie", "rel_hote", "sty_a_partager"],
    "Panier d'épicerie fine", "Gourmet hamper",
    "Terrines, confitures, fromages affinés : un apéro de fête.", "Terrines, jams, aged cheeses: a festive spread.");
  idea("i029", "🍽️", "activity", [80, 200], ["restaurant", "sty_luxe", "sty_romantique"],
    "Dîner gastronomique", "Fine dining dinner",
    "Un bon pour un menu dégustation dans un restaurant étoilé ou réputé.", "A voucher for a tasting menu at a renowned restaurant.");
  idea("i030", "🌿", "object", [20, 40], ["potager", "cuisiner", "sty_ecolo", "per_curieux"],
    "Kit de culture d'aromatiques", "Herb growing kit",
    "Basilic, ciboulette et persil à faire pousser sur le rebord de la fenêtre.", "Basil, chives and parsley to grow on the windowsill.");
  idea("i031", "🔪", "object", [60, 150], ["equipement_cuisine", "cuisiner", "sty_luxe"],
    "Couteau de chef japonais", "Japanese chef's knife",
    "Une lame affûtée qui rend la cuisine plus agréable chaque jour.", "A razor-sharp blade that makes everyday cooking a joy.");

  // ---------- CULTURE ----------
  idea("i032", "📖", "object", [90, 160], ["liseuses_tablettes", "romans", "sty_pratique"],
    "Liseuse électronique", "E-reader",
    "Toute une bibliothèque dans la poche, agréable à lire même au soleil.", "A whole library in your pocket, readable even in sunlight.");
  idea("i033", "🎧", "subscription", [10, 20], ["lecture", "sty_pratique", "sty_dernier_moment"],
    "Abonnement livres audio", "Audiobook subscription",
    "Des milliers de livres à écouter en route, en cuisinant ou avant de dormir.", "Thousands of books to listen to on the go or before bed.");
  idea("i034", "🔎", "subscription", [20, 30], ["polar", "per_casanier", "sty_original"],
    "Box mensuelle de polars", "Monthly crime novel box",
    "Un thriller surprise et quelques douceurs chaque mois.", "A surprise thriller and a few treats every month.");
  idea("i035", "📚", "object", [30, 70], ["bd_manga", "univers_fiction", "age_ado", "per_casanier"],
    "Coffret intégrale BD ou manga", "Comic or manga box set",
    "Une série complète à dévorer d'une traite.", "A complete series to binge in one go.");
  idea("i036", "🎶", "object", [120, 300], ["ecoute_musique", "deco", "per_casanier"],
    "Platine vinyle", "Record player",
    "Le plaisir de poser un disque et d'écouter un album en entier.", "The joy of putting on a record and listening to a whole album.");
  idea("i037", "🎤", "activity", [40, 120], ["concerts", "per_sociable", "sty_a_partager"],
    "Places de concert", "Concert tickets",
    "Voir en vrai l'artiste qu'on écoute en boucle.", "See the artist they play on repeat, live.");
  idea("i038", "🎸", "object", [40, 80], ["instrument", "per_createur", "sty_original"],
    "Ukulélé pour débutant", "Beginner ukulele",
    "L'instrument le plus simple pour jouer ses premières chansons.", "The easiest instrument to play first songs.");
  idea("i039", "🎨", "object", [30, 70], ["dessin_peinture", "per_createur", "detente"],
    "Coffret d'aquarelle", "Watercolour set",
    "Pinceaux, pastilles de couleur et papier de qualité.", "Brushes, paint pans and quality paper.");
  idea("i040", "📸", "object", [70, 130], ["photographie", "photo_video", "sty_original", "per_sociable"],
    "Appareil photo instantané", "Instant camera",
    "Des photos imprimées sur le champ, à coller partout.", "Photos printed on the spot, to stick anywhere.");
  idea("i041", "🏛️", "subscription", [40, 80], ["musees", "histoire", "per_curieux"],
    "Pass musées annuel", "Annual museum pass",
    "Un an d'expositions en accès libre.", "A year of free access to exhibitions.", { countries: ["CH", "FR"] });
  idea("i042", "🎭", "activity", [30, 90], ["spectacles", "sty_romantique", "per_sociable"],
    "Places de théâtre ou de spectacle", "Theatre or show tickets",
    "Une soirée de scène : pièce, humour ou comédie musicale.", "A night out: play, stand-up or musical.");
  idea("i043", "🔭", "object", [100, 250], ["astronomie", "observation_nature", "per_curieux"],
    "Télescope débutant", "Beginner telescope",
    "Observer les cratères de la Lune et les anneaux de Saturne.", "See the Moon's craters and Saturn's rings.");
  idea("i044", "🎬", "subscription", [10, 25], ["cinema_series", "per_casanier", "sty_dernier_moment"],
    "Abonnement streaming ou carte ciné", "Streaming or cinema pass",
    "Des films et séries à volonté pendant plusieurs mois.", "Unlimited films and series for several months.");
  idea("i045", "📜", "object", [30, 70], ["histoire", "musees", "livres_pratiques", "per_curieux"],
    "Beau livre d'histoire illustré", "Illustrated history book",
    "Un grand livre richement illustré sur une époque ou une civilisation.", "A richly illustrated book on an era or civilisation.");

  // ---------- LOISIRS CRÉATIFS ----------
  idea("i046", "🏺", "activity", [50, 90], ["poterie_artisanat", "per_createur", "sty_fait_main"],
    "Atelier poterie", "Pottery workshop",
    "Tourner sa première tasse et repartir avec.", "Throw a first cup on the wheel and take it home.");
  idea("i047", "🧶", "object", [25, 50], ["couture_tricot", "per_createur", "per_casanier"],
    "Kit de tricot débutant", "Beginner knitting kit",
    "Laine, aiguilles et tuto pour tricoter son premier bonnet.", "Yarn, needles and a guide to knit a first hat.");
  idea("i048", "📓", "object", [20, 45], ["ecriture", "sty_personnalise", "sty_fait_main"],
    "Carnet en cuir gravé", "Engraved leather journal",
    "Un beau carnet à son nom, pour écrire, dessiner ou tout noter.", "A beautiful named notebook to write, sketch or plan.");
  idea("i049", "⚙️", "object", [30, 70], ["modelisme", "puzzle", "sty_original"],
    "Maquette mécanique en bois", "Wooden mechanical model kit",
    "Des centaines de pièces à assembler pour un objet qui bouge vraiment.", "Hundreds of parts to build a model that really moves.");
  idea("i050", "🔧", "object", [60, 130], ["bricolage", "sty_pratique", "age_adulte"],
    "Visseuse sans fil", "Cordless drill",
    "L'outil de base de tout bricoleur, pour monter, percer, réparer.", "Every DIYer's basic tool to assemble, drill and fix.");

  // ---------- JEUX ----------
  idea("i051", "🎲", "object", [25, 50], ["jeux_societe", "sty_a_partager", "per_sociable"],
    "Jeu de société coopératif", "Cooperative board game",
    "Gagner ou perdre tous ensemble : parfait pour les soirées.", "Win or lose together: perfect for game nights.");
  idea("i052", "🧩", "object", [15, 30], ["puzzle", "per_casanier", "detente"],
    "Puzzle de 1000 pièces", "1000-piece puzzle",
    "Un beau visuel à reconstituer tranquillement le week-end.", "A beautiful picture to piece together at a slow pace.");
  idea("i053", "🔐", "activity", [25, 40], ["escape_game", "sty_a_partager", "per_sociable"],
    "Session d'escape game", "Escape room session",
    "Une heure pour résoudre des énigmes en équipe.", "One hour to solve puzzles as a team.");
  idea("i054", "🎮", "object", [30, 70], ["jeux_video", "per_casanier", "sty_dernier_moment"],
    "Carte cadeau jeux vidéo", "Video game gift card",
    "Pour s'offrir le jeu qui lui fait envie, sur sa console.", "To pick the game they want, on their console.");
  idea("i055", "🐉", "object", [25, 50], ["jeux_role_cartes", "sf_fantasy", "sty_a_partager"],
    "Kit d'initiation au jeu de rôle", "Role-playing starter set",
    "Dés, règles et une première aventure à vivre entre amis.", "Dice, rules and a first adventure to play with friends.");

  // ---------- MAISON ----------
  idea("i056", "🕯️", "object", [15, 40], ["bougies_parfums", "sty_fait_main", "per_casanier", "rel_hote"],
    "Bougie parfumée artisanale", "Handmade scented candle",
    "Une ambiance chaleureuse pour les soirées tranquilles.", "A cozy atmosphere for quiet evenings.");
  idea("i057", "🪴", "object", [25, 60], ["plantes", "deco", "sty_ecolo"],
    "Plante d'intérieur et pot design", "Houseplant in a design pot",
    "Un coin de verdure facile à vivre, même sans main verte.", "An easy-going green corner, even without a green thumb.");
  idea("i058", "🛋️", "object", [30, 70], ["linge_maison", "per_casanier", "sty_pratique"],
    "Plaid très doux", "Super-soft throw blanket",
    "Pour les soirées canapé, film et chocolat chaud.", "For sofa evenings, films and hot chocolate.");
  idea("i059", "✨", "object", [30, 60], ["deco", "astronomie", "sty_personnalise", "sty_romantique"],
    "Carte du ciel personnalisée", "Custom star map",
    "L'état exact du ciel à une date et un lieu qui comptent.", "The exact night sky on a date and place that matter.");
  idea("i060", "🐦", "object", [20, 40], ["observation_nature", "jardinage", "sty_ecolo"],
    "Mangeoire à oiseaux en bois", "Wooden bird feeder",
    "Pour observer mésanges et rouges-gorges depuis la fenêtre.", "To watch tits and robins from the window.");

  // ---------- BIEN-ÊTRE & BEAUTÉ ----------
  idea("i061", "💆", "activity", [70, 150], ["spa_massage", "sty_romantique", "sty_luxe"],
    "Massage ou journée spa", "Massage or spa day",
    "Un vrai moment de pause, seul ou en duo.", "A real break, solo or for two.");
  idea("i062", "🧠", "subscription", [40, 70], ["meditation", "developpement_perso", "sty_pratique"],
    "Abonnement appli de méditation", "Meditation app subscription",
    "Quelques minutes par jour pour mieux gérer le stress et dormir.", "A few minutes a day to handle stress and sleep better.");
  idea("i063", "😴", "object", [25, 60], ["sommeil", "linge_maison", "sty_pratique"],
    "Masque de sommeil en soie", "Silk sleep mask",
    "Doux pour la peau et parfait en voyage comme à la maison.", "Gentle on skin, perfect at home or travelling.");
  idea("i064", "🧼", "object", [25, 60], ["soins_beaute", "sty_ecolo", "sty_fait_main"],
    "Coffret de soins naturels", "Natural skincare set",
    "Savons, baumes et huiles de fabrication artisanale.", "Handmade soaps, balms and oils.");
  idea("i065", "🌸", "object", [70, 150], ["parfum", "sty_luxe", "age_adulte"],
    "Parfum de créateur", "Niche perfume",
    "Une fragrance originale, loin des best-sellers.", "An original fragrance, far from the best-sellers.");
  idea("i066", "💄", "object", [25, 60], ["maquillage", "age_jeune_adulte", "age_ado"],
    "Palette de maquillage", "Makeup palette",
    "Des teintes pour le jour comme pour le soir.", "Shades for day and night looks.");

  // ---------- MODE ----------
  idea("i067", "💍", "object", [40, 120], ["bijoux", "sty_personnalise", "sty_romantique", "rel_partenaire"],
    "Bijou gravé", "Engraved jewellery",
    "Un collier ou bracelet avec une date ou des initiales.", "A necklace or bracelet with a date or initials.");
  idea("i068", "⌚", "object", [80, 250], ["montres", "sty_luxe", "age_adulte"],
    "Montre classique", "Classic watch",
    "Une montre élégante qui se porte tous les jours.", "An elegant watch for everyday wear.");
  idea("i069", "🧣", "object", [30, 70], ["accessoires_hiver", "sty_pratique", "rel_parent"],
    "Écharpe en laine mérinos", "Merino wool scarf",
    "Chaude, douce et qui ne gratte pas.", "Warm, soft and itch-free.");
  idea("i070", "👛", "object", [35, 90], ["sacs", "sty_pratique", "sty_fait_main"],
    "Portefeuille en cuir", "Leather wallet",
    "Fin, solide et fabriqué par un maroquinier.", "Slim, sturdy and made by a leather craftsman.");
  idea("i071", "👟", "object", [90, 180], ["chaussures", "age_jeune_adulte", "sty_original"],
    "Baskets en édition limitée", "Limited-edition sneakers",
    "Une paire qui ne passe pas inaperçue.", "A pair that won't go unnoticed.");

  // ---------- TECH ----------
  idea("i072", "🔊", "object", [30, 80], ["enceintes", "sty_a_partager", "per_sociable"],
    "Enceinte Bluetooth portable", "Portable Bluetooth speaker",
    "Du bon son partout, à la maison comme en pique-nique.", "Good sound anywhere, at home or on a picnic.");
  idea("i073", "🎧", "object", [150, 350], ["casques", "accessoires_voyage", "sty_luxe"],
    "Casque à réduction de bruit", "Noise-cancelling headphones",
    "Le silence en avion, en train ou en open space.", "Silence on planes, trains or in open-plan offices.");
  idea("i074", "💡", "object", [30, 70], ["maison_connectee", "deco", "gadgets"],
    "Ampoules connectées", "Smart light bulbs",
    "Changer la couleur et l'intensité de la lumière depuis son téléphone.", "Change light colour and brightness from the phone.");
  idea("i075", "🚁", "object", [60, 150], ["drones_cameras", "gadgets", "sty_original"],
    "Drone débutant avec caméra", "Beginner camera drone",
    "Filmer ses balades vues du ciel.", "Film outings from the sky.");
  idea("i076", "📍", "object", [30, 40], ["gadgets", "accessoires_voyage", "sty_pratique", "sty_dernier_moment"],
    "Traceur d'objets Bluetooth", "Bluetooth item tracker",
    "Retrouver ses clés ou sa valise en un instant.", "Find keys or luggage instantly.");
  idea("i077", "⌨️", "object", [60, 150], ["informatique", "jeux_video", "age_jeune_adulte"],
    "Clavier mécanique", "Mechanical keyboard",
    "Une frappe précise et satisfaisante, pour jouer ou travailler.", "Precise, satisfying typing for gaming or work.");
  idea("i078", "🔋", "object", [25, 50], ["gadgets", "camping", "sty_pratique"],
    "Batterie externe solaire", "Solar power bank",
    "Recharger son téléphone même loin de toute prise.", "Charge the phone far from any socket.");

  // ---------- VOYAGE & SENSATIONS ----------
  idea("i079", "🏡", "activity", [120, 250], ["weekend", "sty_romantique", "sty_original"],
    "Nuit insolite (cabane, bulle…)", "Unusual night stay (treehouse, bubble…)",
    "Une escapade dans un hébergement qui sort de l'ordinaire.", "A getaway in an out-of-the-ordinary place.");
  idea("i080", "🗺️", "object", [15, 30], ["voyage_lointain", "deco", "sty_drole"],
    "Carte du monde à gratter", "Scratch-off world map",
    "Gratter les pays visités, et rêver des prochains.", "Scratch off visited countries and dream of the next.");
  idea("i081", "🧳", "object", [20, 40], ["accessoires_voyage", "sty_pratique", "sty_dernier_moment"],
    "Organiseurs de valise", "Packing cubes",
    "Des pochettes pour ranger sa valise sans tout froisser.", "Pouches to pack neatly without creasing.");
  idea("i082", "🪂", "activity", [100, 250], ["sensations", "per_aventurier", "sty_original"],
    "Baptême de parapente", "Tandem paragliding flight",
    "Voler au-dessus des montagnes avec un pilote.", "Fly over mountains with a pilot.", { countries: ["CH", "FR"] });
  idea("i083", "🏎️", "activity", [100, 250], ["auto", "sensations", "sty_original"],
    "Stage de pilotage sur circuit", "Track driving experience",
    "Quelques tours au volant d'une sportive, avec un instructeur.", "A few laps behind the wheel of a sports car.");
  idea("i084", "🏍️", "object", [80, 200], ["moto", "gadgets", "sty_pratique"],
    "Intercom Bluetooth pour casque moto", "Bluetooth motorbike intercom",
    "Musique, GPS et appels en roulant.", "Music, GPS and calls while riding.");

  // ---------- ANIMAUX ----------
  idea("i085", "🐾", "object", [30, 70], ["chiens", "chats", "sty_personnalise", "deco"],
    "Portrait illustré de son animal", "Illustrated pet portrait",
    "Un dessin sur mesure de son compagnon à quatre pattes.", "A custom drawing of their four-legged friend.");
  idea("i086", "🐱", "object", [15, 40], ["chats", "sty_drole", "sty_dernier_moment"],
    "Jouet interactif pour chat", "Interactive cat toy",
    "Pour occuper le chat (et faire rire ses humains).", "Keeps the cat busy (and amuses its humans).");
  idea("i087", "🐶", "subscription", [25, 35], ["chiens", "sty_drole", "sty_original"],
    "Box mensuelle pour chien", "Monthly dog box",
    "Jouets et friandises surprises chaque mois.", "Surprise toys and treats every month.");

  // ---------- ENFANCE ----------
  idea("i088", "🧱", "object", [30, 80], ["jouets_construction", "jouets_educatifs", "age_enfant"],
    "Jeu de construction", "Building set",
    "Des heures de construction et d'imagination.", "Hours of building and imagination.");
  idea("i089", "🧪", "object", [25, 45], ["jouets_educatifs", "sciences", "age_enfant", "per_curieux"],
    "Kit d'expériences scientifiques", "Science experiment kit",
    "Volcans, cristaux et slime pour apprendre en s'amusant.", "Volcanoes, crystals and slime to learn while playing.");
  idea("i090", "🧸", "object", [25, 50], ["jouets_imaginaire", "age_bebe", "age_enfant"],
    "Grande peluche toute douce", "Big soft plush toy",
    "Le doudou géant à câliner.", "A giant cuddly friend.");
  idea("i091", "🛴", "object", [40, 90], ["jeux_exterieur_enfants", "age_enfant", "sty_pratique"],
    "Trottinette pour enfant", "Kids' scooter",
    "Pour filer au parc ou à l'école.", "To zoom to the park or school.");
  idea("i092", "📕", "object", [25, 40], ["livres_enfants", "sty_personnalise", "age_enfant"],
    "Livre personnalisé pour enfant", "Personalised children's book",
    "Une histoire dont l'enfant est le héros, avec son prénom.", "A story starring the child, with their name.");
  idea("i093", "👶", "object", [40, 90], ["puericulture", "age_bebe", "occ_naissance"],
    "Tapis d'éveil", "Baby play mat",
    "Couleurs, textures et jouets suspendus pour les premiers mois.", "Colours, textures and hanging toys for the first months.");

  // ---------- APPRENTISSAGE ----------
  idea("i094", "🗣️", "subscription", [60, 120], ["langues", "cours_en_ligne", "voyage_lointain", "per_curieux"],
    "Abonnement cours de langue", "Language course subscription",
    "Progresser en anglais, espagnol ou japonais à son rythme.", "Learn English, Spanish or Japanese at their own pace.");
  idea("i095", "💻", "subscription", [100, 180], ["cours_en_ligne", "developpement_perso", "per_curieux"],
    "Abonnement masterclass en ligne", "Online masterclass subscription",
    "Des cours vidéo donnés par des experts dans des dizaines de domaines.", "Video lessons by experts in dozens of fields.");
  idea("i096", "🗓️", "object", [20, 40], ["bureau", "ecriture", "sty_pratique", "rel_collegue"],
    "Agenda-planner de qualité", "Quality planner",
    "Pour organiser sa semaine et ses objectifs.", "To organise the week and goals.");

  // ---------- GEEK ----------
  idea("i097", "🦸", "object", [30, 90], ["figurines", "univers_fiction", "per_curieux"],
    "Figurine de collection", "Collectible figure",
    "Le personnage culte de sa saga préférée.", "The iconic character from their favourite saga.");
  idea("i098", "🏗️", "object", [60, 150], ["jouets_construction", "modelisme", "age_adulte", "per_createur"],
    "Set de construction pour adultes", "Building set for adults",
    "Un modèle détaillé à assembler puis exposer.", "A detailed model to build and display.");
  idea("i099", "🤪", "object", [10, 20], ["cafe", "sty_drole", "rel_collegue", "sty_dernier_moment"],
    "Mug humoristique", "Funny mug",
    "Le petit cadeau qui fait sourire au bureau.", "A small gift that brings a smile at the office.");

  // ---------- NATURE ----------
  idea("i100", "🌍", "object", [25, 45], ["zero_dechet", "sty_ecolo", "sty_pratique"],
    "Kit zéro déchet", "Zero-waste kit",
    "Gourde, pailles inox, emballages cire d'abeille et sacs à vrac.", "Bottle, steel straws, beeswax wraps and bulk bags.");
  idea("i101", "🔍", "object", [60, 150], ["observation_nature", "randonnee", "per_curieux"],
    "Jumelles d'observation", "Binoculars",
    "Pour observer oiseaux et paysages en randonnée.", "To watch birds and landscapes on hikes.");
  idea("i102", "📷", "object", [25, 60], ["photographie", "sty_personnalise", "rel_grand_parent", "per_casanier"],
    "Album photo personnalisé", "Personalised photo book",
    "Les meilleurs souvenirs de l'année, imprimés en beau livre.", "The year's best memories printed as a lovely book.");

  // =====================================================================
  // EXTENSION v2 : idées plus précises et plus originales, pour que chaque
  // sous-thème ait au moins 3 idées.
  // =====================================================================

  // ---------- SPORTS NAUTIQUES / HIVER / RAQUETTE / ÉQUIPE / COMBAT / GOLF ----------
  idea("i103", "🏄", "activity", [50, 90], ["surf_paddle", "sensations", "per_aventurier", "sty_a_partager"],
    "Cours de surf", "Surf lesson",
    "Une matinée pour se lever sur sa première vague, planche et combinaison fournies.", "A morning to stand up on a first wave, board and wetsuit included.", { countries: ["FR"] });
  idea("i104", "🛶", "activity", [30, 60], ["surf_paddle", "outdoor", "sty_a_partager", "per_aventurier"],
    "Balade en stand-up paddle", "Stand-up paddle outing",
    "Glisser sur un lac ou en bord de mer, accessible même aux débutants.", "Glide on a lake or along the coast, easy even for beginners.");
  idea("i105", "⛵", "activity", [80, 180], ["voile", "sensations", "sty_original", "per_aventurier"],
    "Initiation à la voile", "Sailing taster day",
    "Une journée sur un voilier avec un skipper pour apprendre les bases.", "A day on a sailboat with a skipper to learn the basics.");
  idea("i106", "🥽", "object", [25, 60], ["natation", "sty_pratique", "per_aventurier"],
    "Lunettes et bonnet de natation de qualité", "Quality swim goggles and cap",
    "Anti-buée, confortables : pour enchaîner les longueurs sans gêne.", "Anti-fog and comfortable, for lap after lap.");
  idea("i107", "🧤", "object", [40, 90], ["ski", "snowboard", "accessoires_hiver", "sty_pratique"],
    "Gants de ski chauffants", "Heated ski gloves",
    "Des mains au chaud toute la journée sur les pistes.", "Warm hands all day on the slopes.");
  idea("i108", "🏔️", "activity", [40, 80], ["sports_hiver", "randonnee", "per_aventurier", "sty_original"],
    "Sortie raquettes à neige guidée", "Guided snowshoe hike",
    "Une balade dans la neige vierge avec un accompagnateur montagne.", "A walk in fresh snow with a mountain guide.", { countries: ["CH", "FR"] });
  idea("i109", "🏸", "object", [30, 70], ["padel_badminton", "sty_a_partager", "jeux_exterieur_enfants"],
    "Set de badminton de jardin", "Garden badminton set",
    "Raquettes, volants et filet pour jouer partout en été.", "Rackets, shuttlecocks and net to play anywhere in summer.");
  idea("i110", "🎾", "activity", [40, 80], ["tennis", "sty_a_partager", "per_sociable"],
    "Cours de tennis particulier", "Private tennis lesson",
    "Une heure avec un moniteur pour progresser sur son revers.", "An hour with a coach to improve that backhand.");
  idea("i111", "🏀", "object", [25, 60], ["basket", "jeux_exterieur_enfants", "age_ado"],
    "Panneau de basket mural", "Wall-mounted basketball hoop",
    "Pour shooter dans la cour ou le jardin.", "For shooting hoops in the yard or garden.");
  idea("i112", "⚽", "object", [20, 40], ["football", "sports_equipe", "sty_pratique", "age_enfant"],
    "Ballon et mini-buts pliables", "Ball and foldable mini goals",
    "De quoi organiser un match n'importe où en deux minutes.", "Everything to set up a match anywhere in minutes.");
  idea("i113", "🥊", "object", [40, 90], ["sports_combat", "fitness", "per_aventurier"],
    "Gants et pattes d'ours de boxe", "Boxing gloves and focus mitts",
    "Pour s'entraîner à deux à la maison ou en salle.", "To train in pairs at home or at the gym.");
  idea("i114", "🥋", "activity", [40, 80], ["sports_combat", "sty_original", "per_curieux"],
    "Cours d'essai d'arts martiaux", "Martial arts trial classes",
    "Quelques séances de judo, boxe ou krav-maga pour découvrir.", "A few judo, boxing or krav maga sessions to try it out.");
  idea("i115", "🎯", "object", [30, 70], ["sports_combat", "jeux", "per_sociable", "sty_drole"],
    "Cible de lancer de haches (version mousse)", "Foam axe-throwing target",
    "Le défouloir du moment, version sans danger pour le salon.", "Today's favourite way to let off steam, living-room safe.");
  idea("i116", "🏌️", "object", [25, 60], ["golf", "sty_pratique", "age_senior"],
    "Tapis de putting d'intérieur", "Indoor putting mat",
    "Pour travailler son putting au bureau ou au salon.", "To practise putting at the office or in the living room.");
  idea("i117", "⛳", "object", [30, 60], ["golf", "sty_personnalise", "rel_parent"],
    "Balles de golf personnalisées", "Personalised golf balls",
    "Une douzaine de balles marquées à ses initiales.", "A dozen balls printed with their initials.");
  idea("i118", "📣", "object", [20, 45], ["supporter", "sty_drole", "per_sociable"],
    "Kit du parfait supporter", "Ultimate fan kit",
    "Écharpe, corne de brume et maquillage aux couleurs de son équipe.", "Scarf, air horn and face paint in their team's colours.");
  idea("i119", "🏋️", "subscription", [30, 60], ["fitness", "objets_connectes", "developpement_perso"],
    "Abonnement à une appli de coaching sportif", "Fitness coaching app subscription",
    "Des séances guidées adaptées à son niveau, sans matériel.", "Guided workouts adapted to their level, no equipment needed.");
  idea("i120", "🎣", "object", [40, 100], ["peche", "per_aventurier", "per_casanier"],
    "Kit de pêche télescopique", "Telescopic fishing kit",
    "Canne, moulinet et boîte de leurres, rangés dans un étui.", "Rod, reel and lure box packed in a case.");
  idea("i121", "🎣", "activity", [50, 120], ["peche", "outdoor", "sty_original"],
    "Journée de pêche avec un guide", "Guided fishing day",
    "Découvrir les bons coins et les techniques avec un pêcheur expérimenté.", "Discover the best spots and techniques with an expert angler.");
  idea("i122", "🚴", "object", [30, 70], ["velo", "objets_connectes", "sty_pratique"],
    "Éclairage vélo connecté", "Smart bike lights",
    "Avant et arrière rechargeables, avec feu stop automatique.", "Rechargeable front and rear lights with auto brake light.");
  idea("i123", "🚵", "activity", [40, 90], ["velo", "sensations", "per_aventurier"],
    "Location d'un VTT électrique pour une journée", "E-mountain bike day rental",
    "Grimper les cols sans souffrir et profiter des descentes.", "Climb passes effortlessly and enjoy the descents.");
  idea("i124", "🏃", "object", [20, 40], ["course_a_pied", "sty_pratique", "accessoires_voyage"],
    "Ceinture de running", "Running belt",
    "Téléphone, clés et gel énergétique, sans rien qui ballotte.", "Phone, keys and energy gel without bouncing.");

  // ---------- CUISINE & BOISSONS ----------
  idea("i125", "🧀", "subscription", [30, 50], ["fromage_charcuterie", "per_curieux", "sty_a_partager"],
    "Abonnement fromages de terroir", "Farmhouse cheese subscription",
    "Chaque mois, trois fromages affinés et leur histoire.", "Three aged cheeses and their story every month.");
  idea("i126", "🍯", "object", [20, 40], ["epicerie_fine", "sty_fait_main", "sty_ecolo", "rel_hote"],
    "Coffret de miels du monde", "World honey tasting box",
    "Miel de lavande, de châtaignier, de manuka : un voyage gustatif.", "Lavender, chestnut, manuka honey: a tasting journey.");
  idea("i127", "🌶️", "object", [20, 40], ["cuisine_monde", "epicerie_fine", "sty_original"],
    "Coffret d'épices du monde", "World spice collection",
    "Une douzaine d'épices rares avec des idées de recettes.", "A dozen rare spices with recipe ideas.");
  idea("i128", "🥖", "activity", [50, 90], ["patisserie", "cours_en_ligne", "per_createur"],
    "Atelier pain au levain chez un boulanger", "Sourdough workshop at a bakery",
    "Apprendre à faire son levain et repartir avec sa miche.", "Learn to make a starter and take home a loaf.");
  idea("i129", "🍝", "object", [50, 120], ["cuisiner", "equipement_cuisine", "cuisine_monde"],
    "Machine à pâtes fraîches", "Fresh pasta maker",
    "Tagliatelles et lasagnes maison en quelques tours de manivelle.", "Homemade tagliatelle and lasagne in a few turns.");
  idea("i130", "🍣", "object", [20, 45], ["cuisine_monde", "sty_a_partager", "per_curieux"],
    "Kit pour faire ses sushis", "Sushi-making kit",
    "Natte, riz, baguettes et guide illustré pour des makis réussis.", "Mat, rice, chopsticks and an illustrated guide.");
  idea("i131", "🥩", "object", [40, 90], ["barbecue", "sty_luxe", "rel_parent"],
    "Thermomètre à viande connecté", "Wireless meat thermometer",
    "La cuisson parfaite, suivie sur le téléphone.", "Perfect doneness, tracked on the phone.");
  idea("i132", "🪵", "object", [30, 70], ["barbecue", "sty_original", "per_sociable"],
    "Planches de fumage et sel fumé", "Smoking planks and smoked salt",
    "Pour donner un goût boisé aux grillades et aux poissons.", "To give grilled meat and fish a woody flavour.");
  idea("i133", "🍫", "activity", [40, 70], ["chocolat", "cours_en_ligne", "sty_a_partager", "age_enfant"],
    "Atelier chocolat chez un artisan", "Chocolate-making workshop",
    "Fabriquer ses tablettes et bonbons, puis les déguster.", "Make your own bars and bonbons, then taste them.");
  idea("i134", "🍰", "subscription", [25, 40], ["gourmandises", "per_casanier", "sty_original"],
    "Box mensuelle de douceurs régionales", "Monthly regional treats box",
    "Biscuits, confiseries et spécialités d'une région différente chaque mois.", "Biscuits, sweets and specialities from a new region each month.");
  idea("i135", "🫖", "object", [30, 70], ["the", "sty_fait_main", "detente", "rel_grand_parent"],
    "Théière en fonte et thés rares", "Cast-iron teapot and rare teas",
    "Le rituel du thé, avec une belle théière qui garde la chaleur.", "A tea ritual with a lovely heat-keeping teapot.");
  idea("i136", "🍵", "activity", [30, 60], ["the", "meditation", "sty_original", "per_curieux"],
    "Cérémonie du thé japonaise", "Japanese tea ceremony",
    "Une parenthèse calme pour découvrir le matcha et ses gestes.", "A calm moment to discover matcha and its rituals.");
  idea("i137", "☕", "activity", [40, 80], ["cafe", "cours_en_ligne", "per_curieux"],
    "Atelier barista", "Barista workshop",
    "Apprendre l'espresso parfait et le latte art.", "Learn the perfect espresso and latte art.");
  idea("i138", "🍷", "object", [40, 100], ["vin", "sty_luxe", "equipement_cuisine"],
    "Aérateur et carafe à vin", "Wine aerator and decanter",
    "Pour sublimer les vins rouges en quelques secondes.", "To open up red wines in seconds.");
  idea("i139", "🍾", "activity", [60, 150], ["vin", "weekend", "sty_romantique"],
    "Visite de domaine viticole avec dégustation", "Winery tour with tasting",
    "Les caves, les vignes et la dégustation avec le vigneron.", "Cellars, vineyards and a tasting with the winemaker.");
  idea("i140", "🍺", "subscription", [25, 45], ["biere", "per_curieux", "sty_a_partager"],
    "Box de bières artisanales", "Craft beer box",
    "Des bières de petites brasseries à découvrir chaque mois.", "Beers from small breweries to discover each month.");
  idea("i141", "🍻", "activity", [20, 40], ["biere", "per_sociable", "sty_a_partager"],
    "Visite de brasserie avec dégustation", "Brewery tour with tasting",
    "Voir comment naît une bière, puis goûter la production.", "See how beer is made, then taste the range.");
  idea("i142", "🥃", "object", [40, 90], ["cocktails", "sty_luxe", "rel_parent"],
    "Coffret de dégustation de whiskies", "Whisky tasting set",
    "Cinq échantillons de régions différentes et leurs fiches.", "Five samples from different regions with tasting notes.");
  idea("i143", "🍹", "activity", [40, 80], ["cocktails", "cours_en_ligne", "per_sociable"],
    "Cours de mixologie", "Mixology class",
    "Apprendre trois cocktails signature avec un barman.", "Learn three signature cocktails with a bartender.");
  idea("i144", "🍜", "activity", [40, 80], ["restaurant", "cuisine_monde", "per_curieux", "sty_a_partager"],
    "Visite gourmande guidée d'un quartier", "Guided food tour",
    "Une balade de dégustation en plusieurs étapes chez des artisans.", "A multi-stop tasting walk through local producers.");
  idea("i145", "🍽️", "activity", [60, 150], ["restaurant", "sty_original", "per_curieux"],
    "Dîner dans le noir", "Dining in the dark",
    "Un repas sans lumière où les autres sens prennent le relais.", "A meal in total darkness where other senses take over.");
  idea("i146", "🥟", "activity", [40, 90], ["restaurant", "sty_romantique", "cuisine_monde"],
    "Table d'hôte chez un chef à domicile", "Private chef dinner",
    "Un chef cuisine chez vous un menu sur mesure.", "A chef cooks a custom menu in your own kitchen.");

  // ---------- CULTURE ----------
  idea("i147", "📗", "subscription", [15, 30], ["romans", "per_casanier", "sty_original"],
    "Livre surprise emballé (box mystère)", "Blind-date-with-a-book box",
    "Un roman emballé avec seulement quelques indices sur l'histoire.", "A wrapped novel with just a few clues about the story.");
  idea("i148", "🪐", "object", [25, 50], ["sf_fantasy", "univers_fiction", "per_curieux"],
    "Coffret de romans de science-fiction", "Science-fiction novel box set",
    "Une trilogie culte, en belle édition.", "A cult trilogy in a beautiful edition.");
  idea("i149", "🧙", "object", [30, 70], ["sf_fantasy", "deco", "sty_original"],
    "Carte imprimée d'un monde imaginaire", "Fantasy world map print",
    "Une affiche vieillie de la carte d'un univers de fantasy.", "An aged-look poster of a fantasy world map.");
  idea("i150", "🔍", "object", [20, 40], ["polar", "escape_game", "sty_a_partager"],
    "Enquête criminelle à résoudre à la maison", "Murder mystery case file",
    "Un dossier d'enquête avec indices et témoignages.", "A case file with clues and witness statements.");
  idea("i151", "💭", "object", [15, 30], ["bd_manga", "sty_drole", "sty_dernier_moment"],
    "Album de BD humoristique", "Humorous comic album",
    "Un album qui fait rire, à lire et relire.", "A funny comic book to read again and again.");
  idea("i152", "🎞️", "object", [40, 90], ["cinema_series", "per_casanier", "deco"],
    "Vidéoprojecteur de poche", "Pocket projector",
    "Une séance ciné sur le mur de la chambre ou dans le jardin.", "A film screening on the bedroom wall or in the garden.");
  idea("i153", "🍿", "object", [20, 40], ["cinema_series", "sty_a_partager", "sty_drole"],
    "Coffret soirée cinéma", "Movie night box",
    "Machine à pop-corn, cornets et quiz cinéma.", "Popcorn maker, cones and a film quiz.");
  idea("i154", "🎟️", "subscription", [40, 80], ["cinema_series", "spectacles", "per_sociable"],
    "Carte de cinéma 10 places", "10-ticket cinema pass",
    "Dix séances à utiliser quand l'envie vient.", "Ten screenings to use whenever.");
  idea("i155", "🤹", "activity", [30, 70], ["spectacles", "sty_drole", "sty_a_partager", "age_enfant"],
    "Places de cirque contemporain", "Contemporary circus tickets",
    "Acrobaties et poésie pour petits et grands.", "Acrobatics and poetry for all ages.");
  idea("i156", "😂", "activity", [25, 50], ["spectacles", "sty_drole", "per_sociable"],
    "Soirée stand-up", "Stand-up comedy night",
    "Une soirée de rires avec des humoristes de la scène locale.", "An evening of laughs with local comedians.");
  idea("i157", "🎹", "subscription", [80, 150], ["instrument", "cours_en_ligne", "per_createur"],
    "Cours de piano en ligne", "Online piano course",
    "Apprendre ses morceaux préférés à son rythme.", "Learn favourite songs at their own pace.");
  idea("i158", "🥁", "object", [30, 60], ["instrument", "sty_drole", "age_enfant"],
    "Cajón pour débutant", "Beginner cajón",
    "Une percussion simple et entraînante pour jouer entre amis.", "A simple, catchy percussion box to play with friends.");
  idea("i159", "🎼", "activity", [80, 200], ["concerts", "weekend", "per_aventurier", "sty_a_partager"],
    "Pass pour un festival de musique", "Music festival pass",
    "Deux ou trois jours de concerts en plein air.", "Two or three days of open-air concerts.");
  idea("i160", "💿", "subscription", [25, 40], ["ecoute_musique", "per_curieux", "per_casanier"],
    "Abonnement vinyles surprise", "Vinyl record subscription",
    "Un disque choisi par des disquaires chaque mois.", "A record hand-picked by shop owners each month.");
  idea("i161", "🖼️", "activity", [40, 80], ["dessin_peinture", "cours_en_ligne", "sty_a_partager", "per_createur"],
    "Atelier peinture et vin", "Paint and sip workshop",
    "Peindre une toile guidée, un verre à la main.", "Paint a guided canvas with a glass in hand.");
  idea("i162", "✏️", "object", [25, 50], ["dessin_peinture", "ecriture", "per_createur"],
    "Kit de calligraphie", "Calligraphy kit",
    "Plumes, encres et cahier d'exercices pour une belle écriture.", "Nibs, inks and a workbook for beautiful lettering.");
  idea("i163", "📷", "activity", [50, 100], ["photographie", "cours_en_ligne", "per_curieux"],
    "Stage photo en extérieur", "Outdoor photography workshop",
    "Une demi-journée avec un photographe pour maîtriser son appareil.", "Half a day with a photographer to master the camera.");
  idea("i164", "🔬", "object", [40, 90], ["sciences", "jouets_educatifs", "per_curieux", "age_ado"],
    "Microscope pour débutant", "Beginner microscope",
    "Explorer l'infiniment petit : feuilles, cristaux, insectes.", "Explore the tiny world: leaves, crystals, insects.");
  idea("i165", "🦖", "activity", [20, 40], ["sciences", "musees", "age_enfant", "sty_a_partager"],
    "Entrée au muséum d'histoire naturelle", "Natural history museum tickets",
    "Dinosaures, minéraux et animaux du monde entier.", "Dinosaurs, minerals and animals from around the world.");
  idea("i166", "🏰", "activity", [20, 50], ["histoire", "weekend", "per_curieux"],
    "Visite d'un château avec guide", "Guided castle tour",
    "Les coulisses et anecdotes d'un monument historique.", "Behind-the-scenes stories of a historic monument.");
  idea("i167", "🌌", "activity", [20, 50], ["astronomie", "sty_romantique", "observation_nature"],
    "Soirée d'observation des étoiles", "Stargazing evening",
    "Une nuit guidée avec télescopes, loin des lumières de la ville.", "A guided night with telescopes, far from city lights.");

  // ---------- LOISIRS CRÉATIFS ----------
  idea("i168", "🪚", "activity", [60, 120], ["bricolage", "cours_en_ligne", "per_createur", "sty_fait_main"],
    "Atelier menuiserie", "Woodworking workshop",
    "Fabriquer son propre petit meuble ou une planche à découper.", "Build a small piece of furniture or a chopping board.");
  idea("i169", "🧵", "object", [80, 200], ["couture_tricot", "per_createur", "sty_pratique"],
    "Machine à coudre débutant", "Beginner sewing machine",
    "Pour retoucher, réparer et créer ses premiers vêtements.", "To alter, mend and make first garments.");
  idea("i170", "🪡", "object", [20, 40], ["couture_tricot", "sty_fait_main", "detente"],
    "Kit de broderie moderne", "Modern embroidery kit",
    "Un motif tendance à broder, cerceau et fils inclus.", "A trendy pattern to stitch, hoop and threads included.");
  idea("i171", "🏺", "object", [30, 60], ["poterie_artisanat", "per_createur", "per_casanier"],
    "Kit d'argile autodurcissante", "Air-dry clay kit",
    "Modeler bols et figurines sans four.", "Shape bowls and figurines without a kiln.");
  idea("i172", "🕯️", "object", [25, 45], ["poterie_artisanat", "bougies_parfums", "per_createur"],
    "Kit pour fabriquer ses bougies", "Candle-making kit",
    "Cire végétale, mèches et parfums pour créer ses bougies.", "Plant wax, wicks and scents to make your own candles.");
  idea("i173", "💎", "activity", [50, 100], ["poterie_artisanat", "bijoux", "per_createur", "sty_fait_main"],
    "Atelier création de bijoux", "Jewellery-making workshop",
    "Créer sa bague en argent avec un artisan bijoutier.", "Make a silver ring with a jeweller.");
  idea("i174", "🖋️", "object", [40, 100], ["ecriture", "sty_luxe", "bureau"],
    "Stylo plume de qualité", "Quality fountain pen",
    "Un bel instrument d'écriture qui donne envie d'écrire.", "A beautiful pen that makes writing a pleasure.");
  idea("i175", "📝", "object", [20, 40], ["ecriture", "developpement_perso", "sty_personnalise"],
    "Journal « une question par jour »", "One-question-a-day journal",
    "Cinq ans de souvenirs en une ligne par jour.", "Five years of memories, one line a day.");
  idea("i176", "🚂", "object", [60, 150], ["modelisme", "jouets_construction", "age_senior", "per_casanier"],
    "Coffret de train miniature", "Model train starter set",
    "Locomotive, wagons et rails pour un premier circuit.", "Locomotive, cars and track for a first layout.");
  idea("i177", "🛩️", "object", [25, 60], ["modelisme", "sty_original", "per_curieux"],
    "Maquette d'avion en métal à assembler", "Metal model airplane kit",
    "Des pièces découpées au laser à plier et assembler.", "Laser-cut parts to fold and assemble.");

  // ---------- JEUX ----------
  idea("i178", "🃏", "object", [10, 25], ["jeux_societe", "sty_drole", "sty_dernier_moment", "rel_collegue"],
    "Jeu d'ambiance de cartes", "Party card game",
    "Des parties rapides et pleines de fous rires.", "Quick games full of laughs.");
  idea("i179", "♟️", "object", [40, 120], ["jeux_societe", "sty_luxe", "deco"],
    "Jeu d'échecs en bois", "Wooden chess set",
    "Un plateau élégant qui reste en déco sur la table.", "An elegant board that stays out as decor.");
  idea("i180", "🧠", "object", [40, 70], ["jeux_societe", "per_curieux", "per_casanier"],
    "Jeu de stratégie expert", "Strategy board game",
    "Des parties longues et riches pour les joueurs passionnés.", "Long, rich games for keen players.");
  idea("i181", "🕹️", "object", [50, 120], ["jeux_video", "sty_original", "deco"],
    "Console rétro avec jeux intégrés", "Retro console with built-in games",
    "Les classiques des années 80-90 prêts à jouer.", "The 80s-90s classics, ready to play.");
  idea("i182", "🥽", "activity", [30, 60], ["jeux_video", "sensations", "sty_a_partager"],
    "Session de réalité virtuelle", "Virtual reality session",
    "Une heure d'immersion totale dans une salle VR.", "One hour of total immersion in a VR arcade.");
  idea("i183", "🧩", "object", [20, 40], ["puzzle", "escape_game", "per_curieux"],
    "Casse-têtes en bois", "Wooden brain teasers",
    "Six énigmes en bois à démonter et remonter.", "Six wooden puzzles to take apart and reassemble.");
  idea("i184", "🖼️", "object", [30, 60], ["puzzle", "sty_personnalise", "rel_grand_parent"],
    "Puzzle personnalisé avec une photo", "Custom photo puzzle",
    "Une photo de famille transformée en puzzle.", "A family photo turned into a jigsaw.");
  idea("i185", "🗝️", "object", [25, 40], ["escape_game", "sty_a_partager", "per_casanier"],
    "Escape game en boîte", "Escape room in a box",
    "Une aventure à énigmes à jouer à la maison entre amis.", "A puzzle adventure to play at home with friends.");
  idea("i186", "🔦", "activity", [30, 50], ["escape_game", "sensations", "sty_original"],
    "Jeu d'enquête grandeur nature en ville", "Outdoor city mystery game",
    "Résoudre une enquête en parcourant les rues avec son téléphone.", "Solve a mystery by exploring the streets with a phone.");

  // ---------- MAISON ----------
  idea("i187", "🛏️", "object", [60, 150], ["linge_maison", "sommeil", "sty_luxe"],
    "Parure de lit en lin lavé", "Washed linen bedding",
    "Douce, respirante, et de plus en plus belle au fil des lavages.", "Soft, breathable and better with every wash.");
  idea("i188", "🧦", "object", [20, 40], ["linge_maison", "per_casanier", "sty_drole"],
    "Chaussons douillets originaux", "Fun cosy slippers",
    "Des pantoufles moelleuses qui font sourire.", "Fluffy slippers that make you smile.");
  idea("i189", "🌸", "object", [30, 60], ["bougies_parfums", "deco", "sty_luxe"],
    "Diffuseur de parfum d'intérieur", "Reed diffuser",
    "Un parfum discret et durable pour toute la pièce.", "A subtle, long-lasting scent for the whole room.");
  idea("i190", "🪔", "object", [25, 50], ["bougies_parfums", "meditation", "sty_ecolo"],
    "Coffret d'encens naturels", "Natural incense set",
    "Bâtonnets aux résines et plantes, avec un porte-encens.", "Resin and herb sticks with a holder.");
  idea("i191", "🌵", "object", [20, 40], ["plantes", "sty_drole", "sty_dernier_moment"],
    "Terrarium de plantes grasses", "Succulent terrarium",
    "Un mini-jardin sous verre presque sans entretien.", "A mini garden under glass, almost no care needed.");
  idea("i192", "🪴", "subscription", [20, 35], ["plantes", "sty_ecolo", "per_casanier"],
    "Abonnement plantes d'intérieur", "Houseplant subscription",
    "Une nouvelle plante et sa fiche d'entretien chaque mois.", "A new plant and care card every month.");
  idea("i193", "🥕", "object", [30, 80], ["potager", "sty_ecolo", "age_senior"],
    "Carré potager surélevé", "Raised garden bed",
    "Cultiver légumes et aromatiques sans se baisser.", "Grow vegetables and herbs without bending down.");
  idea("i194", "🌱", "object", [20, 40], ["potager", "jardinage", "sty_ecolo", "age_enfant"],
    "Coffret de graines anciennes", "Heirloom seed collection",
    "Tomates, courges et fleurs de variétés oubliées.", "Tomatoes, squash and flowers from forgotten varieties.");
  idea("i195", "🧺", "object", [30, 70], ["jardinage", "sty_pratique", "rel_parent"],
    "Outils de jardinage avec trousse", "Garden tool set with bag",
    "Sécateur, transplantoir et gants dans un sac en toile.", "Pruners, trowel and gloves in a canvas bag.");
  idea("i196", "🍳", "object", [40, 90], ["equipement_cuisine", "sty_ecolo", "sty_pratique"],
    "Poêle en fonte", "Cast-iron skillet",
    "Indestructible, elle se transmet de génération en génération.", "Indestructible, passed down for generations.");
  idea("i197", "🖼️", "object", [40, 100], ["deco", "sty_original", "per_createur"],
    "Affiche d'artiste en édition limitée", "Limited-edition art print",
    "Une sérigraphie signée et numérotée.", "A signed and numbered screen print.");

  // ---------- BIEN-ÊTRE & BEAUTÉ ----------
  idea("i198", "🛁", "object", [25, 50], ["spa_massage", "soins_beaute", "per_casanier"],
    "Coffret bain moussant et sels", "Bath salts and bubble bath set",
    "De quoi transformer la salle de bains en spa.", "Everything to turn the bathroom into a spa.");
  idea("i199", "💆", "object", [30, 80], ["spa_massage", "objets_connectes", "sty_pratique"],
    "Pistolet de massage", "Massage gun",
    "Pour détendre les muscles après le sport ou une longue journée.", "To relax muscles after sport or a long day.");
  idea("i200", "🧖", "object", [25, 60], ["soins_beaute", "sty_luxe", "age_jeune_adulte"],
    "Coffret de soins visage coréens", "Korean skincare set",
    "Les étapes d'une routine coréenne en formats découverte.", "A Korean routine's steps in trial sizes.");
  idea("i201", "🧔", "object", [25, 60], ["soins_beaute", "sty_pratique", "rel_partenaire"],
    "Kit d'entretien de barbe", "Beard care kit",
    "Huile, baume, peigne et ciseaux pour une barbe soignée.", "Oil, balm, comb and scissors for a well-kept beard.");
  idea("i202", "🧪", "activity", [60, 120], ["parfum", "cours_en_ligne", "per_createur", "sty_original"],
    "Atelier création de parfum", "Perfume-making workshop",
    "Composer sa propre fragrance avec un parfumeur.", "Create a personal fragrance with a perfumer.");
  idea("i203", "🌺", "object", [30, 60], ["parfum", "sty_original", "sty_dernier_moment"],
    "Coffret découverte de parfums", "Perfume discovery set",
    "Plusieurs échantillons pour trouver sa signature olfactive.", "Several samples to find a signature scent.");
  idea("i204", "💋", "object", [20, 45], ["maquillage", "sty_ecolo", "age_adulte"],
    "Rouges à lèvres bio rechargeables", "Refillable organic lipsticks",
    "Un bel étui et des recharges de teintes naturelles.", "A pretty case and natural-shade refills.");
  idea("i205", "🪞", "object", [30, 70], ["maquillage", "sty_pratique", "accessoires_voyage"],
    "Miroir lumineux de voyage", "Lighted travel mirror",
    "Un miroir LED pliable pour se maquiller partout.", "A foldable LED mirror for make-up anywhere.");
  idea("i206", "😌", "object", [30, 60], ["meditation", "sommeil", "objets_connectes"],
    "Réveil lumière naturelle", "Sunrise alarm clock",
    "Se réveiller en douceur avec une lumière qui imite l'aube.", "Wake gently with light that mimics dawn.");
  idea("i207", "🛌", "object", [40, 90], ["sommeil", "sty_pratique", "linge_maison"],
    "Couverture lestée", "Weighted blanket",
    "Une couverture apaisante qui aide à s'endormir.", "A calming blanket that helps fall asleep.");

  // ---------- MODE ----------
  idea("i208", "🧥", "object", [80, 200], ["vetements", "sty_ecolo", "per_aventurier"],
    "Veste d'extérieur éco-conçue", "Eco-designed outdoor jacket",
    "Imperméable, respirante et fabriquée en matières recyclées.", "Waterproof, breathable and made from recycled materials.");
  idea("i209", "👕", "object", [25, 50], ["vetements", "sty_personnalise", "sty_drole"],
    "T-shirt personnalisé", "Custom T-shirt",
    "Un t-shirt avec un dessin, une phrase ou une private joke.", "A tee with a drawing, a quote or an inside joke.");
  idea("i210", "🥾", "object", [90, 180], ["chaussures", "randonnee", "sty_pratique"],
    "Chaussures de randonnée légères", "Lightweight hiking shoes",
    "Accroche et confort pour les sentiers comme pour la ville.", "Grip and comfort for trails and town.");
  idea("i211", "🩴", "object", [30, 70], ["chaussures", "linge_maison", "sty_ecolo"],
    "Chaussons en laine bouillie", "Boiled wool slippers",
    "Chauds, respirants et fabriqués artisanalement.", "Warm, breathable and handmade.");
  idea("i212", "📿", "object", [30, 80], ["bijoux", "sty_fait_main", "sty_ecolo"],
    "Bracelet artisanal en pierres naturelles", "Handmade gemstone bracelet",
    "Un bijou unique façonné par un artisan local.", "A unique piece made by a local craftsperson.");
  idea("i213", "🔗", "object", [50, 150], ["bijoux", "rel_partenaire", "sty_luxe"],
    "Boucles d'oreilles en or", "Gold earrings",
    "Un classique raffiné qui se porte tous les jours.", "A refined classic for everyday wear.");
  idea("i214", "⌚", "object", [40, 90], ["montres", "sty_original", "sty_ecolo"],
    "Montre en bois", "Wooden watch",
    "Légère, originale et douce au poignet.", "Light, unusual and soft on the wrist.");
  idea("i215", "🗃️", "object", [30, 70], ["montres", "bijoux", "sty_pratique", "rel_partenaire"],
    "Boîte à montres et bijoux", "Watch and jewellery box",
    "Un écrin pour ranger et protéger ses précieux.", "A case to store and protect treasures.");
  idea("i216", "🎒", "object", [50, 130], ["sacs", "informatique", "sty_pratique", "age_jeune_adulte"],
    "Sac à dos urbain pour ordinateur", "Urban laptop backpack",
    "Compartiment matelassé, anti-vol et imperméable.", "Padded laptop pocket, anti-theft and waterproof.");
  idea("i217", "👜", "object", [60, 180], ["sacs", "sty_fait_main", "sty_luxe"],
    "Sac en cuir de maroquinier", "Artisan leather bag",
    "Un sac durable, cousu main, qui se patine avec le temps.", "A durable hand-stitched bag that ages beautifully.");
  idea("i218", "🧤", "object", [30, 70], ["accessoires_hiver", "objets_connectes", "sty_pratique"],
    "Gants tactiles en laine", "Touchscreen wool gloves",
    "Pour utiliser son téléphone sans avoir froid aux doigts.", "Use the phone without cold fingers.");
  idea("i219", "🧢", "object", [20, 45], ["accessoires_hiver", "sty_fait_main", "age_ado"],
    "Bonnet tricoté main", "Hand-knitted beanie",
    "Chaud, doux et fabriqué à la main.", "Warm, soft and handmade.");

  // ---------- TECH ----------
  idea("i220", "🎙️", "object", [50, 120], ["audio", "informatique", "per_createur"],
    "Micro USB pour podcast", "USB podcast microphone",
    "Pour enregistrer un podcast ou des vidéos avec un son pro.", "Record podcasts or videos with pro sound.");
  idea("i221", "🎧", "object", [40, 90], ["casques", "course_a_pied", "sty_pratique"],
    "Écouteurs sport sans fil", "Wireless sport earbuds",
    "Tiennent bien en courant, résistent à la sueur.", "Stay put while running, sweat-resistant.");
  idea("i222", "📻", "object", [40, 90], ["enceintes", "deco", "age_senior"],
    "Radio rétro Bluetooth", "Retro Bluetooth radio",
    "Le look d'antan, avec radio numérique et Bluetooth.", "Vintage look with digital radio and Bluetooth.");
  idea("i223", "🔌", "object", [25, 50], ["maison_connectee", "sty_pratique", "sty_dernier_moment"],
    "Prises connectées", "Smart plugs",
    "Allumer et éteindre ses appareils à distance ou à heure fixe.", "Switch devices on and off remotely or on schedule.");
  idea("i224", "🤖", "object", [150, 300], ["maison_connectee", "sty_pratique", "rel_parent"],
    "Aspirateur robot", "Robot vacuum",
    "Le ménage qui se fait tout seul pendant qu'on est dehors.", "Cleaning that happens while you're out.");
  idea("i225", "🖼️", "object", [60, 130], ["maison_connectee", "photographie", "rel_grand_parent", "sty_personnalise"],
    "Cadre photo connecté", "Digital photo frame",
    "La famille y envoie ses photos depuis son téléphone.", "Family send photos to it from their phones.");
  idea("i226", "🎥", "object", [80, 200], ["drones_cameras", "sensations", "per_aventurier"],
    "Caméra d'action étanche", "Waterproof action camera",
    "Filmer ses aventures en ski, vélo ou plongée.", "Film adventures skiing, biking or diving.");
  idea("i227", "🤳", "object", [20, 40], ["photo_video", "sty_pratique", "sty_dernier_moment"],
    "Stabilisateur pour smartphone", "Smartphone gimbal",
    "Des vidéos fluides comme au cinéma avec son téléphone.", "Smooth, cinematic videos with a phone.");
  idea("i228", "🖨️", "object", [80, 150], ["photo_video", "photographie", "deco"],
    "Imprimante photo portable", "Portable photo printer",
    "Imprimer ses photos de téléphone en quelques secondes.", "Print phone photos in seconds.");
  idea("i229", "🖱️", "object", [40, 90], ["informatique", "bureau", "sty_pratique"],
    "Souris ergonomique", "Ergonomic mouse",
    "Moins de douleurs au poignet pour les longues journées d'écran.", "Less wrist strain during long screen days.");
  idea("i230", "💾", "object", [50, 120], ["informatique", "photographie", "sty_pratique"],
    "Disque SSD externe", "External SSD",
    "Sauvegarder photos et fichiers, rapide et compact.", "Back up photos and files, fast and compact.");
  idea("i231", "📱", "object", [150, 350], ["liseuses_tablettes", "cinema_series", "sty_luxe"],
    "Tablette tactile", "Tablet",
    "Pour lire, regarder des séries ou appeler la famille en vidéo.", "To read, stream shows or video-call family.");
  idea("i232", "✍️", "object", [200, 400], ["liseuses_tablettes", "ecriture", "bureau", "sty_luxe"],
    "Tablette d'écriture à encre électronique", "E-ink writing tablet",
    "Prendre des notes à la main comme sur du papier, sans papier.", "Handwrite notes like on paper, without paper.");
  idea("i233", "📚", "object", [15, 40], ["liseuses_tablettes", "lecture", "sty_dernier_moment"],
    "Housse et lampe de lecture pour liseuse", "E-reader cover and book light",
    "Pour protéger sa liseuse et lire au lit sans déranger.", "Protect the e-reader and read in bed quietly.");
  idea("i234", "💍", "object", [200, 350], ["objets_connectes", "sommeil", "sty_luxe"],
    "Bague connectée de suivi du sommeil", "Smart sleep-tracking ring",
    "Suivre son sommeil et son énergie, discrètement.", "Track sleep and energy discreetly.");
  idea("i235", "⌚", "object", [40, 90], ["objets_connectes", "fitness", "sty_pratique", "age_ado"],
    "Bracelet d'activité", "Fitness tracker band",
    "Pas, sommeil, cardio : un suivi simple et longue autonomie.", "Steps, sleep, heart rate: simple tracking, long battery.");

  // ---------- VOYAGE & AVENTURE ----------
  idea("i236", "🏨", "activity", [150, 300], ["weekend", "spa_massage", "sty_romantique", "rel_partenaire"],
    "Week-end bien-être en hôtel spa", "Spa hotel weekend",
    "Une nuit, l'accès au spa et un dîner pour décrocher.", "A night, spa access and dinner to unwind.");
  idea("i237", "🚞", "activity", [50, 150], ["weekend", "sty_original", "age_senior"],
    "Voyage en train panoramique", "Scenic train journey",
    "Un trajet spectaculaire à travers montagnes et vallées.", "A spectacular ride through mountains and valleys.", { countries: ["CH", "FR"] });
  idea("i238", "🗺️", "object", [20, 40], ["road_trip", "livres_pratiques", "per_aventurier"],
    "Guide de road trips", "Road trip guidebook",
    "Itinéraires, étapes et bonnes adresses pour partir sur les routes.", "Routes, stops and tips for hitting the road.");
  idea("i239", "🚐", "activity", [150, 300], ["road_trip", "camping", "per_aventurier", "sty_original"],
    "Location de van aménagé pour un week-end", "Campervan weekend rental",
    "La liberté de dormir où l'on veut, face au paysage.", "Freedom to sleep wherever, facing the view.");
  idea("i240", "🧊", "object", [40, 100], ["road_trip", "camping", "sty_pratique"],
    "Glacière électrique pour la voiture", "Electric car cooler",
    "Des boissons fraîches tout au long de la route.", "Cold drinks all along the road.");
  idea("i241", "🌏", "object", [20, 40], ["voyage_lointain", "ecriture", "sty_personnalise"],
    "Carnet de voyage personnalisé", "Personalised travel journal",
    "Pour noter itinéraires, souvenirs et coller ses billets.", "To log routes, memories and keep tickets.");
  idea("i242", "🛂", "object", [25, 60], ["voyage_lointain", "accessoires_voyage", "sty_luxe"],
    "Porte-passeport en cuir et étiquette bagage", "Leather passport holder and luggage tag",
    "L'élégance dès l'aéroport.", "Elegance from the airport onwards.");
  idea("i243", "🎈", "activity", [180, 300], ["sensations", "sty_romantique", "sty_original"],
    "Vol en montgolfière", "Hot-air balloon flight",
    "Survoler les paysages au lever du soleil.", "Float over the landscape at sunrise.");
  idea("i244", "🌊", "activity", [40, 80], ["sensations", "sports_eau", "sty_a_partager"],
    "Descente en rafting", "White-water rafting trip",
    "Des rapides à dévaler en équipe, encadré par un guide.", "Rapids to tackle as a team with a guide.");

  // ---------- AUTO / MOTO ----------
  idea("i245", "🚗", "object", [30, 70], ["auto", "sty_pratique", "rel_parent"],
    "Kit d'entretien et lustrage auto", "Car detailing kit",
    "Shampoing, cire et microfibres pour une voiture comme neuve.", "Shampoo, wax and microfibres for a like-new car.");
  idea("i246", "🏁", "object", [40, 90], ["auto", "modelisme", "sty_original"],
    "Voiture de collection miniature", "Collectible model car",
    "La réplique détaillée d'une voiture mythique.", "A detailed replica of a legendary car.");
  idea("i247", "🏍️", "activity", [80, 200], ["moto", "sensations", "per_aventurier"],
    "Stage de pilotage moto", "Motorbike track day",
    "Une journée sur circuit pour progresser en sécurité.", "A day on track to improve safely.");
  idea("i248", "🧥", "object", [80, 200], ["moto", "vetements", "sty_pratique"],
    "Blouson moto renforcé", "Armoured motorbike jacket",
    "Protection et style pour rouler toute l'année.", "Protection and style for riding all year.");

  // ---------- ANIMAUX ----------
  idea("i249", "🐕", "object", [30, 70], ["chiens", "randonnee", "sty_pratique"],
    "Harnais et sac de rando pour chien", "Dog hiking harness and pack",
    "Pour partir en balade longue avec son compagnon.", "For long hikes with their best friend.");
  idea("i250", "🐈", "object", [40, 100], ["chats", "deco", "sty_original"],
    "Arbre à chat design", "Designer cat tree",
    "Un arbre à chat beau à regarder pour le salon.", "A cat tree that looks good in the living room.");
  idea("i251", "🐟", "object", [50, 120], ["autres_animaux", "deco", "per_curieux"],
    "Aquarium design tout équipé", "Fully equipped design aquarium",
    "Un petit écosystème apaisant pour la maison.", "A soothing little ecosystem for the home.");
  idea("i252", "🐴", "activity", [40, 90], ["autres_animaux", "outdoor", "age_enfant", "sty_a_partager"],
    "Balade à cheval", "Horseback ride",
    "Une randonnée équestre accessible aux débutants.", "A beginner-friendly horseback trek.");
  idea("i253", "🦉", "activity", [20, 50], ["autres_animaux", "observation_nature", "sty_ecolo", "per_curieux"],
    "Parrainage d'un animal sauvage", "Wild animal adoption",
    "Soutenir un refuge et recevoir des nouvelles de son filleul.", "Support a sanctuary and get news of the adopted animal.");

  // ---------- ENFANCE ----------
  idea("i254", "🏰", "object", [40, 90], ["jouets_construction", "jouets_imaginaire", "age_enfant"],
    "Château fort en bois à construire", "Wooden castle building set",
    "Construire puis jouer avec chevaliers et dragons.", "Build it, then play with knights and dragons.");
  idea("i255", "🔤", "object", [20, 40], ["jouets_educatifs", "langues", "age_enfant"],
    "Jeu pour apprendre à lire et compter", "Learn-to-read-and-count game",
    "Des activités ludiques pour les premiers apprentissages.", "Playful activities for early learning.");
  idea("i256", "👩‍🚀", "object", [30, 70], ["jouets_imaginaire", "sty_original", "age_enfant"],
    "Déguisement d'astronaute", "Astronaut costume",
    "Combinaison et casque pour partir en mission imaginaire.", "Suit and helmet for imaginary missions.");
  idea("i257", "🍳", "object", [40, 100], ["jouets_imaginaire", "cuisiner", "age_enfant"],
    "Cuisine de jeu en bois", "Wooden play kitchen",
    "Pour préparer des repas imaginaires comme les grands.", "To cook pretend meals like the grown-ups.");
  idea("i258", "🪁", "object", [20, 50], ["jeux_exterieur_enfants", "outdoor", "age_enfant", "sty_a_partager"],
    "Cerf-volant acrobatique", "Stunt kite",
    "Des figures dans le ciel les jours de vent.", "Tricks in the sky on windy days.");
  idea("i259", "🏡", "object", [80, 200], ["jeux_exterieur_enfants", "jouets_imaginaire", "age_enfant"],
    "Cabane de jardin pour enfants", "Kids' garden playhouse",
    "Un repaire à soi pour les aventures dans le jardin.", "A hideout for garden adventures.");
  idea("i260", "🌙", "subscription", [20, 35], ["livres_enfants", "sommeil", "age_enfant"],
    "Abonnement livres du soir", "Bedtime book subscription",
    "Une histoire adaptée à son âge chaque mois.", "An age-appropriate story every month.");
  idea("i261", "🎧", "object", [60, 100], ["livres_enfants", "ecoute_musique", "age_enfant", "sty_pratique"],
    "Boîte à histoires audio pour enfant", "Kids' audio story player",
    "Des histoires et chansons sans écran.", "Stories and songs without a screen.");
  idea("i262", "📒", "object", [15, 30], ["livres_enfants", "jouets_educatifs", "age_bebe"],
    "Livres en tissu d'éveil", "Soft cloth baby books",
    "À toucher, mordiller et découvrir dès les premiers mois.", "To touch, chew and explore from the first months.");
  idea("i263", "🍼", "object", [40, 120], ["puericulture", "sty_pratique", "occ_naissance", "age_bebe"],
    "Écharpe de portage", "Baby wrap carrier",
    "Garder bébé contre soi tout en ayant les mains libres.", "Keep baby close with hands free.");
  idea("i264", "👣", "object", [30, 60], ["puericulture", "sty_personnalise", "occ_naissance"],
    "Kit d'empreintes de bébé", "Baby footprint keepsake kit",
    "Garder le souvenir des toutes petites mains et pieds.", "Keep a memory of tiny hands and feet.");

  // ---------- APPRENTISSAGE ----------
  idea("i265", "🌐", "activity", [80, 180], ["langues", "voyage_lointain", "cours_en_ligne"],
    "Cours de conversation avec un natif", "Conversation lessons with a native speaker",
    "Plusieurs séances en visio pour gagner en aisance à l'oral.", "Several video sessions to gain speaking confidence.");
  idea("i266", "🀄", "object", [20, 40], ["langues", "jeux_societe", "per_curieux"],
    "Jeu de cartes pour apprendre une langue", "Language-learning card game",
    "Apprendre le vocabulaire en jouant.", "Learn vocabulary through play.");
  idea("i267", "🎯", "object", [15, 30], ["developpement_perso", "livres_pratiques", "sty_dernier_moment"],
    "Livre de développement personnel", "Self-help bestseller",
    "Un livre inspirant pour changer ses habitudes.", "An inspiring book to change habits.");
  idea("i268", "🗂️", "object", [30, 70], ["bureau", "deco", "sty_ecolo"],
    "Organiseur de bureau en bois", "Wooden desk organiser",
    "Pour un bureau rangé et plus agréable.", "For a tidier, more pleasant desk.");
  idea("i269", "💡", "object", [30, 70], ["bureau", "informatique", "sty_pratique", "rel_collegue"],
    "Lampe de bureau avec chargeur sans fil", "Desk lamp with wireless charger",
    "Bien éclairer son poste de travail et recharger son téléphone.", "Light the workspace and charge the phone.");

  // ---------- GEEK ----------
  idea("i270", "🐲", "object", [40, 100], ["figurines", "jeux_role_cartes", "per_createur"],
    "Figurines à peindre et kit de peinture", "Paintable miniatures and paint kit",
    "Peindre ses propres héros et monstres en détail.", "Paint heroes and monsters in detail.");
  idea("i271", "🎁", "subscription", [25, 40], ["figurines", "univers_fiction", "sty_original"],
    "Box mensuelle geek", "Monthly geek box",
    "Objets et goodies autour des sagas cultes.", "Merch and goodies from cult sagas.");
  idea("i272", "🃏", "object", [15, 30], ["jeux_role_cartes", "sty_a_partager", "age_ado"],
    "Deck de démarrage de jeu de cartes à collectionner", "Trading card game starter deck",
    "De quoi apprendre et jouer ses premiers duels.", "Everything to learn and play first duels.");
  idea("i273", "🎲", "object", [20, 50], ["jeux_role_cartes", "sty_luxe", "per_createur"],
    "Set de dés en métal pour jeu de rôle", "Metal RPG dice set",
    "Des dés lourds et élégants dans un écrin.", "Heavy, elegant dice in a case.");
  idea("i274", "🧝", "activity", [30, 70], ["univers_fiction", "spectacles", "sty_a_partager"],
    "Billets pour une convention geek", "Comic convention tickets",
    "Une journée de cosplay, d'expos et de rencontres.", "A day of cosplay, exhibits and meetups.");

  // ---------- NATURE ----------
  idea("i275", "🧽", "object", [20, 40], ["zero_dechet", "soins_beaute", "sty_ecolo"],
    "Kit salle de bains zéro déchet", "Zero-waste bathroom kit",
    "Shampoing solide, brosse en bambou et cotons lavables.", "Shampoo bar, bamboo toothbrush and reusable pads.");
  idea("i276", "♻️", "object", [40, 100], ["zero_dechet", "potager", "sty_ecolo", "per_curieux"],
    "Composteur d'intérieur", "Indoor composter",
    "Transformer ses épluchures en engrais, même en appartement.", "Turn peelings into fertiliser, even in a flat.");
  idea("i277", "🦋", "object", [20, 40], ["observation_nature", "livres_pratiques", "age_enfant"],
    "Guide d'identification de la nature", "Nature identification guide",
    "Reconnaître arbres, oiseaux et insectes en balade.", "Identify trees, birds and insects on walks.");
  idea("i278", "📸", "object", [80, 200], ["observation_nature", "objets_connectes", "sty_original"],
    "Nichoir avec caméra", "Birdhouse camera",
    "Suivre la nidification des oiseaux en direct sur son téléphone.", "Watch birds nest, live on the phone.");

  // ---------- TRANSVERSAL / OCCASIONS ----------
  idea("i279", "💌", "object", [20, 40], ["ecriture", "sty_romantique", "rel_partenaire", "occ_saint_valentin"],
    "Livre « Pourquoi je t'aime » à compléter", "\"Why I love you\" fill-in book",
    "Un carnet à remplir de souvenirs et de mots doux.", "A book to fill with memories and sweet words.");
  idea("i280", "🏆", "object", [20, 50], ["deco", "sty_drole", "sty_personnalise", "occ_retraite"],
    "Trophée personnalisé humoristique", "Funny personalised trophy",
    "« Meilleur papa du monde », « Roi du barbecue »… à graver.", "\"World's best dad\", \"BBQ king\"… engraved.");
  idea("i281", "🎓", "object", [30, 80], ["bureau", "sty_personnalise", "occ_diplome", "age_jeune_adulte"],
    "Porte-documents gravé", "Engraved document holder",
    "Un cadeau élégant pour démarrer sa vie professionnelle.", "An elegant gift to start a career.");
  idea("i282", "🥂", "object", [30, 70], ["vin", "sty_personnalise", "occ_mariage", "rel_ami"],
    "Flûtes à champagne gravées", "Engraved champagne flutes",
    "Deux flûtes gravées des prénoms et de la date.", "Two flutes engraved with names and date.");
  idea("i283", "🏠", "object", [25, 60], ["deco", "sty_personnalise", "occ_cremaillere"],
    "Affiche personnalisée de la nouvelle maison", "Custom new-home illustration",
    "Le dessin de leur maison ou de leur quartier.", "A drawing of their house or neighbourhood.");
  idea("i284", "🙏", "object", [15, 35], ["plantes", "sty_dernier_moment", "occ_remerciement", "rel_collegue"],
    "Plante en pot avec carte de remerciement", "Potted plant with thank-you card",
    "Un merci qui pousse et qui dure.", "A thank-you that grows and lasts.");
  idea("i285", "📦", "object", [40, 100], ["gourmandises", "sty_a_partager", "occ_noel", "rel_collegue"],
    "Calendrier de l'Avent gourmand", "Gourmet Advent calendar",
    "24 surprises gourmandes à ouvrir jusqu'à Noël.", "24 treats to open until Christmas.");

  window.GF_DATA = { tags: window.GF_TAGS, ideas: ideas };
})();
