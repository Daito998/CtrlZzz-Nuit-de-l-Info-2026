'use strict';

/* =========================================================
   Voiture Room : la vidéo boucle en silence.
   Mouvement réduit : pas de lecture automatique.
   Erreur de lecture : un message dans le cadre plutôt
   qu'un écran noir.
   ========================================================= */

const video = document.getElementById('video');
const erreur = document.getElementById('screen-error');

if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  video.removeAttribute('autoplay');
  video.pause();
}

video.addEventListener('error', () => {
  const code = video.error ? video.error.code : '?';
  erreur.textContent = `La vidéo ne peut pas être lue (code ${code}).`;
  erreur.hidden = false;
});
