'use strict';

/* =========================================================
   Toaster Room — le grille-pain photographique.
   un clic → une tartine au portrait d'un membre de l'équipe
   saute, retombe et rebondit sur le socle.
   ========================================================= */

const TOASTS = [
  { nom: 'Alix',    src: './assets/toasts/alix.webp' },
  { nom: 'Chocho',  src: './assets/toasts/chocho.webp' },
  { nom: 'Clément', src: './assets/toasts/clement.webp' },
  { nom: 'Laurine', src: './assets/toasts/laurine.webp' },
  { nom: 'Mathys',  src: './assets/toasts/mathys.webp' },
  { nom: 'PL',      src: './assets/toasts/pl.webp' },
  { nom: 'Rachel',  src: './assets/toasts/rachel.webp' },
  { nom: 'Ulysse',  src: './assets/toasts/ulysse.webp' },
  { nom: 'Vincent', src: './assets/toasts/vincent.webp' }
];

const CUISSON_MS = 380;        // lueur des fentes avant le saut
const MAX_TARTINES = 6;        // au-delà, la plus ancienne disparaît
const DUREE_POSEE_MS = 4000;   // temps posée avant de disparaître
const REBOND = 0.42;           // énergie gardée à chaque rebond
const FROTTEMENT = 0.9;        // ralentissement horizontal au contact
const TAILLE_TARTINE = 0.4;    // largeur d'une tartine / largeur du grille-pain

// Escape game NÖOGENÈSE : une tartine gravée « NÖ » sort au hasard,
// garantie au plus tard au 10e toast si elle n'est pas encore sortie.
const CHANCE_INDICE = 1 / 6;
const GARANTI_AU = 10;
const DUREE_INDICE_MS = 9000;  // la tartine gravée reste plus longtemps

const toaster = document.getElementById('toaster');
const pedestalTop = document.getElementById('pedestal-top');
const floor = document.querySelector('.floor');
const layer = document.getElementById('toast-layer');
const annonce = document.getElementById('annonce');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let dernier = -1;
function tirage() {
  const choix = dernier < 0 ? TOASTS.length : TOASTS.length - 1;
  let i = Math.floor(Math.random() * choix);
  if (dernier >= 0 && i >= dernier) i++;
  dernier = i;
  return TOASTS[i];
}

const tartines = [];

function retirer(t) {
  if (t.partie) return;
  t.partie = true;
  t.el.classList.add('is-leaving');
  setTimeout(() => t.el.remove(), 650);
  const i = tartines.indexOf(t);
  if (i !== -1) tartines.splice(i, 1);
}

let nbToasts = 0;
let indiceSorti = false;

function tartineIndice() {
  const el = document.createElement('div');
  el.className = 'toast toast-indice';
  el.innerHTML = '<span>NÖ</span>';
  return el;
}

function lancer() {
  nbToasts++;
  const special = !indiceSorti && (nbToasts >= GARANTI_AU || Math.random() < CHANCE_INDICE);
  if (special) {
    indiceSorti = true;
    const el = tartineIndice();
    toaster.classList.add('is-toasting', 'is-pressed');
    setTimeout(() => toaster.classList.remove('is-pressed'), 140);
    setTimeout(() => {
      toaster.classList.remove('is-toasting');
      sauter(el, null);
      if (window.Escape) Escape.trouver('toaster');
    }, reduceMotion ? 0 : CUISSON_MS);
    return;
  }

  const choix = tirage();
  const el = new Image();
  el.className = 'toast';
  el.src = choix.src;
  el.alt = '';
  el.draggable = false;

  toaster.classList.add('is-toasting', 'is-pressed');
  setTimeout(() => toaster.classList.remove('is-pressed'), 140);
  setTimeout(() => {
    toaster.classList.remove('is-toasting');
    sauter(el, choix.nom);
  }, reduceMotion ? 0 : CUISSON_MS);
}

