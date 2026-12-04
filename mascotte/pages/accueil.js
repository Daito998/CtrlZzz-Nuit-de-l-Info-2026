'use strict';

/* Accueil (hub 3D) : Chatpristi présente le musée en quelques bulles rapides. */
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

  /* présentation express : une bulle courte toutes les ~3,5 s */
  const PRESENTATION = [
    'Bienvenue au Musée Temporel ! Moi, c’est Chatpristi, ton guide.',
    'Ici, on expose 40 ans de réussites de l’Humanité : de 2006 à aujourd’hui… et jusqu’en 2046.',
    'Le but : te donner envie de construire le futur. Attention, certaines œuvres sont des souvenirs du futur !',
    'Ce musée a été imaginé par l’équipe Ctrl Zzz pour la Nuit de l’Info 2026.',
    'Utilise Suivant et Précédent, puis clique sur un tableau pour entrer dans une salle.'
  ];
  const DUREE_BULLE = 3500;

  PRESENTATION.forEach((phrase, i) => {
    setTimeout(() => chatpristi.dire(phrase, { duree: DUREE_BULLE - 200 }), 800 + i * DUREE_BULLE);
  });
})();
