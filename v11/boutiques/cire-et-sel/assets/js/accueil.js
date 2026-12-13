/* =========================================================================
   Cire et Sel : accueil. Le guide « Quelle senteur pour quelle pièce ? »
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS, $ = CS.$;
  var form = $('[data-guide]'), zone = $('[data-guide-resultat]');
  if (!form || !zone) return;
  var MOTS = { discrete: 'discrète', presente: 'présente', enveloppante: 'enveloppante' };

  function lire(nom) { var el = form.querySelector('input[name="' + nom + '"]:checked'); return el ? el.value : ''; }
  function convient(b, pres) {
    return pres === 'toutes' || (pres === 'discrete' && b.intensite <= 2) || (pres === 'presente' && b.intensite === 3) || (pres === 'enveloppante' && b.intensite >= 4);
  }
  function dessiner() {
    var piece = lire('piece'), pres = lire('presence'), p = CS.pieces[piece];
    var liste = CS.bougies.filter(function (b) { return b.pieces.indexOf(piece) >= 0; });
    var choix = liste.filter(function (b) { return convient(b, pres); }), note = '';
    if (!choix.length) {
      choix = liste;
      note = 'Aucune senteur ' + MOTS[pres] + ' dans nos choix pour cette pièce. Voici celles que nous y allumons.';
    }
    zone.innerHTML =
      '<div class="guide__tete"><p class="guide__mot">' + p.mot + '</p>' +
      '<p class="guide__compte">' + p.nom + '\u00a0: ' + CS.pluriel(choix.length, 'bougie', 'bougies') + '</p></div>' +
      (note ? '<p class="guide__note">' + note + '</p>' : '') +
      '<div class="grille grille--guide">' + choix.map(function (b) { return CS.carteBougie(b); }).join('') + '</div>';
  }
  form.addEventListener('change', dessiner);
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  dessiner();
})();
