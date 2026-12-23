/* =========================================================================
   Calage : dessins. Tous les visuels de la boutique sont tracés ici,
   en perspective isométrique, à partir des dimensions réelles (en mm).
   Aucune image : uniquement du SVG. Lisible par le navigateur et par Node.
   ========================================================================= */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Dessins = api;
})(this, function () {
  'use strict';

  var C = 0.866, S = 0.5;
  function r(n) { return Math.round(n * 10) / 10; }
  function r4(n) { return Math.round(n * 10000) / 10000; }

  /* ---------- Pictogrammes de manutention (grille 24) ---------- */
  var PICTOS = {
    haut: 'M6 19.5V5.5M2.5 9L6 5.5 9.5 9M18 19.5V5.5M14.5 9L18 5.5 21.5 9M2 22.5h20',
    fragile: 'M7 2.5h10l-.8 5.6a4.2 4.2 0 0 1-8.4 0zM12 12.4v7M8 21.5h8M12.6 2.5L11 5l2.2 1.6-1 2.2',
    parapluie: 'M3 12a9 9 0 0 1 18 0zM12 12v7.2a2.2 2.2 0 0 1-4.4 0M12 3V1.5',
    recycle: 'M4.5 11a7.5 7.5 0 0 1 12.8-5.3L20 8.4M20 3.5v4.9h-4.9M19.5 13a7.5 7.5 0 0 1-12.8 5.3L4 15.6M4 20.5v-4.9h4.9',
    colis: 'M3 7.5L12 3l9 4.5v9L12 21l-9-4.5zM3 7.5l9 4.5 9-4.5M12 12v9M7.5 5.2l9 4.6',
    camion: 'M1.5 5.5h12v11h-12zM13.5 9h4.5l3.5 3.5v4h-8zM6 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4zM17 19.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z',
    regle: 'M2.5 16.5l14-14 5 5-14 14zM13 6l2 2M10 9l2.6 2.6M7 12l2 2',
    paliers: 'M2.5 21.5h19M4 21.5V6h4v15.5M10 21.5V10h4v11.5M16 21.5V14h4v7.5',
    echantillon: 'M5 8.5l7-3.5 7 3.5v7l-7 3.5-7-3.5zM5 8.5l7 3.5 7-3.5M12 12v7M12 1v2.5M3.5 3.5l1.6 1.6M20.5 3.5l-1.6 1.6',
    devis: 'M5 2.5h10l4 4v15H5zM15 2.5v4h4M8.5 11h7M8.5 14.5h7M8.5 18h4',
    eclair: 'M13 2L4.5 13.5H11L10 22l8.5-11.5H12z',
    pile: 'M4 21.5h16M5.5 21.5v-6h13v6M7 15.5v-6h10v6M8.5 9.5v-6h7v6',
    plier: 'M5 2.5h14v19H5zM3 21L21 3'
  };
  function picto(nom, cls) {
    return '<svg class="picto' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + (PICTOS[nom] || '') + '"/></svg>';
  }

  /* ---------- Contexte de tracé ---------- */
  function Ctx(k, ox, oy) { this.k = k; this.ox = ox; this.oy = oy; this.out = []; this.b = [1e9, 1e9, -1e9, -1e9]; }
  Ctx.prototype.pt = function (x, y, z) {
    var sx = this.ox + (x - y) * C * this.k, sy = this.oy + ((x + y) * S - (z || 0)) * this.k, b = this.b;
    if (sx < b[0]) b[0] = sx; if (sy < b[1]) b[1] = sy; if (sx > b[2]) b[2] = sx; if (sy > b[3]) b[3] = sy;
    return [sx, sy];
  };
  Ctx.prototype.pts = function (l) { var s = this; return l.map(function (p) { var q = s.pt(p[0], p[1], p[2]); return r(q[0]) + ',' + r(q[1]); }).join(' '); };
  Ctx.prototype.poly = function (l, cls, extra) { this.out.push('<polygon class="' + cls + '" points="' + this.pts(l) + '"' + (extra || '') + '/>'); };
  Ctx.prototype.trait = function (l, cls, extra) { this.out.push('<polyline class="' + cls + '" points="' + this.pts(l) + '"' + (extra || '') + '/>'); };
  Ctx.prototype.brut = function (s) { this.out.push(s); };
  /* Groupe posé sur un plan : les coordonnées locales sont en mm. */
  Ctx.prototype.plan = function (o, type, contenu, cls) {
    var p = this.pt(o[0], o[1], o[2]), k = this.k, m;
    if (type === 'gauche') m = [C * k, S * k, 0, k];
    else if (type === 'droite') m = [C * k, -S * k, 0, k];
    else m = [C * k, S * k, -C * k, S * k];
    this.out.push('<g' + (cls ? ' class="' + cls + '"' : '') + ' transform="matrix(' + m.map(r4).join(' ') + ' ' + r(p[0]) + ' ' + r(p[1]) + ')">' + contenu + '</g>');
  };
  Ctx.prototype.pave = function (x, y, z, L, l, h, t) {
    this.poly([[x, y, z + h], [x + L, y, z + h], [x + L, y + l, z + h], [x, y + l, z + h]], 'd-' + t + 't');
    this.poly([[x, y + l, z + h], [x + L, y + l, z + h], [x + L, y + l, z], [x, y + l, z]], 'd-' + t + 'g');
    this.poly([[x + L, y + l, z + h], [x + L, y, z + h], [x + L, y, z], [x + L, y + l, z]], 'd-' + t + 'd');
  };
  Ctx.prototype.texte = function (p, txt, cls, ancre) {
    this.out.push('<text class="' + cls + '" x="' + r(p[0]) + '" y="' + r(p[1]) + '"' + (ancre ? ' text-anchor="' + ancre + '"' : '') + '>' + txt + '</text>');
  };

  /* enveloppe convexe 2D */
  function hull(P) {
    P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < P.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 0) lo.pop(); lo.push(P[i]); }
    for (i = P.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 0) up.pop(); up.push(P[i]); }
    lo.pop(); up.pop(); return lo.concat(up);
  }
  function cercle(axe, c, rad, n) {
    var l = [], i, a, u, v;
    n = n || 40;
    for (i = 0; i < n; i++) {
      a = i / n * Math.PI * 2; u = Math.cos(a) * rad; v = Math.sin(a) * rad;
      if (axe === 'z') l.push([c[0] + u, c[1] + v, c[2]]);
      else if (axe === 'y') l.push([c[0] + u, c[1], c[2] + v]);
      else l.push([c[0], c[1] + u, c[2] + v]);
    }
    return l;
  }
  Ctx.prototype.forme2 = function (pts2, cls) { this.out.push('<polygon class="' + cls + '" points="' + pts2.map(function (q) { return r(q[0]) + ',' + r(q[1]); }).join(' ') + '"/>'); };
  /* ombre portée au sol d'un ensemble de points 3D (décalage vers la droite) */
  Ctx.prototype.ombre = function (l, d) {
    var s = this, P = [];
    l.forEach(function (p) { P.push(s.pt(p[0], p[1], 0)); P.push(s.pt(p[0] + d, p[1] - d, 0)); });
    this.forme2(hull(P), 'd-o');
  };
  Ctx.prototype.ombrePave = function (x, y, L, l, h) {
    this.ombre([[x, y], [x + L, y], [x + L, y + l], [x, y + l]], Math.min(60, 18 + h * 0.18));
  };
  /* cylindre : axe z (posé à plat) ou y (couché). c = centre de la base. */
  Ctx.prototype.cylindre = function (axe, c, rad, len, t, trou) {
    var s = this, a = cercle(axe, c, rad), c2 = c.slice(), b, P;
    if (axe === 'z') c2[2] += len; else if (axe === 'y') c2[1] += len; else c2[0] += len;
    b = cercle(axe, c2, rad);
    P = a.concat(b).map(function (p) { return s.pt(p[0], p[1], p[2]); });
    this.forme2(hull(P), 'd-' + t + (axe === 'z' ? 'g' : 'd'));
    this.poly(b, 'd-' + t + 't');
    if (trou) {
      this.poly(cercle(axe, c2, (rad + trou) / 2), 'd-f');
      this.poly(cercle(axe, c2, trou), 'd-x');
    }
  };

  /* ---------- Marquages posés sur une face ---------- */
  function marque(nom, x, y, t) {
    return '<g transform="translate(' + r(x) + ' ' + r(y) + ') scale(' + r4(t / 24) + ')"><path class="d-m" d="' + PICTOS[nom] + '"/></g>';
  }

  /* ---------- Boîtes ---------- */
  function boite(c, x, y, z, d, o) {
    o = o || {};
    var L = d[0], l = d[1], h = d[2], t = o.blanc ? 'b' : 'k', w, hd, tc, s, g, fs;
    c.pave(x, y, z, L, l, h, t);
    if (o.type === 'caisse' && !o.longue) {
      w = Math.min(25, l * 0.13); hd = Math.min(60, h * 0.42); tc = o.ruban === 'bleu' ? 'd-a' : 'd-r';
      c.poly([[x, y + l / 2 - w, z + h], [x + L, y + l / 2 - w, z + h], [x + L, y + l / 2 + w, z + h], [x, y + l / 2 + w, z + h]], tc);
      c.poly([[x + L, y + l / 2 + w, z + h], [x + L, y + l / 2 - w, z + h], [x + L, y + l / 2 - w, z + h - hd], [x + L, y + l / 2 + w, z + h - hd]], tc + ' d-r2');
      c.trait([[x, y + l / 2, z + h], [x + L, y + l / 2, z + h]], 'd-f');
      if (o.double) c.trait([[x + L, y + l, z + h - 7], [x + L, y, z + h - 7]], 'd-f');
    } else if (o.longue) {
      w = 22; hd = 60; tc = o.ruban === 'bleu' ? 'd-a' : 'd-r';
      c.poly([[x + L, y + l, z + h / 2 + w], [x + L, y, z + h / 2 + w], [x + L, y, z + h / 2 - w], [x + L, y + l, z + h / 2 - w]], tc + ' d-r2');
      c.poly([[x + L - hd, y + l, z + h / 2 + w], [x + L, y + l, z + h / 2 + w], [x + L, y + l, z + h / 2 - w], [x + L - hd, y + l, z + h / 2 - w]], tc);
      c.trait([[x + L, y + l, z + h / 2], [x + L, y, z + h / 2]], 'd-f');
    } else if (o.type === 'postale') {
      if (o.plate) {
        c.trait([[x, y + l * 0.7, z + h], [x + L, y + l * 0.7, z + h]], 'd-f d-pt');
        c.plan([x, y + l, z + h], 'gauche', '<path class="d-x" d="M' + r(L / 2 - 16) + ' 0a16 ' + r(Math.min(10, h * 0.5)) + ' 0 0 0 32 0z"/>');
      } else {
        g = Math.min(h * 0.45, 34);
        c.plan([x, y + l, z + h], 'gauche',
          '<path class="d-x" d="M' + r(L / 2 - 15) + ' 0a15 11 0 0 0 30 0z"/>' +
          '<path class="d-f" d="M' + r(L * 0.1) + ' 0v' + r(g) + 'M' + r(L * 0.9) + ' 0v' + r(g) + '"/>');
        c.trait([[x + L, y + l, z + h - 4], [x + L, y, z + h - 4]], 'd-f');
      }
    }
    /* marquages : pictogrammes en bas à droite de la face avant */
    if (o.marques !== false && !o.longue && h >= 60) {
      s = Math.max(16, Math.min(46, h * 0.24, L * 0.13));
      g = '<rect class="d-m" x="' + r(L - 2 * s - s * 0.9) + '" y="' + r(h - s - s * 0.55) + '" width="' + r(s * 2 + s * 0.5) + '" height="' + r(s * 1.2) + '"/>' +
        marque('haut', L - 2 * s - s * 0.72, h - s - s * 0.45, s) + marque('fragile', L - s - s * 0.55, h - s - s * 0.45, s);
      if (o.detail && h >= 90) {
        fs = Math.max(11, Math.min(26, h * 0.13));
        g += '<text class="d-tm" x="' + r(fs * 0.8) + '" y="' + r(fs * 1.7) + '" font-size="' + r(fs) + '">CALAGE</text>';
        if (o.ref) g += '<text class="d-tr" x="' + r(fs * 0.8) + '" y="' + r(fs * 2.9) + '" font-size="' + r(fs * 0.56) + '">' + o.ref + '</text>';
      }
      c.plan([x, y + l, z + h], 'gauche', g);
    }
  }
  /* cotes L, l, h autour d'une boîte */
  function cotes(c, d) {
    var L = d[0], l = d[1], h = d[2], e = 16 / c.k, a, b, m;
    function tick(p, q) { c.trait([p, q], 'd-ct'); }
    a = [0, l + e, 0]; b = [L, l + e, 0]; c.trait([a, b], 'd-ct'); tick([0, l + e * 0.4, 0], [0, l + e * 1.4, 0]); tick([L, l + e * 0.4, 0], [L, l + e * 1.4, 0]);
    m = c.pt(L / 2, l + e, 0); c.texte([m[0] - 8, m[1] + 15], 'long. ' + L, 'd-c', 'end');
    a = [L + e, 0, 0]; b = [L + e, l, 0]; c.trait([a, b], 'd-ct'); tick([L + e * 0.4, 0, 0], [L + e * 1.4, 0, 0]); tick([L + e * 0.4, l, 0], [L + e * 1.4, l, 0]);
    m = c.pt(L + e, l / 2, 0); c.texte([m[0] + 8, m[1] + 15], 'larg. ' + l, 'd-c', 'start');
    a = [L + e, -e, 0]; b = [L + e, -e, h]; c.trait([a, b], 'd-ct'); tick([L + e * 0.5, -e * 0.5, 0], [L + e * 1.5, -e * 1.5, 0]); tick([L + e * 0.5, -e * 0.5, h], [L + e * 1.5, -e * 1.5, h]);
    m = c.pt(L + e, -e, h / 2); c.texte([m[0] + 9, m[1] + 4], 'haut. ' + h, 'd-c', 'start');
  }

  /* ---------- Enveloppes et pochettes : petite pile en éventail ---------- */
  function enveloppes(c, f, d) {
    var w = f.dims[0], L = f.dims[1], ep = d.ep, n = d.soufflet ? 2 : 3, i, x, y, z, g,
      dec = [[0, 0], [L * 0.07, -w * 0.09], [L * 0.02, w * 0.05]];
    c.ombre([[0, -w * 0.09], [L * 1.07, -w * 0.09], [L * 1.07, w * 1.05], [0, w * 1.05]], 20);
    for (i = 0; i < n; i++) {
      x = dec[i][0]; y = dec[i][1]; z = i * ep;
      c.pave(x, y, z, L, w, ep, 'k');
      if (d.soufflet) c.trait([[x, y + w, z + ep / 2], [x + L, y + w, z + ep / 2]], 'd-f');
    }
    g = '<path class="d-f" d="M' + r(L * 0.86) + ' 0V' + w + '"/>';
    if (d.rigide) {
      g += '<path class="d-f d-pt" d="M' + r(L * 0.8) + ' 0V' + w + '"/>' +
        '<text class="d-tm" x="' + r(L * 0.07) + '" y="' + r(w * 0.86) + '" font-size="' + r(w * 0.13) + '">NE PAS PLIER</text>' +
        marque('plier', L * 0.07, w * 0.12, w * 0.3) + marque('parapluie', L * 0.07 + w * 0.36, w * 0.12, w * 0.3);
    } else {
      g += '<path class="d-f d-pt" d="M' + r(L * 0.91) + ' ' + r(w * 0.04) + 'V' + r(w * 0.96) + '"/>';
      if (d.soufflet) g += '<path class="d-f d-pt" d="M' + r(L * 0.96) + ' ' + r(w * 0.04) + 'V' + r(w * 0.96) + '"/>';
    }
    /* étiquette d'expédition */
    if (d.rigide) { c.plan([dec[n - 1][0], dec[n - 1][1], n * ep], 'sol', g); return; }
    var ex = L * 0.3, ey = w * 0.26, ew = L * 0.34, eh = w * 0.48;
    g += '<rect class="d-bt" x="' + r(ex) + '" y="' + r(ey) + '" width="' + r(ew) + '" height="' + r(eh) + '"/>' +
      '<path class="d-f" d="M' + r(ex + ew * 0.12) + ' ' + r(ey + eh * 0.28) + 'h' + r(ew * 0.5) + 'M' + r(ex + ew * 0.12) + ' ' + r(ey + eh * 0.5) + 'h' + r(ew * 0.7) + 'M' + r(ex + ew * 0.12) + ' ' + r(ey + eh * 0.72) + 'h' + r(ew * 0.4) + '"/>';
    c.plan([dec[n - 1][0], dec[n - 1][1], n * ep], 'sol', g);
  }

  function bandeFragile(c, p, rad, h) {
    var i, a1, a2, q;
    for (i = 0; i < 7; i++) {
      a1 = (-36 + i * 24) * Math.PI / 180; a2 = (-36 + i * 24 + 15) * Math.PI / 180;
      q = [[p[0] + Math.cos(a1) * rad, p[1] + Math.sin(a1) * rad], [p[0] + Math.cos(a2) * rad, p[1] + Math.sin(a2) * rad]];
      c.poly([[q[0][0], q[0][1], p[2] + h * 0.72], [q[1][0], q[1][1], p[2] + h * 0.72], [q[1][0], q[1][1], p[2] + h * 0.28], [q[0][0], q[0][1], p[2] + h * 0.28]], 'd-ab');
    }
  }

  /* ---------- Rouleaux d'adhésif ---------- */
  function adhesifs(c, f, d) {
    var h = f.larg || 50, rad = d.gros ? 92 : 56, noyau = d.gros ? 40 : 38, t = d.fragile ? 'b' : 'k',
      pos = d.gros ? [[0, 0, 0]] : [[0, 0, 0], [2 * rad + 16, 0, 0], [rad + 8, 0, h]];
    c.ombre(cercle('z', [0, 0, 0], rad, 16).concat(d.gros ? [] : cercle('z', [2 * rad + 16, 0, 0], rad, 16)), 24);
    pos.forEach(function (p) {
      c.cylindre('z', p, rad, h, t, noyau);
      if (d.fragile) bandeFragile(c, p, rad, h);
      else if (d.gros) {
        c.trait(cercle('z', [p[0], p[1], p[2] + h * 0.33], rad, 40).slice(36).concat(cercle('z', [p[0], p[1], p[2] + h * 0.33], rad, 40).slice(0, 15)), 'd-f d-pt');
        c.trait(cercle('z', [p[0], p[1], p[2] + h * 0.66], rad, 40).slice(36).concat(cercle('z', [p[0], p[1], p[2] + h * 0.66], rad, 40).slice(0, 15)), 'd-f d-pt');
      }
    });
  }

  /* ---------- Papier de calage : rouleau couché et feuille déroulée ---------- */
  function rouleauPapier(c, f) {
    var l = f.larg || 350, rad = 82, lg = 330;
    c.ombre([[-rad, 0], [lg, 0], [lg, l], [-rad, l]], 22);
    c.poly([[0, 0, 0], [lg, 0, 0], [lg, l, 0], [0, l, 0]], 'd-kt');
    c.trait([[lg * 0.62, 0, 0], [lg * 0.55, l, 0]], 'd-f');
    c.trait([[lg * 0.84, 0, 0], [lg * 0.88, l, 0]], 'd-f');
    c.cylindre('y', [0, 0, rad], rad, l, 'k', 30);
  }

  /* ---------- Frisure : boîte ouverte et nid de papier ---------- */
  function frisure(c, f) {
    var k = f.taille || 1, L = 250 * k, l = 190 * k, h = 130 * k, t = f.blanc ? 'b' : 'r', g = '', i, x, y, a, s = 7, n = Math.round(150 * k), w = 15;
    function alea() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    c.ombrePave(0, 0, L, l, h);
    c.pave(0, 0, 0, L, l, h, 'k');
    c.poly([[8, 8, h], [L - 8, 8, h], [L - 8, l - 8, h], [8, l - 8, h]], 'd-' + (f.blanc ? 'bt' : 'r'));
    for (i = 0; i < n; i++) {
      x = -6 + alea() * (L + 4); y = -6 + alea() * (l + 4); a = Math.round(alea() * 180);
      g += '<path class="d-z" transform="translate(' + r(x) + ' ' + r(y) + ') rotate(' + a + ')" d="M0 0l' + w * 0.25 + ' ' + (-w * 0.3) + 'l' + w * 0.25 + ' ' + w * 0.6 + 'l' + w * 0.25 + ' ' + (-w * 0.6) + 'l' + w * 0.25 + ' ' + w * 0.3 + '"/>';
    }
    c.plan([0, 0, h + 4], 'sol', g, f.blanc ? 'd-zb' : '');
    /* marquage */
    c.plan([0, l, h], 'gauche', marque('recycle', L - h * 0.42, h * 0.52, h * 0.3));
  }

  /* ---------- Papier de soie : feuilles en éventail ---------- */
  function soie(c, f) {
    var L = 300, l = 210, rot = [-7, 5, -3, 8, 0], t = f.blanc ? 'b' : 'r', i, a, cs, sn, P;
    function tourne(a) { cs = Math.cos(a * Math.PI / 180); sn = Math.sin(a * Math.PI / 180); return function (p) { var x = p[0] - L / 2, y = p[1] - l / 2; return [L / 2 + x * cs - y * sn, l / 2 + x * sn + y * cs, p[2]]; }; }
    c.ombre([[-14, -14], [L + 14, -14], [L + 14, l + 14], [-14, l + 14]], 16);
    for (i = 0; i < rot.length; i++) {
      a = tourne(rot[i]);
      P = [[0, 0, i * 3], [L, 0, i * 3], [L, l, i * 3], [0, l, i * 3]];
      if (i === rot.length - 1) P = [[0, 0, i * 3], [L, 0, i * 3], [L, l - 62, i * 3], [L - 62, l, i * 3], [0, l, i * 3]];
      c.poly(P.map(a), f.blanc ? 'd-bt' : 'd-r');
    }
    i = (rot.length - 1) * 3;
    c.poly([[L, l - 62, i], [L - 62, l, i], [L - 56, l - 56, i + 2]], f.blanc ? 'd-bd' : 'd-kg');
    c.trait([[L * 0.5, 0, i], [L * 0.5, l, i]], 'd-f d-pt');
  }

  /* ---------- Étiquettes : rouleau couché et bande déroulée ---------- */
  function etiquettes(c, f, d) {
    var la = d.manut ? 74 : 100, eh = d.manut ? 105 : (f.eh || 150), rad = d.manut ? 60 : 56, n = d.manut ? 3 : (eh > 120 ? 2 : 3), pas = eh + 6,
      lg = n * pas + 16, g = '', i, x;
    c.ombre([[-rad, 0], [lg, 0], [lg, la + 6], [-rad, la + 6]], 18);
    c.poly([[0, 0, 0], [lg, 0, 0], [lg, la + 6, 0], [0, la + 6, 0]], 'd-pl');
    for (i = 0; i < n; i++) {
      x = lg - (i + 1) * pas;
      g += '<rect class="d-bt" x="' + r(x) + '" y="3" width="' + eh + '" height="' + la + '" rx="5"/>';
      if (d.manut) {
        g += '<rect class="d-al" x="' + r(x + 7) + '" y="10" width="' + (eh - 14) + '" height="' + (la - 14) + '"/>' +
          '<g transform="translate(' + r(x + eh / 2 - 22) + ' ' + r(3 + la / 2 - 22) + ') scale(1.83)"><path class="d-ma" d="' + PICTOS[f.picto || 'fragile'] + '"/></g>';
      } else if (i === 0) {
        g += '<path class="d-f" d="M' + r(x + 12) + ' 18h' + r(eh * 0.42) + 'M' + r(x + 12) + ' 30h' + r(eh * 0.6) + 'M' + r(x + 12) + ' 42h' + r(eh * 0.3) + '"/>' +
          '<rect class="d-x" x="' + r(x + eh - 40) + '" y="12" width="28" height="28"/>' +
          '<path class="d-cb" d="M' + r(x + 12) + ' 60v30M' + r(x + 18) + ' 60v30M' + r(x + 27) + ' 60v30M' + r(x + 33) + ' 60v30M' + r(x + 44) + ' 60v30M' + r(x + 50) + ' 60v30M' + r(x + 59) + ' 60v30M' + r(x + 68) + ' 60v30M' + r(x + 74) + ' 60v30M' + r(x + 85) + ' 60v30"/>';
      }
    }
    c.plan([0, 0, 0.5], 'sol', g);
    c.cylindre('y', [0, 0, rad], rad, la + 6, 'b', d.manut ? 20 : 13);
  }

  /* ---------- Pochettes porte-documents ---------- */
  function porteDoc(c, f) {
    var L = f.dims2[0], l = f.dims2[1], dec = [[0, 0], [L * 0.09, -l * 0.12], [L * 0.03, l * 0.06]], i, g;
    c.ombre([[0, -l * 0.12], [L * 1.09, -l * 0.12], [L * 1.09, l * 1.06], [0, l * 1.06]], 14);
    for (i = 0; i < 3; i++) c.poly([[dec[i][0], dec[i][1], i * 2], [dec[i][0] + L, dec[i][1], i * 2], [dec[i][0] + L, dec[i][1] + l, i * 2], [dec[i][0], dec[i][1] + l, i * 2]], 'd-pp');
    g = '<rect class="d-bt" x="' + r(L * 0.08) + '" y="' + r(l * 0.4) + '" width="' + r(L * 0.84) + '" height="' + r(l * 0.5) + '"/>' +
      '<path class="d-f" d="M' + r(L * 0.14) + ' ' + r(l * 0.55) + 'h' + r(L * 0.4) + 'M' + r(L * 0.14) + ' ' + r(l * 0.67) + 'h' + r(L * 0.6) + 'M' + r(L * 0.14) + ' ' + r(l * 0.79) + 'h' + r(L * 0.3) + '"/>' +
      '<rect class="d-a" x="0" y="0" width="' + L + '" height="' + r(l * 0.27) + '"/>' +
      '<text class="d-tb" x="' + r(L * 0.06) + '" y="' + r(l * 0.19) + '" font-size="' + r(l * 0.13) + '">DOCUMENTS CI-INCLUS</text>';
    c.plan([dec[2][0], dec[2][1], 6], 'sol', g);
  }

  /* ---------- Rendu : mesure puis mise à l'échelle dans le cadre ---------- */
  function mesure(draw) { var c = new Ctx(1, 0, 0); draw(c); return c.b; }
  function echelle(draw, W, H, px, py) { var b = mesure(draw); return Math.min((W - 2 * px) / (b[2] - b[0]), (H - 2 * py) / (b[3] - b[1])); }
  function rendu(draw, o) {
    var W = o.w || 320, H = o.h || 260, px = o.px != null ? o.px : 26, py = o.py != null ? o.py : 24,
      b = mesure(draw), k = o.k || Math.min((W - 2 * px) / (b[2] - b[0]), (H - 2 * py) / (b[3] - b[1])),
      ox = (W - (b[2] - b[0]) * k) / 2 - b[0] * k,
      oy = o.bas ? (H - py - b[3] * k) : (H - (b[3] - b[1]) * k) / 2 - b[1] * k,
      c = new Ctx(k, ox, oy);
    draw(c);
    return '<svg class="dessin' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 ' + W + ' ' + H + '" ' + (o.titre ? 'role="img" aria-label="' + o.titre + '"' : 'aria-hidden="true" focusable="false"') + '>' + c.out.join('') + '</svg>';
  }

  function traceur(m, f, o) {
    var d = m.dessin, t = d.type;
    return function (c) {
      if (t === 'caisse' || t === 'postale') {
        c.ombrePave(0, 0, f.dims[0], f.dims[1], f.dims[2]);
        boite(c, 0, 0, 0, f.dims, { type: t, blanc: d.blanc, plate: d.plate, longue: d.longue, double: d.double, detail: o.detail, ref: f.ref, marques: t === 'caisse' });
        if (o.cotes) cotes(c, f.dims);
      } else if (t === 'enveloppe') enveloppes(c, f, d);
      else if (t === 'adhesif') adhesifs(c, f, d);
      else if (t === 'rouleau-papier') rouleauPapier(c, f);
      else if (t === 'frisure') frisure(c, f);
      else if (t === 'soie') soie(c, f);
      else if (t === 'etiquettes') etiquettes(c, f, d);
      else if (t === 'porte-doc') porteDoc(c, f);
    };
  }
  /* Dessin d'un format. o.commun : même échelle pour tous les formats du modèle. */
  function produit(m, f, o) {
    o = o || {};
    var opt = { w: o.w, h: o.h, px: o.px, py: o.py, cls: o.cls, titre: o.titre, bas: o.bas };
    if (o.commun) {
      var k = Infinity;
      m.formats.forEach(function (g) { k = Math.min(k, echelle(traceur(m, g, o), o.w || 320, o.h || 260, o.px != null ? o.px : 26, o.py != null ? o.py : 24)); });
      /* o.fondu : les petits formats sont un peu agrandis, l'ordre des tailles reste lisible */
      if (o.fondu) k = k * Math.pow(echelle(traceur(m, f, o), o.w || 320, o.h || 260, o.px != null ? o.px : 26, o.py != null ? o.py : 24) / k, 0.55);
      opt.k = k;
    }
    return rendu(traceur(m, f, o), opt);
  }
  /* format représentatif d'un modèle pour les vignettes */
  function vedette(m) { return m.formats[Math.min(m.formats.length - 1, m.vedette != null ? m.vedette : Math.floor((m.formats.length - 1) / 2))]; }

  /* ---------- Schéma : l'objet dans la boîte, et le jeu restant ---------- */
  function schema(bd, od, o) {
    o = o || {};
    return rendu(traceSchema(bd, od), { w: o.w || 360, h: o.h || 280, px: o.px != null ? o.px : 84, py: o.py != null ? o.py : 30, cls: 'dessin--schema', titre: o.titre, k: o.k });
  }
  /* échelle à laquelle ce schéma remplirait son cadre : pour dessiner deux boîtes à la même échelle */
  function echelleSchema(bd, od, o) {
    o = o || {};
    return echelle(traceSchema(bd, od), o.w || 360, o.h || 280, o.px != null ? o.px : 84, o.py != null ? o.py : 30);
  }
  function traceSchema(bd, od) {
    var L = bd[0], l = bd[1], h = bd[2], a = od[0], b = od[1], cc = od[2],
      x0 = (L - a) / 2, y0 = (l - b) / 2;
    return function (c) {
      var m, e = 12 / c.k;
      c.ombrePave(0, 0, L, l, h);
      c.poly([[0, 0, 0], [L, 0, 0], [L, l, 0], [0, l, 0]], 'd-kt');
      c.poly([[0, 0, 0], [0, l, 0], [0, l, h], [0, 0, h]], 'd-kd');
      c.poly([[0, 0, 0], [L, 0, 0], [L, 0, h], [0, 0, h]], 'd-kg');
      c.brut('<g class="schema__objet">');
      c.pave(x0, y0, 0, a, b, cc, 'a');
      c.brut('</g>');
      c.poly([[0, l, h], [L, l, h], [L, l, 0], [0, l, 0]], 'd-v');
      c.poly([[L, l, h], [L, 0, h], [L, 0, 0], [L, l, 0]], 'd-v');
      /* règles : part occupée par l'objet sur chaque arête */
      c.brut('<g class="schema__jeu">');
      c.trait([[0, l + e, 0], [L, l + e, 0]], 'd-ct');
      c.trait([[x0, l + e, 0], [x0 + a, l + e, 0]], 'd-j');
      c.trait([[L + e, 0, 0], [L + e, l, 0]], 'd-ct');
      c.trait([[L + e, y0, 0], [L + e, y0 + b, 0]], 'd-j');
      c.trait([[L + e, -e, 0], [L + e, -e, h]], 'd-ct');
      c.trait([[L + e, -e, 0], [L + e, -e, cc]], 'd-j');
      m = c.pt(L / 2, l + e, 0); c.texte([m[0] - 8, m[1] + 16], 'jeu ' + Math.round(L - a) + ' mm', 'd-c', 'end');
      m = c.pt(L + e, l / 2, 0); c.texte([m[0] + 8, m[1] + 16], 'jeu ' + Math.round(l - b) + ' mm', 'd-c', 'start');
      m = c.pt(L + e, -e, h); c.texte([m[0] + 8, m[1] + 12], 'jeu ' + Math.round(h - cc) + ' mm', 'd-c', 'start');
      c.brut('</g>');
    };
  }

  /* ---------- Scène d'accueil ---------- */
  function scene(o) {
    o = o || {};
    return rendu(function (c) {
      c.ombrePave(0, 0, 420, 320, 300);
      c.ombrePave(500, 30, 310, 220, 200);
      c.ombrePave(110, 420, 310, 215, 100);
      /* à gauche : la pile */
      boite(c, 0, 0, 0, [420, 320, 300], { type: 'caisse', detail: true, ref: 'CS-403030' });
      boite(c, 50, 60, 300, [300, 200, 150], { type: 'caisse', ruban: 'bleu', detail: true, ref: 'CS-302015' });
      boite(c, 90, 90, 450, [200, 140, 75], { type: 'postale', blanc: true, marques: false });
      /* à droite : caisse et boîte plate */
      boite(c, 500, 30, 0, [310, 220, 200], { type: 'caisse', detail: true, ref: 'CS-312220' });
      boite(c, 530, 55, 200, [240, 170, 28], { type: 'postale', plate: true });
      /* devant : boîte postale, enveloppes, adhésifs */
      boite(c, 110, 420, 0, [310, 215, 100], { type: 'postale', marques: false });
      c.pave(150, 445, 100, 220, 150, 9, 'k');
      c.pave(162, 438, 109, 220, 150, 9, 'k');
      c.plan([162, 438, 118], 'sol', '<path class="d-f" d="M189 0V150"/><path class="d-f d-pt" d="M200 6V144"/><rect class="d-bt" x="62" y="40" width="80" height="70"/><path class="d-f" d="M72 60h40M72 75h56M72 90h30"/>');
      c.ombre(cercle('z', [560, 400, 0], 56, 16), 20);
      c.cylindre('z', [560, 400, 0], 56, 50, 'k', 38);
      c.cylindre('z', [574, 392, 50], 56, 50, 'b', 38);
      bandeFragile(c, [574, 392, 50], 56, 50);
    }, { w: o.w || 640, h: o.h || 620, px: o.px != null ? o.px : 20, py: o.py != null ? o.py : 16, cls: 'dessin--scene', titre: 'Cartons, boîtes postales et rouleaux d’adhésif Calage' });
  }

  return { picto: picto, PICTOS: PICTOS, produit: produit, vedette: vedette, schema: schema, echelleSchema: echelleSchema, scene: scene };
});
