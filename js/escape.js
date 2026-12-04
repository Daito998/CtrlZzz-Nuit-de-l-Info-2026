'use strict';

/* =========================================================
   Escape game « NÖOGENÈSE » : socle commun à toutes les salles.
   - FRAGMENTS : la source unique de vérité (ordre chronologique).
   - Sauvegarde des fragments trouvés (localStorage, ordre de découverte).
   - Inventaire affiché en haut à droite de chaque page.
   - Badge d'époque dans l'en-tête de la salle (<body data-escape="id">).

   Usage depuis une salle :
     window.Escape && Escape.trouver('fusion');
   ========================================================= */

(function () {
  const CLE = 'escape:fragments';
  const NBSP = ' ';

  // Ordre chronologique = ordre de la porte finale (NÖ O GE NÈ SE).
  const FRAGMENTS = [
    { id: 'toaster', salle: 'Toaster Room', dossier: 'toaster-room', epoque: 2013, lettres: 'NÖ' },
    { id: 'ai',      salle: 'AI Room',      dossier: 'ai-room',      epoque: 2025, lettres: 'O' },
    { id: 'fusion',  salle: 'Fusion Room',  dossier: 'fusion-room',  epoque: 2026, lettres: 'GE' },
    { id: 'blob',    salle: 'Blob Room',    dossier: 'blob-room',    epoque: 2037, lettres: 'NÈ' },
    { id: 'ovni',    salle: 'OVNI Room',    dossier: 'ovni-room',    epoque: 2040, lettres: 'SE' }
  ];

  const ICONES = {
    'circle-dashed': '<path d="M10.1 2.182a10 10 0 0 1 3.8 0"/><path d="M13.9 21.818a10 10 0 0 1-3.8 0"/><path d="M17.609 3.721a10 10 0 0 1 2.69 2.7"/><path d="M2.182 13.9a10 10 0 0 1 0-3.8"/><path d="M20.279 17.609a10 10 0 0 1-2.7 2.69"/><path d="M21.818 10.1a10 10 0 0 1 0 3.8"/><path d="M3.721 6.391a10 10 0 0 1 2.7-2.69"/><path d="M6.391 20.279a10 10 0 0 1-2.69-2.7"/>',
    'sparkles': '<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>',
    'diamond': '<path d="M2.7 10.3a2.41 2.41 0 0 0 0 3.41l7.59 7.59a2.41 2.41 0 0 0 3.41 0l7.59-7.59a2.41 2.41 0 0 0 0-3.41L13.7 2.71a2.41 2.41 0 0 0-3.41 0Z"/>'
  };
  function icone(nom) {
    return `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom]}</svg>`;
  }

  // Racine du site, déduite de l'adresse de ce script (js/escape.js).
  const script = document.currentScript;
  const racine = script ? new URL('../', script.src) : new URL('./', location.href);
  const URL_PORTE = new URL('salles/noogene-room/index.html', racine).href;

  /* ---------- Sauvegarde ---------- */
  function lire() {
    try {
      const v = JSON.parse(localStorage.getItem(CLE));
      return Array.isArray(v) ? v.filter((id) => FRAGMENTS.some((f) => f.id === id)) : [];
    } catch (e) {
      return [];
    }
  }
  function ecrire(liste) {
    try { localStorage.setItem(CLE, JSON.stringify(liste)); } catch (e) { /* stockage indisponible */ }
  }

  function fragment(id) { return FRAGMENTS.find((f) => f.id === id) || null; }
  function trouves() { return lire().map(fragment).filter(Boolean); }
  function aTrouve(id) { return lire().includes(id); }
  function tous() { return lire().length === FRAGMENTS.length; }
  function manquants() { return FRAGMENTS.filter((f) => !aTrouve(f.id)); }
  function urlSalle(f) { return new URL(`salles/${f.dossier}/index.html`, racine).href; }

  /* ---------- Inventaire ---------- */
  let hud = null;
  let cases = null;
  let annonce = null;

  function construireHud() {
    hud = document.createElement('nav');
    hud.className = 'escape-hud';
    hud.setAttribute('aria-label', 'Fragments de l\'escape game');
    hud.innerHTML =
      '<p class="escape-hud-titre">Fragments</p>' +
      '<ol class="escape-cases"></ol>' +
      `<a class="escape-porte" href="${URL_PORTE}">La porte</a>` +
      '<p class="sr-only escape-annonce" aria-live="polite"></p>';
    cases = hud.querySelector('.escape-cases');
    annonce = hud.querySelector('.escape-annonce');
    document.body.appendChild(hud);
    rendreHud();
  }

  function rendreHud(nouveau) {
    if (!cases) return;
    const liste = trouves();
    cases.innerHTML = '';
    for (let i = 0; i < FRAGMENTS.length; i++) {
      const f = liste[i];
      const li = document.createElement('li');
      li.className = 'escape-case';
      if (f) {
        li.classList.add('is-found');
        if (f.id === nouveau) li.classList.add('is-new');
        li.textContent = f.lettres;
        li.setAttribute('aria-label', `Fragment ${f.lettres}`);
      } else {
        li.innerHTML = icone('circle-dashed');
        li.setAttribute('aria-label', 'Fragment non trouvé');
      }
      cases.appendChild(li);
    }
    hud.classList.toggle('is-complete', liste.length === FRAGMENTS.length);
  }

  /* ---------- Badge d'époque ---------- */
  function poserEpoque(id) {
    const f = fragment(id);
    const h1 = document.querySelector('.wall-text h1');
    if (!f || !h1 || h1.querySelector('.escape-epoque')) return;
    const badge = document.createElement('span');
    badge.className = 'escape-epoque';
    badge.textContent = `Époque ${f.epoque}`;
    h1.appendChild(badge);
  }

  /* ---------- API ---------- */
  function trouver(id) {
    const f = fragment(id);
    if (!f) return false;
    const liste = lire();
    const nouveau = !liste.includes(id);
    if (nouveau) {
      liste.push(id);
      ecrire(liste);
      if (annonce) annonce.textContent = `Fragment trouvé${NBSP}: ${f.lettres}. ${liste.length} sur ${FRAGMENTS.length}.`;
      document.dispatchEvent(new CustomEvent('escape:fragment', { detail: { fragment: f } }));
    }
    rendreHud(nouveau ? id : undefined);
    return nouveau;
  }

  // Recommencer l'escape game : fragments + énigmes déjà résolues dans les salles.
  const CLES_SALLES = ['ai-room:etat', 'fusion-room:etat', 'ovni-room:etat', 'noogene-room:etat'];
  function reinitialiser() {
    try {
      localStorage.removeItem(CLE);
      CLES_SALLES.forEach((k) => localStorage.removeItem(k));
    } catch (e) { /* rien */ }
    rendreHud();
  }

  window.Escape = {
    FRAGMENTS,
    URL_PORTE,
    icone,
    fragment,
    trouver,
    trouves,
    aTrouve,
    tous,
    manquants,
    urlSalle,
    reinitialiser
  };

  /* ---------- Démarrage ---------- */
  function demarrer() {
    const salle = document.body.dataset.escape;
    if (salle) poserEpoque(salle);
    if (document.body.dataset.escapeHud !== 'non') construireHud();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer);
  else demarrer();

  // Une autre page (autre onglet) a trouvé un fragment : on se met à jour.
  window.addEventListener('storage', (e) => { if (e.key === CLE) rendreHud(); });
})();
