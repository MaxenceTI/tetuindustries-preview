/* Névé, le matériel : filtres par activité, par niveau et par taille disponible. */
(function () {
  'use strict';
  var NV = window.NV, $ = NV.$, $$ = NV.$$;
  var grille = $('#cat-grille'), compteur = $('#cat-nombre'), vide = $('#cat-vide'), eff = $('#effacer');
  var etat = { activite: '', niveau: 0, taille: '' };
  var q = NV.params();
  if (q.activite && NV.de(NV.ACTIVITES, q.activite)) etat.activite = q.activite;
  if (+q.niveau >= 1 && +q.niveau <= 3) etat.niveau = +q.niveau;

  var zA = $('[data-filtre="activite"]'), zN = $('[data-filtre="niveau"]'), zT = $('#f-taille');
  NV.ACTIVITES.forEach(function (a) {
    zA.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + a.id + '" aria-pressed="false">' + NV.pictoActivite(a.id) + a.court + '</button>');
  });
  NV.NIVEAUX.forEach(function (x) {
    zN.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + x.n + '" aria-pressed="false">' + x.nom + '</button>');
  });

  /* Les tailles réellement en atelier, groupées par famille. */
  var GROUPES = [
    { fam: 'skis', nom: 'Longueur de ski' },
    { fam: 'chaussures', nom: 'Pointure' },
    { fam: 'batons', nom: 'Longueur de bâton' },
    { fam: 'casque', nom: 'Tour de tête' },
    { fam: 'raquettes', nom: 'Tamis de raquette' }
  ];
  var h = '<option value="">Toutes les tailles</option>';
  GROUPES.forEach(function (g) {
    var vals = {}, l = [];
    NV.MATERIEL.forEach(function (a) {
      if (a.famille !== g.fam) return;
      a.tailles.forEach(function (t) { if (t.v && !vals[t.v]) { vals[t.v] = t.l; l.push(t.v); } });
    });
    if (!l.length) return;
    l.sort(function (x, y) { return x - y; });
    h += '<optgroup label="' + g.nom + '">';
    l.forEach(function (v) { h += '<option value="' + g.fam + '|' + v + '">' + vals[v] + '</option>'; });
    h += '</optgroup>';
  });
  zT.innerHTML = h;

  var cartes = NV.MATERIEL.map(function (a, i) { var c = NV.carteArticle(a, i); grille.appendChild(c); return { a: a, el: c }; });

  function ecrireAdresse() {
    var p = [];
    if (etat.activite) p.push('activite=' + etat.activite);
    if (etat.niveau) p.push('niveau=' + etat.niveau);
    try { history.replaceState(null, '', location.pathname + (p.length ? '?' + p.join('&') : '')); } catch (e) { /* ouvert en fichier local */ }
  }
  function tailleOk(a) {
    if (!etat.taille) return true;
    var p = etat.taille.split('|');
    if (a.famille !== p[0]) return false;
    return a.tailles.some(function (t) { return String(t.v) === p[1]; });
  }
  function peindre() {
    var n = 0;
    cartes.forEach(function (c) {
      var a = c.a;
      var ok = (!etat.activite || a.cats.indexOf(etat.activite) >= 0)
        && (!etat.niveau || NV.pourNiveau(a, etat.niveau))
        && tailleOk(a);
      c.el.hidden = !ok; if (ok) n++;
    });
    $$('.puce', zA).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === etat.activite ? 'true' : 'false'); });
    $$('.puce', zN).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-v') === etat.niveau ? 'true' : 'false'); });
    zT.value = etat.taille;
    var actif = !!(etat.activite || etat.niveau || etat.taille);
    compteur.textContent = n === 0 ? 'Aucune référence' : n + (n > 1 ? ' références' : ' référence') + (actif ? ' sur ' + NV.MATERIEL.length : '');
    eff.hidden = !actif; vide.hidden = n > 0; grille.hidden = n === 0;
    ecrireAdresse();
    NV.observer(grille);
  }
  zA.addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; var v = b.getAttribute('data-v'); etat.activite = etat.activite === v ? '' : v; peindre(); });
  zN.addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; var v = +b.getAttribute('data-v'); etat.niveau = etat.niveau === v ? 0 : v; peindre(); });
  zT.addEventListener('change', function () { etat.taille = zT.value; peindre(); });
  function effacer() { etat = { activite: '', niveau: 0, taille: '' }; peindre(); }
  eff.addEventListener('click', function () { effacer(); zA.querySelector('.puce').focus(); });

  peindre();
})();
