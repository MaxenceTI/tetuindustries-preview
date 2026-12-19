/* La Resserre : les dessins.
   Quatorze meubles et objets tracés ici, au trait d'encre, avec leurs défauts visibles.
   Aucune image, aucune photo : tout est calculé. Cadre commun 320 x 300, sol à y = 272. */
(function () {
  'use strict';
  var LR = window.LR;
  var ENCRE = '#15181A';
  var uid = 0;

  /* ---------- Matières ---------- */
  var M = {
    chene: '#C39B64', cheneO: '#A47F4B', cheneC: '#D6B382',
    noyer: '#8E5E3C', noyerO: '#6E452A', noyerC: '#A8764E',
    hetre: '#D2B184', hetreO: '#B2905F', hetreC: '#E3C79F',
    frene: '#CBAC7C', freneO: '#AC8C5C',
    sapin: '#DAC094', sapinO: '#B89C6C',
    acier: '#9BA4A7', acierO: '#788285', acierC: '#B9C0C2',
    fonte: '#3C4245', fonteC: '#5A6164',
    laiton: '#C2A04C', laitonO: '#9A7C2E',
    email: '#F1F1EC', emailO: '#D5D8D1', emailC: '#FFFFFF',
    velours: '#B06A38', veloursO: '#8A4D22', veloursC: '#C98650',
    marbre: '#C6CAC6', marbreO: '#A5ACA7',
    faience: '#EEEEE6', faienceO: '#D7D8CE', filet: '#2E6B57',
    gres: '#8B6B4D', gresO: '#6B4F36', gresC: '#A38363',
    rouille: '#8C5A33', verre: '#DDE6E6',
    ombre: '#15181A'
  };

  /* ---------- Outils ---------- */
  function alea(g) {
    var a = g >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function n(v) { return Math.round(v * 10) / 10; }
  function entre(R, a, b) { return a + (b - a) * R(); }
  /* path : d, remplissage, trait, épaisseur, attributs */
  function p(d, r, t, e, plus) {
    return '<path d="' + d + '" fill="' + (r || 'none') + '"' + (t ? ' stroke="' + t + '" stroke-width="' + (e || 1.4) + '"' : ' stroke="none"') + (plus ? ' ' + plus : '') + '/>';
  }
  function cercle(cx, cy, r, f, t, e, plus) {
    return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '" fill="' + (f || 'none') + '"' + (t ? ' stroke="' + t + '" stroke-width="' + (e || 1.4) + '"' : ' stroke="none"') + (plus ? ' ' + plus : '') + '/>';
  }
  function ell(cx, cy, rx, ry, f, t, e, plus) {
    return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '" fill="' + (f || 'none') + '"' + (t ? ' stroke="' + t + '" stroke-width="' + (e || 1.4) + '"' : ' stroke="none"') + (plus ? ' ' + plus : '') + '/>';
  }
  function boite(x, y, w, h, f, t, e, r) {
    return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '"' + (r ? ' rx="' + r + '"' : '') + ' fill="' + (f || 'none') + '"' + (t ? ' stroke="' + t + '" stroke-width="' + (e || 1.4) + '"' : ' stroke="none"') + '/>';
  }
  /* Ombre portée au sol */
  function sol(cx, rx, cy) { return ell(cx, cy === undefined ? 273 : cy, rx, 5.5, M.ombre, null, 0, 'opacity=".13"'); }
  /* Fil du bois : des traits horizontaux légèrement ondulés */
  function fil(R, x, y, w, h, nb, coul, op) {
    var d = '', i, yy;
    for (i = 0; i < nb; i++) {
      yy = y + (i + .6) * (h / nb) + entre(R, -1, 1);
      d += 'M' + n(x + entre(R, 1, 5)) + ' ' + n(yy) + 'q' + n(w * .3) + ' ' + n(entre(R, -1.6, 1.6)) + ' ' + n(w * .52) + ' 0q' + n(w * .2) + ' ' + n(entre(R, -1.4, 1.4)) + ' ' + n(w * .4) + ' 0';
    }
    return p(d, 'none', coul, .8, 'opacity="' + (op || .5) + '"');
  }
  /* Fil vertical, pour les montants */
  function filV(R, x, y, w, h, nb, coul, op) {
    var d = '', i, xx;
    for (i = 0; i < nb; i++) {
      xx = x + (i + .6) * (w / nb) + entre(R, -.8, .8);
      d += 'M' + n(xx) + ' ' + n(y + entre(R, 1, 4)) + 'q' + n(entre(R, -1.4, 1.4)) + ' ' + n(h * .4) + ' 0 ' + n(h * .84);
    }
    return p(d, 'none', coul, .8, 'opacity="' + (op || .5) + '"');
  }
  /* Hachures d'usure, en diagonale, dans une ellipse */
  function hachure(cx, cy, rx, ry, coul, pas) {
    var d = '', x;
    pas = pas || 4;
    for (x = -rx; x <= rx; x += pas) {
      var k = Math.sqrt(Math.max(0, 1 - (x / rx) * (x / rx))) * ry;
      d += 'M' + n(cx + x) + ' ' + n(cy - k) + 'L' + n(cx + x + k * .5) + ' ' + n(cy + k);
    }
    return p(d, 'none', coul, .7, 'opacity=".55"');
  }

  /* =========================================================================
     LES QUATORZE PIÈCES
     ========================================================================= */
  var PLANCHES = {};

  /* ---------- Fauteuil crapaud ---------- */
  PLANCHES.fauteuil = function (R) {
    var s = sol(160, 100);
    /* pieds arrière */
    [112, 208].forEach(function (x) {
      s += p('M' + x + ' 236c-1 8-2 16-3 26h10c-1-10-2-18-3-26z', M.noyerO, ENCRE, 1.3);
    });
    /* dossier */
    s += p('M104 216V146c0-34 18-50 56-50s56 16 56 50v70z', M.velours, ENCRE, 1.5);
    s += p('M160 96c38 0 56 16 56 50v70h-17V148c0-30-16-46-39-48z', M.veloursO, null, 0, 'opacity=".5"');
    /* capitons */
    [[134, 140], [160, 132], [186, 140], [122, 174], [147, 166], [173, 166], [198, 174]].forEach(function (q) {
      s += cercle(q[0], q[1], 2.6, M.veloursO, ENCRE, 1);
      s += p('M' + (q[0] - 7) + ' ' + (q[1] - 5) + 'l5 3.4M' + (q[0] + 7) + ' ' + (q[1] - 5) + 'l-5 3.4M' + (q[0] - 7) + ' ' + (q[1] + 6) + 'l5-3.4M' + (q[0] + 7) + ' ' + (q[1] + 6) + 'l-5-3.4', 'none', M.veloursO, 1, 'opacity=".85"');
    });
    /* accoudoirs roulés */
    s += p('M62 216v-38c0-18 10-28 25-28s23 10 23 28v38z', M.velours, ENCRE, 1.5);
    s += p('M258 216v-38c0-18-10-28-25-28s-23 10-23 28v38z', M.veloursC, ENCRE, 1.5);
    s += ell(86, 152, 24, 10.5, M.veloursC, ENCRE, 1.4);
    s += ell(234, 152, 24, 10.5, M.velours, ENCRE, 1.4);
    s += ell(86, 152, 12, 4.6, M.veloursO, null, 0, 'opacity=".45"');
    s += ell(234, 152, 12, 4.6, M.veloursO, null, 0, 'opacity=".45"');
    /* assise */
    s += p('M60 212h200c5 0 8 3 8 8v16c0 7-5 12-12 12H64c-7 0-12-5-12-12v-16c0-5 3-8 8-8z', M.veloursC, ENCRE, 1.5);
    s += p('M52 230h216', 'none', M.veloursO, 1.4, 'opacity=".65"');
    s += p('M74 213c24 6 148 6 172 0', 'none', M.veloursO, 1.2, 'opacity=".55"');
    /* pieds avant */
    [80, 240].forEach(function (x) {
      s += p('M' + x + ' 250c-1 8-2 14-4 22h12c-2-8-3-14-4-22z', M.noyer, ENCRE, 1.3);
    });
    /* le défaut : accoudoir droit lustré */
    s += ell(238, 150, 15, 6, M.veloursC, null, 0, 'opacity=".9"');
    s += hachure(238, 150, 14, 5.2, '#E8B389', 3.4);
    /* le défaut : deux entailles sur le pied arrière gauche */
    s += p('M110 242l7 2.6M109.5 249l7 2.6', 'none', '#5C3721', 1.4);
    return s;
  };

  /* ---------- Buffet deux portes, pieds compas ---------- */
  PLANCHES.buffet = function (R) {
    var s = sol(160, 96);
    var x0 = 48, x1 = 272, yt = 118, yb = 232;
    /* pieds compas */
    [[x0 + 14, -16], [x1 - 14, 16]].forEach(function (q) {
      s += p('M' + q[0] + ' ' + yb + 'l' + q[1] + ' 40', 'none', ENCRE, 4.4);
      s += p('M' + q[0] + ' ' + yb + 'l' + q[1] + ' 40', 'none', M.noyerO, 2.4);
      s += p('M' + (q[0] + 8) + ' ' + yb + 'l' + (q[1] * .5) + ' 40', 'none', ENCRE, 4.2);
      s += p('M' + (q[0] + 8) + ' ' + yb + 'l' + (q[1] * .5) + ' 40', 'none', M.noyer, 2.2);
    });
    /* caisson */
    s += boite(x0, yt, x1 - x0, yb - yt, M.frene, ENCRE, 1.5);
    s += fil(R, x0 + 3, yt + 4, x1 - x0 - 6, yb - yt - 8, 7, M.freneO, .42);
    /* plateau */
    s += p('M' + (x0 - 6) + ' ' + yt + 'h' + (x1 - x0 + 12) + 'l-5-11H' + (x0 - 1) + 'z', M.freneO, ENCRE, 1.5);
    s += p('M' + (x0 - 6) + ' ' + yt + 'h' + (x1 - x0 + 12) + 'v6h' + (-(x1 - x0 + 12)) + 'z', M.frene, ENCRE, 1.4);
    /* le défaut : auréole sur le plateau */
    s += ell(96, 111, 15, 4.6, '#E6D6B4', '#B79D71', 1.1, 'opacity=".9"');
    s += ell(96, 111, 8, 2.2, M.freneO, null, 0, 'opacity=".4"');
    /* portes */
    [[x0 + 8, 160 - 8], [164, 268 - 8 - 160 + 160]].forEach(function () { });
    [[56, 100], [164, 100]].forEach(function (q, i) {
      s += boite(q[0], yt + 12, q[1], yb - yt - 24, i ? M.frene : M.freneO, ENCRE, 1.4);
      s += fil(R, q[0] + 3, yt + 16, q[1] - 6, yb - yt - 32, 5, i ? M.freneO : M.frene, .5);
    });
    /* poignées laiton */
    [146, 174].forEach(function (x) {
      s += boite(x - 3, 165, 6, 24, M.laiton, ENCRE, 1.3, 2);
      s += p('M' + (x - 1.2) + ' 168v18', 'none', '#E3C473', 1.4, 'opacity=".8"');
    });
    /* le défaut : éclat de placage, angle avant droit du plateau */
    s += p('M262 124l8-1 3 3-4 3-7 .4z', M.noyerO, ENCRE, 1);
    return s;
  };

  /* ---------- Lampe d'architecte ---------- */
  PLANCHES.lampe = function (R) {
    var s = '';
    /* bord de table sous-entendu */
    s += p('M34 258h252', 'none', ENCRE, 1.2, 'opacity=".28" stroke-dasharray="7 6"');
    s += boite(96, 244, 128, 14, M.hetre, ENCRE, 1.4);
    s += fil(R, 100, 246, 120, 10, 2, M.hetreO, .5);
    /* étau */
    s += p('M150 244h26v26h-7v-12h-12v12h-7z', M.acier, ENCRE, 1.4);
    s += p('M158 268h12v5h-12z', M.acierO, ENCRE, 1.3);
    s += cercle(164, 278, 5.5, M.acierC, ENCRE, 1.3);
    s += p('M164 272.5v11', 'none', ENCRE, 1.2);
    /* bras */
    function bras(ax, ay, bx, by, e) {
      var o = p('M' + ax + ' ' + ay + 'L' + bx + ' ' + by, 'none', ENCRE, e + 2.2);
      o += p('M' + ax + ' ' + ay + 'L' + bx + ' ' + by, 'none', '#2B3134', e);
      return o;
    }
    function ressort(ax, ay, bx, by) {
      var dx = bx - ax, dy = by - ay, L = Math.sqrt(dx * dx + dy * dy), ux = dx / L, uy = dy / L, i, d = '', nb = Math.round(L / 7);
      for (i = 0; i <= nb; i++) {
        var t = i / nb, cx = ax + dx * t, cy = ay + dy * t, g = (i % 2 ? 1 : -1) * 3.4;
        d += (i ? 'L' : 'M') + n(cx - uy * g) + ' ' + n(cy + ux * g);
      }
      return p(d, 'none', M.acierO, 1.5);
    }
    s += bras(164, 244, 112, 170, 3.4);
    s += ressort(160, 236, 116, 178);
    s += bras(112, 170, 196, 122, 3.4);
    s += ressort(118, 176, 190, 130);
    s += cercle(164, 244, 6, M.acier, ENCRE, 1.4);
    s += cercle(112, 170, 7.5, M.acier, ENCRE, 1.4);
    s += cercle(112, 170, 2.6, '#2B3134', null, 0);
    s += cercle(196, 122, 6.5, M.acier, ENCRE, 1.4);
    /* réflecteur conique */
    s += '<g transform="rotate(62 196 122)">';
    s += p('M196 118l56 24-10 26-46-26z', '#23282B', ENCRE, 1.5);
    s += p('M196 118l56 24-3 8-53-20z', '#3A4144', null, 0);
    s += ell(248, 155, 8, 20, '#1B1F21', ENCRE, 1.5, 'transform="rotate(-66 248 155)"');
    s += ell(248, 155, 4.6, 14, M.emailC, null, 0, 'transform="rotate(-66 248 155)" opacity=".85"');
    /* le défaut : laque partie sur le bord intérieur */
    s += p('M240 170l9 4', 'none', M.acierC, 2.6, 'opacity=".95"');
    s += '</g>';
    s += sol(164, 44);
    return s;
  };

  /* ---------- Miroir à pare-close ---------- */
  PLANCHES.miroir = function (R) {
    var s = sol(160, 58);
    var x0 = 86, x1 = 234, yt = 42, yb = 268;
    /* cadre doré */
    s += boite(x0, yt, x1 - x0, yb - yt, M.laiton, ENCRE, 1.6);
    s += boite(x0 + 5, yt + 5, x1 - x0 - 10, yb - yt - 10, '#D9BC6A', ENCRE, 1.2);
    s += boite(x0 + 13, yt + 13, x1 - x0 - 26, yb - yt - 26, M.laitonO, ENCRE, 1.2);
    /* moulure : petites perles */
    var d = '', i;
    for (i = 0; i < 46; i++) {
      var t = i / 45;
      d += 'M' + n(x0 + 9) + ' ' + n(yt + 9 + t * (yb - yt - 18)) + 'h2.6';
      d += 'M' + n(x1 - 11.6) + ' ' + n(yt + 9 + t * (yb - yt - 18)) + 'h2.6';
    }
    for (i = 0; i < 28; i++) {
      var u = i / 27;
      d += 'M' + n(x0 + 9 + u * (x1 - x0 - 18)) + ' ' + n(yt + 9) + 'v2.6';
      d += 'M' + n(x0 + 9 + u * (x1 - x0 - 18)) + ' ' + n(yb - 11.6) + 'v2.6';
    }
    s += p(d, 'none', '#A98A3A', 1.2, 'opacity=".9"');
    /* glace */
    s += boite(x0 + 19, yt + 19, x1 - x0 - 38, yb - yt - 38, M.verre, ENCRE, 1.3);
    s += p('M' + (x0 + 19) + ' ' + (yb - 19) + 'L' + (x1 - 19) + ' ' + (yt + 19) + 'h-34L' + (x0 + 19) + ' ' + (yb - 53) + 'z', '#EEF4F3', null, 0, 'opacity=".75"');
    /* le défaut : tain piqué en bas et en haut à droite */
    var t2 = '', k;
    for (k = 0; k < 90; k++) {
      var px = entre(R, x0 + 21, x1 - 21), py = yb - 21 - Math.pow(R(), 2.4) * 34;
      t2 += cercle(px, py, entre(R, .7, 2.4), '#A9B3B0', null, 0, 'opacity="' + n(entre(R, .35, .8)) + '"');
    }
    for (k = 0; k < 34; k++) {
      t2 += cercle(entre(R, x1 - 58, x1 - 22), entre(R, yt + 22, yt + 62), entre(R, .7, 2.2), '#9FA9A6', null, 0, 'opacity="' + n(entre(R, .3, .7)) + '"');
    }
    s += t2;
    /* le défaut : manque de stuc sur la moulure droite */
    s += p('M' + (x1 - 6) + ' 150l-5 2 1 10 5 1z', M.hetreO, ENCRE, 1);
    return s;
  };

  /* ---------- Service de faïence ---------- */
  PLANCHES.vaisselle = function (R) {
    var s = sol(160, 108);
    /* pile d'assiettes, à gauche */
    var px = 94, py = 258, i;
    for (i = 0; i < 9; i++) {
      var y = py - i * 7;
      s += ell(px, y, 48, 11, M.faience, ENCRE, 1.3);
      s += p('M' + (px - 48) + ' ' + y + 'a48 11 0 0 0 96 0', M.faienceO, null, 0, 'opacity=".5"');
      s += p('M' + (px - 40) + ' ' + (y - 1.4) + 'a40 9 0 0 0 80 0', 'none', M.filet, 1.1, 'opacity=".75"');
    }
    s += ell(px, py - 63, 48, 11, M.faienceC === undefined ? M.faience : M.faience, ENCRE, 1.3);
    s += ell(px, py - 63, 30, 6.6, '#F7F7F1', ENCRE, 1);
    s += ell(px, py - 63, 38, 8.6, 'none', M.filet, 1.2);
    /* les traces de couteau au centre */
    s += p('M' + (px - 16) + ' ' + (py - 64) + 'q14 3 30 1M' + (px - 12) + ' ' + (py - 61) + 'q12 2 26 0M' + (px - 6) + ' ' + (py - 66.5) + 'q10 2 20 1', 'none', '#9DA09A', .9, 'opacity=".8"');
    /* soupière, à droite */
    var sx = 228, sy = 252;
    s += p('M' + (sx - 44) + ' ' + (sy - 34) + 'c0 26 10 38 44 38s44-12 44-38z', M.faience, ENCRE, 1.5);
    s += p('M' + (sx + 4) + ' ' + (sy - 34) + 'c0 26 6 38 40 38-4 2-14 4-22 4-28 0-40-14-40-38z', M.faienceO, null, 0, 'opacity=".55"');
    s += ell(sx, sy - 34, 44, 9, M.faience, ENCRE, 1.4);
    /* anses */
    [[-1, sx - 44], [1, sx + 44]].forEach(function (q) {
      s += p('M' + q[1] + ' ' + (sy - 28) + 'c' + (q[0] * 13) + ' -2 ' + (q[0] * 15) + ' 14 ' + (q[0] * 2) + ' 16', 'none', ENCRE, 4.4);
      s += p('M' + q[1] + ' ' + (sy - 28) + 'c' + (q[0] * 13) + ' -2 ' + (q[0] * 15) + ' 14 ' + (q[0] * 2) + ' 16', 'none', M.faience, 2.4);
    });
    /* couvercle */
    s += p('M' + (sx - 42) + ' ' + (sy - 36) + 'c2-20 16-30 42-30s40 10 42 30z', M.faience, ENCRE, 1.5);
    s += p('M' + (sx + 6) + ' ' + (sy - 65) + 'c20 3 30 13 32 29h4c-2-20-16-30-42-30z', M.faienceO, null, 0, 'opacity=".5"');
    s += p('M' + (sx - 36) + ' ' + (sy - 46) + 'c6-10 18-14 36-14s30 4 36 14', 'none', M.filet, 1.3, 'opacity=".8"');
    s += ell(sx, sy - 68, 9, 4.6, M.faience, ENCRE, 1.3);
    s += p('M' + (sx - 3) + ' ' + (sy - 72) + 'h6v4h-6z', M.faience, ENCRE, 1.2);
    /* le défaut : éclat sur le bord du couvercle */
    s += p('M' + (sx - 42) + ' ' + (sy - 36) + 'l7-1 1 1.6-7 .6z', M.gresO, ENCRE, .9);
    /* plat long, appuyé derrière */
    s += '<g transform="rotate(-8 160 180)">';
    s += ell(160, 172, 30, 56, M.faience, ENCRE, 1.4);
    s += ell(160, 172, 21, 44, 'none', M.filet, 1.2, 'opacity=".8"');
    s += p('M138 140a30 56 0 0 0 0 64 30 56 0 0 1 0-64z', M.faienceO, null, 0, 'opacity=".4"');
    s += '</g>';
    return s;
  };

  /* ---------- Paire de chaises de bistrot ---------- */
  PLANCHES.chaise = function (R) {
    var s = sol(118, 54) + sol(210, 54);
    function une(cx, coul, coulO, fente) {
      var o = '';
      var top = 86, as = 206;
      /* pieds arrière et dossier d'un seul tenant */
      o += p('M' + (cx - 26) + ' ' + top + 'c-4 40-6 90-6 160M' + (cx + 26) + ' ' + top + 'c4 40 6 90 6 160', 'none', ENCRE, 6.2);
      o += p('M' + (cx - 26) + ' ' + top + 'c-4 40-6 90-6 160M' + (cx + 26) + ' ' + top + 'c4 40 6 90 6 160', 'none', coul, 3.8);
      /* boucle du dossier */
      o += p('M' + (cx - 26) + ' ' + top + 'c0-16 12-24 26-24s26 8 26 24', 'none', ENCRE, 6.2);
      o += p('M' + (cx - 26) + ' ' + top + 'c0-16 12-24 26-24s26 8 26 24', 'none', coulO, 3.8);
      /* boucle intérieure */
      o += p('M' + (cx - 16) + ' ' + (top + 48) + 'c0-26 6-34 16-34s16 8 16 34', 'none', ENCRE, 5);
      o += p('M' + (cx - 16) + ' ' + (top + 48) + 'c0-26 6-34 16-34s16 8 16 34', 'none', coul, 2.8);
      /* assise ronde */
      o += ell(cx, as, 36, 11, coulO, ENCRE, 1.5);
      o += p('M' + (cx - 36) + ' ' + as + 'v6a36 11 0 0 0 72 0v-6z', coul, ENCRE, 1.5);
      o += ell(cx, as - 1, 26, 7.4, 'none', coulO, 1.1, 'opacity=".8"');
      o += ell(cx, as - 1, 14, 4, 'none', coulO, 1, 'opacity=".7"');
      /* le défaut : vernis parti au centre */
      o += ell(cx, as - 1, 17, 4.6, M.hetreC, null, 0, 'opacity=".9"');
      /* pieds avant */
      [-1, 1].forEach(function (g) {
        o += p('M' + (cx + g * 24) + ' ' + (as + 9) + 'c' + (g * 3) + ' 20 ' + (g * 4) + ' 38 ' + (g * 5) + ' 56', 'none', ENCRE, 6);
        o += p('M' + (cx + g * 24) + ' ' + (as + 9) + 'c' + (g * 3) + ' 20 ' + (g * 4) + ' 38 ' + (g * 5) + ' 56', 'none', coul, 3.6);
      });
      /* entretoise */
      o += p('M' + (cx - 28) + ' 242c18 6 38 6 56 0', 'none', ENCRE, 4.6);
      o += p('M' + (cx - 28) + ' 242c18 6 38 6 56 0', 'none', coulO, 2.6);
      /* le défaut : fente ancienne, recollée */
      if (fente) o += p('M' + (cx - 25) + ' ' + (top + 24) + 'c1.4 9 2 17 1.6 25', 'none', '#7A5A33', 1.4, 'opacity=".95"');
      return o;
    }
    s += une(210, M.hetreO, '#A5854F', false);
    s += une(118, M.hetre, M.hetreO, true);
    return s;
  };

  /* ---------- Table de ferme ---------- */
  PLANCHES.table = function (R) {
    var s = sol(160, 122);
    var x0 = 30, x1 = 290, yt = 132;
    /* pieds tournés */
    [[52, 1], [268, -1]].forEach(function (q) {
      var x = q[0];
      s += p('M' + (x - 11) + ' ' + (yt + 16) + 'h22l-2 18h-18z', M.chene, ENCRE, 1.4);
      s += p('M' + (x - 8) + ' ' + (yt + 34) + 'c-1 10 0 18-1 28h18c-1-10 0-18-1-28z', M.cheneO, ENCRE, 1.4);
      s += ell(x, yt + 62, 9.6, 3.4, M.cheneC, ENCRE, 1.3);
      s += p('M' + (x - 9) + ' ' + (yt + 62) + 'c0 26 1 48 2 66h14c1-18 2-40 2-66z', M.chene, ENCRE, 1.4);
      s += filV(R, x - 7, yt + 66, 14, 58, 3, M.cheneO, .45);
      s += p('M' + (x - 10) + ' ' + (yt + 128) + 'h20l1 12h-22z', M.cheneO, ENCRE, 1.4);
    });
    /* entretoise basse, creusée au milieu */
    s += p('M52 240h216v10c-36 5-180 5-216 0z', M.cheneO, ENCRE, 1.4);
    s += p('M80 246c30 4 130 4 160 0', 'none', '#8A6A3E', 2.6, 'opacity=".75"');
    /* ceinture */
    s += boite(x0 + 14, yt + 2, x1 - x0 - 28, 16, M.cheneO, ENCRE, 1.4);
    /* plateau : quatre planches */
    s += p('M' + x0 + ' ' + yt + 'h' + (x1 - x0) + 'l-8-16H' + (x0 + 8) + 'z', M.cheneO, ENCRE, 1.5);
    s += p('M' + x0 + ' ' + (yt - 16) + 'h' + (x1 - x0) + 'v7h' + (-(x1 - x0)) + 'z', M.chene, ENCRE, 1.4);
    s += p('M' + (x0 + 8) + ' ' + (yt - 16) + 'h' + (x1 - x0 - 16) + 'v-16h' + (-(x1 - x0 - 16)) + 'z', M.chene, ENCRE, 1.5);
    s += fil(R, x0 + 12, yt - 31, x1 - x0 - 24, 14, 4, M.cheneO, .5);
    s += p('M' + (x0 + 8) + ' ' + (yt - 24) + 'h' + (x1 - x0 - 16) + 'M' + (x0 + 8) + ' ' + (yt - 19) + 'h' + (x1 - x0 - 16), 'none', M.cheneO, 1.1, 'opacity=".8"');
    s += p('M' + (x0 + 8) + ' ' + (yt - 28) + 'h' + (x1 - x0 - 16), 'none', M.cheneO, 1.1, 'opacity=".6"');
    /* le défaut : deux marques de casserole */
    s += ell(214, yt - 26, 13, 4.2, '#7E5A32', null, 0, 'opacity=".72"');
    s += ell(236, yt - 20, 10, 3.2, '#7E5A32', null, 0, 'opacity=".6"');
    return s;
  };

  /* ---------- Commode quatre tiroirs ---------- */
  PLANCHES.commode = function (R) {
    var s = sol(160, 78);
    var x0 = 78, x1 = 242, yt = 76, yb = 258, i;
    /* pieds */
    s += p('M' + (x0 + 6) + ' ' + yb + 'c-2 6-3 10-4 14h12c-1-4-2-8-3-14zM' + (x1 - 14) + ' ' + yb + 'c-1 6-2 10-3 14h12c-1-4-2-8-4-14z', M.noyerO, ENCRE, 1.3);
    /* caisson */
    s += boite(x0, yt, x1 - x0, yb - yt, M.noyer, ENCRE, 1.5);
    /* plateau */
    s += p('M' + (x0 - 7) + ' ' + yt + 'h' + (x1 - x0 + 14) + 'l-6-10H' + (x0 - 1) + 'z', M.noyerO, ENCRE, 1.5);
    s += p('M' + (x0 - 7) + ' ' + yt + 'h' + (x1 - x0 + 14) + 'v6h' + (-(x1 - x0 + 14)) + 'z', M.noyerC, ENCRE, 1.4);
    /* le défaut : réseau de rayures fines sur le dessus */
    var r = '';
    for (i = 0; i < 16; i++) {
      var xx = entre(R, x0 + 4, x1 - 40), yy = entre(R, yt - 8, yt - 2);
      r += 'M' + n(xx) + ' ' + n(yy) + 'l' + n(entre(R, 10, 34)) + ' ' + n(entre(R, -1.4, 1.4));
    }
    s += p(r, 'none', M.noyerC, .8, 'opacity=".6"');
    /* le défaut : manque de placage, angle haut gauche */
    s += p('M' + x0 + ' ' + (yt + 4) + 'l14 1 2 6-16 1z', '#5C3721', ENCRE, 1);
    /* quatre tiroirs */
    for (i = 0; i < 4; i++) {
      var ty = yt + 10 + i * 44;
      s += boite(x0 + 8, ty, x1 - x0 - 16, 36, i % 2 ? M.noyer : M.noyerC, ENCRE, 1.4);
      s += boite(x0 + 14, ty + 5, x1 - x0 - 28, 26, i % 2 ? M.noyerC : M.noyer, ENCRE, 1.1);
      s += fil(R, x0 + 17, ty + 8, x1 - x0 - 34, 20, 3, M.noyerO, .45);
      /* boutons */
      [x0 + 46, x1 - 46].forEach(function (bx) {
        s += cercle(bx, ty + 18, 5.4, M.laiton, ENCRE, 1.3);
        s += cercle(bx - 1.6, ty + 16.4, 2, '#E0C071', null, 0, 'opacity=".85"');
      });
      /* entrée de serrure sur le tiroir du haut */
      if (i === 0) {
        s += ell(160, ty + 17, 4.4, 6, M.laiton, ENCRE, 1.2);
        s += p('M160 ' + (ty + 14) + 'v6', 'none', ENCRE, 1.4);
      }
    }
    return s;
  };

  /* ---------- Guéridon, plateau de marbre ---------- */
  PLANCHES.gueridon = function (R) {
    var s = sol(160, 60);
    /* piètement tripode en fonte */
    s += p('M160 124v120', 'none', ENCRE, 13);
    s += p('M160 124v120', 'none', M.fonte, 9);
    s += p('M157 130v112', 'none', M.fonteC, 2, 'opacity=".7"');
    [-1, 1].forEach(function (g) {
      var d = 'M160 238c0 14 ' + n(g * 20) + ' 22 ' + n(g * 64) + ' 28';
      s += p(d, 'none', ENCRE, 9.6);
      s += p(d, 'none', M.fonte, 6);
      s += ell(160 + g * 64, 268, 9, 3.4, M.fonteC, ENCRE, 1.3);
    });
    s += p('M160 240c0 12 0 18 0 26', 'none', ENCRE, 9.6);
    s += p('M160 240c0 12 0 18 0 26', 'none', M.fonteC, 6);
    s += ell(160, 268, 8, 3, M.fonte, ENCRE, 1.3);
    /* bague et platine */
    s += ell(160, 186, 14, 5, M.fonteC, ENCRE, 1.3);
    s += ell(160, 132, 20, 6, M.fonteC, ENCRE, 1.3);
    /* plateau de marbre */
    s += p('M66 122a94 26 0 0 0 188 0v-10a94 26 0 0 1-188 0z', M.marbreO, ENCRE, 1.5);
    s += ell(160, 112, 94, 26, M.marbre, ENCRE, 1.5);
    /* veines */
    s += p('M86 104q38 -12 76 2t64 -6M104 120q40 10 84 -2t52 4M130 98q24 10 50 6', 'none', M.marbreO, 1.4, 'opacity=".75"');
    s += p('M78 116q36 14 90 6', 'none', '#B0B7B2', 1, 'opacity=".6"');
    /* le défaut : deux éclats sur le chant */
    s += p('M88 126l6 2-1 4-6-2zM196 133l5 1.4-.6 3.4-5-1z', '#A8ADA8', ENCRE, .9);
    /* le défaut : piqûres de rouille en pied */
    var i, d = '';
    for (i = 0; i < 18; i++) d += cercle(entre(R, 90, 108), entre(R, 256, 266), entre(R, .8, 2.2), M.rouille, null, 0, 'opacity="' + n(entre(R, .4, .85)) + '"');
    s += d;
    return s;
  };

  /* ---------- Suspension d'atelier ---------- */
  PLANCHES.suspension = function (R) {
    var s = '';
    /* rosace et câble */
    s += p('M124 40h72', 'none', ENCRE, 1.2, 'opacity=".3" stroke-dasharray="7 6"');
    s += p('M140 40h40v12h-40z', M.email, ENCRE, 1.4);
    s += ell(160, 52, 20, 5, M.email, ENCRE, 1.4);
    s += p('M160 56v76', 'none', ENCRE, 3.4);
    s += p('M160 56v76', 'none', '#6E6A60', 2);
    var i, tr = '';
    for (i = 0; i < 24; i++) tr += 'M' + (157 + (i % 2 ? 0 : 0)) + ' ' + (58 + i * 3.2) + 'l6 2';
    s += p(tr, 'none', '#4B483F', 1, 'opacity=".55"');
    /* serre-câble */
    s += p('M153 128h14v10h-14z', M.acier, ENCRE, 1.3);
    /* abat-jour conique */
    s += p('M152 138h16l82 78a8 8 0 0 1-6 12H76a8 8 0 0 1-6-12z', M.email, ENCRE, 1.6);
    s += p('M160 138h8l82 78a8 8 0 0 1-6 12h-30c2-8-2-18-10-26z', M.emailO, null, 0, 'opacity=".7"');
    s += p('M104 190q56 -14 112 0', 'none', M.emailO, 1.2, 'opacity=".7"');
    s += ell(160, 228, 90, 13, M.emailO, ENCRE, 1.6);
    s += ell(160, 228, 90, 13, 'none', ENCRE, 1.6);
    s += p('M70 228a90 13 0 0 0 180 0', '#E7E8E2', ENCRE, 1.5);
    /* ampoule */
    s += p('M153 218h14v6h-14z', M.acierO, ENCRE, 1.2);
    s += cercle(160, 236, 13, '#F6E7B8', ENCRE, 1.4);
    s += p('M154 234q6 8 12 0', 'none', '#C79A3C', 1.2);
    /* le défaut : émail éclaté sur le bord, trois endroits */
    [[88, 232], [160, 241], [226, 231]].forEach(function (q) {
      s += p('M' + q[0] + ' ' + q[1] + 'l7 1.6-1 4.4-7-2z', '#4A4E50', ENCRE, .9);
    });
    s += sol(160, 86);
    return s;
  };

  /* ---------- Horloge d'école ---------- */
  PLANCHES.horloge = function (R) {
    var s = '';
    s += p('M110 36h100', 'none', ENCRE, 1.2, 'opacity=".3" stroke-dasharray="7 6"');
    s += p('M160 36v22', 'none', ENCRE, 1.8);
    var cx = 160, cy = 164, r = 98;
    /* cerclage */
    s += cercle(cx, cy, r, '#2C3134', ENCRE, 1.6);
    s += cercle(cx, cy, r - 7, '#484F52', null, 0);
    s += cercle(cx, cy, r - 12, M.email, ENCRE, 1.5);
    /* graduations */
    var i, d = '', g = '';
    for (i = 0; i < 60; i++) {
      var a = i * 6 * Math.PI / 180, r1 = r - 18, r2 = r - (i % 5 === 0 ? 27 : 23);
      var seg = 'M' + n(cx + Math.sin(a) * r1) + ' ' + n(cy - Math.cos(a) * r1) + 'L' + n(cx + Math.sin(a) * r2) + ' ' + n(cy - Math.cos(a) * r2);
      if (i % 5 === 0) g += seg; else d += seg;
    }
    s += p(d, 'none', '#4C5255', 1.1);
    s += p(g, 'none', ENCRE, 2.6);
    /* chiffres : 12, 3, 6, 9 au trait */
    s += p('M146 105l6-5v20M158 104c0-3 3-4 5-4s5 2 5 5c0 5-10 8-10 15h10', 'none', ENCRE, 2.4);
    s += p('M204 158c4 0 7 1 7 4s-3 4-6 4c3 0 7 1 7 5s-4 5-8 5', 'none', ENCRE, 2.4);
    s += p('M166 220c-4-1-8 2-8 10s3 10 7 10 7-3 7-7-3-6-6-6-6 2-7 5', 'none', ENCRE, 2.4);
    s += p('M106 158c4-1 8 1 8 5s-3 6-6 6-6-2-6-5 2-6 6-6c6 0 7 5 7 10s-2 10-8 10', 'none', ENCRE, 2.4);
    /* aiguilles */
    s += p('M160 164L132 112', 'none', ENCRE, 5.4);
    s += p('M160 164L216 194', 'none', ENCRE, 4);
    s += p('M160 164L160 92', 'none', '#B4473A', 1.8);
    s += cercle(cx, cy, 6, ENCRE, null, 0);
    /* verre bombé : un reflet */
    s += p('M98 118a98 98 0 0 1 42 -38 98 98 0 0 0 -52 56z', '#FFFFFF', null, 0, 'opacity=".55"');
    s += cercle(cx, cy, r - 12, 'none', ENCRE, 1.5);
    s += sol(160, 70);
    return s;
  };

  /* ---------- Étagère d'atelier ---------- */
  PLANCHES.etagere = function (R) {
    var s = sol(160, 96);
    var x0 = 62, x1 = 258, yt = 36, yb = 268, i;
    /* montants d'acier */
    [x0, x1].forEach(function (x) {
      s += boite(x - 5, yt, 10, yb - yt, M.acier, ENCRE, 1.5);
      s += p('M' + (x - 2.4) + ' ' + (yt + 4) + 'v' + (yb - yt - 8), 'none', M.acierC, 1.6, 'opacity=".8"');
      /* perçages */
      for (i = 0; i < 11; i++) s += cercle(x, yt + 12 + i * 21, 1.5, M.acierO, null, 0, 'opacity=".9"');
    });
    /* tablettes, deux creusées */
    for (i = 0; i < 5; i++) {
      var y = yt + 16 + i * 50, creux = (i === 1 || i === 3) ? 4 : 0;
      s += p('M' + (x0 - 5) + ' ' + y + 'q' + ((x1 - x0 + 10) / 2) + ' ' + (creux * 2) + ' ' + (x1 - x0 + 10) + ' 0v11q' + (-(x1 - x0 + 10) / 2) + ' ' + (creux * 2) + ' ' + (-(x1 - x0 + 10)) + ' 0z', M.sapin, ENCRE, 1.5);
      s += p('M' + (x0 - 5) + ' ' + (y + 11) + 'q' + ((x1 - x0 + 10) / 2) + ' ' + (creux * 2) + ' ' + (x1 - x0 + 10) + ' 0v5q' + (-(x1 - x0 + 10) / 2) + ' ' + (creux * 2) + ' ' + (-(x1 - x0 + 10)) + ' 0z', M.sapinO, ENCRE, 1.4);
      s += fil(R, x0, y + 2, x1 - x0, 8, 2, M.sapinO, .5);
      /* équerres et boulons */
      [x0, x1].forEach(function (x) {
        s += cercle(x, y + 6 + creux * .5, 2.6, M.acierO, ENCRE, 1.1);
      });
    }
    /* traverses en croix, au dos */
    s += p('M' + (x0 + 6) + ' ' + (yt + 30) + 'L' + (x1 - 6) + ' ' + (yb - 30) + 'M' + (x1 - 6) + ' ' + (yt + 30) + 'L' + (x0 + 6) + ' ' + (yb - 30), 'none', M.acierO, 2.2, 'opacity=".32"');
    /* le défaut : rouille en pied */
    var d = '';
    for (i = 0; i < 40; i++) {
      var x = (R() < .5 ? x0 : x1) + entre(R, -5, 5);
      d += cercle(x, entre(R, 240, 268), entre(R, .8, 2.4), M.rouille, null, 0, 'opacity="' + n(entre(R, .35, .85)) + '"');
    }
    s += d;
    return s;
  };

  /* ---------- Vase en grès ---------- */
  PLANCHES.vase = function (R) {
    var s = sol(160, 46);
    var i;
    /* corps */
    s += p('M142 118c-18 10-30 32-30 64 0 48 20 86 48 86s48-38 48-86c0-32-12-54-30-64z', M.gres, ENCRE, 1.6);
    s += p('M170 118c18 10 30 32 30 64 0 48-20 86-48 86 36 0 42-38 42-86 0-32-8-54-24-64z', M.gresO, null, 0, 'opacity=".55"');
    /* col */
    s += p('M142 118v-12c0-6 4-10 18-10s18 4 18 10v12', M.gresC, ENCRE, 1.5);
    s += ell(160, 106, 18, 6, '#4F3A27', ENCRE, 1.5);
    s += ell(160, 107, 12.6, 3.6, '#2E2219', null, 0);
    /* anneaux de tournage, calés sur la silhouette */
    var prof = [[118, 18], [140, 32], [168, 43], [196, 48], [224, 45], [248, 34], [266, 14]];
    function demi(y) {
      var k;
      for (k = 0; k < prof.length - 1; k++) if (y <= prof[k + 1][0]) {
        var t = (y - prof[k][0]) / (prof[k + 1][0] - prof[k][0]);
        return prof[k][1] + (prof[k + 1][1] - prof[k][1]) * t;
      }
      return prof[prof.length - 1][1];
    }
    for (i = 0; i < 12; i++) {
      var y = 132 + i * 11, w = demi(y) * .82;
      s += p('M' + n(160 - w) + ' ' + n(y) + 'q' + n(w) + ' 5 ' + n(w * 2) + ' 0', 'none', M.gresO, 1, 'opacity=".5"');
    }
    /* tacheture de l'émail au sel */
    var d = '';
    for (i = 0; i < 90; i++) {
      var a = entre(R, 0, Math.PI * 2), rr = Math.sqrt(R());
      var px = 160 + Math.cos(a) * rr * 44, py = 182 + Math.sin(a) * rr * 70;
      if (py < 122 || py > 264) continue;
      d += cercle(px, py, entre(R, .9, 2.6), R() < .5 ? '#5F4530' : M.gresC, null, 0, 'opacity="' + n(entre(R, .3, .7)) + '"');
    }
    s += d;
    /* reflet */
    s += p('M136 150q-8 24 -6 54', 'none', '#C6A782', 3.4, 'opacity=".4"');
    /* pied et cachet */
    s += ell(160, 268, 30, 7, M.gresO, ENCRE, 1.5);
    s += p('M152 266h4v4h-4zM158 266h3v4h-3z', '#4F3A27', null, 0, 'opacity=".7"');
    return s;
  };

  /* ---------- Tabouret d'atelier à vis ---------- */
  PLANCHES.tabouret = function (R) {
    var s = sol(160, 58);
    var i;
    /* vis d'acier */
    s += p('M160 150v96', 'none', ENCRE, 12);
    s += p('M160 150v96', 'none', M.acier, 8);
    var d = '';
    for (i = 0; i < 20; i++) d += 'M154 ' + (152 + i * 4.8) + 'q6 3 12 0';
    s += p(d, 'none', M.acierO, 1.2, 'opacity=".8"');
    /* repères polis */
    s += p('M154 182h12M154 208h12', 'none', M.acierC, 2.4, 'opacity=".9"');
    /* trois pieds rivetés */
    [-1, 1].forEach(function (g) {
      var d = 'M160 232c ' + n(g * 8) + ' 12 ' + n(g * 24) + ' 26 ' + n(g * 62) + ' 34';
      s += p(d, 'none', ENCRE, 8.6);
      s += p(d, 'none', M.acier, 5.4);
      s += ell(160 + g * 62, 268, 8, 3.2, M.acierO, ENCRE, 1.3);
    });
    s += p('M160 234v32', 'none', ENCRE, 8.6);
    s += p('M160 234v32', 'none', M.acierO, 5.4);
    s += ell(160, 268, 7.4, 3, M.acier, ENCRE, 1.3);
    /* rivets */
    [[128, 252], [192, 252], [160, 248]].forEach(function (q) { s += cercle(q[0], q[1], 2.4, M.acierC, ENCRE, 1); });
    /* repose-pied */
    s += ell(160, 216, 42, 11, 'none', ENCRE, 6);
    s += ell(160, 216, 42, 11, 'none', M.acierO, 3.4);
    /* assise de hêtre */
    s += p('M106 146a54 16 0 0 0 108 0v-10a54 16 0 0 1-108 0z', M.hetreO, ENCRE, 1.6);
    s += ell(160, 136, 54, 16, M.hetre, ENCRE, 1.6);
    s += fil(R, 112, 128, 96, 16, 4, M.hetreO, .45);
    s += ell(160, 136, 40, 11, 'none', M.hetreO, 1, 'opacity=".55"');
    /* le défaut : marques d'épingles et de ciseaux sur le pourtour */
    var r2 = '';
    for (i = 0; i < 26; i++) {
      var a = entre(R, 0, Math.PI * 2), rr = entre(R, .6, 1);
      var px = 160 + Math.cos(a) * rr * 48, py = 136 + Math.sin(a) * rr * 13;
      r2 += 'M' + n(px) + ' ' + n(py) + 'l' + n(entre(R, 3, 8)) + ' ' + n(entre(R, -1.2, 1.2));
    }
    s += p(r2, 'none', M.hetreC, .9, 'opacity=".75"');
    return s;
  };

  /* =========================================================================
     LES DÉFAUTS, VUS DE PRÈS. Cadre 120 x 120, disque de 54.
     ========================================================================= */
  var DEFAUTS = {};

  DEFAUTS.aureole = function (R, id) {
    var s = boite(0, 0, 120, 120, M.chene);
    s += fil(R, 0, 0, 120, 120, 9, M.cheneO, .5);
    s += ell(60, 60, 30, 26, 'none', '#E9DAB8', 7, 'opacity=".9"');
    s += ell(60, 60, 30, 26, 'none', '#B99C6E', 1.2, 'opacity=".7"');
    s += ell(60, 60, 22, 19, '#D6BA8E', null, 0, 'opacity=".45"');
    return s;
  };
  DEFAUTS.eclat = function (R, id) {
    var s = boite(0, 0, 120, 120, M.email);
    s += p('M0 70h120', 'none', M.emailO, 2);
    s += p('M34 70l10-14 14 4 10-8 12 10 8-6v14z', '#4A4E50', ENCRE, 1.4);
    s += p('M44 56l14 4 10-8 12 10', 'none', '#8E9396', 1.2, 'opacity=".8"');
    s += p('M0 72h120v48H0z', M.emailO, null, 0, 'opacity=".5"');
    return s;
  };
  DEFAUTS.piqure = function (R, id) {
    var s = boite(0, 0, 120, 120, M.verre);
    s += p('M0 96L96 0h24v8L8 120H0z', '#EEF4F3', null, 0, 'opacity=".7"');
    var i, d = '';
    for (i = 0; i < 120; i++) {
      var x = entre(R, 4, 116), y = entre(R, 4, 116);
      var k = 1 - Math.min(1, Math.abs(y - 60) / 70);
      d += cercle(x, y, entre(R, .8, 3.2) * (.4 + k), '#A3ADAA', null, 0, 'opacity="' + n(entre(R, .3, .85)) + '"');
    }
    return s + d;
  };
  DEFAUTS.usure = function (R, id) {
    var s = boite(0, 0, 120, 120, M.velours);
    var i, d = '';
    for (i = 0; i < 70; i++) d += 'M' + n(entre(R, 0, 120)) + ' ' + n(entre(R, 0, 120)) + 'l' + n(entre(R, 2, 6)) + ' ' + n(entre(R, 2, 7));
    s += p(d, 'none', M.veloursO, .8, 'opacity=".5"');
    s += ell(60, 60, 42, 30, M.veloursC, null, 0, 'opacity=".85"');
    s += hachure(60, 60, 38, 26, '#EBB88E', 3.4);
    s += ell(60, 60, 20, 13, '#E8BE97', null, 0, 'opacity=".7"');
    return s;
  };
  DEFAUTS.rayure = function (R, id) {
    var s = boite(0, 0, 120, 120, M.noyer);
    s += fil(R, 0, 0, 120, 120, 8, M.noyerO, .45);
    var i, d = '';
    for (i = 0; i < 22; i++) {
      var x = entre(R, 0, 80), y = entre(R, 6, 114);
      d += 'M' + n(x) + ' ' + n(y) + 'q' + n(entre(R, 10, 20)) + ' ' + n(entre(R, -3, 3)) + ' ' + n(entre(R, 22, 44)) + ' ' + n(entre(R, -2, 2));
    }
    s += p(d, 'none', M.noyerC, .9, 'opacity=".8"');
    return s;
  };
  DEFAUTS.fente = function (R, id) {
    var s = boite(0, 0, 120, 120, M.hetre);
    s += filV(R, 0, 0, 120, 120, 8, M.hetreO, .45);
    s += p('M58 0q6 24 2 40t4 34 -2 46', 'none', ENCRE, 2.6, 'opacity=".85"');
    s += p('M58 0q6 24 2 40t4 34 -2 46', 'none', '#8A6A3E', 1.2);
    s += p('M44 46h28M46 86h26', 'none', '#B2905F', 2.4, 'opacity=".7"');
    return s;
  };
  DEFAUTS.manque = function (R, id) {
    var s = boite(0, 0, 120, 120, M.noyer);
    s += fil(R, 0, 0, 120, 120, 8, M.noyerO, .45);
    s += p('M30 44l26-8 22 10 14 16-10 18-28 4-22-12z', '#5C3721', ENCRE, 1.5);
    s += p('M34 46l22-6 20 9', 'none', '#3E2415', 1.2, 'opacity=".8"');
    s += fil(R, 30, 44, 54, 38, 4, '#49291A', .6);
    return s;
  };
  DEFAUTS.oxydation = function (R, id) {
    var s = boite(0, 0, 120, 120, M.acier);
    s += p('M0 30h120M0 90h120', 'none', M.acierO, 1.2, 'opacity=".5"');
    var i, d = '';
    for (i = 0; i < 90; i++) {
      var x = entre(R, 0, 120), y = entre(R, 0, 120);
      d += cercle(x, y, entre(R, 1, 5), R() < .4 ? '#A06434' : M.rouille, null, 0, 'opacity="' + n(entre(R, .25, .8)) + '"');
    }
    s += d;
    s += p('M14 70q20 -14 44 -4t48 -6', 'none', '#7A4B28', 3.4, 'opacity=".5"');
    return s;
  };

  /* ---------- Rendu ---------- */
  var cache = {};
  function graine(id) { var g = 0, i; for (i = 0; i < id.length; i++) g = g * 31 + id.charCodeAt(i) | 0; return g; }
  function corps(type) {
    if (!cache[type]) cache[type] = PLANCHES[type] ? PLANCHES[type](alea(graine(type))) : '';
    return cache[type];
  }
  /* o.titre : texte lu à la place du dessin ; o.cls : classe en plus */
  LR.dessin = function (type, o) {
    o = o || {};
    var acces = o.titre ? ' role="img" aria-label="' + o.titre.replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"';
    return '<svg class="piece-svg' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 320 300"' + acces + ' focusable="false">'
      + '<g class="piece-svg__g" stroke-linejoin="round" stroke-linecap="round">' + corps(type) + '</g></svg>';
  };
  /* Le défaut vu de près, dans un disque. */
  var cacheD = {};
  LR.defaut = function (nom, titre) {
    if (!cacheD[nom]) cacheD[nom] = DEFAUTS[nom] ? DEFAUTS[nom](alea(graine(nom + 'x')), nom) : '';
    var i = ++uid, cl = 'lr-loupe-' + i;
    return '<svg class="loupe" viewBox="0 0 120 120"' + (titre ? ' role="img" aria-label="' + titre.replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"') + ' focusable="false">'
      + '<defs><clipPath id="' + cl + '"><circle cx="60" cy="60" r="54"/></clipPath></defs>'
      + '<g clip-path="url(#' + cl + ')">' + cacheD[nom] + '</g>'
      + '<circle cx="60" cy="60" r="54" fill="none" stroke="' + ENCRE + '" stroke-width="2"/></svg>';
  };
  LR.aDefaut = function (nom) { return !!DEFAUTS[nom]; };

  /* ---------- Le gabarit : la pièce à l'échelle d'une silhouette ---------- */
  LR.gabarit = function (l) {
    var basey = 200, x0 = 118;
    var k = Math.min(1, 168 / l.dim.l, 178 / l.dim.h);
    var hs = 170 * k, hp = l.dim.h * k, lp = l.dim.l * k;
    var s = '<svg class="gabarit" viewBox="0 0 340 266" role="img" aria-label="Gabarit : la pièce mesure ' + l.dim.l + ' centimètres de large et ' + l.dim.h + ' centimètres de haut, dessinée à l’échelle à côté d’une silhouette d’un mètre soixante-dix." focusable="false">';
    s += '<g fill="none" stroke="#9AA3A1" stroke-width="1.2" stroke-linecap="round">';
    s += '<path d="M8 ' + basey + 'H332"/>';
    s += '</g>';
    /* silhouette à la craie */
    var sy = basey - hs, tete = hs * .13;
    s += '<g fill="none" stroke="#6E7876" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".85">';
    s += '<circle cx="56" cy="' + n(sy + tete * .6) + '" r="' + n(tete * .6) + '"/>';
    s += '<path d="M56 ' + n(sy + tete * 1.2) + 'v' + n(hs * .34) + 'M38 ' + n(sy + tete * 1.7) + 'h36M56 ' + n(sy + tete * 1.2 + hs * .34) + 'l-12 ' + n(hs * .5) + 'M56 ' + n(sy + tete * 1.2 + hs * .34) + 'l12 ' + n(hs * .5) + '"/>';
    s += '<path d="M38 ' + n(sy + tete * 1.7) + 'l-4 ' + n(hs * .3) + 'M74 ' + n(sy + tete * 1.7) + 'l4 ' + n(hs * .3) + '"/>';
    s += '</g>';
    s += '<text x="56" y="' + (basey + 18) + '" text-anchor="middle" fill="#6E7876" font-family="ui-monospace, monospace" font-size="11">1,70 m</text>';
    /* la pièce */
    s += '<rect x="' + x0 + '" y="' + n(basey - hp) + '" width="' + n(lp) + '" height="' + n(hp) + '" fill="#0D5E60" fill-opacity=".10" stroke="#0D5E60" stroke-width="1.8"/>';
    if (l.assise) {
      var ha = l.assise * k;
      s += '<path d="M' + x0 + ' ' + n(basey - ha) + 'h' + n(lp) + '" stroke="#0D5E60" stroke-width="1.2" stroke-dasharray="4 4" fill="none"/>';
      s += '<text x="' + n(x0 + 6) + '" y="' + n(basey - ha - 6) + '" fill="#0D5E60" font-family="ui-monospace, monospace" font-size="10">assise ' + l.assise + '</text>';
    }
    /* cotes */
    s += '<g stroke="#15181A" stroke-width="1.1" fill="none">';
    s += '<path d="M' + x0 + ' ' + n(basey - hp - 14) + 'h' + n(lp) + 'M' + x0 + ' ' + n(basey - hp - 18) + 'v8M' + n(x0 + lp) + ' ' + n(basey - hp - 18) + 'v8"/>';
    s += '<path d="M' + n(x0 + lp + 16) + ' ' + n(basey - hp) + 'v' + n(hp) + 'M' + n(x0 + lp + 12) + ' ' + n(basey - hp) + 'h8M' + n(x0 + lp + 12) + ' ' + basey + 'h8"/>';
    s += '</g>';
    s += '<text x="' + n(x0 + lp / 2) + '" y="' + n(basey - hp - 20) + '" text-anchor="middle" fill="#15181A" font-family="ui-monospace, monospace" font-size="11">' + l.dim.l + ' cm</text>';
    s += '<text x="' + n(x0 + lp + 22) + '" y="' + n(basey - hp / 2 + 4) + '" fill="#15181A" font-family="ui-monospace, monospace" font-size="11">' + l.dim.h + ' cm</text>';
    /* vue de dessus, l'encombrement au sol */
    var hd = Math.min(42, l.dim.p * k * .5);
    s += '<g transform="translate(' + x0 + ' ' + (basey + 10) + ')">';
    s += '<rect x="0" y="0" width="' + n(lp) + '" height="' + n(hd) + '" fill="none" stroke="#9AA3A1" stroke-width="1.2" stroke-dasharray="5 4"/>';
    s += '<text x="2" y="' + n(hd + 15) + '" fill="#6E7876" font-family="ui-monospace, monospace" font-size="10">au sol, ' + l.dim.l + ' sur ' + l.dim.p + ' cm</text>';
    s += '</g>';
    s += '</svg>';
    return s;
  };

  /* ---------- Pictogrammes ---------- */
  var PICTOS = {
    fleche: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    retour: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    croix: '<path d="M5 5l14 14M19 5L5 19"/>',
    coche: '<path d="M4.5 12.5l4.8 4.8L19.5 7"/>',
    sablier: '<path d="M7 3h10M7 21h10M7 3c0 5 10 9 10 9s-10 4-10 9M17 3c0 5-10 9-10 9s10 4 10 9"/>',
    horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3.5 2"/>',
    etiquette: '<path d="M4 10.5V4.5h6l9.5 9.5-6 6L4 10.5z"/><circle cx="8" cy="8" r="1.4"/>',
    main: '<path d="M8.5 13V5.5a1.5 1.5 0 0 1 3 0V12M11.5 11.5V4.5a1.5 1.5 0 0 1 3 0V12M14.5 12V6.5a1.5 1.5 0 0 1 3 0V15c0 3.5-2.5 6-6 6h-1c-3 0-4-1.5-5.5-4l-2-3.5a1.6 1.6 0 0 1 2.5-2l1.5 2"/>',
    camion: '<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3.2v3.3h-7z"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    relais: '<path d="M4 9.5h16v11H4z"/><path d="M4 9.5L6.5 4h11L20 9.5M12 4v5.5M8 14h8"/>',
    atelier: '<path d="M3 21V9.5L12 3l9 6.5V21"/><path d="M9 21v-7h6v7"/>',
    regle: '<path d="M3 8.5h18v7H3z"/><path d="M7 8.5v3M11 8.5v4M15 8.5v3M19 8.5v4"/>',
    loupe: '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/>',
    outil: '<path d="M14.5 3.5a5 5 0 0 0-6 6l-5 5 3 3 5-5a5 5 0 0 0 6-6l-3 3-3-3z"/>',
    cloche: '<path d="M6 17h12l-1.5-5.5V9a4.5 4.5 0 0 0-9 0v2.5zM10 20.5h4"/>',
    photo: '<path d="M3.5 7.5h4l1.5-2.5h6L16.5 7.5h4v12h-17z"/><circle cx="12" cy="13.5" r="3.5"/>',
    euro: '<path d="M17 6.5a6.5 6.5 0 1 0 0 11M4.5 10h8M4.5 13.5h8"/>',
    plus: '<path d="M4 12h16M12 4v16"/>',
    moins: '<path d="M4 12h16"/>',
    salon: '<path d="M4 11V8a2 2 0 0 1 4 0v3M16 11V8a2 2 0 0 1 4 0v3M4 11h16v6H4zM6 17v3M18 17v3"/>',
    table: '<path d="M3 9h18M5 9v11M19 9v11M7 15h10"/>',
    chambre: '<path d="M3 19v-9h13a5 5 0 0 1 5 5v4M3 14h18M6.5 10V7h7v3"/>',
    entree: '<path d="M5 21V4h10v17M15 12h4v9"/><circle cx="12" cy="12.5" r="1"/>',
    cuisine: '<path d="M4 4.5h16v15H4z"/><path d="M4 10h16M8 7h2M8 14h8"/>',
    bureau: '<path d="M3 10h18v3H3zM5 13v8M19 13v8M9 10V5h6v5"/>'
  };
  LR.picto = function (nom, cls) {
    return '<svg class="picto' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (PICTOS[nom] || '') + '</svg>';
  };

  /* ---------- La photo de la piece ----------
     Chaque lot est photographie. Le fichier porte le nom du lot.
     Si la photo manque, on retombe sur le dessin, pour ne jamais
     laisser un trou dans la grille. */
  var AVEC_PHOTO = ['fauteuil-cognac', 'buffet-compas', 'lampe-architecte', 'miroir-pareclose',
    'service-faience', 'chaises-bistrot', 'table-ferme', 'commode-noyer', 'gueridon-marbre',
    'suspension-tole', 'horloge-ecole', 'etagere-atelier', 'vase-gres', 'tabouret-vis'];

  LR.visuel = function (l, o) {
    o = o || {};
    if (AVEC_PHOTO.indexOf(l.id) < 0) return LR.dessin(l.type, o);
    var b = 'assets/img/' + l.id;
    var alt = o.titre || (l.nom + ', photographi\u00e9 dans l\u2019atelier');
    return '<img class="piece-photo" src="' + b + '-800.webp"'
      + ' srcset="' + b + '-480.webp 480w, ' + b + '-800.webp 800w, ' + b + '-1280.webp 1280w"'
      + ' sizes="' + (o.sizes || '(max-width: 700px) 92vw, 30vw') + '"'
      + ' width="800" height="1000" alt="' + alt.replace(/"/g, '&quot;') + '"'
      + ' loading="' + (o.urgent ? 'eager' : 'lazy') + '" decoding="async">';
  };

})();