function sauter(el, nom) {
  const r = toaster.getBoundingClientRect();
  const largeur = r.width * TAILLE_TARTINE;
  const hauteur = largeur * 1.07;          // proportions moyennes des tartines
  const fente = r.top + r.height * 0.05;   // ligne des fentes

  el.style.width = `${largeur}px`;
  if (nom === null) el.style.fontSize = `${largeur * 0.14}px`; // lettres gravées à l'échelle
  layer.appendChild(el);

  if (nom === null) annonce.textContent = 'Une tartine gravée sort du grille-pain. Fragment trouvé\u00A0: NÖ.';
  else annonce.textContent = /^[aeiouyéèh]/i.test(nom) ? `Tartine d'${nom}` : `Tartine de ${nom}`;

  const t = {
    el,
    // position du coin haut-gauche
    x: r.left + r.width / 2 - largeur / 2 + (Math.random() - 0.5) * r.width * 0.3,
    y: fente - hauteur * 0.15,
    vx: (Math.random() < 0.5 ? -1 : 1) * (0.1 + Math.random() * 0.35) * r.width,
    vy: 0,
    rot: 0,
    vrot: (Math.random() - 0.5) * 140,
    hauteur,
    largeur,
    fente,
    duree: nom === null ? DUREE_INDICE_MS : DUREE_POSEE_MS,
    sorti: false,
    pose: false,
    partie: false
  };

  // hauteur du saut ≈ 1,1 × la hauteur du grille-pain
  const g = r.height * 9;
  t.g = g;
  t.vy = -Math.sqrt(2 * g * r.height * 1.1);

  if (reduceMotion) {
    t.y = fente - hauteur - 6;
    t.vx = 0;
    t.vy = 0;
    t.vrot = 0;
    t.sorti = true;
    t.pose = true;
    placer(t);
    setTimeout(() => retirer(t), t.duree);
  }

  tartines.push(t);
  while (tartines.length > MAX_TARTINES) retirer(tartines[0]);
  if (!reduceMotion) demarrerBoucle();
}

function placer(t) {
  // tant qu'elle sort de la fente, on cache la partie encore dans le grille-pain
  let clip = 'none';
  if (!t.sorti) {
    const cache = t.y + t.hauteur - t.fente;
    if (cache > 0) clip = `inset(0 0 ${Math.min(t.hauteur, cache)}px 0)`;
  }
  t.el.style.clipPath = clip;
  t.el.style.transform = `translate(${t.x}px, ${t.y}px) rotate(${t.rot}deg)`;
}

let enCours = false;
let avant = 0;

function demarrerBoucle() {
  if (enCours) return;
  enCours = true;
  avant = performance.now();
  requestAnimationFrame(boucle);
}

const PAS = 1 / 120; // pas fixe de la physique : même vitesse quelle que soit la cadence

function avancer(t, dt, plateau, solParquet) {
  t.vy += t.g * dt;
  t.x += t.vx * dt;
  t.y += t.vy * dt;
  t.rot += t.vrot * dt;

  if (!t.sorti && t.y + t.hauteur < t.fente) t.sorti = true;

  const centre = t.x + t.largeur / 2;
  const sol = centre >= plateau.left && centre <= plateau.right
    ? plateau.top + plateau.height * 0.55
    : solParquet;
  if (t.sorti && t.vy > 0 && t.y + t.hauteur > sol) {
    t.y = sol - t.hauteur;
    t.vy = -t.vy * REBOND;
    t.vx *= FROTTEMENT;
    t.vrot *= 0.4;
    if (Math.abs(t.vy) < t.g * 0.04) {
      t.vy = 0;
      t.vx = 0;
      t.pose = true;
      // elle se redresse en se posant
      t.rot = Math.max(-10, Math.min(10, ((t.rot % 360) + 540) % 360 - 180));
      t.el.classList.add('is-settling');
      setTimeout(() => retirer(t), t.duree);
    }
  }

  // sortie de l'écran
  if (t.x > innerWidth + 50 || t.x + t.largeur < -50) retirer(t);
}

function boucle(now) {
  const ecoule = Math.min(0.25, (now - avant) / 1000);
  avant = now;
  const plateau = pedestalTop.getBoundingClientRect();
  const parquet = floor.getBoundingClientRect();
  const solParquet = parquet.top + parquet.height * 0.35;
  let active = false;

  // Parcourir à rebours permet de retirer une tartine sans sauter la suivante.
  for (let i = tartines.length - 1; i >= 0; i--) {
    const t = tartines[i];
    if (t.pose) continue;
    let reste = ecoule;
    while (reste > 0 && !t.pose && !t.partie) {
      const dt = Math.min(PAS, reste);
      avancer(t, dt, plateau, solParquet);
      reste -= dt;
    }
    placer(t);
    if (!t.pose && !t.partie) active = true;
  }

  if (active) requestAnimationFrame(boucle);
  else enCours = false;
}

toaster.addEventListener('click', lancer);
