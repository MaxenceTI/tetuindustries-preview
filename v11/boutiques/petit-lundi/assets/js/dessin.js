/* Petit Lundi : le dessin.
   Un seul moteur trace tous les vêtements à plat, dans une boîte de 240 × 260.
   Les teintes ne sont jamais écrites ici : chaque tracé lit les variables CSS
   --c, --o, --d, --p, --b, --e posées sur un parent. Changer de couleur ne redessine rien.
   Sert aux cartes, à la fiche, au composeur de lot, à l'accueil et au panier. */
(function () {
  'use strict';
  var PL = window.PL;
  var compteur = 0;

  function f(v) { return Math.round(v * 10) / 10; }
  function p(d, c) { return '<path class="' + c + '" d="' + d + '"/>'; }
  function rond(x, y, r, c) { return '<circle class="' + c + '" cx="' + x + '" cy="' + y + '" r="' + r + '"/>'; }
  /* Miroir d'un tracé autour de l'axe vertical (x = 120). */
  function miroir(s) { return '<g transform="matrix(-1 0 0 1 240 0)">' + s + '</g>'; }
  function deux(s) { return s + miroir(s); }
  /* Côtes : n traits partant de points répartis entre A et B, de vecteur (ux, uy). */
  function cotes(ax, ay, bx, by, ux, uy, n) {
    var d = '';
    for (var i = 1; i <= n; i++) {
      var t = i / (n + 1), x = ax + (bx - ax) * t, y = ay + (by - ay) * t;
      d += 'M' + f(x) + ' ' + f(y) + 'l' + f(ux) + ' ' + f(uy);
    }
    return p(d, 'v-d');
  }
  /* Point d'une courbe quadratique. */
  function q(a, c, b, t) {
    var u = 1 - t;
    return [u * u * a[0] + 2 * u * t * c[0] + t * t * b[0], u * u * a[1] + 2 * u * t * c[1] + t * t * b[1]];
  }
  /* Bouton à deux trous. */
  function bouton(x, y, r) {
    r = r || 3.4;
    return rond(x, y, r, 'v-b') + '<path class="v-t" d="M' + f(x - 1.1) + ' ' + y + 'h.01M' + f(x + 1.1) + ' ' + y + 'h.01"/>';
  }
  function pression(x, y) { return rond(x, y, 2.9, 'v-b') + rond(x, y, .9, 'v-n'); }
  function etiquette(x, y, w, h) { return '<rect class="v-e" x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="1"/>'; }

  /* ---------- Encolure ronde côtelée (tee, sweat, pyjama, gilet) ---------- */
  function encolure(l, prof, cls) {
    /* l : demi-largeur de l'épaule au cou ; prof : creux du col. */
    var a = [120 - l, 36], b = [120 + l, 36], c = [120, 36 + prof * 2];
    var a2 = [120 - l + 5.5, 35.3], b2 = [120 + l - 5.5, 35.3], c2 = [120, 36 + prof * 2 - 11];
    var s = p('M' + a[0] + ' 36Q120 ' + c[1] + ' ' + b[0] + ' 36L' + b2[0] + ' 35.3Q120 ' + c2[1] + ' ' + a2[0] + ' 35.3Z', cls || 'v-s');
    s += p('M' + a2[0] + ' 35.3Q120 30 ' + b2[0] + ' 35.3Q120 ' + c2[1] + ' ' + a2[0] + ' 35.3Z', 'v-o');
    var d = '';
    for (var t = .14; t < .9; t += .12) {
      var m = q(a2, c2, b2, t), n = q(a, c, b, t);
      d += 'M' + f(m[0]) + ' ' + f(m[1] + 1) + 'L' + f(n[0]) + ' ' + f(n[1] - 1.2);
    }
    return s + p(d, cls === 'v-c' ? 'v-dc' : 'v-d');
  }

  /* ================= HAUTS ================= */
  var TEE_COURT = 'M98 36L66 46.5Q58 49 53 54L21 87L44 112.5L66 95V201Q66 208 73 208H167Q174 208 174 201V95L196 112.5L219 87L187 54Q182 49 174 46.5L142 36Q120 27 98 36Z';
  var TEE_LONG = 'M98 36L66 46.5Q58 49 54 57L18 172L40 179L66 100V201Q66 208 73 208H167Q174 208 174 201V100L200 179L222 172L186 57Q182 49 174 46.5L142 36Q120 27 98 36Z';

  function tee(o) {
    var id = 'pl' + (++compteur), s = '';
    var corps = o.longues ? TEE_LONG : TEE_COURT;
    s += etiquette(60.5, 184, 7, 10);
    s += p(corps, 'v-f');
    if (o.motif) s += '<path d="' + corps + '" fill="url(#' + o.motif + ')"/>';
    if (o.rayures) {
      var aiss = o.longues ? 100 : 95;
      s += '<defs><clipPath id="' + id + 'a"><path d="M98 36L64 47.5Q72 72 66 ' + aiss + 'V208H174V' + aiss + 'Q168 72 176 47.5L142 36Z"/></clipPath>'
        + '<clipPath id="' + id + 'b"><path d="M64 47.5Q58 49 54 57L18 172L40 179L66 100Q72 72 64 47.5Z"/></clipPath></defs>';
      var l = '';
      for (var y = 76; y < 204; y += 13) l += 'M60 ' + y + 'H180';
      s += '<g clip-path="url(#' + id + 'a)">' + p(l, 'v-r') + '</g>';
      /* Les raies des manches suivent l'axe de la manche. */
      var m = '';
      for (var k = 0; k < 9; k++) {
        var cx = 57.6 - k * 3.95, cy = 80 + k * 12.4;
        m += 'M' + f(cx - 22) + ' ' + f(cy - 6.9) + 'L' + f(cx + 22) + ' ' + f(cy + 6.9);
      }
      var manche = '<g clip-path="url(#' + id + 'b)">' + p(m, 'v-r') + '</g>';
      s += deux(manche);
      s += p(corps, 'v-x');
    }
    /* Coutures d'emmanchure, ourlets. */
    s += deux(p('M64 47.5Q72 72 66 ' + (o.longues ? 100 : 95), 'v-d'));
    if (o.longues) {
      if (o.bords) s += deux(p('M18 172L40 179L42.1 172.3L20.1 165.3Z', 'v-c') + cotes(20.1, 165.3, 42.1, 172.3, -1.6, 5.2, 3).replace('v-d', 'v-dc'));
      else s += deux(p('M20.1 165.3L42.1 172.3', 'v-p'));
    } else {
      s += deux(p('M25.8 82.6L48.6 107.9', 'v-p'));
    }
    s += p('M70 200H170', 'v-p');
    s += encolure(22, 13, o.bords ? 'v-c' : 'v-s');
    if (o.poche) s += p('M137 90H161V110Q161 116 155 116H143Q137 116 137 110Z', 'v-s') + p('M140.5 95H157.5', 'v-p');
    if (o.patte) s += p('M120 49.5V84', 'v-l') + pression(120, 59) + pression(120, 73);
    return s;
  }

  var SWEAT = 'M97 36L66 47Q57 50 53.5 59L19 166L42 173.5L68 102V194H172V102L198 173.5L221 166L186.5 59Q183 50 174 47L143 36Q120 26 97 36Z';
  function sweat() {
    var s = etiquette(62.5, 176, 7, 10);
    s += deux(p('M19 166L42 173.5L37 185.6L15.8 178.7Z', 'v-s') + cotes(19, 166, 42, 173.5, -3, 9.6, 4));
    s += p('M68 194H172L170.5 208Q170.5 211 167.5 211H72.5Q69.5 211 69.5 208Z', 'v-s');
    s += cotes(68, 197.5, 172, 197.5, 0, 10, 12);
    s += p(SWEAT, 'v-f');
    s += deux(p('M64.5 47.6Q75 78 68 102', 'v-d'));
    s += encolure(23, 15);
    s += p('M111.5 57.5L120 70L128.5 57.5', 'v-p');
    return s;
  }

  /* ================= BAS ================= */
  function ceinture(y) {
    var s = p('M74 ' + y + 'H166Q168 ' + y + ' 168 ' + (y + 2) + 'V' + (y + 14) + 'H72V' + (y + 2) + 'Q72 ' + y + ' 74 ' + y + 'Z', 'v-s');
    s += cotes(72, y + 3.5, 168, y + 3.5, 0, 7.5, 13);
    /* Cordon noué. */
    s += p('M120 ' + (y + 9) + 'C112 ' + (y + 2) + ' 104 ' + (y + 12) + ' 111 ' + (y + 15) + 'C115 ' + (y + 16.5) + ' 118 ' + (y + 13) + ' 120 ' + (y + 9)
      + 'C128 ' + (y + 2) + ' 136 ' + (y + 12) + ' 129 ' + (y + 15) + 'C125 ' + (y + 16.5) + ' 122 ' + (y + 13) + ' 120 ' + (y + 9)
      + 'M119 ' + (y + 10) + 'L113 ' + (y + 27) + 'M121 ' + (y + 10) + 'L126 ' + (y + 29), 'v-k');
    return s;
  }
  function pantalon(o) {
    var s = '', y0 = 30;
    if (o.court) {
      s += etiquette(166.5, 56, 7.5, 10);
      s += p('M72 44H168L173 124Q173 128 169 128H127.5Q124 128 123.6 124L121.2 101Q120 95 118.8 101L116.4 124Q116 128 112.5 128H71Q67 128 67 124Z', 'v-f');
      s += p('M120 44V95', 'v-d');
      s += deux(p('M86 44Q84 62 70.4 69', 'v-l') + p('M67.4 119.5H116.6', 'v-p'));
      s += ceinture(y0);
      return '<g transform="translate(120 130) scale(1.5) translate(-120 -79)" class="v-gros">' + s + '</g>';
    }
    if (o.jogging) {
      s += etiquette(166.5, 58, 7.5, 10);
      var ct = cotes(67, 207.5, 107.5, 207.5, 0, 12.5, 5);
      if (o.bords) ct = ct.replace('v-d', 'v-dc');
      s += deux(p('M67 204H107.5L105.5 221Q105.2 224 102 224H72Q69 224 68.7 221Z', o.bords ? 'v-c' : 'v-s') + ct);
      s += p('M72 44H168L175 204H131.5L121.4 110Q120 104 118.6 110L108.5 204H65Z', 'v-f');
      if (o.motif) s += '<path d="M72 44H168L175 204H131.5L121.4 110Q120 104 118.6 110L108.5 204H65Z" fill="url(#' + o.motif + ')"/>';
      s += p('M120 44V104', 'v-d');
      s += deux(p('M86 44Q84 64 70.6 72', 'v-l'));
      s += ceinture(y0);
      return s;
    }
    s += etiquette(166.5, 58, 7.5, 10);
    s += p('M72 44H168L177 222Q177 226 173 226H131Q127.5 226 127.2 222L121.4 110Q120 104 118.6 110L112.8 222Q112.5 226 109 226H67Q63 226 63 222Z', 'v-f');
    s += p('M120 44V104', 'v-d');
    s += deux(p('M86 44Q84 64 70.6 72', 'v-l'));
    if (o.genoux) s += deux('<rect class="v-g" x="75" y="134" width="33" height="44" rx="11"/><rect class="v-p" x="78.5" y="137.5" width="26" height="37" rx="8"/>');
    s += deux(p('M63.5 211H113.4L112.8 222Q112.5 226 109 226H67Q63 226 63 222Z', 'v-o'));
    s += ceinture(y0);
    return s;
  }

  function salopette() {
    var s = '';
    /* Dos, visible entre les bretelles. */
    s += p('M81 20Q120 50 159 20L161 62H79Z', 'v-o');
    s += etiquette(171.5, 160, 7.5, 10);
    s += p('M88 54H152Q155 54 155.4 57L160 100Q161 108 170 108L176 150L178 226Q178 230 174 230H131.5Q127.6 230 127.2 226L121.6 158Q120 151 118.4 158L112.8 226Q112.4 230 108.5 230H66Q62 230 62 226L64 150L70 108Q79 108 80 100L84.6 57Q85 54 88 54Z', 'v-f');
    s += p('M69.2 118H170.8', 'v-l') + p('M89.5 59.5H150.5', 'v-p') + p('M120 118V151', 'v-d');
    s += deux(p('M90 118Q88 139 64.6 145', 'v-l'));
    s += deux(p('M62.3 215H113.7L112.8 226Q112.4 230 108.5 230H66Q62 230 62 226Z', 'v-o'));
    /* Poche de bavette et son étiquette. */
    s += p('M104 74H136V93Q136 99 130 99H110Q104 99 104 93Z', 'v-s') + p('M107.5 79H132.5', 'v-p');
    s += '<rect class="v-e" x="124" y="70.5" width="9" height="5.5" rx="1"/>';
    /* Bretelles à deux crans. */
    s += deux(p('M78.6 21Q77.6 14 84.4 14H88.6Q94.6 14 95.6 20L102.4 66Q103.2 72.4 97 73.2L94 73.6Q88 74.2 87 68Z', 'v-s')
      + p('M83.5 24L90.6 62', 'v-p') + bouton(94.6, 65, 3.6) + rond(91.6, 50, 1.5, 'v-n'));
    s += bouton(77, 113, 3) + bouton(163, 113, 3);
    return s;
  }

  /* ================= PYJAMAS ================= */
  function motifPois(id) {
    return '<defs><pattern id="' + id + '" width="22" height="22" patternUnits="userSpaceOnUse">'
      + '<circle class="v-m" cx="5.5" cy="5.5" r="2.6"/><circle class="v-m" cx="16.5" cy="16.5" r="2.6"/></pattern></defs>';
  }
  function pyjama() {
    var id = 'pl' + (++compteur) + 'm';
    var bas = pantalon({ jogging: true, bords: true, motif: id });
    var haut = tee({ longues: true, bords: true, motif: id, patte: true });
    return motifPois(id)
      + '<g class="v-petit"><g transform="translate(43.2 108) scale(.64)">' + bas + '</g>'
      + '<g transform="translate(43.2 -3) scale(.64)">' + haut + '</g></g>';
  }
  var DORS = 'M97 36L68 46Q59 49 55.5 57L25 138L47 146.5L70 98V152L61 214Q58.5 236 74 238H96Q109 238 110.4 225L118.4 176Q120 169 121.6 176L129.6 225Q131 238 144 238H166Q181.5 236 179 214L170 152V98L193 146.5L215 138L184.5 57Q181 49 172 46L143 36Q120 26 97 36Z';
  function dorsbien() {
    var id = 'pl' + (++compteur) + 'r';
    var s = '<defs><pattern id="' + id + '" width="10" height="9" patternUnits="userSpaceOnUse"><path class="v-rf" d="M0 4.5H10"/></pattern></defs>';
    s += etiquette(63.5, 136, 7, 10);
    s += deux(p('M25 138L47 146.5L43.4 157.4L21.4 149.6Z', 'v-c') + cotes(25, 138, 47, 146.5, -2.6, 8, 3).replace('v-d', 'v-dc'));
    s += p(DORS, 'v-f') + '<path d="' + DORS + '" fill="url(#' + id + ')"/>' + p(DORS, 'v-x');
    s += deux(p('M66 47Q76 74 70 98', 'v-d') + p('M60.4 216Q85 224 111.6 217', 'v-d'));
    /* Patte de pressions : du col à l'entrejambe, puis le long d'une jambe. */
    s += p('M113.5 50V168L104.6 222', 'v-l') + p('M126.5 50V166', 'v-d');
    var ys = [62, 82, 102, 122, 142, 160];
    for (var i = 0; i < ys.length; i++) s += pression(120, ys[i]);
    s += pression(113.8, 184) + pression(110.6, 204);
    s += encolure(23, 14, 'v-c');
    return s;
  }

  /* ================= EXTÉRIEUR ================= */
  var VESTE = 'M96 38L66 48Q57 51 53.5 60L20 170L43 177.5L68 104V208Q68 212 72 212H168Q172 212 172 208V104L197 177.5L220 170L186.5 60Q183 51 174 48L144 38Q120 30 96 38Z';
  function veste() {
    var s = etiquette(168, 186, 7.5, 10);
    s += p(VESTE, 'v-f');
    s += deux(p('M64.5 48.6Q75 80 68 104', 'v-d') + p('M23.2 160.4L46.1 167.9', 'v-l'));
    s += bouton(33.4, 170.4, 2.5) + bouton(206.6, 170.4, 2.5);
    s += p('M71 204.5H169', 'v-p');
    /* Devant : bord du pan, piqûre, cinq boutons. */
    s += p('M112.5 62V212', 'v-l') + p('M127 64V208', 'v-p');
    /* Poches plaquées. */
    s += p('M135 86H160V106Q160 111 155 111H140Q135 111 135 106Z', 'v-s') + p('M138 91.5H157', 'v-p');
    s += deux(p('M77 152H107V182Q107 187 102 187H82Q77 187 77 182Z', 'v-s') + p('M80.5 158H103.5', 'v-p'));
    /* Col. */
    s += p('M102 37.5Q120 31.5 138 37.5L120 60Z', 'v-o');
    s += deux(p('M96.4 37.6Q107 45 120 60L106.5 76L87.6 44.4Q91 39.5 96.4 37.6Z', 'v-s') + p('M105.6 69.6L92.6 47.6', 'v-p'));
    var ys = [72, 102, 132, 162, 192];
    for (var i = 0; i < ys.length; i++) s += bouton(120, ys[i], 3.6);
    return s;
  }

  var GILET = 'M97 36L75 43.6Q66 46.6 66.4 56Q75 82 66 108V208Q66 212 70 212H170Q174 212 174 208V108Q165 82 173.6 56Q174 46.6 165 43.6L143 36Q120 28 97 36Z';
  function gilet() {
    var id = 'pl' + (++compteur) + 'g';
    var s = etiquette(60.5, 186, 7, 10);
    s += p(GILET, 'v-f');
    s += '<defs><clipPath id="' + id + '"><path d="' + GILET + '"/></clipPath></defs>';
    var l = '';
    /* Losanges : chaque diagonale est bornée à la largeur du gilet (60 à 180). */
    for (var k = -6; k < 8; k++) {
      var x0 = 16 + k * 26, a = Math.max(x0, 60), b = Math.min(x0 + 190, 180);
      if (b <= a) continue;
      l += 'M' + a + ' ' + (26 + a - x0) + 'L' + b + ' ' + (26 + b - x0) + 'M' + a + ' ' + (216 - (a - x0)) + 'L' + b + ' ' + (216 - (b - x0));
    }
    s += '<g clip-path="url(#' + id + ')">' + p(l, 'v-d') + '</g>';
    /* Ganse des emmanchures. */
    s += deux(p('M79.8 42Q72 46.8 72.4 56Q81 82 71.6 108', 'v-l'));
    s += p('M70 204.5H170', 'v-p');
    /* Patte à pressions. */
    s += p('M112.5 44V212H127.5V44Z', 'v-s');
    var ys = [68, 100, 132, 164, 196];
    for (var i = 0; i < ys.length; i++) s += pression(120, ys[i]);
    /* Poches passepoilées. */
    s += deux(p('M78 150L100 157V164L78 157Z', 'v-o'));
    s += p(GILET, 'v-x');
    s += encolure(23, 13);
    return s;
  }

  function bonnet() {
    var s = '', i;
    /* Pompon festonné. */
    var n = 13, R = 19, cx = 120, cy = 50, d = '';
    for (i = 0; i <= n; i++) {
      var a = (i / n) * Math.PI * 2 - Math.PI / 2, x = cx + R * Math.cos(a), y = cy + R * Math.sin(a);
      d += (i ? 'A5.4 5.4 0 0 1 ' : 'M') + f(x) + ' ' + f(y);
    }
    s += p(d + 'Z', 'v-c');
    s += p('M113 44q3 3 2 7M124 41q-1 4 2 7M118 55q4 1 6 -2M109 54q2 3 5 3M129 52q-1 4 -4 5', 'v-dc');
    /* Calotte tricotée. */
    s += p('M62 180C60 104 84 68 120 68C156 68 180 104 178 180Z', 'v-f');
    var l = '', xs = [-46, -31, -15.5, 0, 15.5, 31, 46];
    for (i = 0; i < xs.length; i++) l += 'M' + f(120 + xs[i]) + ' 172Q' + f(120 + xs[i] * 1.12) + ' 112 ' + f(120 + xs[i] * .22) + ' 70';
    s += p(l, 'v-d');
    /* Revers côtelé et étiquette cousue. */
    s += '<rect class="v-s" x="54" y="168" width="132" height="44" rx="10"/>';
    s += cotes(54, 174, 186, 174, 0, 32, 13);
    s += '<rect class="v-e" x="131" y="181" width="24" height="16" rx="1.5"/>' + p('M134 184v10M152 184v10', 'v-pe');
    return '<g transform="translate(0 8)">' + s + '</g>';
  }

  var TRACES = { tee: tee, sweat: sweat, pantalon: pantalon, salopette: salopette, pyjama: pyjama, dorsbien: dorsbien, veste: veste, gilet: gilet, bonnet: bonnet };

  /* ---------- API ---------- */
  /* Renvoie le SVG complet d'un produit. Les couleurs viennent du parent (PL.styleCouleur). */
  PL.vetement = function (prod, opt) {
    opt = opt || {};
    var corps = TRACES[prod.dessin](prod.opts || {});
    var titre = opt.titre ? ' role="img" aria-label="' + opt.titre.replace(/"/g, '&quot;') + '"' : ' aria-hidden="true" focusable="false"';
    return '<svg class="vet' + (opt.cls ? ' ' + opt.cls : '') + '" viewBox="0 0 240 260"' + titre + '>' + corps + '</svg>';
  };

  /* ---------- Pictogrammes d'entretien ---------- */
  var PICTOS = {
    lavage30: '<path d="M4 9l2.4 12h19.2L28 9M4.6 12.5c3-2.4 5.4 2 8.6 0s5.2-2.4 7.6 0 4.6 1.6 6.6 0"/><text x="16" y="20.2">30</text>',
    lavage40: '<path d="M4 9l2.4 12h19.2L28 9M4.6 12.5c3-2.4 5.4 2 8.6 0s5.2-2.4 7.6 0 4.6 1.6 6.6 0"/><text x="16" y="20.2">40</text>',
    javel: '<path d="M16 6l11 19H5zM8 9l16 17M24 9L8 26"/>',
    sechoir: '<rect x="6" y="6" width="20" height="20" rx="1"/><circle cx="16" cy="16" r="7.4"/><circle class="plein" cx="16" cy="16" r="1.3"/>',
    plat: '<rect x="6" y="6" width="20" height="20" rx="1"/><path d="M11 16h10"/>',
    fer: '<path d="M4 23L8 14H22Q27 14 27 19V23ZM11 14V10H20Q23 10 23 14"/><circle class="plein" cx="16" cy="19" r="1.3"/>',
    fer2: '<path d="M4 23L8 14H22Q27 14 27 19V23ZM11 14V10H20Q23 10 23 14"/><circle class="plein" cx="13.2" cy="19" r="1.3"/><circle class="plein" cx="18.8" cy="19" r="1.3"/>',
    ferNon: '<path d="M4 23L8 14H22Q27 14 27 19V23ZM11 14V10H20Q23 10 23 14M6 7l20 20M26 7L6 27"/>'
  };
  PL.picto = function (id) { return '<svg class="picto" viewBox="0 0 32 32" aria-hidden="true" focusable="false">' + (PICTOS[id] || '') + '</svg>'; };

  /* ---------- Schéma de mesures : une silhouette, cinq repères ---------- */
  PL.schema = function () {
    var s = '<svg class="schema__svg" viewBox="0 0 320 430" role="img" aria-labelledby="schema-t schema-d">'
      + '<title id="schema-t">Où prendre les mesures</title>'
      + '<desc id="schema-d">Silhouette d’enfant debout, de face. Repère 1 : stature, du sommet de la tête au sol. Repère 2 : tour de poitrine. Repère 3 : tour de taille. Repère 4 : tour de bassin. Repère 5 : entrejambe, du haut de la cuisse au sol.</desc>';
    /* Sol. */
    s += '<path class="sch-sol" d="M34 398H296"/>';
    /* Corps : formes simples. */
    s += '<g class="sch-corps">'
      + '<path d="M128 104L103 112Q94 115 91 125L72 214Q69 226 78 228Q86 230 89.6 220L109 152"/>'
      + '<path d="M192 104L217 112Q226 115 229 125L248 214Q251 226 242 228Q234 230 230.4 220L211 152"/>'
      + '<path d="M128 104H192L217 112L211 152L214 248H106L109 152L103 112Z"/>'
      + '<path d="M106 240H214L210 380Q210 398 194 398H180Q170 398 170 388L161 274H159L150 388Q150 398 140 398H126Q110 398 110 380Z"/>'
      + '<path d="M146 88H174V106Q160 114 146 106Z"/>'
      + '<circle cx="160" cy="56" r="36"/>'
      + '</g>';
    /* Mèche : juste de quoi dire « enfant » sans visage. */
    s += '<path class="sch-trait" d="M130 44Q146 26 170 30Q186 33 192 46"/>';
    /* 1. Stature. */
    s += '<g class="sch-m" data-m="1"><path d="M40 20V398M32 20H48M32 398H48"/></g>';
    /* 2, 3, 4. Tours. */
    s += '<g class="sch-m" data-m="2"><ellipse cx="160" cy="130" rx="55" ry="8"/><path d="M215 130H268"/></g>';
    s += '<g class="sch-m" data-m="3"><ellipse cx="160" cy="182" rx="52" ry="7.5"/><path d="M212 182H268"/></g>';
    s += '<g class="sch-m" data-m="4"><ellipse cx="160" cy="232" rx="56" ry="8"/><path d="M216 232H268"/></g>';
    /* 5. Entrejambe. */
    s += '<g class="sch-m" data-m="5"><path d="M160 276V398M153 276H167"/><path d="M160 340H268"/></g>';
    var pts = [[40, 200], [282, 130], [282, 182], [282, 232], [282, 340]];
    for (var i = 0; i < 5; i++) {
      s += '<g class="sch-n" data-m="' + (i + 1) + '"><circle cx="' + pts[i][0] + '" cy="' + pts[i][1] + '" r="14"/><text x="' + pts[i][0] + '" y="' + (pts[i][1] + 5.4) + '">' + (i + 1) + '</text></g>';
    }
    return s + '</svg>';
  };
})();
