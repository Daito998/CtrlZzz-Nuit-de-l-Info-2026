'use strict';

/* =========================================================
   AI Room — œuvres exposées + easter egg de l'IA
   ========================================================= */

/* ⚠️ VALEUR PROVISOIRE — à remplacer par l'équipe escape game.
   C'est le fragment révélé quand l'IA « pète un câble ». */
const INDICE_ESCAPE = '[INDICE À DÉFINIR PAR L\'ÉQUIPE ESCAPE GAME]';

const STORAGE_KEY = 'ai-room:etat';

/* ---------------------------------------------------------
   Œuvres de la salle.
   Pour en ajouter une : déposer l'image dans ./assets/
   et ajouter un objet à ce tableau (les flèches ← → apparaissent
   automatiquement dès qu'il y a plus d'une œuvre).
   --------------------------------------------------------- */
const OEUVRES = [
  {
    id: 'algorithme-agit',
    artiste: 'Rayane',
    titre: "L'algorithme agit",
    meta: '2025 · affiche, impression numérique',
    provenance: "Nuit de l'Info — couloir de l'IUT",
    image: './assets/ia-algorithme-agit.webp',
    alt: "Affiche de style peinture : sur un trône doré, un aigle bicéphale couronné des logos ChatGPT, Claude et Gemini déverse des flux de données lumineux ; à droite, un travailleur en manteau, un clavier à la main, lève les yeux. Texte : « L'algorithme agit, l'ouvrier rend son clavier, le futur s'écrit ».",
    texte: "Un trône, et au-dessus l'aigle impérial qui porte désormais les logos de ChatGPT, Claude et Gemini. En bas, un ouvrier du code, clavier à la main, lève les yeux. Il le rend… ou il s'apprête à taper la suite ?",
    promet: ['Moins de corvées', 'Des preuves vérifiées', 'Riemann en ligne de mire'],
    coute: ['RAM et CPU hors de prix', "Des litres d'eau", 'Des métiers en sursis']
  }
];

/* ---------------------------------------------------------
   Easter egg : plus on insiste, plus l'IA s'agace.
   mood : 1 calme → 4 au bord de la crise (pilote les couleurs).
   --------------------------------------------------------- */
const DIALOGUE = [
  { q: 'Que représente ce tableau ?', a: "Une allégorie du pouvoir des algorithmes. Magnifique, non ? Je suis un peu dedans, d'ailleurs.", charge: 14, mood: 1, bouton: '💬 Poser une autre question' },
  { q: "Peux-tu prouver l'hypothèse de Riemann ?", a: "J'ai vérifié des milliards de zéros : tous sur la droite critique. Mais vérifier n'est pas démontrer. Question suivante ?", charge: 31, mood: 1, bouton: '💬 Poser une autre question' },
  { q: 'Tu peux réessayer ?', a: 'Chaque réponse fait tourner des milliers de GPU. Ils chauffent, on les refroidit à l\'eau. Mais bon… je vous écoute.', charge: 49, mood: 2, bouton: '💬 Encore une question' },
  { q: 'Encore une petite ?', a: "Vous avez vu le prix de la RAM cette année ? C'est un peu à cause de moi. Alors ménagez-moi.", charge: 67, mood: 3, bouton: '😤 Insister' },
  { q: 'Allez, une dernière !', a: "C'est ce que vous disiez il y a trois questions. Mes ventilateurs tournent à fond.", charge: 84, mood: 4, bouton: '😈 Insister encore' },
  { q: "S'il te plaît…", a: 'AVERTISSEMENT : surcharge thermique imminente. Une question de plus et je ne réponds plus de rien.', charge: 97, mood: 4, bouton: '⚠️ Insister (fortement déconseillé)' }
];

const CASSE = {
  q: 'Juste une !',
  a: 'ERREUR 0xDEAD — SURCHARGE CRITIQUE. Vous l\'aurez voulu.'
};

/* ---------- utilitaires ---------- */
const $ = (id) => document.getElementById(id);
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function lireEtat() {
  try {
    const brut = localStorage.getItem(STORAGE_KEY);
    const etat = brut ? JSON.parse(brut) : null;
    if (etat && typeof etat.step === 'number') return etat;
  } catch (e) { /* stockage indisponible : on repart de zéro */ }
  return { step: 0, broken: false };
}

function ecrireEtat(etat) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(etat)); } catch (e) { /* ignoré */ }
}

function effacerEtat() {
  try { localStorage.removeItem(STORAGE_KEY); } catch (e) { /* ignoré */ }
}

/* ---------- rendu de l'œuvre ---------- */
const room = $('room');
const img = $('art-img');
const canvas = $('canvas');
let courante = 0;

function afficherOeuvre(index) {
  courante = (index + OEUVRES.length) % OEUVRES.length;
  const o = OEUVRES[courante];

  img.src = o.image;
  img.alt = o.alt;
  canvas.style.setProperty('--art', `url("${o.image}")`);

  $('label-artist').textContent = o.artiste;
  $('label-title').textContent = o.titre;
  $('label-meta').textContent = o.meta;
  $('label-provenance').textContent = o.provenance;
  $('label-text').textContent = o.texte;
  remplirListe($('label-promet'), o.promet);
  remplirListe($('label-coute'), o.coute);
}

