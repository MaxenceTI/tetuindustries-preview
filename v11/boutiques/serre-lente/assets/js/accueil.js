/* Serre Lente : l'accueil. Quatre plantes de l'herbier, une par situation. */
(function () {
  'use strict';
  var SL = window.SL, grille = SL.$('#accueil-grille');
  ['pilea', 'sanseviere', 'calathea', 'pothos'].forEach(function (id, i) { grille.appendChild(SL.carte(SL.plante(id), i)); });
})();
