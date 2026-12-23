/* =========================================================================
   Brûlerie Nord : les dessins
   Sachets, étiquettes, cafetières, cachets, roue de goût. Tout est tracé
   en SVG à partir des données de la carte : aucune image n'est chargée.
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN = window.BN || {};
  var D = BN.dessin = {};
  var uid = 0;
  var ENCRE = '#1F1A17';
  var PAPIER = '#F8F1E2';

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  D.esc = esc;

  /* ---------- Pictogrammes d'interface ---------- */
  var ICO = {
    fleche: 'M4 12h15M13 6l6 6-6 6',
    retour: 'M20 12H5M11 6l-6 6 6 6',
    panier: 'M5 8h14l-1.2 11.5H6.2zM8.5 8V6.5a3.5 3.5 0 0 1 7 0V8',
    compte: 'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c1-3.6 4-5.5 7.5-5.5s6.5 1.9 7.5 5.5',
    plus: 'M12 5v14M5 12h14',
    moins: 'M5 12h14',
    croix: 'M6 6l12 12M18 6L6 18',
    coche: 'M4.5 12.5l5 5L19.5 7',
    menu: 'M4 7h16M4 12h16M4 17h16',
    calendrier: 'M4 6.5h16v13H4zM4 10.5h16M8 4v4M16 4v4',
    decaler: 'M4 12h13M13 7l5 5-5 5M20.5 5v14',
    sauter: 'M4 17c2-8 10-8 12 0M13 17h4v-4M20 19.5H4',
    echanger: 'M5 8h13M14 4l4 4-4 4M19 16H6M10 12l-4 4 4 4',
    pause: 'M9 5.5v13M15 5.5v13',
    lecture: 'M8 5.5l10 6.5-10 6.5z',
    arret: 'M6.5 6.5h11v11h-11z',
    colis: 'M3.5 8L12 3.5 20.5 8v8.5L12 21l-8.5-4.5zM3.5 8L12 12.5 20.5 8M12 12.5V21',
    flamme: 'M12 21c-3.6 0-6-2.4-6-5.6 0-3.9 3.4-5.4 3.6-9.4 2.3 1.2 3.6 3.2 3.6 5.3 1-.4 1.6-1.2 1.8-2.3 1.9 1.7 3 3.8 3 6.4 0 3.2-2.4 5.6-6 5.6z',
    tasse: 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10.5h1.5a2.5 2.5 0 0 1 0 5H16M4 21.5h13',
    horloge: 'M12 20.5a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17zM12 7.5V12l3 2'
  };
  BN.ico = function (nom, classe) {
    return '<svg class="ico' + (classe ? ' ' + classe : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + (ICO[nom] || '') + '"/></svg>';
  };

  /* ---------- Le sachet et son étiquette ---------- */
  var CORPS = 'M40 80L260 80C263 170 270 300 272 382Q273 400 256 400L44 400Q27 400 28 382C30 300 37 170 40 80Z';

  D.sachet = function (c, o) {
    o = o || {};
    var k = 'bn' + (++uid);
    var g = +o.taille || 250;
    var poids = g === 1000 ? '1 KG' : g + ' G';
    var mout = BN.mouture(o.mouture || 'grains').court.toUpperCase();
    var torref = o.torref || BN.prochaineTorref();
    var lot = BN.lot(c, torref);
    var nom = c.nom.toUpperCase();
    var corpsNom = Math.min(44, 152 / (nom.length * 0.76));
    var titre = 'Sachet ' + (c.nomLong || ('N° ' + c.n + ' ' + c.nom)) + (o.mini ? '' : ', ' + (g === 1000 ? '1 kg' : g + ' g'));
    var s = '';

    s += '<svg class="sachet' + (o.mini ? ' sachet--mini' : '') + '" viewBox="0 0 300 420" ' + (o.deco ? 'aria-hidden="true"' : 'role="img" aria-label="' + esc(titre) + '"') + ' focusable="false">';
    s += '<defs>';
    s += '<linearGradient id="' + k + 'a" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".1" stop-color="#000" stop-opacity=".08"/><stop offset=".3" stop-color="#fff" stop-opacity=".08"/><stop offset=".62" stop-color="#fff" stop-opacity=".02"/><stop offset=".9" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity=".3"/></linearGradient>';
    s += '<linearGradient id="' + k + 'b" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity="0"/><stop offset=".78" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".26"/></linearGradient>';
    if (!o.mini) s += '<path id="' + k + 'c" d="M-20.5 0a20.5 20.5 0 1 1 41 0a20.5 20.5 0 1 1-41 0"/>';
    s += '</defs>';

    /* ombre au sol */
    s += '<ellipse cx="150" cy="403" rx="124" ry="8" fill="#1F1A17" opacity=".2"/>';
    /* corps du sachet */
    s += '<path d="' + CORPS + '" fill="' + c.sac + '"/>';
    s += '<path d="' + CORPS + '" fill="url(#' + k + 'a)"/>';
    s += '<path d="' + CORPS + '" fill="url(#' + k + 'b)"/>';
    /* soufflets */
    s += '<path d="M61 86C58 180 52 300 50 398M239 86C242 180 248 300 250 398" fill="none" stroke="#000" stroke-opacity=".16" stroke-width="1.2"/>';
    s += '<path d="M64 86C61 180 55 300 53 398M236 86C239 180 245 300 247 398" fill="none" stroke="#fff" stroke-opacity=".1" stroke-width="1"/>';
    /* haut replié */
    s += '<path d="M40 84H260V93H40Z" fill="#000" opacity=".16"/>';
    s += '<path d="M36 44H264L263 85H37Z" fill="' + c.sac + '"/>';
    s += '<path d="M36 44H264L263 85H37Z" fill="url(#' + k + 'a)"/>';
    s += '<path d="M36 44H264L263 85H37Z" fill="#000" opacity=".13"/>';
    s += '<path d="M36 44H264" stroke="#fff" stroke-opacity=".22" stroke-width="1.5"/>';
    s += '<path d="M37 85H263" stroke="#000" stroke-opacity=".4" stroke-width="1.4"/>';
    /* lien de fermeture */
    s += '<path d="M22 57H278V71H22Z" fill="' + c.lien + '"/>';
    s += '<path d="M22 57H36V71H22ZM264 57H278V71H264Z" fill="#000" opacity=".22"/>';
    s += '<path d="M22 64H278" stroke="#000" stroke-opacity=".14" stroke-width="1"/>';
    s += '<path d="M22 57H278V71H22Z" fill="none" stroke="#000" stroke-opacity=".3" stroke-width=".8"/>';
    /* valve de fraîcheur */
    s += '<circle cx="150" cy="110" r="8.5" fill="#000" opacity=".2"/><circle cx="150" cy="110" r="8.5" fill="none" stroke="#fff" stroke-opacity=".18" stroke-width="1"/><circle cx="150" cy="110" r="2.6" fill="#000" opacity=".35"/>';

    /* étiquette */
    s += '<rect x="62" y="139" width="180" height="230" fill="#000" opacity=".22"/>';
    s += '<rect x="60" y="136" width="180" height="230" fill="' + PAPIER + '"/>';
    s += '<rect x="66" y="142" width="168" height="218" fill="none" stroke="' + ENCRE + '" stroke-width="1.5"/>';
    s += '<rect x="70" y="146" width="160" height="210" fill="none" stroke="' + ENCRE + '" stroke-width=".6"/>';

    if (o.mini) {
      s += '<rect x="96" y="176" width="108" height="46" rx="23" fill="' + c.accent + '"/>';
      s += '<text x="150" y="209" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="30" fill="' + PAPIER + '">' + esc(c.n) + '</text>';
      s += '<path d="M88 252H212M100 276H200M112 300H188" stroke="' + ENCRE + '" stroke-width="5" stroke-opacity=".8"/>';
      s += '</svg>';
      return s;
    }

    s += '<text x="150" y="166" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="8.6" letter-spacing="2.6" fill="' + ENCRE + '">BRÛLERIE NORD</text>';
    s += '<path d="M84 175H140M160 175H216" stroke="' + ENCRE + '" stroke-width=".8"/><path d="M150 171l4 4-4 4-4-4z" fill="' + c.accent + '"/>';
    s += '<rect x="121" y="186" width="58" height="21" rx="10.5" fill="' + c.accent + '"/>';
    s += '<text x="150" y="200.5" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="11" letter-spacing=".8" fill="' + PAPIER + '">N° ' + esc(c.n) + '</text>';
    s += '<text x="150" y="' + (241 + corpsNom * 0.34).toFixed(1) + '" text-anchor="middle" font-family="\'Playfair Display\',Georgia,serif" font-weight="900" font-size="' + corpsNom.toFixed(1) + '" letter-spacing=".5" fill="' + ENCRE + '">' + esc(nom) + '</text>';
    s += '<text x="150" y="278" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="8.2" letter-spacing="1.5" fill="' + ENCRE + '">' + esc(c.etiquette.toUpperCase()) + '</text>';
    s += '<path d="M78 288H222" stroke="' + ENCRE + '" stroke-width=".8"/>';
    for (var i = 0; i < c.notes.length; i++) {
      s += '<text x="150" y="' + (304 + i * 13.5) + '" text-anchor="middle" font-family="\'Playfair Display\',Georgia,serif" font-style="italic" font-weight="500" font-size="11.6" fill="' + ENCRE + '">' + esc(c.notes[i]) + '</text>';
    }
    s += '<path d="M78 339H222" stroke="' + ENCRE + '" stroke-width=".8"/>';
    s += '<g font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="7.8" letter-spacing=".5" fill="' + ENCRE + '">';
    s += '<text x="78" y="350.5">' + poids + '</text>';
    s += '<text x="146" y="350.5" text-anchor="middle">' + esc(mout) + '</text>';
    s += '<text x="222" y="350.5" text-anchor="end">' + esc(lot) + '</text></g>';

    /* pastille de torréfaction, datée */
    s += '<g transform="translate(224 121) rotate(13)"><g class="sachet__tampon">';
    s += '<circle r="29" fill="#000" opacity=".2" cx="1.5" cy="2"/>';
    s += '<circle r="29" fill="' + PAPIER + '"/>';
    s += '<circle r="26.5" fill="none" stroke="' + c.accent + '" stroke-width="1.2"/>';
    s += '<circle r="14.5" fill="none" stroke="' + c.accent + '" stroke-width=".7"/>';
    s += '<text font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="5.6" fill="' + c.accent + '"><textPath href="#' + k + 'c" textLength="124" lengthAdjust="spacing">TORRÉFIÉ LE ' + BN.jour(torref).toUpperCase() + ' · TOURCOING ·</textPath></text>';
    s += '<text y="3.2" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="8.4" fill="' + c.accent + '">' + BN.dateTampon(torref) + '</text>';
    s += '</g></g>';
    s += '</svg>';
    return s;
  };

  /* ---------- Les cafetières ---------- */
  var CAF = {
    grains:
      '<g transform="rotate(-28 24 35)"><ellipse class="plein" cx="24" cy="35" rx="11" ry="15.5"/><ellipse cx="24" cy="35" rx="11" ry="15.5"/><path d="M24 19.5c-4.5 5-4.5 9.5 0 15.5s4.5 10.5 0 15.5"/></g>' +
      '<g transform="rotate(26 44 27)"><ellipse class="plein" cx="44" cy="27" rx="8.5" ry="12"/><ellipse cx="44" cy="27" rx="8.5" ry="12"/><path d="M44 15c-3.5 4-3.5 7.5 0 12s3.5 8 0 12"/></g>',
    filtre:
      '<path class="plein" d="M20 46.5h24l2 8a3 3 0 0 1-3 3.5H21a3 3 0 0 1-3-3.5z"/>' +
      '<path d="M13 9h38L40 29H24z"/><path class="fin" d="M21 12.5l6.5 13M43 12.5l-6.5 13M32 12.5v13"/>' +
      '<path d="M51 11.5c6 .5 6 9-3.5 9"/>' +
      '<path d="M19 29h26M27 29v5h10v-5"/>' +
      '<path d="M26.5 34L18 54a3 3 0 0 0 3 4h22a3 3 0 0 0 3-4L37.5 34"/>' +
      '<path class="fin" d="M32 37v3"/>',
    piston:
      '<path class="plein" d="M18 37h24v17a3 3 0 0 1-3 3H21a3 3 0 0 1-3-3z"/>' +
      '<circle cx="30" cy="6.5" r="3"/><path d="M30 9.5V19"/>' +
      '<path d="M15 19h30v5H15z"/><path d="M15 21l-4.5-3.5"/>' +
      '<path d="M18 24v30a3 3 0 0 0 3 3h18a3 3 0 0 0 3-3V24"/>' +
      '<path d="M18 37h24"/><path class="fin" d="M30 24v13"/>' +
      '<path d="M42 28h6a5 5 0 0 1 5 5v12a5 5 0 0 1-5 5h-6"/>',
    italienne:
      '<path class="plein" d="M23.5 38h17L47 57H17z"/>' +
      '<path d="M30 5h4v4.5h-4z"/><path d="M19 14.5l13-5 13 5"/>' +
      '<path d="M19 14.5h26L41.5 33h-19z"/><path d="M19 14.5l-5.5 2.5 6.5 3"/>' +
      '<path d="M21.5 33h21v5h-21z"/>' +
      '<path d="M23.5 38L17 57h30l-6.5-19"/>' +
      '<path class="fin" d="M28 14.5l1.5 18.5M36 14.5L34.5 33M28.5 38L26 57M35.5 38L38 57"/>' +
      '<path d="M45 17h7.5l1 3.5L49 32h-6"/>',
    expresso:
      '<path class="plein" d="M19 45h20v4a8 8 0 0 1-8 8h-4a8 8 0 0 1-8-8z"/>' +
      '<path d="M12 6h30v8H12z"/>' +
      '<path d="M15 14h24v7a6 6 0 0 1-6 6H21a6 6 0 0 1-6-6z"/>' +
      '<path d="M39 17.5h9l10 2.5v4l-10 1.5h-9.5"/>' +
      '<path d="M24 27v4.5M30 27v4.5"/><path class="fin" d="M24 35v4M30 35v4"/>' +
      '<path d="M17 42h24v7a8 8 0 0 1-8 8h-8a8 8 0 0 1-8-8z"/><path d="M41 44.5h2.5a3.5 3.5 0 0 1 0 7H40"/>' +
      '<path d="M11 60.5h36"/>'
  };
  D.cafetiere = function (id) {
    return '<svg class="cafetiere" viewBox="0 0 64 64" aria-hidden="true" focusable="false">' + (CAF[id] || CAF.grains) + '</svg>';
  };

  /* ---------- Petite tasse (assistant) ---------- */
  D.tasse = function () {
    return '<svg class="tassette" viewBox="0 0 32 32" aria-hidden="true" focusable="false"><path class="plein" d="M6 12h16v6a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7z"/><path d="M6 12h16v6a7 7 0 0 1-7 7h-2a7 7 0 0 1-7-7zM22 14h2.5a3 3 0 0 1 0 6H21.5M4 28.5h20"/><path class="fin" d="M11 4.5c-1.5 1.5 1.5 3 0 4.5M16 4.5c-1.5 1.5 1.5 3 0 4.5"/></svg>';
  };

  /* ---------- Cachet rond ---------- */
  D.cachet = function (autour, ligne1, ligne2) {
    var k = 'bn' + (++uid);
    var s = '<svg class="cachet" viewBox="0 0 160 160" aria-hidden="true" focusable="false">';
    s += '<defs><path id="' + k + '" d="M22 80a58 58 0 1 1 116 0a58 58 0 1 1-116 0"/></defs>';
    s += '<circle cx="80" cy="80" r="76" fill="none" stroke="currentColor" stroke-width="2.5"/>';
    s += '<circle cx="80" cy="80" r="70.5" fill="none" stroke="currentColor" stroke-width="1"/>';
    s += '<circle cx="80" cy="80" r="46" fill="none" stroke="currentColor" stroke-width="1"/>';
    s += '<text font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="11" fill="currentColor"><textPath href="#' + k + '" textLength="356" lengthAdjust="spacing">' + esc(autour) + '</textPath></text>';
    s += '<text x="80" y="' + (ligne2 ? 78 : 88) + '" text-anchor="middle" font-family="\'Playfair Display\',Georgia,serif" font-weight="900" font-size="' + (ligne2 ? 24 : 28) + '" fill="currentColor">' + esc(ligne1) + '</text>';
    if (ligne2) s += '<text x="80" y="98" text-anchor="middle" font-family="\'IBM Plex Mono\',monospace" font-weight="500" font-size="10.5" letter-spacing="1.5" fill="currentColor">' + esc(ligne2) + '</text>';
    s += '</svg>';
    return s;
  };

  /* ---------- Roue de goût : trois anneaux, de 1 à 5 ---------- */
  D.roue = function (c) {
    var cx = 120, cy = 120;
    var anneaux = [
      { cle: 'corps', nom: 'Corps', r: 96, classe: 'roue__a1' },
      { cle: 'acidite', nom: 'Acidité', r: 72, classe: 'roue__a2' },
      { cle: 'douceur', nom: 'Douceur', r: 48, classe: 'roue__a3' }
    ];
    var desc = anneaux.map(function (a) { return a.nom + ' ' + c[a.cle] + ' sur 5'; }).join(', ');
    var s = '<svg class="roue" viewBox="0 0 240 240" role="img" aria-label="Profil de goût : ' + esc(desc) + '" focusable="false">';
    anneaux.forEach(function (a) {
      var d = 'M' + cx + ' ' + (cy - a.r) + 'A' + a.r + ' ' + a.r + ' 0 1 1 ' + (cx - a.r) + ' ' + cy;
      var lon = 1.5 * Math.PI * a.r;
      var val = lon * c[a.cle] / 5;
      s += '<path class="roue__piste" d="' + d + '"/>';
      s += '<path class="roue__val ' + a.classe + '" d="' + d + '" stroke-dasharray="' + val.toFixed(1) + ' ' + (lon + 4).toFixed(1) + '" style="--lon:' + val.toFixed(1) + '"/>';
      for (var i = 1; i < 5; i++) {
        var ang = (-90 + 54 * i) * Math.PI / 180;
        var x1 = cx + (a.r - 9) * Math.cos(ang), y1 = cy + (a.r - 9) * Math.sin(ang);
        var x2 = cx + (a.r + 9) * Math.cos(ang), y2 = cy + (a.r + 9) * Math.sin(ang);
        s += '<path class="roue__cran" d="M' + x1.toFixed(1) + ' ' + y1.toFixed(1) + 'L' + x2.toFixed(1) + ' ' + y2.toFixed(1) + '"/>';
      }
      s += '<text class="roue__nom" x="' + (cx - 10) + '" y="' + (cy - a.r + 4) + '" text-anchor="end">' + a.nom.toUpperCase() + ' ' + c[a.cle] + '/5</text>';
    });
    s += '<text class="roue__n" x="' + cx + '" y="' + (cy + 3) + '" text-anchor="middle">N°</text>';
    s += '<text class="roue__num" x="' + cx + '" y="' + (cy + 24) + '" text-anchor="middle">' + esc(c.n) + '</text>';
    s += '</svg>';
    return s;
  };

  /* ---------- Jauges en ligne (cartes) ---------- */
  D.jauges = function (c) {
    var l = [['Corps', c.corps], ['Acidité', c.acidite], ['Douceur', c.douceur]];
    return '<dl class="jauges">' + l.map(function (j) {
      var p = '';
      for (var i = 1; i <= 5; i++) p += '<i' + (i <= j[1] ? ' class="on"' : '') + '></i>';
      return '<div><dt>' + j[0] + '</dt><dd><span class="jauge" aria-hidden="true">' + p + '</span><span class="sr">' + j[1] + ' sur 5</span></dd></div>';
    }).join('') + '</dl>';
  };

  /* ---------- Carte café (accueil, liste, suggestions) ---------- */
  D.carteCafe = function (c) {
    var pu = BN.prixUnite(c, 250), pa = BN.prixAbo(c, 250);
    var s = '<article class="cafe" style="--c:' + c.sac + ';--a:' + c.accent + '" data-cafe="' + c.id + '">';
    s += '<div class="cafe__vis"><span class="cafe__n mono">N° ' + c.n + '</span>';
    if (c.type !== 'Origine unique') s += '<span class="cafe__type mono">' + esc(c.type) + '</span>';
    s += D.sachet(c) + '</div>';
    s += '<div class="cafe__corps">';
    s += '<h3 class="cafe__nom"><a href="produit.html?cafe=' + c.id + '">' + esc(c.nom) + '</a></h3>';
    s += '<p class="cafe__orig mono">' + esc(c.pays) + (c.type === 'Assemblage maison' ? '' : ', ' + esc(c.region)) + '</p>';
    s += '<p class="cafe__notes">' + esc(c.notes.join(', ')) + '</p>';
    s += D.jauges(c);
    s += '<div class="cafe__bas"><p class="cafe__prix"><strong>' + BN.euro(pu) + '</strong><span>les 250 g</span><em>' + BN.euro(pa) + ' en abonnement</em></p>';
    s += '<button type="button" class="btn-rond" data-ajout-rapide="' + c.id + '" aria-label="Ajouter au panier : ' + esc(c.nom) + ', 250 g en grains">' + BN.ico('plus') + '</button></div>';
    s += '</div></article>';
    return s;
  };
})();
