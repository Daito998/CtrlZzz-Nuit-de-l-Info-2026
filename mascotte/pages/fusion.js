'use strict';

/* =========================================================
   Chatpristi dans la Fusion Room.
   Ce fichier n'appelle rien dans salles/fusion-room/script.js :
   il observe seulement le DOM de la salle (classes et texte du pupitre).
   ========================================================= */

(function () {
  const NBSP = ' ';

  /* ---------- textes (à relire par l'équipe) ---------- */
  const TEXTES = {
    accueil: `Salut, moi c'est Chatpristi. Ce réacteur, c'est un petit Soleil en bouteille. Je te raconte des trucs de temps en temps.`,
    accueilDejaFusionne: `Le réacteur tourne toujours. Joli travail, je ronronne de fierté.`,
    erreurDeuxNoyaux: `Clique sur deux atomes en orbite pour les mettre dans la chambre. Un clic sur un emplacement le vide.`,
    critique: `Relâche Chauffer${NBSP}: au-delà de 220${NBSP}millions de degrés, tout saute.`,
    reussite: `Fusion réussie. Deutérium et tritium, ça ronronne mieux que moi.`,
    panique: `Ça va sauter. Je prends mon hoverboard.`
  };

  const FUN_FACTS = [
    `Le 5${NBSP}décembre 2022, au NIF en Californie, une fusion a rendu plus d'énergie que les lasers ne lui en avaient donné${NBSP}: 3,15${NBSP}MJ sortis pour 2,05${NBSP}MJ envoyés.`,
    `En avril 2025, le NIF a fait encore mieux${NBSP}: 8,6${NBSP}MJ produits, environ quatre fois l'énergie des lasers.`,
    `192${NBSP}lasers convergent sur une bille de combustible plus petite qu'un grain de poivre.`,
    `Pour faire fusionner deutérium et tritium, il faut environ 150${NBSP}millions de degrés${NBSP}: dix fois le cœur du Soleil.`,
    `Le Soleil se contente de 15${NBSP}millions de degrés${NBSP}: sa gravité énorme serre les noyaux à notre place.`,
    `Le deutérium se trouve dans l'eau de mer${NBSP}: environ 33${NBSP}grammes par mètre cube.`,
    `Le tritium est rare et radioactif${NBSP}: les futurs réacteurs le fabriqueront eux-mêmes à partir de lithium.`,
    `Chaque fusion D${NBSP}+${NBSP}T libère 17,6${NBSP}MeV, emportés par un noyau d'hélium et un neutron très rapide.`,
    `«${NBSP}Tokamak${NBSP}» vient du russe${NBSP}: chambre toroïdale avec bobines magnétiques.`,
    `Dans un tokamak, le plasma ne touche jamais les parois${NBSP}: des champs magnétiques le tiennent en suspension.`,
    `ITER, le plus grand tokamak du monde, se construit à Cadarache, dans les Bouches-du-Rhône.`,
    `La fusion ne produit pas de déchets hautement radioactifs à vie longue, contrairement à la fission.`
  ];

  const CLIPPY = [
    `On dirait que tu essaies de faire fusionner des atomes. Tu veux de l'aide${NBSP}?`,
    `Tu as cliqué. Tu veux que je t'explique comment cliquer${NBSP}?`,
    `Je vois que tu chauffes un plasma. Tu as pensé à le chauffer${NBSP}?`,
    `Ce bouton a l'air important. Tu es sûr${NBSP}? Vraiment sûr${NBSP}?`
  ];

  /* ---------- démarrage ---------- */
  const chatpristi = window.Chatpristi.demarrer({
    pose: 'hoverboard',
    poseEnvol: 'hoverboard',
    funFacts: FUN_FACTS,
    textes: { clippy: CLIPPY }
  });

  const room = document.getElementById('room');
  const stage = document.getElementById('stage');
  const screen = document.getElementById('screen');
  if (!room || !stage || !screen) return;

  /* arrivée sur la page */
  setTimeout(() => {
    chatpristi.dire(room.classList.contains('fused') ? TEXTES.accueilDejaFusionne : TEXTES.accueil);
  }, 1200);

  /* suit l'ajout d'une classe sur un élément */
  function surClasse(el, classe, action) {
    let avant = el.classList.contains(classe);
    new MutationObserver(() => {
      const maintenant = el.classList.contains(classe);
      if (maintenant && !avant) action();
      avant = maintenant;
    }).observe(el, { attributes: true, attributeFilter: ['class'] });
  }

  /* erreur de saisie : « Il faut deux noyaux dans la chambre. » */
  let derniereErreur = 0;
  new MutationObserver(() => {
    if (!screen.textContent.includes('Il faut deux noyaux')) return;
    if (Date.now() - derniereErreur < 1500) return;
    derniereErreur = Date.now();
    chatpristi.dire(TEXTES.erreurDeuxNoyaux, { importance: 'importante' });
  }).observe(screen, { childList: true, subtree: true, characterData: true });

  /* prévention : température critique */
  surClasse(stage, 'is-very-hot', () => {
    chatpristi.dire(TEXTES.critique, { importance: 'importante' });
  });

  /* réussite */
  surClasse(room, 'fused', () => chatpristi.dire(TEXTES.reussite));

  /* explosion : panique pendant le compte à rebours, puis envol */
  surClasse(room, 'alarm', () => chatpristi.dire(TEXTES.panique, { importance: 'importante' }));
  surClasse(document.body, 'boom', () => chatpristi.envoler());
})();
