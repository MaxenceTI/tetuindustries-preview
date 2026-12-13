/* Faufil : la collection et ses filtres (niveau, type de vêtement). */
(function () {
  'use strict';
  var FF = window.FF, $ = FF.$, $$ = FF.$$;
  document.addEventListener('DOMContentLoaded', function () {
    var q = new URLSearchParams(location.search);
    var etat = { niveau: FF.NIVEAUX[q.get('niveau')] ? q.get('niveau') : '', type: FF.TYPES[q.get('type')] ? q.get('type') : '' };
    function puces(cle, ordre, noms) {
      var h = '<button type="button" class="filtre" data-v="" aria-pressed="false">Tous</button>';
      ordre.forEach(function (k) {
        var nb = FF.PATRONS.filter(function (p) { return p[cle] === k; }).length;
        h += '<button type="button" class="filtre" data-v="' + k + '" aria-pressed="false">' + (cle === 'niveau' ? FF.crans(noms[k].crans, 3) + noms[k].nom : noms[k]) + '<span class="filtre__n">' + nb + '</span></button>';
      });
      $('[data-filtre="' + cle + '"]').innerHTML = h;
    }
    puces('niveau', FF.ORDRE_NIVEAUX, FF.NIVEAUX);
    puces('type', FF.ORDRE_TYPES, FF.TYPES);
    var grille = $('#cat-grille'), vide = $('#cat-vide'), nombre = $('#cat-nombre');
    function peindre() {
      var l = FF.PATRONS.filter(function (p) { return (!etat.niveau || p.niveau === etat.niveau) && (!etat.type || p.type === etat.type); });
      grille.innerHTML = '';
      l.forEach(function (p) { grille.appendChild(FF.carte(p)); });
      vide.hidden = l.length > 0;
      nombre.textContent = l.length + (l.length > 1 ? ' patrons' : ' patron') + (etat.niveau || etat.type ? ' sur ' + FF.PATRONS.length : '');
      $$('[data-filtre]').forEach(function (g) {
        var cle = g.getAttribute('data-filtre');
        $$('.filtre', g).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === etat[cle] ? 'true' : 'false'); });
      });
      $('#effacer').hidden = !(etat.niveau || etat.type);
      FF.observer(grille);
      try { history.replaceState(null, '', location.pathname + (etat.niveau || etat.type ? '?' + (etat.niveau ? 'niveau=' + etat.niveau : '') + (etat.niveau && etat.type ? '&' : '') + (etat.type ? 'type=' + etat.type : '') : '')); } catch (e) { /* file:// */ }
    }
    $('.filtres').addEventListener('click', function (e) {
      var b = e.target.closest('.filtre'); if (!b) return;
      etat[b.parentNode.getAttribute('data-filtre')] = b.getAttribute('data-v');
      peindre();
    });
    function effacer() { etat.niveau = ''; etat.type = ''; peindre(); }
    $('#effacer').addEventListener('click', effacer);
    $('#effacer-2').addEventListener('click', effacer);
    peindre();
  });
})();
