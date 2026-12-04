'use strict';

/* =========================================================
   Chatpristi : la mascotte du Musée Temporel.
   Moteur générique : il ne connaît aucune salle.
   Chaque page charge ensuite son fichier mascotte/pages/<salle>.js,
   qui appelle Chatpristi.demarrer({...}) et branche ses réactions.
   ========================================================= */

(function () {
  /* dossier de ce script, pour retrouver les images quel que soit la page */
  const BASE = new URL('.', document.currentScript.src);
  const img = (nom) => new URL(`img/${nom}`, BASE).href;

  /* chaque pose : image animée éventuelle + image fixe (prefers-reduced-motion) */
  const POSES = {
    assis:      { src: img('assis.webp') },
    parle:      { src: img('parle.gif'),        fixe: img('parle-fixe.webp') },
    hoverboard: { src: img('hoverboard.gif'),   fixe: img('hoverboard-fixe.webp') },
    caresse:    { src: img('caresse.webp') },
    endormi:    { src: img('endormi.webp') },
    saute:      { src: img('saute.webp') },
    joue:       { src: img('joue.webp') },
    'de-dos':   { src: img('de-dos.webp') }
  };

  const NIVEAUX = [
    { nom: 'Discrète', min: 50, max: 70 },
    { nom: 'Normale',  min: 20, max: 30 },
    { nom: 'Bavarde',  min: 10, max: 15 },
    { nom: 'Clippy',   min: 4,  max: 7 }
  ];
  const CLIPPY = 3;

  const DUREE_JEU = 30000;        // ms de silence quand il joue avec la pelote
  const DUREE_SAUT = 600;
  const DUREE_CARESSE = 2500;
  const DUREE_BOOST = 120000;     // il parle deux fois plus après une caresse
  const SEUIL_CARESSE = 60;       // px parcourus sur le chat pour une caresse
  const DELAI_SOMMEIL = 60000;

  const STORAGE_KEY = 'chatpristi:reglages';
  const NBSP = ' ';

  /* Icônes Lucide (lucide.dev, licence ISC), insérées en SVG inline */
  const ICONES = {
    settings: '<path d="M9.671 4.136a2.34 2.34 0 0 1 4.659 0 2.34 2.34 0 0 0 3.319 1.915 2.34 2.34 0 0 1 2.33 4.033 2.34 2.34 0 0 0 0 3.831 2.34 2.34 0 0 1-2.33 4.033 2.34 2.34 0 0 0-3.319 1.915 2.34 2.34 0 0 1-4.659 0 2.34 2.34 0 0 0-3.32-1.915 2.34 2.34 0 0 1-2.33-4.033 2.34 2.34 0 0 0 0-3.831A2.34 2.34 0 0 1 6.35 6.051a2.34 2.34 0 0 0 3.319-1.915"/><circle cx="12" cy="12" r="3"/>',
    x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
    minus: '<path d="M5 12h14"/>',
    cat: '<path d="M12 5c.67 0 1.35.09 2 .26 1.78-2 5.03-2.84 6.42-2.26 1.4.58-.42 7-.42 7 .57 1.07 1 2.24 1 3.44C21 17.9 16.97 21 12 21s-9-3-9-7.56c0-1.25.5-2.4 1-3.44 0 0-1.89-6.42-.5-7s4.72.23 6.5 2.23A9 9 0 0 1 12 5"/><path d="M8 14v.5"/><path d="M16 14v.5"/><path d="M11.25 16.25h1.5L12 17z"/>'
  };
  const icone = (nom) =>
    `<svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[nom]}</svg>`;

  const TEXTES_DEFAUT = {
    pelote: `Ma pelote est à droite${NBSP}: glisse-la sur moi.`,
    finJeu: 'Bon, je reprends mon poste.',
    reveil: `Hmm${NBSP}? Ah, te revoilà.`,
    clippy: [
      `On dirait que tu cliques. Tu veux de l'aide pour cliquer${NBSP}?`,
      `Je vois que tu explores. Je peux explorer avec toi${NBSP}?`,
      `Ce clic était très réussi. Un autre${NBSP}?`,
      `Tu es sûr de ce que tu fais${NBSP}? Moi, je suis là.`
    ]
  };

  const mqMouvement = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reduceMotion = () => mqMouvement.matches;
  const hasard = (min, max) => min + Math.random() * (max - min);

  function lireReglages() {
    const defaut = { niveau: 1, muet: false, reduit: false };
    try {
      const r = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null');
      if (r && typeof r === 'object') {
        return {
          niveau: Number.isInteger(r.niveau) && r.niveau >= 0 && r.niveau <= CLIPPY ? r.niveau : 1,
          muet: r.muet === true,
          reduit: r.reduit === true
        };
      }
    } catch (e) { /* stockage indisponible */ }
    return defaut;
  }
  function ecrireReglages(r) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(r)); } catch (e) { /* ignoré */ }
  }

  function demarrer(config = {}) {
    const textes = { ...TEXTES_DEFAUT, ...(config.textes || {}) };
    const funFacts = config.funFacts || [];
    const poseBase = config.pose || 'assis';
    const poseParle = config.poseParle || null;
    const poseEnvol = config.poseEnvol || poseBase;

    const reglages = lireReglages();

    /* ---------- état ---------- */
    let etat = 'normal';          // normal | caresse | saute | joue | endormi | envole
    let parle = false;
    let boostJusqua = 0;
    let dernierFait = -1;
    let dernierFaitA = 0;
    let dernierClippy = 0;
    let timerFait = null;
    let timerBulle = null;
    let timerEtat = null;
    let timerSommeil = null;

    /* ---------- DOM ---------- */
    const racine = document.createElement('div');
    racine.className = 'cp';
    racine.innerHTML = `
      <div class="cp-bulle" id="cp-bulle" hidden>
        <p class="cp-texte" id="cp-texte"></p>
        <button class="cp-icone-btn cp-fermer" type="button" aria-label="Fermer la bulle de Chatpristi">${icone('x')}</button>
      </div>
      <section class="cp-reglages" id="cp-reglages" aria-labelledby="cp-reglages-titre" hidden>
        <div class="cp-reglages-tete">
          <h2 class="cp-reglages-titre" id="cp-reglages-titre">Réglages de Chatpristi</h2>
          <button class="cp-icone-btn" type="button" data-action="fermer-reglages" aria-label="Fermer les réglages">${icone('x')}</button>
        </div>
        <label class="cp-label" for="cp-niveau">Bavardage${NBSP}: <strong id="cp-niveau-nom"></strong></label>
        <input class="cp-curseur" id="cp-niveau" type="range" min="0" max="${CLIPPY}" step="1">
        <div class="cp-crans" aria-hidden="true">${NIVEAUX.map((n) => `<span>${n.nom}</span>`).join('')}</div>
        <label class="cp-case"><input type="checkbox" id="cp-muet"> Muet, plus aucune bulle</label>
        <button class="cp-btn" type="button" data-action="reduire">${icone('minus')}Réduire Chatpristi</button>
      </section>
      <div class="cp-corps">
        <button class="cp-chat" type="button" aria-describedby="cp-aide">
          <img class="cp-img" alt="" draggable="false">
        </button>
        <div class="cp-menu">
          <div class="cp-option">
            <button class="cp-btn" type="button" data-action="jouer" aria-describedby="cp-desc-jouer">Jouer</button>
            <p class="cp-desc" id="cp-desc-jouer">Je sors ma pelote${NBSP}: glisse-la sur moi et je te laisse tranquille 30${NBSP}s.</p>
          </div>
          <div class="cp-option">
            <button class="cp-btn" type="button" data-action="reglages" aria-expanded="false" aria-controls="cp-reglages" aria-describedby="cp-desc-reglages">${icone('settings')}Réglages</button>
            <p class="cp-desc" id="cp-desc-reglages">Me rendre discret ou bavard, me faire taire, me réduire.</p>
          </div>
          <p class="cp-aide" id="cp-aide">Glisse le pointeur sur moi pour me caresser (au clavier${NBSP}: Entrée).</p>
        </div>
      </div>
      <button class="cp-languette" type="button" hidden>${icone('cat')}Chatpristi</button>
    `;

    const pelote = document.createElement('button');
    pelote.type = 'button';
    pelote.className = 'cp-pelote';
    pelote.hidden = true;
    pelote.setAttribute('aria-label', 'Pelote de laine. Glisse-la sur Chatpristi, ou appuie sur Entrée pour la lui lancer');
    pelote.innerHTML = `<img src="${img('pelote.webp')}" alt="" draggable="false">`;

    document.body.append(racine, pelote);

    const q = (sel) => racine.querySelector(sel);
    const bulle = q('.cp-bulle');
    const texte = q('.cp-texte');
    const chat = q('.cp-chat');
    const image = q('.cp-img');
    const corps = q('.cp-corps');
    const panneau = q('.cp-reglages');
    const btnReglages = q('[data-action="reglages"]');
    const curseur = q('#cp-niveau');
    const niveauNom = q('#cp-niveau-nom');
    const caseMuet = q('#cp-muet');
    const languette = q('.cp-languette');

    /* ---------- pose ---------- */
    function majPose() {
      let nom = poseBase;
      if (etat === 'envole') nom = poseEnvol;
      else if (etat !== 'normal') nom = etat;
      else if (parle && poseParle) nom = poseParle;
      const p = POSES[nom] || POSES.assis;
      const src = reduceMotion() && p.fixe ? p.fixe : p.src;
      if (image.getAttribute('src') !== src) image.setAttribute('src', src);
      racine.dataset.pose = nom;
      chat.setAttribute('aria-label', etat === 'endormi'
        ? 'Chatpristi dort. Appuie pour le réveiller'
        : 'Chatpristi, la mascotte du musée. Appuie pour le caresser');
    }

    function changerEtat(nouveau, duree, suite) {
      clearTimeout(timerEtat);
      etat = nouveau;
      majPose();
      if (duree) timerEtat = setTimeout(() => { etat = 'normal'; majPose(); if (suite) suite(); }, duree);
    }

    /* ---------- parole ---------- */
    /* importance : 'importante' (danger, erreur), 'normale' (réactions), 'faible' (bavardage) */
    function peutParler(importance) {
      if (reglages.muet || reglages.reduit || etat === 'envole') return false;
      if (importance === 'importante') return true;
      if (etat === 'joue' || etat === 'saute') return false;
      if (etat === 'endormi') return false;
      if (importance === 'faible' && reglages.niveau === 0) return false;
      return true;
    }

    function dire(message, options = {}) {
      const importance = options.importance || 'normale';
      if (!peutParler(importance)) return false;
      if (etat === 'endormi') { etat = 'normal'; }
      clearTimeout(timerBulle);
      texte.textContent = message;
      bulle.hidden = false;
      bulle.classList.remove('is-sortie');
      racine.classList.toggle('is-alerte', importance === 'importante');
      parle = true;
      majPose();
      const duree = options.duree || Math.max(5000, message.split(/\s+/).length * 380);
      if (reglages.niveau !== CLIPPY || importance === 'importante') {
        timerBulle = setTimeout(fermerBulle, duree);
      } else {
        timerBulle = setTimeout(() => { parle = false; majPose(); }, duree);
      }
      return true;
    }

    function fermerBulle() {
      clearTimeout(timerBulle);
      parle = false;
      majPose();
      if (bulle.hidden) return;
      if (reduceMotion()) { bulle.hidden = true; return; }
      bulle.classList.add('is-sortie');
      setTimeout(() => {
        if (bulle.classList.contains('is-sortie')) { bulle.hidden = true; bulle.classList.remove('is-sortie'); }
      }, 160);
    }

    function direFunFact() {
      if (!funFacts.length) return false;
      let i = Math.floor(Math.random() * funFacts.length);
      if (funFacts.length > 1 && i === dernierFait) i = (i + 1) % funFacts.length;
      if (!dire(funFacts[i], { importance: 'normale' })) return false;
      dernierFait = i;
      dernierFaitA = Date.now();
      return true;
    }

    function planifierFait() {
      clearTimeout(timerFait);
      if (etat === 'envole') return;
      const n = NIVEAUX[reglages.niveau];
      let delai = hasard(n.min, n.max) * 1000;
      if (Date.now() < boostJusqua) delai /= 2;
      timerFait = setTimeout(() => {
        // pas de fun fact par-dessus une alerte encore affichée
        if (!(racine.classList.contains('is-alerte') && !bulle.hidden)) direFunFact();
        planifierFait();
      }, delai);
    }

    /* ---------- caresse ---------- */
    function caresser() {
      if (etat === 'envole') return;
      if (etat === 'joue' || etat === 'saute') return;
      const reveil = etat === 'endormi';
      boostJusqua = Date.now() + DUREE_BOOST;
      changerEtat('caresse', DUREE_CARESSE);
      if (reveil || Date.now() - dernierFaitA > 4000) direFunFact();
      planifierFait();
    }

    let parcours = 0;
    let dernierPoint = null;
    let vientDeCaresser = false;
    chat.addEventListener('pointermove', (e) => {
      const appuye = e.pointerType === 'mouse' ? (e.buttons & 1) === 1 : e.pressure > 0 || e.buttons > 0;
      if (!appuye) { dernierPoint = null; parcours = 0; return; }
      if (dernierPoint) parcours += Math.hypot(e.clientX - dernierPoint.x, e.clientY - dernierPoint.y);
      dernierPoint = { x: e.clientX, y: e.clientY };
      if (parcours >= SEUIL_CARESSE) {
        parcours = 0;
        vientDeCaresser = true;
        if (etat === 'caresse') changerEtat('caresse', DUREE_CARESSE);
        else caresser();
      }
    });
    chat.addEventListener('pointerleave', () => { dernierPoint = null; parcours = 0; });
    chat.addEventListener('pointerup', () => { dernierPoint = null; parcours = 0; });
    chat.addEventListener('click', () => {
      // un glisser qui finit sur le chat déclenche aussi un clic : on l'ignore
      if (vientDeCaresser) { vientDeCaresser = false; return; }
      caresser();
    });

    /* ---------- pelote ---------- */
    let glisse = null;
    let aGlisse = false;

    function sortirPelote() {
      if (etat === 'envole') return;
      pelote.style.transform = '';
      pelote.hidden = false;
      pelote.classList.remove('is-retour');
      dire(textes.pelote, { importance: 'normale' });
      pelote.focus({ preventScroll: true });
    }

    function rangerPelote() {
      pelote.hidden = true;
      pelote.style.transform = '';
      glisse = null;
    }

    function jouer(auClavier = false) {
      rangerPelote();
      fermerBulle();
      changerEtat('saute', DUREE_SAUT, () => {
        changerEtat('joue', DUREE_JEU, () => {
          dire(textes.finJeu, { importance: 'faible' });
          planifierFait();
        });
      });
      clearTimeout(timerFait);
      // au clavier, le focus suit la pelote vers le chat ; à la souris, pas d'anneau de focus
      if (auClavier) chat.focus({ preventScroll: true });
    }

    function surLeChat(x, y) {
      const r = image.getBoundingClientRect();
      const marge = 20;
      return x >= r.left - marge && x <= r.right + marge && y >= r.top - marge && y <= r.bottom + marge;
    }

    pelote.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      try { pelote.setPointerCapture(e.pointerId); } catch (err) { /* pointeur déjà relâché */ }
      glisse = { x: e.clientX, y: e.clientY };
      aGlisse = false;
      pelote.classList.add('is-glisse');
      pelote.classList.remove('is-retour');
    });
    pelote.addEventListener('pointermove', (e) => {
      if (!glisse) return;
      const dx = e.clientX - glisse.x;
      const dy = e.clientY - glisse.y;
      if (Math.hypot(dx, dy) > 4) aGlisse = true;
      pelote.style.transform = `translate(${dx}px, ${dy}px)`;
    });
    function finGlisse(e) {
      if (!glisse) return;
      pelote.classList.remove('is-glisse');
      const lache = surLeChat(e.clientX, e.clientY);
      glisse = null;
      if (!aGlisse) return;           // simple clic : géré par 'click'
      if (lache) { jouer(); return; }
      pelote.classList.add('is-retour');
      pelote.style.transform = '';
    }
    pelote.addEventListener('pointerup', finGlisse);
    pelote.addEventListener('pointercancel', () => {
      glisse = null;
      pelote.classList.remove('is-glisse');
      pelote.style.transform = '';
    });
    pelote.addEventListener('click', (e) => {
      if (aGlisse) { aGlisse = false; return; }
      jouer(e.detail === 0);          // clic, Entrée ou Espace : on la lance au chat
    });

    /* ---------- menu et réglages ---------- */
    function ouvrirReglages(ouvrir) {
      panneau.hidden = !ouvrir;
      btnReglages.setAttribute('aria-expanded', String(ouvrir));
      racine.classList.toggle('is-reglages', ouvrir);
      if (ouvrir) curseur.focus();
    }

    function majReglages() {
      curseur.value = String(reglages.niveau);
      const nom = NIVEAUX[reglages.niveau].nom;
      niveauNom.textContent = nom;
      curseur.setAttribute('aria-valuetext', nom);
      caseMuet.checked = reglages.muet;
      corps.hidden = reglages.reduit;
      languette.hidden = !reglages.reduit;
      if (reglages.reduit) { panneau.hidden = true; racine.classList.remove('is-reglages'); }
      if (reglages.muet || reglages.reduit) fermerBulle();
      if (reglages.reduit) rangerPelote();
      racine.dataset.niveau = String(reglages.niveau);
    }

    function enregistrer() {
      ecrireReglages(reglages);
      majReglages();
    }

    racine.addEventListener('click', (e) => {
      const b = e.target.closest('[data-action]');
      if (!b) return;
      const action = b.dataset.action;
      if (action === 'jouer') sortirPelote();
      else if (action === 'reglages') ouvrirReglages(panneau.hidden);
      else if (action === 'fermer-reglages') { ouvrirReglages(false); btnReglages.focus(); }
      else if (action === 'reduire') {
        reglages.reduit = true;
        enregistrer();
        languette.focus();
      }
    });

    q('.cp-fermer').addEventListener('click', fermerBulle);

    curseur.addEventListener('input', () => {
      reglages.niveau = Number(curseur.value);
      enregistrer();
      planifierFait();
    });
    caseMuet.addEventListener('change', () => {
      reglages.muet = caseMuet.checked;
      enregistrer();
    });
    languette.addEventListener('click', () => {
      reglages.reduit = false;
      enregistrer();
      chat.focus();
    });

    /* ---------- clavier : Échap ferme tout ---------- */
    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      if (!panneau.hidden) { ouvrirReglages(false); btnReglages.focus(); return; }
      if (!pelote.hidden) { rangerPelote(); return; }
      if (!bulle.hidden) fermerBulle();
    });

    /* ---------- mode Clippy : il commente chaque clic ---------- */
    document.addEventListener('click', (e) => {
      if (reglages.niveau !== CLIPPY) return;
      if (racine.contains(e.target) || pelote.contains(e.target)) return;
      if (Date.now() - dernierClippy < 2500) return;
      dernierClippy = Date.now();
      const liste = textes.clippy;
      dire(liste[Math.floor(Math.random() * liste.length)], { importance: 'faible' });
    }, true);

    /* ---------- inactivité ---------- */
    function activite() {
      if (etat === 'envole') return;
      if (etat === 'endormi') {
        etat = 'normal';
        majPose();
        dire(textes.reveil, { importance: 'faible' });
        planifierFait();
      }
      clearTimeout(timerSommeil);
      timerSommeil = setTimeout(endormir, DELAI_SOMMEIL);
    }
    function endormir() {
      if (etat !== 'normal') { timerSommeil = setTimeout(endormir, DELAI_SOMMEIL); return; }
      fermerBulle();
      clearTimeout(timerFait);
      changerEtat('endormi');
    }
    ['pointermove', 'pointerdown', 'keydown', 'wheel', 'touchstart'].forEach((t) =>
      document.addEventListener(t, activite, { passive: true }));

    mqMouvement.addEventListener('change', majPose);

    /* ---------- envol (explosion) ---------- */
    function envoler() {
      if (etat === 'envole') return;
      clearTimeout(timerFait);
      clearTimeout(timerSommeil);
      clearTimeout(timerEtat);
      rangerPelote();
      ouvrirReglages(false);
      fermerBulle();
      etat = 'envole';
      majPose();
      if (reglages.reduit) return;
      racine.classList.add('is-envol');
      chat.tabIndex = -1;
      racine.setAttribute('aria-hidden', 'true');
    }

    /* ---------- démarrage ---------- */
    majReglages();
    majPose();
    planifierFait();
    timerSommeil = setTimeout(endormir, DELAI_SOMMEIL);

    return {
      dire,
      direFunFact,
      envoler,
      poser: (pose, duree) => changerEtat(pose, duree),
      get etat() { return etat; }
    };
  }

  window.Chatpristi = { demarrer };
})();