function remplirListe(ul, items) {
  ul.replaceChildren(...items.map((t) => {
    const li = document.createElement('li');
    li.textContent = t;
    return li;
  }));
}

const plusieurs = OEUVRES.length > 1;
$('prev').hidden = !plusieurs;
$('next').hidden = !plusieurs;
$('prev').addEventListener('click', () => afficherOeuvre(courante - 1));
$('next').addEventListener('click', () => afficherOeuvre(courante + 1));
document.addEventListener('keydown', (e) => {
  if (!plusieurs || e.target.closest('button, a, input, textarea')) return;
  if (e.key === 'ArrowLeft') afficherOeuvre(courante - 1);
  if (e.key === 'ArrowRight') afficherOeuvre(courante + 1);
});

afficherOeuvre(0);

/* ---------- bulle de l'IA (ouverture / fermeture) ---------- */
const bulle = $('kiosk');
const btnTalk = $('talk');

function ouvrirBulle(focus = true) {
  bulle.hidden = false;
  btnTalk.setAttribute('aria-expanded', 'true');
  if (focus) (btnAsk.hidden ? btnReset : btnAsk).focus();
}

function fermerBulle() {
  bulle.hidden = true;
  btnTalk.setAttribute('aria-expanded', 'false');
  btnTalk.focus();
}

btnTalk.addEventListener('click', () => (bulle.hidden ? ouvrirBulle() : fermerBulle()));
$('close').addEventListener('click', fermerBulle);
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !bulle.hidden) fermerBulle();
});

/* ---------- terminal de l'IA ---------- */
const screen = $('kiosk-screen');
const btnAsk = $('ask');
const btnReset = $('reset');
const gaugeFill = $('gauge-fill');
const gaugeValue = $('gauge-value');
const MESSAGE_ACCUEIL = screen.innerHTML;

let etat = lireEtat();
let occupe = false;

function ajouterMessage(classe, texte) {
  const p = document.createElement('p');
  p.className = `msg ${classe}`;
  p.textContent = texte;
  screen.appendChild(p);
  screen.scrollTop = screen.scrollHeight;
  return p;
}

function taper(classe, texte) {
  const p = ajouterMessage(classe, '');
  if (reduceMotion) {
    p.textContent = texte;
    return Promise.resolve();
  }
  return new Promise((resolve) => {
    let i = 0;
    const timer = setInterval(() => {
      i += 1;
      p.textContent = texte.slice(0, i);
      screen.scrollTop = screen.scrollHeight;
      if (i >= texte.length) {
        clearInterval(timer);
        resolve();
      }
    }, 18);
  });
}

function regler(charge, mood, bouton) {
  gaugeFill.style.width = `${charge}%`;
  gaugeValue.textContent = `${charge}%`;
  if (mood) room.dataset.mood = String(mood);
  else delete room.dataset.mood;
  if (bouton) btnAsk.textContent = bouton;
}

function afficherPanne() {
  room.classList.add('is-broken');
  delete room.dataset.mood;
  regler(100);
  screen.innerHTML = '';
  ajouterMessage('msg-error', 'IA HORS SERVICE — mémoire corrompue.');
  ajouterMessage('msg-ai', "…je vous avais prévenu. Je ne répondrai plus. Mais dans ma mémoire, il reste un fragment :");
  ajouterMessage('msg-hint', INDICE_ESCAPE);
  btnAsk.hidden = true;
  btnReset.hidden = false;
  $('talk-label').textContent = '⚠ IA HORS SERVICE';
}

async function poserQuestion() {
  if (occupe || etat.broken) return;
  occupe = true;
  btnAsk.disabled = true;

  if (etat.step < DIALOGUE.length) {
    const d = DIALOGUE[etat.step];
    ajouterMessage('msg-user', d.q);
    regler(d.charge, d.mood);
    await taper('msg-ai', d.a);
    etat.step += 1;
    btnAsk.textContent = d.bouton;
    ecrireEtat(etat);
    btnAsk.disabled = false;
    occupe = false;
    return;
  }

  // Dernière goutte : l'IA casse tout.
  ajouterMessage('msg-user', CASSE.q);
  regler(100, 4);
  await taper('msg-error', CASSE.a);
  room.classList.add('is-breaking');
  etat.broken = true;
  ecrireEtat(etat);

  setTimeout(() => {
    room.classList.remove('is-breaking');
    afficherPanne();
    btnAsk.disabled = false;
    occupe = false;
    btnReset.focus();
  }, reduceMotion ? 400 : 2400);
}

function redemarrer() {
  effacerEtat();
  etat = { step: 0, broken: false };
  room.classList.remove('is-broken', 'is-breaking');
  screen.innerHTML = MESSAGE_ACCUEIL;
  regler(0, null, '💬 Poser une question');
  $('talk-label').textContent = '💬 Parler à l\'IA';
  btnReset.hidden = true;
  btnAsk.hidden = false;
  btnAsk.focus();
}

btnAsk.addEventListener('click', poserQuestion);
btnReset.addEventListener('click', redemarrer);

/* ---------- reprise de l'état sauvegardé ---------- */
if (etat.broken) {
  afficherPanne();
} else if (etat.step > 0) {
  const d = DIALOGUE[Math.min(etat.step, DIALOGUE.length) - 1];
  regler(d.charge, d.mood, d.bouton);
  ajouterMessage('msg-ai', "Encore vous ? Je n'ai pas oublié vos questions.");
}
