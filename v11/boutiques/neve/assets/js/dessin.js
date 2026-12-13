/* Névé : les dessins.
   Tout le matériel est tracé ici au trait, pièce par pièce : spatules, coques,
   rondelles, tamis, sangles. Aucune photo, aucune image chargée.
   On y trouve aussi le relief : courbes de niveau et profils de crête. */
(function () {
  'use strict';
  var NV = window.NV;

  var ENCRE = '#121E22', NEIGE = '#FAFCFD', GLACIER = '#0C6B78', GLACIER_C = '#2F8E99',
    GLACIER_P = '#D4E8EA', BISTRE = '#9A5A2B', BISTRE_P = '#EADBCB', GRIS = '#CBD5D7',
    GRIS_F = '#8DA0A4', ARDOISE = '#3B4A4E', ALERTE = '#A8382C', OR = '#D9A445';

  /* ---------- Outils de tracé ---------- */
  function n(v) { return Math.round(v * 10) / 10; }
  function att(o) {
    o = o || {};
    return (o.f ? ' fill="' + o.f + '"' : ' fill="none"')
      + (o.s ? ' stroke="' + o.s + '" stroke-width="' + (o.w === undefined ? 1.6 : o.w) + '"' : '')
      + (o.op !== undefined ? ' opacity="' + o.op + '"' : '')
      + (o.dash ? ' stroke-dasharray="' + o.dash + '"' : '')
      + (o.cap ? ' stroke-linecap="' + o.cap + '"' : '')
      + (o.plus ? ' ' + o.plus : '');
  }
  function P(d, o) { return '<path d="' + d + '"' + att(o) + '/>'; }
  function CE(cx, cy, r, o) { return '<circle cx="' + n(cx) + '" cy="' + n(cy) + '" r="' + n(r) + '"' + att(o) + '/>'; }
  function EL(cx, cy, rx, ry, o) { return '<ellipse cx="' + n(cx) + '" cy="' + n(cy) + '" rx="' + n(rx) + '" ry="' + n(ry) + '"' + att(o) + '/>'; }
  function RR(x, y, w, h, r, o) { return '<rect x="' + n(x) + '" y="' + n(y) + '" width="' + n(w) + '" height="' + n(h) + '" rx="' + n(r) + '"' + att(o) + '/>'; }
  function L(x1, y1, x2, y2, o) { return P('M' + n(x1) + ' ' + n(y1) + 'L' + n(x2) + ' ' + n(y2), o); }
  function TXT(x, y, t, o) {
    o = o || {};
    return '<text x="' + n(x) + '" y="' + n(y) + '" fill="' + (o.f || ENCRE) + '" font-family="\'Plex Mono\', ui-monospace, monospace"'
      + ' font-size="' + (o.t || 11) + '" font-weight="' + (o.g || 500) + '" letter-spacing="' + (o.ls || .6) + '" text-anchor="' + (o.a || 'middle') + '"'
      + (o.rot ? ' transform="rotate(' + o.rot + ' ' + n(x) + ' ' + n(y) + ')"' : '') + '>' + t + '</text>';
  }
  /* Bruit stable : le même objet se dessine toujours pareil. */
  function bruit(g) {
    var a = g >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }

  /* =======================================================================
     LES SKIS
     Vue de face, posés debout. hT, hW, hA : demi-largeurs spatule, patin, talon.
     ======================================================================= */
  function profilSki(hT, hW, hA, H) {
    var yT = .085 * H, yW = .56 * H, yA = .93 * H;
    var d = 'M0 0'
      + 'C' + n(hT * .5) + ' ' + n(H * .004) + ' ' + n(hT * .99) + ' ' + n(yT * .42) + ' ' + n(hT) + ' ' + n(yT)
      + 'C' + n(hT) + ' ' + n(yT + .13 * H) + ' ' + n(hW) + ' ' + n(yW - .17 * H) + ' ' + n(hW) + ' ' + n(yW)
      + 'C' + n(hW) + ' ' + n(yW + .19 * H) + ' ' + n(hA) + ' ' + n(yA - .13 * H) + ' ' + n(hA) + ' ' + n(yA)
      + 'C' + n(hA) + ' ' + n(H - 5) + ' ' + n(hA * .93) + ' ' + n(H) + ' ' + n(hA * .7) + ' ' + n(H)
      + 'L' + n(-hA * .7) + ' ' + n(H)
      + 'C' + n(-hA * .93) + ' ' + n(H) + ' ' + n(-hA) + ' ' + n(H - 5) + ' ' + n(-hA) + ' ' + n(yA)
      + 'C' + n(-hA) + ' ' + n(yA - .13 * H) + ' ' + n(-hW) + ' ' + n(yW + .19 * H) + ' ' + n(-hW) + ' ' + n(yW)
      + 'C' + n(-hW) + ' ' + n(yW - .17 * H) + ' ' + n(-hT) + ' ' + n(yT + .13 * H) + ' ' + n(-hT) + ' ' + n(yT)
      + 'C' + n(-hT * .99) + ' ' + n(yT * .42) + ' ' + n(-hT * .5) + ' ' + n(H * .004) + ' 0 0Z';
    return d;
  }
  function largeurSki(hT, hW, hA, H, y) {
    var yT = .085 * H, yW = .56 * H, yA = .93 * H;
    if (y <= 0) return 0;
    if (y < yT) return hT * (.42 + .58 * (y / yT));
    if (y < yW) return hT + (hW - hT) * ((y - yT) / (yW - yT));
    if (y < yA) return hW + (hA - hW) * ((y - yW) / (yA - yW));
    return hA * (1 - .1 * ((y - yA) / (H - yA)));
  }
  /* Bandeau horizontal qui épouse la largeur du ski. */
  function bandeau(hT, hW, hA, H, a, b, k, o) {
    var wa = largeurSki(hT, hW, hA, H, a) * k, wb = largeurSki(hT, hW, hA, H, b) * k;
    return P('M' + n(-wa) + ' ' + n(a) + 'L' + n(wa) + ' ' + n(a) + 'L' + n(wb) + ' ' + n(b) + 'L' + n(-wb) + ' ' + n(b) + 'Z', o);
  }
  /* Fixation alpine : butée, talonnière, freins. */
  function fixationAlpine(H, hW) {
    var y1 = .455 * H, y2 = .60 * H, s = { f: ARDOISE, s: ENCRE, w: 1.4 };
    return P('M' + n(-hW - 1) + ' ' + n(y1 - 6) + 'L' + n(hW + 1) + ' ' + n(y1 - 6) + 'L' + n(hW + 1) + ' ' + n(y2 + 16) + 'L' + n(-hW - 1) + ' ' + n(y2 + 16) + 'Z', { f: '#223034', op: .5 })
      + RR(-13, y1, 26, 19, 4, s)
      + P('M-13 ' + n(y1 + 7) + 'L-20 ' + n(y1 + 13) + 'M13 ' + n(y1 + 7) + 'L20 ' + n(y1 + 13), { s: ENCRE, w: 1.4, cap: 'round' })
      + RR(-5, y1 + 19, 10, .128 * H, 2, { f: '#223034', s: ENCRE, w: 1.2 })
      + RR(-11, y2, 22, 22, 3, s)
      + RR(-7, y2 - 7, 14, 9, 2, { f: GRIS_F, s: ENCRE, w: 1.2 })
      + P('M' + n(hW + 2) + ' ' + n(y2 + 6) + 'L' + n(hW + 13) + ' ' + n(y2 + 24) + 'M' + n(-hW - 2) + ' ' + n(y2 + 6) + 'L' + n(-hW - 13) + ' ' + n(y2 + 24), { s: ENCRE, w: 1.8, cap: 'round' })
      + CE(0, y1 + 9.5, 2.4, { f: NEIGE });
  }
  /* Fixation à inserts : deux mâchoires à pointes, talonnière minuscule. */
  function fixationInserts(H) {
    var y1 = .47 * H, y2 = .615 * H, s = { f: '#2A383C', s: ENCRE, w: 1.3 };
    return RR(-9, y1, 18, 13, 3, s)
      + P('M-9 ' + n(y1 + 4) + 'L-15 ' + n(y1 + 1) + 'M9 ' + n(y1 + 4) + 'L15 ' + n(y1 + 1), { s: ENCRE, w: 2, cap: 'round' })
      + P('M-5 ' + n(y1) + 'L-5 ' + n(y1 - 5) + 'M5 ' + n(y1) + 'L5 ' + n(y1 - 5), { s: GLACIER_C, w: 2.2, cap: 'round' })
      + RR(-7, y2, 14, 11, 2.5, s)
      + P('M-3 ' + n(y2) + 'L-3 ' + n(y2 - 4) + 'M3 ' + n(y2) + 'L3 ' + n(y2 - 4), { s: GLACIER_C, w: 2, cap: 'round' })
      + L(0, y1 + 13, 0, y2, { s: ENCRE, w: 1, dash: '3 3' });
  }
  /* Peau de phoque appliquée sous le ski, repliée en haut. */
  function peau(hT, hW, hA, H) {
    var a = .14 * H, b = .965 * H, k = .74, i, y, w, h = '';
    var wa = largeurSki(hT, hW, hA, H, a) * k, wb = largeurSki(hT, hW, hA, H, b) * k;
    var wm = largeurSki(hT, hW, hA, H, .56 * H) * k;
    var d = 'M' + n(-wa) + ' ' + n(a) + 'Q0 ' + n(a - 9) + ' ' + n(wa) + ' ' + n(a)
      + 'C' + n(wa) + ' ' + n(.3 * H) + ' ' + n(wm) + ' ' + n(.42 * H) + ' ' + n(wm) + ' ' + n(.56 * H)
      + 'C' + n(wm) + ' ' + n(.74 * H) + ' ' + n(wb) + ' ' + n(.86 * H) + ' ' + n(wb) + ' ' + n(b)
      + 'L' + n(-wb) + ' ' + n(b)
      + 'C' + n(-wb) + ' ' + n(.86 * H) + ' ' + n(-wm) + ' ' + n(.74 * H) + ' ' + n(-wm) + ' ' + n(.56 * H)
      + 'C' + n(-wm) + ' ' + n(.42 * H) + ' ' + n(-wa) + ' ' + n(.3 * H) + ' ' + n(-wa) + ' ' + n(a) + 'Z';
    h += P(d, { f: BISTRE, s: ENCRE, w: 1.4 });
    for (i = 0; i < 26; i++) {
      y = a + 10 + i * ((b - a - 12) / 25);
      w = largeurSki(hT, hW, hA, H, y) * k * .82;
      h += P('M' + n(-w) + ' ' + n(y) + 'L' + n(w) + ' ' + n(y - 4), { s: BISTRE_P, w: .9, op: .75 });
    }
    h += P('M' + n(-wa - 1) + ' ' + n(a) + 'Q0 ' + n(a - 10) + ' ' + n(wa + 1) + ' ' + n(a), { s: BISTRE_P, w: 2.4 });
    return h;
  }
  /* Un ski complet. */
  function unSki(p) {
    var hT = p.hT, hW = p.hW, hA = p.hA, H = p.H, h = '';
    h += P(profilSki(hT, hW, hA, H), { f: p.corps, s: ENCRE, w: 1.7 });
    h += bandeau(hT, hW, hA, H, .1 * H, .3 * H, .88, { f: p.bande, op: .95 });
    h += bandeau(hT, hW, hA, H, .3 * H, .315 * H, .88, { f: ENCRE, op: .7 });
    h += bandeau(hT, hW, hA, H, .78 * H, .96 * H, .88, { f: p.bande, op: .55 });
    /* courbes de niveau imprimées sur la spatule */
    [.15, .20, .25].forEach(function (t, i) {
      var y = t * H, w = largeurSki(hT, hW, hA, H, y) * .62;
      h += P('M' + n(-w) + ' ' + n(y) + 'Q0 ' + n(y - 11 - i * 2) + ' ' + n(w) + ' ' + n(y), { s: p.trait, w: 1.2, op: .9 });
    });
    if (p.num) h += TXT(0, .395 * H, p.num, { f: p.trait, t: 15, g: 500, ls: 1.4 });
    h += L(0, .33 * H, 0, .44 * H, { s: p.trait, w: 1, op: .5 });
    if (p.peau) h += peau(hT, hW, hA, H);
    h += p.inserts ? fixationInserts(H) : fixationAlpine(H, hW);
    return h;
  }
  function paireSkis(p) {
    var H = p.H || 338, dx = p.hT * 2 + 14;
    p.H = H;
    return '<g transform="translate(' + n(160 - dx / 2) + ' 36) rotate(-3.4 0 ' + H + ')">' + unSki(p) + '</g>'
      + '<g transform="translate(' + n(160 + dx / 2) + ' 36) rotate(3.4 0 ' + H + ')">' + unSki({
        hT: p.hT, hW: p.hW, hA: p.hA, H: H, corps: p.corps2 || p.corps, bande: p.bande, trait: p.trait,
        num: p.num, inserts: p.inserts
      }) + '</g>'
      + EL(160, 382, 86, 8, { f: ENCRE, op: .07 });
  }

  /* =======================================================================
     LES CHAUSSURES
     Profil, pointe à droite. Coque, collier, boucles à crémaillère, semelle.
     ======================================================================= */
  function chaussure(p) {
    var h = '', i;
    var col = p.col || GLACIER, coq = p.coq || '#DCE6E7';
    /* semelle, avec les talonnettes qui dépassent devant et derrière */
    h += P('M46 346C46 338 50 334 58 334L272 334C282 334 288 340 288 350C288 360 280 366 268 366L62 366C52 366 46 358 46 350Z', { f: ARDOISE, s: ENCRE, w: 1.7 });
    for (i = 0; i < 11; i++) h += L(70 + i * 17, 340, 62 + i * 17, 364, { s: NEIGE, w: 1.5, op: .35 });
    h += P('M86 334L86 366M250 334L250 366', { s: ENCRE, w: 1.4, op: .85 });
    /* coque : du bout du pied au talon, en passant par le cou-de-pied */
    h += P('M286 332C284 312 278 300 264 294C246 286 226 282 210 272C198 264 190 254 182 244'
      + 'L126 244C106 246 96 252 90 266C84 282 80 306 80 332Z', { f: coq, s: ENCRE, w: 1.9 });
    h += P('M182 246C170 262 150 272 126 276C112 278 96 278 84 276', { s: ENCRE, w: 1.4, op: .5 });
    h += P('M264 294C250 302 230 308 212 310C196 311 180 310 168 306', { s: ENCRE, w: 1.4, op: .5 });
    h += P('M286 318C276 322 262 324 250 324', { s: ENCRE, w: 1.3, op: .4 });
    /* collier, incliné vers l\u2019arrière */
    h += P('M192 254C190 220 187 180 183 158C181 146 174 140 162 141L110 120'
      + 'C98 118 91 126 90 140C88 180 91 228 98 254C110 268 150 272 178 270C188 269 192 262 192 254Z', { f: col, s: ENCRE, w: 1.9 });
    /* spoiler et renfort arrière */
    h += P('M90 142C78 148 74 164 74 188C74 214 80 240 88 254', { s: ENCRE, w: 1.7 });
    h += P('M98 256C108 266 132 270 156 270', { s: ENCRE, w: 1.3, op: .4 });
    /* sangle de serrage, en haut du collier */
    h += P('M93 134L186 152', { s: ENCRE, w: 8, cap: 'round' });
    h += P('M93 134L186 152', { s: OR, w: 5, cap: 'round' });
    h += RR(132, 134, 17, 15, 2, { f: ARDOISE, s: ENCRE, w: 1.3 });
    /* boucles à crémaillère : deux sur le collier, deux sur la coque */
    function boucle(x, y, a, lg) {
      var g = '<g transform="rotate(' + a + ' ' + x + ' ' + y + ')">', k, nb = Math.round(lg / 8);
      g += RR(x - lg / 2, y - 5.5, lg, 11, 1.5, { f: GRIS, s: ENCRE, w: 1.3 });
      for (k = 1; k < nb; k++) g += L(x - lg / 2 + k * 8, y - 4.5, x - lg / 2 + k * 8, y + 4.5, { s: ENCRE, w: 1 });
      g += RR(x + lg / 2 - 5, y - 8, 22, 16, 2, { f: ARDOISE, s: ENCRE, w: 1.4 });
      g += L(x + lg / 2 + 3, y - 2.5, x + lg / 2 + 13, y - 2.5, { s: NEIGE, w: 1.3, op: .6 });
      return g + '</g>';
    }
    h += boucle(130, 182, 6, 50);
    h += boucle(134, 226, 4, 52);
    h += boucle(166, 268, -14, 48);
    h += boucle(220, 298, -24, 44);
    if (p.marche) {
      /* levier de mode marche, à l\u2019arrière du collier */
      h += RR(68, 176, 15, 40, 3, { f: GLACIER_C, s: ENCRE, w: 1.5 });
      h += L(75.5, 186, 75.5, 206, { s: NEIGE, w: 1.8, cap: 'round' });
      h += P('M84 170C96 164 106 166 111 172', { s: ENCRE, w: 1.3, dash: '3 3' });
    }
    if (p.flex) h += TXT(138, 206, p.flex, { f: NEIGE, t: 18, g: 500, ls: 1.8 });
    h += EL(166, 376, 116, 7, { f: ENCRE, op: .07 });
    return h;
  }

  /* =======================================================================
     LES BÂTONS
     Deux brins croisés : poignée, dragonne, rondelle, pointe.
     ======================================================================= */
  function baton(p) {
    var h = '', y0 = p.y0, y1 = p.y1, x = p.x, dx = p.dx || 0;
    function px(y) { return x + dx * (y - y0) / (y1 - y0); }
    /* tube */
    h += P('M' + n(x) + ' ' + n(y0) + 'L' + n(px(y1)) + ' ' + n(y1), { s: p.tube || GRIS_F, w: 7, cap: 'round' });
    h += P('M' + n(x) + ' ' + n(y0) + 'L' + n(px(y1)) + ' ' + n(y1), { s: ENCRE, w: 8.6, cap: 'round', op: 0 });
    h += P('M' + n(x - 3.2) + ' ' + n(y0) + 'L' + n(px(y1) - 3.2) + ' ' + n(y1) + 'M' + n(x + 3.2) + ' ' + n(y0) + 'L' + n(px(y1) + 3.2) + ' ' + n(y1), { s: ENCRE, w: 1.4 });
    /* poignée */
    var gh = p.cork ? 62 : 50;
    h += RR(x - 7, y0, 14, gh, 7, { f: p.cork ? '#C9A579' : '#2A383C', s: ENCRE, w: 1.5 });
    if (p.cork) { h += P('M' + n(x - 7) + ' ' + n(y0 + 40) + 'L' + n(x + 7) + ' ' + n(y0 + 40), { s: ENCRE, w: 1.2 }); h += RR(x - 6, y0 + 40, 12, 34, 4, { f: '#2A383C', s: ENCRE, w: 1.3 }); }
    else { h += L(x - 6, y0 + 14, x + 6, y0 + 14, { s: NEIGE, w: 1.2, op: .5 }); h += L(x - 6, y0 + 24, x + 6, y0 + 24, { s: NEIGE, w: 1.2, op: .5 }); }
    /* dragonne */
    h += P('M' + n(x + 6) + ' ' + n(y0 + 5) + 'C' + n(x + 26) + ' ' + n(y0 + 4) + ' ' + n(x + 28) + ' ' + n(y0 + 32) + ' ' + n(x + 7) + ' ' + n(y0 + 30), { s: p.sangle || GLACIER, w: 3.2 });
    /* collier télescopique */
    if (p.teles) {
      var yt = y0 + (y1 - y0) * .46;
      h += RR(px(yt) - 8, yt, 16, 16, 3, { f: '#2A383C', s: ENCRE, w: 1.4 });
      h += L(px(yt) - 5, yt + 8, px(yt) + 5, yt + 8, { s: NEIGE, w: 1.3 });
    }
    /* rondelle */
    var yr = y1 - (p.grande ? 56 : 46), r = p.grande ? 26 : 17;
    h += EL(px(yr), yr, r, r * .34, { f: p.rondelle || GRIS, s: ENCRE, w: 1.5 });
    var k;
    for (k = -2; k <= 2; k++) h += L(px(yr) + k * r * .42, yr - r * .3, px(yr) + k * r * .42, yr + r * .3, { s: ENCRE, w: 1, op: .6 });
    /* pointe */
    h += P('M' + n(px(y1 - 12) - 3) + ' ' + n(y1 - 12) + 'L' + n(px(y1)) + ' ' + n(y1) + 'L' + n(px(y1 - 12) + 3) + ' ' + n(y1 - 12) + 'Z', { f: ENCRE });
    return h;
  }
  function paireBatons(p) {
    return baton({ x: 112, y0: 48, y1: 372, dx: 14, cork: p.cork, teles: p.teles, grande: p.grande, rondelle: p.rondelle, sangle: p.sangle, tube: p.tube })
      + baton({ x: 208, y0: 48, y1: 372, dx: -14, cork: p.cork, teles: p.teles, grande: p.grande, rondelle: p.rondelle, sangle: p.sangle, tube: p.tube })
      + EL(160, 378, 74, 7, { f: ENCRE, op: .07 });
  }

  /* =======================================================================
     CASQUE ET MASQUE
     ======================================================================= */
  function casque() {
    var h = '', i;
    /* calotte, profil tourné vers la droite */
    h += P('M64 256C60 172 110 118 178 118C246 118 284 168 284 226C284 246 280 260 272 270'
      + 'C262 282 240 290 212 292C170 296 118 294 84 288C70 284 64 270 64 256Z', { f: GLACIER, s: ENCRE, w: 2 });
    /* visière avant */
    h += P('M276 238C288 240 294 248 292 258C290 268 280 272 268 270', { f: '#07434B', s: ENCRE, w: 1.6 });
    /* aérations sur le dessus */
    for (i = 0; i < 4; i++) h += RR(128 + i * 34, 134 + Math.abs(i - 1.4) * 4, 11, 30, 5.5, { f: '#07343A', s: ENCRE, w: 1.2 });
    /* reflet */
    h += P('M86 216C98 164 132 138 180 138C228 138 262 162 274 202', { s: NEIGE, w: 1.6, op: .4 });
    /* oreillette */
    h += P('M82 250C70 256 66 278 77 290C88 301 108 300 118 291L116 250Z', { f: '#14262A', s: ENCRE, w: 1.6 });
    /* jugulaire */
    h += P('M94 294C102 322 126 338 154 342', { s: ENCRE, w: 2.8, cap: 'round' });
    h += P('M252 290C246 316 220 336 176 342', { s: ENCRE, w: 2.8, cap: 'round' });
    h += RR(152, 334, 24, 16, 2, { f: ARDOISE, s: ENCRE, w: 1.4 });
    /* masque : sangle passée autour de la calotte, puis l\u2019écran */
    h += P('M176 258C142 250 106 254 82 264', { s: '#14262A', w: 15, cap: 'round' });
    h += P('M176 258C142 250 106 254 82 264', { s: ENCRE, w: 1.3, op: .5 });
    h += P('M170 254C188 240 232 238 258 246C278 252 284 280 272 296C258 312 214 316 188 308C172 303 162 284 162 270Z', { f: '#14262A', s: ENCRE, w: 1.9 });
    h += P('M180 260C196 250 232 249 254 256C270 261 274 281 265 291C254 303 216 306 194 299C182 295 174 281 174 270Z', { f: GLACIER_P, s: ENCRE, w: 1.3 });
    h += P('M190 264C204 256 234 256 254 262', { s: NEIGE, w: 4, op: .85, cap: 'round' });
    h += EL(176, 352, 108, 7, { f: ENCRE, op: .07 });
    return h;
  }

  /* =======================================================================
     PACK SÉCURITÉ : détecteur, pelle, sonde
     ======================================================================= */
  function securite() {
    var h = '', i;
    /* pelle, derrière à gauche */
    h += '<g transform="rotate(-9 96 250)">';
    h += P('M58 268C58 256 64 248 76 246L120 246C132 248 138 256 138 268L132 346C130 358 122 364 108 364L88 364C74 364 66 358 64 346Z', { f: GRIS, s: ENCRE, w: 1.8 });
    h += P('M70 262L126 262M68 288L128 288', { s: ENCRE, w: 1.2, op: .55 });
    h += P('M98 246L98 364', { s: ENCRE, w: 1.3, op: .4 });
    h += RR(90, 150, 16, 98, 4, { f: ARDOISE, s: ENCRE, w: 1.6 });
    h += P('M78 150C78 140 86 134 98 134C110 134 118 140 118 150L118 158L78 158Z', { f: ARDOISE, s: ENCRE, w: 1.6 });
    h += L(90, 196, 106, 196, { s: NEIGE, w: 1.3, op: .5 });
    h += '</g>';
    /* sonde pliée, derrière à droite */
    h += '<g transform="rotate(8 240 250)">';
    for (i = 0; i < 4; i++) {
      h += RR(216 + i * 13, 128, 8, 228, 4, { f: i % 2 ? GLACIER_C : '#2A383C', s: ENCRE, w: 1.4 });
    }
    h += P('M216 352C230 362 258 362 268 352', { s: ENCRE, w: 1.6 });
    h += P('M220 128C232 118 254 118 266 128', { s: ENCRE, w: 1.6 });
    h += '</g>';
    /* détecteur, devant */
    h += P('M112 196C112 184 122 176 138 176L186 176C202 176 212 184 212 198L212 330C212 346 202 354 186 354L138 354C122 354 112 346 112 332Z', { f: GLACIER, s: ENCRE, w: 2 });
    h += RR(126, 196, 72, 64, 5, { f: '#07343A', s: ENCRE, w: 1.4 });
    h += P('M146 244L162 212L178 244Z', { f: NEIGE, op: .9 });
    h += P('M136 232L146 232M178 232L188 232', { s: GLACIER_P, w: 2, cap: 'round' });
    h += TXT(162, 284, '18,4', { f: NEIGE, t: 20, g: 500, ls: 1 });
    h += TXT(162, 300, 'm', { f: GLACIER_P, t: 10, g: 400 });
    for (i = 0; i < 3; i++) h += CE(138 + i * 24, 320, 5, { f: i === 1 ? OR : '#07343A', s: ENCRE, w: 1.2 });
    h += P('M212 206C228 206 234 214 234 226C234 238 226 244 212 244', { s: ENCRE, w: 3 });
    h += EL(162, 372, 92, 8, { f: ENCRE, op: .07 });
    return h;
  }

  /* =======================================================================
     SAC À DOS
     ======================================================================= */
  function sac() {
    var h = '', i;
    /* corps */
    h += P('M98 150C98 122 116 104 160 104C204 104 222 122 222 150L230 320C232 348 214 364 160 364C106 364 88 348 90 320Z', { f: GLACIER, s: ENCRE, w: 2 });
    /* rabat */
    h += P('M98 150C98 132 118 124 160 124C202 124 222 132 222 150L224 186C214 194 190 198 160 198C130 198 106 194 96 186Z', { f: '#0A5B66', s: ENCRE, w: 1.7 });
    h += P('M96 186C106 194 130 198 160 198C190 198 214 194 224 186', { s: ENCRE, w: 1.4 });
    /* poche avant et fermeture */
    h += P('M112 218C112 212 130 208 160 208C190 208 208 212 208 218L212 300C212 310 192 316 160 316C128 316 108 310 108 300Z', { f: '#0F7A87', s: ENCRE, w: 1.6 });
    h += P('M110 258C126 252 194 252 210 258', { s: GLACIER_P, w: 2.6 });
    for (i = 0; i < 16; i++) h += L(112 + i * 6.2, 254 + Math.abs(i - 8) * .5, 112 + i * 6.2, 262 + Math.abs(i - 8) * .5, { s: '#07343A', w: .9, op: .5 });
    h += CE(210, 258, 5, { f: GRIS, s: ENCRE, w: 1.3 });
    /* portage des skis en diagonale */
    h += P('M104 236L216 300', { s: OR, w: 5, cap: 'round' });
    h += P('M104 236L216 300', { s: ENCRE, w: 1, dash: '6 6' });
    h += RR(150, 254, 18, 14, 2, { f: ARDOISE, s: ENCRE, w: 1.3 });
    /* bretelles */
    h += P('M126 128C112 150 106 196 108 228', { s: '#07434B', w: 13, cap: 'round' });
    h += P('M194 128C208 150 214 196 212 228', { s: '#07434B', w: 13, cap: 'round' });
    h += P('M126 128C112 150 106 196 108 228M194 128C208 150 214 196 212 228', { s: ENCRE, w: 1.4 });
    /* poignée */
    h += P('M144 106C148 92 172 92 176 106', { s: ENCRE, w: 5, cap: 'round' });
    /* sangles de compression */
    h += P('M92 236L110 236M228 236L210 236', { s: ENCRE, w: 3, cap: 'round' });
    h += P('M93 286L110 286M227 286L210 286', { s: ENCRE, w: 3, cap: 'round' });
    h += TXT(160, 348, '30 L', { f: GLACIER_P, t: 13, g: 500, ls: 1.4 });
    h += EL(160, 372, 84, 8, { f: ENCRE, op: .07 });
    return h;
  }

  /* =======================================================================
     RAQUETTES
     Vue de dessus, posées debout, légèrement décalées.
     ======================================================================= */
  function uneRaquette(H, W, corps) {
    var h = '', i, t, y, w;
    function demi(t) {
      if (t < .28) return W * (.42 + .58 * (t / .28));
      if (t < .7) return W * (1 - .45 * (t - .28) / .42);
      if (t < .92) return W * (.55 - .25 * (t - .7) / .22);
      return W * (.3 - .12 * (t - .92) / .08);
    }
    var d = 'M0 0C' + n(W * .5) + ' 2 ' + n(W) + ' ' + n(H * .1) + ' ' + n(W) + ' ' + n(H * .28)
      + 'C' + n(W) + ' ' + n(H * .46) + ' ' + n(W * .62) + ' ' + n(H * .56) + ' ' + n(W * .55) + ' ' + n(H * .7)
      + 'C' + n(W * .5) + ' ' + n(H * .82) + ' ' + n(W * .36) + ' ' + n(H * .9) + ' ' + n(W * .3) + ' ' + n(H * .92)
      + 'C' + n(W * .3) + ' ' + n(H * .96) + ' ' + n(W * .28) + ' ' + n(H) + ' ' + n(W * .16) + ' ' + n(H)
      + 'L' + n(-W * .16) + ' ' + n(H)
      + 'C' + n(-W * .28) + ' ' + n(H) + ' ' + n(-W * .3) + ' ' + n(H * .96) + ' ' + n(-W * .3) + ' ' + n(H * .92)
      + 'C' + n(-W * .36) + ' ' + n(H * .9) + ' ' + n(-W * .5) + ' ' + n(H * .82) + ' ' + n(-W * .55) + ' ' + n(H * .7)
      + 'C' + n(-W * .62) + ' ' + n(H * .56) + ' ' + n(-W) + ' ' + n(H * .46) + ' ' + n(-W) + ' ' + n(H * .28)
      + 'C' + n(-W) + ' ' + n(H * .1) + ' ' + n(-W * .5) + ' 2 0 0Z';
    h += P(d, { f: corps, s: ENCRE, w: 2 });
    /* rail du cadre, et le tamis tendu à l\u2019intérieur */
    h += '<g transform="translate(0 ' + n(H * .035) + ') scale(.86 .935)">' + P(d, { f: GLACIER_P, s: ENCRE, w: 1.6, op: .22 }) + '</g>';
    h += '<g transform="translate(0 ' + n(H * .035) + ') scale(.86 .935)">' + P(d, { s: ENCRE, w: 1.6, op: .55 }) + '</g>';
    /* pointe relevée */
    h += P('M' + n(-W * .52) + ' ' + n(H * .07) + 'Q0 ' + n(-H * .012) + ' ' + n(W * .52) + ' ' + n(H * .07), { s: ENCRE, w: 1.5, op: .55 });
    /* trame du tamis */
    for (i = 1; i < 13; i++) {
      t = i / 13; y = t * H; w = demi(t) * .66;
      h += L(-w, y, w, y, { s: ENCRE, w: .9, op: .22 });
    }
    for (i = -2; i <= 2; i++) h += L(i * W * .28, H * .12, i * W * .2, H * .9, { s: ENCRE, w: .9, op: .18 });
    /* platine, sangles de serrage et talon libre */
    h += RR(-W * .42, H * .25, W * .84, H * .22, 5, { f: '#17282C', s: ENCRE, w: 1.7 });
    h += P('M' + n(-W * .5) + ' ' + n(H * .3) + 'L' + n(W * .5) + ' ' + n(H * .3), { s: OR, w: 4.4, cap: 'round' });
    h += P('M' + n(-W * .5) + ' ' + n(H * .4) + 'L' + n(W * .5) + ' ' + n(H * .4), { s: OR, w: 4.4, cap: 'round' });
    h += RR(-11, H * .275, 22, 17, 2, { f: GRIS, s: ENCRE, w: 1.3 });
    h += RR(-11, H * .375, 22, 17, 2, { f: GRIS, s: ENCRE, w: 1.3 });
    h += P('M' + n(-W * .34) + ' ' + n(H * .54) + 'C' + n(-W * .2) + ' ' + n(H * .58) + ' ' + n(W * .2) + ' ' + n(H * .58) + ' ' + n(W * .34) + ' ' + n(H * .54), { s: OR, w: 4, cap: 'round' });
    /* axe de rotation sous la pointe du pied */
    h += P('M' + n(-W * .66) + ' ' + n(H * .33) + 'L' + n(-W * .42) + ' ' + n(H * .33) + 'M' + n(W * .42) + ' ' + n(H * .33) + 'L' + n(W * .66) + ' ' + n(H * .33), { s: ENCRE, w: 2.2, cap: 'round' });
    /* crampon avant, dents visibles sous la platine */
    h += P('M' + n(-W * .34) + ' ' + n(H * .47) + 'L' + n(-W * .34) + ' ' + n(H * .53) + 'L' + n(-W * .22) + ' ' + n(H * .47)
      + 'L' + n(-W * .1) + ' ' + n(H * .53) + 'L0 ' + n(H * .47) + 'L' + n(W * .1) + ' ' + n(H * .53)
      + 'L' + n(W * .22) + ' ' + n(H * .47) + 'L' + n(W * .34) + ' ' + n(H * .53) + 'L' + n(W * .34) + ' ' + n(H * .47) + 'Z', { f: ARDOISE, s: ENCRE, w: 1.5 });
    /* cale de montée relevée */
    h += P('M-13 ' + n(H * .66) + 'L-13 ' + n(H * .59) + 'L13 ' + n(H * .59) + 'L13 ' + n(H * .66), { s: GLACIER_C, w: 3, cap: 'round' });
    return h;
  }
  function paireRaquettes(p) {
    var H = 282, W = 54;
    return '<g transform="translate(100 60) rotate(-3 0 ' + H + ')">' + uneRaquette(H, W, p.corps) + '</g>'
      + '<g transform="translate(220 46) rotate(3 0 ' + H + ')">' + uneRaquette(H, W, p.corps2 || p.corps) + '</g>'
      + EL(160, 380, 94, 8, { f: ENCRE, op: .07 });
  }

  /* =======================================================================
     Le catalogue des dessins
     ======================================================================= */
  function corps(id) {
    switch (id) {
      case 'brise': return paireSkis({ hT: 19, hW: 12.5, hA: 17, corps: GLACIER_P, corps2: '#C2DDE0', bande: GLACIER, trait: ENCRE, num: '76' });
      case 'arolle': return paireSkis({ hT: 21, hW: 14, hA: 18.5, corps: GLACIER, corps2: '#0A5B66', bande: '#07343A', trait: NEIGE, num: '84' });
      case 'serac': return paireSkis({ hT: 24, hW: 17, hA: 21, corps: BISTRE, corps2: '#86481F', bande: '#5C2F12', trait: NEIGE, num: '96' });
      case 'vire': return paireSkis({ hT: 21.5, hW: 14.8, hA: 18.5, corps: '#2A383C', corps2: '#1A2C30', bande: GLACIER, trait: NEIGE, num: '88', inserts: true, peau: true });
      case 'aplomb': return chaussure({ col: GLACIER, coq: '#DCE6E7', flex: '70' });
      case 'etrier': return chaussure({ col: '#1A2C30', coq: '#B9C7C9', flex: '110' });
      case 'cheminee': return chaussure({ col: BISTRE, coq: '#D9C6B4', marche: true });
      case 'aiguille': return paireBatons({ rondelle: GLACIER_P, sangle: GLACIER, tube: GRIS });
      case 'sente': return paireBatons({ cork: true, teles: true, grande: true, rondelle: BISTRE_P, sangle: BISTRE, tube: GRIS_F });
      case 'dome': return casque();
      case 'trilogie': return securite();
      case 'combe': return sac();
      case 'empreinte': return paireRaquettes({ corps: GLACIER, corps2: '#0A5B66' });
      default: return '';
    }
  }
  var cache = {};
  NV.dessin = function (id, o) {
    o = o || {};
    if (cache[id] === undefined) cache[id] = corps(id);
    var acces = o.titre ? ' role="img" aria-label="' + String(o.titre).replace(/"/g, '&quot;') + '"' : ' aria-hidden="true"';
    return '<svg class="objet' + (o.cls ? ' ' + o.cls : '') + '" viewBox="0 0 320 400"' + acces + ' focusable="false">'
      + '<g stroke-linejoin="round" stroke-linecap="round">' + cache[id] + '</g></svg>';
  };

  /* =======================================================================
     LE RELIEF : courbes de niveau fermées autour d'un sommet
     ======================================================================= */
  function boucle(cx, cy, r, aplat, g, amp) {
    var N = 30, pts = [], i, a, rr, R = bruit(g), ph = [R() * 6.28, R() * 6.28, R() * 6.28];
    for (i = 0; i < N; i++) {
      a = i / N * Math.PI * 2;
      rr = r * (1 + amp * (.6 * Math.sin(3 * a + ph[0]) + .3 * Math.sin(5 * a + ph[1]) + .18 * Math.sin(8 * a + ph[2])));
      pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * aplat]);
    }
    var d = 'M' + n(pts[0][0]) + ' ' + n(pts[0][1]), k, p0, p1, p2, p3, c1, c2;
    for (i = 0; i < N; i++) {
      p0 = pts[(i - 1 + N) % N]; p1 = pts[i]; p2 = pts[(i + 1) % N]; p3 = pts[(i + 2) % N];
      c1 = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
      c2 = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
      d += 'C' + n(c1[0]) + ' ' + n(c1[1]) + ' ' + n(c2[0]) + ' ' + n(c2[1]) + ' ' + n(p2[0]) + ' ' + n(p2[1]);
      k = 0;
    }
    return d + 'Z';
  }
  /* Carte topographique : deux sommets, leurs courbes, la crête et le point coté. */
  NV.topo = function (o) {
    o = o || {};
    var h = '', i, d, cl;
    var A = { x: 950, y: 300, r: 282, g: 7 }, B = { x: 330, y: 414, r: 136, g: 23 };
    h += '<g class="topo__fond">';
    h += P(boucle(A.x, A.y, A.r * 1.02, .78, A.g, .1), { f: GLACIER_P, op: .55 });
    h += P(boucle(B.x, B.y, B.r * 1.02, .8, B.g, .12), { f: GLACIER_P, op: .4 });
    h += '</g>';
    for (i = 0; i < 9; i++) {
      d = boucle(A.x, A.y - i * 8, A.r * (1 - i * .105), .78 - i * .005, A.g, .1 - i * .006);
      cl = 'topo__c' + (i % 5 === 4 ? ' topo__c--maitre' : '');
      h += '<path class="' + cl + '" style="--i:' + i + '" pathLength="1" d="' + d + '" fill="none"/>';
    }
    for (i = 0; i < 6; i++) {
      d = boucle(B.x, B.y - i * 7, B.r * (1 - i * .15), .8 - i * .006, B.g, .12 - i * .008);
      cl = 'topo__c' + (i % 5 === 4 ? ' topo__c--maitre' : '');
      h += '<path class="' + cl + '" style="--i:' + (i + 3) + '" pathLength="1" d="' + d + '" fill="none"/>';
    }
    h += '<g class="topo__tard">';
    /* la crête qui relie les deux sommets */
    h += '<path class="topo__crete" d="M' + n(B.x + 22) + ' ' + n(B.y - 40) + 'C470 326 600 290 ' + n(A.x - 48) + ' ' + n(A.y - 76) + '" fill="none"/>';
    /* l\u2019itinéraire tracé en pointillé */
    h += '<path class="topo__route" d="M70 510C260 500 400 470 540 452C690 432 790 364 912 272" fill="none"/>';
    h += '</g>';
    /* points cotés */
    h += '<g class="topo__cote"><path d="M' + n(A.x) + ' ' + n(A.y - 84) + 'l9 15h-18Z"/>'
      + '<text x="' + n(A.x + 20) + '" y="' + n(A.y - 70) + '">2 936</text></g>';
    h += '<g class="topo__cote"><path d="M' + n(B.x) + ' ' + n(B.y - 44) + 'l8 13h-16Z"/>'
      + '<text x="' + n(B.x + 18) + '" y="' + n(B.y - 32) + '">2 184</text></g>';
    return '<svg class="topo" viewBox="0 0 1400 560" aria-hidden="true" focusable="false" preserveAspectRatio="xMidYMid meet">' + h + '</svg>';
  };

  /* Bandeau de courbes de niveau, pour séparer deux sections. */
  NV.courbes = function (nb, g) {
    var h = '', i, j, R = bruit(g || 11), ph = [], d, y;
    nb = nb || 7;
    for (j = 0; j < 4; j++) ph.push(R() * 6.28);
    for (i = 0; i < nb; i++) {
      y = 20 + i * (120 / nb);
      d = 'M0 ' + n(y + 40);
      for (j = 0; j <= 24; j++) {
        d += 'L' + n(j * 50) + ' ' + n(y + 26 * Math.sin(j / 24 * 3.6 + ph[0] + i * .1) + 10 * Math.sin(j / 24 * 7.1 + ph[1]) + i * 2);
      }
      h += '<path class="courbes__l" style="--i:' + i + '" pathLength="1" d="' + d + '" fill="none"/>';
    }
    return '<svg class="courbes" viewBox="0 0 1200 170" aria-hidden="true" focusable="false" preserveAspectRatio="none">' + h + '</svg>';
  };

  /* Profil de pente avec le niveau marqué, pour les pictogrammes de niveau. */
  NV.pente = function (niv) {
    var d = niv === 1 ? 'M2 20C8 20 14 17 20 11' : niv === 2 ? 'M2 20C9 20 15 15 20 5' : 'M2 20C10 20 15 12 20 2';
    return '<svg class="picto" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + d + '"/>'
      + '<path d="M2 20h20" opacity=".4"/>' + (niv > 1 ? '<circle cx="20" cy="' + (niv === 2 ? 5 : 2) + '" r="1.6" fill="currentColor" stroke="none"/>' : '') + '</svg>';
  };

  /* ---------- Pictogrammes ---------- */
  var PICTOS = {
    fleche: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    retour: '<path d="M20 12H5M11 6l-6 6 6 6"/>',
    haut: '<path d="M12 19V5M6 11l6-6 6 6"/>',
    croix: '<path d="M5 5l14 14M19 5L5 19"/>',
    coche: '<path d="M4.5 12.5l4.8 4.8L19.5 7"/>',
    plus: '<path d="M4 12h16M12 4v16"/>',
    moins: '<path d="M4 12h16"/>',
    calendrier: '<rect x="3.5" y="5.5" width="17" height="15" rx="2"/><path d="M3.5 10h17M8 3.5v4M16 3.5v4"/><path d="M7.5 13.5h3v3h-3z" fill="currentColor" stroke="none" opacity=".5"/>',
    horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5l3.5 2"/>',
    camion: '<path d="M2.5 6.5h11v10h-11zM13.5 10h4l3 3.2v3.3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17" cy="17.5" r="1.8"/>',
    atelier: '<path d="M3 10.5L12 4l9 6.5V20H3z"/><path d="M9 20v-6h6v6"/>',
    ski: '<path d="M5 20.5h14"/><path d="M8.5 20.5L6.5 5.5a1.5 1.5 0 0 1 3-.2l1.8 15.2M15.5 20.5l2-15a1.5 1.5 0 0 0-3-.2l-1.8 15.2"/>',
    rando: '<path d="M3 20.5h18"/><path d="M6 20.5l3-13.5 4 8 2-4 3 9.5"/><circle cx="17.5" cy="4.5" r="1.6"/>',
    raquette: '<path d="M12 3.5c4 0 6.5 3 6.5 6.5 0 4-3 6-4 10.5h-5c-1-4.5-4-6.5-4-10.5C5.5 6.5 8 3.5 12 3.5z"/><path d="M6.4 9h11.2M7 13h10M9 17h6M12 4v16"/>',
    personne: '<circle cx="12" cy="7.5" r="3.5"/><path d="M4.5 20.5c0-4.2 3.4-6.5 7.5-6.5s7.5 2.3 7.5 6.5"/>',
    groupe: '<circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.8 3-6 6.5-6s6.5 2.2 6.5 6"/><path d="M16 5.4a3.2 3.2 0 0 1 0 5.2M18 14.4c2.2.8 3.5 2.6 3.5 5.6"/>',
    regle: '<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v4M10 8v3M13.5 8v4M17 8v3"/>',
    bouclier: '<path d="M12 3.2l7 2.6v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9v-6z"/><path d="M8.8 12l2.2 2.2L15.4 10"/>',
    carte: '<rect x="2.5" y="5.5" width="19" height="13" rx="2"/><path d="M2.5 10h19M6 14.5h4"/>',
    outil: '<path d="M14.5 3.5a5 5 0 0 0-5.8 6.6L3.5 15.4a2 2 0 1 0 2.8 2.8l5.3-5.2a5 5 0 0 0 6.6-5.8l-3 3-2.5-2.5z"/>',
    neige: '<path d="M12 3v18M4.2 7.5l15.6 9M19.8 7.5l-15.6 9"/><path d="M12 7l-2.2-2M12 7l2.2-2M12 17l-2.2 2M12 17l2.2 2"/>',
    info: '<circle cx="12" cy="12" r="8.5"/><path d="M12 11v5.5M12 7.8v.6"/>',
    alerte: '<path d="M12 4.2l8.5 15H3.5z"/><path d="M12 10v4M12 16.6v.6"/>',
    euro: '<path d="M17.5 6.5a6.5 6.5 0 1 0 0 11M5.5 10h7M5.5 13.5h7"/>',
    sac: '<path d="M6 8.5h12l1 11H5z"/><path d="M9 8.5V6a3 3 0 0 1 6 0v2.5"/>',
    lien: '<path d="M10 14a4.2 4.2 0 0 0 6 0l3-3a4.2 4.2 0 0 0-6-6l-1.2 1.2M14 10a4.2 4.2 0 0 0-6 0l-3 3a4.2 4.2 0 0 0 6 6l1.2-1.2"/>'
  };
  NV.picto = function (nom, cls) {
    return '<svg class="picto' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (PICTOS[nom] || '') + '</svg>';
  };
  NV.pictoActivite = function (id) { return NV.picto(id === 'ski' ? 'ski' : id === 'rando' ? 'rando' : 'raquette'); };
})();
