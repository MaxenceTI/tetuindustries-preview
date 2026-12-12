/* Espace client (démonstration) : exécuté avant l'affichage.
   Signale que JavaScript est actif et applique la phase de la démonstration (avant ou après la mise en ligne). */
(function () {
  var racine = document.documentElement;
  var CLE = 'ti-espace-demo';
  var fixe = racine.getAttribute('data-fixe');
  var phase = fixe === 'apres' ? 'apres' : 'avant';
  racine.className += ' js';
  try {
    var etat = JSON.parse(sessionStorage.getItem(CLE) || '{}') || {};
    if (fixe === 'apres' && etat.phase !== 'apres') {
      etat.phase = 'apres';
      sessionStorage.setItem(CLE, JSON.stringify(etat));
    }
    if (etat.phase === 'apres') phase = 'apres';
    /* Avancement et Contenus n'existent que pendant le projet : après la mise en ligne, on ouvre « Ma boutique ». */
    if (fixe === 'avant' && phase === 'apres') location.replace('boutique.html');
  } catch (e) { /* stockage indisponible : la démonstration reste sur son état de départ */ }
  racine.setAttribute('data-phase', phase);
})();
