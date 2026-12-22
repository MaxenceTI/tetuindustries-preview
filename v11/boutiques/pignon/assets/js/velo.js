/* Pignon : le dessin.
   Un seul moteur trace le vélo de profil, côté transmission, à partir d'une composition.
   Tout est calculé en millimètres réels (y vers le haut) : angles de cadre, déport de fourche,
   tangentes de chaîne. Il sert à l'accueil, aux cartes, à la fiche, au guide des tailles,
   au comparateur, aux vignettes de composants et au panier. */
(function () {
  'use strict';
  var P = window.Pignon;
  var R = 345;                                   /* rayon extérieur de la roue, pneu compris */
  var VUE = { x: -850, y: -1095, w: 1890, h: 1140 };
  var PI = Math.PI;

  function rad(d) { return d * PI / 180; }
  function f(v) { return Math.round(v * 10) / 10; }
  function le(a, u, k) { return [a[0] + u[0] * k, a[1] + u[1] * k]; }       /* a + k.u */
  function pl(a, dx, dy) { return [a[0] + dx, a[1] + dy]; }
  function pt(p) { return f(p[0]) + ' ' + f(-p[1]); }
  function dist(a, b) { return Math.sqrt((a[0] - b[0]) * (a[0] - b[0]) + (a[1] - b[1]) * (a[1] - b[1])); }
  function polaire(c, r, a) { return [c[0] + r * Math.cos(a), c[1] + r * Math.sin(a)]; }

  function cubique(p0, p1, p2, p3, n) {
    var t, u, r = [];
    for (var i = 0; i <= n; i++) {
      t = i / n; u = 1 - t;
      r.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
        u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return r;
  }
  function quadra(p0, p1, p2, n) {
    var t, u, r = [];
    for (var i = 0; i <= n; i++) {
      t = i / n; u = 1 - t;
      r.push([u * u * p0[0] + 2 * u * t * p1[0] + t * t * p2[0], u * u * p0[1] + 2 * u * t * p1[1] + t * t * p2[1]]);
    }
    return r;
  }
  function arc(c, r, a0, a1, pas) {
    var r2 = [], n = Math.max(2, Math.round(Math.abs(a1 - a0) / (pas || 6)));
    for (var i = 0; i <= n; i++) r2.push(polaire(c, r, rad(a0 + (a1 - a0) * i / n)));
    return r2;
  }
  function ligne(pts) { return 'M' + pts.map(pt).join('L'); }

  /* Un tube : le contour fermé d'une ligne épaissie, de largeur l0 à l1. */
  function ruban(pts, l0, l1) {
    if (l1 == null) l1 = l0;
    var n = pts.length, G = [], D = [];
    for (var i = 0; i < n; i++) {
      var a = pts[Math.max(0, i - 1)], b = pts[Math.min(n - 1, i + 1)];
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1;
      var nx = -dy / l, ny = dx / l, w = (l0 + (l1 - l0) * i / (n - 1)) / 2;
      G.push([pts[i][0] + nx * w, pts[i][1] + ny * w]);
      D.push([pts[i][0] - nx * w, pts[i][1] - ny * w]);
    }
    return 'M' + G.map(pt).join('L') + 'L' + D.reverse().map(pt).join('L') + 'Z';
  }
  function disque(c, r) {
    return 'M' + f(c[0] - r) + ' ' + f(-c[1]) + 'a' + r + ' ' + r + ' 0 1 0 ' + (2 * r) + ' 0a' + r + ' ' + r + ' 0 1 0 ' + (-2 * r) + ' 0Z';
  }
  function cercle(c, r, classe, plus) {
    return '<circle class="' + classe + '" cx="' + f(c[0]) + '" cy="' + f(-c[1]) + '" r="' + f(r) + '"' + (plus || '') + '/>';
  }
  function trace(d, classe, plus) { return '<path class="' + classe + '" d="' + d + '"' + (plus || '') + '/>'; }

  /* Tangentes communes à deux cercles. interne = la chaîne croise entre les deux (galets). */
  function tangentes(c1, r1, c2, r2, interne) {
    var d = dist(c1, c2), phi = Math.atan2(c2[1] - c1[1], c2[0] - c1[0]);
    var k = interne ? (r1 + r2) / d : (r1 - r2) / d;
    var al = Math.acos(Math.max(-1, Math.min(1, k)));
    return [1, -1].map(function (s) {
      var a = phi + s * al;
      return [polaire(c1, r1, a), polaire(c2, r2, interne ? a + PI : a)];
    });
  }

  /* ---------- Géométrie ---------- */
  P.geometrie = function (c, o) {
    o = o || {};
    var m = P.modele(c.m), t = P.taille(c.t), g = {};
    var drop = 70, bases = m.bases || 445;
    g.pneu = m.pneu;
    g.bb = [0, R - drop];
    g.ar = [-Math.sqrt(bases * bases - drop * drop), R];
    g.av = [g.ar[0] + (m.emp || 1050) + t.emp, R];
    g.uS = [-Math.cos(rad(73)), Math.sin(rad(73))];
    var aD = rad(71);
    g.uD = [-Math.cos(aD), Math.sin(aD)];
    var nD = [Math.sin(aD), Math.cos(aD)], deport = 50, fourche = 400;
    g.pivot = le(g.av, nD, -deport);
    g.couronne = le(g.pivot, g.uD, Math.sqrt(fourche * fourche - deport * deport));

    var tube = t.tube + (m.tubePlus || 0);
    g.tube = tube;
    g.hautTube = le(g.bb, g.uS, tube);
    g.jS = le(g.bb, g.uS, tube - 30);
    g.jH = le(g.bb, g.uS, tube - 44);
    var yD = g.jS[1] + t.pente + (m.pentePlus || 0);
    g.jD = le(g.couronne, g.uD, (yD - g.couronne[1]) / g.uD[1]);
    g.douilleHaut = le(g.jD, g.uD, 30);
    g.douilleBas = le(g.couronne, g.uD, 6);
    g.jB = le(g.couronne, g.uD, 36);
    g.ouvert = m.cadre === 'ouvert';

    if (g.ouvert) {
      var bas = le(g.bb, g.uS, 205);
      var depart = le(g.jD, g.uD, -22);
      var dir = [g.bb[0] - g.jB[0], g.bb[1] - g.jB[1]], dl = Math.sqrt(dir[0] * dir[0] + dir[1] * dir[1]);
      dir = [dir[0] / dl, dir[1] / dl];
      g.cygne = cubique(depart, le(depart, dir, 285), pl(bas, 215, 8), bas, 22);
      g.enj = g.cygne[15][1] + 15;
    } else {
      g.enj = (g.jS[1] + g.jD[1]) / 2 + 14;
    }

    /* Selle : hauteur mesurée de l'axe du pédalier au dessus de la selle, le long du tube. */
    var ej = o.ej || t.ej;
    g.ej = ej;
    g.hSelleIdeale = ej * 8.83;
    g.hSelle = Math.max(tube + 85, Math.min(tube + 330, g.hSelleIdeale));
    g.selle = le(g.bb, g.uS, g.hSelle);
    g.K = le(g.selle, g.uS, -48);

    /* Potence et guidon */
    var pot = { droit: [88, 8, 34], releve: [62, 24, 48], course: [92, -4, 28] }[c.g] || [88, 8, 34];
    g.S0 = le(g.douilleHaut, g.uD, pot[2]);
    g.C = polaire(g.S0, pot[0], rad(pot[1]));
    return g;
  };

  /* ---------- Roue ---------- */
  function roue(c, pneu, flanc, rMoyeu, nb, tour, mini) {
    var cx = f(c[0]), cy = f(-c[1]);
    var s = cercle(c, R - pneu / 2, 'v-pneu', ' stroke-width="' + pneu + '"');
    if (flanc) s += cercle(c, R - pneu * 0.7, 'v-flanc', ' stroke-width="' + f(pneu * 0.46) + '"');
    var rj = R - pneu - 5, rj2 = mini ? rj : rj - 15;
    s += cercle(c, rj, 'v-t');
    if (!mini) s += cercle(c, rj2, 'v-f');
    var d = '', rm = Math.max(rMoyeu - 4, 11), ecart = 1.02;
    for (var i = 0; i < nb; i++) {
      var th = i * 2 * PI / nb, ah = th + (i % 2 ? ecart : -ecart);
      d += 'M' + pt(polaire(c, rm, ah)) + 'L' + pt(polaire(c, rj2, th));
    }
    var valve = mini ? '' : trace('M' + pt(polaire(c, rj2, rad(128))) + 'L' + pt(polaire(c, rj2 - 34, rad(128))), 'v-t v-valve');
    s += '<g class="v-tourne" style="transform-origin:' + cx + 'px ' + cy + 'px;transform:rotate(' + (tour * 90) + 'deg)">'
      + trace(d, 'v-f v-rayons') + valve + '</g>';
    return s;
  }

  /* ---------- Tracé ---------- */
  P.dessiner = function (svg, c, o) {
    o = o || {};
    var g = P.geometrie(c, o), m = P.modele(c.m);
    var mini = !!o.mini;
    var a = function (id) { return c.o.indexOf(id) > -1; };
    var nouveau = o.nouveau || [];
    var arrive = function (k) { return nouveau.indexOf(k) > -1 ? ' v-arrive' : ''; };
    var tour = svg._tour || 0;
    var s = '', i;
    var bb = g.bb, ar = g.ar, av = g.av, uS = g.uS, uD = g.uD, C = g.C;
    var gb = a('gb'), pb = a('pb'), dy = a('dy'), bq = a('bq');

    /* Sol */
    if (o.sol !== false) s += trace('M' + (VUE.x + 20) + ' 0H' + (VUE.x + VUE.w - 20), 'v-sol');

    /* Manivelle du côté opposé, en retrait */
    var aM = rad(o.cotes ? -100 : -9);
    var ped2 = polaire(bb, 170, aM + PI);
    if (!o.cotes) s += '<g class="v-loin">' + trace(ligne([bb, ped2]), 'v-t') + trace(ruban([pl(ped2, -44, 0), pl(ped2, 44, 0)], 16), 'v-n') + '</g>';

    /* Béquille */
    if (bq) {
      var q0 = [-104, bb[1] + 8], q1 = [-158, 5];
      s += '<g class="v-bq' + arrive('bq') + '">' + trace(ligne([q0, q1]), 'v-barre', ' pathLength="1"')
        + trace(ligne([pl(q1, -20, -2), pl(q1, 16, -2)]), 'v-barre', ' pathLength="1"') + '</g>';
    }

    /* Roues */
    var nb = mini ? 16 : 28;
    var rMoyAr = c.tr === 'moyeu' ? 46 : 17, rMoyAv = dy ? 31 : 15;
    s += '<g class="v-roue">' + roue(ar, g.pneu, m.flanc, rMoyAr, nb, tour, mini) + '</g>';
    s += '<g class="v-roue">' + roue(av, g.pneu, m.flanc, rMoyAv, nb, tour, mini) + '</g>';

    /* Garde-boue */
    if (gb) {
      var rg = R + 17;
      s += '<g class="v-gb' + arrive('gb') + '">'
        + trace(ligne([ar, polaire(ar, rg, rad(150))]) + ligne([ar, polaire(ar, rg, rad(188))]) + ligne([av, polaire(av, rg, rad(196))]), 'v-f')
        + trace(ligne(arc(ar, rg, -12, 194)), 'v-aile', ' pathLength="1"')
        + trace(ligne(arc(av, rg, 66, 212)), 'v-aile', ' pathLength="1"') + '</g>';
    }

    /* Porte-bagages */
    var yPb = 2 * R + (gb ? 44 : 34);
    if (pb) {
      var p0 = [ar[0] + 168, yPb], p1 = [ar[0] - 196, yPb];
      var ancre = le(g.jH, [ar[0] - g.jH[0], ar[1] - g.jH[1]], 0.16);
      s += '<g class="v-pb' + arrive('pb') + '">'
        + trace(ligne([pl(ar, 0, 14), [ar[0] + 78, yPb]]) + ligne([pl(ar, 0, 14), [ar[0] - 92, yPb]]) + ligne([ancre, p0]), 'v-tige', ' pathLength="1"')
        + trace('M' + pt(p0) + 'L' + pt(p1) + 'Q' + pt(pl(p1, -26, 0)) + ' ' + pt(pl(p1, -26, -26)) + 'L' + pt(pl(p1, -26, -34)), 'v-tige v-tige--forte', ' pathLength="1"')
        + '</g>';
    }

    /* Cadre et fourche : contour d'abord, aplat ensuite, pour que les tubes se fondent aux raccords */
    var tubes = [];
    tubes.push(ruban([ar, g.jH], 13, 16));
    tubes.push(ruban([ar, bb], 17, 23));
    tubes.push(ruban(quadra(le(g.couronne, uD, -4), le(g.pivot, uD, 95), av, 14), 29, 15));
    tubes.push(ruban([le(g.couronne, uD, -24), le(g.couronne, uD, 8)], 38));
    tubes.push(ruban([bb, g.hautTube], 30));
    if (g.ouvert) tubes.push(ruban(g.cygne, 29, 29));
    else tubes.push(ruban([g.jS, g.jD], 28));
    tubes.push(ruban([g.jB, bb], 33));
    tubes.push(ruban([g.douilleBas, g.douilleHaut], 40));
    tubes.push(disque(bb, 23));
    tubes.push(disque(ar, 11));
    tubes.push(disque(av, 10));
    var dCadre = tubes.join('');
    s += '<g class="v-cadre">' + trace(dCadre, 'v-c1') + trace(dCadre, 'v-c2') + '</g>';

    /* Freins sur jante : un patin, un étrier, à l'avant sous la tête de fourche, à l'arrière sur les haubans */
    var rPat = R - g.pneu - 13;
    var aF = Math.atan2(g.couronne[1] - av[1], g.couronne[0] - av[0]) - 0.03;
    var aH = Math.atan2(g.jH[1] - ar[1], g.jH[0] - ar[0]) + 0.02;
    [[av, aF], [ar, aH]].forEach(function (fr) {
      var pat = polaire(fr[0], rPat, fr[1]), tg = [-Math.sin(fr[1]), Math.cos(fr[1])];
      s += trace(ruban([pat, polaire(fr[0], R + 30, fr[1])], 9, 13), 'v-n');
      s += trace(ruban([le(pat, tg, -24), le(pat, tg, 24)], 12), 'v-n');
    });

    /* Moyeux, par-dessus les pattes */
    s += cercle(ar, rMoyAr, 'v-moyeu') + (c.tr === 'moyeu' && !mini ? cercle(ar, 33, 'v-f') : '');
    s += '<g class="' + (dy ? 'v-dy' + arrive('dy') : '') + '">' + cercle(av, rMoyAv, 'v-moyeu') + (dy && !mini ? cercle(av, 20, 'v-f') : '') + '</g>';
    s += cercle(av, 5, 'v-n');

    /* Tige de selle et selle */
    var T = g.selle, K = g.K;
    s += '<g class="v-selle-g">';
    s += trace(ruban([g.hautTube, K], 21), 'v-m');
    s += trace(ruban([le(g.hautTube, uS, -14), le(g.hautTube, uS, 3)], 36), 'v-n');
    s += trace(ligne([pl(T, -84, -30), pl(T, -42, -48), pl(T, 54, -48), pl(T, 96, -22)]), 'v-t');
    s += trace(ruban([le(K, uS, -12), le(K, uS, 6)], 30), 'v-m');
    s += trace('M' + pt(pl(T, -136, 2)) + 'C' + pt(pl(T, -136, 15)) + ' ' + pt(pl(T, -108, 13)) + ' ' + pt(pl(T, -78, 6))
      + 'C' + pt(pl(T, -30, -3)) + ' ' + pt(pl(T, 60, 2)) + ' ' + pt(pl(T, 130, -5))
      + 'C' + pt(pl(T, 148, -7)) + ' ' + pt(pl(T, 148, -21)) + ' ' + pt(pl(T, 130, -21))
      + 'C' + pt(pl(T, 60, -23)) + ' ' + pt(pl(T, -10, -24)) + ' ' + pt(pl(T, -62, -35))
      + 'C' + pt(pl(T, -102, -43)) + ' ' + pt(pl(T, -136, -30)) + ' ' + pt(pl(T, -136, 2)) + 'Z', 'v-n v-selle');
    s += '</g>';

    /* Transmission */
    var rc = 88, pedale = polaire(bb, 170, aM);
    var rp = c.tr === 'mono' ? 37 : c.tr === 'moyeu' ? 42 : 46;
    var haut, bas, d = '';
    var brins = tangentes(bb, rc, ar, rp, false);
    haut = brins[0][0][1] > brins[1][0][1] ? brins[0] : brins[1];
    bas = brins[0][0][1] > brins[1][0][1] ? brins[1] : brins[0];
    s += '<g class="v-transmission' + arrive('tr') + '">';
    if (c.tr === 'derailleur') {
      var G1 = pl(ar, 24, -94), G2 = pl(ar, 52, -176), rg1 = 17;
      /* pignons */
      s += trace(disque(ar, 70) + disque(ar, 22), 'v-m v-couronne');
      [58, 46, 35].forEach(function (r) { s += cercle(ar, r, 'v-f'); });
      /* chape et galets */
      s += trace(ruban([pl(ar, 6, -18), G1], 18, 13), 'v-m') + trace(ruban([G1, G2], 13), 'v-m');
      s += cercle(G1, rg1, 'v-moyeu') + cercle(G2, rg1, 'v-moyeu') + cercle(G1, 3.5, 'v-n') + cercle(G2, 3.5, 'v-n');
      var b1 = tangentes(bb, rc, G2, rg1, false);
      b1 = b1[0][0][1] < b1[1][0][1] ? b1[0] : b1[1];
      var b2 = tangentes(G2, rg1, G1, rg1, true);
      b2 = b2[0][0][0] < b2[1][0][0] ? b2[0] : b2[1];
      var b3 = tangentes(G1, rg1, ar, rp, true);
      b3 = b3[0][0][0] > b3[1][0][0] ? b3[0] : b3[1];
      d = ligne(haut) + ligne(b1) + ligne(b2) + ligne(b3);
    } else {
      s += trace(disque(ar, rp) + disque(ar, rp - 12), 'v-m v-couronne');
      d = ligne(haut) + ligne(bas);
    }
    if (!mini) {
      var dents = '', nd = Math.round(rp / 2.02);
      for (i = 0; i < nd; i++) dents += ligne([polaire(ar, rp, i * 2 * PI / nd), polaire(ar, rp + 5, i * 2 * PI / nd)]);
      for (i = 0; i < 44; i++) dents += ligne([polaire(bb, rc, i * 2 * PI / 44), polaire(bb, rc + 6, i * 2 * PI / 44)]);
      s += trace(dents, 'v-f');
    }
    s += trace(d, 'v-chaine');
    s += '</g>';
    /* plateau, manivelle, pédale */
    s += '<g class="v-pedalier">';
    s += trace(disque(bb, rc) + disque(bb, rc - 17), 'v-m v-couronne');
    var bras = '';
    for (i = 0; i < 5; i++) bras += ruban([polaire(bb, 16, aM + i * 2 * PI / 5), polaire(bb, rc - 15, aM + i * 2 * PI / 5)], 15, 10);
    s += trace(bras, 'v-m');
    s += trace(ruban([bb, pedale], 27, 19), 'v-m') + cercle(bb, 9, 'v-n');
    s += trace(ruban([pl(pedale, -47, 0), pl(pedale, 47, 0)], 19), 'v-n') + cercle(pedale, 4, 'v-fond');
    s += '</g>';

    /* Direction, potence, guidon */
    s += '<g class="v-direction">';
    s += trace(ruban([g.douilleHaut, le(g.S0, uD, -8)], 28), 'v-m');
    var uP = [(C[0] - g.S0[0]) / dist(C, g.S0), (C[1] - g.S0[1]) / dist(C, g.S0)];
    s += trace(ruban([le(g.S0, uD, -16), le(g.S0, uD, 15)], 36), 'v-m');
    s += trace(ruban([le(g.S0, uP, 14), C], 25, 23), 'v-m');
    s += '<g class="v-guidon' + arrive('g') + '">';
    if (c.g === 'releve') {
      var r3 = pl(C, -92, 86), r4 = pl(C, -222, 70);
      s += trace(ruban(cubique(C, pl(C, 52, 38), pl(C, -4, 96), r3, 18), 21), 'v-m');
      s += trace('M' + pt(pl(r3, 2, -15)) + 'Q' + pt(pl(r3, -40, -22)) + ' ' + pt(pl(r3, -88, -52)), 'v-t v-levier');
      s += trace(ruban([r3, r4], 31), 'v-n') + cercle(C, 15, 'v-m');
    } else if (c.g === 'course') {
      var h0 = pl(C, 74, 4);
      var cintre = [C].concat(cubique(h0, pl(C, 138, 8), pl(C, 142, -112), pl(C, 66, -128), 18)).concat([pl(C, -14, -136)]);
      s += trace('M' + pt(pl(C, 136, 30)) + 'Q' + pt(pl(C, 156, -30)) + ' ' + pt(pl(C, 124, -88)), 'v-t v-levier');
      s += trace(ruban(cintre, 25), 'v-n');
      s += trace(ruban([pl(C, 76, 6), pl(C, 128, 34)], 36, 25), 'v-n') + cercle(pl(C, 132, 37), 13, 'v-n');
      s += cercle(C, 15, 'v-m');
    } else {
      s += trace('M' + pt(pl(C, 2, -17)) + 'Q' + pt(pl(C, 50, -18)) + ' ' + pt(pl(C, 92, -50)), 'v-t v-levier');
      s += trace(ruban([pl(C, -6, 1), pl(C, -74, -5)], 33), 'v-n') + cercle(C, 19, 'v-n') + cercle(C, 6, 'v-fond');
    }
    s += '</g></g>';

    /* Éclairage */
    if (dy) {
      var L = pl(g.couronne, 54, 30);
      s += '<g class="v-dy' + arrive('dy') + '">' + trace(ligne([pl(g.couronne, 10, 4), pl(L, -8, -17)]), 'v-t');
      s += trace('M' + pt(pl(L, 18, -18)) + 'L' + pt(pl(L, -4, -18)) + 'Q' + pt(pl(L, -25, -18)) + ' ' + pt(pl(L, -25, 0))
        + 'Q' + pt(pl(L, -25, 18)) + ' ' + pt(pl(L, -4, 18)) + 'L' + pt(pl(L, 18, 18)) + 'Z', 'v-m');
      s += trace(ligne([pl(L, 32, 14), pl(L, 58, 25)]) + ligne([pl(L, 34, 0), pl(L, 64, 0)]) + ligne([pl(L, 32, -14), pl(L, 58, -25)]), 'v-rayon');
      var F = pb ? [ar[0] - 240, yPb - 34] : pl(g.hautTube, -46, 26);
      if (!pb) s += trace(ligne([pl(F, 9, 18), pl(F, 38, 18)]), 'v-t');
      s += '<rect class="v-feu" x="' + f(F[0]) + '" y="' + f(-F[1] - 36) + '" width="17" height="36" rx="5"/></g>';
    }

    /* Cotes du guide des tailles */
    if (o.cotes) s += cotes(g, o);

    svg.setAttribute('viewBox', VUE.x + ' ' + VUE.y + ' ' + VUE.w + ' ' + VUE.h);
    svg.classList.add('velo');
    svg.classList.toggle('velo--mini', mini);
    svg.style.setProperty('--v-cadre', P.couleur(c.c).hex);
    svg.innerHTML = s;
    svg._g = g;
    return g;
  };

  /* ---------- Cotes : hauteur de selle, enjambement, entrejambe ---------- */
  function cotes(g, o) {
    var tx = o.texte || 46, s = '<g class="v-cotes" font-size="' + f(tx) + '">';
    function cote(a, b, classe) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.sqrt(dx * dx + dy * dy) || 1, n = [-dy / l * 16, dx / l * 16];
      return trace(ligne([a, b]) + ligne([pl(a, n[0], n[1]), pl(a, -n[0], -n[1])]) + ligne([pl(b, n[0], n[1]), pl(b, -n[0], -n[1])]), 'v-cote ' + (classe || ''));
    }
    function pastille(p, lettre, classe) {
      return '<g class="v-pastille ' + (classe || '') + '">' + cercle(p, tx * 0.72, 'v-pastille__rond')
        + '<text x="' + f(p[0]) + '" y="' + f(-p[1] + tx * 0.35) + '" text-anchor="middle">' + lettre + '</text></g>';
    }
    var nS = [g.uS[1], -g.uS[0]];
    /* A : hauteur de selle, parallèle au tube de selle, dans le triangle */
    var a0 = le(g.bb, nS, 92), a1 = le(g.selle, nS, 92);
    s += trace(ligne([g.bb, le(g.bb, nS, 108)]) + ligne([g.selle, le(g.selle, nS, 108)]), 'v-rappel');
    s += cote(a0, a1);
    /* B : enjambement, du sol au dessus du tube */
    var xB = g.ouvert ? g.cygne[15][0] : (g.jS[0] + g.jD[0]) / 2;
    s += cote([xB, 0], [xB, g.enj]);
    /* C : votre entrejambe, niveau horizontal */
    var yE = o.cotes.ej ? o.cotes.ej * 10 : 0;
    if (yE) {
      var x0 = g.ouvert ? -250 : -300, x1 = g.ouvert ? 250 : 335;
      s += trace(ligne([[x0, yE], [x1, yE]]), 'v-niveau');
      if (yE - g.enj > 12) s += cote([xB, g.enj], [xB, yE], 'v-cote--marge');
      s += pastille([x0 - tx * 0.9, yE], 'C', 'v-pastille--c');
    }
    s += pastille(le(a0, g.uS, g.ouvert ? g.hSelle * 0.7 : g.hSelle * 0.36), 'A');
    s += pastille([xB, 150], 'B');
    return s + '</g>';
  }

  /* ---------- Quart de tour des roues ---------- */
  P.tourner = function (svg) {
    svg._tour = (svg._tour || 0) + 1;
    var gs = svg.querySelectorAll('.v-tourne');
    for (var i = 0; i < gs.length; i++) gs[i].style.transform = 'rotate(' + (svg._tour * 90) + 'deg)';
  };

  /* ---------- Style du dessin ----------
     Une seule source : injectée dans la page pour les dessins en ligne,
     et embarquée dans les vignettes de composant (images SVG autonomes). */
  var STYLE = '.velo{color:var(--encre,#0F231D);--v-metal:#E4E8E2;--v-fond:var(--surface,#F7F3E8);--v-signal:var(--minium,#FF5A2E)}'
    + '.velo .v-t,.velo .v-f,.velo .v-chaine,.velo .v-sol,.velo .v-cote,.velo .v-rappel,.velo .v-niveau,.velo .v-rayon{fill:none;stroke:currentColor;vector-effect:non-scaling-stroke;stroke-linecap:round;stroke-linejoin:round}'
    + '.velo .v-t{stroke-width:1.6px}.velo .v-f{stroke-width:.8px}.velo .v-levier{stroke-width:2.8px}'
    + '.velo .v-chaine{stroke-width:2.4px;stroke-dasharray:3 1.6;stroke-linecap:butt}'
    + '.velo .v-sol{stroke-width:1.6px}'
    + '.velo .v-pneu{fill:none;stroke:currentColor}.velo .v-flanc{fill:none;stroke:#C9A06C}'
    + '.velo .v-c1{fill:var(--v-cadre);stroke:currentColor;stroke-width:3.2px;vector-effect:non-scaling-stroke;stroke-linejoin:round}'
    + '.velo .v-c2{fill:var(--v-cadre);transition:fill .35s}'
    + '.velo .v-m,.velo .v-moyeu{fill:var(--v-metal);stroke:currentColor;stroke-width:1.6px;vector-effect:non-scaling-stroke;stroke-linejoin:round}'
    + '.velo .v-couronne{fill-rule:evenodd}.velo .v-n{fill:currentColor}.velo .v-fond{fill:var(--v-fond)}'
    + '.velo .v-aile{fill:none;stroke:currentColor;stroke-width:9;stroke-linecap:round}'
    + '.velo .v-tige{fill:none;stroke:currentColor;stroke-width:8;stroke-linecap:round;stroke-linejoin:round}.velo .v-tige--forte{stroke-width:11}'
    + '.velo .v-barre{fill:none;stroke:currentColor;stroke-width:11;stroke-linecap:round}'
    + '.velo .v-feu{fill:var(--v-signal);stroke:currentColor;stroke-width:1.6px;vector-effect:non-scaling-stroke}'
    + '.velo .v-rayon{stroke:var(--v-signal);stroke-width:2.2px}'
    + '.velo .v-loin{opacity:.42}'
    + '.velo--mini .v-t,.velo--mini .v-m,.velo--mini .v-moyeu{stroke-width:1.1px}.velo--mini .v-f{stroke-width:.55px}.velo--mini .v-c1{stroke-width:2.2px}'
    + '.velo--mini .v-chaine{stroke-width:1.4px;stroke-dasharray:none}.velo--mini .v-levier{stroke-width:1.6px}';
  P.STYLE = STYLE;
  if (typeof document !== 'undefined' && document.head) {
    var balise = document.createElement('style');
    balise.setAttribute('data-pignon', 'dessin');
    balise.textContent = STYLE;
    document.head.insertBefore(balise, document.head.firstChild);
  }

  /* ---------- Vignettes de composant : le même dessin, recadré ----------
     Rendues en image SVG autonome, pour que rien ne dépasse du cadre. */
  var ZONES = {
    transmission: function (g) { return [g.ar[0] - 165, 122, 435, 290]; },
    guidon: function (g) { return [g.C[0] - 245, g.C[1] - 158, 405, 270]; },
    gb: function (g) { return [g.ar[0] - 400, 400, 510, 340]; },
    pb: function (g) { return [g.ar[0] - 300, 520, 510, 340]; },
    dy: function (g) { return [g.couronne[0] - 180, g.couronne[1] - 150, 405, 270]; },
    bq: function (g) { return [-390, -24, 510, 340]; },
    cadre: function (g) { return [-250, 200, 800, 720]; }
  };
  var tampon;
  P.vignette = function (c, zone, fond) {
    if (!tampon) tampon = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    tampon._tour = 0;
    var g = P.dessiner(tampon, c, { sol: true }), z = ZONES[zone](g);
    var svg = '<svg xmlns="http://www.w3.org/2000/svg" class="velo" viewBox="' + f(z[0]) + ' ' + f(-(z[1] + z[3])) + ' ' + f(z[2]) + ' ' + f(z[3]) + '"'
      + ' style="--v-cadre:' + P.couleur(c.c).hex + ';--surface:' + (fond || '#F7F3E8') + '"><style>' + STYLE + '</style>' + tampon.innerHTML + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  };

  P.VUE = VUE;
})();
