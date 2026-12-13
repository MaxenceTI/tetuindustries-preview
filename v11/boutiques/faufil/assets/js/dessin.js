/* Faufil : les dessins. Dessins techniques à plat, pièces de patron, plan de coupe, vignettes du pas-à-pas.
   Tout est tracé en SVG à partir de quelques cotes par modèle. */
(function () {
  'use strict';
  var FF = window.FF;
  function n(v) { return Math.round(v * 10) / 10; }

  var G = {
    canut:     { k: 'haut', col: 'chemise', sw: 88, cw: 80, hC: [330, 84, 10], hL: [432, 88, 13], bout: 1, poche: 1, manche: 'longue', poignet: 1 },
    saone:     { k: 'haut', col: 'v', dep: 72, sw: 80, cw: 74, taille: [218, 58], hC: [398, 112, 5], hL: [492, 130, 5], manche: 'courte' },
    traboule:  { k: 'haut', col: 'rond', dep: 30, sw: 84, cw: 80, hC: [300, 84, 0], hL: [384, 88, 0], manche: 'courte', fentes: 1 },
    soierie:   { k: 'haut', col: 'rond', dep: 18, sw: 82, cw: 80, hC: [312, 98, 4], hL: [392, 106, 4], manche: '34', emp: 1 },
    fourviere: { k: 'haut', col: 'chemise', sw: 94, cw: 90, hC: [322, 90, 0], hL: [404, 92, 0], bout: 2, poche: 1, poches: 1, manche: 'longue' },
    brotteaux: { k: 'haut', col: 'tailleur', dep: 118, sw: 96, cw: 92, hC: [392, 94, 0], hL: [496, 98, 0], bout: 3, rabats: 1, manche: 'longue' },
    bellecour: { k: 'pantalon' },
    presquile: { k: 'jupe' }
  };

  function haut(g, o) {
    var cx = 200, ny = 46, nw = 30, sw = o.manches ? g.sw : g.sw - 12, sy = 62, uy = 152, cw = g.cw;
    var h = o.long ? g.hL : g.hC, hy = h[0], hw = h[1], hc = h[2], ta = g.taille, s = '', bas = hy + hc;
    var dep = g.dep || 26;
    function X(d) { return n(cx + d); }
    if (o.manches) {
      var m = g.manche === 'longue' ? { len: 252, dx: 70, w: 32 } : g.manche === '34' ? { len: 172, dx: 54, w: 38 } : { len: 74, dx: 32, w: 56 };
      var a = Math.atan2(m.dx, m.len);
      [1, -1].forEach(function (sg) {
        var c1x = cx + sg * (sw + m.dx), c1y = sy + m.len, c2x = c1x - sg * m.w * Math.cos(a), c2y = c1y + m.w * Math.sin(a);
        s += '<path class="d-f" d="M' + X(sg * sw) + ' ' + sy + 'Q' + X(sg * (sw + 16)) + ' ' + (sy + 20) + ' ' + n(c1x) + ' ' + n(c1y) + 'L' + n(c2x) + ' ' + n(c2y)
          + 'L' + X(sg * cw) + ' ' + uy + 'C' + X(sg * (cw - 14)) + ' ' + (uy - 12) + ' ' + X(sg * (sw - 8)) + ' ' + (sy + 40) + ' ' + X(sg * sw) + ' ' + sy + 'Z"/>';
        var k = (g.poignet || g.manche === '34') ? 17 : 8, ux = sg * Math.sin(a) * k, uv = Math.cos(a) * k;
        s += '<path class="' + (k > 8 ? 'd-l' : 'd-p') + '" d="M' + n(c1x - ux) + ' ' + n(c1y - uv) + 'L' + n(c2x - ux) + ' ' + n(c2y - uv) + '"/>';
        if (k > 8) s += '<circle class="d-b" cx="' + n((c1x * 3 + c2x) / 4 - ux / 2) + '" cy="' + n((c1y * 3 + c2y) / 4 - uv / 2) + '" r="2.6"/>';
        bas = Math.max(bas, c2y);
      });
    }
    /* Fond d'encolure (le dos vu par l'ouverture). */
    s += '<path class="d-i" d="M' + X(-nw) + ' ' + ny + 'Q' + cx + ' ' + (ny - 11) + ' ' + X(nw) + ' ' + ny + 'L' + cx + ' ' + (ny + Math.min(dep, 40)) + 'Z"/>';
    var enc = g.col === 'rond'
      ? 'C' + X(-nw + 6) + ' ' + n(ny + dep * 1.3) + ' ' + X(nw - 6) + ' ' + n(ny + dep * 1.3) + ' ' + X(nw) + ' ' + ny
      : 'L' + cx + ' ' + (ny + dep) + 'L' + X(nw) + ' ' + ny;
    function cote(sg) {
      return ta ? 'C' + X(sg * (cw - 2)) + ' ' + (uy + 30) + ' ' + X(sg * ta[1]) + ' ' + (ta[0] - 22) + ' ' + X(sg * ta[1]) + ' ' + ta[0] + 'L' + X(sg * hw) + ' ' + hy : 'L' + X(sg * hw) + ' ' + hy;
    }
    function coteHaut(sg) {
      return ta ? 'L' + X(sg * ta[1]) + ' ' + ta[0] + 'C' + X(sg * ta[1]) + ' ' + (ta[0] - 22) + ' ' + X(sg * (cw - 2)) + ' ' + (uy + 30) + ' ' + X(sg * cw) + ' ' + uy : 'L' + X(sg * cw) + ' ' + uy;
    }
    s += '<path class="d-f d-corps" d="M' + X(-nw) + ' ' + ny + enc + 'L' + X(sw) + ' ' + sy
      + 'C' + X(sw - 8) + ' ' + (sy + 40) + ' ' + X(cw - 14) + ' ' + (uy - 12) + ' ' + X(cw) + ' ' + uy + cote(1)
      + (hc ? 'Q' + cx + ' ' + (hy + hc * 2) + ' ' + X(-hw) + ' ' + hy : 'L' + X(-hw) + ' ' + hy) + coteHaut(-1)
      + 'C' + X(-(cw - 14)) + ' ' + (uy - 12) + ' ' + X(-(sw - 8)) + ' ' + (sy + 40) + ' ' + X(-sw) + ' ' + sy + 'Z"/>';
    /* Ourlet piqué. */
    s += '<path class="d-p" d="M' + X(-hw + 3) + ' ' + (hy - 8) + (hc ? 'Q' + cx + ' ' + (hy + hc * 2 - 8) + ' ' : 'L') + X(hw - 3) + ' ' + (hy - 8) + '"/>';
    if (!o.manches) [1, -1].forEach(function (sg) {
      s += '<path class="d-p" d="M' + X(sg * (sw - 6)) + ' ' + (sy + 2) + 'C' + X(sg * (sw - 14)) + ' ' + (sy + 40) + ' ' + X(sg * (cw - 18)) + ' ' + (uy - 8) + ' ' + X(sg * (cw - 5)) + ' ' + (uy + 3) + '"/>';
    });
    var i, y;
    if (ta) {
      s += '<path class="d-l" d="M' + X(-ta[1]) + ' ' + ta[0] + 'H' + X(ta[1]) + '"/>';
      for (i = -ta[1] + 8; i < ta[1]; i += 11) s += '<path class="d-t" d="M' + X(i) + ' ' + (ta[0] + 4) + 'v' + (9 + (Math.abs(i) % 3) * 3) + '"/>';
      [1, -1].forEach(function (sg) { s += '<path class="d-t" d="M' + X(sg * 30) + ' ' + (ta[0] - 2) + 'L' + X(sg * 34) + ' ' + (ta[0] - 46) + '"/>'; });
    }
    if (g.emp) {
      s += '<path class="d-l" d="M' + X(-sw + 9) + ' ' + (sy + 30) + 'Q' + cx + ' ' + (sy + 66) + ' ' + X(sw - 9) + ' ' + (sy + 30) + '"/>';
      for (i = -5; i <= 5; i++) { y = sy + 51 - i * i * .68; s += '<path class="d-t" d="M' + X(i * 12) + ' ' + n(y) + 'v' + (10 + (i + 5) % 3 * 3) + '"/>'; }
    }
    if (g.col === 'rond') s += '<path class="d-p" d="M' + X(-nw - 5) + ' ' + (ny + 5) + 'C' + X(-nw + 3) + ' ' + n(ny + dep * 1.3 + 9) + ' ' + X(nw - 3) + ' ' + n(ny + dep * 1.3 + 9) + ' ' + X(nw + 5) + ' ' + (ny + 5) + '"/>';
    if (g.col === 'v') s += '<path class="d-p" d="M' + X(-nw - 6) + ' ' + (ny + 4) + 'L' + cx + ' ' + (ny + dep + 9) + 'L' + X(nw + 6) + ' ' + (ny + 4) + '"/>';
    /* Boutonnage. */
    var y0 = ny + dep + 16, pas = g.bout === 1 ? 37 : g.bout === 2 ? 50 : 58, r = g.bout === 1 ? 3 : g.bout === 2 ? 4.4 : 5.4;
    if (g.bout === 1) s += '<path class="d-l" d="M' + X(-9) + ' ' + (ny + dep + 8) + 'V' + n(hy + hc * .96) + 'M' + X(9) + ' ' + (ny + dep + 8) + 'V' + n(hy + hc * .96) + '"/>';
    if (g.bout === 2) s += '<path class="d-l" d="M' + X(10) + ' ' + (ny + dep + 10) + 'V' + hy + '"/><path class="d-p" d="M' + X(24) + ' ' + (ny + dep + 26) + 'V' + (hy - 8) + '"/>';
    if (g.bout === 3) s += '<path class="d-l" d="M' + X(12) + ' ' + (ny + dep - 6) + 'V' + hy + '"/>';
    if (g.bout) for (y = y0; y < hy - (g.bout === 3 ? 150 : 24); y += pas) s += '<circle class="d-b" cx="' + cx + '" cy="' + y + '" r="' + r + '"/>';
    function poche(x, yy, w, hh) { return '<path class="d-f d-fin" d="M' + X(x) + ' ' + yy + 'h' + w + 'v' + n(hh * .84) + 'l' + (-w / 2) + ' ' + n(hh * .16) + 'l' + (-w / 2) + ' ' + n(-hh * .16) + 'Z"/><path class="d-p" d="M' + X(x + 3) + ' ' + (yy + 7) + 'h' + (w - 6) + '"/>'; }
    if (g.poche) s += poche(26, sy + 74, 36, 40);
    if (g.poches) s += poche(22, hy - 100, 52, 60) + poche(-74, hy - 100, 52, 60);
    if (g.rabats) [22, -72].forEach(function (x) { s += '<path class="d-f d-fin" d="M' + X(x) + ' 286h50v15h-50Z"/><path class="d-p" d="M' + X(x + 3) + ' 297h44"/>'; });
    if (g.fentes) [1, -1].forEach(function (sg) { s += '<path class="d-l" d="M' + X(sg * hw) + ' ' + (hy - 30) + 'h' + (-sg * 7) + '"/>'; });
    /* Cols. */
    if (g.col === 'chemise') {
      var e = g.bout === 2 ? 5 : 0;
      [1, -1].forEach(function (sg) {
        s += '<path class="d-f" d="M' + X(sg * (nw - 3)) + ' ' + (ny - 8) + 'Q' + X(sg * (nw + 12 + e)) + ' ' + (ny - 2) + ' ' + X(sg * (nw + 13 + e)) + ' ' + (ny + 9)
          + 'L' + X(sg * (23 + e)) + ' ' + (ny + 47 + e) + 'L' + X(sg * 1.5) + ' ' + (ny + dep - 1) + 'Q' + X(sg * (nw - 12)) + ' ' + (ny + 10) + ' ' + X(sg * (nw - 3)) + ' ' + (ny - 8) + 'Z"/>';
      });
      s += '<path class="d-l" d="M' + X(-nw + 3) + ' ' + (ny - 8) + 'Q' + cx + ' ' + (ny - 17) + ' ' + X(nw - 3) + ' ' + (ny - 8) + '"/>';
    }
    if (g.col === 'tailleur') {
      [1, -1].forEach(function (sg) {
        s += '<path class="d-f" d="M' + X(sg * (nw - 2)) + ' ' + (ny - 8) + 'Q' + X(sg * (nw + 14)) + ' ' + (ny - 2) + ' ' + X(sg * (nw + 16)) + ' ' + (ny + 10) + 'L' + X(sg * 60) + ' ' + (ny + 40) + 'L' + X(sg * 43) + ' ' + (ny + 46) + 'L' + X(sg * nw) + ' ' + (ny + 4) + 'Z"/>';
        s += '<path class="d-f" d="M' + X(sg * nw) + ' ' + (ny + 4) + 'L' + X(sg * 43) + ' ' + (ny + 46) + 'L' + X(sg * 62) + ' ' + (ny + 58) + 'Q' + X(sg * 36) + ' ' + (ny + 90) + ' ' + X(sg * (sg > 0 ? 12 : -8)) + ' ' + (ny + dep - (sg > 0 ? 6 : 0)) + 'Z"/>';
      });
      s += '<path class="d-l" d="M' + X(-nw + 2) + ' ' + (ny - 8) + 'Q' + cx + ' ' + (ny - 17) + ' ' + X(nw - 2) + ' ' + (ny - 8) + '"/>';
    }
    return { s: s, bas: bas };
  }

  function pantalon(o) {
    var hy = o.long ? 492 : 262, ex = o.long ? 84 : 90, ix = o.long ? 16 : 10, s, x;
    s = '<path class="d-f d-corps" d="M138 40H262L264 60Q286 112 ' + (200 + ex) + ' 176V' + hy + 'H' + (200 + ix) + 'L200 198L' + (200 - ix) + ' ' + hy + 'H' + (200 - ex) + 'V176Q114 112 136 60Z"/>';
    s += '<path class="d-l" d="M136 60H264M200 60V198"/>';
    for (x = 143; x < 262; x += 7) s += '<path class="d-t" d="M' + x + ' 44v' + (x % 2 ? 12 : 9) + '"/>';
    s += '<path class="d-l" d="M240 60Q246 104 ' + (200 + ex - 4) + ' 128M160 60Q154 104 ' + (200 - ex + 4) + ' 128"/>';
    s += '<path class="d-p" d="M' + (200 + ix + 3) + ' ' + (hy - 11) + 'H' + (200 + ex - 2) + 'M' + (200 - ex + 2) + ' ' + (hy - 11) + 'H' + (200 - ix - 3) + '"/>';
    if (!o.long) s += '<path class="d-l" d="M' + (200 + ix + 1.5) + ' ' + (hy - 22) + 'H' + (200 + ex) + 'M' + (200 - ex) + ' ' + (hy - 22) + 'H' + (200 - ix - 1.5) + '"/>';
    s += '<path class="d-l" d="M200 64q-16 14-13 30M200 64q16 14 13 30"/>';
    return { s: s, bas: hy };
  }

  function jupe(o) {
    var hy = o.long ? 432 : 252, hw = o.long ? 130 : 100, s, y;
    s = '<path class="d-f d-corps" d="M142 40H258L260 60L' + (200 + hw) + ' ' + hy + 'Q200 ' + (hy + 20) + ' ' + (200 - hw) + ' ' + hy + 'L140 60Z"/>';
    s += '<path class="d-l" d="M140 60H260M190 40V' + (hy + 9.6) + 'M210 40V' + (hy + 9.6) + '"/>';
    s += '<path class="d-p" d="M' + (203 - hw) + ' ' + (hy - 9) + 'Q200 ' + (hy + 11) + ' ' + (197 + hw) + ' ' + (hy - 9) + '"/>';
    s += '<circle class="d-b" cx="200" cy="50" r="3.6"/>';
    for (y = 84; y < hy - 14; y += 40) s += '<circle class="d-b" cx="200" cy="' + y + '" r="3.6"/>';
    [224, 134].forEach(function (x) { s += '<path class="d-f d-fin" d="M' + x + ' 96h42v40l-21 8l-21-8Z"/><path class="d-p" d="M' + (x + 3) + ' 103h36"/>'; });
    return { s: s, bas: hy + 10 };
  }

  /* Dessin à plat d'un patron. o : { long, manches }. */
  FF.plat = function (p, o, opt) {
    opt = opt || {};
    o = FF.options(p, o || {});
    var g = G[p.id], d = g.k === 'haut' ? haut(g, o) : g.k === 'pantalon' ? pantalon(o) : jupe(o);
    var H = opt.fixe ? 520 : Math.ceil(d.bas + 26);
    return '<svg class="plat" viewBox="14 14 372 ' + (H - 14) + '" ' + (opt.titre ? 'role="img" aria-label="' + opt.titre + '"' : 'aria-hidden="true" focusable="false"') + '>' + d.s + '</svg>';
  };

  /* ---------- Pièces de patron : formes dans un carré unité (u = travers, v = droit-fil) ---------- */
  var FORMES = {
    devant: 'M0 .1Q.28 .1 .3 0L.84 .06Q.76 .3 1 .31L1 1L0 1Z',
    dos: 'M0 .03Q.2 .03 .3 0L.84 .05Q.8 .28 1 .3L1 1L0 1Z',
    manche: 'M0 .3C.22 .28 .3 0 .5 0C.7 0 .78 .28 1 .3L.84 1L.16 1Z',
    jambe: 'M.24 0L.94 0Q1 .16 1 .3L.86 1L.2 1L0 .33Q.2 .3 .24 0Z',
    jupe: 'M0 0L.62 0L1 .97Q.5 1.02 0 1Z',
    empiecement: 'M0 .3Q.2 .25 .3 0L1 .34L1 1L0 1Z',
    col: 'M.12 0L.88 0L1 1L0 1Z',
    poche: 'M0 0L1 0L1 .82L.5 1L0 .82Z',
    sac: 'M0 0L.6 0Q1 .1 1 .5Q1 1 .5 1Q0 1 0 .6Z',
    parementure: 'M0 .5Q.5 .5 .6 0L1 0Q.9 1 0 1Z',
    rect: 'M0 0L1 0L1 1L0 1Z'
  };
  /* tr(u, v) -> [x, y] */
  function tracer(f, tr) {
    return (FORMES[f] || FORMES.rect).replace(/(-?[\d.]+) (-?[\d.]+)/g, function (_, u, v) { var q = tr(+u, +v); return n(q[0]) + ' ' + n(q[1]); });
  }
  FF.forme = tracer;

  /* Pièce seule, debout, avec droit-fil et crans. */
  FF.piece = function (pc, num) {
    var k = 100 / Math.max(pc.w, pc.h), w = pc.w * k, h = pc.h * k, x0 = (120 - w) / 2, y0 = (120 - h) / 2;
    var d = tracer(pc.f, function (u, v) { return [x0 + u * w, y0 + v * h]; });
    var gx = x0 + w * .5, s = '<svg class="piece" viewBox="0 0 120 120" aria-hidden="true" focusable="false"><path class="pc-f" d="' + d + '"/>';
    if (h > 34) s += '<path class="pc-g" d="M' + n(gx) + ' ' + n(y0 + h * .3) + 'V' + n(y0 + h * .8) + 'm-3 -5l3 5l3 -5M' + n(gx - 3) + ' ' + n(y0 + h * .3 + 5) + 'l3 -5l3 5"/>';
    if (pc.pli) s += '<path class="pc-pli" d="M' + n(x0 - 4) + ' ' + n(y0 + h * .12) + 'V' + n(y0 + h * .94) + '"/>';
    s += '<path class="pc-c" d="M' + n(x0 + w) + ' ' + n(y0 + h * .62) + 'h-5M' + n(x0 + w * .5) + ' ' + n(y0 + h) + 'v-5"/>';
    s += '<text class="pc-n" x="' + n(x0 + w * .5 + (h > 34 ? 9 : 0)) + '" y="' + n(y0 + h * .56) + '">' + num + '</text></svg>';
    return s;
  };

  /* Plan de coupe : tissu plié en deux, pliure en bas, longueur à l'horizontale. */
  FF.planDeCoupe = function (c) {
    var W = c.laize / 2, L = c.cm, k = 560 / Math.max(L, 150), larg = W * k, lon = L * k, x0 = 20, y0 = 26, s;
    var noms = [];
    s = '<svg class="plan" viewBox="0 0 600 ' + n(larg + 78) + '" role="img" aria-label="Plan de coupe : ' + c.plan.poses.length + ' pièces posées sur ' + FF.metres(c.metres) + ' de tissu en ' + c.laize + ' cm de laize, plié en deux.">';
    s += '<rect class="pl-t" x="' + x0 + '" y="' + y0 + '" width="' + n(lon) + '" height="' + n(larg) + '"/>';
    c.plan.poses.forEach(function (q, idx) {
      var d = tracer(q.p.f, function (u, v) { return [x0 + (q.x + v * q.h) * k, y0 + larg - (q.y + u * q.w) * k]; });
      var mx = x0 + (q.x + q.h / 2) * k, my = y0 + larg - (q.y + q.w / 2) * k;
      s += '<g class="pl-p" style="--i:' + idx + '"><path class="pl-f" d="' + d + '"/>';
      if (q.h * k > 46) s += '<path class="pl-g" d="M' + n(mx - q.h * k * .3) + ' ' + n(my) + 'H' + n(mx + q.h * k * .3) + '"/>';
      s += '<text class="pl-n" x="' + n(mx) + '" y="' + n(my - 3) + '">' + (q.k + 1) + '</text></g>';
    });
    s += '<path class="pl-pli" d="M' + x0 + ' ' + n(y0 + larg) + 'H' + n(x0 + lon) + '"/>';
    s += '<text class="pl-x" x="' + x0 + '" y="16">LISIÈRES</text><text class="pl-x" x="' + x0 + '" y="' + n(y0 + larg + 15) + '">PLIURE</text>';
    s += '<text class="pl-x" x="' + n(x0 + lon) + '" y="16" text-anchor="end">DEMI-LAIZE ' + n(W) + ' CM</text>';
    s += '<path class="pl-cote" d="M' + x0 + ' ' + n(y0 + larg + 34) + 'H' + n(x0 + lon) + 'M' + x0 + ' ' + n(y0 + larg + 28) + 'v12M' + n(x0 + lon) + ' ' + n(y0 + larg + 28) + 'v12"/>';
    s += '<text class="pl-m" x="' + n(x0 + lon / 2) + '" y="' + n(y0 + larg + 50) + '" text-anchor="middle">' + FF.metres(c.metres) + '</text></svg>';
    return s;
  };

  /* ---------- Vignettes du pas-à-pas ---------- */
  var V = {
    couper: '<path class="e-f" d="M14 22h44l10 46H14Z"/><path class="e-p" d="M8 80L74 14"/><circle class="e-l" cx="86" cy="62" r="8"/><circle class="e-l" cx="98" cy="42" r="8"/><path class="e-l" d="M80 56L50 34M91 46L52 44"/>',
    thermo: '<path class="e-f" d="M12 58h96v16H12Z"/><path class="e-h" d="M18 74l10-16M34 74l10-16M50 74l10-16M66 74l10-16M82 74l10-16"/><path class="e-f" d="M34 50h56q-2-30-34-30H40q-6 14-6 30Z"/><path class="e-l" d="M50 20q14-12 30 0"/>',
    epaules: '<path class="e-f" d="M10 30Q40 22 56 34L52 78H10Z"/><path class="e-f" d="M110 30Q80 22 64 34L68 78h42Z"/><path class="e-p" d="M14 36Q40 29 53 39M106 36Q80 29 67 39"/>',
    col: '<path class="e-f" d="M16 30Q60 10 104 30L96 66L60 42L24 66Z"/><path class="e-p" d="M22 34Q60 18 98 34"/><path class="e-l" d="M60 42V82"/>',
    manche: '<path class="e-f" d="M12 44C34 42 42 16 60 16C78 16 86 42 108 44L94 80H26Z"/><path class="e-p" d="M16 49C36 47 44 22 60 22C76 22 84 47 104 49"/><path class="e-l" d="M40 26v-7M78 23v-7M83 26v-7"/>',
    cotes: '<path class="e-f" d="M22 12h34v72H22Z"/><path class="e-f" d="M64 12h34v72H64Z"/><path class="e-p" d="M50 14v68M70 14v68"/><path class="e-l" d="M56 46h8"/>',
    ourlet: '<path class="e-f" d="M12 18h96v46H12Z"/><path class="e-f e-o" d="M12 64h96v14H12Z"/><path class="e-p" d="M16 58h88"/>',
    boutons: '<circle class="e-f" cx="38" cy="48" r="17"/><circle class="e-n" cx="33" cy="48" r="2.4"/><circle class="e-n" cx="43" cy="48" r="2.4"/><rect class="e-f" x="68" y="41" width="38" height="14" rx="2"/><path class="e-l" d="M74 48h26"/>',
    poche: '<path class="e-f" d="M10 12h100v72H10Z"/><path class="e-f e-o" d="M38 28h44v36L60 74L38 64Z"/><path class="e-p" d="M42 36h36M42 36v26l18 8l18-8V36"/>',
    zip: '<path class="e-f" d="M14 12h40v72H14ZM66 12h40v72H66Z"/><path class="e-l" d="M60 12v60"/><path class="e-p" d="M54 16v60M66 16v60"/><path class="e-f e-o" d="M56 66h8v14h-8Z"/>',
    fronces: '<path class="e-f" d="M12 18h96v20H12Z"/><path class="e-f" d="M6 38h108l-6 44H12Z"/><path class="e-l" d="M18 42v14M30 42v20M42 42v12M54 42v22M66 42v14M78 42v20M90 42v12M102 42v18"/><path class="e-p" d="M14 33h92"/>',
    pinces: '<path class="e-f" d="M14 12h92v72H14Z"/><path class="e-l" d="M48 12L60 62L72 12"/><path class="e-p" d="M60 12v50"/><circle class="e-n" cx="60" cy="62" r="2.4"/>',
    elastique: '<path class="e-f" d="M10 22h100v24H10Z"/><path class="e-f" d="M10 46h100v38H10Z"/><path class="e-p" d="M14 42h92"/><path class="e-l" d="M18 34h14l6-5l6 10l6-10l6 10l6-10l6 5h30"/>',
    ceinture: '<path class="e-f" d="M8 26h104v18H8Z"/><path class="e-f" d="M14 44h92l8 40H6Z"/><path class="e-p" d="M12 40h96"/><circle class="e-n" cx="100" cy="35" r="3"/>',
    doublure: '<path class="e-f" d="M30 12h60l14 72H16Z"/><path class="e-f e-o" d="M42 12h36l8 58H34Z"/><path class="e-p" d="M60 14v54"/>'
  };
  FF.vignette = function (cle) {
    return '<svg class="vignette" viewBox="0 0 120 96" aria-hidden="true" focusable="false">' + (V[cle] || V.cotes) + '</svg>';
  };

  /* Crans de niveau : 1 à 3 (collection) ou 1 à 5 (fiche). */
  FF.crans = function (nb, sur) {
    var s = '<span class="crans" aria-hidden="true">';
    for (var i = 1; i <= sur; i++) s += '<i' + (i <= nb ? ' class="plein"' : '') + '></i>';
    return s + '</span>';
  };
})();
