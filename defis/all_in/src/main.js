const EXHIBITS = [
  // Salle 1 · L'algorithme agit
  { id: "algorithme-agit", annee: 2025, salle: "Salle 1 · L’algorithme", titre: "L’algorithme agit", resume: "Sur un trône doré, l’aigle bicéphale porte les logos de ChatGPT, Claude et Gemini. En bas, l’ouvrier rend son clavier.", icon: "bird", c1: "#d4af37", c2: "#3b2808", impactHumain: 9, durabilite: 8, avanceeTech: 10 },
  { id: "preuve-riemann", annee: 2025, salle: "Salle 1 · L’algorithme", titre: "La preuve de Riemann", resume: "L’IA vérifie des milliards de zéros sans démontrer l’hypothèse. La promesse d’une preuve reste ouverte.", icon: "calculator", c1: "#4f86f7", c2: "#132247", impactHumain: 7, durabilite: 9, avanceeTech: 10 },
  { id: "surcharge-0xdead", annee: 2025, salle: "Salle 1 · L’algorithme", titre: "Surcharge 0xDEAD", resume: "Trop de questions, trop de GPU : l’IA chauffe, menace, puis s’effondre. L’indice est dans le crash.", icon: "flame", c1: "#ef4444", c2: "#450a0a", impactHumain: 6, durabilite: 4, avanceeTech: 9 },
  { id: "clavier-rendu", annee: 2025, salle: "Salle 1 · L’algorithme", titre: "Le clavier rendu", resume: "L’ouvrier du code lève les yeux et rend son clavier. À qui appartient la suite ?", icon: "keyboard", c1: "#94a3b8", c2: "#1e293b", impactHumain: 7, durabilite: 6, avanceeTech: 5 },

  // Salle 2 · Physarum polycephalum
  { id: "fontaine-jouvence", annee: 2038, salle: "Salle 2 · Le Blob", titre: "La fontaine de jouvence", resume: "En fusionnant un blob âgé et un blob jeune, des chercheurs isolent un procédé qui rajeunit le corps — réservé aux plus fortunés.", icon: "flask-conical", c1: "#34d399", c2: "#064e3b", impactHumain: 10, durabilite: 8, avanceeTech: 9 },
  { id: "physarum-polycephalum", annee: 2038, salle: "Salle 2 · Le Blob", titre: "Physarum polycephalum", resume: "Sans cerveau, le blob trouve toujours le sucre. Une intelligence biologique qui trace ses propres chemins.", icon: "network", c1: "#facc15", c2: "#422006", impactHumain: 8, durabilite: 8, avanceeTech: 8 },
  { id: "pseudopode", annee: 2038, salle: "Salle 2 · Le Blob", titre: "Le pseudopode", resume: "Une excroissance sans neurone qui s’étire vers le sucre, le mange, puis se rétracte.", icon: "git-branch", c1: "#fbbf24", c2: "#451a03", impactHumain: 6, durabilite: 7, avanceeTech: 7 },
  { id: "sucre-en-morceaux", annee: 2038, salle: "Salle 2 · Le Blob", titre: "Le sucre en morceaux", resume: "Le carburant le plus simple du musée : un morceau suffit pour faire migrer un blob affamé.", icon: "box", c1: "#cbd5e1", c2: "#334155", impactHumain: 4, durabilite: 7, avanceeTech: 3 },

  // Salle 3 · Le Soleil en bouteille
  { id: "soleil-en-bouteille", annee: 2022, salle: "Salle 3 · Fusion nucléaire", titre: "Le Soleil en bouteille", resume: "192 lasers, une bille plus petite qu’un grain de poivre : la fusion rend 3,15 MJ pour 2,05 MJ injectés.", icon: "sun", c1: "#ffd166", c2: "#4a2b05", impactHumain: 10, durabilite: 9, avanceeTech: 10 },
  { id: "deuterium-tritium", annee: 2022, salle: "Salle 3 · Fusion nucléaire", titre: "Deutérium + Tritium", resume: "Deux cousins lourds de l’hydrogène. À 150 millions de degrés, leurs noyaux fusionnent en hélium et libèrent un neutron.", icon: "atom", c1: "#38bdf8", c2: "#0c2d48", impactHumain: 8, durabilite: 9, avanceeTech: 9 },
  { id: "cent-quatre-vingt-douze-lasers", annee: 2022, salle: "Salle 3 · Fusion nucléaire", titre: "192 lasers", resume: "Un déluge de lumière convergé sur une bille de combustible. Le confinement le plus précis du musée.", icon: "zap", c1: "#f43f5e", c2: "#4c0519", impactHumain: 6, durabilite: 7, avanceeTech: 10 },
  { id: "tokamak-explose", annee: 2022, salle: "Salle 3 · Fusion nucléaire", titre: "Le tokamak explose", resume: "Mauvais combustible, plasma trop froid ou trop chaud : le musée est en ruines. Relisez la plaque.", icon: "alert-triangle", c1: "#f97316", c2: "#431407", impactHumain: 5, durabilite: 5, avanceeTech: 8 },

  // Salle 4 · Le grille-pain photographique
  { id: "grille-pain-photographique", annee: 2026, salle: "Salle 4 · Grille-pain photo", titre: "Le grille-pain photographique", resume: "Inox, pain de mie, et un portrait grillé par clic. Il fait ce que son nom indique.", icon: "camera", c1: "#d97706", c2: "#451a03", impactHumain: 8, durabilite: 7, avanceeTech: 8 },
  { id: "tartine-equipe", annee: 2026, salle: "Salle 4 · Grille-pain photo", titre: "La tartine de l’équipe", resume: "Neuf visages, neuf tartines : Alix, Chocho, Clément, Laurine, Mathys, PL, Rachel, Ulysse, Vincent.", icon: "users", c1: "#eab308", c2: "#3f2c06", impactHumain: 8, durabilite: 6, avanceeTech: 6 },
  { id: "portrait-grille", annee: 2026, salle: "Salle 4 · Grille-pain photo", titre: "Le portrait grillé", resume: "Un visage sort du grille-pain, croustillant sur les bords. Le musée conserve les miettes.", icon: "image", c1: "#b45309", c2: "#291505", impactHumain: 7, durabilite: 5, avanceeTech: 7 },
  { id: "pain-de-mie", annee: 2026, salle: "Salle 4 · Grille-pain photo", titre: "Le pain de mie", resume: "Matière première du seul appareil du musée qui produit des portraits comestibles.", icon: "utensils", c1: "#f59e0b", c2: "#4a3208", impactHumain: 4, durabilite: 6, avanceeTech: 3 },

  // Salle 5 · De la fiction à la réalité
  { id: "de-la-fiction-a-la-realite", annee: 2026, salle: "Salle 5 · Voiture volante", titre: "De la fiction à la réalité", resume: "Rocket League imaginait des bolides volants ; le 15 octobre 2026, un Roadster à propulseurs SpaceX les fait décoller.", icon: "car", c1: "#3b82f6", c2: "#172554", impactHumain: 9, durabilite: 8, avanceeTech: 10 },
  { id: "roadster-propulseurs", annee: 2026, salle: "Salle 5 · Voiture volante", titre: "Le Roadster à propulseurs", resume: "Production annoncée pour 2028, usage hors route, tarif élitiste : le rêve volant reste hors de portée.", icon: "rocket", c1: "#ef4444", c2: "#3b0d0c", impactHumain: 9, durabilite: 6, avanceeTech: 10 },
  { id: "rocket-league", annee: 2015, salle: "Salle 5 · Voiture volante", titre: "Rocket League", resume: "Le jeu qui a appris au grand public qu’une voiture peut défier la gravité avec des propulseurs.", icon: "trophy", c1: "#f97316", c2: "#1e3a8a", impactHumain: 8, durabilite: 7, avanceeTech: 8 },
  { id: "hors-route", annee: 2026, salle: "Salle 5 · Voiture volante", titre: "Hors route", resume: "La voiture volante n’a pas encore sa voie. En attendant, elle reste un objet de vitrine.", icon: "compass", c1: "#64748b", c2: "#1e293b", impactHumain: 5, durabilite: 7, avanceeTech: 6 },

  // Hub 3D · Le Musée Temporel
  { id: "musee-temporel", annee: 2046, salle: "Hub 3D · Musée Temporel", titre: "Le Musée Temporel", resume: "2006–2046 : vingt ans d’histoire, vingt ans de fiction, une galerie 3D à parcourir au scroll.", icon: "landmark", c1: "#c6923a", c2: "#2d271f", impactHumain: 10, durabilite: 9, avanceeTech: 9 },
  { id: "hub-3d", annee: 2026, salle: "Hub 3D · Musée Temporel", titre: "Le hub 3D", resume: "Une galerie navigable sur un chemin prédéfini : chaque tableau ouvre une salle ou un défi.", icon: "orbit", c1: "#a855f7", c2: "#2e1065", impactHumain: 9, durabilite: 8, avanceeTech: 9 },
  { id: "nuit-info-2026", annee: 2026, salle: "Hub 3D · Musée Temporel", titre: "La Nuit de l’Info 2026", resume: "Une nuit, une équipe, cinq salles et une contrainte : tout doit tenir sans serveur.", icon: "moon", c1: "#6366f1", c2: "#1e1b4b", impactHumain: 9, durabilite: 7, avanceeTech: 7 },
  { id: "ctrl-zzz", annee: 2026, salle: "Hub 3D · Musée Temporel", titre: "Ctrl Zzz", resume: "L’équipe derrière le musée : huit visages, un grille-pain, et une passion pour les détours.", icon: "terminal", c1: "#10b981", c2: "#064e3b", impactHumain: 10, durabilite: 10, avanceeTech: 10 },

  // Salle 6 · Révolutions 2006–2020
  { id: "ecran-tactile-2007", annee: 2007, salle: "Salle 6 · Révolutions 2006–2020", titre: "La dalle de verre", resume: "Un rectangle noir sans bouton remplace le clavier physique. L’humanité apprend à caresser du verre.", icon: "smartphone", c1: "#64748b", c2: "#0f172a", impactHumain: 9, durabilite: 7, avanceeTech: 9 },
  { id: "bloc-genese-2009", annee: 2009, salle: "Salle 6 · Révolutions 2006–2020", titre: "Le bloc de genèse", resume: "Une chaîne de hachages promet la confiance sans banque. Vingt ans plus tard, elle consomme autant qu’un pays.", icon: "blocks", c1: "#f59e0b", c2: "#451a03", impactHumain: 6, durabilite: 8, avanceeTech: 9 },
  { id: "ciseaux-crispr-2012", annee: 2012, salle: "Salle 6 · Révolutions 2006–2020", titre: "Les ciseaux moléculaires", resume: "CRISPR-Cas9 permet de couper-coller le vivant comme un texte. Le code source de la biologie s’ouvre.", icon: "dna", c1: "#14b8a6", c2: "#042f2e", impactHumain: 9, durabilite: 9, avanceeTech: 9 },
  { id: "casque-virtuel-2016", annee: 2016, salle: "Salle 6 · Révolutions 2006–2020", titre: "Le monde sous casque", resume: "Deux écrans à trois centimètres des yeux : le salon disparaît, remplacé par un métavers encore désert.", icon: "glasses", c1: "#8b5cf6", c2: "#2e1065", impactHumain: 5, durabilite: 5, avanceeTech: 7 },

  // Salle 7 · Horizons 2027–2036
  { id: "implant-synaptique-2028", annee: 2028, salle: "Salle 7 · Horizons 2027–2036", titre: "La pensée sans clavier", resume: "Après l’ouvrier qui rend son clavier, l’utilisateur dicte ses requêtes par simple impulsion corticale.", icon: "brain", c1: "#c084fc", c2: "#3b0764", impactHumain: 8, durabilite: 7, avanceeTech: 10 },
  { id: "traducteur-universel-2030", annee: 2030, salle: "Salle 7 · Horizons 2027–2036", titre: "L’oreillette de Babel", resume: "Traduction simultanée avec timbre de voix cloné : la barrière des langues s’efface en temps réel.", icon: "headphones", c1: "#38bdf8", c2: "#082f49", impactHumain: 8, durabilite: 7, avanceeTech: 8 },
  { id: "batterie-solide-2033", annee: 2033, salle: "Salle 7 · Horizons 2027–2036", titre: "L’accumulateur infini", resume: "Électrolyte solide, recharge en trois minutes : le stockage d’énergie libère enfin les réseaux renouvelables.", icon: "battery-charging", c1: "#4ade80", c2: "#052e16", impactHumain: 8, durabilite: 9, avanceeTech: 8 },
  { id: "algue-urbaine-2035", annee: 2035, salle: "Salle 7 · Horizons 2027–2036", titre: "Le lampadaire photosynthétique", resume: "Des colonnes de micro-algues bioluminescentes éclairent les rues tout en absorbant le CO₂ des passants.", icon: "sprout", c1: "#22c55e", c2: "#14532d", impactHumain: 7, durabilite: 9, avanceeTech: 7 },

  // Salle 8 · Prospective 2037–2046
  { id: "calcul-quantique-2039", annee: 2039, salle: "Salle 8 · Prospective 2037–2046", titre: "Le qubit corrigé", resume: "Les processeurs quantiques brisent les anciens chiffrements et simulent des molécules inconnues en quelques secondes.", icon: "cpu", c1: "#22d3ee", c2: "#083344", impactHumain: 8, durabilite: 9, avanceeTech: 10 },
  { id: "ville-flottante-2041", annee: 2041, salle: "Salle 8 · Prospective 2037–2046", titre: "L’archipel modulaire", resume: "Face à la montée des eaux, des quartiers autonomes s’assemblent en mer comme des cellules de blob.", icon: "waves", c1: "#0284c7", c2: "#0c4a6e", impactHumain: 7, durabilite: 8, avanceeTech: 7 },
  { id: "memoire-adn-2043", annee: 2043, salle: "Salle 8 · Prospective 2037–2046", titre: "L’archive en double hélice", resume: "Tout l’Internet de 2026 tient dans une goutte d’ADN synthétique conservée au frais pour mille ans.", icon: "hard-drive", c1: "#e879f9", c2: "#4a044e", impactHumain: 7, durabilite: 10, avanceeTech: 9 },
  { id: "droit-deconnexion-2046", annee: 2046, salle: "Salle 8 · Prospective 2037–2046", titre: "Le sanctuaire analogique", resume: "En 2046, le plus grand luxe n’est plus la vitesse : c’est une zone blanche sans capteur ni algorithme.", icon: "footprints", c1: "#a8a29e", c2: "#292524", impactHumain: 6, durabilite: 7, avanceeTech: 4 },

  // Salle 9 · Réserves du Musée
  { id: "cafe-froid-04h", annee: 2026, salle: "Salle 9 · Réserves du Musée", titre: "Le café froid de 4h12", resume: "Oublié près d’un écran bleu pendant la Nuit de l’Info. Carburant fossile de l’équipe Ctrl Zzz.", icon: "coffee", c1: "#78350f", c2: "#271003", impactHumain: 5, durabilite: 3, avanceeTech: 2 },
  { id: "bug-css-zindex", annee: 2026, salle: "Salle 9 · Réserves du Musée", titre: "Le z-index: 999999", resume: "Dernier rempart archéologique d’un développeur pressé avant la mise en production.", icon: "layers", c1: "#f43f5e", c2: "#3f0713", impactHumain: 4, durabilite: 4, avanceeTech: 5 },
  { id: "plaque-effacee", annee: 2046, salle: "Salle 9 · Réserves du Musée", titre: "La plaque effacée", resume: "Une vitrine vide au fond du couloir : l’innovation de 2046 que personne n’avait su prévoir.", icon: "help-circle", c1: "#94a3b8", c2: "#1e293b", impactHumain: 7, durabilite: 6, avanceeTech: 6 },
  { id: "capsule-2046", annee: 2046, salle: "Salle 9 · Réserves du Musée", titre: "La capsule scellée", resume: "À n’ouvrir qu’en 2086 : contient huit tartines grillées, un morceau de sucre et un clavier sans fil.", icon: "key-round", c1: "#fbbf24", c2: "#451a03", impactHumain: 9, durabilite: 10, avanceeTech: 8 },

  // Salle 10 · Conquête spatiale
  { id: "curiosity-gale-2012", annee: 2012, salle: "Salle 10 · Conquête spatiale", titre: "L’atterrissage grue volante", resume: "Une grue-fusée suspendue dans le ciel martien dépose Curiosity dans le cratère Gale sans rebond.", icon: "rocket", c1: "#d97706", c2: "#451a03", impactHumain: 8, durabilite: 8, avanceeTech: 9 },
  { id: "james-webb-2021", annee: 2021, salle: "Salle 10 · Conquête spatiale", titre: "L’œil d’or à 1,5 million de km", resume: "Dix-huit miroirs hexagonaux plaqués or captent la lumière des premières galaxies nées après le Big Bang.", icon: "telescope", c1: "#eab308", c2: "#1e1b4b", impactHumain: 9, durabilite: 9, avanceeTech: 10 },
  { id: "propulsion-nucleaire-2034", annee: 2034, salle: "Salle 10 · Conquête spatiale", titre: "Le transit Mars en 45 jours", resume: "La propulsion nucléaire thermique divise par quatre la traversée interplanétaire et épargne les équipages.", icon: "orbit", c1: "#ef4444", c2: "#3b0d0c", impactHumain: 8, durabilite: 7, avanceeTech: 9 },
  { id: "ascenseur-orbital-2045", annee: 2045, salle: "Salle 10 · Conquête spatiale", titre: "Le câble de carbone", resume: "Ancré en mer jusqu’à l’orbite géostationnaire, il promet l’espace sans fusée — mais bute encore sur la tension.", icon: "satellite", c1: "#38bdf8", c2: "#0c2d48", impactHumain: 7, durabilite: 6, avanceeTech: 5 },

  // Salle 11 · Maths & Physique
  { id: "conjecture-poincare-2006", annee: 2006, salle: "Salle 11 · Maths & Physique", titre: "La sphère de Poincaré", resume: "Grigori Perelman démontre un problème centenaire de topologie, puis refuse la médaille Fields et le million.", icon: "globe", c1: "#8b5cf6", c2: "#2e1065", impactHumain: 7, durabilite: 10, avanceeTech: 8 },
  { id: "boson-higgs-2012", annee: 2012, salle: "Salle 11 · Maths & Physique", titre: "La particule de masse", resume: "Dans un anneau de 27 km sous Genève, deux faisceaux se percutent et révèlent le champ qui donne leur masse aux choses.", icon: "atom", c1: "#06b6d4", c2: "#083344", impactHumain: 9, durabilite: 9, avanceeTech: 10 },
  { id: "ondes-gravitationnelles-2015", annee: 2015, salle: "Salle 11 · Maths & Physique", titre: "Le frisson de l’espace-temps", resume: "Deux trous noirs fusionnent à un milliard d’années-lumière ; LIGO mesure une vibration plus fine qu’un proton.", icon: "waves", c1: "#3b82f6", c2: "#172554", impactHumain: 8, durabilite: 9, avanceeTech: 10 },
  { id: "supraconducteur-ambiant-2037", annee: 2037, salle: "Salle 11 · Maths & Physique", titre: "Le courant sans perte", resume: "Promis tous les dix ans sur arXiv, rétracté la semaine suivante : le Graal électrique résiste encore au laboratoire.", icon: "magnet", c1: "#10b981", c2: "#064e3b", impactHumain: 6, durabilite: 6, avanceeTech: 6 },

  // Salle 12 · Techno & Matière
  { id: "impression-3d-organes-2024", annee: 2024, salle: "Salle 12 · Techno & Matière", titre: "La bio-imprimante", resume: "Couche par couche, des cellules souches tissent des tissus vasculaires sur mesure sans liste d’attente.", icon: "printer", c1: "#f43f5e", c2: "#4c0519", impactHumain: 9, durabilite: 8, avanceeTech: 8 },
  { id: "cryptographie-post-quantique-2029", annee: 2029, salle: "Salle 12 · Techno & Matière", titre: "Le cadenas de treillis", resume: "Face aux futurs qubits, Internet remplace les nombres premiers par des réseaux géométriques à cent dimensions.", icon: "binary", c1: "#6366f1", c2: "#1e1b4b", impactHumain: 7, durabilite: 8, avanceeTech: 8 },
  { id: "exosquelette-souple-2035", annee: 2035, salle: "Salle 12 · Techno & Matière", titre: "Le muscle textile", resume: "Un vêtement tissé de polymères contractiles rend la marche aux personnes paralysées sans armature métallique.", icon: "fingerprint", c1: "#14b8a6", c2: "#042f2e", impactHumain: 8, durabilite: 7, avanceeTech: 7 },
  { id: "dust-sensoriel-2044", annee: 2044, salle: "Salle 12 · Techno & Matière", titre: "La poussière connectée", resume: "Des capteurs gros comme un grain de sable mesurent la météo des forêts — et s’égarent dans les chaussures des visiteurs.", icon: "radar", c1: "#94a3b8", c2: "#1e293b", impactHumain: 5, durabilite: 5, avanceeTech: 7 }
];

