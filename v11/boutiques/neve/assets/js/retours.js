/* Névé, retrait et retour : le calcul d'une prolongation.
   Seuls les jours ajoutés sont facturés, au palier de la nouvelle durée (même barème que la page Réserver). */
(function () {
  'use strict';
  var NV = window.NV, $ = NV.$, $$ = NV.$$, ESP = NV.ESP;
  var PACKS = [
    { nom: 'Pack première semaine', ids: NV.pack({ niveau: 1 }, 'ski') },
    { nom: 'Pack toutes pistes', ids: NV.pack({ niveau: 2 }, 'ski') },
    { nom: 'Pack grande descente', ids: NV.pack({ niveau: 3 }, 'ski') },
    { nom: 'Pack randonnée complet', ids: NV.pack({ niveau: 2 }, 'rando') },
    { nom: 'Pack raquettes', ids: NV.pack({ niveau: 2 }, 'raquettes') }
  ];
  var BORNES = { d: [1, 14], a: [1, 7], p: [1, 6] };
  var v = { d: 5, a: 2, p: 2 };
  var sel = $('#pr-pack');
  if (!sel) return;
  sel.innerHTML = PACKS.map(function (p, i) { return '<option value="' + i + '"' + (i === 1 ? ' selected' : '') + '>' + p.nom + '</option>'; }).join('');

  function prix(pk, n) { var t = 0; pk.ids.forEach(function (id) { t += NV.prixArt(NV.art(id), n); }); return Math.round(t * 100) / 100; }

  function peindre() {
    var pk = PACKS[+sel.value] || PACKS[1], n0 = v.d, n1 = v.d + v.a;
    var delta = Math.round((prix(pk, n1) - prix(pk, n0)) * v.p * 100) / 100;
    var pal0 = NV.palier(n0), pal1 = NV.palier(n1), i, h = '';
    $('#pr-d').textContent = v.d; $('#pr-a').textContent = v.a; $('#pr-p').textContent = v.p;
    $$('[data-pr]').forEach(function (b) {
      var k = b.getAttribute('data-pr'), s = +b.getAttribute('data-v');
      b.disabled = (s < 0 && v[k] <= BORNES[k][0]) || (s > 0 && v[k] >= BORNES[k][1]);
    });
    for (i = 0; i < n1; i++) h += '<span class="prolo__j' + (i >= n0 ? ' prolo__j--plus' : '') + '"></span>';
    $('#pr-jours').innerHTML = h;
    var tot = $('#pr-total'), det = $('#pr-detail'), note = $('#pr-note');
    if (delta > 0) {
      tot.innerHTML = '+' + ESP + NV.euros(delta);
      det.innerHTML = 'pour ' + NV.jours(v.a) + ' de plus' + (v.p > 1 ? ', ' + v.p + ' personnes' : '');
    } else {
      tot.innerHTML = NV.euros(0);
      det.innerHTML = 'à payer pour ' + NV.jours(v.a) + ' de plus';
    }
    var t = 'Nouvelle durée' + ESP + ': ' + NV.jours(n1) + ', palier ' + pal1.nom.toLowerCase() + '.';
    if (delta < 0) t += ' La semaine coûte moins cher que vos ' + NV.jours(n0) + ' réservés&nbsp;: nous appliquons le tarif semaine et vous rendons ' + NV.euros(-delta) + '.';
    else if (pal1 !== pal0) t += ' Toute la location passe à ce palier&nbsp;: les jours déjà réservés baissent aussi.';
    t += ' Retour le nouveau dernier jour, avant 19' + ESP + 'h.';
    note.innerHTML = t;
  }
  sel.addEventListener('change', peindre);
  $('#prolo').addEventListener('click', function (e) {
    var b = e.target.closest('[data-pr]'); if (!b || b.disabled) return;
    var k = b.getAttribute('data-pr');
    v[k] = Math.max(BORNES[k][0], Math.min(BORNES[k][1], v[k] + +b.getAttribute('data-v')));
    peindre();
  });
  peindre();
})();
