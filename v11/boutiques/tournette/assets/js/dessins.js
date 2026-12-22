/* =========================================================================
   Tournette : dessins
   Toutes les illustrations du site sont tracées ici, en SVG, au trait épais.
   Classes : .l trait, .fin trait fin, .f-* aplats, .o ombre, .p point.
   ========================================================================= */
(function () {
  'use strict';
  var T = window.TRN = window.TRN || {};

  /* Un boudin de terre : contour épais puis remplissage par-dessus. */
  function boudin(d, cls, ep) {
    ep = ep || 14;
    return '<path class="b-ext" style="stroke-width:' + (ep + 12) + '" d="' + d + '"/><path class="b-int ' + cls + '" style="stroke-width:' + ep + '" d="' + d + '"/>';
  }

  var D = {};

  D.tour =
    '<ellipse class="o" cx="120" cy="222" rx="76" ry="7"/>' +
    '<path class="l f-cobalt" d="M78 174 L70 216 H170 L162 174Z"/>' +
    '<path class="l f-creme" d="M34 148 V162 C34 185 206 185 206 162 V148Z"/>' +
    '<ellipse class="l f-creme" cx="120" cy="148" rx="86" ry="17"/>' +
    '<ellipse class="l f-ocre" cx="120" cy="147" rx="54" ry="9"/>' +
    '<path class="l f-terre" d="M95 145 C82 118 90 92 100 72 H140 C150 92 158 118 145 145 C136 150 104 150 95 145Z"/>' +
    '<ellipse class="l f-fonce" cx="120" cy="72" rx="20" ry="6"/>' +
    '<path class="l fin tourne" d="M91 114 C106 121 134 121 149 114"/>' +
    '<path class="l fin tourne" d="M95 93 C108 98 132 98 145 93"/>' +
    '<circle class="p" cx="50" cy="116" r="4"/><circle class="p" cx="192" cy="104" r="5"/><circle class="p" cx="176" cy="78" r="3"/><circle class="p" cx="64" cy="92" r="3"/>';

  D.bol =
    '<ellipse class="o" cx="120" cy="208" rx="66" ry="7"/>' +
    '<path class="l f-terre" d="M36 104 H204 C204 158 172 190 120 190 C68 190 36 158 36 104Z"/>' +
    '<path class="l f-terre" d="M94 188 L98 204 H142 L146 188"/>' +
    '<ellipse class="l f-creme" cx="120" cy="104" rx="84" ry="17"/>' +
    '<path class="l fin" d="M50 140 C84 154 156 154 190 140"/>' +
    '<circle class="pc" cx="84" cy="164" r="5"/><circle class="pc" cx="120" cy="170" r="5"/><circle class="pc" cx="156" cy="164" r="5"/>';

  D.colombin =
    '<ellipse class="o" cx="112" cy="216" rx="78" ry="7"/>' +
    '<path class="l f-terre" d="M66 184 h92 a13 13 0 0 1 0 26 h-92 a13 13 0 0 1 0 -26z"/>' +
    '<path class="l f-terre" d="M54 158 h116 a13 13 0 0 1 0 26 h-116 a13 13 0 0 1 0 -26z"/>' +
    '<path class="l f-terre" d="M50 132 h124 a13 13 0 0 1 0 26 h-124 a13 13 0 0 1 0 -26z"/>' +
    boudin('M158 119 C204 116 216 74 188 56 C166 42 142 58 152 78', 'b-terre') +
    '<path class="l f-terre" d="M62 106 h96 a13 13 0 0 1 0 26 h-96 a13 13 0 0 1 0 -26z"/>' +
    '<circle class="l f-creme" cx="204" cy="194" r="16"/>' +
    '<path class="l fin" d="M196 190 C200 184 208 184 212 190"/>' +
    '<circle class="p" cx="38" cy="96" r="4"/><circle class="p" cx="52" cy="72" r="3"/>';

  D.etagere =
    '<path class="l f-cobalt" d="M52 30 C52 46 34 56 34 76 C34 90 44 96 60 96 C76 96 86 90 86 76 C86 56 68 46 68 30Z"/>' +
    '<ellipse class="l f-creme" cx="60" cy="30" rx="8" ry="3"/>' +
    '<path class="l f-terre" d="M100 58 H166 C166 82 152 96 133 96 C114 96 100 82 100 58Z"/>' +
    '<ellipse class="l f-creme" cx="133" cy="58" rx="33" ry="7"/>' +
    boudin('M204 66 C222 66 222 86 204 86', 'b-creme', 5) +
    '<path class="l f-creme" d="M178 56 H206 V86 C206 92 202 96 196 96 H188 C182 96 178 92 178 86Z"/>' +
    '<path class="l etag" d="M20 100 H220"/>' +
    '<path class="l f-creme" d="M34 186 H118 C118 196 108 200 76 200 C44 200 34 196 34 186Z"/>' +
    '<path class="l f-ciel" d="M34 174 H118 C118 184 108 188 76 188 C44 188 34 184 34 174Z"/>' +
    '<path class="l f-creme" d="M34 162 H118 C118 172 108 176 76 176 C44 176 34 172 34 162Z"/>' +
    '<ellipse class="l f-creme" cx="76" cy="162" rx="42" ry="8"/>' +
    '<path class="l f-terre" d="M158 132 H178 V146 C196 154 204 166 204 182 C204 196 194 200 168 200 C142 200 132 196 132 182 C132 166 140 154 158 146Z"/>' +
    '<ellipse class="l f-creme" cx="168" cy="132" rx="10" ry="3"/>' +
    '<path class="l fin" d="M138 174 C154 182 182 182 198 174"/>' +
    '<path class="l etag" d="M20 204 H220"/>';

  D.duo =
    '<ellipse class="o" cx="120" cy="212" rx="92" ry="7"/>' +
    '<g transform="rotate(-9 78 150)">' +
      boudin('M48 124 C20 122 18 164 48 166', 'b-creme', 6) +
      '<path class="l f-creme" d="M46 104 H112 V172 C112 186 102 196 88 196 H70 C56 196 46 186 46 172Z"/>' +
      '<ellipse class="l f-fonce" cx="79" cy="104" rx="33" ry="8"/>' +
      '<circle class="pc" cx="62" cy="146" r="5"/><circle class="pc" cx="79" cy="160" r="5"/><circle class="pc" cx="96" cy="146" r="5"/>' +
    '</g>' +
    '<g transform="rotate(9 162 150)">' +
      boudin('M192 124 C220 122 222 164 192 166', 'b-ciel', 6) +
      '<path class="l f-ciel" d="M128 104 H194 V172 C194 186 184 196 170 196 H152 C138 196 128 186 128 172Z"/>' +
      '<ellipse class="l f-fonce" cx="161" cy="104" rx="33" ry="8"/>' +
      '<path class="l fin" d="M130 140 H192 M130 158 H192"/>' +
    '</g>' +
    '<path class="l fin" d="M120 70 V46 M100 74 L90 54 M140 74 L150 54"/>';

  D.pinceau =
    '<ellipse class="o" cx="108" cy="218" rx="72" ry="6"/>' +
    '<circle class="l f-creme" cx="108" cy="130" r="82"/>' +
    '<circle class="l fin" cx="108" cy="130" r="58"/>' +
    '<g class="motif">' +
      '<ellipse cx="108" cy="106" rx="9" ry="17"/><ellipse cx="108" cy="154" rx="9" ry="17"/><ellipse cx="84" cy="130" rx="17" ry="9"/><ellipse cx="132" cy="130" rx="17" ry="9"/>' +
      '<circle cx="108" cy="60" r="5"/><circle cx="108" cy="200" r="5"/><circle cx="38" cy="130" r="5"/><circle cx="178" cy="130" r="5"/>' +
      '<circle cx="58.5" cy="80.5" r="5"/><circle cx="157.5" cy="80.5" r="5"/><circle cx="58.5" cy="179.5" r="5"/><circle cx="157.5" cy="179.5" r="5"/>' +
    '</g>' +
    '<circle class="l f-ocre" cx="108" cy="130" r="8"/>' +
    '<g transform="rotate(38 150 96)">' +
      '<rect class="l f-ocre" x="141" y="-28" width="18" height="96" rx="9"/>' +
      '<rect class="l f-creme" x="141" y="62" width="18" height="18"/>' +
      '<path class="l f-bleu" d="M141 80 H159 C162 100 154 112 150 122 C146 112 138 100 141 80Z"/>' +
    '</g>';

  D.pichet =
    '<ellipse class="o" cx="124" cy="216" rx="78" ry="7"/>' +
    boudin('M170 104 C220 96 222 172 172 174', 'b-terre', 8) +
    '<path class="l f-terre" d="M88 62 C88 92 62 112 62 156 C62 192 84 208 120 208 C156 208 178 192 178 156 C178 112 152 92 152 62Z"/>' +
    '<path class="l f-terre" d="M92 56 L66 46 L90 78Z"/>' +
    '<ellipse class="l f-fonce" cx="120" cy="62" rx="32" ry="9"/>' +
    '<path class="l fin" d="M66 138 C92 150 148 150 174 138"/>' +
    '<circle class="pc" cx="92" cy="172" r="5"/><circle class="pc" cx="120" cy="178" r="5"/><circle class="pc" cx="148" cy="172" r="5"/>' +
    '<path class="l fin" d="M30 206 V84 M20 98 L30 82 L40 98"/>' +
    '<path class="l fin" d="M22 206 H38"/>';

  D.escargot =
    '<ellipse class="o" cx="124" cy="214" rx="96" ry="7"/>' +
    '<path class="l fin" d="M52 142 L38 108 M68 138 L70 102"/>' +
    '<circle class="p" cx="37" cy="104" r="6"/><circle class="p" cx="70" cy="98" r="6"/>' +
    '<path class="l f-creme" d="M28 206 C16 178 34 138 60 138 C76 138 84 152 82 170 H198 C216 170 226 188 222 206Z"/>' +
    '<circle class="l f-terre" cx="140" cy="118" r="66"/>' +
    '<path class="l" d="M142 122 C142 110 126 108 122 122 C116 142 140 158 160 144 C186 126 176 82 142 76 C104 70 78 104 88 142"/>' +
    '<circle class="p" cx="46" cy="166" r="3.5"/>' +
    '<path class="l fin" d="M40 184 C46 190 54 190 60 184"/>';

  D.outils =
    '<ellipse class="o" cx="120" cy="220" rx="80" ry="7"/>' +
    '<ellipse class="l f-nuit" cx="110" cy="124" rx="52" ry="11"/>' +
    '<g transform="rotate(-12 90 120)"><rect class="l f-ocre" x="84" y="44" width="13" height="90" rx="6"/><path class="l f-terre" d="M82 46 C80 26 86 14 90.5 8 C95 14 101 26 99 46Z"/></g>' +
    '<rect class="l f-creme" x="106" y="58" width="11" height="74" rx="5"/>' +
    '<path class="l" d="M111.5 58 C92 42 98 14 111.5 14 C125 14 131 42 111.5 58Z"/>' +
    '<g transform="rotate(14 140 120)"><path class="l f-pale" d="M140 30 C154 30 156 60 152 134 H130 C126 60 128 30 140 30Z"/></g>' +
    '<path class="l f-cobalt" d="M58 124 C58 139 162 139 162 124 L154 204 C154 210 150 214 144 214 H76 C70 214 66 210 66 204Z"/>' +
    '<path class="l fin clair" d="M64 164 C84 174 136 174 156 164"/>' +
    '<rect class="l f-ocre" x="176" y="182" width="46" height="32" rx="10"/>' +
    '<circle class="p" cx="190" cy="194" r="2.5"/><circle class="p" cx="204" cy="200" r="2.5"/><circle class="p" cx="210" cy="191" r="2.5"/>';

  D.four =
    '<ellipse class="o" cx="120" cy="222" rx="84" ry="7"/>' +
    '<path class="l fin" d="M88 44 C80 34 96 28 88 16 M120 44 C112 34 128 28 120 16 M152 44 C144 34 160 28 152 16"/>' +
    '<path class="l" d="M66 204 V216 M174 204 V216"/>' +
    '<rect class="l f-ciel" x="44" y="58" width="152" height="146" rx="18"/>' +
    '<rect class="l f-creme" x="64" y="78" width="112" height="92" rx="12"/>' +
    '<circle class="l f-ocre" cx="120" cy="124" r="27"/>' +
    '<path class="l fin f-terre" d="M120 104 C132 116 136 126 130 136 C126 142 114 142 110 136 C106 130 108 124 113 120 C114 126 118 126 118 122 C118 116 118 110 120 104Z"/>' +
    '<path class="l" d="M92 186 H148"/>' +
    '<circle class="p" cx="170" cy="187" r="4"/>';

  D.tablier =
    '<path class="l" d="M90 46 C90 8 150 8 150 46"/>' +
    '<path class="l" d="M52 128 C30 124 22 138 28 152 M188 128 C210 124 218 138 212 152"/>' +
    '<path class="l f-cobalt" d="M90 44 H150 L158 86 C178 90 190 102 190 122 V210 H50 V122 C50 102 62 90 82 86Z"/>' +
    '<rect class="l f-ciel" x="86" y="134" width="68" height="44" rx="10"/>' +
    '<g transform="rotate(10 132 120)"><rect class="l f-ocre" x="126" y="98" width="12" height="46" rx="6"/></g>' +
    '<path class="l f-ciel" d="M86 146 H154 V168 C154 174 150 178 144 178 H96 C90 178 86 174 86 168Z"/>' +
    '<circle class="p clair" cx="74" cy="196" r="3"/><circle class="p clair" cx="166" cy="108" r="3"/>';

  D.tenue =
    '<path class="l f-terre" d="M86 44 C98 60 142 60 154 44 L208 76 L188 116 L164 104 V204 H76 V104 L52 116 L32 76Z"/>' +
    '<path class="l fin" d="M86 44 C98 72 142 72 154 44"/>' +
    '<path class="l fin" d="M44 96 L62 106 M196 96 L178 106"/>' +
    '<circle class="f-creme" cx="104" cy="140" r="7"/><circle class="f-creme" cx="134" cy="170" r="5"/><circle class="f-creme" cx="122" cy="118" r="4"/><circle class="f-creme" cx="98" cy="178" r="4"/>';

  D.calendrier =
    '<rect class="l f-creme" x="40" y="54" width="160" height="150" rx="20"/>' +
    '<path class="l f-terre" d="M40 98 V74 C40 63 49 54 60 54 H180 C191 54 200 63 200 74 V98Z"/>' +
    '<path class="l" d="M82 40 V68 M158 40 V68"/>' +
    '<circle class="pt" cx="72" cy="126" r="6"/><circle class="pt" cx="104" cy="126" r="6"/><circle class="pt" cx="136" cy="126" r="6"/><circle class="pt" cx="168" cy="126" r="6"/>' +
    '<circle class="pt" cx="72" cy="156" r="6"/><circle class="pt" cx="104" cy="156" r="6"/><circle class="pt" cx="72" cy="184" r="6"/><circle class="pt" cx="104" cy="184" r="6"/>' +
    '<circle class="l f-ocre" cx="152" cy="168" r="23"/>' +
    '<path class="l" d="M141 168 L149 177 L164 159"/>';

  D.report =
    '<rect class="l f-creme" x="40" y="54" width="160" height="150" rx="20"/>' +
    '<path class="l f-cobalt" d="M40 98 V74 C40 63 49 54 60 54 H180 C191 54 200 63 200 74 V98Z"/>' +
    '<path class="l" d="M82 40 V68 M158 40 V68"/>' +
    '<circle class="pt" cx="78" cy="132" r="9"/>' +
    '<circle class="l f-ocre" cx="162" cy="170" r="13"/>' +
    '<path class="l" d="M92 136 C112 138 136 146 146 160"/>' +
    '<path class="l" d="M130 160 L148 163 L150 145"/>';

  /* ---------- Pièces paramétrées, pour garnir les étagères de l'atelier ---------- */
  function n(v) { return Math.round(v * 10) / 10; }
  function bol(cx, base, w, h, f, pois) {
    var x0 = cx - w / 2, x1 = cx + w / 2, y = base - h, s;
    s = '<path class="l ' + f + '" d="M' + x0 + ' ' + y + ' H' + x1 + ' C' + x1 + ' ' + n(y + h * 0.66) + ' ' + n(cx + w * 0.26) + ' ' + base + ' ' + cx + ' ' + base +
      ' C' + n(cx - w * 0.26) + ' ' + base + ' ' + x0 + ' ' + n(y + h * 0.66) + ' ' + x0 + ' ' + y + 'Z"/>' +
      '<ellipse class="l f-creme" cx="' + cx + '" cy="' + y + '" rx="' + w / 2 + '" ry="' + n(Math.max(5, w * 0.1)) + '"/>';
    if (pois) s += [-1, 0, 1].map(function (k) { return '<circle class="pc" cx="' + n(cx + k * w * 0.2) + '" cy="' + n(base - h * (k ? 0.36 : 0.28)) + '" r="4.5"/>'; }).join('');
    return s;
  }
  function vase(cx, base, w, h, f, bandes) {
    var c = w * 0.19, y = base - h, m = base - h * 0.42, g = cx - w / 2, d = cx + w / 2, s;
    s = '<path class="l ' + f + '" d="M' + n(cx - c) + ' ' + y + ' C' + n(cx - c) + ' ' + n(y + h * 0.24) + ' ' + g + ' ' + n(m - h * 0.14) + ' ' + g + ' ' + n(m + h * 0.1) +
      ' C' + g + ' ' + n(base - h * 0.05) + ' ' + n(cx - w * 0.3) + ' ' + base + ' ' + cx + ' ' + base +
      ' C' + n(cx + w * 0.3) + ' ' + base + ' ' + d + ' ' + n(base - h * 0.05) + ' ' + d + ' ' + n(m + h * 0.1) +
      ' C' + d + ' ' + n(m - h * 0.14) + ' ' + n(cx + c) + ' ' + n(y + h * 0.24) + ' ' + n(cx + c) + ' ' + y + 'Z"/>' +
      '<ellipse class="l f-creme" cx="' + cx + '" cy="' + y + '" rx="' + n(c) + '" ry="' + n(Math.max(3, c * 0.3)) + '"/>';
    if (bandes) s += '<path class="l fin" d="M' + n(g + 5) + ' ' + n(m + h * 0.06) + ' C' + n(cx - w * 0.2) + ' ' + n(m + h * 0.16) + ' ' + n(cx + w * 0.2) + ' ' + n(m + h * 0.16) + ' ' + n(d - 5) + ' ' + n(m + h * 0.06) + '"/>';
    return s;
  }
  function tasse(cx, base, w, h, f, anse) {
    var x0 = cx - w / 2, x1 = cx + w / 2, y = base - h, r = 12;
    return boudin('M' + x1 + ' ' + n(y + h * 0.26) + ' C' + n(x1 + w * 0.56) + ' ' + n(y + h * 0.2) + ' ' + n(x1 + w * 0.56) + ' ' + n(y + h * 0.82) + ' ' + x1 + ' ' + n(y + h * 0.76), anse, 6) +
      '<path class="l ' + f + '" d="M' + x0 + ' ' + y + ' H' + x1 + ' V' + (base - r) + ' C' + x1 + ' ' + (base - 4) + ' ' + (x1 - 6) + ' ' + base + ' ' + (x1 - r) + ' ' + base +
      ' H' + (x0 + r) + ' C' + (x0 + 6) + ' ' + base + ' ' + x0 + ' ' + (base - 4) + ' ' + x0 + ' ' + (base - r) + 'Z"/>' +
      '<ellipse class="l f-fonce" cx="' + cx + '" cy="' + y + '" rx="' + w / 2 + '" ry="' + n(Math.max(4, w * 0.13)) + '"/>';
  }
  function assiettes(cx, base, w, nb) {
    var x0 = cx - w / 2, x1 = cx + w / 2, s = '', y, i, teintes = ['f-creme', 'f-terre', 'f-creme', 'f-ocre', 'f-creme'];
    for (i = 0; i < nb; i++) {
      y = base - 14 - i * 13;
      s += '<path class="l ' + teintes[i % 5] + '" d="M' + x0 + ' ' + y + ' H' + x1 + ' C' + x1 + ' ' + (y + 10) + ' ' + (x1 - 12) + ' ' + (y + 14) + ' ' + cx + ' ' + (y + 14) +
        ' C' + (x0 + 12) + ' ' + (y + 14) + ' ' + x0 + ' ' + (y + 10) + ' ' + x0 + ' ' + y + 'Z"/>';
    }
    return s + '<ellipse class="l f-creme" cx="' + cx + '" cy="' + y + '" rx="' + w / 2 + '" ry="9"/>';
  }
  function planche(y) { return '<path class="l etag" d="M36 ' + y + ' H444"/><path class="l fin" d="M70 ' + y + ' V' + (y + 22) + ' M410 ' + y + ' V' + (y + 22) + '"/>'; }

  D.atelier = {
    vb: '0 0 480 560',
    d: vase(92, 151, 72, 120, 'f-cobalt') + bol(198, 151, 100, 54, 'f-terre') + tasse(296, 151, 54, 60, 'f-creme', 'b-creme') + vase(394, 151, 60, 88, 'f-ocre', true) + planche(156) +
       assiettes(112, 331, 128, 4) + boudin('M270 256 C316 250 318 312 272 316', 'b-terre', 7) + vase(238, 331, 88, 112, 'f-terre', true) + bol(372, 331, 108, 60, 'f-creme', true) + planche(336) +
       bol(106, 511, 112, 52, 'f-ocre') + vase(232, 511, 108, 132, 'f-creme', true) + '<circle class="pc" cx="210" cy="474" r="5"/><circle class="pc" cx="232" cy="480" r="5"/><circle class="pc" cx="254" cy="474" r="5"/>' +
       tasse(338, 511, 54, 62, 'f-terre', 'b-terre') + tasse(408, 511, 40, 44, 'f-cobalt', 'b-bleu') + planche(516)
  };

  /* Gabarit commun */
  T.dessin = function (nom, cls) {
    var d = D[nom]; if (!d) return '';
    return '<svg class="dessin' + (cls ? ' ' + cls : '') + '" viewBox="' + (d.vb || '0 0 240 240') + '" aria-hidden="true" focusable="false">' + (d.d || d) + '</svg>';
  };

  /* Petit logo en spirale, vu du dessus de la girelle. */
  T.spirale = '<svg class="logo__marque" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><circle cx="16" cy="16" r="15"/><path d="M16 8.5a7.5 7.5 0 1 1-7.5 7.5M16 12.5a3.5 3.5 0 1 1-3.5 3.5"/></svg>';

  /* ---------- Pictogrammes d'interface (trait 2) ---------- */
  var P = {
    panier: '<path d="M4.5 8.5h15l-1.3 10.2a2 2 0 0 1-2 1.8H7.8a2 2 0 0 1-2-1.8z"/><path d="M8.5 11V7.5a3.5 3.5 0 0 1 7 0V11"/>',
    fleche: '<path d="M5 12h14M13 6l6 6-6 6"/>',
    croix: '<path d="M6 6l12 12M18 6L6 18"/>',
    moins: '<path d="M6 12h12"/>',
    plus: '<path d="M6 12h12M12 6v12"/>',
    gauche: '<path d="M14.5 6l-6 6 6 6"/>',
    droite: '<path d="M9.5 6l6 6-6 6"/>',
    bas: '<path d="M6 9.5l6 6 6-6"/>',
    coche: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    agenda: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
    niveau: '<path d="M5 19v-4M12 19V10M19 19V5"/>',
    groupe: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3 19.5c0-3.3 2.7-5.5 6-5.5s6 2.2 6 5.5M16 5.7a3.2 3.2 0 0 1 0 5.6M17.5 14.3c2.1.7 3.5 2.6 3.5 5.2"/>',
    filtre: '<path d="M4 7h16M7 12h10M10 17h4"/>',
    cadeau: '<rect x="4" y="10" width="16" height="10" rx="2"/><path d="M3 7h18v3H3zM12 7v13M12 7c-1.5-4-6-3.5-5-1 .6 1.4 3 1 5 1zM12 7c1.5-4 6-3.5 5-1-.6 1.4-3 1-5 1z"/>',
    lieu: '<path d="M12 21c4.5-4.8 7-8.2 7-11.2a7 7 0 0 0-14 0c0 3 2.5 6.4 7 11.2z"/><circle cx="12" cy="9.8" r="2.5"/>',
    cadenas: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>'
  };
  T.picto = function (nom) {
    return '<svg class="picto" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (P[nom] || '') + '</svg>';
  };

  /* ---------- Le bon cadeau, tel qu'il sera reçu ---------- */
  function propre(t) {
    return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  T.propre = propre;
  function lignes(texte, max, nb) {
    var mots = String(texte).replace(/[ \t\r\n]+/g, ' ').trim().split(' '), out = [], cur = '';
    mots.forEach(function (m) {
      while (m.length > max) { if (cur) { out.push(cur); cur = ''; } out.push(m.slice(0, max - 1) + '-'); m = m.slice(max - 1); }
      if ((cur + ' ' + m).trim().length > max) { out.push(cur); cur = m; } else { cur = (cur + ' ' + m).trim(); }
    });
    if (cur) out.push(cur);
    if (out.length > nb) { out = out.slice(0, nb); out[nb - 1] = out[nb - 1].replace(/.{0,2}$/, '') + '…'; }
    return out;
  }

  /* b : { theme, pour, de, message, valeur, sous, detail, code, validite } */
  T.bonSVG = function (b) {
    var nom = b.pour || 'Prénom';
    var tNom = nom.length > 14 ? 34 : nom.length > 9 ? 42 : 52;
    var msg = lignes(b.message || 'Votre message apparaîtra ici.', 38, 4);
    var val = lignes(b.valeur, 12, 3);
    var grand = val.length === 1 && b.valeur.length <= 6;
    var s = '<svg class="bon bon--' + (b.theme || 'cobalt') + '" viewBox="0 0 640 400" role="img" aria-label="' + propre(b.alt || 'Aperçu du bon cadeau') + '">';
    s += '<path class="bon__fond" d="M26 2 H414 A18 18 0 0 0 450 2 H614 A24 24 0 0 1 638 26 V374 A24 24 0 0 1 614 398 H450 A18 18 0 0 0 414 398 H26 A24 24 0 0 1 2 374 V26 A24 24 0 0 1 26 2Z"/>';
    s += '<path class="bon__pointille" d="M432 34 V366"/>';
    /* semis de pois, comme un décor posé à la poire */
    s += '<g class="bon__semis"><circle cx="362" cy="48" r="5"/><circle cx="388" cy="72" r="3.5"/><circle cx="340" cy="78" r="3"/><circle cx="378" cy="104" r="5"/><circle cx="352" cy="116" r="2.5"/><circle cx="394" cy="136" r="3"/></g>';
    /* en-tête */
    s += '<g class="bon__logo"><circle cx="52" cy="52" r="14"/><path d="M52 45a7 7 0 1 1-7 7M52 48.8a3.2 3.2 0 1 1-3.2 3.2"/></g>';
    s += '<text class="bon__marque" x="76" y="60">tournette</text>';
    s += '<text class="bon__label" x="38" y="122">POUR</text>';
    s += '<text class="bon__nom" x="36" y="' + (tNom > 42 ? 172 : 166) + '" style="font-size:' + tNom + 'px">' + propre(nom) + '</text>';
    msg.forEach(function (l, i) { s += '<text class="bon__msg" x="38" y="' + (212 + i * 25) + '">' + propre(l) + '</text>'; });
    s += '<text class="bon__de" x="38" y="334">' + propre(b.de ? 'De la part de ' + b.de : 'De la part de…') + '</text>';
    s += '<text class="bon__fin" x="38" y="368">' + propre(b.validite) + '</text>';
    /* talon : la pièce et la valeur */
    s += '<g class="bon__piece" transform="translate(480 40) scale(.46)">' +
      '<path class="bp-c" d="M84 40 C84 70 48 96 48 150 C48 196 78 214 120 214 C162 214 192 196 192 150 C192 96 156 70 156 40Z"/>' +
      '<ellipse class="bp-o" cx="120" cy="40" rx="36" ry="10"/>' +
      '<path class="bp-t" d="M54 128 C90 144 150 144 186 128"/>' +
      '<circle class="bp-p" cx="84" cy="172" r="8"/><circle class="bp-p" cx="120" cy="180" r="8"/><circle class="bp-p" cx="156" cy="172" r="8"/></g>';
    s += '<text class="bon__label bon__label--c" x="535" y="196">BON CADEAU</text>';
    if (grand) {
      s += '<text class="bon__valeur" x="535" y="262">' + propre(b.valeur) + '</text>';
    } else {
      val.forEach(function (l, i) { s += '<text class="bon__valeur bon__valeur--txt" x="535" y="' + (228 + i * 26) + '">' + propre(l) + '</text>'; });
    }
    s += '<text class="bon__sous" x="535" y="' + (grand ? 292 : 232 + val.length * 26) + '">' + propre(b.sous || '') + '</text>';
    s += '<text class="bon__code" x="535" y="368">' + propre(b.code || '') + '</text>';
    s += '</svg>';
    return s;
  };
})();