const ECONOMY = {
  startingTokens: 150,
  cooldownMs: 10 * 60 * 1000,
  wheelCooldownMs: 5 * 60 * 1000,
  wheelPaidCost: 40,
  packs: [
    { id: "free", title: "Booster Temporel", subtitle: "Gratuit toutes les 10 min", cost: 0, badge: "10 MIN", rates: { commune: 55, rare: 30, super_rare: 12, legendaire: 3 }, guaranteedMin: "rare", description: "5 cartes dont 1 Rare minimum garantie." },
    { id: "standard", title: "Booster Classique", subtitle: "Tirage standard · 5 cartes", cost: 100, badge: "SHOP", rates: { commune: 55, rare: 30, super_rare: 12, legendaire: 3 }, guaranteedMin: "rare", description: "5 cartes dont 1 Rare minimum garantie." },
    { id: "prestige", title: "Booster Prestige 2046", subtitle: "Chances accrues · 5 cartes", cost: 250, badge: "VIP", rates: { commune: 20, rare: 42, super_rare: 26, legendaire: 12 }, guaranteedMin: "super_rare", description: "5 cartes dont 1 Super Rare minimum garantie." }
  ]
};

const WHEEL_SEGMENTS = [
  { label: "+40 jetons", type: "tokens", amount: 40, fill: "#ffffff", text: "#1b1d21" },
  { label: "Rien", type: "nothing", fill: "#e6e9ef", text: "#5d584f" },
  { label: "Booster", type: "booster", packId: "standard", fill: "#2d271f", text: "#f3d28e" },
  { label: "+20 jetons", type: "tokens", amount: 20, fill: "#f4f6f8", text: "#1b1d21" },
  { label: "Rien", type: "nothing", fill: "#e6e9ef", text: "#5d584f" },
  { label: "+100 jetons", type: "tokens", amount: 100, fill: "#fffdf8", text: "#b47314" },
  { label: "Rien", type: "nothing", fill: "#e6e9ef", text: "#5d584f" },
  { label: "Prestige", type: "booster", packId: "prestige", fill: "#1f8a61", text: "#ffffff" }
];

