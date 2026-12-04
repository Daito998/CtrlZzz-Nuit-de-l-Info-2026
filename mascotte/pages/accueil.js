'use strict';

/* =========================================================
   Accueil (hub 3D) : introduction obligatoire par Chatpristi.
   Le chat, allongé, présente le musée phrase par phrase.
   Le musée reste bloqué derrière jusqu'à la fin (ou « Passer ») ;
   un bouton apparaît alors pour entrer. Ensuite le chat quitte le hall :
   on le retrouve dans chaque salle (mascotte/pages/<salle>.js).
   ========================================================= */
(function () {
  /* pose allongée : remplacer par une image « allongé qui parle » quand elle existera */
  const IMAGE_ALLONGE = new URL('../img/endormi.webp', document.currentScript.src).href;

  const PHRASES = [
    'Bienvenue au Musée Temporel ! Moi, c’est Chatpristi, ton guide.',
    'Ici, on expose les grandes réussites de l’Humanité, de 2006 à aujourd’hui… et jusqu’en 2046.',
    'Le but : t’inspirer pour construire le futur. Certaines œuvres sont donc des souvenirs du futur, imaginés par nous !',
    'Ce musée a été créé par l’équipe Ctrl Zzz, pendant la Nuit de l’Info 2026.',
    'Avance avec Suivant et Précédent, et clique sur un tableau pour entrer dans une salle. Je t’y attendrai !'
  ];
  const VITESSE_FRAPPE = 28;     // ms par caractère
  const PAUSE_LECTURE = 1800;    // ms après la fin de chaque phrase
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const style = document.createElement('style');
  style.textContent = `
    .cp-intro { position: fixed; inset: 0; z-index: 2147483600; cursor: default; pointer-events: auto; display: flex; align-items: flex-end; justify-content: center;
      padding: 0 4vw 6vh; background: rgba(10, 8, 6, .72); backdrop-filter: blur(3px);
      font-family: system-ui, sans-serif; color: #2a211c; transition: opacity .4s; }
    .cp-intro.is-sortie { opacity: 0; }
    .cp-intro-scene { display: flex; flex-direction: column; align-items: center; gap: 14px; max-width: 760px; width: 100%; }
    .cp-intro-bulle { position: relative; width: 100%; min-height: 7.5em; padding: 22px 28px; background: #fbf6ee;
      border: 2px solid #2a211c; border-radius: 18px; box-shadow: 0 10px 30px #0008; font-size: clamp(1.05rem, 2.3vw, 1.35rem); line-height: 1.5; }
    .cp-intro-bulle::after { content: ""; position: absolute; left: 50%; bottom: -13px; width: 22px; height: 22px; background: #fbf6ee;
      border-right: 2px solid #2a211c; border-bottom: 2px solid #2a211c; transform: translateX(-50%) rotate(45deg); }
    .cp-intro-nom { display: block; margin-bottom: 6px; font-size: .8em; font-weight: 700; letter-spacing: .04em; color: #a8392b; }
    .cp-intro-progression { position: absolute; right: 18px; bottom: 10px; font-size: .7em; opacity: .6; }
    .cp-intro-chat { width: clamp(220px, 34vw, 360px); filter: drop-shadow(0 10px 18px #000a); transform-origin: 70% 90%; }
    .cp-intro.is-parle .cp-intro-chat { animation: cp-intro-parle .45s ease-in-out infinite alternate; }
    @keyframes cp-intro-parle { from { transform: translateY(0) rotate(0); } to { transform: translateY(-3px) rotate(-1deg); } }
    .cp-intro-entrer { margin-top: 4px; padding: 12px 26px; font: 700 1.05rem system-ui, sans-serif; color: #fbf6ee; background: #a8392b;
      border: 0; border-radius: 999px; cursor: pointer; box-shadow: 0 6px 18px #0007; }
    .cp-intro-entrer:hover { background: #8e2f23; }
    .cp-intro-passer { position: absolute; top: 12px; right: 14px; padding: 6px 14px; font: 600 .8rem system-ui, sans-serif;
      color: #2a211c; background: transparent; border: 1.5px solid #2a211c; border-radius: 999px; cursor: pointer; opacity: .75; }
    .cp-intro-passer:hover { opacity: 1; background: #2a211c; color: #fbf6ee; }
    .cp-intro-passer:focus-visible { outline: 3px solid #a8392b; outline-offset: 2px; opacity: 1; }
    .cp-intro-entrer:focus-visible { outline: 3px solid #fbf6ee; outline-offset: 3px; }
    @media (prefers-reduced-motion: reduce) { .cp-intro, .cp-intro.is-parle .cp-intro-chat { transition: none; animation: none; } }
  `;
  document.head.append(style);

  const intro = document.createElement('div');
  intro.className = 'cp-intro';
  intro.setAttribute('role', 'dialog');
  intro.setAttribute('aria-modal', 'true');
  intro.setAttribute('aria-label', 'Présentation du musée par Chatpristi');
  intro.innerHTML = `
    <div class="cp-intro-scene">
      <div class="cp-intro-bulle">
        <span class="cp-intro-nom">Chatpristi</span>
        <p class="cp-intro-texte" aria-live="polite"></p>
        <span class="cp-intro-progression" aria-hidden="true"></span>
        <button class="cp-intro-passer" type="button">Passer ›</button>
      </div>
      <img class="cp-intro-chat" alt="Chatpristi, le chat du musée, allongé" src="${IMAGE_ALLONGE}">
      <button class="cp-intro-entrer" type="button" hidden>Entrer dans le musée</button>
    </div>`;
  document.body.append(intro);

  const texte = intro.querySelector('.cp-intro-texte');
  const progression = intro.querySelector('.cp-intro-progression');
  const bouton = intro.querySelector('.cp-intro-entrer');
  const passer = intro.querySelector('.cp-intro-passer');
  let fini = false;

  /* le musée derrière est inerte tant que l'intro est affichée (clavier et lecteurs d'écran compris) */
  const arrierePlan = [...document.body.children].filter((el) => el !== intro && el.tagName !== 'SCRIPT');
  arrierePlan.forEach((el) => el.setAttribute('inert', ''));
  // tout ce qui pourrait atteindre le musée (clic, survol, molette, toucher, clavier) est arrêté avant lui
  const EVENEMENTS = ['click', 'dblclick', 'auxclick', 'contextmenu', 'mousedown', 'mouseup', 'mousemove',
    'pointerdown', 'pointerup', 'pointermove', 'touchstart', 'touchmove', 'touchend', 'wheel', 'keydown', 'keyup'];
  const bloquer = (e) => {
    if (intro.contains(e.target)) return;
    e.stopImmediatePropagation();
    if (e.cancelable && e.type !== 'mousemove' && e.type !== 'pointermove') e.preventDefault();
  };
  EVENEMENTS.forEach((t) => window.addEventListener(t, bloquer, { capture: true, passive: false }));
  // et un clic SUR l'intro ne doit pas remonter jusqu'à la fenêtre, où le hall 3D vise les tableaux sous la souris
  const retenir = (e) => e.stopPropagation();
  EVENEMENTS.forEach((t) => intro.addEventListener(t, retenir));

  const attendre = (ms) => new Promise((r) => setTimeout(r, ms));

  async function dire(phrase) {
    intro.classList.add('is-parle');
    if (reduceMotion) {
      texte.textContent = phrase;
    } else {
      // calé sur l'horloge : même durée sur un PC lent ou occupé par la 3D
      const debut = performance.now();
      for (;;) {
        if (fini) return;
        const n = Math.min(phrase.length, Math.floor((performance.now() - debut) / VITESSE_FRAPPE));
        texte.textContent = phrase.slice(0, n);
        if (n >= phrase.length) break;
        await attendre(40);
      }
    }
    intro.classList.remove('is-parle');
    await attendre(PAUSE_LECTURE + (reduceMotion ? phrase.length * VITESSE_FRAPPE : 0));
  }

  function entrer() {
    if (fini) return;
    fini = true;
    EVENEMENTS.forEach((t) => window.removeEventListener(t, bloquer, { capture: true }));
    arrierePlan.forEach((el) => el.removeAttribute('inert'));
    intro.classList.add('is-sortie');
    setTimeout(() => intro.remove(), reduceMotion ? 0 : 400);
    document.getElementById('next-btn')?.focus();
  }

  passer.addEventListener('click', entrer);
  passer.focus({ preventScroll: true }); // clavier : Entrée passe directement l'introduction

  (async () => {
    await attendre(600);
    for (let i = 0; i < PHRASES.length; i++) {
      if (fini) return;
      progression.textContent = `${i + 1}/${PHRASES.length}`;
      await dire(PHRASES[i]);
    }
    if (fini) return;
    passer.hidden = true;
    bouton.hidden = false;
    bouton.addEventListener('click', entrer);
    bouton.focus();
  })();
})();
