/* Serre Lente : les dessins.
   Les douze plantes sont tracées ici, feuille par feuille, à la manière d'une planche de botaniste :
   trait d'encre fin, aplats d'aquarelle, pot de terre cuite. Aucune image, tout est calculé.
   Chaque plante a sa graine : le dessin est le même d'une page à l'autre. */
(function () {
  'use strict';
  var SL = window.SL;
  var ENCRE = '#2E2731';
  var PI = Math.PI, RAD = PI / 180;

  /* ---------- Outils ---------- */
  function alea(g) {
    var a = g >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function entre(R, a, b) { return a + (b - a) * R(); }
  function sinp(x) { return Math.max(0, Math.sin(x)); }
  /* Repère d'une feuille : origine à l'attache, pointe vers le haut (y négatif). rot en degrés, sens horaire. */
  function repere(x, y, rot, sx, sy) {
    var c = Math.cos(rot * RAD), s = Math.sin(rot * RAD);
    if (sx === undefined) sx = 1;
    if (sy === undefined) sy = 1;
    return function (px, py) { px *= sx; py *= sy; return [x + px * c - py * s, y + px * s + py * c]; };
  }
  function Trace(f) { this.f = f || function (x, y) { return [x, y]; }; this.d = ''; }
  Trace.prototype = {
    pt: function (x, y) { var p = this.f(x, y); return n(p[0]) + ' ' + n(p[1]); },
    M: function (x, y) { this.d += 'M' + this.pt(x, y); return this; },
    L: function (x, y) { this.d += 'L' + this.pt(x, y); return this; },
    Q: function (a, b, x, y) { this.d += 'Q' + this.pt(a, b) + ' ' + this.pt(x, y); return this; },
    C: function (a, b, c, d, x, y) { this.d += 'C' + this.pt(a, b) + ' ' + this.pt(c, d) + ' ' + this.pt(x, y); return this; },
    Z: function () { this.d += 'Z'; return this; }
  };
  function quad(p0, c, p1, t) { var u = 1 - t; return [u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0], u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1]]; }
  function quadTan(p0, c, p1, t) {
    var x = 2 * (1 - t) * (c[0] - p0[0]) + 2 * t * (p1[0] - c[0]), y = 2 * (1 - t) * (c[1] - p0[1]) + 2 * t * (p1[1] - c[1]);
    var l = Math.sqrt(x * x + y * y) || 1; return [x / l, y / l];
  }
  function cub(p0, p1, p2, p3, t) {
    var u = 1 - t, a = u * u * u, b = 3 * u * u * t, c = 3 * u * t * t, d = t * t * t;
    return [a * p0[0] + b * p1[0] + c * p2[0] + d * p3[0], a * p0[1] + b * p1[1] + c * p2[1] + d * p3[1]];
  }
  function cubTan(p0, p1, p2, p3, t) {
    var u = 1 - t;
    var x = 3 * u * u * (p1[0] - p0[0]) + 6 * u * t * (p2[0] - p1[0]) + 3 * t * t * (p3[0] - p2[0]);
    var y = 3 * u * u * (p1[1] - p0[1]) + 6 * u * t * (p2[1] - p1[1]) + 3 * t * t * (p3[1] - p2[1]);
    var l = Math.sqrt(x * x + y * y) || 1; return [x / l, y / l];
  }
  function poly(pts) { var d = '', i; for (i = 0; i < pts.length; i++) d += (i ? 'L' : 'M') + n(pts[i][0]) + ' ' + n(pts[i][1]); return d; }
  /* Élément <path>. r : remplissage, t : couleur du trait (ou rien), e : épaisseur, plus : attributs en plus. */
  function trait(d, r, t, e, plus) {
    return '<path d="' + d + '" fill="' + (r || 'none') + '"' + (t ? ' stroke="' + t + '" stroke-width="' + (e || 1.2) + '"' : ' stroke="none"') + (plus ? ' ' + plus : '') + '/>';
  }

  /* Profils de largeur d'une feuille en ruban, de la base (0) à la pointe (1). */
  var PROFILS = {
    epee: function (t) { return t < .1 ? .6 + .4 * (t / .1) : t < .72 ? 1 : Math.max(0, 1 - Math.pow((t - .72) / .28, 1.7)); },
    herbe: function (t) { return t < .25 ? .62 + .38 * (t / .25) : Math.max(0, 1 - Math.pow((t - .25) / .75, 1.5)); },
    lance: function (t) { return Math.pow(sinp(PI * Math.pow(t, .8)), .85); },
    petiole: function (t) { return t < .3 ? .09 : Math.pow(sinp(PI * Math.pow((t - .3) / .7, .72)), .8) * .91 + .09 * (1 - (t - .3) / .7); },
    tige: function (t) { return 1 - .68 * t; }
  };
  /* Ruban : une feuille qui suit une courbe (p0, contrôle c, p1), de demi-largeur w. */
  function ruban(p0, c, p1, w, profil, N) {
    var G = [], D = [], A = [], i, t, p, tg, l;
    N = N || 16;
    for (i = 0; i <= N; i++) {
      t = i / N; p = quad(p0, c, p1, t); tg = quadTan(p0, c, p1, t); l = w * profil(t);
      A.push(p); G.push([p[0] + tg[1] * l, p[1] - tg[0] * l]); D.push([p[0] - tg[1] * l, p[1] + tg[0] * l]);
    }
    return { G: G, D: D, A: A, d: poly(G.concat(D.slice().reverse())) + 'Z' };
  }

  /* ---------- Le pot de terre cuite ---------- */
  var TERRE = { c: '#CC8D6B', o: '#B67855', l: '#DBA688', t: '#4B3B36' };
  function pot(cx, by, w, h, bas) {
    var ty = by - h, rh = h * (bas ? .26 : .21), rw = w * 1.08, bw = w * (bas ? .62 : .7), ry = Math.max(3.2, w * .045);
    var s = '';
    s += '<ellipse cx="' + cx + '" cy="' + n(by + 1) + '" rx="' + n(bw * .78) + '" ry="5" fill="' + ENCRE + '" opacity=".1" stroke="none"/>';
    /* corps */
    var corps = new Trace().M(cx - w * .47, ty + rh - 1).L(cx - bw / 2, by - 4).Q(cx - bw / 2 + 1, by, cx - bw / 2 + 6, by).L(cx + bw / 2 - 6, by).Q(cx + bw / 2 - 1, by, cx + bw / 2, by - 4).L(cx + w * .47, ty + rh - 1).Z();
    s += trait(corps.d, TERRE.c, ENCRE, 1.3);
    s += trait(new Trace().M(cx + w * .24, ty + rh).L(cx + bw * .27, by - .6).L(cx + bw / 2 - 6, by - .6).Q(cx + bw / 2 - 1.4, by - .6, cx + bw / 2 - .7, by - 4).L(cx + w * .47 - .7, ty + rh).Z().d, TERRE.o);
    s += trait(new Trace().M(cx - w * .36, ty + rh + 5).L(cx - bw * .38, by - 9).d, 'none', TERRE.l, 2.4, 'opacity=".75"');
    /* col */
    var col = new Trace().M(cx - rw / 2, ty).L(cx - rw / 2, ty + rh - 3).Q(cx, ty + rh - 3 + ry * 1.5, cx + rw / 2, ty + rh - 3).L(cx + rw / 2, ty).Z();
    s += trait(col.d, TERRE.c, ENCRE, 1.3);
    s += trait(new Trace().M(cx + rw * .27, ty + 2).L(cx + rw * .27, ty + rh + ry * .3 - 2.2).Q(cx + rw * .4, ty + rh - 2.2, cx + rw / 2 - .7, ty + rh - 3.6).L(cx + rw / 2 - .7, ty + 2).Z().d, TERRE.o);
    s += '<ellipse cx="' + cx + '" cy="' + ty + '" rx="' + n(rw / 2) + '" ry="' + n(ry) + '" fill="' + TERRE.l + '" stroke="' + ENCRE + '" stroke-width="1.3"/>';
    s += '<ellipse cx="' + cx + '" cy="' + n(ty + .6) + '" rx="' + n(rw / 2 - 4) + '" ry="' + n(ry - 1.3) + '" fill="' + TERRE.t + '" stroke="none"/>';
    return s;
  }
  /* Tige ou pétiole : un trait de couleur cerné d'encre. */
  function tige(d, coul, e) {
    return trait(d, 'none', ENCRE, e + 1.9) + trait(d, 'none', coul, e);
  }

  /* ---------- Formes de feuilles ---------- */
  function ovale(f, L, W) {
    return new Trace(f).M(0, 0).C(-W * 1.12, -L * .16, -W * 1.08, -L * .7, 0, -L).C(W * 1.08, -L * .7, W * 1.12, -L * .16, 0, 0).Z().d;
  }
  function demiOvale(f, L, W) {
    return new Trace(f).M(0, 0).C(W * 1.12, -L * .16, W * 1.08, -L * .7, 0, -L).Z().d;
  }
  function coeur(f, L) {
    return new Trace(f).M(0, -L * .06).C(-L * .12, L * .1, -L * .6, L * .08, -L * .57, -L * .36).C(-L * .54, -L * .7, -L * .16, -L * .84, 0, -L)
      .C(L * .16, -L * .84, L * .54, -L * .7, L * .57, -L * .36).C(L * .6, L * .08, L * .12, L * .1, 0, -L * .06).Z().d;
  }

  /* La feuille de monstera : un cœur fendu jusqu'à la nervure, percé de quelques trous.
     Le contour est échantillonné, puis entaillé là où passent les fentes. */
  function monsteraFeuille(f, L, o) {
    var W = L * .58, i, cote, pts, T, src = [], N = 96;
    for (i = 0; i <= 26; i++) src.push(cub([0, 0], [W * .12, L * .17], [W * .82, L * .2], [W, -L * .16], i / 26));
    for (i = 1; i <= N - 26; i++) src.push(cub([W, -L * .16], [W * 1.14, -L * .46], [W * .6, -L * .84], [0, -L], i / (N - 26)));
    var fentes = o.fentes || [], out = { plein: '', veines: '', ombre: '' };
    var contour = new Trace(f), ombre = new Trace(f), veines = new Trace(f), trous = '';
    function cotePts(signe) { return src.map(function (p) { return [p[0] * signe, p[1]]; }); }
    function tracer(T, pts, liste, inverse) {
      /* liste : [indice, profondeur, demi-ouverture] le long du contour ; inverse : on redescend de la pointe vers la base. */
      var ordre = inverse ? pts.slice().reverse() : pts, k, j = 0, e = L * .028;
      var marques = liste.map(function (x) { return { i: inverse ? pts.length - 1 - x[0] : x[0], k: x[1], g: x[2] || 2 }; }).sort(function (a, b) { return a.i - b.i; });
      for (k = 0; k < ordre.length; k++) {
        if (j < marques.length && k === marques[j].i - marques[j].g) {
          var m = marques[j], A = ordre[k], B = ordre[m.i + m.g], P = ordre[m.i];
          var I = [P[0] * m.k, P[1] + L * .1 * (1 - m.k)];
          var ux = A[0] - B[0], uy = A[1] - B[1], ul = Math.sqrt(ux * ux + uy * uy) || 1; ux = ux / ul * e; uy = uy / ul * e;
          T.L(A[0], A[1]);
          T.C(A[0] + (I[0] - A[0]) * .6, A[1] + (I[1] - A[1]) * .6, I[0] + ux, I[1] + uy, I[0], I[1]);
          T.C(I[0] - ux, I[1] - uy, B[0] + (I[0] - B[0]) * .6, B[1] + (I[1] - B[1]) * .6, B[0], B[1]);
          k = m.i + m.g; j++;
        } else T.L(ordre[k][0], ordre[k][1]);
      }
    }
    var droite = cotePts(1), gauche = cotePts(-1);
    var fd = fentes.map(function (x) { return [x[0], x[1], x[2]]; });
    var fg = fentes.map(function (x) { return [x[0] + (o.decal || 3), x[1], x[2]]; });
    contour.M(0, 0); tracer(contour, droite, fd, false); tracer(contour, gauche, fg, true); contour.Z();
    ombre.M(0, 0); tracer(ombre, droite, fd, false); ombre.L(0, 0).Z();
    /* nervures : la centrale, puis une par lobe */
    veines.M(0, -L * .02).L(0, -L * .96);
    function lobes(pts, liste, signe) {
      var bornes = [8].concat(liste.map(function (x) { return x[0]; })).concat([N - 4]), q;
      for (q = 0; q < bornes.length - 1; q++) {
        var mi = Math.round((bornes[q] + bornes[q + 1]) / 2), P = pts[mi];
        var y0 = Math.min(-L * .04, P[1] + L * .16);
        veines.M(0, y0).Q(P[0] * .5, y0 + (P[1] - y0) * .35, P[0] * .86, P[1] * .98 + L * .01);
      }
      /* trous entre la nervure et le fond des fentes */
      if (o.trous) liste.forEach(function (x, r) {
        if (r % 2 === (signe > 0 ? 0 : 1) || r >= liste.length - 1) return;
        var P1 = pts[x[0]], P2 = pts[liste[r + 1][0]];
        var cx = (P1[0] + P2[0]) / 2 * .2, cy = (P1[1] + P2[1]) / 2 + L * .1, a = signe * 32 * RAD, rx = L * .05, ry = L * .024, u, tr = new Trace(f);
        for (u = 0; u < 10; u++) {
          var an = u / 10 * 2 * PI, ex = Math.cos(an) * rx, ey = Math.sin(an) * ry;
          tr[u ? 'L' : 'M'](cx + ex * Math.cos(a) - ey * Math.sin(a), cy - Math.abs(ex * Math.sin(a)) * 0 - (ex * Math.sin(a) * signe * signe) * -1 + ey * Math.cos(a));
        }
        trous += tr.Z().d;
      });
    }
    lobes(droite, fd, 1); lobes(gauche, fg, -1);
    out.plein = contour.d + trous; out.ombre = ombre.d; out.veines = veines.d;
    return out;
  }

  /* =========================================================================
     LES DOUZE PLANTES. Cadre : 320 x 400, pot posé à y = 368, centré sur x = 160.
     ========================================================================= */
  var PLANCHES = {};

  PLANCHES.monstera = function (R) {
    var s = pot(160, 368, 102, 84), haut = 284;
    var V = { a: '#42775A', b: '#356449', n: '#9DBE97', p: '#55805A' };
    var F5 = [[30, .3], [41, .24], [52, .22], [63, .24], [74, .3]], F4 = [[32, .3], [46, .24], [60, .24], [73, .32]], F3 = [[36, .32], [52, .27], [68, .32]];
    var feuilles = [
      { x: 150, y: 150, L: 104, rot: -8,  sx: .96, f: F5, tr: 1, c: V.b, px: 156 },
      { x: 226, y: 172, L: 92,  rot: 46,  sx: .9,  f: F4, tr: 1, c: V.b, px: 166 },
      { x: 92,  y: 186, L: 88,  rot: -52, sx: .88, f: F4, tr: 0, c: V.b, px: 152 },
      { x: 252, y: 262, L: 74,  rot: 88,  sx: .8,  f: F3, tr: 0, c: V.a, px: 170 },
      { x: 66,  y: 268, L: 70,  rot: -94, sx: .78, f: F3, tr: 0, c: V.a, px: 150 },
      { x: 168, y: 256, L: 96,  rot: 12,  sx: 1,   f: F5, tr: 1, c: V.a, px: 160 },
      { x: 118, y: 268, L: 44,  rot: -30, sx: .9,  f: [],  tr: 0, c: '#5C9166', px: 158 }
    ];
    /* chaque feuille et son pétiole dans un groupe, pivot au collet : l'accueil les fait se déplier une à une */
    feuilles.forEach(function (q, i) {
      var pet = 'M' + q.px + ' ' + haut + 'Q' + n(q.px + (q.x - q.px) * .25) + ' ' + n(q.y + (haut - q.y) * .28) + ' ' + q.x + ' ' + q.y;
      s += '<g class="plante__f" style="--k:' + i + ';transform-origin:' + q.px + 'px ' + haut + 'px">' + tige(pet, V.p, 2.4);
      var m = monsteraFeuille(repere(q.x, q.y, q.rot, q.sx, 1), q.L, { fentes: q.f, trous: q.tr, decal: 3 });
      s += trait(m.plein, q.c, ENCRE, 1.25, 'fill-rule="evenodd"');
      s += trait(m.ombre, '#1F3B2C', null, 0, 'opacity=".16"');
      s += trait(m.veines, 'none', V.n, .9, 'opacity=".8"') + '</g>';
    });
    return s;
  };

  PLANCHES.pilea = function (R) {
    var s = pot(160, 368, 88, 72), haut = 296, i;
    var verts = ['#5F9966', '#6EA772', '#528B5C', '#79B07A'];
    s += tige('M160 ' + haut + 'Q163 268 158 232', '#7A6350', 4.4);
    var F = [];
    for (i = 0; i < 19; i++) {
      var a = -178 + i * (176 / 18) + entre(R, -7, 7);
      if (i === 2) a = 158; if (i === 15) a = 22; if (i === 8) a = -96;
      var long = entre(R, 46, 104), oy = entre(R, 236, 276);
      var ex = 158 + Math.cos(a * RAD) * long, ey = oy + Math.sin(a * RAD) * long * .92 + 6;
      F.push({ a: a, ox: 158 + entre(R, -1.5, 1.5), oy: oy, ex: ex, ey: ey, r: 13 + long * .16 + entre(R, -2, 3), v: verts[i % 4] });
    }
    F.sort(function (p, q) { return p.ey - q.ey; });
    F.forEach(function (q) {
      var mx = (q.ox + q.ex) / 2, my = (q.oy + q.ey) / 2 - 10;
      s += tige('M' + n(q.ox) + ' ' + n(q.oy) + 'Q' + n(mx) + ' ' + n(my) + ' ' + n(q.ex) + ' ' + n(q.ey), '#8FA35E', 1.3);
      var cx = q.ex + Math.cos(q.a * RAD) * q.r * .34, cy = q.ey + Math.sin(q.a * RAD) * q.r * .34 - q.r * .12;
      var rot = n(q.a * .25);
      s += '<g transform="rotate(' + rot + ' ' + n(cx) + ' ' + n(cy) + ')"><ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(q.r) + '" ry="' + n(q.r * .9) + '" fill="' + q.v + '" stroke="' + ENCRE + '" stroke-width="1.2"/>'
        + '<path d="M' + n(cx - q.r * .86) + ' ' + n(cy + q.r * .16) + 'A' + n(q.r) + ' ' + n(q.r * .9) + ' 0 0 0 ' + n(cx + q.r * .82) + ' ' + n(cy + q.r * .3) + 'A' + n(q.r * 1.3) + ' ' + n(q.r * 1.1) + ' 0 0 1 ' + n(cx - q.r * .86) + ' ' + n(cy + q.r * .16) + 'Z" fill="#234A34" opacity=".16" stroke="none"/></g>';
      var k, vv = '';
      for (k = 0; k < 6; k++) { var an = (k * 60 + 20) * RAD; vv += 'M' + n(q.ex) + ' ' + n(q.ey - q.r * .1) + 'L' + n(cx + Math.cos(an) * q.r * .72) + ' ' + n(cy + Math.sin(an) * q.r * .64); }
      s += trait(vv, 'none', '#D6E6C0', .7, 'opacity=".5"');
      s += '<circle cx="' + n(q.ex) + '" cy="' + n(q.ey - q.r * .1) + '" r="1.9" fill="#E4EDCB" stroke="none"/>';
    });
    return s;
  };

  PLANCHES.sanseviere = function (R) {
    var s = pot(160, 368, 96, 80), haut = 288;
    var lames = [
      [-6, 252, -14, 9.2], [12, 236, 26, 9], [-20, 214, -44, 8.6], [26, 196, 54, 8.4], [2, 176, 6, 8.8],
      [-30, 150, -66, 7.8], [34, 138, 70, 7.6], [-12, 122, -28, 7.4], [16, 104, 30, 7]
    ];
    lames.forEach(function (l, i) {
      var p0 = [160 + l[0], haut + 2], p1 = [160 + l[2], haut - l[1]];
      var c = [160 + l[0] + (l[2] - l[0]) * .2 + entre(R, -9, 9), haut - l[1] * .5];
      var ext = ruban(p0, c, p1, l[3], PROFILS.epee, 22), int = ruban(p0, c, p1, l[3] * .7, PROFILS.epee, 22);
      s += trait(ext.d, '#D8C66C', ENCRE, 1.25);
      s += trait(int.d, i % 2 ? '#3F6F54' : '#375F4A');
      var b = '', k;
      for (k = 2; k < 20; k++) {
        var g = int.G[k], d = int.D[k], m = int.A[k], j = entre(R, -2.4, 2.4), tg = quadTan(p0, c, p1, k / 22);
        b += 'M' + n(g[0]) + ' ' + n(g[1]) + 'L' + n(m[0] + tg[0] * (3 + j)) + ' ' + n(m[1] + tg[1] * (3 + j)) + 'L' + n(d[0] + tg[0] * j) + ' ' + n(d[1] + tg[1] * j);
      }
      s += trait(b, 'none', '#8DB592', 1.9, 'opacity=".72"');
    });
    return s;
  };

  PLANCHES.calathea = function (R) {
    var s = pot(160, 368, 100, 80), haut = 288;
    var V = { a: '#5A9068', b: '#4C7F5C', r: '#CFE0C4', p: '#7E9A62' };
    var feuilles = [
      { x: 152, y: 190, L: 96, rot: -6,  sx: 1,   px: 158 },
      { x: 212, y: 208, L: 88, rot: 40,  sx: .92, px: 166 },
      { x: 100, y: 214, L: 86, rot: -46, sx: .9,  px: 152 },
      { x: 244, y: 262, L: 74, rot: 82,  sx: .7,  px: 170 },
      { x: 72,  y: 266, L: 72, rot: -86, sx: .68, px: 150 },
      { x: 186, y: 266, L: 80, rot: 22,  sx: 1,   px: 164 },
      { x: 128, y: 272, L: 74, rot: -24, sx: .96, px: 156 }
    ];
    feuilles.forEach(function (q, i) {
      s += tige('M' + q.px + ' ' + haut + 'Q' + n(q.px + (q.x - q.px) * .2) + ' ' + n(q.y + (haut - q.y) * .3) + ' ' + q.x + ' ' + q.y, V.p, 1.8);
      var W = q.L * .5, f = repere(q.x, q.y, q.rot, q.sx, 1), L = q.L;
      s += trait(ovale(f, L, W), i < 3 ? V.b : V.a, ENCRE, 1.25);
      /* rayures argentées, de la nervure au bord */
      var ray = new Trace(f), k, cote;
      for (cote = -1; cote <= 1; cote += 2) for (k = 0; k < 8; k++) {
        var t0 = .07 + k * .105, t1 = Math.min(.95, t0 + .15);
        var P = cub([0, 0], [W * 1.12, -L * .16], [W * 1.08, -L * .7], [0, -L], t1);
        ray.M(0, -L * t0 * .98 - L * .02).Q(cote * P[0] * .5, -L * t0 - L * .07, cote * P[0] * .86, P[1] * .985 + L * .012);
      }
      s += trait(ray.d, 'none', V.r, n(Math.max(2.2, L * .036)), 'opacity=".92"');
      s += trait(demiOvale(f, L, W), '#1F4030', null, 0, 'opacity=".13"');
      s += trait(new Trace(f).M(0, 0).L(0, -L * .97).d, 'none', '#EEF4E2', 1.1);
      s += trait(ovale(f, L, W), 'none', ENCRE, 1.25);
    });
    return s;
  };

  PLANCHES.pothos = function (R) {
    var s = '', by = 132, haut = by - 62;
    /* l'étagère */
    s += '<path d="M34 ' + by + 'H286V' + (by + 9) + 'H34Z" fill="#D7B98F" stroke="' + ENCRE + '" stroke-width="1.3"/>';
    s += '<path d="M62 ' + (by + 9) + 'V' + (by + 30) + 'L86 ' + (by + 9) + 'M258 ' + (by + 9) + 'V' + (by + 30) + 'L234 ' + (by + 9) + '" fill="none" stroke="' + ENCRE + '" stroke-width="1.3"/>';
    s += '<path d="M40 ' + (by + 4.5) + 'H280" fill="none" stroke="#B9976B" stroke-width="1"/>';
    s += pot(160, by, 84, 62);
    var V = ['#5C9862', '#4F8A59', '#6AA56C'], OR = '#E6DA8C';
    function feuille(x, y, rot, L, i) {
      var f = repere(x, y, rot, 1, 1), o = '';
      o += trait(coeur(f, L), V[i % 3], ENCRE, 1.2);
      var t = new Trace(f), g = (i % 2) ? 1 : -1;
      t.M(g * L * .12, -L * .2).Q(g * L * .42, -L * .16, g * L * .4, -L * .42).Q(g * L * .26, -L * .36, g * L * .2, -L * .52).Q(g * L * .08, -L * .34, g * L * .12, -L * .2).Z();
      if (i % 3 !== 1) t.M(-g * L * .1, -L * .56).Q(-g * L * .34, -L * .5, -g * L * .3, -L * .7).Q(-g * L * .14, -L * .74, -g * L * .1, -L * .56).Z();
      if (i % 4 === 0) t.M(-g * L * .2, -L * .14).Q(-g * L * .42, -L * .1, -g * L * .4, -L * .3).Q(-g * L * .24, -L * .26, -g * L * .2, -L * .14).Z();
      o += trait(t.d, OR, null, 0, 'opacity=".95"');
      o += trait(new Trace(f).M(0, -L * .08).Q(L * .03, -L * .5, 0, -L * .95).d, 'none', '#DCEBC6', .9, 'opacity=".85"');
      return o;
    }
    var lianes = [
      { sx: 136, dir: -1, ex: 80,  bas: 372, der: -14 },
      { sx: 184, dir: 1,  ex: 236, bas: 348, der: 12 },
      { sx: 146, dir: -1, ex: 112, bas: 300, der: 10 },
      { sx: 176, dir: 1,  ex: 204, bas: 384, der: -10 },
      { sx: 128, dir: -1, ex: 50,  bas: 262, der: -6 }
    ];
    var nb = 0;
    lianes.forEach(function (l) {
      var P0 = [l.sx, haut + 3], P1 = [l.sx + l.dir * 34, haut - 34], P2 = [l.ex + l.dir * 4, by + 6], P3 = [l.ex + l.der, l.bas];
      s += tige('M' + P0[0] + ' ' + P0[1] + 'C' + P1[0] + ' ' + P1[1] + ' ' + P2[0] + ' ' + P2[1] + ' ' + P3[0] + ' ' + P3[1], '#7FA05C', 1.6);
      var long = l.bas - haut + 60, pas = 25 / long, t, k = 0;
      for (t = .2; t <= 1.001; t += pas * (1 + k * .012)) {
        var p = cub(P0, P1, P2, P3, Math.min(1, t)), tg = cubTan(P0, P1, P2, P3, Math.min(1, t));
        var a = Math.atan2(tg[1], tg[0]) / RAD + 90, cote = (k % 2 ? 1 : -1);
        var L = 31 - 13 * t + entre(R, -2, 2);
        s += feuille(p[0], p[1], a + cote * entre(R, 34, 58), L, nb++);
        k++;
      }
    });
    /* le cœur de la plante, au-dessus du pot */
    [[150, haut + 2, -34, 30], [172, haut + 2, 30, 31], [160, haut + 1, -4, 34], [138, haut + 4, -70, 26], [184, haut + 4, 68, 27]].forEach(function (q) {
      s += tige('M160 ' + (haut + 2) + 'L' + q[0] + ' ' + (q[1] - 12), '#7FA05C', 1.5);
      s += feuille(q[0], q[1] - 12, q[2], q[3], nb++);
    });
    return s;
  };

  PLANCHES.caoutchouc = function (R) {
    var s = pot(160, 368, 100, 84), haut = 284;
    var P0 = [160, haut], C1 = [170, 200], P1 = [156, 62];
    var tr = ruban(P0, C1, P1, 3.4, PROFILS.tige, 14);
    var V = { a: '#2F5544', b: '#3D6A55', n: '#C3D3AB', j: '#6E4A4C' };
    var feuilles = [], i, nbf = 11;
    for (i = 0; i < nbf; i++) {
      var t = .14 + i * (.86 / (nbf - 1)) * .98, p = quad(P0, C1, P1, Math.min(1, t)), cote = i % 2 ? 1 : -1;
      var incl = 96 - 62 * (i / (nbf - 1)) + entre(R, -6, 6);
      feuilles.push({ x: p[0], y: p[1], rot: cote * incl, L: (i > nbf - 3 ? 54 : 80 - i * 1.6) + entre(R, -4, 4), sx: i % 3 === 0 ? .82 : 1, jeune: i === nbf - 1, cote: cote });
    }
    function feuille(q) {
      var a = q.rot * RAD, bx = q.x + Math.sin(a) * 9, by = q.y - Math.cos(a) * 9, o = '';
      o += tige('M' + n(q.x) + ' ' + n(q.y) + 'L' + n(bx) + ' ' + n(by), '#8A9A62', 1.6);
      var f = repere(bx, by, q.rot + q.cote * 6, q.sx, 1), L = q.L, W = L * .31;
      var forme = new Trace(f).M(0, 0).C(-W * 1.1, -L * .1, -W * 1.2, -L * .66, -W * .12, -L * .93).Q(0, -L * 1.02, 0, -L * 1.04).Q(0, -L * 1.02, W * .12, -L * .93).C(W * 1.2, -L * .66, W * 1.1, -L * .1, 0, 0).Z().d;
      o += trait(forme, q.jeune ? V.j : V.a, ENCRE, 1.25);
      o += trait(new Trace(f).M(0, 0).C(-W * 1.1, -L * .1, -W * 1.2, -L * .66, -W * .12, -L * .93).L(0, -L * .9).L(0, 0).Z().d, q.jeune ? '#86595A' : V.b, null, 0, 'opacity=".9"');
      o += trait(new Trace(f).M(-W * .5, -L * .2).Q(-W * .74, -L * .46, -W * .44, -L * .74).d, 'none', '#EAF1DC', 1.5, 'opacity=".4"');
      o += trait(new Trace(f).M(0, -L * .01).L(0, -L * .98).d, 'none', q.jeune ? '#E0B3A8' : V.n, 1.2);
      o += trait(forme, 'none', ENCRE, 1.25);
      return o;
    }
    feuilles.filter(function (q, i) { return i % 3 === 0; }).forEach(function (q) { s += feuille(q); });
    s += trait(tr.d, '#7B6654', ENCRE, 1.2);
    feuilles.filter(function (q, i) { return i % 3 !== 0; }).forEach(function (q) { s += feuille(q); });
    /* le fourreau rouge de la prochaine feuille */
    s += trait(new Trace(repere(P1[0], P1[1] + 3, -5, 1, 1)).M(0, 0).C(-5.5, -8, -3.6, -26, 0, -38).C(3.6, -26, 5.5, -8, 0, 0).Z().d, '#B9484F', ENCRE, 1.2);
    return s;
  };

  PLANCHES.zamioculcas = function (R) {
    var s = pot(160, 368, 100, 80), haut = 288;
    var V = { a: '#35634B', b: '#2C5540', c: '#44775A', t: '#6F9A62' };
    var tiges = [
      { bx: -6, cx: 150, cy: 150, ex: 132, ey: 46,  fond: 1 },
      { bx: 6,  cx: 176, cy: 150, ex: 200, ey: 60,  fond: 1 },
      { bx: -14, cx: 120, cy: 190, ex: 62, ey: 112, fond: 0 },
      { bx: 14, cx: 204, cy: 196, ex: 262, ey: 128, fond: 0 },
      { bx: -2, cx: 154, cy: 200, ex: 166, ey: 100, fond: 0 },
      { bx: 18, cx: 214, cy: 250, ex: 270, ey: 224, fond: 0 },
      { bx: -18, cx: 110, cy: 252, ex: 54, ey: 214, fond: 0 }
    ];
    tiges.forEach(function (q, idx) {
      var P0 = [160 + q.bx, haut + 1], C = [q.cx, q.cy], P1 = [q.ex, q.ey];
      var long = Math.sqrt(Math.pow(P1[0] - P0[0], 2) + Math.pow(P1[1] - P0[1], 2));
      var tr = ruban(P0, C, P1, 4.2, PROFILS.tige, 14), nb = Math.round(long / 19), i, arr = '', av = '';
      var coul = q.fond ? V.b : (idx % 2 ? V.a : V.c);
      function foliole(p, ang, L) {
        var f = repere(p[0], p[1], ang, 1, 1), W = L * .37, o = '';
        var forme = new Trace(f).M(0, 0).C(-W * 1.15, -L * .2, -W, -L * .72, 0, -L).C(W, -L * .72, W * 1.15, -L * .2, 0, 0).Z().d;
        o += trait(forme, coul, ENCRE, 1.15);
        o += trait(new Trace(f).M(-W * .42, -L * .26).Q(-W * .58, -L * .5, -W * .3, -L * .74).d, 'none', '#E6F0D8', 1.3, 'opacity=".38"');
        o += trait(new Trace(f).M(0, -L * .04).L(0, -L * .92).d, 'none', '#1E3C2D', .7, 'opacity=".5"');
        return o;
      }
      for (i = 0; i < nb; i++) {
        var t = .2 + (i + .5) * (.78 / nb), p = quad(P0, C, P1, t), tg = quadTan(P0, C, P1, t), a = Math.atan2(tg[1], tg[0]) / RAD + 90;
        var L = (29 - 9 * t) * (long > 150 ? 1 : .86) + entre(R, -1.5, 1.5), ouv = 62 - 16 * t;
        arr += foliole(p, a - ouv, L);
        av += foliole([p[0] + tg[0] * 5, p[1] + tg[1] * 5], a + ouv, L);
      }
      var pt = quad(P0, C, P1, 1), tt = quadTan(P0, C, P1, 1);
      s += arr + trait(tr.d, V.t, ENCRE, 1.2) + av + foliole(pt, Math.atan2(tt[1], tt[0]) / RAD + 90, 20);
    });
    return s;
  };

  PLANCHES.chlorophytum = function (R) {
    var s = pot(160, 368, 92, 74), haut = 294, i, F = [];
    var V = ['#5F9A5E', '#528C55', '#6CA668'], CR = '#F0ECCB';
    function touffe(cx, cy, nb, lmin, lmax, w, grand) {
      var o = [], k;
      for (k = 0; k < nb; k++) {
        var a = (-176 + k * (172 / (nb - 1)) + entre(R, -5, 5)) * RAD, long = entre(R, lmin, lmax);
        var c = Math.cos(a), si = Math.sin(a), plat = 1 - Math.abs(si);
        var p0 = [cx + c * 3 + entre(R, -3, 3), cy];
        var ct = [p0[0] + c * long * .42, p0[1] + si * long * .82 - long * .12];
        var p1 = [p0[0] + c * long * (.72 + .25 * plat), p0[1] + si * long * .62 + plat * long * (grand ? .5 : .3)];
        o.push({ p0: p0, c: ct, p1: p1, long: long, w: w * entre(R, .85, 1.1), v: V[k % 3], y: p1[1] });
      }
      return o;
    }
    /* les stolons et leurs plantules */
    [[1, 268, 246, 286, 336], [-1, 60, 236, 44, 322], [1, 232, 214, 258, 392 - 60]].forEach(function (q, j) {
      var d = 'M160 ' + (haut - 2) + 'Q' + q[1] + ' ' + (q[2] - 70) + ' ' + q[3] + ' ' + q[4];
      s += trait(d, 'none', ENCRE, 2.4) + trait(d, 'none', '#C9BF74', 1.1);
      touffe(q[3], q[4], 8, 14, 27, 2.1, false).forEach(function (l) {
        var r = ruban(l.p0, l.c, l.p1, l.w, PROFILS.herbe, 8);
        s += trait(r.d, l.v, ENCRE, .95) + trait(poly(r.A.slice(0, 7)), 'none', CR, .9);
      });
    });
    F = touffe(160, haut, 30, 66, 128, 4.3, true);
    F.sort(function (a, b) { return b.long - a.long; });
    F.forEach(function (l) {
      var r = ruban(l.p0, l.c, l.p1, l.w, PROFILS.herbe, 16), m = ruban(l.p0, l.c, quad(l.p0, l.c, l.p1, .9), l.w * .34, PROFILS.herbe, 14);
      s += trait(r.d, l.v, ENCRE, 1.1) + trait(m.d, CR, null, 0, 'opacity=".95"');
    });
    return s;
  };

  PLANCHES.fougere = function (R) {
    var s = pot(160, 368, 92, 72), haut = 296, i, F = [], nb = 19;
    for (i = 0; i < nb; i++) {
      var a = (-178 + i * (176 / (nb - 1)) + entre(R, -5, 5)) * RAD, long = entre(R, 96, 150);
      var c = Math.cos(a), si = Math.sin(a), plat = 1 - Math.abs(si);
      if (Math.abs(c) < .3) long *= 1.12;
      var p0 = [160 + c * 4 + entre(R, -3, 3), haut];
      F.push({ p0: p0, c: [p0[0] + c * long * .4, p0[1] + si * long * .92 - long * .16], p1: [p0[0] + c * long * (.74 + .22 * plat), p0[1] + si * long * .64 + plat * long * .5], long: long, fond: i % 2 === 0 });
    }
    F.sort(function (a, b) { return (b.fond - a.fond) || (b.long - a.long); });
    F.forEach(function (q) {
      var N = Math.round(q.long / 4.4), d = '', k, axe = [];
      for (k = 0; k <= N; k++) {
        var t = k / N, p = quad(q.p0, q.c, q.p1, t), tg = quadTan(q.p0, q.c, q.p1, t);
        axe.push(p);
        if (t < .1) continue;
        var u = (t - .1) / .9, l = 3 + 15 * Math.pow(sinp(PI * Math.pow(u, .62)), .8), cote;
        for (cote = -1; cote <= 1; cote += 2) {
          var nx = tg[1] * cote, ny = -tg[0] * cote;
          var dx = nx * .93 + tg[0] * .36, dy = ny * .93 + tg[1] * .36;
          d += 'M' + n(p[0] - tg[0] * 1.9) + ' ' + n(p[1] - tg[1] * 1.9) + 'Q' + n(p[0] + dx * l * .6 - tg[0] * 2.6) + ' ' + n(p[1] + dy * l * .6 - tg[1] * 2.6) + ' ' + n(p[0] + dx * l) + ' ' + n(p[1] + dy * l)
            + 'Q' + n(p[0] + dx * l * .6 + tg[0] * 2.4) + ' ' + n(p[1] + dy * l * .6 + tg[1] * 2.4) + ' ' + n(p[0] + tg[0] * 1.9) + ' ' + n(p[1] + tg[1] * 1.9) + 'Z';
        }
      }
      s += trait(d, q.fond ? '#55884F' : '#72A65F', q.fond ? '#27432F' : '#2F4D33', .75);
      s += trait(poly(axe), 'none', q.fond ? '#3B6240' : '#4A7545', 1.1);
    });
    return s;
  };

  PLANCHES.kentia = function (R) {
    var s = pot(160, 368, 104, 86), haut = 282;
    var palmes = [
      { bx: -2, c: [150, 110], p1: [92, 30],   fond: 1 },
      { bx: 4,  c: [176, 96],  p1: [246, 40],  fond: 1 },
      { bx: -8, c: [128, 150], p1: [34, 132],  fond: 0 },
      { bx: 10, c: [200, 150], p1: [292, 150], fond: 0 },
      { bx: 0,  c: [164, 150], p1: [176, 22],  fond: 0 }
    ];
    palmes.forEach(function (q, idx) {
      var P0 = [160 + q.bx, haut + 1], C = q.c, P1 = q.p1, k, arr = '', av = '';
      var coul = q.fond ? '#335F48' : (idx % 2 ? '#3F7255' : '#47795A'), nb = 15;
      for (k = 0; k < nb; k++) {
        var t = .42 + k * (.58 / (nb - 1)), p = quad(P0, C, P1, t), tg = quadTan(P0, C, P1, t), u = (t - .42) / .58;
        var L = 22 + 50 * Math.pow(sinp(PI * Math.pow(u, .6)), .7), cote;
        for (cote = -1; cote <= 1; cote += 2) {
          /* la foliole part en avant, de biais, puis retombe sous son poids */
          var a = Math.atan2(tg[1], tg[0]) + cote * (64 - 26 * u) * RAD;
          var dx = Math.cos(a), dy = Math.sin(a);
          var p1 = [p[0] + dx * L * .92, p[1] + dy * L * .78 + L * .42];
          var ct = [p[0] + dx * L * .56, p[1] + dy * L * .6 - L * .04];
          var r = ruban(p, ct, p1, 3.3, PROFILS.lance, 9), o = trait(r.d, coul, ENCRE, .95) + trait(poly(r.A.slice(1, 8)), 'none', '#1E3A2C', .6, 'opacity=".45"');
          if (dy < tg[1] - .02 || (cote < 0 && Math.abs(tg[0]) < .25)) arr += o; else av += o;
        }
      }
      var axe = ruban(P0, C, P1, 2.5, PROFILS.tige, 18);
      s += arr + trait(axe.d, '#6D9460', ENCRE, 1.1) + av;
    });
    return s;
  };

  PLANCHES.philodendron = function (R) {
    var s = pot(160, 368, 100, 80), haut = 288;
    var feuilles = [
      [-4, 150, 60, 118, 44, 19], [6, 178, 70, 214, 34, 19], [-10, 120, 120, 66, 84, 18], [12, 206, 130, 262, 100, 18],
      [0, 166, 120, 176, 58, 20], [-14, 104, 190, 38, 168, 16], [14, 222, 196, 284, 180, 16], [-4, 138, 170, 110, 112, 17], [8, 190, 180, 226, 132, 17]
    ];
    feuilles.forEach(function (q, i) {
      var P0 = [160 + q[0], haut + 1], C = [q[1], q[2]], P1 = [q[3], q[4]];
      var r = ruban(P0, C, P1, q[5], PROFILS.petiole, 26), coul = i < 4 ? '#2D5743' : (i % 2 ? '#386650' : '#3F6F57');
      s += trait(r.d, coul, ENCRE, 1.25);
      var k, v = '', om = [];
      for (k = 8; k <= 26; k++) om.push(r.D[k]);
      for (k = 26; k >= 8; k--) om.push(r.A[k]);
      s += trait(poly(om) + 'Z', '#182F24', null, 0, 'opacity=".16"');
      [-.6, -.3, .3, .6].forEach(function (g) {
        var pts = [];
        for (k = 9; k <= 24; k++) { var e = g < 0 ? r.G[k] : r.D[k], a = Math.abs(g); pts.push([r.A[k][0] + (e[0] - r.A[k][0]) * a, r.A[k][1] + (e[1] - r.A[k][1]) * a]); }
        v += poly(pts);
      });
      s += trait(v, 'none', '#A9C5A2', .6, 'opacity=".42"');
      s += trait(poly(r.A.slice(0, 26)), 'none', '#B5CDA8', 1.1, 'opacity=".9"');
    });
    return s;
  };

  PLANCHES.echeveria = function (R) {
    var s = pot(160, 368, 150, 62, true), cy = 266, cx = 160, RM = 96;
    var rangs = [
      { r: 96, nb: 12, l: 58, w: 21, c: '#93B4A4', d: 0 },
      { r: 74, nb: 11, l: 50, w: 19, c: '#A0BFAE', d: 15 },
      { r: 52, nb: 9,  l: 40, w: 16, c: '#AECAB9', d: 4 },
      { r: 32, nb: 7,  l: 28, w: 12, c: '#BBD4C3', d: 22 },
      { r: 15, nb: 5,  l: 15, w: 7.5, c: '#C8DDCD', d: 8 }
    ];
    function ecran(x, y, lev) { return [cx + x, cy + y * .5 - lev]; }
    rangs.forEach(function (g, gi) {
      var liste = [], k;
      for (k = 0; k < g.nb; k++) liste.push((k * 360 / g.nb + g.d + entre(R, -4, 4)) * RAD);
      liste.sort(function (a, b) { return Math.sin(a) - Math.sin(b); });
      liste.forEach(function (a) {
        var c = Math.cos(a), si = Math.sin(a), r0 = g.r - g.l;
        function P(u, v) {
          /* u : le long de la feuille (0 à 1), v : en travers. La feuille se relève vers sa pointe. */
          var rr = r0 + u * g.l, x = rr * c - v * si, y = rr * si + v * c;
          var lev = (1 - rr / RM) * 30 + u * u * (6 + gi * 3.4);
          return ecran(x, y, lev);
        }
        var w = g.w, pts = [], u, pas = 10;
        var prof = function (u) { return u < .72 ? .42 + .58 * Math.sin((u / .72) * PI / 2) : Math.pow(Math.max(0, 1 - Math.pow((u - .72) / .28, 2.1)), .62); };
        for (u = 0; u <= pas; u++) pts.push(P(u / pas, -w * prof(u / pas)));
        var bout = P(1.07, 0);
        pts.push(bout);
        for (u = pas; u >= 0; u--) pts.push(P(u / pas, w * prof(u / pas)));
        s += trait(poly(pts) + 'Z', g.c, ENCRE, 1.15);
        /* la moitié à l'ombre, le pli central, la pointe rosée */
        var om = [];
        for (u = 0; u <= pas; u++) om.push(P(u / pas, w * prof(u / pas) * (c > 0 ? 1 : -1)));
        om.push(bout);
        for (u = pas; u >= 0; u--) om.push(P(u / pas, 0));
        s += trait(poly(om) + 'Z', '#3F6659', null, 0, 'opacity=".16"');
        s += trait(poly([P(.12, 0), P(.5, 0), P(.86, 0)]), 'none', '#7FA392', .8, 'opacity=".8"');
        s += trait(poly([P(.93, -w * .2), bout, P(.93, w * .2)]) + 'Z', '#D98E93', null, 0, 'opacity=".9"');
      });
    });
    return s;
  };

  /* ---------- Rendu ---------- */
  var cache = {};
  function corps(id) {
    if (!cache[id]) {
      var graine = 0, i;
      for (i = 0; i < id.length; i++) graine = graine * 31 + id.charCodeAt(i) | 0;
      cache[id] = PLANCHES[id] ? PLANCHES[id](alea(graine)) : '';
    }
    return cache[id];
  }
  /* o.titre : texte lu à la place du dessin ; o.cls : classe en plus. */
  SL.dessin = function (id, o) {
    o = o || {};
    var acces = o.titre ? ' role="img" aria-label="' + o.titre.replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"';
    return '<svg class="plante' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 320 400"' + acces + ' focusable="false">'
      + '<g class="plante__g" stroke-linejoin="round" stroke-linecap="round">' + corps(id) + '</g></svg>';
  };

  /* ---------- Pictogrammes au trait ---------- */
  var PICTOS = {
    fleche: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    retour: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    croix: '<path d="M5 5l14 14M19 5L5 19"/>',
    coche: '<path d="M4.5 12.5l4.8 4.8L19.5 7"/>',
    plus: '<path d="M4 12h16M12 4v16"/>',
    moins: '<path d="M4 12h16"/>',
    lien: '<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1.2 1.2M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1.2-1.2"/>',
    panier: '<path d="M5 9h14l-1.4 10.2a1 1 0 0 1-1 .8H7.4a1 1 0 0 1-1-.8zM9 9V7a3 3 0 0 1 6 0v2"/>',
    /* lumière : quatre fenêtres, du nord au plein soleil */
    'lum-1': '<rect x="5" y="3.5" width="14" height="17" rx="7"/><path d="M12 3.5v17M5 12h14" opacity=".45"/><path d="M5.6 14.5h12.8v2.5a6.4 6.4 0 0 1-12.8 0z" fill="currentColor" stroke="none" opacity=".22"/>',
    'lum-2': '<rect x="5" y="3.5" width="14" height="17" rx="7"/><path d="M12 3.5v17M5 12h14" opacity=".45"/><path d="M5.6 12h12.8v5a6.4 6.4 0 0 1-12.8 0z" fill="currentColor" stroke="none" opacity=".22"/>',
    'lum-3': '<rect x="5" y="3.5" width="14" height="17" rx="7"/><path d="M12 3.5v17M5 12h14" opacity=".45"/><path d="M5.6 8.4h12.8V17a6.4 6.4 0 0 1-12.8 0z" fill="currentColor" stroke="none" opacity=".22"/>',
    'lum-4': '<circle cx="12" cy="12" r="4.2"/><path d="M12 2.5v2.6M12 18.9v2.6M2.5 12h2.6M18.9 12h2.6M5.3 5.3l1.8 1.8M16.9 16.9l1.8 1.8M18.7 5.3l-1.8 1.8M7.1 16.9l-1.8 1.8"/>',
    goutte: '<path d="M12 3.2c3.2 4.2 5.6 7.2 5.6 10.4a5.6 5.6 0 0 1-11.2 0c0-3.2 2.4-6.2 5.6-10.4z"/>',
    patte: '<circle cx="7" cy="9.4" r="1.7"/><circle cx="11" cy="6.4" r="1.7"/><circle cx="15.4" cy="7.4" r="1.7"/><circle cx="18" cy="11.4" r="1.7"/><path d="M8.4 16.4c0-2.6 2-4.6 4.2-4.6s4.4 1.6 4.4 4.4c0 1.8-1.4 2.6-2.6 2.6-.9 0-1.2-.5-2-.5s-1.2.6-2 .6c-1.1 0-2-.9-2-2.500z"/>',
    feuille: '<path d="M5 19c0-8 5-13.500 14-14 .5 9-5 14-14 14zM5 19l8-8"/>',
    etagere: '<path d="M3 15h18M6 15v4M18 15v4"/><path d="M9.500 15v-4h5v4M12 11V8M12 8c-2 0-3-1-3-3 2 0 3 1 3 3zM12 8c2 0 3-1 3-3-2 0-3 1-3 3z"/>',
    meuble: '<rect x="3.5" y="11" width="17" height="9" rx="1"/><path d="M3.5 15.500h17M11 13.200h2M11 17.700h2"/><path d="M12 11V6M12 7.500c-2.200 0-3.400-1.100-3.400-3.200 2.200 0 3.400 1.100 3.400 3.200zM12 6c2.200 0 3.400-1.100 3.400-3.200C13.200 2.800 12 3.900 12 6z"/>',
    sol: '<path d="M3 21h18"/><path d="M9 21l-1-5h8l-1 5"/><path d="M12 16V5M12 9c-3 0-4.500-1.500-4.500-4.500C10.500 4.500 12 6 12 9zM12 12c3 0 4.500-1.500 4.500-4.500C13.500 7.500 12 9 12 12z"/>',
    camion: '<path d="M2.500 6.500h11v10h-11zM13.500 10h4l3 3.200v3.300h-7z"/><circle cx="7" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>',
    horloge: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7.500V12l3 2"/>',
    echange: '<path d="M4 9h14l-3-3M20 15H6l3 3"/>'
  };
  SL.picto = function (nom, cls) {
    return '<svg class="picto' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (PICTOS[nom] || '') + '</svg>';
  };

  /* ---------- La photo de la plante ----------
     Le cadre de la planche botanique ne bouge pas : seul le dessin central
     devient une vraie plante. Si la photo manque, le dessin reprend sa place. */
  var AVEC_PHOTO = ['monstera', 'pilea', 'sanseviere', 'calathea', 'pothos', 'caoutchouc',
    'zamioculcas', 'chlorophytum', 'fougere', 'kentia', 'philodendron', 'echeveria'];

  SL.photo = function (id, o) {
    o = o || {};
    if (AVEC_PHOTO.indexOf(id) < 0) return SL.dessin(id, o);
    var b = 'assets/img/' + id;
    var p = SL.plante ? SL.plante(id) : null;
    var alt = o.titre || ((p ? p.nom + ', ' + p.latin : id) + ', en pot');
    return '<img class="plante-photo" src="' + b + '-800.webp"'
      + ' srcset="' + b + '-480.webp 480w, ' + b + '-800.webp 800w, ' + b + '-1280.webp 1280w"'
      + ' sizes="' + (o.sizes || '(max-width: 700px) 92vw, 30vw') + '"'
      + ' width="800" height="1000" alt="' + String(alt).replace(/"/g, '&quot;') + '"'
      + ' loading="' + (o.urgent ? 'eager' : 'lazy') + '" decoding="async">';
  };

})();
