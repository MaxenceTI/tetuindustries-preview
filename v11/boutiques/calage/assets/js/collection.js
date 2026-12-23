/* =========================================================================
   Calage : catalogue. Filtres par famille, couleur et usage, recherche,
   tri. L'état est reflété dans l'adresse de la page.
   ========================================================================= */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var C = window.Calage, B = window.Boutique, $ = B.$, $$ = B.$$;
  var grille = $('[data-grille]'); if (!grille) return;
  var zone = $('[data-filtres]'), compte = $('[data-compte]'), actifs = $('[data-actifs]'), vide = $('[data-vide]'), tri = $('[data-tri]'), bouton = $('[data-filtres-btn]');
  var GROUPES = [
    { id: 'famille', nom: 'Famille', options: C.FAMILLES.map(function (f) { return { id: f.id, nom: f.nom }; }), test: function (m, v) { return m.famille === v; } },
    { id: 'usage', nom: 'Usage', options: C.USAGES, test: function (m, v) { return m.usages.indexOf(v) > -1; } },
    { id: 'couleur', nom: 'Couleur', options: [{ id: 'kraft', nom: 'Kraft brun' }, { id: 'blanc', nom: 'Blanc' }], test: function (m, v) { return (m.couleur === 'Blanc' ? 'blanc' : 'kraft') === v || (v === 'blanc' && m.formats.some(function (f) { return f.blanc; })); } }
  ];
  var etat = { famille: [], usage: [], couleur: [], q: '', tri: 'famille' };
  function norme(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, ''); }

  /* lecture de l'adresse */
  var qs = new URLSearchParams(location.search);
  GROUPES.forEach(function (g) {
    etat[g.id] = (qs.get(g.id) || '').split(',').filter(function (v) { return g.options.some(function (o) { return o.id === v; }); });
  });
  etat.q = (qs.get('q') || '').trim().slice(0, 60);
  if (qs.get('tri') && $('option[value="' + qs.get('tri').replace(/[^a-z]/g, '') + '"]', tri)) etat.tri = qs.get('tri');
  tri.value = etat.tri;

  function texte(m) { return norme([m.nom, m.court, C.famille(m.famille).nom, m.couleur, m.formats.map(function (f) { return f.ref + ' ' + f.label + ' ' + (f.note || ''); }).join(' ')].join(' ')); }
  var index = {}; C.MODELES.forEach(function (m) { index[m.id] = texte(m); });

  function passe(m, e) {
    var ok = GROUPES.every(function (g) { return !e[g.id].length || e[g.id].some(function (v) { return g.test(m, v); }); });
    if (ok && e.q) ok = norme(e.q).split(/\s+/).every(function (mot) { return index[m.id].indexOf(mot) > -1; });
    return ok;
  }
  function combien(g, v) {
    var e = { q: etat.q }; GROUPES.forEach(function (x) { e[x.id] = x.id === g.id ? [v] : etat[x.id]; });
    return C.MODELES.filter(function (m) { return passe(m, e); }).length;
  }
  function nbActifs() { return etat.famille.length + etat.usage.length + etat.couleur.length + (etat.q ? 1 : 0); }

  function dessinerFiltres() {
    zone.innerHTML = '<p class="filtres__tete"><span>Filtrer</span><button type="button" data-raz' + (nbActifs() ? '' : ' hidden') + '>Tout effacer</button></p>' +
      '<div class="filtres__champ"><div class="champ"><label for="cat-q">Référence ou mot-clé</label><input id="cat-q" type="search" value="' + B.esc(etat.q) + '" placeholder="BP-2014, kraft, A4…" autocomplete="off" data-q></div></div>' +
      GROUPES.map(function (g) {
        return '<fieldset><legend>' + g.nom + '</legend>' + g.options.map(function (o) {
          var n = combien(g, o.id), coche = etat[g.id].indexOf(o.id) > -1;
          return '<label class="coche' + (n ? '' : ' est-nul') + '"><input type="checkbox" data-groupe="' + g.id + '" value="' + o.id + '"' + (coche ? ' checked' : '') + (!n && !coche ? ' disabled' : '') + '><span>' + o.nom + '</span><span>' + n + '</span></label>';
        }).join('') + '</fieldset>';
      }).join('');
  }
  function majCompteurs() {
    $$('input[data-groupe]', zone).forEach(function (i) {
      var g = GROUPES.filter(function (x) { return x.id === i.getAttribute('data-groupe'); })[0], n = combien(g, i.value), l = i.closest('label');
      l.lastElementChild.textContent = n; l.classList.toggle('est-nul', !n); i.disabled = !n && !i.checked;
      i.checked = etat[g.id].indexOf(i.value) > -1;
    });
    $('[data-raz]', zone).hidden = !nbActifs();
  }
  function rendre() {
    var l = C.MODELES.filter(function (m) { return passe(m, etat); }), refs = 0;
    if (etat.tri === 'prix') l.sort(function (a, b) { return C.prixDepart(a) - C.prixDepart(b); });
    else if (etat.tri === 'formats') l.sort(function (a, b) { return b.formats.length - a.formats.length; });
    else if (etat.tri === 'nom') l.sort(function (a, b) { return a.court.localeCompare(b.court, 'fr'); });
    l.forEach(function (m) { refs += m.formats.length; });
    grille.innerHTML = l.map(B.carte).join('');
    grille.hidden = !l.length; vide.hidden = !!l.length;
    compte.innerHTML = '<b>' + l.length + ' modèle' + (l.length > 1 ? 's' : '') + '</b>, ' + refs + ' référence' + (refs > 1 ? 's' : '');
    /* filtres actifs */
    var h = '';
    GROUPES.forEach(function (g) { etat[g.id].forEach(function (v) { var o = g.options.filter(function (x) { return x.id === v; })[0]; h += '<button type="button" class="puce est-actif" data-retirer="' + g.id + ':' + v + '" aria-label="Retirer le filtre ' + o.nom + '">' + o.nom + B.ico('croix') + '</button>'; }); });
    if (etat.q) h += '<button type="button" class="puce est-actif" data-retirer="q" aria-label="Retirer la recherche">«\u00a0' + B.esc(etat.q) + '\u00a0»' + B.ico('croix') + '</button>';
    actifs.innerHTML = h;
    bouton.lastChild.textContent = 'Filtres' + (nbActifs() ? ' (' + nbActifs() + ')' : '');
    majCompteurs();
    /* adresse */
    var p = new URLSearchParams();
    GROUPES.forEach(function (g) { if (etat[g.id].length) p.set(g.id, etat[g.id].join(',')); });
    if (etat.q) p.set('q', etat.q);
    if (etat.tri !== 'famille') p.set('tri', etat.tri);
    var s = p.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s.replace(/%2C/g, ',') : '')); } catch (e) { /* file:// */ }
  }
  function raz() { etat.famille = []; etat.usage = []; etat.couleur = []; etat.q = ''; var q = $('[data-q]', zone); if (q) q.value = ''; rendre(); }

  dessinerFiltres(); rendre();

  zone.addEventListener('change', function (e) {
    var i = e.target; if (!i.hasAttribute('data-groupe')) return;
    var g = i.getAttribute('data-groupe'), k = etat[g].indexOf(i.value);
    if (i.checked && k < 0) etat[g].push(i.value); else if (!i.checked && k > -1) etat[g].splice(k, 1);
    rendre();
  });
  zone.addEventListener('input', function (e) { if (e.target.hasAttribute('data-q')) { etat.q = e.target.value.trim(); rendre(); } });
  tri.addEventListener('change', function () { etat.tri = tri.value; rendre(); });
  document.addEventListener('click', function (e) {
    var b;
    if (e.target.closest('[data-raz]')) { raz(); return; }
    if ((b = e.target.closest('[data-retirer]')) && actifs.contains(b)) {
      var v = b.getAttribute('data-retirer').split(':');
      if (v[0] === 'q') { etat.q = ''; $('[data-q]', zone).value = ''; } else etat[v[0]].splice(etat[v[0]].indexOf(v[1]), 1);
      rendre(); return;
    }
    if (e.target.closest('[data-filtres-btn]')) {
      var o = !zone.classList.contains('est-ouvert');
      zone.classList.toggle('est-ouvert', o); bouton.setAttribute('aria-expanded', o ? 'true' : 'false');
    }
  });
});
