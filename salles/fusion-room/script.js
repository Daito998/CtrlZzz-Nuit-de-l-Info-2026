'use strict';

/* =========================================================
   Fusion Room — mini réacteur à fusion (énigme escape game)
   La solution est cachée dans la plaque (cartel) :
   « deux cousins lourds de l'hydrogène » → Deutérium + Tritium
   « dix fois le cœur du Soleil, ~150 M °C, ni moins… ni beaucoup plus »
   ========================================================= */

/* ⚠️ VALEUR PROVISOIRE — à remplacer par l'équipe escape game.
   Révélée quand la fusion réussit. */
/* Icônes Lucide (lucide.dev, licence ISC), insérées en SVG inline */
const ICONES = {
  'circle-dashed': '<path d="M10.1 2.182a10 10 0 0 1 3.8 0"/><path d="M13.9 21.818a10 10 0 0 1-3.8 0"/><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7"/><path d="M2.182 13.9a10 10 0 0 1 0-3.8"/><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69"/><path d="M21.818 10.1a10 10 0 0 1 0 3.8"/><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69"/><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7"/>',
  'triangle-alert': '<path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3"/><path d="M12 9v4"/><path d="M12 17h.01"/>',
  'check': '<path d="M20 6 9 17l-5-5"/>',
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
};
function icone(nom) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom]}</svg>`;
}

const INDICE_ESCAPE = 'fragment GE';  // escape game NÖOGENÈSE (js/escape.js)

const STORAGE_KEY = 'fusion-room:etat';

const RECETTE = { atomes: ['D', 'T'], tMin: 140, tMax: 170 };

const T_MAX = 300;            // M °C, fin de la jauge
const T_SURCHAUFFE = 220;     // au-delà : explosion
const VITESSE_CHAUFFE = 40;   // M °C par seconde (bouton maintenu)
const VITESSE_REFROIDISSEMENT = 9;

const ATOMES = [
  { id: 'H',  nom: 'Hydrogène', c: '#d6ecff', cd: '#5d86b0', orbite: 0, phase: 0.0 },
  { id: 'D',  nom: 'Deutérium', c: '#5fe1ff', cd: '#13809e', orbite: 1, phase: 0.3 },
  { id: 'T',  nom: 'Tritium',   c: '#7dffa8', cd: '#16984a', orbite: 2, phase: 0.55 },
  { id: 'He', nom: 'Hélium',    c: '#ffd54a', cd: '#a97c00', orbite: 0, phase: 0.5 },
  { id: 'Li', nom: 'Lithium',   c: '#ff8fb3', cd: '#a8335a', orbite: 1, phase: 0.8 },
  { id: 'U',  nom: 'Uranium',   c: '#c6ff3d', cd: '#5d8a00', orbite: 2, phase: 0.05 }
];

/* mêmes ellipses que le SVG .orbits (viewBox 200×200) */
const ORBITES = [
  { rx: 0.46, ry: 0.17, rot: -18, vitesse: 0.075 },
  { rx: 0.43, ry: 0.20, rot: 22,  vitesse: -0.06 },
  { rx: 0.48, ry: 0.11, rot: 2,   vitesse: 0.05 }
];

/* position du tokamak dans le plateau (doit suivre .tokamak { top } du CSS) */
const TOKAMAK_TOP = 0.20;
const CENTRE_Y = 0.58; // centre des orbites = centre du plasma

/* ---------- utilitaires ---------- */
const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function lireEtat() {
  try {
    const etat = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
    if (etat && etat.fused === true) return etat;
  } catch (e) { /* stockage indisponible */ }
  return { fused: false };
}
function ecrireEtat(etat) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(etat)); } catch (e) { /* ignoré */ }
}
function effacerEtat() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignoré */ }
}

/* ---------- éléments ---------- */
const room = $('room');
const stage = $('stage');
const atomsBox = $('atoms');
const fuelBox = $('fuel');
const slots = [...document.querySelectorAll('.slot')];
const btnHeat = $('heat');
const btnFuse = $('fuse');
const btnReset = $('reset');
const screen = $('screen');
const thermoFill = $('thermo-fill');
const tempValue = $('temp-value');

/* ---------- état ---------- */
let phase = 'idle';           // idle | exploding | fused
let temperature = 0;
let chauffe = false;
const chambre = [null, null]; // ids des atomes injectés
let taille = stage.clientWidth;
let statut = '';

new ResizeObserver(() => { taille = stage.clientWidth; }).observe(stage);

/* ---------- création des atomes ---------- */
const atomes = ATOMES.map((a) => {
  const el = document.createElement('button');
  el.type = 'button';
  el.className = 'atom';
  el.textContent = a.id;
  el.dataset.name = a.nom;
  el.setAttribute('aria-label', `Injecter : ${a.nom} (${a.id})`);
  el.style.setProperty('--c', a.c);
  el.style.setProperty('--c-dark', a.cd);
  el.addEventListener('click', () => injecter(a.id));
  atomsBox.appendChild(el);
  return { ...a, el, injecte: false, vol: false };
});
const parId = Object.fromEntries(atomes.map((a) => [a.id, a]));

/* ---------- messages du pupitre ---------- */
function message(html) {
  screen.innerHTML = html;
}

function majStatut() {
  if (phase !== 'idle') return;
  const nb = chambre.filter(Boolean).length;
  let s;
  if (temperature >= 190) s = 'critique';
  else if (nb === 0) s = 'vide';
  else if (nb === 1) s = 'un';
  else s = 'plein';
  if (s === statut) return;
  statut = s;
  const textes = {
    vide: 'Injectez du combustible.',
    un: 'Un noyau dans la chambre. Il en faut deux.',
    plein: 'Chambre pleine. Chauffez le plasma, puis fusionnez.',
    critique: '<span class="warn">' + icone('triangle-alert') + ' Température critique. Relâchez la chauffe.</span>'
  };
  message(textes[s]);
}

/* ---------- injection / retrait ---------- */
function injecter(id) {
  if (phase !== 'idle') return;
  const a = parId[id];
  if (a.injecte || a.vol) return;

  const libre = chambre.indexOf(null);
  if (libre === -1) {
    exploser('Trois noyaux dans la chambre : réaction incontrôlable !');
    return;
  }

  chambre[libre] = id;
  a.vol = true;
  a.el.classList.add('is-flying');
  a.el.style.transform = `translate(${taille * 0.5}px, ${taille * (TOKAMAK_TOP + 0.37)}px) scale(0.3)`;
  setTimeout(() => {
    a.vol = false;
    a.injecte = true;
    a.el.hidden = true;
    a.el.classList.remove('is-flying');
    majSlots();
  }, reduceMotion ? 50 : 500);
  majSlots(true);
}

function retirer(index) {
  if (phase !== 'idle') return;
  const id = chambre[index];
  if (!id) return;
  const a = parId[id];
  if (a.vol) return;
  chambre[index] = null;
  a.injecte = false;
  a.el.hidden = false;
  majSlots();
}

slots.forEach((s, i) => s.addEventListener('click', () => retirer(i)));

function majSlots(enVol = false) {
  slots.forEach((s, i) => {
    const id = chambre[i];
    if (id) {
      const a = parId[id];
      s.textContent = id;
      s.classList.add('is-full');
      s.style.setProperty('--c', a.c);
      s.style.setProperty('--c-dark', a.cd);
      s.setAttribute('aria-label', `Emplacement ${i + 1} : ${a.nom}. Cliquer pour le retirer`);
    } else {
      s.innerHTML = icone('circle-dashed');
      s.classList.remove('is-full');
      s.setAttribute('aria-label', `Emplacement ${i + 1} vide`);
    }
  });

  // points de combustible qui tournent dans le plasma
  if (!enVol) {
    fuelBox.replaceChildren(...chambre.filter(Boolean).map((id) => {
      const d = document.createElement('span');
      d.className = 'fuel-dot';
      d.style.setProperty('--c', parId[id].c);
      return d;
    }));
  }
  stage.dataset.fuel = String(chambre.filter(Boolean).length);
  statut = '';
  majStatut();
}

/* ---------- chauffe (bouton maintenu) ---------- */
function debutChauffe(e) {
  if (phase !== 'idle') return;
  if (e && e.pointerId !== undefined) {
    try { btnHeat.setPointerCapture(e.pointerId); } catch (err) { /* pointeur déjà relâché */ }
  }
  chauffe = true;
  btnHeat.classList.add('is-pressed');
}
function finChauffe() {
  chauffe = false;
  btnHeat.classList.remove('is-pressed');
}

btnHeat.addEventListener('pointerdown', debutChauffe);
btnHeat.addEventListener('pointerup', finChauffe);
btnHeat.addEventListener('pointercancel', finChauffe);
btnHeat.addEventListener('lostpointercapture', finChauffe);
btnHeat.addEventListener('contextmenu', (e) => e.preventDefault());
btnHeat.addEventListener('keydown', (e) => {
  if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); debutChauffe(); }
});
btnHeat.addEventListener('keyup', (e) => {
  if (e.key === ' ' || e.key === 'Enter') finChauffe();
});
btnHeat.addEventListener('blur', finChauffe);

function majTemperature() {
  const t = Math.round(temperature);
  tempValue.textContent = String(t);
  thermoFill.style.setProperty('--t', Math.min(1, temperature / T_MAX).toFixed(4));

  // couleur du plasma : violet froid → orange → blanc
  const k = Math.min(1, temperature / 160);
  const hue = 260 - 225 * k;
  const light = 60 + 25 * Math.max(0, (temperature - 150) / 150);
  stage.style.setProperty('--plasma', `hsl(${hue} 100% ${light}%)`);
  stage.style.setProperty('--plasma-core', `hsl(${hue} 100% ${Math.min(96, light + 18)}%)`);
  stage.style.setProperty('--glow', (0.15 + 0.85 * k).toFixed(3));
  stage.classList.toggle('is-hot', temperature >= 100);
  stage.classList.toggle('is-very-hot', temperature >= 190);
}

/* ---------- fusion ---------- */
btnFuse.addEventListener('click', () => {
  if (phase !== 'idle') return;
  const dedans = chambre.filter(Boolean);
  if (dedans.length < 2) {
    message('<span class="warn">Il faut deux noyaux dans la chambre.</span>');
    statut = '';
    return;
  }
  const bonnePaire = [...dedans].sort().join('+') === [...RECETTE.atomes].sort().join('+');
  if (!bonnePaire) {
    exploser('Mauvais combustible : ces noyaux ne fusionnent pas ici.');
  } else if (temperature < RECETTE.tMin) {
    exploser('Plasma trop froid : les noyaux se repoussent et l\'injection rebondit !');
  } else if (temperature > RECETTE.tMax) {
    exploser('Plasma trop chaud : le confinement magnétique lâche !');
  } else {
    reussir();
  }
});

function reussir(depuisSauvegarde = false) {
  phase = 'fused';
  finChauffe();
  room.classList.add('fused');
  if (!depuisSauvegarde && !reduceMotion) $('flash').classList.add('soft');
  btnHeat.disabled = true;
  btnFuse.disabled = true;
  atomes.forEach((a) => { a.el.disabled = true; });
  slots.forEach((s) => { s.disabled = true; });
  message(
    'FUSION RÉUSSIE ' + icone('check') + '<br>D + T ' + icone('arrow-right') + ' He + n, 17,6&nbsp;MeV' +
    '<span class="hint"></span>'
  );
  screen.querySelector('.hint').textContent = `Indice : ${INDICE_ESCAPE}`;
  if (window.Escape) Escape.trouver('fusion');
  btnReset.hidden = false;
  ecrireEtat({ fused: true });
}

btnReset.addEventListener('click', () => {
  effacerEtat();
  location.reload();
});

/* ---------- explosion du site ---------- */
async function exploser(raison) {
  if (phase !== 'idle') return;
  phase = 'exploding';
  finChauffe();
  btnHeat.disabled = true;
  btnFuse.disabled = true;

  room.classList.add('alarm');
  for (const [n, amp] of [[3, 2], [2, 5], [1, 9]]) {
    room.style.setProperty('--amp', String(amp));
    message(`<span class="danger">${raison}</span><br><span class="danger">EXPLOSION DANS ${n}…</span>`);
    await wait(700);
  }

  room.classList.remove('alarm');
  $('flash').classList.add('on');
  $('shockwave').classList.add('on');
  document.body.classList.add('boom');
  projeterDebris();
  if (!reduceMotion) creerBraises();

  await wait(reduceMotion ? 800 : 1700);
  const ecran = $('blast-screen');
  ecran.hidden = false;
  $('rebuild').focus();
}

function projeterDebris() {
  const cibles = [
    '.ceiling', '.cornice', '.wall-text', '.label', '.console',
    '.pedestal-top', '.pedestal-front', '.tokamak', '.orbits',
    '.baseboard', '.floor', '.atom', '.fuel'
  ].flatMap((sel) => [...document.querySelectorAll(sel)]);

  cibles.forEach((el) => el.classList.add('debris'));
  // forcer le style initial avant la transition
  void document.body.offsetWidth;

  cibles.forEach((el) => {
    if (reduceMotion) {
      el.style.opacity = '0';
      return;
    }
    const angle = Math.random() * Math.PI * 2;
    const dist = (0.7 + Math.random() * 0.9) * Math.max(innerWidth, innerHeight);
    const dx = Math.cos(angle) * dist;
    const dy = Math.sin(angle) * dist * 0.8 - innerHeight * 0.15;
    const rot = (Math.random() - 0.5) * 900;
    const sc = 0.5 + Math.random() * 0.8;
    el.style.transform = `translate(${dx}px, ${dy}px) rotate(${rot}deg) scale(${sc})`;
    el.style.opacity = '0';
  });
}

function creerBraises() {
  const box = $('embers');
  const couleurs = ['#ffb13d', '#ff6a3d', '#ffe2a8', '#ffffff', '#ff3b30'];
  const frag = document.createDocumentFragment();
  for (let i = 0; i < 10; i++) {
    const s = document.createElement('span');
    s.className = 'smoke';
    const a = Math.random() * Math.PI * 2;
    const d = 80 + Math.random() * 260;
    s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    s.style.setProperty('--dy', `${Math.sin(a) * d - 120}px`);
    s.style.setProperty('--s', `${100 + Math.random() * 160}px`);
    s.style.setProperty('--d', `${1.8 + Math.random() * 1.4}s`);
    frag.appendChild(s);
  }
  for (let i = 0; i < 70; i++) {
    const s = document.createElement('span');
    s.className = 'ember';
    const a = Math.random() * Math.PI * 2;
    const d = (0.25 + Math.random() * 0.75) * Math.max(innerWidth, innerHeight) * 0.7;
    s.style.setProperty('--dx', `${Math.cos(a) * d}px`);
    s.style.setProperty('--dy', `${Math.sin(a) * d}px`);
    s.style.setProperty('--s', `${3 + Math.random() * 7}px`);
    s.style.setProperty('--d', `${1 + Math.random() * 1.6}s`);
    s.style.setProperty('--col', couleurs[i % couleurs.length]);
    frag.appendChild(s);
  }
  box.appendChild(frag);
}

$('rebuild').addEventListener('click', () => location.reload());

/* ---------- boucle d'animation ---------- */
let dernier = performance.now();
let temps = 0;

function boucle(now) {
  const dt = Math.min(0.1, (now - dernier) / 1000);
  dernier = now;
  temps += dt * (reduceMotion ? 0.25 : 1);

  // température
  if (phase === 'idle') {
    if (chauffe) temperature = Math.min(T_MAX, temperature + VITESSE_CHAUFFE * dt);
    else temperature = Math.max(0, temperature - VITESSE_REFROIDISSEMENT * dt);
    majTemperature();
    majStatut();
    if (temperature > T_SURCHAUFFE) exploser('Surchauffe : 220 millions de degrés dépassés !');
  }

  // atomes en orbite
  if (phase !== 'exploding') {
    const S = taille;
    for (const a of atomes) {
      if (a.injecte || a.vol) continue;
      const o = ORBITES[a.orbite];
      const ang = (a.phase + temps * o.vitesse) * Math.PI * 2;
      const x0 = o.rx * Math.cos(ang);
      const y0 = o.ry * Math.sin(ang);
      const r = (o.rot * Math.PI) / 180;
      const x = (0.5 + x0 * Math.cos(r) - y0 * Math.sin(r)) * S;
      const y = (CENTRE_Y + x0 * Math.sin(r) + y0 * Math.cos(r)) * S;
      const devant = Math.sin(ang) > 0;
      const echelle = 0.82 + 0.18 * ((Math.sin(ang) + 1) / 2);
      a.el.style.transform = `translate(${x}px, ${y}px) scale(${echelle})`;
      a.el.style.zIndex = devant ? '5' : '1';
    }

    // combustible dans l'anneau de plasma
    const dots = fuelBox.children;
    const vit = 0.25 + temperature / 120;
    for (let i = 0; i < dots.length; i++) {
      const ang = (temps * vit + i * 0.5) * Math.PI * 2;
      const x = (0.12 + ((100 + 48 * Math.cos(ang)) / 200) * 0.76) * S;
      const y = (TOKAMAK_TOP + ((98 + 21 * Math.sin(ang)) / 200) * 0.76) * S;
      dots[i].style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  requestAnimationFrame(boucle);
}

/* ---------- démarrage ---------- */
majTemperature();
majSlots();

if (lireEtat().fused) {
  // la fusion a déjà été réussie : on remet le réacteur allumé et l'indice
  ['D', 'T'].forEach((id, i) => {
    chambre[i] = id;
    parId[id].injecte = true;
    parId[id].el.hidden = true;
  });
  majSlots();
  temperature = 155;
  majTemperature();
  reussir(true);
}

requestAnimationFrame(boucle);
