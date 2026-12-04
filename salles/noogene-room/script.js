'use strict';

/* =========================================================
   Nöogène : la porte finale de l'escape game.
   Étape 0 à 2 : « Cyber Escape Challenge » (3 verrous simples).
   Étape 3     : remettre les 5 fragments dans l'ordre chronologique.
   Porte ouverte : la salle finale (illustration + article).
   ========================================================= */

const CLE = 'noogene-room:etat';
const NBSP = ' ';
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

const $ = (id) => document.getElementById(id);
const scene = $('porte-scene');
const porte = $('porte');
const finale = $('salle-finale');
const retour = $('retour');
const etapesListe = $('etapes');

const ICONES = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>'
};
function icone(nom) {
  return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom]}</svg>`;
}

/* ---------- État sauvegardé ---------- */
function lireEtat() {
  try {
    const e = JSON.parse(localStorage.getItem(CLE));
    return e && typeof e === 'object' ? e : {};
  } catch (err) { return {}; }
}
function ecrireEtat() {
  try { localStorage.setItem(CLE, JSON.stringify(etat)); } catch (err) { /* rien */ }
}
const etat = Object.assign({ etape: 0, ouverte: false }, lireEtat());

/* ---------- Retours juste / faux ---------- */
function dire(juste, texte) {
  retour.className = `retour ${juste ? 'is-juste' : 'is-faux'}`;
  retour.innerHTML = icone(juste ? 'check' : 'x');
  const span = document.createElement('span');
  span.textContent = texte;
  retour.appendChild(span);
}
function taire() {
  retour.className = 'retour';
  retour.textContent = '';
}

/* ---------- Navigation entre étapes ---------- */
function afficherEtape(n, focus) {
  document.querySelectorAll('.etape').forEach((el) => {
    el.hidden = Number(el.dataset.etape) !== n;
  });
  etapesListe.querySelectorAll('li').forEach((li) => {
    const i = Number(li.dataset.etape);
    li.classList.toggle('is-done', i < n);
    li.classList.toggle('is-current', i === n);
    if (i === n) li.setAttribute('aria-current', 'step');
    else li.removeAttribute('aria-current');
  });
  porte.querySelectorAll('.voyant').forEach((v) => {
    v.classList.toggle('is-on', Number(v.dataset.voyant) < n);
  });
  if (n === 3) preparerFragments();
  if (focus) {
    const titre = $(`etape-${n}`).querySelector('h3');
    titre.setAttribute('tabindex', '-1');
    titre.focus();
  }
}

let enTransition = false;   // évite un double envoi pendant le passage à l'étape suivante

function etapeSuivante() {
  enTransition = true;
  etat.etape += 1;
  ecrireEtat();
  setTimeout(() => {
    enTransition = false;
    afficherEtape(etat.etape, true);
  }, 900);
}

/* ---------- Verrou 1 : César ---------- */
const CHIFFRE = 'HVSULW';
const REPONSE_CESAR = 'ESPRIT';

function decaler(texte, n) {
  return [...texte].map((c) => String.fromCharCode(((c.charCodeAt(0) - 65 - n + 26) % 26) + 65)).join('');
}
function normaliser(s) {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '').toUpperCase();
}

const curseur = $('cesar-decalage');
curseur.addEventListener('input', () => {
  const n = Number(curseur.value);
  $('cesar-valeur').textContent = String(n);
  $('cesar-lecture').textContent = decaler(CHIFFRE, n);
});

$('etape-0').addEventListener('submit', (e) => {
  e.preventDefault();
  if (enTransition) return;
  const essai = normaliser($('cesar-reponse').value);
  if (essai === REPONSE_CESAR) {
    dire(true, `Juste. Avec un décalage de 3, HVSULW se lit ESPRIT, le noûs des Grecs. Premier verrou ouvert.`);
    etapeSuivante();
  } else {
    dire(false, `Ce n'est pas le mot caché. Bougez le curseur jusqu'à lire un vrai mot, puis recopiez-le.`);
  }
});

/* ---------- Verrou 2 : hameçonnage ---------- */
$('etape-1').addEventListener('submit', (e) => {
  e.preventDefault();
  if (enTransition) return;
  const choix = new FormData(e.target).get('message');
  if (choix === 'b') {
    dire(true, `Juste. L'adresse s'écrit « rnusee »${NBSP}: un r et un n collés imitent un m. Et un musée ne demande jamais votre mot de passe par message. Deuxième verrou ouvert.`);
    etapeSuivante();
  } else {
    dire(false, `Ce message vient bien du domaine musee-temporel.fr. Relisez lettre par lettre l'adresse de chaque expéditeur.`);
  }
});

/* ---------- Verrou 3 : mot de passe ---------- */
const AVIS_MDP = {
  a: `123456 est l'un des mots de passe les plus utilisés${NBSP}: il est deviné en un instant.`,
  b: `Un mot courant suivi d'une année${NBSP}: c'est ce qu'un attaquant essaie en premier.`,
  c: `Deux mots liés au musée, sans chiffre ni symbole${NBSP}: trop prévisible.`
};
$('etape-2').addEventListener('submit', (e) => {
  e.preventDefault();
  if (enTransition) return;
  const choix = new FormData(e.target).get('mdp');
  if (choix === 'd') {
    dire(true, `Juste. Il est long et mélange majuscules, minuscules, chiffres et symboles. Troisième verrou ouvert.`);
    etapeSuivante();
  } else {
    dire(false, AVIS_MDP[choix] || 'Choisissez un mot de passe dans la liste.');
  }
});

