/* ==========================================================================
   bas3.js — la barre « apres » se replie quand on descend dans le faux ecran
   Meme geste que sur ordinateur : la deuxieme ligne se range, le bouton
   prend la place. Rien ne disparait sans revenir au premier geste vers le haut.
   ========================================================================== */
(function () {
  'use strict';

  var barre = document.querySelector('[data-n5]');
  if (!barre) { return; }

  var ecran = barre.parentElement;
  var corps = ecran ? ecran.querySelector('.tel-corps') : null;
  if (!corps) { return; }

  var SEUIL = 40;      /* au-dela, on considere que la lecture a commence */
  var dernier = 0;

  function suivre() {
    var y = corps.scrollTop;

    if (y <= SEUIL) {
      /* en haut de page, la barre est toujours deployee */
      barre.classList.remove('est-lue');
    } else if (y > dernier + 4) {
      /* on descend : on range la deuxieme ligne */
      barre.classList.add('est-lue');
    } else if (y < dernier - 4) {
      /* le moindre geste vers le haut la ramene */
      barre.classList.remove('est-lue');
    }

    dernier = y;
  }

  corps.addEventListener('scroll', suivre, { passive: true });
})();
