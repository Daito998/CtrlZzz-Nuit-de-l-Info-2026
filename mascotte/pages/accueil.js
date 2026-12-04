'use strict';

(function () {
  const chatpristi = window.Chatpristi.demarrer({
    pose: 'assis',
    poseParle: 'parle',
    marche: true,
    funFacts: [
      'Envie de mettre la main à la pâte ? Dans la Blob Room, tu peux nourrir le blob.',
      'Si tu as un creux, le grille-pain du musée te prépare une tartine avec un portrait.',
      'La Fusion Room te laisse essayer de faire fusionner deux noyaux. Surveille bien la température !',
      "Dans l’AI Room, tu peux parler à l’IA exposée. Moi, je préfère les caresses aux questions."
    ]
  });

  setTimeout(() => {
    chatpristi.dire("Bienvenue au Musée Temporel ! Moi, c’est Chatpristi. Choisis une salle pour commencer la visite.");
  }, 1200);
})();
