/* Pignon : le comparateur.
   Deux ou trois modèles côte à côte, dans la composition que nous présentons.
   Chaque ligne sait si ses valeurs diffèrent ; les meilleures valeurs chiffrées sont signalées. */
(function () {
  'use strict';
  var P = window.Pignon, $ = P.$, $$ = P.$$;
  var MAX = 3;

  function init() {
    var zone = $('#comparaison'), choixEl = $('#cmp-choix'), bascule = $('#cmp-diff');
    if (!zone) return;
    var q = P.depuisURL(location.search).q;
    var choix = (q.m ? q.m.split(',') : P.memo.lire('comparer', [])).filter(function (id, i, t) { return P.existe(P.MODELES, id) && t.indexOf(id) === i; }).slice(0, MAX);
    if (choix.length < 2) choix = ['faubourg', 'navette', 'etape'];

    function lignes(sel) {
      var d = sel.map(function (m) { var c = P.composition(m.id); return { m: m, c: c, ch: P.chiffrer(c), g: P.geometrie(c), tr: P.transmission(c.tr), gu: P.guidon(c.g) }; });
      function rang(titre, valeurs, o) {
        o = o || {};
        var brut = valeurs.map(function (v) { return v.cle !== undefined ? v.cle : v.html; });
        var diff = brut.some(function (b) { return b !== brut[0]; });
        var mieux = -1;
        if (o.mieux && diff) {
          var nums = valeurs.map(function (v) { return v.cle; });
          var cible = o.mieux === 'min' ? Math.min.apply(null, nums) : Math.max.apply(null, nums);
          if (nums.filter(function (n) { return n === cible; }).length === 1) mieux = nums.indexOf(cible);
        }
        return '<tr class="' + (diff ? 'est-different' : 'est-pareil') + '"><th scope="row">' + titre + (diff ? '<span class="sr"> (diffère)</span>' : '') + '</th>'
          + valeurs.map(function (v, i) {
            return '<td' + (i === mieux ? ' class="est-mieux"' : '') + '>' + v.html + (i === mieux ? '<span class="mieux">' + o.etiquette + '</span>' : '') + '</td>';
          }).join('') + '</tr>';
      }
      var chiffre = function (t, petit) { return '<span class="chiffre">' + t + '</span>' + (petit ? '<small>' + petit + '</small>' : ''); };
      return rang('Usage', d.map(function (x) { return { html: P.esc(x.m.usage) }; }))
        + rang('Terrain', d.map(function (x) { return { html: P.esc(x.m.terrain) }; }))
        + rang('Distance', d.map(function (x) { return { html: P.esc(x.m.distance) }; }))
        + rang('Position', d.map(function (x) { return { html: P.esc(x.gu.position) + '<small>Guidon ' + P.esc(x.gu.nom.toLowerCase()) + '</small>' }; }))
        + rang('Cadre', d.map(function (x) { return { html: (x.m.cadre === 'ouvert' ? 'Acier, ouvert' : 'Acier, fermé') + '<small>S’enjambe à ' + P.cm(x.g.enj / 10) + ' en taille M</small>' }; }))
        + rang('Pneus', d.map(function (x) { return { cle: x.m.pneu + (x.m.flanc ? 'f' : ''), html: chiffre(x.m.pneu + '\u00a0mm', x.m.flanc ? 'Flancs beiges' : 'Flancs noirs') }; }))
        + rang('Vitesses', d.map(function (x) { return { cle: x.tr.id, html: chiffre(String(x.tr.vitesses), P.esc(x.tr.nom)) }; }))
        + rang('Poids', d.map(function (x) { return { cle: x.ch.poids, html: chiffre(P.kg(x.ch.poids)) }; }), { mieux: 'min', etiquette: 'Le plus léger' })
        + rang('Charge au porte-bagages', d.map(function (x) { return { cle: x.m.charge, html: chiffre(x.m.charge + '\u00a0kg') }; }), { mieux: 'max', etiquette: 'Porte le plus' })
        + rang('Équipement', d.map(function (x) {
          return { html: '<ul class="cmp__equip">' + P.OPTIONS.map(function (o) {
            var a = x.c.o.indexOf(o.id) > -1;
            return '<li' + (a ? '' : ' class="sans"') + '>' + (a ? '' : '<span class="sr">Sans </span>') + P.esc(a ? o.nom : o.nom.toLowerCase()) + (a ? '' : ' en option') + '</li>';
          }).join('') + '</ul>' };
        }))
        + rang('Assemblage', d.map(function (x) { return { cle: x.ch.jours, html: chiffre(x.ch.jours + '\u00a0jours', 'ouvrés') }; }), { mieux: 'min', etiquette: 'Le plus rapide' })
        + rang('Prix de départ', d.map(function (x) { return { cle: x.m.prix, html: chiffre(P.euros(x.m.prix), 'Mono-vitesse, sans option') }; }), { mieux: 'min', etiquette: 'Le moins cher' })
        + rang('Prix tel que dessiné', d.map(function (x) { return { cle: x.ch.prix, html: chiffre(P.euros(x.ch.prix), 'Ou 4 fois ' + P.euros(P.echeancier(x.ch.prix, 4).mensualite, true)) }; }));
    }

    function rendre() {
      choixEl.innerHTML = '<p class="cmp-choix__lib" id="cmp-lib">Choisissez deux ou trois modèles.</p>' + P.MODELES.map(function (m) {
        var pris = choix.indexOf(m.id) > -1;
        return '<button type="button" class="coche" data-modele="' + m.id + '" aria-pressed="' + pris + '"' + (!pris && choix.length >= MAX ? ' disabled' : '') + '>' + P.esc(m.nom) + '</button>';
      }).join('');
      P.memo.ecrire('comparer', choix);
      try { history.replaceState(null, '', '?m=' + choix.join(',')); } catch (err) { /* adresse locale */ }
      if (choix.length < 2) {
        zone.innerHTML = '<p class="cmp-vide">Il faut au moins deux modèles pour comparer. Ajoutez-en un ci-dessus.</p>';
        return;
      }
      var sel = choix.map(P.modele);
      zone.innerHTML = '<table class="cmp' + (bascule.checked ? ' que-differences' : '') + '" style="--n:' + sel.length + '">'
        + '<caption class="sr">Comparaison de ' + P.liste(sel.map(function (m) { return P.le(m); })) + '</caption>'
        + '<colgroup><col class="cmp__c0">' + sel.map(function () { return '<col>'; }).join('') + '</colgroup>'
        + '<thead><tr><th scope="col">Dans la composition que nous présentons. Tout reste modifiable.</th>'
        + sel.map(function (m) {
          return '<th scope="col"><div class="cmp__modele"><svg role="img" aria-label="' + P.esc(P.decrire(P.composition(m.id))) + '" data-velo="' + m.id + '"></svg>'
            + '<p class="cmp__nom">' + P.esc(m.nom) + '</p><p class="cmp__usage">' + P.esc(m.accroche) + '</p>'
            + '<a class="btn btn--petit" href="produit.html?modele=' + m.id + '">Composer<span class="sr"> ' + P.esc(P.le(m)) + '</span>' + P.FLECHE + '</a></div></th>';
        }).join('') + '</tr></thead><tbody>' + lignes(sel) + '</tbody></table>';
      $$('[data-velo]', zone).forEach(function (svg) {
        P.dessiner(svg, P.composition(svg.getAttribute('data-velo')), { mini: window.innerWidth < 760 });
        P.rouler(svg);
      });
    }

    choixEl.addEventListener('click', function (e) {
      var b = e.target.closest('[data-modele]'); if (!b) return;
      var id = b.getAttribute('data-modele'), i = choix.indexOf(id);
      if (i > -1) choix.splice(i, 1); else if (choix.length < MAX) choix.push(id);
      choix = P.MODELES.map(function (m) { return m.id; }).filter(function (x) { return choix.indexOf(x) > -1; });
      rendre();
      var re = choixEl.querySelector('[data-modele="' + id + '"]'); if (re) re.focus();
    });
    bascule.addEventListener('change', function () {
      var t = $('.cmp', zone); if (t) t.classList.toggle('que-differences', bascule.checked);
    });
    rendre();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
