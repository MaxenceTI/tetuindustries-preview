/* Faufil : « Entre deux tailles ».
   Trois mesures du corps donnent trois tailles (la plus grande quand on tombe entre deux).
   Le devant de la chemise Canut est dessiné avec ses dix tailles emboîtées ; la ligne de coupe
   de la personne passe d'une taille à l'autre : épaules et poitrine, puis taille, puis hanches.
   Mêmes mesures que le tableau des tailles (FF.TAILLES). */
(function () {
  'use strict';
  var FF = window.FF;
  var NB = ' ';
  function init() {
    var fig = document.getElementById('ed-fig'), form = document.getElementById('ed-form');
    if (!FF || !FF.TAILLES || !fig || !form) return;
    var T = FF.TAILLES, U = 6; /* 6 unités de dessin par centimètre */
    var champs = [
      { id: 'ed-p', cle: 'p', nom: 'Poitrine' },
      { id: 'ed-t', cle: 'ta', nom: 'Taille' },
      { id: 'ed-h', cle: 'h', nom: 'Hanches' }
    ];
    /* repères verticaux communs à toutes les tailles (cm sous l'épaule) */
    var Y = { dessous: 22, poitrine: 25, taille: 41, hanches: 60, ourlet: 70 };
    var X0 = -3, MARGE = 4;           /* bord de la patte de boutonnage ; marge du dessin */
    var LAB = 44;                      /* colonne des étiquettes, en cm */
    var W = LAB + 15, H = Y.ourlet + 9;
    /* un style de trait par taille, comme sur une vraie planche multitaille */
    var TIRETS = ['', '6 3', '2 3', '9 3 2 3', '4 2', '', '6 3', '2 3', '9 3 2 3', '4 2'];

    function r1(n) { return Math.round(n * 10) / 10; }
    function u(n) { return r1((n + MARGE) * U); }
    function largeurs(i) { var s = T[i]; return { b: (s.p + 12) / 4, w: (s.ta + 26) / 4, h: (s.h + 8) / 4 }; }
    function epaule(i) { return { x: 12.8 + .4 * i, y: 4 + .06 * i }; }
    /* Catmull-Rom vers Bézier : une courbe souple qui passe par chaque point */
    function souple(pts) {
      var d = 'L' + u(pts[0][0]) + ' ' + u(pts[0][1]);
      for (var k = 0; k < pts.length - 1; k++) {
        var p0 = pts[k - 1] || pts[k], p1 = pts[k], p2 = pts[k + 1], p3 = pts[k + 2] || p2;
        d += 'C' + u(p1[0] + (p2[0] - p0[0]) / 6) + ' ' + u(p1[1] + (p2[1] - p0[1]) / 6) + ' '
          + u(p2[0] - (p3[0] - p1[0]) / 6) + ' ' + u(p2[1] - (p3[1] - p1[1]) / 6) + ' ' + u(p2[0]) + ' ' + u(p2[1]);
      }
      return d;
    }
    /* contour d'une taille, ou d'un passage entre tailles : ib épaules et poitrine, iw taille, ih hanches */
    function ligne(ib, iw, ih) {
      var S = epaule(ib), b = largeurs(ib).b, w = largeurs(iw).w, h = largeurs(ih).h;
      return 'M' + u(7.5) + ' ' + u(0) + 'L' + u(S.x) + ' ' + u(S.y)
        + 'C' + u(S.x - 1.2) + ' ' + u(S.y + 7) + ' ' + u(b - 3.5) + ' ' + u(Y.dessous - .5) + ' ' + u(b) + ' ' + u(Y.dessous)
        + souple([[b, Y.dessous], [b, Y.poitrine], [w, Y.taille], [h, Y.hanches], [h + .3, Y.ourlet]])
        + 'L' + u(X0) + ' ' + u(Y.ourlet);
    }
    function taillePour(cle, v) {
      for (var i = 0; i < T.length; i++) if (T[i][cle] >= v) return i;
      return T.length - 1;
    }

    /* le dessin fixe : encolure, patte, milieu devant, repères, droit-fil, nom de pièce */
    var s = '<svg class="ed-svg" viewBox="0 0 ' + u(W - MARGE) + ' ' + u(H - MARGE) + '" role="img" aria-labelledby="ed-svg-t">'
      + '<title id="ed-svg-t">Devant de la chemise Canut, dix tailles emboîtées, et votre ligne de coupe</title>';
    ['poitrine', 'taille', 'hanches'].forEach(function (k) {
      s += '<path class="ed-rep" d="M' + u(X0) + ' ' + u(Y[k]) + 'H' + u(LAB - 1) + '"/>';
    });
    s += '<g class="ed-nids">';
    for (var i = T.length - 1; i >= 0; i--) {
      s += '<path class="ed-nid" data-i="' + i + '"' + (TIRETS[i] ? ' stroke-dasharray="' + TIRETS[i] + '"' : '') + ' d="' + ligne(i, i, i) + '"/>';
    }
    s += '</g>';
    s += '<path class="ed-fixe" d="M' + u(7.5) + ' ' + u(0) + 'C' + u(7.5) + ' ' + u(5) + ' ' + u(4) + ' ' + u(8) + ' ' + u(0) + ' ' + u(8) + 'H' + u(X0) + 'V' + u(Y.ourlet) + '"/>';
    s += '<path class="ed-milieu" d="M' + u(0) + ' ' + u(8) + 'V' + u(Y.ourlet) + '"/>';
    s += '<text class="ed-t ed-t--v" transform="translate(' + u(-1.1) + ' ' + u(52) + ') rotate(-90)">MILIEU DEVANT</text>';
    s += '<g class="ed-fil"><path d="M' + u(15) + ' ' + u(29) + 'V' + u(56) + 'M' + u(14.2) + ' ' + u(30.4) + 'L' + u(15) + ' ' + u(29) + 'L' + u(15.8) + ' ' + u(30.4)
      + 'M' + u(14.2) + ' ' + u(54.6) + 'L' + u(15) + ' ' + u(56) + 'L' + u(15.8) + ' ' + u(54.6) + '"/></g>';
    s += '<text class="ed-t" x="' + u(3.2) + '" y="' + u(48.5) + '">DEVANT</text><text class="ed-t ed-t--p" x="' + u(3.2) + '" y="' + u(51.3) + '">PIÈCE 1</text><text class="ed-t ed-t--p" x="' + u(3.2) + '" y="' + u(54.1) + '">COUPER 2</text>';
    s += '<path class="ed-vous" id="ed-vous" d=""/>';
    ['poitrine', 'taille', 'hanches'].forEach(function (k, n) {
      s += '<g class="ed-mk" id="ed-mk-' + n + '"><path class="ed-mk__l" d=""/><circle r="' + (U * .62) + '"/>'
        + '<text class="ed-mk__t" x="' + u(LAB) + '" y="' + u(Y[k] - .6) + '">' + champs[n].nom.toUpperCase() + '</text>'
        + '<text class="ed-mk__n" x="' + u(LAB) + '" y="' + u(Y[k] + 3.2) + '"></text></g>';
    });
    s += '</svg><p class="ed__legende">Devant de la chemise Canut. Du 34, à l’intérieur, au 52, à l’extérieur&nbsp;: un style de trait par taille, comme sur la planche imprimée.</p>';
    fig.innerHTML = s;

    var vous = document.getElementById('ed-vous');
    var nids = Array.prototype.slice.call(fig.querySelectorAll('.ed-nid'));
    var mk = [0, 1, 2].map(function (n) { var g = document.getElementById('ed-mk-' + n); return { l: g.querySelector('.ed-mk__l'), c: g.querySelector('circle'), n: g.querySelector('.ed-mk__n') }; });
    var inputs = champs.map(function (c) { return document.getElementById(c.id); });
    var sorties = champs.map(function (c) { return document.getElementById(c.id + '-v'); });
    var elT = document.getElementById('ed-tailles'), elC = document.getElementById('ed-conseil'), elK = document.getElementById('ed-calques'), lien = document.getElementById('ed-metrage');
    var dernier = '';

    function maj() {
      var idx = inputs.map(function (inp, n) { return taillePour(champs[n].cle, +inp.value); });
      inputs.forEach(function (inp, n) { sorties[n].textContent = inp.value + NB + 'cm'; });
      var cle = idx.join('-');
      if (cle === dernier) return;
      dernier = cle;
      var t = idx.map(function (i) { return T[i].t; });
      vous.setAttribute('d', ligne(idx[0], idx[1], idx[2]));
      var pts = [[largeurs(idx[0]).b, Y.poitrine], [largeurs(idx[1]).w, Y.taille], [largeurs(idx[2]).h, Y.hanches]];
      pts.forEach(function (q, n) {
        mk[n].c.setAttribute('cx', u(q[0])); mk[n].c.setAttribute('cy', u(q[1]));
        mk[n].l.setAttribute('d', 'M' + u(q[0] + .9) + ' ' + u(q[1]) + 'H' + u(LAB - 1));
        mk[n].n.textContent = 'EN ' + t[n];
      });
      nids.forEach(function (p) { p.classList.toggle('est-pris', idx.indexOf(+p.getAttribute('data-i')) > -1); });
      elT.innerHTML = champs.map(function (c, n) { return '<span>' + c.nom + ' <b>' + t[n] + '</b></span>'; }).join('');
      var conseil;
      if (t[0] === t[1] && t[1] === t[2]) conseil = 'Pile dans le ' + t[0] + '. Coupez sur sa ligne du haut en bas, sans rien raccorder.';
      else {
        conseil = 'Coupez en ' + t[0] + ' aux épaules et à la poitrine, '
          + (t[1] === t[0] ? 'restez en ' + t[1] + ' à la taille, ' : 'passez au ' + t[1] + ' à la taille, ')
          + (t[2] === t[1] ? 'puis gardez le ' + t[2] + ' aux hanches.' : 'puis rejoignez le ' + t[2] + ' aux hanches.')
          + ' Raccordez d’un trait souple, sans angle, comme la ligne rouge.';
      }
      elC.textContent = conseil;
      var uniques = t.filter(function (v, n) { return t.indexOf(v) === n; }).sort(function (a, b) { return a - b; });
      elK.textContent = uniques.length > 1 ? 'À l’impression, cochez les calques ' + uniques.slice(0, -1).join(', ') + ' et ' + uniques[uniques.length - 1] + '.' : 'À l’impression, cochez le seul calque ' + uniques[0] + '.';
      var grand = Math.max.apply(null, t);
      lien.firstChild.nodeValue = 'Métrage en ' + grand;
      lien.setAttribute('data-taille', grand);
    }
    form.addEventListener('input', maj);
    form.addEventListener('change', maj);
    form.addEventListener('submit', function (e) { e.preventDefault(); });
    /* le métrage se compte dans la plus grande taille tracée */
    lien.addEventListener('click', function () {
      var sp = document.getElementById('essai-patron'), st = document.getElementById('essai-taille');
      if (!sp || !st) return;
      sp.value = 'canut'; st.value = lien.getAttribute('data-taille');
      sp.form.dispatchEvent(new Event('change', { bubbles: true }));
    });
    maj();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
