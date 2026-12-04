'use strict';

(function () {
  const chatpristi = window.Chatpristi.demarrer({
    pose: 'hoverboard',
    funFacts: [
      "Le vrai nom du blob de cette salle est Physarum polycephalum.",
      "Le blob n’a pas de cerveau. Il arrive quand même à trouver sa nourriture.",
      "Le compteur du socle augmente quand le blob mange le sucre. Laisse-lui le temps de l’atteindre."
    ]
  });

  const accueil = setTimeout(() => {
    chatpristi.dire("Pour nourrir le blob, prends le sac de sucre et clique dans la boîte de Pétri.");
  }, 1200);

  const sac = document.getElementById('sugar-bag');
  const prise = new MutationObserver(() => {
    if (sac.getAttribute('aria-pressed') !== 'true') return;
    prise.disconnect();
    clearTimeout(accueil);
    chatpristi.dire("Au clavier, vise avec les flèches et dépose le sucre avec Entrée. Échap repose le sac.");
  });
  prise.observe(sac, { attributes: true, attributeFilter: ['aria-pressed'] });

  const compteur = document.getElementById('count');
  const repas = new MutationObserver(() => {
    if (compteur.textContent === '0') return;
    repas.disconnect();
    chatpristi.dire("Il a trouvé son premier morceau ! On dirait que je ne suis pas le seul gourmand ici.");
  });
  repas.observe(compteur, { childList: true });
})();
