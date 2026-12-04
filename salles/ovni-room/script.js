'use strict';

/* =========================================================
   OVNI Room : appuyer sur le chat dans sa soucoupe active
   son rayon (chatSecoupeQuiKidnaplesGens.png) pendant que
   des pelotes de laine tombent, puis il redevient normal.
   ========================================================= */

const PELOTE_SRC = './peloteLaine.png';

const PELOTES_PAR_CLIC = 3;    // nombre de pelotes larguées à chaque appui
const DELAI_SALVE_MS = 95;     // décalage entre deux pelotes d'une même salve
const MAX_PELOTES = 21;        // au-delà, la plus ancienne disparaît
const DUREE_POSEE_MS = 4500;   // temps posée avant de disparaître
const REBOND = 0.45;           // énergie gardée à chaque rebond
const FROTTEMENT = 0.88;       // ralentissement horizontal au contact

const screen = document.getElementById('screen');
const saucerBtn = document.getElementById('saucer-btn');
const floor = document.querySelector('.floor');
const layer = document.getElementById('pelote-layer');
const annonce = document.getElementById('annonce');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

// Préchargement de la pelote pour éviter tout délai au premier clic
const preloadPelote = new Image();
preloadPelote.src = PELOTE_SRC;

const pelotes = [];
let pendingSpawns = 0;
let reducedMotionTimer = 0;

function actualiserEtatSoucoupe() {
  const enChute = pendingSpawns > 0 || pelotes.some(p => !p.pose && !p.partie);
  screen.classList.toggle('is-kidnapping', enChute);
}

function retirer(p) {
  if (p.partie) return;
  p.partie = true;
  p.el.classList.add('is-leaving');
  setTimeout(() => p.el.remove(), 650);
  const i = pelotes.indexOf(p);
  if (i !== -1) pelotes.splice(i, 1);
  actualiserEtatSoucoupe();
}

function faireTomberUne(offsetIndex) {
  const el = new Image();
  el.className = 'pelote';
  el.src = PELOTE_SRC;
  el.alt = '';
  el.draggable = false;

  const r = screen.getBoundingClientRect();
  const parquet = floor.getBoundingClientRect();
  const taille = Math.max(46, Math.min(92, r.width * 0.14));
  const sortieY = r.top + r.height * 0.35; // juste sous la soucoupe, dans le rayon

  el.style.width = `${taille}px`;
  layer.appendChild(el);

  const spread = (offsetIndex - (PELOTES_PAR_CLIC - 1) / 2) * r.width * 0.07 + (Math.random() - 0.5) * r.width * 0.07;
  const startX = r.left + r.width * 0.5 - taille / 2 + spread;

  const p = {
    el,
    x: startX,
    y: sortieY - taille * 0.25,
    vx: spread * 1.3 + (Math.random() - 0.5) * r.width * 0.22,
    vy: r.height * (0.35 + Math.random() * 0.2),
    g: r.height * 3.8,
    rot: (Math.random() - 0.5) * 30,
    vrot: (Math.random() - 0.5) * 240,
    taille,
    sortieY,
    solY: parquet.top + parquet.height * (0.28 + Math.random() * 0.25),
    sorti: false,
    pose: false,
    partie: false
  };

  if (reduceMotion) {
    p.y = p.solY - taille;
    p.vx = 0;
    p.vy = 0;
    p.vrot = 0;
    p.sorti = true;
    p.pose = true;
    placer(p);
    setTimeout(() => retirer(p), DUREE_POSEE_MS);
  }

  pelotes.push(p);
  while (pelotes.length > MAX_PELOTES) retirer(pelotes[0]);
  if (!reduceMotion) demarrerBoucle();
  actualiserEtatSoucoupe();
}

function lancerSalve() {
  pendingSpawns += PELOTES_PAR_CLIC;
  actualiserEtatSoucoupe();
  annonce.textContent = 'Le Chat-Soucoupe active son rayon et largue des pelotes de laine.';

  if (reduceMotion) {
    screen.classList.add('is-kidnapping');
    clearTimeout(reducedMotionTimer);
    reducedMotionTimer = setTimeout(() => {
      pendingSpawns = Math.max(0, pendingSpawns - PELOTES_PAR_CLIC);
      actualiserEtatSoucoupe();
    }, 650);
    for (let i = 0; i < PELOTES_PAR_CLIC; i++) {
      faireTomberUne(i);
    }
    return;
  }

  for (let i = 0; i < PELOTES_PAR_CLIC; i++) {
    setTimeout(() => {
      pendingSpawns = Math.max(0, pendingSpawns - 1);
      faireTomberUne(i);
    }, i * DELAI_SALVE_MS);
  }
}

function placer(p) {
  let clip = 'none';
  if (!p.sorti) {
    const cache = p.sortieY - p.y;
    if (cache > 0) clip = `inset(${Math.min(p.taille, cache)}px 0 0 0)`;
  }
  p.el.style.clipPath = clip;
  p.el.style.transform = `translate(${p.x}px, ${p.y}px) rotate(${p.rot}deg)`;
}

let enCours = false;
let avant = 0;

function demarrerBoucle() {
  if (enCours) return;
  enCours = true;
  avant = performance.now();
  requestAnimationFrame(boucle);
}

const PAS = 1 / 120;

function avancer(p, dt) {
  p.vy += p.g * dt;
  p.x += p.vx * dt;
  p.y += p.vy * dt;
  p.rot += p.vrot * dt;

  if (!p.sorti && p.y >= p.sortieY) p.sorti = true;

  if (p.vy > 0 && p.y + p.taille > p.solY) {
    p.y = p.solY - p.taille;
    p.vy = -p.vy * REBOND;
    p.vx *= FROTTEMENT;
    p.vrot *= 0.45;
    if (Math.abs(p.vy) < p.g * 0.045) {
      p.vy = 0;
      p.vx = 0;
      p.pose = true;
      p.rot = ((p.rot % 360) + 540) % 360 - 180;
      p.el.classList.add('is-settling');
      setTimeout(() => retirer(p), DUREE_POSEE_MS);
    }
  }

  if (p.x > innerWidth + 60 || p.x + p.taille < -60) retirer(p);
}

function boucle(now) {
  const ecoule = Math.min(0.25, (now - avant) / 1000);
  avant = now;
  let active = false;

  for (let i = pelotes.length - 1; i >= 0; i--) {
    const p = pelotes[i];
    if (p.pose) continue;
    let reste = ecoule;
    while (reste > 0 && !p.pose && !p.partie) {
      const dt = Math.min(PAS, reste);
      avancer(p, dt);
      reste -= dt;
    }
    placer(p);
    if (!p.pose && !p.partie) active = true;
  }

  actualiserEtatSoucoupe();

  if (active) requestAnimationFrame(boucle);
  else enCours = false;
}

saucerBtn.addEventListener('click', lancerSalve);