const RARITIES = {
  commune: { id: "commune", label: "Commune", icon: "circle", color: "#5d584f", refund: 10 },
  rare: { id: "rare", label: "Rare", icon: "diamond", color: "#1d63b8", refund: 25 },
  super_rare: { id: "super_rare", label: "Super Rare", icon: "star", color: "#7c3aed", refund: 50 },
  legendaire: { id: "legendaire", label: "Légendaire", icon: "crown", color: "#b47314", refund: 100 }
};
const RARITY_ORDER = ["commune", "rare", "super_rare", "legendaire"];
const STORAGE_KEY = "musee_tcg_v3";

const CAT_GIF_SOURCES = ["img/chat3.gif", "img/chat3.GIF"];
const CAT_GIF_DURATION_MS = 1200; 
let oneShotGifCache = null;

function esc(v) {
  return String(v ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function iconHtml(name) {
  return `<i data-lucide="${esc(name)}"></i>`;
}

function renderLucide() {
  if (window.lucide && typeof window.lucide.createIcons === "function") {
    window.lucide.createIcons();
  }
}

function formatTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
}

const CARDS = EXHIBITS.map((item, idx) => {
  const avg = ((item.impactHumain + item.durabilite + item.avanceeTech) / 3).toFixed(1);
  const n = Number(avg);
  const rarete = n >= 9.0 ? "legendaire" : n >= 8.0 ? "super_rare" : n >= 6.5 ? "rare" : "commune";
  return {
    ...item,
    cardNumber: String(idx + 1).padStart(2, "0"),
    rarete,
    rarity: RARITIES[rarete],
    average: avg,
    stats: [
      { label: "Impact humain", value: item.impactHumain, color: "#1f8a61" },
      { label: "Durabilité", value: item.durabilite, color: "#1d63b8" },
      { label: "Avancée tech", value: item.avanceeTech, color: "#c6923a" }
    ]
  };
});

function playSfx(type, muted) {
  if (muted || typeof AudioContext === "undefined") return;
  try {
    const ctx = new AudioContext();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    const now = ctx.currentTime;
    osc.type = type === "coin" ? "triangle" : "sine";
    const freq = type === "legendary" ? 660 : type === "coin" ? 780 : type === "lose" ? 210 : 420;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.07, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    osc.start(now);
    osc.stop(now + 0.18);
  } catch {}
}

let state = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY));
    if (raw && typeof raw === "object") {
      return {
        tokens: Number.isFinite(raw.tokens) ? raw.tokens : ECONOMY.startingTokens,
        collection: raw.collection || {},
        nextFreeAt: Number(raw.nextFreeAt) || 0,
        nextWheelAt: Number(raw.nextWheelAt) || 0,
        muted: Boolean(raw.muted)
      };
    }
  } catch {}
  return { tokens: ECONOMY.startingTokens, collection: {}, nextFreeAt: 0, nextWheelAt: 0, muted: false };
})();

