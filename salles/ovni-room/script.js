'use strict';

/* =========================================================
   OVNI Room : « pelote dans la cible ».
   La soucoupe-chat va et vient au-dessus d'un panier.
   Un appui active son rayon (chatSecoupeQuiKidnaplesGens.png)
   et lâche une pelote, qui tombe tout droit.
   3 pelotes dans le panier : fragment SE de l'escape game.
   ========================================================= */

const PELOTE_SRC = './peloteLaine.png';
const CLE = 'ovni-room:etat';
const NBSP = ' ';

const OBJECTIF = 3;                 // pelotes à mettre dans le panier
const LARG_OVNI = 0.56;             // largeur du calque soucoupe / largeur du tableau
const AMPLITUDE = 0.31;             // va-et-vient du centre de la soucoupe (0,5 ± 0,31)
const LARG_PANIER = 0.2;            // largeur du panier / largeur du tableau
const TOLERANCE = 0.075;            // écart toléré entre pelote et centre du panier
const LARG_PELOTE = 0.1;
const DEPART_Y = 0.17;              // sortie de la pelote, sous la soucoupe
const BORD_PANIER_Y = 0.86;         // hauteur du bord du panier
const SOL_Y = 0.97;                 // bas du tableau
const FOND_PANIER_Y = 0.93;         // où repose une pelote dans le panier
const POSITIONS_PANIER = [0.24, 0.74, 0.46, 0.66, 0.3];

const screen = document.getElementById('screen');
const ovni = document.getElementById('ovni');
const panier = document.getElementById('panier');
const zone = document.getElementById('pelote-zone');
const bouton = document.getElementById('saucer-btn');
const scoreEl = document.getElementById('score');
const fragmentEl = document.getElementById('ovni-fragment');
const annonce = document.getElementById('annonce');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Le jeu reste jouable avec les animations réduites : la soucoupe va juste plus lentement.
const PERIODE_S = reduceMotion ? 7 : 3.4;

// Préchargement de la pelote pour éviter tout délai au premier appui
const preload = new Image();
preload.src = PELOTE_SRC;

function lireEtat() {
  try { return JSON.parse(localStorage.getItem(CLE)) || {}; } catch (e) { return {}; }
}
function ecrireEtat(e) {
  try { localStorage.setItem(CLE, JSON.stringify(e)); } catch (err) { /* rien */ }
}

const etat = lireEtat();
let score = etat.gagne ? OBJECTIF : 0;
let indexPanier = 0;
let panierX = POSITIONS_PANIER[0];
let centre = 0.5;
let temps = 0;
let pelote = null;      // une seule pelote en vol à la fois

/* ---------- Affichage ---------- */
function placerPanier() {
  panier.style.transform = `translateX(${((panierX - LARG_PANIER / 2) / LARG_PANIER) * 100}%)`;
}

function placerOvni() {
  ovni.style.transform = `translateX(${((centre - LARG_OVNI / 2) / LARG_OVNI) * 100}%)`;
}

function afficherScore() {
  scoreEl.textContent = String(score);
}

function revelerFragment() {
  fragmentEl.hidden = false;
  if (window.Escape) Escape.trouver('ovni');
}

/* ---------- Pelote ---------- */
function placerPelote(p) {
  const w = screen.clientWidth;
  const taille = w * LARG_PELOTE;
  p.el.style.transform = `translate(${p.x * w - taille / 2}px, ${p.y * w - taille}px) rotate(${p.rot}deg)`;
}

function lacher() {
  if (pelote) return;

  const el = new Image();
  el.className = 'pelote';
  el.src = PELOTE_SRC;
  el.alt = '';
  el.draggable = false;
  zone.appendChild(el);

  pelote = { el, x: centre, y: DEPART_Y + LARG_PELOTE, vy: 0, rot: 0, verdict: null };
  screen.classList.add('is-kidnapping');

  if (reduceMotion) {
    // pas de chute animée : la pelote apparaît directement là où elle tombe
    pelote.verdict = Math.abs(pelote.x - panierX) <= TOLERANCE ? 'dedans' : 'dehors';
    pelote.y = pelote.verdict === 'dedans' ? FOND_PANIER_Y : SOL_Y;
    placerPelote(pelote);
    conclure(pelote);
    return;
  }
  placerPelote(pelote);
}

function avancerPelote(p, dt) {
  const g = 2.4; // en largeurs de tableau par seconde²
  p.vy += g * dt;
  p.y += p.vy * dt;
  p.rot += 160 * dt;

  if (!p.verdict && p.y >= BORD_PANIER_Y) {
    p.verdict = Math.abs(p.x - panierX) <= TOLERANCE ? 'dedans' : 'dehors';
  }
  const fond = p.verdict === 'dedans' ? FOND_PANIER_Y : SOL_Y;
  if (p.y >= fond) {
    p.y = fond;
    placerPelote(p);
    conclure(p);
  }
}

function conclure(p) {
  pelote = null;
  screen.classList.remove('is-kidnapping');
  const el = p.el;
  setTimeout(() => {
    el.classList.add('is-leaving');
    setTimeout(() => el.remove(), 420);
  }, p.verdict === 'dedans' ? 500 : 1100);

  if (p.verdict === 'dedans') {
    el.classList.add('is-in');
    if (score < OBJECTIF) score++;
    afficherScore();
    if (score >= OBJECTIF && !etat.gagne) {
      etat.gagne = true;
      ecrireEtat(etat);
      revelerFragment();
      annonce.textContent = `Trois pelotes dans le panier. La soucoupe livre un fragment${NBSP}: SE.`;
    } else {
      annonce.textContent = `Dans le panier. ${score} sur ${OBJECTIF}.`;
    }
    // le panier se déplace pour la pelote suivante
    indexPanier = (indexPanier + 1) % POSITIONS_PANIER.length;
    panierX = POSITIONS_PANIER[indexPanier];
    setTimeout(placerPanier, 500);
  } else {
    annonce.textContent = 'À côté du panier. Lâchez la pelote quand la soucoupe passe au-dessus.';
  }
}

/* ---------- Boucle ---------- */
let avant = 0;
let enCours = false;

function boucle(now) {
  if (!enCours) return;
  const dt = Math.min(0.05, (now - avant) / 1000);
  avant = now;

  temps += dt;
  centre = 0.5 + AMPLITUDE * Math.sin((2 * Math.PI * temps) / PERIODE_S);
  placerOvni();

  if (pelote && !reduceMotion) {
    avancerPelote(pelote, dt);
    if (pelote) placerPelote(pelote);
  }
  requestAnimationFrame(boucle);
}

function demarrer() {
  if (enCours) return;
  enCours = true;
  avant = performance.now();
  requestAnimationFrame(boucle);
}

document.addEventListener('visibilitychange', () => {
  if (document.hidden) enCours = false;
  else demarrer();
});

bouton.addEventListener('click', lacher);

/* ---------- Démarrage ---------- */
placerPanier();
placerOvni();
afficherScore();
if (etat.gagne) revelerFragment();
demarrer();
