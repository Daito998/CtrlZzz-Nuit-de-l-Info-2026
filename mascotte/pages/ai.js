'use strict';

(function () {
  const chatpristi = window.Chatpristi.demarrer({
    pose: 'assis',
    poseParle: 'parle',
    marche: true,
    funFacts: [
      "Sur l’affiche, le personnage qui tient un clavier lève les yeux vers un aigle à deux têtes.",
      "Le cartel met côte à côte les promesses de l’IA et leurs coûts.",
      "Surveille la jauge de charge GPU dans le dialogue. Elle monte à mesure que tu poses des questions."
    ]
  });

  const room = document.getElementById('room');
  const accueil = setTimeout(() => {
    chatpristi.dire(room.classList.contains('is-broken')
      ? "L’IA est hors service. Son écran donne accès à son dernier message."
      : "Regarde l’affiche, puis essaie le bouton « Parler à l’IA » sur le socle.");
  }, 1200);

  let enPanne = room.classList.contains('is-broken');
  new MutationObserver(() => {
    const panne = room.classList.contains('is-broken');
    if (panne && !enPanne) {
      clearTimeout(accueil);
      chatpristi.dire("L’IA a laissé un fragment dans son dernier message. Lis-le avant de redémarrer.");
    }
    enPanne = panne;
  }).observe(room, { attributes: true, attributeFilter: ['class'] });
})();
