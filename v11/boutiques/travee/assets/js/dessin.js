/* Travée : le dessin.
   Une seule fonction trace la vue de face (et le profil) d'une configuration, à l'échelle,
   avec ses cotes. Elle sert au configurateur, aux cartes de modèles, à l'accueil et au panier. */
(function () {
  'use strict';
  var T = window.Travee;
  var compteur = 0;

  function f(v) { return Math.round(v * 100) / 100; }

  /* Générateur pseudo-aléatoire stable : les mêmes livres dans les mêmes cases à chaque tracé. */
  function alea(graine) {
    var a = graine >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  /* ---------- Veinage ---------- */
  var VEINES = [[5, 2, .55, .9], [13, -2.4, .3, .6], [21, 1.4, .6, 1.1], [30, 2.8, .35, .7], [38, -1.6, .7, .9],
    [49, 2, .3, .6], [57, -2.6, .5, 1.2], [66, 1.5, .4, .7], [75, -1.8, .65, .9], [84, 2.2, .3, .6], [91, -1.2, .5, .8]];

  function motif(id, m, pas) {
    if (m.famille !== 'bois') return '';
    var k = m.id === 'bouleau' ? .42 : m.id === 'chene' ? .7 : .85;
    var e = pas || 1;
    var p = '<pattern id="' + id + '" width="96" height="180" patternUnits="userSpaceOnUse" patternTransform="scale(' + e + ')">'
      + '<rect width="96" height="180" fill="' + m.teinte + '"/>'
      + '<rect x="24" width="23" height="180" fill="' + m.clair + '" opacity="' + f(.75 * k) + '"/>'
      + '<rect x="62" width="17" height="180" fill="' + m.fonce + '" opacity="' + f(.3 * k) + '"/>';
    VEINES.forEach(function (l) {
      p += '<path d="M' + l[0] + ' 0C' + (l[0] + l[1]) + ' 60 ' + (l[0] - l[1]) + ' 120 ' + l[0] + ' 180" fill="none" stroke="'
        + m.veine + '" stroke-opacity="' + f(l[2] * k) + '" stroke-width="' + l[3] + '"/>';
    });
    return p + '</pattern>';
  }
  function remplissage(id, m) { return m.famille === 'bois' ? 'url(#' + id + ')' : m.teinte; }

  /* ---------- Silhouette, 175 cm, dans une boîte de 56 × 175 ---------- */
  var CORPS = 'M25.4 21.8C25.4 25 22.5 26.4 17 27.5C12 28.5 9.5 32 9 38L6.5 70C6 78 5.5 86 5 93C4.8 97 6.5 100 8.5 99.5'
    + 'C10.5 99 11 95 11.2 91L13.5 68L15.6 47C17 60 17.5 72 16.5 84C15.5 96 15.8 104 16.5 112L19 150L20 166'
    + 'C19 169 14.5 171 14 173.5L14 175L26.5 175L26.5 168L27.2 140L28 99L28.8 140L29.5 168L29.5 175L42 175L42 173.5'
    + 'C41.5 171 37 169 36 166L37 150L39.5 112C40.2 104 40.5 96 39.5 84C38.5 72 39 60 40.4 47L42.5 68L44.8 91'
    + 'C45 95 45.5 99 47.5 99.5C49.5 100 51.2 97 51 93C50.5 86 50 78 49.5 70L47 38C46.5 32 44 28.5 39 27.5'
    + 'C33.5 26.4 30.6 25 30.6 21.8Z';

  /* ---------- Tracé ---------- */
  T.dessiner = function (svg, c, o) {
    o = o || {};
    var W = o.w || 800, H = o.h || 600;
    var cotes = o.cotes || 'aucune';               /* 'completes' | 'simples' | 'aucune' */
    var complet = cotes === 'completes', cote = cotes !== 'aucune';
    var g = T.geometrie(c), m = T.matiere(c.m);
    var id = svg.getAttribute('data-uid');
    if (!id) { id = 'pl' + (++compteur); svg.setAttribute('data-uid', id); }

    var padL = complet ? 44 : 10, padR = cote ? 42 : 10;
    var padT = complet ? 42 : (cote ? 16 : 8), padB = (cote ? (o.etiquettes ? 62 : 42) : 10) + (o.bas || 0);
    var silCm = o.silhouette ? 70 : 0;
    var profPx = o.profil ? 44 : 0;
    var profCm = o.profil ? c.p + (g.porte ? 2 : 0) : 0;
    var sceneCm = c.l + silCm + profCm;
    var hautCm = Math.max(c.h, o.silhouette ? 182 : 0);
    var bord = o.bord || 0;
    var s = o.echelle || Math.min((W - 2 * bord - padL - padR - profPx) / sceneCm, (H - padT - padB) / hautCm, o.echelleMax || 99);
    var pris = padL + padR + profPx + sceneCm * s;
    var x0 = (W - pris) / 2;
    var xM = x0 + silCm * s + padL;                 /* bord gauche du meuble */
    var libre = (H - padT - padB) - hautCm * s;
    var yS = H - padB - Math.max(0, libre) * (o.ancrage === undefined ? .42 : o.ancrage);   /* sol */
    var X = function (cm) { return f(xM + cm * s); };
    var Y = function (cm) { return f(yS - cm * s); };
    var Lpx = c.l * s, i, j, k = 0, h = [];
    var fin = s < 1.1;
    var sombre = m.id === 'noyer' || m.id === 'encre';
    var ent = o.entree ? function () { return ' style="--i:' + (k++) + '"'; } : function () { return ''; };

    h.push('<defs>' + motif(id + 'v', m, Math.max(.55, Math.min(1.2, s / 2))) + '</defs>');

    /* Mise en situation (rendu) : mur, plinthe murale, parquet et ombres, sous le même meuble */
    if (o.rendu) {
      var lames = '';
      for (i = yS + 7; i < H; i += 7 + (i - yS) * .12) lames += 'M0 ' + f(i) + 'H' + W;
      h.push('<g class="pl-scene"><rect class="pl-mur" width="' + W + '" height="' + f(yS) + '"/>'
        + '<rect class="pl-parquet" y="' + f(yS) + '" width="' + W + '" height="' + f(H - yS) + '"/><path class="pl-lames" d="' + lames + '"/>'
        + '<rect class="pl-plinthe-mur" y="' + f(yS - 9 * s) + '" width="' + W + '" height="' + f(9 * s) + '"/>'
        + '<rect class="pl-ombre" x="' + X(5) + '" y="' + f(Y(c.h) + 3 * s) + '" width="' + f(Lpx + 2 * s) + '" height="' + f(c.h * s - 3 * s) + '"/>'
        + '<ellipse class="pl-ombre pl-ombre--sol" cx="' + X(c.l / 2) + '" cy="' + f(yS + 2) + '" rx="' + f(Lpx / 2 + 14 * s) + '" ry="' + f(Math.max(3, 5 * s)) + '"/></g>');
    }

    /* Sol (en rendu, le parquet le remplace) */
    var sg = f(Math.max(0, x0 - 4)), sd = f(Math.min(W, x0 + pris + 4));
    if (!o.rendu) {
      h.push('<g class="pl-sol"><path d="M' + sg + ' ' + f(yS) + 'H' + sd + '"/>');
      if (o.sol !== false) {
        var ha = '';
        for (i = sg + 6; i < sd - 2; i += 9) ha += 'M' + f(i) + ' ' + f(yS + 1) + 'l-5 5';
        h.push('<path class="pl-hach" d="' + ha + '"/>');
      }
      h.push('</g>');
    }

    /* Silhouette */
    if (o.silhouette) {
      h.push('<g class="pl-sil" transform="translate(' + f(x0 + 4 * s) + ' ' + f(yS - 175 * s) + ') scale(' + f(s) + ')">'
        + '<ellipse cx="28" cy="10.6" rx="7.3" ry="10" vector-effect="non-scaling-stroke"/>'
        + '<path d="' + CORPS + '" vector-effect="non-scaling-stroke"/></g>');
      if (cote) h.push('<text class="pl-txt pl-txt--sil" x="' + f(x0 + 32 * s) + '" y="' + f(yS - 175 * s - 8) + '" text-anchor="middle">1,75 m</text>');
    }

    h.push('<g class="pl-meuble' + (fin ? ' pl-meuble--fin' : '') + (sombre ? ' pl-sombre' : '') + '">');

    /* Fond */
    if (c.fo) {
      h.push('<rect class="pl-fond pl-p"' + ent() + ' x="' + X(0) + '" y="' + Y(c.h) + '" width="' + f(Lpx) + '" height="' + f(g.corps * s)
        + '" fill="' + remplissage(id + 'v', m) + '"/>');
      if (m.famille === 'bois' || sombre) h.push('<rect class="pl-voile" x="' + X(0) + '" y="' + Y(c.h) + '" width="' + f(Lpx) + '" height="' + f(g.corps * s) + '"/>');
    }

    /* Plinthe, en retrait */
    if (c.pl) {
      h.push('<rect class="pl-piece pl-p"' + ent() + ' x="' + X(4) + '" y="' + Y(g.hp) + '" width="' + f((c.l - 8) * s) + '" height="' + f(g.hp * s)
        + '" fill="' + m.fonce + '"/>');
    }

    /* Livres */
    var pas = g.clair + g.ep;
    if (o.livres && g.clair >= 16 && g.clair * s >= 13 && g.w * s >= 20) {
      var bl = '';
      for (i = 0; i < c.t; i++) {
        for (j = 0; j <= c.n; j++) {
          if (g.porte && j < g.porte.k) continue;
          var r = alea(i * 131 + j * 977 + 11), tirage = r();
          if (tirage < .2) continue;
          var bx = i * (g.w + g.ep) + g.ep, by = g.hp + g.ep + j * pas;   /* coin bas gauche de la case, en cm */
          var droite = r() > .68, cur, lw, lh, cls;
          if (tirage < .8) {
            var plein = (.38 + r() * .54) * g.w, hmax = Math.min(g.clair - 2.5, 31);
            cur = .7;
            while (cur < plein) {
              lw = 2.2 + r() * 3.2; lh = hmax * (.62 + r() * .38);
              if (cur + lw > g.w - .7) break;
              var t3 = r();
              cls = t3 < .13 ? ' pl-livre--a' : t3 < .3 ? ' pl-livre--b' : '';
              bl += '<rect class="pl-livre' + cls + '" x="' + X(droite ? bx + g.w - cur - lw : bx + cur) + '" y="' + Y(by + lh)
                + '" width="' + f(lw * s) + '" height="' + f(lh * s) + '"/>';
              cur += lw;
            }
          } else {
            var nbp = 2 + Math.floor(r() * 3), haut = 0;
            for (var q = 0; q < nbp; q++) {
              lw = Math.min(g.w - 3, 17 + r() * 8); lh = 2.4 + r() * 2.2;
              if (haut + lh > g.clair - 2) break;
              cls = r() < .25 ? ' pl-livre--b' : '';
              var dec = r() * 2.5;
              bl += '<rect class="pl-livre' + cls + '" x="' + X(droite ? bx + g.w - 1.5 - lw - dec : bx + 1.5 + dec) + '" y="' + Y(by + haut + lh)
                + '" width="' + f(lw * s) + '" height="' + f(lh * s) + '"/>';
              haut += lh;
            }
          }
        }
      }
      h.push('<g class="pl-livres pl-p"' + ent() + '>' + bl + '</g>');
    }

    /* Traverses et tablettes */
    var plis = m.id === 'bouleau' && g.ep * s >= 3.4, lp = '';
    for (i = 0; i < c.t; i++) {
      var tx = i * (g.w + g.ep) + g.ep;
      for (j = 0; j <= c.n + 1; j++) {
        var ty = g.hp + j * pas;
        h.push('<rect class="pl-piece pl-p"' + ent() + ' x="' + X(tx) + '" y="' + Y(ty + g.ep) + '" width="' + f(g.w * s) + '" height="' + f(g.ep * s)
          + '" fill="' + m.chant + '"/>');
        if (plis) lp += 'M' + X(tx) + ' ' + Y(ty + g.ep / 2) + 'h' + f(g.w * s);
      }
    }
    /* Montants */
    for (i = 0; i <= c.t; i++) {
      var mx = i * (g.w + g.ep);
      h.push('<rect class="pl-piece pl-montant pl-p"' + ent() + ' x="' + X(mx) + '" y="' + Y(c.h) + '" width="' + f(g.ep * s) + '" height="' + f(g.corps * s)
        + '" fill="' + m.chant + '"/>');
      if (plis) lp += 'M' + X(mx + g.ep / 2) + ' ' + Y(c.h) + 'v' + f(g.corps * s);
    }
    if (plis) h.push('<path class="pl-plis" d="' + lp + '" stroke="' + m.veine + '"/>');

    /* Portes basses */
    if (g.porte) {
      var jeu = .25, pd = '';
      for (i = 0; i < c.t; i++) {
        for (j = 0; j < g.porte.vantaux; j++) {
          var px = i * (g.w + g.ep) + g.ep / 2 + j * g.porte.l + jeu;
          var pw = g.porte.l - 2 * jeu, ph = g.porte.h - 2 * jeu, py = g.hp + jeu;
          var charniereGauche = g.porte.vantaux === 2 ? j === 0 : true;
          var xa = charniereGauche ? px : px + pw, xb = charniereGauche ? px + pw : px;
          h.push('<rect class="pl-piece pl-porte pl-p"' + ent() + ' x="' + X(px) + '" y="' + Y(py + ph) + '" width="' + f(pw * s) + '" height="' + f(ph * s)
            + '" fill="' + remplissage(id + 'v', m) + '"/>');
          pd += 'M' + X(xb) + ' ' + Y(py + ph) + 'L' + X(xa) + ' ' + Y(py + ph / 2) + 'L' + X(xb) + ' ' + Y(py);
          if (pw * s > 16) {
            h.push('<circle class="pl-prise" cx="' + X(charniereGauche ? px + pw - 4.2 : px + 4.2) + '" cy="' + Y(py + ph - 4.6) + '" r="' + f(Math.max(1.4, 1.5 * s)) + '"/>');
          }
        }
      }
      h.push('<path class="pl-ouvrant" d="' + pd + '"/>');
    }
    h.push('</g>');

    /* Profil */
    var xP = 0;
    if (o.profil) {
      xP = xM + Lpx + padR + 22 + (g.porte ? 2 * s : 0);     /* face avant du caisson, à gauche */
      var Pp = c.p * s, xMur = f(xP + Pp);
      var hm = '';
      for (i = yS - 6; i > Y(Math.max(c.h, 60)) - 14; i -= 9) hm += 'M' + xMur + ' ' + f(i) + 'l6 -6';
      h.push('<g class="pl-sol"><path d="M' + xMur + ' ' + f(yS) + 'V' + f(Y(Math.max(c.h, 60)) - 18) + '"/><path class="pl-hach" d="' + hm + '"/></g>');
      h.push('<g class="pl-meuble' + (fin ? ' pl-meuble--fin' : '') + (sombre ? ' pl-sombre' : '') + '">');
      if (c.pl) h.push('<rect class="pl-piece" x="' + f(xP + 4 * s) + '" y="' + Y(g.hp) + '" width="' + f(Pp - 4 * s) + '" height="' + f(g.hp * s) + '" fill="' + m.fonce + '"/>');
      h.push('<rect class="pl-piece pl-p"' + ent() + ' x="' + f(xP) + '" y="' + Y(c.h) + '" width="' + f(Pp) + '" height="' + f(g.corps * s) + '" fill="' + remplissage(id + 'v', m) + '"/>');
      var cache = '';
      for (j = 0; j <= c.n + 1; j++) {
        var yy = g.hp + j * pas;
        cache += 'M' + f(xP) + ' ' + Y(yy) + 'h' + f(Pp) + 'M' + f(xP) + ' ' + Y(yy + g.ep) + 'h' + f(Pp);
      }
      if (c.fo) cache += 'M' + f(xP + Pp - 1.6 * s) + ' ' + Y(c.h) + 'v' + f(g.corps * s);
      h.push('<path class="pl-cache" d="' + cache + '"/>');
      if (g.porte) h.push('<rect class="pl-piece" x="' + f(xP - 2 * s) + '" y="' + Y(g.hp + g.porte.h - .25) + '" width="' + f(1.9 * s) + '" height="' + f((g.porte.h - .5) * s) + '" fill="' + m.chant + '"/>');
      h.push('</g>');
    }

    /* Cotes */
    if (cote) {
      var d = '', tk = '', tt = '';
      var tic = function (x, y) { tk += 'M' + f(x - 3.5) + ' ' + f(y + 3.5) + 'l7 -7'; };
      var txt = function (x, y, v, cl, anc) {
        tt += '<text class="pl-txt' + (cl ? ' ' + cl : '') + '" x="' + f(x) + '" y="' + f(y) + '" text-anchor="' + (anc || 'middle') + '">' + v + '</text>';
      };
      /* largeur hors tout, sous le sol */
      var yb = yS + 24;
      d += 'M' + X(0) + ' ' + f(yS + 5) + 'V' + f(yb + 5) + 'M' + X(c.l) + ' ' + f(yS + 5) + 'V' + f(yb + 5)
        + 'M' + f(X(0) - 5) + ' ' + f(yb) + 'H' + f(X(c.l) + 5);
      tic(X(0), yb); tic(X(c.l), yb);
      txt(X(c.l / 2), yb + 3.8, T.nb(c.l, 0), 'pl-txt--maj');
      /* hauteur hors tout, à droite */
      var xr = xM + Lpx + 24;
      d += 'M' + f(xM + Lpx + 5) + ' ' + Y(0) + 'H' + f(xr + 5) + 'M' + f(xM + Lpx + 5) + ' ' + Y(c.h) + 'H' + f(xr + 5)
        + 'M' + f(xr) + ' ' + f(Y(0) + 5) + 'V' + f(Y(c.h) - 5);
      tic(xr, Y(0)); tic(xr, Y(c.h));
      txt(xr, Y(c.h / 2) + 3.8, T.nb(c.h, 0), 'pl-txt--maj');

      if (complet) {
        /* largeurs libres des travées, au-dessus */
        var yt = Y(c.h) - 20, large = g.w * s >= 36;
        d += 'M' + f(X(g.ep) - 5) + ' ' + f(yt) + 'H' + f(X(c.l - g.ep) + 5);
        for (i = 0; i < c.t; i++) {
          var a = i * (g.w + g.ep) + g.ep, b2 = a + g.w;
          d += 'M' + X(a) + ' ' + f(Y(c.h) - 5) + 'V' + f(yt - 5) + 'M' + X(b2) + ' ' + f(Y(c.h) - 5) + 'V' + f(yt - 5);
          tic(X(a), yt); tic(X(b2), yt);
          if (large) txt(X(a + g.w / 2), yt + 3.8, T.nb(g.w));
        }
        if (!large) txt(X(c.l / 2), yt - 10, c.t + ' × ' + T.nb(g.w));
        /* hauteurs libres des cases, à gauche */
        var xl = xM - 22, haute = g.clair * s >= 15;
        d += 'M' + f(xl) + ' ' + f(Y(g.hp + g.ep) + 5) + 'V' + f(Y(c.h - g.ep) - 5);
        for (j = 0; j <= c.n; j++) {
          var y1 = g.hp + g.ep + j * pas, y2 = y1 + g.clair;
          d += 'M' + f(xM - 5) + ' ' + Y(y1) + 'H' + f(xl - 5) + 'M' + f(xM - 5) + ' ' + Y(y2) + 'H' + f(xl - 5);
          tic(xl, Y(y1)); tic(xl, Y(y2));
          if (haute) txt(xl, Y(y1 + g.clair / 2) + 3.8, T.nb(g.clair));
        }
        if (!haute) txt(xl + 12, Y(c.h) - 34, (c.n + 1) + ' × ' + T.nb(g.clair), '', 'end');
      }
      if (o.profil) {
        d += 'M' + f(xP) + ' ' + f(yS + 5) + 'V' + f(yb + 5) + 'M' + f(xP + c.p * s) + ' ' + f(yS + 5) + 'V' + f(yb + 5)
          + 'M' + f(xP - 5) + ' ' + f(yb) + 'H' + f(xP + c.p * s + 5);
        tic(xP, yb); tic(xP + c.p * s, yb);
        txt(xP + c.p * s / 2, yb + 3.8, T.nb(c.p, 0), 'pl-txt--maj');
      }
      if (o.etiquettes) {
        txt(X(c.l / 2), yS + 54, 'FACE', 'pl-txt--vue');
        if (o.profil) txt(xP + c.p * s / 2, yS + 54, 'PROFIL', 'pl-txt--vue');
      }
      h.push('<g class="pl-cotes pl-p"' + ent() + '><path class="pl-lig" d="' + d + '"/><path class="pl-tic" d="' + tk + '"/>' + tt + '</g>');
    }

    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
    if (o.entree) svg.classList.add('pl-entree'); else svg.classList.remove('pl-entree');
    svg.innerHTML = h.join('');
    return { echelle: s };
  };

  T.silhouette = function () {
    return '<svg viewBox="-2 -2 60 180" aria-hidden="true"><g class="pl-sil"><ellipse cx="28" cy="10.6" rx="7.3" ry="10" vector-effect="non-scaling-stroke"/>'
      + '<path d="' + CORPS + '" vector-effect="non-scaling-stroke"/></g></svg>';
  };

  /* Description en clair, pour les lecteurs d'écran. */
  T.decrire = function (c) {
    var m = T.matiere(c.m);
    return 'Vue de face cotée : ' + c.l + ' cm de large, ' + c.h + ' cm de haut, ' + c.p + ' cm de profondeur, '
      + T.pluriel(c.t, 'travée', 'travées') + ', ' + T.pluriel(c.n, 'tablette', 'tablettes') + ' par travée, '
      + m.detail.toLowerCase() + ', ' + T.options(c).join(', ') + '.';
  };

  /* ---------- Échantillon de matière : une plaquette vue de face, chant dessous ---------- */
  T.echantillon = function (m) {
    var id = 'ech' + (++compteur), ne = ' vector-effect="non-scaling-stroke"';
    var s = '<span class="ech"><svg class="ech__face" aria-hidden="true" focusable="false"><defs>' + motif(id, m, 1.15) + '</defs>'
      + '<rect width="100%" height="100%" fill="' + remplissage(id, m) + '"/></svg>'
      + '<svg class="ech__chant" viewBox="0 0 240 22" preserveAspectRatio="none" aria-hidden="true" focusable="false">'
      + '<rect width="240" height="22" fill="' + m.chant + '"/>';
    if (m.id === 'bouleau') {
      for (var i = 0; i < 6; i++) s += '<path d="M0 ' + (2.6 + i * 3.4) + 'H240" stroke="' + m.veine + '" stroke-opacity="' + (i % 2 ? .75 : .4) + '" stroke-width="1.2"' + ne + '/>';
    } else if (m.famille === 'bois') {
      [38, 97, 141, 203].forEach(function (x) { s += '<path d="M' + x + ' 0v22" stroke="' + m.veine + '" stroke-opacity=".55"' + ne + '/>'; });
    } else {
      s += '<rect width="240" height="22" fill="' + m.fonce + '" opacity=".35"/>';
    }
    return s + '</svg></span>';
  };
})();