/* ---------- Étape 3 : ordonner les fragments ---------- */
const cartesEl = $('cartes');
const casesEl = $('cases');
const btnOuvrir = $('ouvrir');
let placees = [];      // ids des fragments posés dans les cases, dans l'ordre
let pioche = [];       // ids encore dans la pioche (ordre mélangé)

function melanger(liste) {
  const a = liste.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function preparerFragments() {
  const manque = Escape.manquants();
  $('fragments-manquants').hidden = manque.length === 0;
  $('fragments-jeu').hidden = manque.length > 0;

  if (manque.length > 0) {
    const n = manque.length;
    $('fragments-compte').textContent = n === 1
      ? `Il vous manque 1 fragment. Il se cache dans cette salle${NBSP}:`
      : `Il vous manque ${n} fragments. Ils se cachent dans ces salles${NBSP}:`;
    const ul = $('fragments-liens');
    ul.innerHTML = '';
    for (const f of manque) {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = Escape.urlSalle(f);
      a.textContent = f.salle;
      li.appendChild(a);
      ul.appendChild(li);
    }
    return;
  }

  const ordre = Escape.FRAGMENTS.map((f) => f.id);
  do { pioche = melanger(ordre); } while (pioche.join() === ordre.join());
  placees = [];
  rendreFragments();
}

function rendreFragments(focusCarte) {
  cartesEl.innerHTML = '';
  for (const id of pioche) {
    const f = Escape.fragment(id);
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'carte';
    b.textContent = f.lettres;
    b.setAttribute('aria-label', `Poser le fragment ${f.lettres}`);
    b.addEventListener('click', () => poser(id));
    cartesEl.appendChild(b);
  }
  if (pioche.length === 0) {
    const p = document.createElement('p');
    p.className = 'cartes-vide';
    p.textContent = 'Tous les fragments sont posés.';
    cartesEl.appendChild(p);
  }

  casesEl.innerHTML = '';
  for (let i = 0; i < Escape.FRAGMENTS.length; i++) {
    const li = document.createElement('li');
    const id = placees[i];
    if (id) {
      const f = Escape.fragment(id);
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'case is-pleine';
      b.textContent = f.lettres;
      b.setAttribute('aria-label', `Case ${i + 1}${NBSP}: ${f.lettres}. Reprendre ce fragment`);
      b.addEventListener('click', () => reprendre(i));
      li.appendChild(b);
    } else {
      const s = document.createElement('span');
      s.className = 'case';
      s.textContent = String(i + 1);
      s.setAttribute('aria-label', `Case ${i + 1} vide`);
      li.appendChild(s);
    }
    casesEl.appendChild(li);
  }
  btnOuvrir.disabled = placees.length !== Escape.FRAGMENTS.length;

  if (focusCarte) {
    const cible = cartesEl.querySelector('.carte') || btnOuvrir;
    cible.focus();
  }
}

function poser(id) {
  pioche = pioche.filter((x) => x !== id);
  placees.push(id);
  taire();
  rendreFragments(true);
}

function reprendre(i) {
  const [id] = placees.splice(i, 1);
  pioche.push(id);
  taire();
  rendreFragments(true);
}

$('vider').addEventListener('click', () => {
  pioche = pioche.concat(placees);
  placees = [];
  taire();
  rendreFragments(true);
});

btnOuvrir.addEventListener('click', () => {
  const ordre = Escape.FRAGMENTS.map((f) => f.id);
  if (placees.join() === ordre.join()) {
    const mot = Escape.FRAGMENTS.map((f) => f.lettres).join('');
    dire(true, `${mot}. La porte s'ouvre.`);
    etat.ouverte = true;
    etat.etape = 4;
    ecrireEtat();
    ouvrirPorte();
  } else {
    dire(false, `La porte reste fermée${NBSP}: l'ordre n'est pas le bon. Rappel${NBSP}: chaque salle affiche son époque à côté de son titre.`);
  }
});

/* ---------- Ouverture ---------- */
function montrerFinale() {
  scene.hidden = true;
  finale.hidden = false;
  const titre = $('article-titre');
  titre.setAttribute('tabindex', '-1');
  titre.focus();
}

function ouvrirPorte() {
  porte.querySelectorAll('.voyant').forEach((v) => v.classList.add('is-on'));
  scene.classList.add('is-ouverte');
  setTimeout(montrerFinale, reduceMotion ? 300 : 1600);
}

$('recommencer').addEventListener('click', () => {
  Escape.reinitialiser();
  etat.etape = 0;
  etat.ouverte = false;
  ecrireEtat();
  location.reload();
});

/* ---------- Démarrage ---------- */
if (etat.ouverte) {
  scene.hidden = true;
  finale.hidden = false;
} else {
  afficherEtape(Math.min(etat.etape, 3), false);
}
