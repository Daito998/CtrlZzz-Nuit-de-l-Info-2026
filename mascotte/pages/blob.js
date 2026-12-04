'use strict';

(function () {
  const chatpristi = window.Chatpristi.demarrer({
    pose: 'assis',
    poseParle: 'parle',
    marche: true,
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

  /* le blob sort de sa boîte : s'il touche Chatpristi, le chat devient jaune */
  const DUREE_JAUNE = 30000;
  let jauneJusqua = 0;
  function guetterBlob() {
    const blob = window.blobRoom;
    // un sucre posé à ses pieds : il attend que le blob vienne le chercher
    if (blob) {
      for (const p of blob.sucresHorsBoite()) {
        if (chatpristi.surLeChat(p.x, p.y, 60)) { chatpristi.immobiliser(1500); break; }
      }
    }
    if (blob && Date.now() > jauneJusqua) {
      for (const p of blob.particulesHorsBoite()) {
        if (!chatpristi.surLeChat(p.x, p.y, 0)) continue;
        if (chatpristi.jaunir(DUREE_JAUNE)) {
          jauneJusqua = Date.now() + DUREE_JAUNE;
          chatpristi.dire("Le blob m’a touché. Me voilà aussi jaune que lui.", { importance: 'importante' });
        }
        break;
      }
    }
    requestAnimationFrame(guetterBlob);
  }
  requestAnimationFrame(guetterBlob);

  /* clic sur le chat avec le sac en main : le sucre tombe devant lui, le blob viendra le chercher */
  document.addEventListener('click', (e) => {
    if (!document.body.classList.contains('has-sugar')) return;
    const cible = e.target.closest('.cp-chat');
    if (!cible || !window.blobRoom) return;
    e.stopPropagation();
    e.preventDefault();
    const r = cible.getBoundingClientRect();
    chatpristi.immobiliser(10000);   // il attend le blob
    window.blobRoom.deposerPage(r.left + r.width / 2, r.top + r.height / 2);
  }, true);
})();
