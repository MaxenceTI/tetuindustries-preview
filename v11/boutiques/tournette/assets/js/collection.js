/* =========================================================================
   Tournette : tous les ateliers
   Filtres par niveau, durée, jour et budget, tri, adresse partageable.
   ========================================================================= */
(function () {
  'use strict';
  var T = window.TRN, $ = T.$, $$ = T.$$;
  var grille = $('[data-grille]'); if (!grille) return;
  var resultats = $('[data-resultats]'), effacer = $('[data-effacer]'), tri = $('[data-tri]');
  var bascule = $('.filtres__bascule'), pastille = $('[data-filtres-n]');
  var GROUPES = ['niveau', 'duree', 'jour', 'budget'];
  var etat = { niveau: [], duree: [], jour: [], budget: [], tri: 'date' };

  /* État initial lu dans l'adresse : collection.html?niveau=debutant&jour=6 */
  var params = new URLSearchParams(location.search);
  GROUPES.forEach(function (g) {
    var permis = $$('[data-groupe="' + g + '"] .puce').map(function (b) { return b.getAttribute('data-val'); });
    (params.get(g) || '').split(',').forEach(function (v) { if (v !== '' && permis.indexOf(v) >= 0 && etat[g].indexOf(v) < 0) etat[g].push(v); });
  });
  if (['date', 'prix', 'duree'].indexOf(params.get('tri')) >= 0) etat.tri = params.get('tri');
  tri.value = etat.tri;

  var bonVitrine = T.bonSVG({
    theme: 'faience', pour: 'Vous', de: 'quelqu’un qui vous connaît bien', message: 'Choisissez l’atelier et la date qui vous plaisent.',
    valeur: T.euros(65), sous: 'sur tous les ateliers', code: 'TRN-2HBM-8RWA', validite: 'Valable 12 mois', alt: 'Bon cadeau Tournette'
  });

  function actifs() { return GROUPES.reduce(function (n, g) { return n + etat[g].length; }, 0); }
  function filtre() {
    return { niveau: etat.niveau, duree: etat.duree, budget: etat.budget, jour: etat.jour.map(Number) };
  }
  function ecrireAdresse() {
    var q = [];
    GROUPES.forEach(function (g) { if (etat[g].length) q.push(g + '=' + etat[g].join(',')); });
    if (etat.tri !== 'date') q.push('tri=' + etat.tri);
    try { history.replaceState(null, '', location.pathname + (q.length ? '?' + q.join('&') : '')); } catch (e) { /* ouverture en fichier local */ }
  }

  function rendre(anime) {
    var f = filtre();
    $$('.puce').forEach(function (b) {
      var g = b.parentNode.getAttribute('data-groupe');
      b.setAttribute('aria-pressed', etat[g].indexOf(b.getAttribute('data-val')) >= 0 ? 'true' : 'false');
    });
    var liste = T.ATELIERS.filter(function (a) { return T.correspond(a, f); })
      .map(function (a) { return { a: a, c: T.prochain(a, { jours: f.jour }) }; });
    liste.sort(function (x, y) {
      if (etat.tri === 'prix') return x.a.prix - y.a.prix;
      if (etat.tri === 'duree') return (x.a.jours ? 9999 : x.a.duree) - (y.a.jours ? 9999 : y.a.duree);
      var kx = x.c ? x.c.date + x.c.h : '9', ky = y.c ? y.c.date + y.c.h : '9';
      return kx < ky ? -1 : kx > ky ? 1 : 0;
    });
    var nb = liste.length, n = actifs();
    if (!nb) {
      grille.innerHTML = '<div class="rien">' + T.dessin('bol') +
        '<h2 class="titre" style="font-size:1.7rem">Aucun atelier ne coche toutes ces cases.</h2>' +
        '<p>Retirez un critère, à commencer par le jour : la plupart des ateliers ont lieu deux fois par semaine.</p>' +
        '<button type="button" class="btn btn--clair" data-effacer-2>Effacer les filtres</button></div>';
    } else {
      grille.innerHTML = liste.map(function (x) { return T.carte(x.a, { jours: f.jour }); }).join('') +
        '<article class="carte carte--offrir"><div aria-hidden="true">' + bonVitrine + '</div>' +
        '<div><h3><a href="bon-cadeau.html">Vous hésitez ? Offrez le choix.</a></h3>' +
        '<p>Un bon cadeau du montant que vous voulez, valable douze mois sur tous les ateliers.</p>' +
        '<span class="lien">Composer un bon' + T.picto('fleche') + '</span></div></article>';
      if (anime) $$('.carte', grille).forEach(function (c, i) { c.classList.add('entre'); c.style.setProperty('--retard', (i * 0.05) + 's'); });
    }
    resultats.textContent = nb === 0 ? 'Aucun atelier' : (nb === 1 ? '1 atelier' : nb + ' ateliers') + (n ? ' sur ' + T.ATELIERS.length : '');
    effacer.hidden = !n;
    pastille.hidden = !n; pastille.textContent = n;
    ecrireAdresse();
  }

  $('[data-filtres]').addEventListener('click', function (e) {
    var b = e.target.closest('.puce'); if (!b) return;
    var g = b.parentNode.getAttribute('data-groupe'), v = b.getAttribute('data-val');
    var i = etat[g].indexOf(v);
    if (i >= 0) etat[g].splice(i, 1); else etat[g].push(v);
    rendre(true);
  });
  function toutEffacer() {
    GROUPES.forEach(function (g) { etat[g] = []; });
    rendre(true);
    var cible = bascule.offsetParent ? bascule : $('.puce'); if (cible) cible.focus();
  }
  effacer.addEventListener('click', toutEffacer);
  grille.addEventListener('click', function (e) { if (e.target.closest('[data-effacer-2]')) toutEffacer(); });
  tri.addEventListener('change', function () { etat.tri = tri.value; rendre(true); });
  bascule.addEventListener('click', function () {
    bascule.setAttribute('aria-expanded', bascule.getAttribute('aria-expanded') === 'true' ? 'false' : 'true');
  });
  if (actifs()) bascule.setAttribute('aria-expanded', 'true');

  rendre(false);
})();
