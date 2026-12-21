/* Sous Cloche : la cave. Filtres par lait et par caractère, cumulables. */
(function () {
  'use strict';
  var SC = window.SC, $ = SC.$, $$ = SC.$$, esc = SC.esc;
  var choix = { lait: '', caractere: '' };
  document.addEventListener('DOMContentLoaded', function () {
    var grille = $('#cave-grille'), nb = $('#cave-nombre'), vide = $('#cave-vide'), effacer = $('#effacer');
    [['lait', SC.LAITS], ['caractere', SC.CARACTERES]].forEach(function (x) {
      var k = x[0], z = $('[data-filtre="' + k + '"]'), v = SC.param(k);
      if (x[1][v]) choix[k] = v;
      var h = '<button type="button" class="puce" data-v="" aria-pressed="false">Tous</button>';
      Object.keys(x[1]).forEach(function (id) {
        var n = SC.FROMAGES.filter(function (f) { return f[k] === id; }).length;
        h += '<button type="button" class="puce" data-v="' + id + '" aria-pressed="false">' + esc(x[1][id].nom) + '<span class="mono" aria-hidden="true">' + n + '</span></button>';
      });
      z.innerHTML = h;
      z.addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; choix[k] = b.getAttribute('data-v'); peindre(); });
    });
    function vider() { choix.lait = ''; choix.caractere = ''; peindre(); }
    effacer.addEventListener('click', vider); $('#effacer-2').addEventListener('click', function () { vider(); $('[data-filtre="lait"] .puce').focus(); });
    function peindre() {
      $$('[data-filtre]').forEach(function (z) { var k = z.getAttribute('data-filtre'); $$('.puce', z).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === choix[k] ? 'true' : 'false'); }); });
      var l = SC.FROMAGES.filter(function (f) { return (!choix.lait || f.lait === choix.lait) && (!choix.caractere || f.caractere === choix.caractere); });
      grille.innerHTML = '';
      l.forEach(function (f) { grille.appendChild(SC.carte(f)); });
      var filtre = choix.lait || choix.caractere;
      nb.textContent = l.length + (l.length > 1 ? ' fromages' : ' fromage') + (filtre ? '\u00a0: ' + [choix.lait && 'lait ' + SC.LAITS[choix.lait].de, choix.caractere && SC.CARACTERES[choix.caractere].nom.toLowerCase()].filter(Boolean).join(', ') : ' à la coupe');
      vide.hidden = l.length > 0; grille.hidden = !l.length; effacer.hidden = !filtre;
      SC.observer(grille);
    }
    peindre();
  });
})();
