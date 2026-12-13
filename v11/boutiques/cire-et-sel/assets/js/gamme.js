/* =========================================================================
   Cire et Sel : la gamme. Filtres par ambiance et par famille olfactive.
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS, $ = CS.$, $$ = CS.$$;
  var grille = $('[data-gamme]');
  if (!grille) return;
  var compte = $('[data-gamme-compte]'), vide = $('[data-gamme-vide]'), boutons = $$('[data-filtre]'), raz = $$('[data-gamme-raz]');
  var filtres = { ambiance: '', famille: '' };

  var params = new URLSearchParams(location.search);
  if (CS.ambiances[params.get('ambiance')]) filtres.ambiance = params.get('ambiance');
  if (CS.familles[params.get('famille')]) filtres.famille = params.get('famille');

  grille.innerHTML = CS.bougies.map(function (b) { return CS.carteBougie(b); }).join('');
  var cartes = $$('.carte', grille);

  function appliquer(anime) {
    var n = 0;
    cartes.forEach(function (c) {
      var b = CS.parId[c.getAttribute('data-id')];
      var ok = (!filtres.ambiance || b.ambiances.indexOf(filtres.ambiance) >= 0) && (!filtres.famille || b.famille === filtres.famille);
      c.hidden = !ok;
      c.classList.remove('est-entree');
      if (ok) { c.style.setProperty('--i', n); n++; }
    });
    if (anime) { void grille.offsetWidth; cartes.forEach(function (c) { if (!c.hidden) c.classList.add('est-entree'); }); }
    boutons.forEach(function (bt) { bt.setAttribute('aria-pressed', filtres[bt.getAttribute('data-filtre')] === bt.getAttribute('data-valeur') ? 'true' : 'false'); });
    var actif = !!(filtres.ambiance || filtres.famille);
    var bouts = [];
    if (filtres.ambiance) bouts.push(CS.ambiances[filtres.ambiance].toLowerCase());
    if (filtres.famille) bouts.push(CS.familles[filtres.famille].toLowerCase());
    compte.textContent = n ? CS.pluriel(n, 'bougie', 'bougies') + (actif ? '\u00a0: ' + bouts.join(', ') : ' dans la gamme') : 'Aucune bougie';
    vide.hidden = n > 0; grille.hidden = n === 0;
    raz.forEach(function (r) { if (!r.closest('[data-gamme-vide]')) r.hidden = !actif; });
    var q = new URLSearchParams();
    if (filtres.ambiance) q.set('ambiance', filtres.ambiance);
    if (filtres.famille) q.set('famille', filtres.famille);
    try { history.replaceState(null, '', location.pathname + (q.toString() ? '?' + q : '')); } catch (e) { /* fichier local */ }
  }
  boutons.forEach(function (bt) {
    bt.addEventListener('click', function () {
      var g = bt.getAttribute('data-filtre'), v = bt.getAttribute('data-valeur');
      filtres[g] = filtres[g] === v ? '' : v;
      appliquer(true);
    });
  });
  raz.forEach(function (r) { r.addEventListener('click', function () { filtres.ambiance = ''; filtres.famille = ''; appliquer(true); var t = boutons[0]; if (t) t.focus({ preventScroll: true }); }); });
  appliquer(false);
})();