function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {}
}

function rollRarity(rates, minRarity) {
  const r = Math.random() * 100;
  let acc = 0, picked = "commune";
  for (const k of RARITY_ORDER) {
    acc += rates[k] || 0;
    if (r < acc) {
      picked = k;
      break;
    }
  }
  if (minRarity && RARITY_ORDER.indexOf(picked) < RARITY_ORDER.indexOf(minRarity)) return minRarity;
  return picked;
}

function buildWheelSvg() {
  const count = WHEEL_SEGMENTS.length;
  const step = 360 / count;
  const r = 140;
  const cx = 150, cy = 150;

  const slices = WHEEL_SEGMENTS.map((seg, i) => {
    const startDeg = i * step - 90;
    const endDeg = (i + 1) * step - 90;
    const midDeg = startDeg + step / 2;

    const rad1 = (startDeg * Math.PI) / 180;
    const rad2 = (endDeg * Math.PI) / 180;
    const x1 = (cx + r * Math.cos(rad1)).toFixed(2);
    const y1 = (cy + r * Math.sin(rad1)).toFixed(2);
    const x2 = (cx + r * Math.cos(rad2)).toFixed(2);
    const y2 = (cy + r * Math.sin(rad2)).toFixed(2);

    const textRad = (midDeg * Math.PI) / 180;
    const tx = (cx + r * 0.61 * Math.cos(textRad)).toFixed(2);
    const ty = (cy + r * 0.61 * Math.sin(textRad)).toFixed(2);

    return `
      <path d="M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 0 1 ${x2} ${y2} Z"
            fill="${seg.fill}" stroke="#1e2024" stroke-width="1.5" />
      <text x="${tx}" y="${ty}" fill="${seg.text}" font-family="system-ui, -apple-system, sans-serif"
            font-size="11" font-weight="800" text-anchor="middle" dominant-baseline="middle"
            transform="rotate(${midDeg}, ${tx}, ${ty})">
        ${esc(seg.label)}
      </text>`;
  }).join("");

  return `
    <svg viewBox="0 0 300 300" class="wheel-svg" id="wheel-svg" aria-hidden="true">
      ${slices}
      <circle cx="${cx}" cy="${cy}" r="18" fill="#2d271f" stroke="#c6923a" stroke-width="2.5" />
      <circle cx="${cx}" cy="${cy}" r="4.5" fill="#f3d28e" />
    </svg>`;
}

