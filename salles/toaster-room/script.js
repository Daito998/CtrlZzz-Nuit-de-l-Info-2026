'use strict';

/* =========================================================
   Toaster Room — le grille-pain photographique.
   Adapté du prototype Toaster/script.js de l'équipe :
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

const toaster = document.getElementById('toaster');
const pedestalTop = document.getElementById('pedestal-top');
const layer = document.getElementById('toast-layer');
const annonce = document.getElementById('annonce');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// préchargement
TOASTS.forEach((t) => { new Image().src = t.src; });

let dernier = -1;
function tirage() {
  let i;
  do { i = Math.floor(Math.random() * TOASTS.length); } while (TOASTS.length > 1 && i === dernier);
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

/* sol de la physique : plateau du socle sous le grille-pain,
   parquet (plus bas) si la tartine tombe à côté du socle */
function solPour(xCentre) {
  const p = pedestalTop.getBoundingClientRect();
  if (xCentre >= p.left && xCentre <= p.right) return p.top + p.height * 0.55;
  const floor = document.querySelector('.floor').getBoundingClientRect();
  return floor.top + floor.height * 0.35;
}

function lancer() {
  toaster.classList.add('is-toasting', 'is-pressed');
  setTimeout(() => toaster.classList.remove('is-pressed'), 140);
  setTimeout(() => {
    toaster.classList.remove('is-toasting');
    sauter(tirage());
  }, reduceMotion ? 0 : CUISSON_MS);
}

function sauter(choix) {
  const r = toaster.getBoundingClientRect();
  const largeur = r.width * TAILLE_TARTINE;
  const hauteur = largeur * 1.07;          // proportions moyennes des tartines
  const fente = r.top + r.height * 0.05;   // ligne des fentes

  const el = document.createElement('img');
  el.className = 'toast';
  el.src = choix.src;
  el.alt = '';
  el.draggable = false;
  el.style.width = `${largeur}px`;
  layer.appendChild(el);

  annonce.textContent = /^[aeiouyéèh]/i.test(choix.nom) ? `Tartine d'${choix.nom}` : `Tartine de ${choix.nom}`;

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
    setTimeout(() => retirer(t), DUREE_POSEE_MS);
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

function avancer(t, dt) {
  t.vy += t.g * dt;
  t.x += t.vx * dt;
  t.y += t.vy * dt;
  t.rot += t.vrot * dt;

  if (!t.sorti && t.y + t.hauteur < t.fente) t.sorti = true;

  const sol = solPour(t.x + t.largeur / 2);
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
      setTimeout(() => retirer(t), DUREE_POSEE_MS);
    }
  }

  // sortie de l'écran
  if (t.x > innerWidth + 50 || t.x + t.largeur < -50) retirer(t);
}

function boucle(now) {
  const ecoule = Math.min(0.25, (now - avant) / 1000);
  avant = now;
  let actives = 0;

  for (const t of tartines) {
    if (t.pose || t.partie) continue;
    actives++;
    let reste = ecoule;
    while (reste > 0 && !t.pose && !t.partie) {
      const dt = Math.min(PAS, reste);
      avancer(t, dt);
      reste -= dt;
    }
    placer(t);
  }

  if (actives > 0) requestAnimationFrame(boucle);
  else enCours = false;
}

toaster.addEventListener('click', lancer);
