/* Faufil : l'accueil. Patrons mis en avant et petit calculateur d'essai. */
(function () {
  'use strict';
  var FF = window.FF, $ = FF.$;
  document.addEventListener('DOMContentLoaded', function () {
    var g = $('#accueil-grille');
    ['canut', 'saone', 'bellecour', 'fourviere'].forEach(function (id) { g.appendChild(FF.carte(FF.patron(id))); });
    var f = $('#essai'), st = $('#essai-taille'), sl = $('#essai-laize'), sp = $('#essai-patron');
    FF.PATRONS.forEach(function (p) { sp.insertAdjacentHTML('beforeend', '<option value="' + p.id + '">' + FF.esc(p.genre + ' ' + p.nom) + '</option>'); });
    FF.TAILLES.forEach(function (t) { st.insertAdjacentHTML('beforeend', '<option' + (t.t === 38 ? ' selected' : '') + '>' + t.t + '</option>'); });
    FF.LAIZES.forEach(function (l) { sl.insertAdjacentHTML('beforeend', '<option value="' + l + '"' + (l === 140 ? ' selected' : '') + '>' + l + ' cm</option>'); });
    function maj() {
      var c = FF.calcul(sp.value, { taille: +st.value, long: false, manches: true, laize: +sl.value });
      $('#essai-nb').textContent = FF.metres(c.metres);
      $('#essai-txt').textContent = c.patron.genre + ' ' + c.patron.nom + ', ' + FF.nomVersion(c.patron, c.o).toLowerCase() + ', taille ' + c.taille.t + '.';
      $('#essai-plan').innerHTML = FF.planDeCoupe(c);
      $('#essai-lien').href = 'produit.html?p=' + c.patron.id;
    }
    f.addEventListener('change', maj);
    f.addEventListener('submit', function (e) { e.preventDefault(); });
    maj();
    FF.observer(document);
  });
})();
