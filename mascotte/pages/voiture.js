'use strict';

(function () {
  const chatpristi = window.Chatpristi.demarrer({
    pose: 'assis',
    poseParle: 'parle',
    marche: true,
    funFacts: [
      "Le cartel rapproche les voitures propulsées de Rocket League du projet de Roadster à propulseurs.",
      "La vidéo tourne en boucle. Regarde où la voiture prend son élan avant d’entrer dans la boucle.",
      "Tu peux mettre la vidéo en pause avec les commandes du lecteur pour regarder un détail."
    ]
  });

  const video = document.getElementById('video');
  const signalerErreur = () => {
    chatpristi.dire("La vidéo ne se lance pas. Le cartel à côté du cadre raconte la même installation.", {
      importance: 'importante'
    });
  };
  const accueil = setTimeout(() => {
    if (video.error) signalerErreur();
    else chatpristi.dire("Regarde la voiture prendre son élan dans le cadre. Même avec mon hoverboard, je ne tenterais pas ça.");
  }, 1200);

  video.addEventListener('error', () => {
    clearTimeout(accueil);
    signalerErreur();
  });
})();
