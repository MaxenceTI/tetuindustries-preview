/* =========================================================================
   Cire et Sel : tout ce qui se voit est dessiné ici
   Pots en grès, flammes, coffret, pyramides olfactives, pictogrammes.
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS;
  var esc = CS.esc;
  var D = CS.dessin = {};

  /* ---------- Couleurs ---------- */
  function rvb(hex) { var n = parseInt(hex.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function versHex(c) { return '#' + c.map(function (v) { v = Math.max(0, Math.min(255, Math.round(v))); return (v < 16 ? '0' : '') + v.toString(16); }).join(''); }
  function mele(a, b, t) { a = rvb(a); b = rvb(b); return versHex([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]); }
  D.clair = function (c, t) { return mele(c, '#FFF4E2', t); };
  D.sombre = function (c, t) { return mele(c, '#120A0D', t); };
  function r(n) { return Math.round(n * 100) / 100; }

  var ENCRE = '#2A1B20', PAPIER = '#F2E8D6', TERRE = '#C6B59C', CIRE = '#E7DAC0';
  var DIM = { 120: { w: 62, h: 64 }, 220: { w: 78, h: 80 }, 400: { w: 104, h: 88 } };
  D.DIM = DIM;

  /* ---------- Définitions partagées (dégradés), injectées une fois ---------- */
  D.defs = function () {
    return '<svg class="cs-defs" width="0" height="0" aria-hidden="true" focusable="false"><defs>' +
      '<linearGradient id="cs-vol" x1="0" x2="1" y1="0" y2="0">' +
        '<stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".15" stop-color="#000" stop-opacity=".14"/>' +
        '<stop offset=".34" stop-color="#FFF3DC" stop-opacity=".16"/><stop offset=".52" stop-color="#FFF3DC" stop-opacity="0"/>' +
        '<stop offset=".8" stop-color="#000" stop-opacity=".16"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>' +
      '<linearGradient id="cs-jour" x1="0" x2="0" y1="0" y2="1">' +
        '<stop offset="0" stop-color="#FFC987" stop-opacity=".36"/><stop offset=".5" stop-color="#FFB25E" stop-opacity=".08"/><stop offset="1" stop-color="#FFB25E" stop-opacity="0"/></linearGradient>' +
      '<radialGradient id="cs-cire-a" cx=".5" cy=".5" r=".5">' +
        '<stop offset="0" stop-color="#FFF6D9"/><stop offset=".45" stop-color="#FFE3A6"/><stop offset="1" stop-color="#E9C98C"/></radialGradient>' +
      '<linearGradient id="cs-flamme" x1="0" x2="0" y1="1" y2="0">' +
        '<stop offset="0" stop-color="#F58A2E"/><stop offset=".3" stop-color="#FFB449"/><stop offset=".75" stop-color="#FFDD8F"/><stop offset="1" stop-color="#FFF2C9"/></linearGradient>' +
      '<radialGradient id="cs-halo" cx=".5" cy=".5" r=".5">' +
        '<stop offset="0" stop-color="#FFC56E" stop-opacity=".7"/><stop offset=".4" stop-color="#FFA94A" stop-opacity=".24"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient>' +
      '<radialGradient id="cs-reflet" cx=".5" cy=".5" r=".5">' +
        '<stop offset="0" stop-color="#FFB661" stop-opacity=".34"/><stop offset="1" stop-color="#FFB661" stop-opacity="0"/></radialGradient>' +
      '</defs></svg>';
  };

  /* ---------- Un pot (ou une recharge), dessiné autour de cx, posé sur base ---------- */
  function flamme(x, y, i) {
    return '<g transform="translate(' + r(x) + ' ' + r(y) + ')">' +
      '<circle class="b-lueur" cx="0" cy="-13" r="22" fill="url(#cs-halo)"/>' +
      '<g class="b-flamme" style="animation-delay:' + (-(i * 1.37 + (x % 7) * 0.31)).toFixed(2) + 's">' +
        '<path d="M0 3C-7.6 1-7-11 0-30C7-11 7.6 1 0 3Z" fill="url(#cs-flamme)"/>' +
        '<path d="M0 1.6C-3.7 0-3.4-7 0-17C3.4-7 3.7 0 0 1.6Z" fill="#FFF9E6" opacity=".92"/>' +
        '<ellipse cx="0" cy="-.4" rx="3.1" ry="2.4" fill="#5E8BFF" opacity=".32"/>' +
      '</g></g>';
  }

  function pot(b, o) {
    var d = DIM[o.taille] || DIM[220];
    var rech = !!o.recharge;
    var w = rech ? d.w - 12 : d.w, h = rech ? d.h - 12 : d.h;
    var cx = o.cx, base = o.base, x0 = cx - w / 2, x1 = cx + w / 2, yT = base - h, ry = w * 0.085;
    var c = b.couleur, k = Math.min(d.w / 78, d.h / 80);
    var meches = (CS.formats[o.taille] || {}).meches === 2 ? [-w * 0.17, w * 0.17] : [0];
    var corps = 'M' + r(x0) + ' ' + r(yT) + 'L' + r(x0) + ' ' + r(base - 7) + 'Q' + r(x0) + ' ' + r(base) + ' ' + r(x0 + 8) + ' ' + r(base + 0.8) +
      'Q' + r(cx) + ' ' + r(base + 3.6) + ' ' + r(x1 - 8) + ' ' + r(base + 0.8) + 'Q' + r(x1) + ' ' + r(base) + ' ' + r(x1) + ' ' + r(base - 7) + 'L' + r(x1) + ' ' + r(yT) + 'Z';
    var s = '';

    if (!o.sansOmbre) {
      s += '<ellipse cx="' + cx + '" cy="' + r(base + 1.5) + '" rx="' + r(w * 0.62) + '" ry="5" fill="#000" opacity=".42"/>';
      if (o.flammes) s += '<ellipse class="b-lum" cx="' + cx + '" cy="' + r(base + 3) + '" rx="' + r(Math.min(w * 0.92, w / 2 + 13)) + '" ry="7.5" fill="url(#cs-reflet)"/>';
    }

    if (rech) {
      /* Recharge : pain de cire nu, ceinturé d'un papier à la couleur de la senteur */
      var ya = yT + h * 0.3, yb = yT + h * 0.76, cb = ry * 1.1;
      s += '<path d="' + corps + '" fill="' + CIRE + '"/>';
      s += '<path d="M' + r(x0) + ' ' + r(ya) + 'Q' + cx + ' ' + r(ya + cb) + ' ' + r(x1) + ' ' + r(ya) + 'L' + r(x1) + ' ' + r(yb) + 'Q' + cx + ' ' + r(yb + cb) + ' ' + r(x0) + ' ' + r(yb) + 'Z" fill="' + c + '"/>';
      if (o.detail !== false) {
        var ym = (ya + yb) / 2 + cb / 2;
        s += '<text x="' + cx + '" y="' + r(ym - 4.5 * k) + '" text-anchor="middle" class="et-marque" font-size="' + r(3 * k) + '" letter-spacing="' + r(0.7 * k) + '" fill="' + PAPIER + '">RECHARGE</text>';
        s += '<text x="' + cx + '" y="' + r(ym + 4.6 * k) + '" text-anchor="middle" class="et-nom" font-size="' + r(8 * k) + '" fill="' + PAPIER + '">' + esc(b.nom) + '</text>';
      }
      s += '<path d="' + corps + '" fill="url(#cs-vol)"/>';
      if (o.flammes) s += '<path class="b-lum" d="' + corps + '" fill="url(#cs-jour)"/>';
      s += '<ellipse cx="' + cx + '" cy="' + r(yT) + '" rx="' + r(w / 2) + '" ry="' + r(ry) + '" fill="#F3E8D2"/>';
      if (o.flammes) s += '<ellipse class="b-lum" cx="' + cx + '" cy="' + r(yT) + '" rx="' + r(w / 2 - 1.5) + '" ry="' + r(ry - 0.8) + '" fill="url(#cs-cire-a)"/>';
    } else {
      /* Pot en grès : émail à la couleur de la senteur, pied laissé brut */
      var yf = base - h * 0.13, cf = ry * 0.9;
      s += '<path d="' + corps + '" fill="' + c + '"/>';
      s += '<path d="M' + r(x0) + ' ' + r(yf) + 'Q' + cx + ' ' + r(yf + cf) + ' ' + r(x1) + ' ' + r(yf) + 'L' + r(x1) + ' ' + r(base - 7) + 'Q' + r(x1) + ' ' + r(base) + ' ' + r(x1 - 8) + ' ' + r(base + 0.8) +
        'Q' + cx + ' ' + r(base + 3.6) + ' ' + r(x0 + 8) + ' ' + r(base + 0.8) + 'Q' + r(x0) + ' ' + r(base) + ' ' + r(x0) + ' ' + r(base - 7) + 'Z" fill="' + TERRE + '"/>';
      s += '<path d="M' + r(x0) + ' ' + r(yf) + 'Q' + cx + ' ' + r(yf + cf) + ' ' + r(x1) + ' ' + r(yf) + '" fill="none" stroke="#000" stroke-opacity=".28" stroke-width=".7"/>';

      /* Étiquette */
      var lw = w * 0.6, lh = h * (o.etiquetteHaute ? 0.42 : 0.5), ly = yT + h * (o.etiquetteHaute ? 0.2 : 0.25), lx = cx - lw / 2;
      s += '<rect x="' + r(lx) + '" y="' + r(ly) + '" width="' + r(lw) + '" height="' + r(lh) + '" rx=".8" fill="' + PAPIER + '"/>';
      if (o.detail === false) {
        s += '<rect x="' + r(cx - lw * 0.28) + '" y="' + r(ly + lh * 0.36) + '" width="' + r(lw * 0.56) + '" height="' + r(lh * 0.1) + '" fill="' + ENCRE + '" opacity=".75"/>';
        s += '<rect x="' + r(cx - lw * 0.18) + '" y="' + r(ly + lh * 0.58) + '" width="' + r(lw * 0.36) + '" height="' + r(lh * 0.07) + '" fill="' + ENCRE + '" opacity=".45"/>';
      } else {
        var haut = o.etiquetteHaute, cy = ly + lh * (haut ? 0.6 : 0.585);
        s += '<text x="' + cx + '" y="' + r(ly + (haut ? 5.6 : 6.4) * k) + '" text-anchor="middle" class="et-marque" font-size="' + r(3 * k) + '" letter-spacing="' + r(0.75 * k) + '" fill="' + ENCRE + '">CIRE ET SEL</text>';
        s += '<path d="M' + r(cx - 5 * k) + ' ' + r(ly + (haut ? 7.6 : 8.9) * k) + 'h' + r(10 * k) + '" stroke="' + c + '" stroke-width="' + r(0.9 * k) + '"/>';
        if (b.lignes.length > 1) {
          s += '<text x="' + cx + '" y="' + r(cy - 1.2 * k) + '" text-anchor="middle" class="et-nom" font-size="' + r(8.4 * k) + '" fill="' + ENCRE + '">' + esc(b.lignes[0]) + '</text>';
          s += '<text x="' + cx + '" y="' + r(cy + 7 * k) + '" text-anchor="middle" class="et-nom" font-size="' + r(8.4 * k) + '" fill="' + ENCRE + '">' + esc(b.lignes[1]) + '</text>';
        } else {
          s += '<text x="' + cx + '" y="' + r(cy + 3.4 * k) + '" text-anchor="middle" class="et-nom" font-size="' + r(9.6 * k) + '" fill="' + ENCRE + '">' + esc(b.lignes[0]) + '</text>';
        }
        if (!haut) s += '<text x="' + cx + '" y="' + r(ly + lh - 3.3 * k) + '" text-anchor="middle" class="et-marque" font-size="' + r(2.7 * k) + '" letter-spacing="' + r(0.5 * k) + '" fill="' + ENCRE + '" opacity=".78">N° ' + b.n + ' · ' + o.taille + ' G</text>';
      }

      s += '<path d="' + corps + '" fill="url(#cs-vol)"/>';
      if (o.flammes) s += '<path class="b-lum" d="' + corps + '" fill="url(#cs-jour)"/>';
      /* Bord, intérieur, surface de cire */
      s += '<ellipse cx="' + cx + '" cy="' + r(yT) + '" rx="' + r(w / 2) + '" ry="' + r(ry) + '" fill="' + D.clair(c, 0.26) + '"/>';
      s += '<ellipse cx="' + cx + '" cy="' + r(yT + 0.5) + '" rx="' + r(w / 2 - 3) + '" ry="' + r(ry - 1.4) + '" fill="' + D.sombre(c, 0.58) + '"/>';
      s += '<ellipse cx="' + cx + '" cy="' + r(yT + 1.7) + '" rx="' + r(w / 2 - 4.4) + '" ry="' + r(ry - 2.3) + '" fill="' + CIRE + '"/>';
      if (o.flammes) s += '<ellipse class="b-lum" cx="' + cx + '" cy="' + r(yT + 1.7) + '" rx="' + r(w / 2 - 4.4) + '" ry="' + r(ry - 2.3) + '" fill="url(#cs-cire-a)"/>';
    }

    /* Mèches et flammes */
    meches.forEach(function (dx, i) {
      var mx = cx + dx, my = yT + (rech ? 0 : 1.6);
      s += '<path d="M' + r(mx) + ' ' + r(my) + 'q.9-3.4 0-7.4" fill="none" stroke="#2B1D16" stroke-width="1.5" stroke-linecap="round"/>';
    });
    if (o.flammes) {
      s += '<g class="b-flammes">';
      meches.forEach(function (dx, i) { s += flamme(cx + dx, yT + (rech ? 0 : 1.6) - 6.2, i + b.n); });
      s += '</g>';
    }
    return { svg: s, yT: yT, w: w, h: h };
  }

  /* ---------- Une bougie seule ----------
     o.taille 120|220|400, o.allumee, o.recharge, o.detail (false : étiquette muette),
     o.cadre 'plein' (même cadre pour toutes les tailles) | 'serre' | 'pot' (sans place pour la flamme) */
  D.bougie = function (b, o) {
    o = o || {};
    var taille = o.taille || 220, cadre = o.cadre || 'plein';
    var flammes = cadre !== 'pot';
    var p = pot(b, { cx: 70, base: 206, taille: taille, recharge: o.recharge, detail: o.detail, flammes: flammes, sansOmbre: cadre === 'pot' });
    var vx = 0, vy = 68, vw = 140, vh = 150;
    if (cadre === 'serre') { vx = 70 - p.w / 2 - 14; vw = p.w + 28; vy = p.yT - 42; vh = 218 - vy; }
    if (cadre === 'pot') { vx = 70 - p.w / 2 - 3; vw = p.w + 6; vy = p.yT - 12; vh = 212 - vy; }
    var fy = ((p.yT - 20) - vy) / vh * 100;
    var titre = o.titre ? ' role="img" aria-label="' + esc(o.titre) + '"' : ' aria-hidden="true"';
    return '<span class="bougie' + (flammes ? '' : ' bougie--pot') + (o.allumee && flammes ? ' est-allumee' : '') + (o.classe ? ' ' + o.classe : '') + '" style="--fy:' + r(fy) + '%;--c:' + b.couleur + '">' +
      '<svg viewBox="' + r(vx) + ' ' + r(vy) + ' ' + r(vw) + ' ' + r(vh) + '"' + titre + ' focusable="false">' + p.svg + '</svg></span>';
  };

  /* ---------- Le coffret de trois ---------- */
  var SLOTS = [104, 200, 296];
  D.coffret = function (e) {
    e = e || {};
    var format = e.format === 220 ? 220 : 120;
    var noir = e.boite === 'noir';
    var soie = (CS.soies[e.soie] || CS.soies.sel).c;
    var ech = format === 220 ? 1.08 : 1.2;
    var face = noir ? '#1E1619' : '#B9936B', fond = noir ? '#0F0A0C' : '#8E6C49', cote = noir ? '#171012' : '#7E5F40', arete = noir ? '#4A3A33' : '#D3B38D';
    var s = '<svg class="coffret-svg" viewBox="0 72 400 164" ' + (e.titre ? 'role="img" aria-label="' + esc(e.titre) + '"' : 'aria-hidden="true"') + ' focusable="false">';
    s += '<ellipse cx="200" cy="223" rx="192" ry="9" fill="#000" opacity=".45"/>';
    /* fond et flancs intérieurs */
    s += '<rect x="30" y="84" width="340" height="132" fill="' + fond + '"/>';
    s += '<path d="M30 84L46 96V216H30Z" fill="' + cote + '"/><path d="M370 84L354 96V216H370Z" fill="' + cote + '"/>';
    if (noir) s += '<path d="M30 216V84H370V216" fill="none" stroke="#B98C5E" stroke-opacity=".55" stroke-width="1"/>';
    else s += '<path d="M30 84H370" stroke="' + arete + '" stroke-width="1.4"/>';
    /* papier de soie, derrière les pots */
    s += '<g class="coffret-soie">';
    s += '<path d="M46 216V126L60 108L76 124L94 100L118 120L140 104L162 122L184 98L206 118L228 102L252 122L272 100L296 118L318 104L338 122L354 106V216Z" fill="' + soie + '"/>';
    s += '<path d="M60 108L76 124L66 160ZM140 104L162 122L150 168ZM228 102L252 122L238 164ZM318 104L338 122L330 158Z" fill="#fff" opacity=".2"/>';
    s += '<path d="M94 100L118 120L100 170ZM184 98L206 118L190 166ZM272 100L296 118L280 168ZM46 126L60 108L56 170Z" fill="#000" opacity=".14"/>';
    s += '</g>';
    /* les trois emplacements */
    (e.bougies || [null, null, null]).forEach(function (id, i) {
      var cx = SLOTS[i], b = id && CS.parId[id];
      var d = DIM[format], w = d.w * ech, h = d.h * ech, yT = 204 - h;
      if (b) {
        var p = pot(b, { cx: 70, base: 206, taille: format, etiquetteHaute: true, sansOmbre: true });
        s += '<g transform="translate(' + cx + ' 204) scale(' + ech + ') translate(-70 -206)"><g class="coffret-pot' + (e.neuf === i ? ' est-neuf' : '') + (e.cible === i ? ' est-cible' : '') + '">' + p.svg + '</g></g>';
      } else {
        s += '<g class="coffret-vide' + (e.cible === i ? ' est-cible' : '') + '">' +
          '<path d="M' + r(cx - w / 2) + ' ' + r(yT) + 'V198Q' + r(cx - w / 2) + ' 204 ' + r(cx - w / 2 + 8) + ' 204H' + r(cx + w / 2 - 8) + 'Q' + r(cx + w / 2) + ' 204 ' + r(cx + w / 2) + ' 198V' + r(yT) + 'Z" fill="#1B1317" fill-opacity=".5" stroke="#F4EADB" stroke-opacity=".75" stroke-width="1.2" stroke-dasharray="4 4"/>' +
          '<text x="' + cx + '" y="' + r(yT + 30) + '" text-anchor="middle" class="et-nom" font-size="22" fill="#F4EADB" fill-opacity=".95">' + (i + 1) + '</text></g>';
      }
    });
    /* papier de soie, devant */
    s += '<path d="M48 180L56 152L68 180ZM144 180L152 150L162 180ZM238 180L250 146L260 180ZM336 180L346 152L356 180Z" fill="' + soie + '"/>';
    s += '<path d="M56 152L68 180H60ZM152 150L162 180H155ZM250 146L260 180H252ZM346 152L356 180H349Z" fill="#000" opacity=".14"/>';
    /* face avant */
    s += '<rect x="22" y="176" width="356" height="44" rx="1.5" fill="' + face + '"/>';
    s += '<rect x="22" y="176" width="356" height="3" fill="' + arete + '"/>';
    if (noir) {
      s += '<rect x="22.5" y="176.5" width="355" height="43" rx="1.5" fill="none" stroke="#B98C5E" stroke-opacity=".5"/>';
      s += '<text x="200" y="197" text-anchor="middle" class="et-marque" font-size="6.4" letter-spacing="2.6" fill="#C79A6B">CIRE ET SEL</text>';
      s += '<text x="200" y="210.5" text-anchor="middle" class="et-nom" font-size="10.5" fill="#C79A6B">Coffret de trois</text>';
    } else {
      s += '<path d="M22 190h356M22 204h356" stroke="#000" stroke-opacity=".05" stroke-width="5"/>';
      s += '<rect x="140" y="184" width="120" height="29" rx="1" fill="' + PAPIER + '"/>';
      s += '<text x="200" y="195.6" text-anchor="middle" class="et-marque" font-size="5.6" letter-spacing="2.2" fill="' + ENCRE + '">CIRE ET SEL</text>';
      s += '<text x="200" y="207.6" text-anchor="middle" class="et-nom" font-size="10" fill="' + ENCRE + '">Coffret de trois</text>';
    }
    s += '</svg>';
    return s;
  };
  D.SLOTS = SLOTS;

  /* ---------- Pyramide olfactive ---------- */
  D.pyramide = function (b) {
    function demi(y) { return (y - 4) / 142 * 56; }
    function bande(y0, y1, f) {
      var a = demi(y0), c = demi(y1);
      return '<path d="M' + r(60 - a) + ' ' + y0 + 'H' + r(60 + a) + 'L' + r(60 + c) + ' ' + y1 + 'H' + r(60 - c) + 'Z" fill="' + f + '"/>';
    }
    return '<svg class="pyramide__svg" viewBox="0 0 120 150" preserveAspectRatio="none" aria-hidden="true" focusable="false">' +
      bande(4, 49, D.clair(b.couleur, 0.5)) + bande(53, 97, b.couleur) + bande(101, 146, D.sombre(b.couleur, 0.42)) + '</svg>';
  };
  D.pyramideBloc = function (b) {
    function etage(cl, nom, quand, notes) {
      return '<div class="pyramide__etage pyramide__etage--' + cl + '"><dt><span>' + nom + '</span><small>' + quand + '</small></dt><dd>' + esc(notes.map(function (n, i) { return i ? n.toLowerCase() : n; }).join(', ')) + '</dd></div>';
    }
    return '<div class="pyramide" style="--c:' + b.couleur + '">' + D.pyramide(b) +
      '<dl class="pyramide__notes">' +
      etage('tete', 'Tête', 'Les premières minutes', b.tete) +
      etage('coeur', 'Cœur', 'Pendant la combustion', b.coeur) +
      etage('fond', 'Fond', 'Ce qui reste dans la pièce', b.fond) +
      '</dl></div>';
  };

  /* ---------- Pictogrammes ---------- */
  var IC = {
    matin: '<path d="M3 17.5h18M7 17.5a5 5 0 0 1 10 0M12 5.5v3M5.2 9.7l2 2M18.8 9.7l-2 2"/>',
    soir: '<path d="M19.2 14.2A7.6 7.6 0 1 1 9.8 4.8a6 6 0 0 0 9.4 9.4z"/>',
    cuisine: '<path d="M4.5 10.5h15v4.5a4 4 0 0 1-4 4h-7a4 4 0 0 1-4-4zM2.5 10.5h19M9.5 7c0-1.6 1.6-1.6 1.6-3.2M13.8 7c0-1.6 1.6-1.6 1.6-3.2"/>',
    bain: '<path d="M3 12.5h18v2.5a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4zM6 12.5V6.6A2.6 2.6 0 0 1 8.6 4c1.2 0 2.1.8 2.4 1.9M7.2 19l-.9 2M16.8 19l.9 2"/>',
    fleche: '<path d="M4 12h15M13 6l6 6-6 6"/>',
    fermer: '<path d="M5 5l14 14M19 5L5 19"/>',
    plus: '<path d="M12 5v14M5 12h14"/>',
    moins: '<path d="M5 12h14"/>',
    cadenas: '<rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/>',
    coche: '<path d="M4.5 12.5l5 5 10-11"/>',
    cadeau: '<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13M12 7c-1.5-4-6-3.5-5-1 .6 1.4 3 1 5 1zM12 7c1.5-4 6-3.5 5-1-.6 1.4-3 1-5 1z"/>',
    panier: '<path d="M5 8h14l-1.2 11.5H6.2zM9 8V6.5a3 3 0 0 1 6 0V8"/>',
    horloge: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
    echange: '<path d="M4 8h14M14 4l4 4-4 4M20 16H6M10 12l-4 4 4 4"/>'
  };
  D.ic = function (nom, cl) {
    return '<svg class="ic' + (cl ? ' ' + cl : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false">' + (IC[nom] || '') + '</svg>';
  };
  D.intensite = function (n) {
    var s = '<span class="intensite" role="img" aria-label="Intensité ' + n + ' sur 5, ' + CS.intensites[n].toLowerCase() + '">';
    for (var i = 1; i <= 5; i++) s += '<i' + (i <= n ? ' class="est-plein"' : '') + '></i>';
    return s + '</span>';
  };
})();