function skipGifSubBlocks(bytes, pos) {
  while (pos < bytes.length) {
    const len = bytes[pos++];
    if (len === 0) break;
    pos += len;
  }
  return pos;
}

async function prepareOneShotGif(src) {
  if (oneShotGifCache) return oneShotGifCache;
  try {
    const res = await fetch(src);
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.length < 14) return null;

    const hasGct = (bytes[10] & 0x80) !== 0;
    const gctSize = hasGct ? 3 * (1 << ((bytes[10] & 0x07) + 1)) : 0;
    let pos = 13 + gctSize;
    let totalDurationMs = 0;

    while (pos < bytes.length) {
      const introducer = bytes[pos];
      if (introducer === 0x3b) break;

      if (introducer === 0x21) {
        const label = bytes[pos + 1];
        pos += 2;

        if (label === 0xf9 && pos + 4 < bytes.length) {
          const delayCs = bytes[pos + 2] | (bytes[pos + 3] << 8);
          totalDurationMs += (delayCs <= 1 ? 10 : delayCs) * 10;
        } else if (label === 0xff && bytes[pos] === 11) {
          const appId = String.fromCharCode(...bytes.slice(pos + 1, pos + 12));
          if (appId === "NETSCAPE2.0" || appId === "ANIMEXTS1.0") {
            bytes[pos - 1] = 0xfe;
          }
        }
        pos = skipGifSubBlocks(bytes, pos);
      } else if (introducer === 0x2c && pos + 9 < bytes.length) {
        const packed = bytes[pos + 9];
        pos += 10;
        if (packed & 0x80) {
          pos += 3 * (1 << ((packed & 0x07) + 1));
        }
        pos += 1;
        pos = skipGifSubBlocks(bytes, pos);
      } else {
        break;
      }
    }

    oneShotGifCache = {
      blob: new Blob([bytes], { type: "image/gif" }),
      durationMs: totalDurationMs > 0 ? totalDurationMs : CAT_GIF_DURATION_MS
    };
    return oneShotGifCache;
  } catch {
    return null;
  }
}

function mountWheelCat(container) {
  let resolvedSrc = CAT_GIF_SOURCES[0];
  let activeObjectUrl = null;
  let freezeTimer = null;
  let srcIdx = 0;

  const freezeImgToCanvas = (imgEl) => {
    const w = imgEl.naturalWidth || 400;
    const h = imgEl.naturalHeight || 400;
    const canvas = document.createElement("canvas");
    canvas.width = w;
    canvas.height = h;
    canvas.className = "cat-layer";
    canvas.getContext("2d").drawImage(imgEl, 0, 0, w, h);
    container.replaceChildren(canvas);
  };

  // Affiche la 1re frame figée tant que la roue n'est pas lancée
  const probe = new Image();
  probe.onload = () => {
    freezeImgToCanvas(probe);
    prepareOneShotGif(resolvedSrc);
  };
  probe.onerror = () => {
    srcIdx++;
    if (srcIdx < CAT_GIF_SOURCES.length) {
      resolvedSrc = CAT_GIF_SOURCES[srcIdx];
      probe.src = resolvedSrc;
    } else {
      container.hidden = true;
    }
  };
  probe.src = resolvedSrc;

  return {
    playOnce() {
      if (container.hidden) return;
      clearTimeout(freezeTimer);
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
        activeObjectUrl = null;
      }

      const img = document.createElement("img");
      img.alt = "";
      img.className = "cat-layer";

      if (oneShotGifCache) {
        activeObjectUrl = URL.createObjectURL(oneShotGifCache.blob);
        img.src = activeObjectUrl;
      } else {
        const startFreeze = () => {
          freezeTimer = setTimeout(() => {
            if (img.isConnected) freezeImgToCanvas(img);
          }, CAT_GIF_DURATION_MS);
        };
        img.onload = startFreeze;
        img.src = `${resolvedSrc}?t=${Date.now()}`;
        if (img.complete) startFreeze();
      }

      container.replaceChildren(img);
    },
    destroy() {
      clearTimeout(freezeTimer);
      if (activeObjectUrl) URL.revokeObjectURL(activeObjectUrl);
    }
  };
}

