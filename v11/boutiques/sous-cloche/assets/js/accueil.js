/* Sous Cloche : l'accueil. La sélection de la semaine et l'état des deux boutiques. */
(function () {
  'use strict';
  var SC = window.SC, $ = SC.$, esc = SC.esc;
  document.addEventListener('DOMContentLoaded', function () {
    var g = $('#selection');
    $('#hero-cloche').innerHTML = SC.cloche();
    ['grand-pre', 'cendree', 'nuage', 'caveau'].forEach(function (id) { g.appendChild(SC.carte(SC.fromage(id))); });
    var z = $('#boutiques-liste'), quand = SC.maintenant(), h = '';
    SC.BOUTIQUES.forEach(function (b) {
      var e = SC.etat(b.id, quand), pr = SC.premier(b.id, quand);
      h += '<article class="boutique" data-apparait><p class="mono boutique__etat' + (e.ouvert ? ' est-ouverte' : '') + '"><i aria-hidden="true"></i>' + (e.ouvert ? 'Ouverte' : 'Fermée') + ', ' + esc(e.txt) + '</p>'
        + '<h3>' + esc(b.nom) + '</h3><p class="boutique__adr">' + esc(b.adresse) + '<br>' + esc(b.ville) + '</p><p>' + esc(b.note) + ' ' + esc(b.acces) + '</p>'
        + '<dl class="horaires">' + b.lignes.map(function (l) { return '<div><dt>' + esc(l[0]) + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl>'
        + '<p class="boutique__pr"><span class="mono">Premier retrait possible</span><b>' + esc(SC.direCreneau(pr)) + '</b></p>'
        + '<a class="btn btn--trait" href="retrait.html?b=' + b.id + '">Retirer ' + esc(b.aux) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></article>';
    });
    z.innerHTML = h;
    SC.observer(document);
  });
})();
