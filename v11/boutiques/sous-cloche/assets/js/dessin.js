/* Sous Cloche : les dessins. Douze fromages et la cloche de verre, tracés en SVG. */
(function () {
  'use strict';
  var SC = window.SC, T = '#13241C';
  function p(d, f, x) { return '<path d="' + d + '" fill="' + f + '"' + (x || ' class="f-t"') + '/>'; }
  function el(cx, cy, rx, ry, f, x) { return '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx + '" ry="' + ry + '" fill="' + f + '"' + (x || ' class="f-t"') + '/>'; }
  function ombre(cy, rx) { return el(122, cy, rx, 8, T, ' opacity=".13"'); }
  function trous(l, f) { var s = ''; l.forEach(function (t) { s += el(t[0], t[1], t[2], t[3] || t[2] * .8, f, ' stroke="' + T + '" stroke-width="1" stroke-opacity=".45"'); }); return s; }
  function traits(d, c, w) { return '<path d="' + d + '" fill="none" stroke="' + c + '" stroke-width="' + (w || 1.5) + '" stroke-linecap="round"/>'; }

  /* Part de meule : dessus en croûte, face coupée, talon. */
  function coin(o) {
    var h = o.h, t = o.t, dy = (50 - h) / 2;
    return '<g transform="translate(0,' + dy + ')">' + ombre(84 + h, 100)
      + p('M200 76Q217 71 218 62V' + (62 + h) + 'Q217 ' + (71 + h) + ' 200 ' + (76 + h) + 'Z', o.cote)
      + p('M30 80L140 38Q206 36 218 62Q217 71 200 76Z', o.croute) + (o.dessus || '')
      + p('M30 80L200 76V' + (76 + h) + 'L30 ' + (80 + h) + 'Z', o.cote)
      + p('M30 ' + (80 + t) + 'L' + (200 - t) + ' ' + (76 + t) + 'V' + (76 + h - t) + 'L30 ' + (80 + h - t) + 'Z', o.pate, ' stroke="' + T + '" stroke-width="1" stroke-opacity=".35"')
      + (o.face || '') + '</g>';
  }
  /* Petite meule entamée : on voit le cœur par l'entaille. */
  function meule(o) {
    var cx = 120, cy = o.cy, rx = o.rx, ry = o.ry, h = o.h, R = Math.PI / 180;
    var x1 = cx + rx * Math.cos(o.a1 * R), y1 = cy + ry * Math.sin(o.a1 * R), x2 = cx + rx * Math.cos(o.a2 * R), y2 = cy + ry * Math.sin(o.a2 * R);
    var A = 'A' + rx + ' ' + ry + ' 0 0 ';
    function n(v) { return Math.round(v * 10) / 10; }
    x1 = n(x1); y1 = n(y1); x2 = n(x2); y2 = n(y2);
    return ombre(cy + h + ry - 4, rx + 14)
      + p('M' + cx + ' ' + cy + 'L' + x1 + ' ' + y1 + 'V' + (y1 + h) + 'L' + cx + ' ' + (cy + h) + 'Z', o.pate2)
      + p('M' + cx + ' ' + cy + 'L' + x2 + ' ' + y2 + 'V' + (y2 + h) + 'L' + cx + ' ' + (cy + h) + 'Z', o.pate)
      + p('M' + (cx - rx) + ' ' + cy + 'V' + (cy + h) + A + '0 ' + x1 + ' ' + (y1 + h) + 'V' + y1 + A + '1 ' + (cx - rx) + ' ' + cy + 'Z', o.cote)
      + p('M' + (cx + rx) + ' ' + cy + 'V' + (cy + h) + A + '1 ' + x2 + ' ' + (y2 + h) + 'V' + y2 + A + '0 ' + (cx + rx) + ' ' + cy + 'Z', o.cote2 || o.cote)
      + p('M' + cx + ' ' + cy + 'L' + x2 + ' ' + y2 + 'A' + rx + ' ' + ry + ' 0 1 0 ' + x1 + ' ' + y1 + 'Z', o.croute) + (o.plus || '');
  }

  var D = {
    'grand-pre': function () {
      return coin({ h: 54, t: 5, croute: '#C99B58', cote: '#AD7C3F', pate: '#F3D382',
        dessus: traits('M70 68Q140 44 200 62M96 60Q150 46 190 54', '#B5853F') + '<ellipse cx="150" cy="56" rx="19" ry="8" transform="rotate(-9 150 56)" fill="#3E6B4E" stroke="' + T + '" stroke-width="1.4"/>' + traits('M140 57l20 -3', '#DCEBD9', 1.6),
        face: trous([[82, 104, 4], [136, 118, 3], [172, 98, 3.4], [58, 122, 2.4]], '#DDB45C') + traits('M100 96l12 2M150 106l10 -1M70 112l8 1M118 124l9 0', '#FFF1C2', 1.8) });
    },
    'grand-blanc': function () {
      return coin({ h: 24, t: 3.5, croute: '#FBF9EF', cote: '#E9E4D2', pate: '#F6E2A0',
        dessus: traits('M66 72l70 -26M92 70l72 -26M122 70l66 -22M152 72l52 -16', '#E2DCC6') + el(150, 60, 14, 5, '#F1E7C9', ' opacity=".8"'),
        face: traits('M44 92L186 89', '#FDF3CF', 4) + p('M52 103q14 9 30 3q10 5 22 -1', '#F6E2A0') });
    },
    'ardoise': function () {
      return coin({ h: 42, t: 5, croute: '#8F938A', cote: '#777B72', pate: '#F5E8BC',
        dessus: trous([[90, 66, 9, 4], [150, 52, 12, 5], [186, 62, 8, 4], [124, 66, 6, 3]], '#B3B6AC') + trous([[110, 56, 5, 2.4], [168, 70, 6, 2.5], [70, 72, 4, 2]], '#6C7068'),
        face: trous([[60, 100, 3, 2], [84, 110, 4, 2.4], [112, 96, 2.6, 2], [130, 112, 4.4, 2.6], [156, 100, 3, 2], [176, 110, 2.6, 2], [98, 104, 2, 1.4], [46, 110, 2, 1.4], [146, 92, 2, 1.4]], '#E2D09A') });
    },
    'nuage': function () {
      return meule({ cy: 56, rx: 54, ry: 19, h: 62, a1: 120, a2: 60, croute: '#FDFCF4', cote: '#F3F0E2', cote2: '#E6E2D0', pate: '#FFF2C0', pate2: '#F6E3A4',
        plus: traits('M84 50q6 -4 12 0M128 46q6 -4 12 0M150 58q5 -3 10 0M100 62q4 -3 8 0M74 84v10M82 104v12M164 90v10M170 112v10', '#DAD4BE') + traits('M100 96V136M140 96V134', '#FFFAE2', 3) });
    },
    'biquette': function () {
      return meule({ cy: 74, rx: 66, ry: 23, h: 38, a1: 96, a2: 38, croute: '#D6C29A', cote: '#C6B086', cote2: '#B39C72', pate: '#FCF9EE', pate2: '#EEEAD9',
        plus: trous([[92, 66, 10, 4], [140, 62, 12, 4], [76, 80, 7, 3], [164, 74, 6, 3]], '#E7DCC0') + trous([[112, 74, 5, 2], [70, 108, 5, 3], [172, 104, 4, 3]], '#A9966E') + trous([[134, 104, 2, 1.6], [126, 118, 1.6, 1.3], [150, 110, 1.6, 1.3]], '#DAD5C0') });
    },
    'douce': function () {
      return meule({ cy: 88, rx: 74, ry: 26, h: 18, a1: 142, a2: 96, croute: '#F4E8BE', cote: '#E6D7A2', cote2: '#D9C88E', pate: '#FFF0B0', pate2: '#F5DF92',
        plus: traits('M70 82q8 -6 16 0t16 0M104 72q8 -6 16 0t16 0t16 0M132 90q8 -6 16 0t16 0M92 96q6 -4 12 0M150 78q6 -4 12 0t12 0M118 104q8 -5 16 0t16 0', '#D5C282', 1.7) + p('M84 118q8 12 20 6q8 6 12 -6', '#FFF0B0') });
    },
    'boule-d-or': function () {
      return ombre(160, 84) + '<circle cx="106" cy="90" r="68" fill="#B58F60" class="f-t"/>' + trous([[56, 70, 4, 5], [64, 104, 3, 4], [50, 92, 2.4, 3], [76, 132, 4, 3], [70, 50, 3, 3]], '#8E6B42')
        + el(130, 90, 56, 68, '#C7A06E') + el(130, 90, 49, 61, '#F28A1E', ' stroke="#C96A0C" stroke-width="1.4"')
        + traits('M110 60l14 10l-4 12M146 110l-10 14l8 10M150 62l-6 12M104 112l8 4', '#C96A0C') + trous([[120, 96, 3], [148, 88, 2.2], [132, 128, 2.4], [140, 52, 2]], '#D97810')
        + p('M184 156l8 -20l24 6l6 14z', '#F28A1E') + traits('M186 155l32 1', '#B58F60', 3);
    },
    'rouquin': function () {
      return '<g transform="translate(0,6)">' + ombre(142, 92)
        + p('M38 86L84.8 104V134L38 116Z', '#D2722A') + p('M152 103.2L206 84V114L152 133.2Z', '#BE601E')
        + p('M38 86L128 56L206 84L152 103.2L84.8 104Z', '#EC8A3E')
        + traits('M62 78L150 76M84 70L172 72M106 63L190 80M70 96L150 66M104 100L178 74', '#F6B378', 1.6)
        + p('M84.8 104L152 103.2V133.2L84.8 134Z', '#D2722A') + p('M88 108L148.8 107.3V129.4L88 130Z', '#F8E3A8', ' stroke="' + T + '" stroke-width="1" stroke-opacity=".35"')
        + trous([[100, 116, 2.4, 1.6], [116, 122, 2, 1.4], [130, 114, 2.6, 1.6], [140, 124, 1.8, 1.3], [108, 126, 1.6, 1.2]], '#E6C97E') + '</g>';
    },
    'cendree': function () {
      return ombre(152, 96) + p('M50 58H172A15 33 0 0 1 172 124H50A15 33 0 0 1 50 58Z', '#7D847E')
        + trous([[70, 74, 12, 6], [112, 68, 14, 5], [146, 80, 9, 5], [92, 100, 10, 5], [130, 108, 12, 5], [58, 100, 6, 4]], '#AEB4AC') + trous([[84, 86, 2, 2], [124, 88, 2, 2], [104, 114, 2, 2], [150, 100, 2, 2], [66, 114, 2, 2]], '#565C57')
        + el(172, 91, 15, 33, '#8E958F') + el(172, 91, 11, 28.5, '#FCFAF0', ' stroke="' + T + '" stroke-width="1" stroke-opacity=".3"') + el(172, 91, 1.8, 2.4, '#C9B273', ' ')
        + p('M170 142v7a30 10 0 0 0 60 0v-7', '#7D847E') + el(200, 142, 30, 10, '#8E958F') + el(200, 142, 25, 7.4, '#FCFAF0', ' stroke="' + T + '" stroke-width="1" stroke-opacity=".3"') + el(200, 142, 2.2, 1.2, '#C9B273', ' ');
    },
    'tout-frais': function () {
      return p('M30 140Q120 104 212 138Q126 172 30 140Z', '#6F9C63') + traits('M44 140Q120 132 198 139M90 128l8 10M130 124l6 13M164 129l-4 10M104 152l8 -14M150 150l-4 -12', '#4D7A45', 1.4)
        + p('M82 62L66 132A54 15 0 0 0 174 132L158 62Z', '#FDFCF6') + p('M144 70L158 62L174 132A54 15 0 0 1 150 145Z', '#ECEEDF', ' ')
        + traits('M77 84A46 12 0 0 0 163 84M72 106A50 13 0 0 0 168 106', '#D5D8C6', 1.6) + p('M82 62L66 132A54 15 0 0 0 174 132L158 62', 'none')
        + el(120, 62, 38, 11, '#FFFFFF') + traits('M100 60l6 -3M118 64l7 2M132 58l6 -2M108 66l5 2M140 64l5 -3', '#4F7F45', 2) + trous([[112, 58, 1, 1], [128, 62, 1, 1], [98, 64, 1, 1]], '#3B3B33');
    },
    'estive': function () {
      return ombre(148, 90) + p('M48 78A72 27 0 0 1 192 78Z', '#C98040') + traits('M70 74A52 17 0 0 1 170 74M94 72A28 9 0 0 1 146 72', '#E0A065', 1.6) + trous([[82, 64, 6, 2.6], [150, 60, 8, 3], [118, 56, 5, 2]], '#B36C2E')
        + p('M48 78H192V138Q192 144 186 144H54Q48 144 48 138Z', '#B56C2C') + p('M55 84H185V137H55Z', '#F7E9BE', ' stroke="' + T + '" stroke-width="1" stroke-opacity=".35"')
        + trous([[78, 100, 2, 1.4], [110, 122, 2.4, 1.6], [140, 98, 1.8, 1.3], [166, 118, 2, 1.4], [92, 126, 1.6, 1.2], [128, 110, 1.4, 1]], '#E0CD94') + traits('M62 92H178', '#FFF7DC', 2.4);
    },
    'caveau': function () {
      return ombre(140, 96) + p('M32 100A88 54 0 0 1 208 100V134H32Z', '#C9D0CC') + traits('M40 84l8 6M60 64l6 8M92 52l3 8M150 52l-3 8M182 66l-6 8M200 86l-8 5M36 112v14M204 112v14', '#8F9894', 1.4)
        + p('M40 98H200A80 46 0 0 0 40 98Z', '#FBF9EE') + p('M40 98H200V132H40Z', '#F3EFDD')
        + trous([[78, 80, 7, 3], [112, 68, 9, 3.4], [146, 76, 6, 3], [170, 88, 7, 2.6], [100, 88, 5, 2], [132, 90, 8, 2.6], [62, 90, 4, 2]], '#4F8078') + trous([[124, 78, 3, 1.6], [90, 70, 3, 1.4], [158, 66, 3, 1.4]], '#2F5E66')
        + traits('M62 100v24M96 100v28M128 100v22M160 100v28M184 100v20', '#5E9088', 1.8) + trous([[72, 112, 6, 4], [108, 120, 7, 3.4], [142, 110, 6, 4], [172, 120, 5, 3], [88, 124, 3, 2], [152, 124, 3, 2], [120, 106, 3, 2]], '#3F7470');
    }
  };

  /* Le dessin d'un fromage. o.titre : nom lu par les lecteurs d'écran, sinon décoratif. */
  SC.dessin = function (id, o) {
    o = o || {};
    var f = SC.fromage(id);
    if (!f || !D[id]) return '';
    return '<svg class="fro' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 240 180" ' + (o.titre ? 'role="img" aria-label="' + SC.esc(f.nom + ', ' + f.type.toLowerCase()) + '"' : 'aria-hidden="true" focusable="false"') + '>' + D[id]() + '</svg>';
  };
  /* La cloche de verre. */
  SC.cloche = function () {
    return '<svg class="cloche" viewBox="0 0 220 172" aria-hidden="true" focusable="false">'
      + '<path d="M14 162V98A96 86 0 0 1 206 98V162Z" fill="#fff" fill-opacity=".3" stroke="' + T + '" stroke-width="2.6" stroke-linejoin="round"/>'
      + '<path d="M30 146V100A80 72 0 0 1 60 44" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".85"/>'
      + '<path d="M190 150V118" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity=".6"/>'
      + '<rect x="103" y="6" width="14" height="8" fill="#fff" stroke="' + T + '" stroke-width="2.2"/><circle cx="110" cy="-2" r="9" fill="#F6D55C" stroke="' + T + '" stroke-width="2.6"/></svg>';
  };
  /* La scène : présentoir, fromage, cloche. */
  SC.scene = function (id, o) {
    return '<span class="scene__fond" aria-hidden="true"></span>' + SC.dessin(id, o) + SC.cloche() + '<span class="scene__socle" aria-hidden="true"></span>';
  };
})();