function openWheelModal() {
  const layer = document.getElementById("modal-layer");
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";

  let spinning = false;
  let currentRotation = 0;

  const updateButtons = () => {
    const remaining = Math.max(0, state.nextWheelAt - Date.now());
    const freeReady = remaining === 0;
    const canPay = state.tokens >= ECONOMY.wheelPaidCost;

    const freeBtn = backdrop.querySelector("#w-spin-free");
    const paidBtn = backdrop.querySelector("#w-spin-paid");
    if (freeBtn) {
      freeBtn.disabled = spinning || !freeReady;
      freeBtn.innerHTML = freeReady
        ? `${iconHtml("gift")} Tourner gratuitement`
        : `${iconHtml("timer")} Gratuit dans ${formatTime(remaining)}`;
    }
    if (paidBtn) {
      paidBtn.disabled = spinning || !canPay;
      paidBtn.innerHTML = `${iconHtml("coins")} Tourner (${ECONOMY.wheelPaidCost} jetons)`;
    }
    renderLucide();
  };

  backdrop.innerHTML = `
    <div class="modal-panel modal-panel--wheel">
      <header class="modal-head">
        <div>
          <p class="eyebrow">Tirage quotidien · 5 min</p>
          <h2>Roue de la chance</h2>
        </div>
        <button type="button" class="btn btn--ghost" id="w-close" aria-label="Fermer">${iconHtml("x")}</button>
      </header>
      <div class="wheel-box">
        <div class="wheel-arena">
          <div class="wheel-stage">
            <div class="wheel-pointer"></div>
            ${buildWheelSvg()}
          </div>
          <div class="wheel-cat" id="w-cat" aria-hidden="true"></div>
        </div>
        <div class="wheel-result" id="w-result">
          <span>Tente ta chance pour gagner des <strong>jetons</strong>, un <strong>booster</strong> ou rien.</span>
        </div>
        <div class="wheel-controls">
          <button type="button" class="btn btn--primary" id="w-spin-free"></button>
          <button type="button" class="btn" id="w-spin-paid"></button>
        </div>
      </div>
    </div>`;

  const wheelSvg = backdrop.querySelector("#wheel-svg");
  const catBox = backdrop.querySelector("#w-cat");
  const resultBox = backdrop.querySelector("#w-result");
  const catCtrl = mountWheelCat(catBox);

  const spin = (isPaid) => {
    if (spinning) return;
    const remaining = Math.max(0, state.nextWheelAt - Date.now());

    if (!isPaid) {
      if (remaining > 0) return;
      state.nextWheelAt = Date.now() + ECONOMY.wheelCooldownMs;
    } else {
      if (state.tokens < ECONOMY.wheelPaidCost) return;
      state.tokens -= ECONOMY.wheelPaidCost;
    }

    spinning = true;
    saveState();
    renderAll();
    updateButtons();

    catBox.classList.remove("is-win");
    catCtrl.playOnce();

    resultBox.className = "wheel-result";
    resultBox.innerHTML = `<span>La roue tourne…</span>`;

    const count = WHEEL_SEGMENTS.length;
    const step = 360 / count;
    const winIndex = Math.floor(Math.random() * count);
    const segment = WHEEL_SEGMENTS[winIndex];

    const targetCenterFromTop = winIndex * step + step / 2;
    const jitter = (Math.random() - 0.5) * (step * 0.55);
    const targetMod = (360 - targetCenterFromTop + jitter + 360) % 360;
    const currentMod = ((currentRotation % 360) + 360) % 360;
    const delta = (targetMod - currentMod + 360) % 360;

    currentRotation += 5 * 360 + delta;
    wheelSvg.style.transform = `rotate(${currentRotation.toFixed(2)}deg)`;

    setTimeout(() => {
      spinning = false;

      if (segment.type === "tokens") {
        state.tokens += segment.amount;
        saveState();
        renderAll();
        playSfx("coin", state.muted);
        catBox.classList.add("is-win");
        resultBox.className = "wheel-result wheel-result--win";
        resultBox.innerHTML = `<span>${iconHtml("coins")} Bravo ! Tu gagnes <strong>+${segment.amount} jetons</strong> !</span>`;
      } else if (segment.type === "booster") {
        const pack = ECONOMY.packs.find(p => p.id === segment.packId);
        playSfx("legendary", state.muted);
        catBox.classList.add("is-win");
        resultBox.className = "wheel-result wheel-result--win";
        resultBox.innerHTML = `
          <span>${iconHtml("sparkles")} Lot gagné : <strong>${esc(pack.title)}</strong></span>
          <button type="button" class="btn btn--primary btn--sm" id="w-claim-pack">Ouvrir</button>`;
        resultBox.querySelector("#w-claim-pack").onclick = () => {
          close();
          openBooster(segment.packId, true);
        };
      } else {
        playSfx("lose", state.muted);
        resultBox.className = "wheel-result";
        resultBox.innerHTML = `<span>Perdu ! La roue s'est arrêtée sur <strong>Rien</strong>.</span>`;
      }

      updateButtons();
    }, 4250);
  };

  const tickInterval = setInterval(updateButtons, 1000);
  const close = () => {
    if (spinning) return;
    clearInterval(tickInterval);
    catCtrl.destroy();
    backdrop.remove();
  };

  backdrop.querySelector("#w-spin-free").onclick = () => spin(false);
  backdrop.querySelector("#w-spin-paid").onclick = () => spin(true);
  backdrop.querySelector("#w-close").onclick = close;
  backdrop.onclick = (e) => {
    if (e.target === backdrop) close();
  };

  updateButtons();
  layer.replaceChildren(backdrop);
  renderLucide();
}

