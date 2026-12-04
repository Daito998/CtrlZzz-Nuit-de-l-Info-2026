'use strict';

(function () {
  const chatpristi = window.Chatpristi.demarrer({
    pose: 'assis',
    poseParle: 'parle',
    marche: true,
    funFacts: [
      "Le cartel indique les matériaux de cette œuvre : inox et pain de mie.",
      "Chaque portrait est grillé sur une tartine. Regarde bien quand elle sort de la fente.",
      "Le grille-pain a plusieurs portraits en réserve. Relance-le pour voir qui sortira."
    ]
  });

  const accueil = setTimeout(() => {
    chatpristi.dire("Clique sur le grille-pain pour faire apparaître un portrait grillé.");
  }, 1200);

  const annonce = document.getElementById('annonce');
  const premiereTartine = new MutationObserver(() => {
    if (!annonce.textContent) return;
    premiereTartine.disconnect();
    clearTimeout(accueil);
    chatpristi.dire("Voilà ta première tartine ! À ton avis, qui sera sur la suivante ?");
  });
  premiereTartine.observe(annonce, { childList: true });
})();
