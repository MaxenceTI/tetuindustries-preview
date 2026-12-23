/* Premier Tirage : le bon format au-dessus d'un meuble.
   Règle d'encadreur : l'ensemble couvre environ les deux tiers de la largeur du meuble,
   le bas des cadres à une vingtaine de centimètres au-dessus. Le dessin est à l'échelle. */
(function () {
  'use strict';
  var PT = window.PT, $ = PT.$;
  var form = $('[data-mur]'), dessin = $('#mur-dessin');
  if (!form || !dessin) return;
  var NB = ' ', CHENE = 1.8; /* baguette de 18 mm de chaque côté */
  var MEUBLES = {
    canape: { nom: 'canapé', h: 85, ecart: 20, dessus: 'du dossier' },
    lit: { nom: 'tête de lit', h: 110, ecart: 20, dessus: 'de la tête de lit' },
    buffet: { nom: 'buffet', h: 90, ecart: 25, dessus: 'du plateau' },
    bureau: { nom: 'bureau', h: 75, ecart: 35, dessus: 'du plateau' }
  };
  var FORMATS = PT.FORMATS.map(function (f) { return { id: f.id, court: f.court, nom: f.nom, l: f.l / 10, h: f.h / 10 }; });
  var MODELES = ['disque', 'justifiee', 'globe'];
  var MOTS = ['Une affiche', 'Deux affiches', 'Trois affiches'];
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var curseur = $('#mur-l'), sortie = $('#mur-l-v');
  var pret = false;

  function cm(n) { return String(Math.round(n)).replace('.', ',') + NB + 'cm'; }

  /* Toutes les solutions (1, 2 ou 3 affiches du même format), la plus proche des deux tiers l'emporte. */
  function choisir(L) {
    var cible = L * 2 / 3, best = null;
    FORMATS.forEach(function (f) {
      [1, 2, 3].forEach(function (n) {
        var ecart = n === 3 ? 6 : 8, w = f.l + 2 * CHENE, tot = n * w + (n - 1) * ecart;
        if (tot > L * 0.85) return;
        var note = Math.abs(tot - cible) + (n - 1) * 6;
        if (!best || note < best.note) best = { f: f, n: n, w: w, hc: f.h + 2 * CHENE, ecart: ecart, tot: tot, note: note };
      });
    });
    return best;
  }

  function rendre() {
    var m = MEUBLES[form.meuble.value], L = +curseur.value, s = choisir(L);
    sortie.innerHTML = L + NB + 'cm';
    var bas = m.h + m.ecart, part = s.tot / L;
    var proportion = part > 0.72 ? 'un peu plus des deux tiers' : part >= 0.6 ? 'à peu près les deux tiers' : part >= 0.5 ? 'un peu plus de la moitié' : 'un peu moins de la moitié';
    $('#mur-format').innerHTML = MOTS[s.n - 1] + ' ' + s.f.court + NB + 'cm' + (s.n > 1 ? ', côte à côte' : '');
    $('#mur-detail').innerHTML = 'Encadrée' + (s.n > 1 ? 's' : '') + ' en chêne, ' + (s.n > 1 ? 'elles occupent ' : 'elle occupe ') + cm(s.tot) + ', ' + proportion + ' de la largeur du ' + (m.nom === 'tête de lit' ? 'lit' : m.nom) + '. '
      + 'Bas ' + (s.n > 1 ? 'des cadres' : 'du cadre') + ' à ' + cm(m.ecart) + ' au-dessus ' + m.dessus + ', soit à ' + cm(bas) + ' du sol.';
    var lien = $('#mur-lien');
    lien.href = 'produit.html?modele=' + MODELES[0] + '&format=' + s.f.id + '&cadre=chene';
    lien.firstChild.nodeValue = 'Composer en ' + s.f.court;
    dessiner(m, L, s, bas);
  }

  /* ---------- Le dessin : un mur de 360 cm, sol en bas, 1 cm = K unités ---------- */
  function dessiner(m, L, s, bas) {
    var K = 1000 / 360, H = m === MEUBLES.lit ? 250 : 232, VH = H * K, cx = 500;
    function y(h) { return VH - h * K; }
    function r(v) { return Math.round(v * 10) / 10; }
    var o = '<rect width="1000" height="' + r(VH) + '" fill="#F1F0EB"/>';
    o += '<rect y="' + r(y(0)) + '" width="1000" height="2" fill="#15161B" opacity=".5"/>';
    var x0 = cx - L * K / 2, W = L * K, f1 = '#C9C9C1', f2 = '#B4B4AB';
    if (m === MEUBLES.canape) {
      o += '<rect x="' + r(x0 + 4 * K) + '" y="' + r(y(10)) + '" width="' + r(3 * K) + '" height="' + r(10 * K) + '" fill="' + f2 + '"/><rect x="' + r(x0 + W - 7 * K) + '" y="' + r(y(10)) + '" width="' + r(3 * K) + '" height="' + r(10 * K) + '" fill="' + f2 + '"/>';
      o += '<rect x="' + r(x0) + '" y="' + r(y(85)) + '" width="' + r(W) + '" height="' + r(75 * K) + '" rx="' + r(4 * K) + '" fill="' + f1 + '"/>';
      o += '<rect x="' + r(x0 + 16 * K) + '" y="' + r(y(46)) + '" width="' + r(W - 32 * K) + '" height="' + r(12 * K) + '" rx="' + r(2 * K) + '" fill="' + f2 + '"/>';
      o += '<rect x="' + r(x0) + '" y="' + r(y(62)) + '" width="' + r(16 * K) + '" height="' + r(52 * K) + '" rx="' + r(3 * K) + '" fill="' + f2 + '"/><rect x="' + r(x0 + W - 16 * K) + '" y="' + r(y(62)) + '" width="' + r(16 * K) + '" height="' + r(52 * K) + '" rx="' + r(3 * K) + '" fill="' + f2 + '"/>';
    } else if (m === MEUBLES.lit) {
      o += '<rect x="' + r(x0) + '" y="' + r(y(110)) + '" width="' + r(W) + '" height="' + r(110 * K) + '" rx="' + r(2 * K) + '" fill="' + f2 + '"/>';
      o += '<rect x="' + r(x0 + 3 * K) + '" y="' + r(y(55)) + '" width="' + r(W - 6 * K) + '" height="' + r(45 * K) + '" fill="#E4E3DC"/>';
      o += '<rect x="' + r(x0 + 3 * K) + '" y="' + r(y(32)) + '" width="' + r(W - 6 * K) + '" height="' + r(22 * K) + '" fill="' + f1 + '"/>';
      o += '<rect x="' + r(x0 + 10 * K) + '" y="' + r(y(67)) + '" width="' + r(W / 2 - 14 * K) + '" height="' + r(14 * K) + '" rx="' + r(5 * K) + '" fill="#FBFAF6"/><rect x="' + r(cx + 4 * K) + '" y="' + r(y(67)) + '" width="' + r(W / 2 - 14 * K) + '" height="' + r(14 * K) + '" rx="' + r(5 * K) + '" fill="#FBFAF6"/>';
    } else if (m === MEUBLES.buffet) {
      o += '<rect x="' + r(x0 + 5 * K) + '" y="' + r(y(14)) + '" width="' + r(3 * K) + '" height="' + r(14 * K) + '" fill="' + f2 + '"/><rect x="' + r(x0 + W - 8 * K) + '" y="' + r(y(14)) + '" width="' + r(3 * K) + '" height="' + r(14 * K) + '" fill="' + f2 + '"/>';
      var portes = Math.max(2, Math.round(L / 45)), lp = (W - (portes + 1) * 1.2 * K) / portes;
      o += '<rect x="' + r(x0) + '" y="' + r(y(90)) + '" width="' + r(W) + '" height="' + r(76 * K) + '" fill="' + f2 + '"/>';
      for (var i = 0; i < portes; i++) o += '<rect x="' + r(x0 + 1.2 * K + i * (lp + 1.2 * K)) + '" y="' + r(y(88)) + '" width="' + r(lp) + '" height="' + r(72 * K) + '" fill="' + f1 + '"/>';
    } else {
      o += '<rect x="' + r(x0) + '" y="' + r(y(75)) + '" width="' + r(W) + '" height="' + r(3 * K) + '" fill="' + f2 + '"/>';
      o += '<rect x="' + r(x0 + 3 * K) + '" y="' + r(y(72)) + '" width="' + r(3 * K) + '" height="' + r(72 * K) + '" fill="' + f2 + '"/><rect x="' + r(x0 + W - 6 * K) + '" y="' + r(y(72)) + '" width="' + r(3 * K) + '" height="' + r(72 * K) + '" fill="' + f2 + '"/>';
      o += '<rect x="' + r(x0 + 6 * K) + '" y="' + r(y(72)) + '" width="' + r(Math.min(40, L / 3) * K) + '" height="' + r(14 * K) + '" fill="' + f1 + '"/>';
    }
    /* les affiches, posées à leur vraie taille */
    var gx = cx - s.tot * K / 2, top = y(bas + s.hc), ombre = '', aff = '';
    for (var k = 0; k < s.n; k++) {
      var ax = gx + k * (s.w + s.ecart) * K, e = PT.etat(MODELES[k % 3], { format: s.f.id, cadre: 'chene' });
      ombre += '<rect x="' + r(ax + 3) + '" y="' + r(top + 5) + '" width="' + r(s.w * K) + '" height="' + r(s.hc * K) + '" fill="#3A2E22" opacity=".16"/>';
      aff += '<g class="mur-outil__aff" style="--k:' + k + '">' + PT.svg(e, { cadre: true, pos: { x: ax, y: top, w: s.w * K, h: s.hc * K }, px: s.w * K * dessin.getBoundingClientRect().width / 1000 }).svg + '</g>';
    }
    o += ombre + aff;
    /* deux cotes seulement : la largeur occupée, la hauteur du bas des cadres */
    var mono = "'IBM Plex Mono', ui-monospace, monospace", cy = top - 26, gd = gx + s.tot * K, vx = gd + 26;
    o += '<g fill="#15161B" opacity=".75"><rect x="' + r(gx) + '" y="' + r(cy) + '" width="' + r(s.tot * K) + '" height="1.5"/><rect x="' + r(gx) + '" y="' + r(cy - 8) + '" width="1.5" height="17"/><rect x="' + r(gd - 1.5) + '" y="' + r(cy - 8) + '" width="1.5" height="17"/>';
    o += '<rect x="' + r(vx) + '" y="' + r(y(bas)) + '" width="1.5" height="' + r(bas * K) + '"/><rect x="' + r(vx - 8) + '" y="' + r(y(bas)) + '" width="17" height="1.5"/></g>';
    o += '<g font-family="' + mono + '" font-size="26" fill="#15161B"><text x="' + cx + '" y="' + r(cy - 16) + '" text-anchor="middle">' + Math.round(s.tot) + ' cm</text>';
    o += '<text x="' + r(vx + 12) + '" y="' + r(y(bas) + Math.min(m.ecart * K, 60) / 2 + 10) + '">' + Math.round(bas) + ' cm</text></g>';
    dessin.innerHTML = '<svg viewBox="0 0 1000 ' + r(VH) + '" role="img" aria-label="' + MOTS[s.n - 1] + ' ' + s.f.court + NB + 'cm au-dessus d’un ' + m.nom + ' de ' + L + NB + 'cm, dessiné à l’échelle">' + o + '</svg>';
    if (!calme && pret && dessin.animate) {
      Array.prototype.forEach.call(dessin.querySelectorAll('.mur-outil__aff'), function (g, i) {
        g.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 420, delay: i * 70, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
      });
    }
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'meuble') {
      curseur.value = { canape: 200, lit: 160, buffet: 140, bureau: 120 }[e.target.value];
    }
    rendre();
  });
  curseur.addEventListener('input', rendre);
  PT.pret().then(function () { rendre(); pret = true; });
})();