function createCardEl(card, { locked = false, ownedCount = 0, flippable = false, slot = 0, onReveal = null } = {}) {
  const el = document.createElement("article");
  el.className = `tcg-card rarity-${card.rarete}${locked ? " is-locked" : ""}${flippable ? " is-flippable" : ""}`;
  el.style.setProperty("--rarity-color", card.rarity.color);

  if (locked) {
    el.innerHTML = `<div class="card-face card-locked"><span class="card-locked__icon">${iconHtml("lock")}</span><strong>N° ${esc(card.cardNumber)} · ${esc(card.annee)}</strong><span>Ouvre des boosters pour débloquer</span></div>`;
    return { el, reveal: () => {} };
  }

  const statsHtml = card.stats.map(s => `
    <li class="card-stat">
      <span class="card-stat__label">${esc(s.label)}</span>
      <span class="card-stat__bar"><span style="width:${s.value * 10}%;background:${s.color}"></span></span>
      <strong class="card-stat__val">${s.value}/10</strong>
    </li>`).join("");

  const front = `
    <div class="card-face card-front">
      <div class="card-top">
        <span class="card-rarity">${iconHtml(card.rarity.icon)} ${esc(card.rarity.label)}</span>
        <span class="card-num">N° ${esc(card.cardNumber)}</span>
      </div>
      <div class="card-art" style="background:linear-gradient(150deg,${esc(card.c1)},${esc(card.c2)})">
        <span class="card-art__icon">${iconHtml(card.icon)}</span>
        <span class="card-holo"></span>
      </div>
      <div class="card-body">
        <h3 class="card-title">${esc(card.titre)}</h3>
        <p class="card-meta">${esc(card.annee)} · ${esc(card.salle)}</p>
        <p class="card-resume">${esc(card.resume)}</p>
        <ul class="card-stats">${statsHtml}</ul>
        <div class="card-foot">
          <span class="card-avg">Moyenne <strong>${esc(card.average)}</strong>/10</span>
          <button type="button" class="card-tts">${iconHtml("volume-2")} Écouter</button>
        </div>
      </div>
      ${ownedCount > 1 ? `<span class="card-copies">×${ownedCount}</span>` : ""}
    </div>`;

  el.innerHTML = flippable
    ? `<div class="card-3d"><div class="card-face card-back"><span class="card-back__icon">${iconHtml("landmark")}</span><strong>MUSÉE TEMPOREL</strong><small>Carte #${slot}</small><button type="button" class="btn btn--primary btn--sm">${iconHtml("rotate-cw")} Retourner</button></div>${front}</div>`
    : `<div class="card-3d">${front}</div>`;

  el.querySelector(".card-tts")?.addEventListener("click", (e) => {
    e.stopPropagation();
    if (!("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(`${card.titre}, ${card.annee}, rareté ${card.rarity.label}. ${card.resume}. Moyenne ${card.average} sur 10.`);
    u.lang = "fr-FR";
    window.speechSynthesis.speak(u);
  });

  let revealed = !flippable;
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    el.classList.add("is-revealed");
    onReveal?.(card);
  };
  if (flippable) el.addEventListener("click", reveal);
  return { el, reveal };
}

const filters = { salle: "all", rarete: "all", status: "all" };
const root = document.getElementById("app");
const rooms = [...new Set(CARDS.map(c => c.salle))];

root.innerHTML = `
  <header class="hud">
    <div class="hud__inner">
      <div class="hud__brand">
        <span class="hud__logo">${iconHtml("landmark")}</span>
        <div><strong>Musée Temporel · TCG</strong><small>Boosters · Shop · Collection</small></div>
      </div>
      <div class="hud__stats">
        <div class="pill pill--gold">${iconHtml("coins")}<strong id="hud-tokens"></strong><small>jetons</small></div>
        <div class="pill pill--green" id="hud-free-pill">${iconHtml("timer")}<strong id="hud-free-timer"></strong></div>
        <button type="button" class="pill pill--green pill--btn" id="hud-wheel-pill" title="Ouvrir la roue de la chance">${iconHtml("disc")}<strong id="hud-wheel-timer"></strong></button>
        <div class="pill">${iconHtml("layers")}<strong id="hud-progress"></strong></div>
        <button type="button" class="btn btn--ghost btn--sm" id="btn-mute" aria-label="Son"></button>
      </div>
    </div>
  </header>
  <main class="container">
    <section class="section">
      <div class="section__head">
        <div><p class="eyebrow">Boutique Temporelle</p><h1>Shop & Boosters (5 cartes)</h1></div>
        <div class="section__head-actions">
          <p class="section__sub">Un booster gratuit toutes les <strong>10 minutes</strong>. Doublons convertis en jetons.</p>
          <button type="button" class="btn btn--primary btn--sm" id="btn-open-wheel">${iconHtml("disc")} Roue de la chance</button>
        </div>
      </div>
      <div class="shop-grid" id="shop-grid"></div>
    </section>
    <section class="section">
      <div class="section__head">
        <div><p class="eyebrow">Album complet</p><h2>Liste des cartes</h2></div>
        <p class="section__sub" id="col-summary"></p>
      </div>
      <div class="filters">
        <label class="field"><span>Salle</span><select id="f-salle"><option value="all">Toutes</option>${rooms.map(r => `<option value="${esc(r)}">${esc(r)}</option>`).join("")}</select></label>
        <label class="field"><span>Rareté</span><select id="f-rarete"><option value="all">Toutes</option>${RARITY_ORDER.map(id => `<option value="${id}">${RARITIES[id].label}</option>`).join("")}</select></label>
        <label class="field"><span>Statut</span><select id="f-status"><option value="all">Toutes (${CARDS.length})</option><option value="owned">Possédées</option><option value="missing">Manquantes</option></select></label>
      </div>
      <div class="cards-grid" id="cards-grid"></div>
    </section>
  </main>`;

function openBooster(packId, fromWheel = false) {
  const pack = ECONOMY.packs.find(p => p.id === packId);
  if (!pack) return;

  if (!fromWheel) {
    const remaining = Math.max(0, state.nextFreeAt - Date.now());
    if (pack.cost === 0) {
      if (remaining > 0) return;
      state.nextFreeAt = Date.now() + ECONOMY.cooldownMs;
    } else {
      if (state.tokens < pack.cost) return;
      state.tokens -= pack.cost;
    }
  }

  const byRarity = Object.fromEntries(RARITY_ORDER.map(r => [r, CARDS.filter(c => c.rarete === r)]));
  let refundTotal = 0, newCount = 0;
  const drawn = Array.from({ length: 5 }, (_, idx) => {
    const rar = rollRarity(pack.rates, idx === 4 ? pack.guaranteedMin : null);
    const pool = byRarity[rar].length ? byRarity[rar] : CARDS;
    const card = pool[Math.floor(Math.random() * pool.length)];
    const prev = state.collection[card.id] || 0;
    state.collection[card.id] = prev + 1;
    const isDup = prev > 0;
    const refund = isDup ? card.rarity.refund : 0;
    if (isDup) refundTotal += refund;
    else newCount++;
    return { card, isDup, refund };
  });

  state.tokens += refundTotal;
  saveState();
  renderAll();

  const layer = document.getElementById("modal-layer");
  const backdrop = document.createElement("div");
  backdrop.className = "modal-backdrop";
  backdrop.innerHTML = `
    <div class="modal-panel">
      <header class="modal-head">
        <div><p class="eyebrow">${esc(pack.title)}${fromWheel ? " · Gain roue" : ""}</p><h2>5 cartes tirées</h2></div>
        <div class="modal-head__actions">
          <button type="button" class="btn btn--ghost" id="m-reveal">${iconHtml("eye")} Tout révéler</button>
          <button type="button" class="btn btn--ghost" id="m-close" aria-label="Fermer">${iconHtml("x")}</button>
        </div>
      </header>
      <div class="booster-grid" id="m-grid"></div>
      <footer class="booster-summary" id="m-sum" hidden>
        <p><strong>${newCount} nouvelle(s)</strong>${refundTotal > 0 ? ` · Doublons : <strong>+${refundTotal} jetons</strong>` : ""}</p>
        <div class="booster-summary__actions">
          ${pack.cost > 0 && state.tokens >= pack.cost ? `<button type="button" class="btn btn--primary" id="m-again">${iconHtml("rotate-cw")} Racheter (${pack.cost})</button>` : ""}
          <button type="button" class="btn btn--ghost" id="m-done">Continuer</button>
        </div>
      </footer>
    </div>`;

  const mGrid = backdrop.querySelector("#m-grid");
  let revealed = 0;
  const insts = drawn.map((entry, i) => {
    const slot = document.createElement("div");
    const tag = document.createElement("p");
    tag.className = "booster-slot__tag";
    tag.textContent = "Clique pour retourner";
    const ui = createCardEl(entry.card, {
      flippable: true,
      slot: i + 1,
      onReveal: (c) => {
        revealed++;
        playSfx(c.rarete === "legendaire" ? "legendary" : "flip", state.muted);
        tag.innerHTML = entry.isDup
          ? `<span class="tag-dup">${iconHtml("coins")} Doublon · +${entry.refund}</span>`
          : `<span class="tag-new">${iconHtml("sparkles")} Nouvelle !</span>`;
        renderLucide();
        if (revealed === 5) {
          backdrop.querySelector("#m-sum").hidden = false;
          if (refundTotal > 0) playSfx("coin", state.muted);
        }
      }
    });
    slot.append(ui.el, tag);
    mGrid.append(slot);
    return ui;
  });

  const close = () => backdrop.remove();
  backdrop.querySelector("#m-reveal").onclick = () => insts.forEach(x => x.reveal());
  backdrop.querySelector("#m-close").onclick = close;
  backdrop.querySelector("#m-done").onclick = close;
  backdrop.querySelector("#m-again")?.addEventListener("click", () => {
    close();
    openBooster(pack.id);
  });
  layer.replaceChildren(backdrop);
  renderLucide();
}

function syncTimers() {
  const remaining = Math.max(0, state.nextFreeAt - Date.now());
  const wheelRem = Math.max(0, state.nextWheelAt - Date.now());

  document.getElementById("hud-free-timer").textContent = remaining === 0 ? "Gratuit prêt !" : formatTime(remaining);
  document.getElementById("hud-free-pill").classList.toggle("is-ready", remaining === 0);

  document.getElementById("hud-wheel-timer").textContent = wheelRem === 0 ? "Roue prête !" : `Roue ${formatTime(wheelRem)}`;
  document.getElementById("hud-wheel-pill").classList.toggle("is-ready", wheelRem === 0);

  const btn = document.querySelector('[data-pack="free"]');
  if (btn) {
    const wasDisabled = btn.disabled;
    const shouldDisable = remaining > 0;
    if (wasDisabled !== shouldDisable || shouldDisable) {
      btn.disabled = shouldDisable;
      btn.innerHTML = remaining === 0
        ? `${iconHtml("gift")} Réclamer gratuitement`
        : `${iconHtml("timer")} Disponible dans ${formatTime(remaining)}`;
      btn.className = `btn ${remaining === 0 ? "btn--primary" : "btn--ghost"} pack-btn`;
      renderLucide();
    }
  }
}

function renderAll() {
  const ownedUnique = CARDS.filter(c => (state.collection[c.id] || 0) > 0).length;
  const totalCopies = Object.values(state.collection).reduce((a, b) => a + b, 0);
  const remaining = Math.max(0, state.nextFreeAt - Date.now());

  document.getElementById("hud-tokens").textContent = state.tokens;
  document.getElementById("hud-progress").textContent = `${ownedUnique}/${CARDS.length}`;
  document.getElementById("btn-mute").innerHTML = iconHtml(state.muted ? "volume-x" : "volume-2");

  document.getElementById("shop-grid").innerHTML = ECONOMY.packs.map(p => {
    const isFree = p.cost === 0;
    const ok = isFree ? remaining === 0 : state.tokens >= p.cost;
    const label = isFree
      ? (remaining === 0 ? `${iconHtml("gift")} Réclamer gratuitement` : `${iconHtml("timer")} Disponible dans ${formatTime(remaining)}`)
      : `${iconHtml("shopping-bag")} Acheter (${p.cost} jetons)`;
    return `
      <article class="pack-card ${isFree ? "pack-card--free" : ""}">
        <div class="pack-card__top">
          <span class="pack-badge">${p.badge}</span>
          <span class="pack-cost">${isFree ? `${iconHtml("gift")} GRATUIT · 10 MIN` : `${p.cost} ${iconHtml("coins")}`}</span>
        </div>
        <h3>${esc(p.title)}</h3>
        <p class="pack-sub">${esc(p.subtitle)}</p>
        <p class="pack-desc">${esc(p.description)}</p>
        <div class="pack-rates">${RARITY_ORDER.map(r => `<span>${iconHtml(RARITIES[r].icon)} ${RARITIES[r].label} ${p.rates[r]}%</span>`).join("")}</div>
        <button type="button" class="btn ${ok ? "btn--primary" : "btn--ghost"} pack-btn" data-pack="${p.id}" ${ok ? "" : "disabled"}>${label}</button>
      </article>`;
  }).join("");

  document.getElementById("col-summary").innerHTML = `<strong>${ownedUnique}/${CARDS.length}</strong> uniques (${Math.round((ownedUnique / CARDS.length) * 100)}%) · <strong>${totalCopies}</strong> exemplaires`;

  const grid = document.getElementById("cards-grid");
  const list = CARDS.filter(c => {
    const n = state.collection[c.id] || 0;
    if (filters.salle !== "all" && c.salle !== filters.salle) return false;
    if (filters.rarete !== "all" && c.rarete !== filters.rarete) return false;
    if (filters.status === "owned" && n === 0) return false;
    if (filters.status === "missing" && n > 0) return false;
    return true;
  });

  grid.replaceChildren();
  if (!list.length) {
    grid.innerHTML = `<p class="empty-msg">Aucune carte ne correspond à ces filtres.</p>`;
    syncTimers();
    renderLucide();
    return;
  }
  list.forEach(c => {
    const n = state.collection[c.id] || 0;
    grid.append(createCardEl(c, { locked: n === 0, ownedCount: n }).el);
  });

  syncTimers();
  renderLucide();
}

document.getElementById("btn-mute").onclick = () => {
  state.muted = !state.muted;
  saveState();
  renderAll();
};

document.getElementById("btn-open-wheel").onclick = openWheelModal;
document.getElementById("hud-wheel-pill").onclick = openWheelModal;

document.getElementById("shop-grid").onclick = (e) => {
  const b = e.target.closest("[data-pack]");
  if (b && !b.disabled) openBooster(b.dataset.pack);
};

["salle", "rarete", "status"].forEach(k => {
  document.getElementById(`f-${k}`).onchange = (e) => {
    filters[k] = e.target.value;
    renderAll();
  };
});

renderAll();
setInterval(syncTimers, 1000);