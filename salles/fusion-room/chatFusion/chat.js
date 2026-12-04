'use strict';

// =========================================================================
// 1. ZONE À PERSONNALISER : TES 5 FUN FACTS PAR DÉFAUT
// =========================================================================
const funFacts = [
  "Le Soleil fusionne 600 millions de tonnes d'hydrogène par seconde. Ronronnement cosmique garanti.",
  "Deutérium + tritium : le duo gagnant des tokamaks. Miaou, quelle recette !",
  "ITER, en Provence, visera 150 millions de degrés : dix fois plus chaud que le cœur du Soleil.",
  "La fusion ne produit ni CO₂ ni déchets à vie longue. Le futur a un goût de thon durable.",
  "Le deutérium abonde dans l'eau de mer : un carburant presque inépuisable. Miaou de satisfaction."
];

// =========================================================================
// 2. ZONE À PERSONNALISER : RÉACTIONS AUX BOUTONS
// =========================================================================
const reactionJouer = "Miaou ! Trop bien la pelote ! (Je me calme un peu...)";
const reactionCaresser = "Ronron... Oh oui encore ! J'ai plein de trucs à raconter !";

// =========================================================================
// LOGIQUE DU CHAT
// =========================================================================
let indexActuel = 0;
let vitesseParole = 6000; // Vitesse par défaut : 6 secondes
let intervalleParole;

const bulleEl = document.getElementById('chat-bulle');
const gifEl = document.getElementById('chat-gif');
const actionsEl = document.getElementById('chat-actions');
const btnJouer = document.getElementById('btn-jouer');
const btnCaresser = document.getElementById('btn-caresser');

function direProchainFunFact() {
  bulleEl.textContent = funFacts[indexActuel];
  indexActuel = (indexActuel + 1) % funFacts.length;
}

function lancerCycleParole() {
  clearInterval(intervalleParole);
  intervalleParole = setInterval(direProchainFunFact, vitesseParole);
}

// Afficher / masquer les boutons (clic ou clavier sur le GIF)
function basculerActions() {
  const ouvert = !actionsEl.classList.toggle('cache');
  gifEl.setAttribute('aria-expanded', String(ouvert));
  gifEl.setAttribute('aria-label', ouvert ? 'Fermer les actions du chat' : 'Ouvrir les actions du chat');
}

function fermerActions() {
  actionsEl.classList.add('cache');
  gifEl.setAttribute('aria-expanded', 'false');
  gifEl.setAttribute('aria-label', 'Ouvrir les actions du chat');
  gifEl.focus({ preventScroll: true });
}

gifEl.addEventListener('click', basculerActions);
gifEl.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    basculerActions();
  }
});

// Bouton JOUER : bonne humeur, parle moins (toutes les 12 secondes)
btnJouer.addEventListener('click', () => {
  bulleEl.textContent = reactionJouer;
  vitesseParole = 12000;
  lancerCycleParole();
  fermerActions();
});

// Bouton CARESSER : parle davantage (toutes les 3 secondes)
btnCaresser.addEventListener('click', () => {
  bulleEl.textContent = reactionCaresser;
  vitesseParole = 3000;
  lancerCycleParole();
  fermerActions();
});

// Démarrage du cycle
direProchainFunFact();
lancerCycleParole();
