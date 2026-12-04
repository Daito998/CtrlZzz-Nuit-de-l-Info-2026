'use strict';

/* =========================================================
   Blob Room — le blob suit le sucre.
   Le blob est un nuage de particules rendu en « métaballes »
   (champ additif + seuil) : une seule masse visqueuse.
   Quand on dépose du sucre, des particules forment un
   pseudopode qui s'étire jusqu'au tas, le mange, puis se
   rétracte ; le blob grossit et migre vers son repas.
   Monde : boîte de rayon 1 centrée en (0, 0).
   ========================================================= */

/* Icônes Lucide (lucide.dev, licence ISC), insérées en SVG inline */
const ICONES = {
  'arrow-right': '<path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>'
};
function icone(nom) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom]}</svg>`;
}

const canvas = document.getElementById('blob-canvas');
const ctx = canvas.getContext('2d');
const dish = document.getElementById('dish');
const bag = document.getElementById('sugar-bag');
const hint = document.getElementById('dish-hint');
const countEl = document.getElementById('count');
const unitEl = document.getElementById('count-unit');
const plate = countEl.parentElement;
const annonce = document.getElementById('annonce');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const BORD = 0.9;               // rayon intérieur utile de la boîte
const DEPOT_MAX = 0.8;          // on ne dépose pas trop près du bord
const N_DEPART = 130;           // particules au départ
const N_MAX = 230;              // le blob ne grossit pas au-delà
const MIN_CORPS = 34;           // particules gardées dans le corps
const PAR_PSEUDOPODE = 24;      // dont 4 en bout, sur le sucre
const PAR_EXPLORATION = 10;
const MAX_TAS = 4;              // tas de sucre en attente en même temps
const MORCEAUX_PAR_TAS = 5;
const VITESSE = reduceMotion ? 0.09 : 0.2;   // avancée d'un pseudopode (unités/s)
const DUREE_BOUCHEE = reduceMotion ? 0.9 : 0.55;
const PAS = 1 / 60;             // pas fixe de la physique
const GRAVITE_PX = 2200;        // chute du sucre posé hors de la boîte (px/s²)
const SOL_MARGE = 28;           // le sucre s'arrête à cette distance du bas de l'écran (px)

const RAYON_GOUTTE = 0.13;      // rayon d'influence d'une particule (rendu)
const SEP = 0.05;               // distance de séparation entre particules
const SEUIL = 40;               // seuil du champ (0-255) : bord du blob

/* ---------- État ---------- */
const noyau = { x: -0.22, y: 0.18, cx: -0.22, cy: 0.18 };
const particules = [];
const pseudopodes = [];
const tas = [];
let mange = 0;
let tenu = false;
let temps = 0;
let derniereActivite = 0;
let prochaineExploration = 2;
const viseur = { x: 0.3, y: -0.2, visible: false };

function alea(a, b) { return a + Math.random() * (b - a); }

/* ---------- Boîte ↔ page (le monde est en unités de boîte, rayon 1) ---------- */
function geoBoite() {
  const r = dish.getBoundingClientRect();
  return { cx: r.left + r.width / 2, cy: r.top + r.height / 2, R: Math.max(1, r.width / 2) };
}
function rayonBoite() { return geoBoite().R; }
function versPage(x, y, g = geoBoite()) { return { x: g.cx + x * g.R, y: g.cy + y * g.R }; }
function depuisPage(px, py, g = geoBoite()) { return { x: (px - g.cx) / g.R, y: (py - g.cy) / g.R }; }

for (let i = 0; i < N_DEPART; i++) {
  const a = Math.random() * Math.PI * 2;
  const r = Math.sqrt(Math.random()) * 0.28;
  particules.push({ x: noyau.x + Math.cos(a) * r, y: noyau.y + Math.sin(a) * r, vx: 0, vy: 0, p: null, s: 0 });
}

/* ---------- Pseudopodes ---------- */
function libres() { return particules.filter((q) => q.p === null); }

function creerPseudopode(tx, ty, cible, nombre) {
  // hors de la boîte : un long filament, plus garni et plus rapide
  const dehors = Math.hypot(tx, ty) > 1;
  const long = Math.hypot(tx - noyau.x, ty - noyau.y);
  if (dehors) nombre = Math.max(nombre, Math.ceil(long / 0.09) + 4);
  const dispo = libres();
  const n = Math.min(nombre, dispo.length - MIN_CORPS);
  if (n < 6) return null;

  // les particules les plus proches de la cible partent en premier
  dispo.sort((a, b) => Math.hypot(a.x - tx, a.y - ty) - Math.hypot(b.x - tx, b.y - ty));
  const choisies = dispo.slice(0, n);
  const ps = {
    tx, ty,
    tas: cible,
    exploration: !cible,
    prog: 0,
    etat: 'avance',
    attente: 0,
    courbe: dehors ? alea(-0.06, 0.06) : alea(-0.12, 0.12),
    dehors,
    vitesse: dehors ? Math.max(VITESSE, long / (reduceMotion ? 9 : 5)) : VITESSE,
    parts: choisies
  };
  // bout du pseudopode : les 4 plus proches ; le reste s'étale le long du filament
  const bout = cible ? 4 : 2;
  const corps = choisies.slice(bout).reverse();
  corps.forEach((q, i) => { q.p = ps; q.s = (i + 1) / (corps.length + 1); });
  choisies.slice(0, bout).forEach((q) => { q.p = ps; q.s = 1; });
  pseudopodes.push(ps);
  if (cible) cible.pseudo = ps;
  return ps;
}

function relacher(ps) {
  for (const q of ps.parts) { q.p = null; q.s = 0; }
  const i = pseudopodes.indexOf(ps);
  if (i !== -1) pseudopodes.splice(i, 1);
}

/* point du filament à la fraction f (0 = noyau, 1 = cible), légèrement courbé */
function pointFilament(ps, f, sortie) {
  const dx = ps.tx - noyau.x;
  const dy = ps.ty - noyau.y;
  const bend = ps.courbe * Math.sin(Math.PI * f);
  sortie.x = noyau.x + dx * f - dy * bend;
  sortie.y = noyau.y + dy * f + dx * bend;
  return sortie;
}

/* ---------- Sucre ---------- */
function deposer(x, y) {
  const d = Math.hypot(x, y);
  const dehors = d > 1;
  if (!dehors && d > DEPOT_MAX) { x *= DEPOT_MAX / d; y *= DEPOT_MAX / d; }

  const enAttente = tas.filter((t) => t.restant > 0).length;
  if (enAttente >= MAX_TAS) {
    dire('Le blob a déjà fort à faire…', true);
    return;
  }

  const t = { x, y, morceaux: [], restant: MORCEAUX_PAR_TAS, pseudo: null, chrono: 0, dehors, chute: false, vy: 0, ySol: y };
  if (dehors) {
    // hors de la boîte, le sucre tombe jusqu'au sol de la salle
    t.ySol = Math.max(y, depuisPage(0, innerHeight - SOL_MARGE).y);
    if (reduceMotion) t.y = t.ySol;
    else t.chute = t.y < t.ySol;
  }
  for (let i = 0; i < MORCEAUX_PAR_TAS; i++) {
    const a = alea(0, Math.PI * 2);
    const r = i === 0 ? 0 : alea(0.035, 0.06);
    t.morceaux.push({ dx: Math.cos(a) * r, dy: Math.sin(a) * r, rot: alea(-0.6, 0.6), taille: alea(0.05, 0.06), t0: temps + i * 0.07, mange: -1 });
  }
  tas.push(t);
  derniereActivite = temps;

  // les explorations en cours sont abandonnées : le sucre d'abord
  for (const ps of pseudopodes) if (ps.exploration && ps.etat !== 'retrait') ps.etat = 'retrait';

  if (t.chute || !creerPseudopode(t.x, t.y, t, PAR_PSEUDOPODE)) t.enAttente = true;

  annonce.textContent = dehors ? 'Sucre déposé hors de la boîte. Le blob va le chercher.' : 'Sucre déposé.';
  cacherIndice();
}

function mettreAJourCompteur() {
  countEl.textContent = String(mange);
  unitEl.textContent = mange > 1 ? 'morceaux' : 'morceau';
  plate.classList.remove('is-bump');
  void plate.offsetWidth;
  plate.classList.add('is-bump');
}

/* ---------- Escape game : plus de 50 sucres mangés, fragment NÈ ---------- */
const SEUIL_FRAGMENT = 50;
const fragmentEl = document.getElementById('blob-fragment');

function revelerFragment() {
  if (!fragmentEl.hidden) return;
  fragmentEl.hidden = false;
  annonce.textContent = `Le blob a dévoré plus de ${SEUIL_FRAGMENT} morceaux. Un fragment apparaît\u00A0: NÈ.`;
  if (window.Escape) Escape.trouver('blob');
}

function bouchee(ps) {
  const t = ps.tas;
  const m = [...t.morceaux].reverse().find((k) => k.mange < 0);
  if (m) m.mange = temps;
  t.restant--;
  mange++;
  mettreAJourCompteur();
  if (mange > SEUIL_FRAGMENT) revelerFragment();

  // le blob grossit : une particule naît au bout du pseudopode
  if (particules.length < N_MAX) {
    const q = { x: t.x + alea(-0.02, 0.02), y: t.y + alea(-0.02, 0.02), vx: 0, vy: 0, p: ps, s: 1 };
    particules.push(q);
    ps.parts.push(q);
  }

  if (t.restant <= 0) {
    // repas fini : le noyau migre vers lui, le pseudopode se rétracte
    const k = 0.45;
    let cx = noyau.x + (t.x - noyau.x) * k;
    let cy = noyau.y + (t.y - noyau.y) * k;
    const d = Math.hypot(cx, cy);
    if (d > 0.5) { cx *= 0.5 / d; cy *= 0.5 / d; }
    noyau.cx = cx;
    noyau.cy = cy;
    ps.etat = 'retrait';
    t.pseudo = null;
    setTimeout(() => { const i = tas.indexOf(t); if (i !== -1) tas.splice(i, 1); }, 600);
    annonce.textContent = `Le blob a mangé. Sucre dévoré : ${mange} ${mange > 1 ? 'morceaux' : 'morceau'}.`;
  }
}

/* ---------- Physique ---------- */
const tmp = { x: 0, y: 0 };

function avancer(dt) {
  temps += dt;

  // migration lente du noyau
  const vN = reduceMotion ? 0.02 : 0.045;
  const ndx = noyau.cx - noyau.x;
  const ndy = noyau.cy - noyau.y;
  const nd = Math.hypot(ndx, ndy);
  if (nd > 0.002) {
    const pas = Math.min(nd, vN * dt);
    noyau.x += ndx / nd * pas;
    noyau.y += ndy / nd * pas;
  }

  // pseudopodes
  for (let i = pseudopodes.length - 1; i >= 0; i--) {
    const ps = pseudopodes[i];
    const long = Math.max(0.08, Math.hypot(ps.tx - noyau.x, ps.ty - noyau.y));
    if (ps.etat === 'avance') {
      ps.prog += ps.vitesse * dt / long;
      if (ps.prog >= 1) {
        ps.prog = 1;
        if (ps.exploration) { ps.etat = 'pause'; ps.attente = alea(0.6, 1.4); }
        else { ps.etat = 'mange'; ps.attente = 0.5; }
      }
    } else if (ps.etat === 'mange') {
      ps.attente -= dt;
      if (ps.attente <= 0) {
        ps.attente = DUREE_BOUCHEE;
        bouchee(ps);
      }
    } else if (ps.etat === 'pause') {
      ps.attente -= dt;
      if (ps.attente <= 0) ps.etat = 'retrait';
    } else if (ps.etat === 'retrait') {
      ps.prog -= ps.vitesse * 1.4 * dt / long;
      if (ps.prog <= 0) relacher(ps);
    }
  }

  // sucre qui tombe hors de la boîte (gravité en unités de boîte)
  for (const t of tas) {
    if (!t.chute) continue;
    t.vy += GRAVITE_PX / rayonBoite() * dt;
    t.y += t.vy * dt;
    if (t.y >= t.ySol) { t.y = t.ySol; t.chute = false; }
  }

  // tas qui attendaient des particules libres
  for (const t of tas) {
    if (t.enAttente && t.restant > 0 && !t.pseudo && !t.chute) {
      if (creerPseudopode(t.x, t.y, t, PAR_PSEUDOPODE)) t.enAttente = false;
    }
  }

  // petites explorations quand il ne se passe rien
  if (!tas.some((t) => t.restant > 0) && !pseudopodes.length && temps > prochaineExploration && temps - derniereActivite > 2) {
    const a = alea(0, Math.PI * 2);
    const r = alea(0.32, 0.5);
    let tx = noyau.x + Math.cos(a) * r;
    let ty = noyau.y + Math.sin(a) * r;
    const d = Math.hypot(tx, ty);
    if (d > 0.78) { tx *= 0.78 / d; ty *= 0.78 / d; }
    creerPseudopode(tx, ty, null, PAR_EXPLORATION);
    prochaineExploration = temps + alea(3.5, 6.5);
  }

  // rayon du corps selon le nombre de particules libres
  let nLibres = 0;
  for (const q of particules) if (q.p === null) nLibres++;
  const souffle = reduceMotion ? 1 : 1 + 0.05 * Math.sin(temps * 1.3);
  const rCorps = Math.sqrt(nLibres * 0.0022 / Math.PI) * souffle;

  const n = particules.length;
  const ax = new Float32Array(n);
  const ay = new Float32Array(n);

  for (let i = 0; i < n; i++) {
    const q = particules[i];
    if (q.p === null) {
      // cohésion vers le noyau, avec un contour irrégulier qui évolue
      const dx = noyau.x - q.x;
      const dy = noyau.y - q.y;
      const d = Math.hypot(dx, dy) || 1e-6;
      const th = Math.atan2(-dy, -dx);
      const rLocal = rCorps * (1 + 0.14 * Math.sin(3 * th + temps * 0.35) + 0.08 * Math.sin(5 * th - temps * 0.27));
      if (d > rLocal) {
        const f = (d - rLocal) * 16;
        ax[i] += dx / d * f;
        ay[i] += dy / d * f;
      }
      ax[i] += dx / d * 0.25;
      ay[i] += dy / d * 0.25;
      if (!reduceMotion) {
        ax[i] += (Math.random() - 0.5) * 0.6;
        ay[i] += (Math.random() - 0.5) * 0.6;
      }
    } else {
      const ps = q.p;
      pointFilament(ps, q.s * ps.prog, tmp);
      // ondulation du filament (flux du cytoplasme)
      const onde = reduceMotion ? 0 : Math.sin(temps * 2.2 + q.s * 9) * 0.012;
      const ddx = ps.tx - noyau.x;
      const ddy = ps.ty - noyau.y;
      const L = Math.hypot(ddx, ddy) || 1;
      const k = 26;
      ax[i] += (tmp.x - ddy / L * onde - q.x) * k;
      ay[i] += (tmp.y + ddx / L * onde - q.y) * k;
    }
  }

  // séparation (garde la masse épaisse et régulière)
  for (let i = 0; i < n; i++) {
    const a = particules[i];
    for (let j = i + 1; j < n; j++) {
      const b = particules[j];
      const dx = a.x - b.x;
      if (dx > SEP || dx < -SEP) continue;
      const dy = a.y - b.y;
      if (dy > SEP || dy < -SEP) continue;
      const d2 = dx * dx + dy * dy;
      if (d2 >= SEP * SEP || d2 === 0) continue;
      const d = Math.sqrt(d2);
      const f = (SEP - d) / SEP * 7;
      const fx = dx / d * f;
      const fy = dy / d * f;
      ax[i] += fx; ay[i] += fy;
      ax[j] -= fx; ay[j] -= fy;
    }
  }

  const amorti = Math.exp(-7 * dt);
  for (let i = 0; i < n; i++) {
    const q = particules[i];
    // paroi de la boîte (un pseudopode parti dehors la traverse)
    const d = Math.hypot(q.x, q.y);
    if (d > BORD && !(q.p && q.p.dehors)) {
      ax[i] -= q.x / d * (d - BORD) * 90;
      ay[i] -= q.y / d * (d - BORD) * 90;
    }
    q.vx = (q.vx + ax[i] * dt) * amorti;
    q.vy = (q.vy + ay[i] * dt) * amorti;
    q.x += q.vx * dt;
    q.y += q.vy * dt;
  }
}

/* ---------- Rendu ---------- */
let W = 0;           // taille du canvas en pixels réels
let F = 0;           // taille du champ (basse résolution)
const sortie = document.createElement('canvas');
const sortieCtx = sortie.getContext('2d');
let image = null;

// champ en flottants (pas de quantification 8 bits → bords lisses)
let valeurs = null;
let noyauK = null;   // noyau de convolution précalculé
let rK = 0;

function preparerNoyau() {
  rK = Math.max(3, Math.round(RAYON_GOUTTE * F / 2));
  const cote = 2 * rK + 1;
  noyauK = new Float32Array(cote * cote);
  for (let y = -rK; y <= rK; y++) {
    for (let x = -rK; x <= rK; x++) {
      const d2 = (x * x + y * y) / (rK * rK);
      noyauK[(y + rK) * cote + (x + rK)] = d2 >= 1 ? 0 : 76 * (1 - d2) * (1 - d2);
    }
  }
}

// tables de couleur : bord ocre, cœur jaune vif
const LUT_A = new Uint8ClampedArray(256);
const LUT_R = new Float32Array(256);
const LUT_G = new Float32Array(256);
const LUT_B = new Float32Array(256);
for (let v = 0; v < 256; v++) {
  const a = Math.min(1, Math.max(0, (v - (SEUIL - 9)) / 18));
  LUT_A[v] = Math.round(a * a * (3 - 2 * a) * 236);
  const t = Math.min(1, Math.max(0, (v - SEUIL) / 110));
  LUT_R[v] = 214 + (255 - 214) * t;
  LUT_G[v] = 142 + (216 - 142) * t;
  LUT_B[v] = 0 + 40 * t;
}

function redimensionner() {
  const css = dish.getBoundingClientRect().width;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  W = Math.max(50, Math.round(css * dpr));
  canvas.width = canvas.height = W;
  F = Math.max(90, Math.min(300, Math.round(css * 0.7)));
  valeurs = new Float32Array(F * F);
  preparerNoyau();
  sortie.width = sortie.height = F;
  image = sortieCtx.createImageData(F, F);
}

function versPx(v, taille) { return (v + 1) / 2 * taille; }

function dessinerSucre(c2d, projX, projY, u, garder) {
  const ctx = c2d;
  for (const t of tas) {
    if (!garder(t)) continue;
    for (const m of t.morceaux) {
      const age = temps - m.t0;
      if (age < 0) continue;
      let echelle = 1;
      let alpha = 1;
      let chute = 0;
      if (age < 0.35 && !reduceMotion) {
        const e = age / 0.35;
        chute = (1 - e) * (1 - e) * 0.14;
        echelle = 1 + (1 - e) * 0.4;
        alpha = Math.min(1, e * 2);
      }
      if (m.mange >= 0) {
        const e = Math.min(1, (temps - m.mange) / 0.4);
        echelle *= 1 - e;
        alpha *= 1 - e;
        if (e >= 1) continue;
      }
      const x = projX(t.x + m.dx);
      const y = projY(t.y + m.dy);
      const c = m.taille * u * echelle;

      ctx.save();
      ctx.globalAlpha = alpha * 0.45;
      ctx.fillStyle = '#7a5a20';
      ctx.beginPath();
      ctx.ellipse(x + c * 0.15, y + c * 0.55, c * 0.7, c * 0.3, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y - chute * u);
      ctx.rotate(m.rot);
      const g = ctx.createLinearGradient(-c / 2, -c / 2, c / 2, c / 2);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(1, '#dedcd4');
      ctx.fillStyle = g;
      ctx.strokeStyle = 'rgba(110,100,85,0.85)';
      ctx.lineWidth = Math.max(1, c * 0.06);
      rondRect(ctx, -c / 2, -c / 2, c, c, c * 0.18);
      ctx.fill();
      ctx.stroke();
      // cristaux
      ctx.fillStyle = 'rgba(255,255,255,0.95)';
      ctx.fillRect(-c * 0.28, -c * 0.3, c * 0.12, c * 0.12);
      ctx.fillRect(c * 0.08, c * 0.05, c * 0.1, c * 0.1);
      ctx.fillStyle = 'rgba(190,185,170,0.6)';
      ctx.fillRect(c * 0.18, -c * 0.25, c * 0.08, c * 0.08);
      ctx.restore();
    }
  }
}

function rondRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function dessinerBlob() {
  // 1. champ additif basse résolution
  valeurs.fill(0);
  const cote = 2 * rK + 1;
  for (const q of particules) {
    const cx = Math.round(versPx(q.x, F));
    const cy = Math.round(versPx(q.y, F));
    const y0 = Math.max(0, cy - rK), y1 = Math.min(F - 1, cy + rK);
    const x0 = Math.max(0, cx - rK), x1 = Math.min(F - 1, cx + rK);
    for (let y = y0; y <= y1; y++) {
      const ligneK = (y - cy + rK) * cote - cx + rK;
      const ligneV = y * F;
      for (let x = x0; x <= x1; x++) valeurs[ligneV + x] += noyauK[ligneK + x];
    }
  }

  // 2. seuil + couleur + relief
  colorier(valeurs, image.data, F, F);
  sortieCtx.putImageData(image, 0, 0);

  // 3. agrandi en douceur sur le vrai canvas
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(sortie, 0, 0, W, W);
}

/* seuil + couleur + relief (lumière venant d'en haut à gauche), grille L × H */
function colorier(src, out, L, H) {
  for (let y = 2; y < H - 2; y++) {
    for (let x = 2; x < L - 2; x++) {
      const j = y * L + x;
      const i = j * 4;
      const brut = src[j];
      if (brut < SEUIL - 9) { out[i + 3] = 0; continue; }
      const v = brut > 255 ? 255 : brut | 0;
      // relief (lumière en haut à gauche), seulement à l'intérieur : le bord reste net
      const dedans = brut >= SEUIL + 34 ? 1 : brut <= SEUIL ? 0 : (brut - SEUIL) / 34;
      const pente = Math.min(255, src[j + 2 * L + 2]) - Math.min(255, src[j - 2 * L - 2]) + Math.min(255, src[j + 2 * L]) - Math.min(255, src[j - 2 * L]);
      let relief = pente * 0.25 * dedans;
      if (relief < 0) relief *= 0.4;
      const brillance = relief > 14 ? (relief - 14) * 1.5 : 0;
      out[i] = LUT_R[v] + relief + brillance;
      out[i + 1] = LUT_G[v] + relief * 0.9 + brillance;
      out[i + 2] = LUT_B[v] + relief * 0.3 + brillance * 1.4;
      // alpha lissé sur la valeur flottante
      const a = Math.min(1, Math.max(0, (brut - (SEUIL - 9)) / 18));
      out[i + 3] = a * a * (3 - 2 * a) * 236;
    }
  }
}

function dessinerVeines() {
  const u = W / 2;
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = 'rgba(178, 108, 0, 0.5)';
  const pt = { x: 0, y: 0 };

  // veines du corps
  const nb = 6;
  for (let k = 0; k < nb; k++) {
    const a = k / nb * Math.PI * 2 + Math.sin(temps * 0.2 + k) * 0.3;
    const r = 0.13 + 0.05 * Math.sin(temps * 0.5 + k * 2);
    ctx.lineWidth = u * 0.008;
    ctx.beginPath();
    ctx.moveTo(versPx(noyau.x, W), versPx(noyau.y, W));
    ctx.quadraticCurveTo(
      versPx(noyau.x + Math.cos(a + 0.4) * r * 0.6, W), versPx(noyau.y + Math.sin(a + 0.4) * r * 0.6, W),
      versPx(noyau.x + Math.cos(a) * r, W), versPx(noyau.y + Math.sin(a) * r, W)
    );
    ctx.stroke();
  }

  // veines des pseudopodes : la largeur pulse le long du filament
  for (const ps of pseudopodes) {
    if (ps.prog <= 0.02) continue;
    const pas = 14;
    let px = versPx(noyau.x, W);
    let py = versPx(noyau.y, W);
    for (let k = 1; k <= pas; k++) {
      const f = ps.prog * k / pas;
      pointFilament(ps, f, pt);
      const x = versPx(pt.x, W);
      const y = versPx(pt.y, W);
      const pulse = reduceMotion ? 0.5 : 0.5 + 0.5 * Math.sin(temps * 4 - f * 14);
      ctx.lineWidth = u * (0.006 + 0.007 * pulse) * (ps.exploration ? 0.7 : 1);
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.lineTo(x, y);
      ctx.stroke();
      px = x;
      py = y;
    }
  }
  ctx.restore();
}

function dessinerViseur(c2d = ctx, x = versPx(viseur.x, W), y = versPx(viseur.y, W), r = W * 0.035) {
  const ctx = c2d;
  ctx.save();
  ctx.lineWidth = Math.max(2, W * 0.006);
  ctx.strokeStyle = 'rgba(60, 36, 78, 0.9)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.moveTo(x - r * 1.6, y); ctx.lineTo(x - r * 0.5, y);
  ctx.moveTo(x + r * 0.5, y); ctx.lineTo(x + r * 1.6, y);
  ctx.moveTo(x, y - r * 1.6); ctx.lineTo(x, y - r * 0.5);
  ctx.moveTo(x, y + r * 0.5); ctx.lineTo(x, y + r * 1.6);
  ctx.stroke();
  ctx.restore();
}

function dessiner() {
  ctx.clearRect(0, 0, W, W);
  dessinerSucre(ctx, (v) => versPx(v, W), (v) => versPx(v, W), W / 2, (t) => !t.dehors);
  dessinerBlob();
  dessinerVeines();
  if (tenu && viseur.visible && Math.hypot(viseur.x, viseur.y) <= 1) dessinerViseur();
  dessinerDehors();
}

/* ---------- Rendu hors de la boîte : calque sur toute la page ---------- */
const dehorsCanvas = document.createElement('canvas');
dehorsCanvas.id = 'blob-dehors';
dehorsCanvas.setAttribute('aria-hidden', 'true');
document.body.appendChild(dehorsCanvas);
const octx = dehorsCanvas.getContext('2d');
let oDpr = 1;
let oSale = false;              // le calque contient quelque chose à effacer

function redimensionnerDehors() {
  oDpr = Math.min(window.devicePixelRatio || 1, 2);
  dehorsCanvas.width = Math.round(innerWidth * oDpr);
  dehorsCanvas.height = Math.round(innerHeight * oDpr);
  oSale = true;
}
window.addEventListener('resize', redimensionnerDehors);
redimensionnerDehors();

const O_MAX_CELLULES = 150000;  // plafond du champ hors boîte (fluidité)
const oSortie = document.createElement('canvas');
const oSortieCtx = oSortie.getContext('2d');
let oValeurs = new Float32Array(O_MAX_CELLULES * 1.2);
let oImage = null;
let oNoyau = null;
let oRK = 0;

function preparerNoyauDehors(r) {
  oRK = r;
  const cote = 2 * r + 1;
  oNoyau = new Float32Array(cote * cote);
  for (let y = -r; y <= r; y++) {
    for (let x = -r; x <= r; x++) {
      const d2 = (x * x + y * y) / (r * r);
      oNoyau[(y + r) * cote + (x + r)] = d2 >= 1 ? 0 : 76 * (1 - d2) * (1 - d2);
    }
  }
}

function dessinerDehors() {
  const g = geoBoite();
  const sucreDehors = tas.some((t) => t.dehors && t.restant > 0);
  const viseurDehors = tenu && viseur.visible && Math.hypot(viseur.x, viseur.y) > 1;

  // particules proches du bord ou sorties : elles seules comptent ici
  const proches = [];
  let sorti = false;
  for (const q of particules) {
    const d = Math.hypot(q.x, q.y);
    if (d > 1 - 2 * RAYON_GOUTTE) {
      proches.push(q);
      if (d > 0.98) sorti = true;
    }
  }

  if (!sorti && !sucreDehors && !viseurDehors) {
    if (oSale) { octx.setTransform(1, 0, 0, 1, 0, 0); octx.clearRect(0, 0, dehorsCanvas.width, dehorsCanvas.height); oSale = false; }
    return;
  }
  oSale = true;
  octx.setTransform(oDpr, 0, 0, oDpr, 0, 0);
  octx.clearRect(0, 0, innerWidth, innerHeight);

  // tout ce qui est dehors est découpé autour du disque de la boîte
  octx.save();
  octx.beginPath();
  octx.rect(0, 0, innerWidth, innerHeight);
  octx.arc(g.cx, g.cy, g.R * 0.985, 0, Math.PI * 2);
  octx.clip('evenodd');

  if (sucreDehors) {
    dessinerSucre(octx, (v) => g.cx + v * g.R, (v) => g.cy + v * g.R, g.R, (t) => t.dehors);
  }

  if (sorti) {
    // trait de fond sous les longs filaments : le pseudopode reste d'un seul tenant
    octx.lineCap = 'round';
    octx.lineJoin = 'round';
    octx.strokeStyle = 'rgba(226, 168, 24, 0.92)';
    octx.lineWidth = g.R * 0.07;
    const pt = { x: 0, y: 0 };
    for (const ps of pseudopodes) {
      if (!ps.dehors || ps.prog <= 0.02) continue;
      octx.beginPath();
      for (let k = 0; k <= 24; k++) {
        pointFilament(ps, ps.prog * k / 24, pt);
        const x = g.cx + pt.x * g.R;
        const y = g.cy + pt.y * g.R;
        if (k === 0) octx.moveTo(x, y); else octx.lineTo(x, y);
      }
      octx.stroke();
    }

    // champ métaballes sur la boîte englobante des particules, en pixels de page
    const k = RAYON_GOUTTE * g.R;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (const q of proches) {
      const px = g.cx + q.x * g.R;
      const py = g.cy + q.y * g.R;
      if (px < x0) x0 = px; if (px > x1) x1 = px;
      if (py < y0) y0 = py; if (py > y1) y1 = py;
    }
    x0 -= k; y0 -= k; x1 += k; y1 += k;
    let c = (2 * g.R) / F;
    let L = Math.ceil((x1 - x0) / c) + 4;
    let H = Math.ceil((y1 - y0) / c) + 4;
    if (L * H > O_MAX_CELLULES) {
      c *= Math.sqrt(L * H / O_MAX_CELLULES);
      L = Math.ceil((x1 - x0) / c) + 4;
      H = Math.ceil((y1 - y0) / c) + 4;
    }
    // tailles arrondies : on ne recrée pas l'image à chaque image
    L = Math.ceil(L / 16) * 16;
    H = Math.ceil(H / 16) * 16;
    const r = Math.max(3, Math.round(k / c));
    if (r !== oRK) preparerNoyauDehors(r);
    if (oValeurs.length < L * H) oValeurs = new Float32Array(L * H);
    oValeurs.fill(0, 0, L * H);
    if (!oImage || oImage.width !== L || oImage.height !== H) {
      oSortie.width = L;
      oSortie.height = H;
      oImage = oSortieCtx.createImageData(L, H);
    }
    const cote = 2 * r + 1;
    const bx = x0 - 2 * c;
    const by = y0 - 2 * c;
    for (const q of proches) {
      const cx = Math.round((g.cx + q.x * g.R - bx) / c);
      const cy = Math.round((g.cy + q.y * g.R - by) / c);
      const ya = Math.max(0, cy - r), yb = Math.min(H - 1, cy + r);
      const xa = Math.max(0, cx - r), xb = Math.min(L - 1, cx + r);
      for (let y = ya; y <= yb; y++) {
        const ligneK = (y - cy + r) * cote - cx + r;
        const ligneV = y * L;
        for (let x = xa; x <= xb; x++) oValeurs[ligneV + x] += oNoyau[ligneK + x];
      }
    }
    colorier(oValeurs, oImage.data, L, H);
    oSortieCtx.putImageData(oImage, 0, 0);
    octx.imageSmoothingEnabled = true;
    octx.imageSmoothingQuality = 'high';
    octx.drawImage(oSortie, bx, by, L * c, H * c);

    // veines des pseudopodes sortis
    octx.strokeStyle = 'rgba(178, 108, 0, 0.5)';
    for (const ps of pseudopodes) {
      if (!ps.dehors || ps.prog <= 0.02) continue;
      let px = g.cx + noyau.x * g.R;
      let py = g.cy + noyau.y * g.R;
      for (let j = 1; j <= 20; j++) {
        const f = ps.prog * j / 20;
        pointFilament(ps, f, pt);
        const x = g.cx + pt.x * g.R;
        const y = g.cy + pt.y * g.R;
        const pulse = reduceMotion ? 0.5 : 0.5 + 0.5 * Math.sin(temps * 4 - f * 14);
        octx.lineWidth = g.R * (0.006 + 0.007 * pulse);
        octx.beginPath();
        octx.moveTo(px, py);
        octx.lineTo(x, y);
        octx.stroke();
        px = x;
        py = y;
      }
    }
  }
  octx.restore();

  if (viseurDehors) {
    const p = versPage(viseur.x, viseur.y, g);
    dessinerViseur(octx, p.x, p.y, g.R * 0.07);
  }
}

/* ---------- Boucle ---------- */
let avant = 0;
let enCours = false;

function boucle(now) {
  if (!enCours) return;
  let reste = Math.min(0.25, (now - avant) / 1000);
  avant = now;
  while (reste > 1e-6) {
    const dt = Math.min(PAS, reste);
    avancer(dt);
    reste -= dt;
  }
  dessiner();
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

/* ---------- Interaction ---------- */
let minuterieIndice = 0;

function dire(texte, temporaire) {
  hint.innerHTML = texte; // textes écrits ici uniquement (jamais une saisie)
  hint.classList.remove('is-hidden');
  clearTimeout(minuterieIndice);
  if (temporaire) minuterieIndice = setTimeout(cacherIndice, 2200);
}

function cacherIndice() {
  clearTimeout(minuterieIndice);
  hint.classList.add('is-hidden');
}

function prendreSac(auClavier) {
  tenu = true;
  document.body.classList.add('has-sugar');
  bag.classList.add('is-carried');
  bag.setAttribute('aria-pressed', 'true');
  bag.setAttribute('aria-label', 'Sac de sucre en main : cliquer pour le reposer');
  dire('Cliquez dans la boîte, ou ailleurs&nbsp;: le blob ira chercher le sucre', false);
  annonce.textContent = 'Sac de sucre en main. Cliquez dans la boîte ou ailleurs dans la salle, ou flèches puis Entrée.';
  if (auClavier) {
    viseur.visible = true;
    canvas.focus();
  }
}

function poserSac() {
  tenu = false;
  viseur.visible = false;
  document.body.classList.remove('has-sugar');
  bag.classList.remove('is-carried');
  bag.setAttribute('aria-pressed', 'false');
  bag.setAttribute('aria-label', 'Sac de sucre : le prendre pour nourrir le blob');
  cacherIndice();
  annonce.textContent = 'Sac de sucre reposé.';
}

bag.addEventListener('click', (e) => {
  if (tenu) poserSac();
  else prendreSac(e.detail === 0);
});

canvas.addEventListener('click', (e) => {
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) / r.width * 2 - 1;
  const y = (e.clientY - r.top) / r.height * 2 - 1;
  if (Math.hypot(x, y) > 1) return;
  if (!tenu) {
    dire('Prenez d’abord le sac de sucre' + icone('arrow-right'), true);
    return;
  }
  viseur.visible = false;
  deposer(x, y);
});

canvas.addEventListener('keydown', (e) => {
  if (!tenu) {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      dire('Prenez d’abord le sac de sucre' + icone('arrow-right'), true);
    }
    return;
  }
  const pas = 0.07;
  let dx = 0;
  let dy = 0;
  if (e.key === 'ArrowLeft') dx = -pas;
  else if (e.key === 'ArrowRight') dx = pas;
  else if (e.key === 'ArrowUp') dy = -pas;
  else if (e.key === 'ArrowDown') dy = pas;
  else if (e.key === 'Enter' || e.key === ' ') {
    e.preventDefault();
    viseur.visible = true;
    deposer(viseur.x, viseur.y);
    return;
  } else return;

  e.preventDefault();
  viseur.visible = true;
  viseur.x += dx;
  viseur.y += dy;
  // le viseur peut sortir de la boîte, sans quitter l'écran
  const g = geoBoite();
  const min = depuisPage(12, 12, g);
  const max = depuisPage(innerWidth - 12, innerHeight - 12, g);
  viseur.x = Math.min(max.x, Math.max(min.x, viseur.x));
  viseur.y = Math.min(max.y, Math.max(min.y, viseur.y));
});

// sucre posé hors de la boîte : il tombe au sol et le blob sort le chercher
document.addEventListener('click', (e) => {
  if (!tenu) return;
  if (dish.contains(e.target)) return;
  if (e.target.closest('button, a, input, label, select, textarea, [role="button"]')) return;
  const p = depuisPage(e.clientX, e.clientY);
  viseur.visible = false;
  deposer(p.x, p.y);
});

document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && tenu) {
    poserSac();
    bag.focus();
  }
});

new ResizeObserver(redimensionner).observe(dish);
redimensionner();
demarrer();

// accès pour les tests manuels dans la console
window.blobRoom = {
  particules, pseudopodes, tas, noyau, deposer,
  /* positions (px de page) des particules sorties de la boîte */
  particulesHorsBoite() {
    const g = geoBoite();
    const res = [];
    for (const q of particules) if (Math.hypot(q.x, q.y) > 1) res.push(versPage(q.x, q.y, g));
    return res;
  },
  /* positions (px de page) des tas de sucre posés hors de la boîte, pas encore mangés */
  sucresHorsBoite() {
    const g = geoBoite();
    return tas.filter((t) => t.dehors && t.restant > 0).map((t) => versPage(t.x, t.y, g));
  },
  /* dépose du sucre à un point de la page (dans la boîte ou dehors) */
  deposerPage(px, py) {
    const p = depuisPage(px, py);
    deposer(p.x, p.y);
  },
  get mange() { return mange; },
  simuler(sec) { for (let t = 0; t < sec; t += PAS) avancer(PAS); dessiner(); }
};
