/* =========================================================================
   Premier Tirage : moteur de composition des affiches (SVG)
   Chaque affiche est composée sur une largeur de 1000 unités ; la hauteur
   suit le format. Tout est dessiné ici : textes, toise, ciel, relief, cadres,
   vue dans une pièce. Aucune image, aucune requête.
   ========================================================================= */
(function () {
  'use strict';
  var PT = window.PT = window.PT || {};

  /* ---------- Référentiels ---------- */
  PT.FORMATS = [
    { id: '21x30', l: 210, h: 297, nom: '21 × 29,7 cm', court: '21 × 30', prix: 29 },
    { id: '30x40', l: 300, h: 400, nom: '30 × 40 cm', court: '30 × 40', prix: 39 },
    { id: '50x70', l: 500, h: 700, nom: '50 × 70 cm', court: '50 × 70', prix: 55 },
    { id: '70x100', l: 700, h: 1000, nom: '70 × 100 cm', court: '70 × 100', prix: 79 }
  ];
  PT.CADRES = [
    { id: 'sans', nom: 'Sans cadre', detail: 'Feuille seule, roulée en tube rigide', larg: 0, jours: 0, prix: { '21x30': 0, '30x40': 0, '50x70': 0, '70x100': 0 } },
    { id: 'chene', nom: 'Chêne massif', detail: 'Baguette de 18 mm, huilée', larg: 18, jours: 3, teinte: '#C9A26B', fonce: '#A47E49', clair: '#DDBB88', prix: { '21x30': 29, '30x40': 39, '50x70': 59, '70x100': 95 } },
    { id: 'noir', nom: 'Frêne teinté noir', detail: 'Baguette de 14 mm, veinage apparent', larg: 14, jours: 3, teinte: '#222220', fonce: '#0E0E0D', clair: '#3A3A37', prix: { '21x30': 26, '30x40': 35, '50x70': 54, '70x100': 89 } }
  ];
  PT.PALETTES = [
    { id: 'encre', nom: 'Encre', papier: '#F6F2E9', encre: '#1B1B19', accent: '#C2452D' },
    { id: 'outremer', nom: 'Outremer', papier: '#F4F1E9', encre: '#1D2BA0', accent: '#1D2BA0' },
    { id: 'brique', nom: 'Brique', papier: '#F6EEE2', encre: '#9B3B22', accent: '#9B3B22' },
    { id: 'sapin', nom: 'Sapin', papier: '#EFF0E5', encre: '#1E4034', accent: '#B9822F' },
    { id: 'nuit', nom: 'Nuit', papier: '#141B3A', encre: '#F1E9D8', accent: '#DDB66B', sombre: true },
    { id: 'ardoise', nom: 'Ardoise', papier: '#2B2E30', encre: '#EDEAE2', accent: '#E69A78', sombre: true }
  ];
  PT.TYPOS = [
    { id: 'garalde', nom: 'Garalde', note: 'Newsreader', fam: 'Newsreader', w: 400, wFort: 500, ital: true, lab: 'IBM Plex Sans', labW: 500, labTrack: 0.2, serre: -0.015 },
    { id: 'didone', nom: 'Didone', note: 'Playfair Display', fam: 'Playfair Display', w: 400, wFort: 700, ital: true, lab: 'Outfit', labW: 400, labTrack: 0.22, serre: -0.01 },
    { id: 'etroite', nom: 'Étroite', note: 'Instrument Serif', fam: 'Instrument Serif', w: 400, wFort: 400, ital: true, lab: 'IBM Plex Mono', labW: 400, labTrack: 0.1, serre: -0.012 },
    { id: 'geometrique', nom: 'Géométrique', note: 'Outfit', fam: 'Outfit', w: 300, wFort: 600, wLeger: 200, ital: false, lab: 'Outfit', labW: 500, labTrack: 0.22, serre: -0.02 },
    { id: 'grotesque', nom: 'Grotesque', note: 'Space Grotesk', fam: 'Space Grotesk', w: 500, wFort: 700, wLeger: 300, ital: false, lab: 'IBM Plex Mono', labW: 400, labTrack: 0.1, serre: -0.035 }
  ];
  var REPLI = {
    'Newsreader': "'Newsreader', Georgia, serif",
    'Playfair Display': "'Playfair Display', Georgia, serif",
    'Instrument Serif': "'Instrument Serif', Georgia, serif",
    'Outfit': "'Outfit', Arial, sans-serif",
    'Space Grotesk': "'Space Grotesk', Arial, sans-serif",
    'IBM Plex Sans': "'IBM Plex Sans', Arial, sans-serif",
    'IBM Plex Mono': "'IBM Plex Mono', Consolas, monospace"
  };

  PT.TYPES = {
    naissance: {
      nom: 'Affiche de naissance', court: 'Naissance', supplement: 0,
      mises: [{ id: 'toise', nom: 'Toise' }, { id: 'fiche', nom: 'Faire-part' }, { id: 'chiffres', nom: 'Chiffres' }],
      champs: [
        { cle: 'prenom', nom: 'Prénom', type: 'text', max: 14, def: 'Louise', auto: 'off' },
        { cle: 'date', nom: 'Date de naissance', type: 'date', def: '2026-03-14', demi: true },
        { cle: 'heure', nom: 'Heure', type: 'time', def: '06:42', demi: true },
        { cle: 'lieu', nom: 'Lieu de naissance', type: 'text', max: 22, def: 'Lyon' },
        { cle: 'poids', nom: 'Poids', unite: 'g', type: 'number', min: 400, max: 6500, pas: 10, def: '3420', demi: true },
        { cle: 'taille', nom: 'Taille', unite: 'cm', type: 'number', min: 25, max: 65, pas: 0.5, def: '50', demi: true }
      ]
    },
    ciel: {
      nom: 'Carte du ciel', court: 'Ciel', supplement: 4,
      mises: [{ id: 'disque', nom: 'Disque' }, { id: 'pleine', nom: 'Pleine nuit' }, { id: 'arche', nom: 'Arche' }],
      champs: [
        { cle: 'titre', nom: 'Phrase', type: 'text', max: 36, def: 'La nuit où tout a commencé' },
        { cle: 'noms', nom: 'Prénoms ou dédicace', type: 'text', max: 28, def: 'Camille & Antoine' },
        { cle: 'date', nom: 'Date', type: 'date', def: '2025-06-14', demi: true },
        { cle: 'heure', nom: 'Heure', type: 'time', def: '21:30', demi: true },
        { cle: 'lieu', nom: 'Lieu', type: 'text', max: 24, def: 'Annecy' }
      ]
    },
    famille: {
      nom: 'Affiche des prénoms', court: 'Famille', supplement: 0,
      mises: [{ id: 'justifiee', nom: 'Justifiée' }, { id: 'colonne', nom: 'Colonne' }, { id: 'initiales', nom: 'Initiales' }],
      champs: [
        { cle: 'titre', nom: 'Titre', type: 'text', max: 22, def: 'Famille Lefèvre' },
        { cle: 'prenoms', nom: 'Prénoms', type: 'liste', max: 11, maxN: 6, def: 'Hélène|Marc|Jeanne|Léon' },
        { cle: 'mention', nom: 'Mention', type: 'text', max: 32, def: 'Ensemble depuis 2014' }
      ]
    },
    lieu: {
      nom: 'Affiche d’un lieu', court: 'Lieu', supplement: 0,
      mises: [{ id: 'relief', nom: 'Relief' }, { id: 'coordonnees', nom: 'Coordonnées' }, { id: 'mire', nom: 'Mire' }],
      champs: [
        { cle: 'nom', nom: 'Nom du lieu', type: 'text', max: 18, def: 'Annecy' },
        { cle: 'legende', nom: 'Légende', type: 'text', max: 40, def: 'Là où nous nous sommes rencontrés' },
        { cle: 'lat', nom: 'Latitude', unite: '° N', type: 'number', min: -90, max: 90, pas: 0.0001, def: '45.8992', demi: true },
        { cle: 'lon', nom: 'Longitude', unite: '° E', type: 'number', min: -180, max: 180, pas: 0.0001, def: '6.1294', demi: true },
        { cle: 'ldate', nom: 'Date ou mention', type: 'text', max: 24, def: '12 août 2019' }
      ]
    }
  };
  PT.VILLES = [
    ['Paris', 48.8566, 2.3522], ['Lyon', 45.764, 4.8357], ['Marseille', 43.2965, 5.3698], ['Bordeaux', 44.8378, -0.5792],
    ['Nantes', 47.2184, -1.5536], ['Lille', 50.6292, 3.0573], ['Strasbourg', 48.5734, 7.7521], ['Toulouse', 43.6047, 1.4442],
    ['Rennes', 48.1173, -1.6778], ['Annecy', 45.8992, 6.1294], ['Biarritz', 43.4832, -1.5586], ['Ajaccio', 41.9192, 8.7386]
  ];

  /* Les douze modèles du catalogue : un type, une mise en page, un caractère. */
  PT.MODELES = [
    { id: 'toise', type: 'naissance', mise: 'toise', nom: 'La Toise', palette: 'encre', typo: 'garalde', format: '50x70', occasions: ['naissance'],
      accroche: 'Sa taille du premier jour, graduée au centimètre et imprimée à taille réelle.', v: {} },
    { id: 'faire-part', type: 'naissance', mise: 'fiche', nom: 'Le Faire-part', palette: 'sapin', typo: 'didone', occasions: ['naissance'],
      accroche: 'Le prénom au centre, la date en italique, trois mesures sous un filet.', v: { prenom: 'Augustin', date: '2026-01-09', heure: '23:15', lieu: 'Nantes', poids: '3780', taille: '52' } },
    { id: 'chiffres', type: 'naissance', mise: 'chiffres', nom: 'Les Chiffres', palette: 'outremer', typo: 'grotesque', occasions: ['naissance', 'anniversaire'],
      accroche: 'Jour, mois, année en très grand corps. Le reste tient dans la marge.', v: { prenom: 'Maël', date: '2025-11-27', heure: '14:08', lieu: 'Rennes', poids: '3150', taille: '49' } },
    { id: 'disque', type: 'ciel', mise: 'disque', nom: 'Le Disque', palette: 'encre', typo: 'didone', occasions: ['mariage', 'anniversaire', 'naissance'],
      accroche: 'Un ciel rond, ses constellations, votre phrase en dessous.', v: {} },
    { id: 'pleine-nuit', type: 'ciel', mise: 'pleine', nom: 'La Pleine Nuit', palette: 'nuit', typo: 'garalde', occasions: ['mariage', 'anniversaire'],
      accroche: 'La nuit occupe toute la feuille, le texte s’y pose en bas de page.', v: { titre: 'Sous ce ciel, nous avons dit oui', noms: 'Inès & Gabriel', date: '2024-09-07', heure: '22:10', lieu: 'Uzès' } },
    { id: 'arche', type: 'ciel', mise: 'arche', nom: 'L’Arche', palette: 'outremer', typo: 'etroite', occasions: ['naissance', 'mariage', 'parents'],
      accroche: 'Une fenêtre en plein cintre ouverte sur la nuit d’une date.', v: { titre: 'Le ciel de ta première nuit', noms: 'Pour Rose', date: '2026-02-03', heure: '03:20', lieu: 'Bordeaux' } },
    { id: 'justifiee', type: 'famille', mise: 'justifiee', nom: 'La Justifiée', palette: 'encre', typo: 'grotesque', occasions: ['parents', 'cremaillere', 'anniversaire'],
      accroche: 'Chaque prénom occupe toute la largeur. Plus il est court, plus il est grand.', v: {} },
    { id: 'colonne', type: 'famille', mise: 'colonne', nom: 'La Colonne', palette: 'brique', typo: 'garalde', occasions: ['parents', 'mariage', 'cremaillere'],
      accroche: 'Les prénoms l’un sous l’autre, centrés, comme au générique.', v: { titre: 'Les Marchand', prenoms: 'Élise|Thomas|Colette|Basile|Suzanne', mention: 'Rue des Carmes, depuis 2019' } },
    { id: 'initiales', type: 'famille', mise: 'initiales', nom: 'Les Initiales', palette: 'ardoise', typo: 'didone', occasions: ['parents', 'cremaillere'],
      accroche: 'Une grande lettre par personne, le prénom en petites capitales.', v: { titre: 'La tribu Girard', prenoms: 'Agathe|Rémi|Ondine|Félix', mention: 'Quatre à la maison' } },
    { id: 'relief', type: 'lieu', mise: 'relief', nom: 'Le Relief', palette: 'sapin', typo: 'garalde', occasions: ['cremaillere', 'anniversaire'],
      accroche: 'Des courbes de niveau tracées autour de votre point, au centre.', v: {} },
    { id: 'coordonnees', type: 'lieu', mise: 'coordonnees', nom: 'Les Coordonnées', palette: 'encre', typo: 'geometrique', occasions: ['cremaillere', 'mariage'],
      accroche: 'Latitude et longitude en grand corps, rien d’autre.', v: { nom: 'Rue des Carmes', legende: 'Notre première adresse à deux', lat: '47.2184', lon: '-1.5536', ldate: 'Nantes, mai 2023' } },
    { id: 'mire', type: 'lieu', mise: 'mire', nom: 'La Mire', palette: 'brique', typo: 'etroite', occasions: ['mariage', 'anniversaire'],
      accroche: 'Deux axes, sept cercles, un point : exactement là.', v: { nom: 'Cap Ferret', legende: 'Là où tu as dit oui', lat: '44.6208', lon: '-1.2472', ldate: '19 juillet 2025' } }
  ];
  PT.OCCASIONS = [
    { id: 'naissance', nom: 'Naissance' }, { id: 'mariage', nom: 'Mariage' }, { id: 'anniversaire', nom: 'Anniversaire' },
    { id: 'parents', nom: 'Fête des mères et des pères' }, { id: 'cremaillere', nom: 'Crémaillère' }
  ];

  function parId(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return liste[0]; }
  PT.format = function (id) { return parId(PT.FORMATS, id || '30x40'); };
  PT.cadre = function (id) { return parId(PT.CADRES, id || 'sans'); };
  PT.palette = function (id) { return parId(PT.PALETTES, id); };
  PT.typo = function (id) { return parId(PT.TYPOS, id); };
  PT.modele = function (id) { return parId(PT.MODELES, id); };
  PT.modelePour = function (type, mise) {
    for (var i = 0; i < PT.MODELES.length; i++) if (PT.MODELES[i].type === type && PT.MODELES[i].mise === mise) return PT.MODELES[i];
    return PT.MODELES[0];
  };

  /* État complet d'une affiche à partir d'un modèle et de valeurs partielles. */
  PT.etat = function (idModele, surcharge) {
    var m = PT.modele(idModele), s = surcharge || {}, v = {}, t, i, ch;
    for (t in PT.TYPES) {
      v[t] = {};
      for (i = 0; i < PT.TYPES[t].champs.length; i++) { ch = PT.TYPES[t].champs[i]; v[t][ch.cle] = ch.def; }
    }
    for (t in m.v) v[m.type][t] = m.v[t];
    if (s.v) for (t in s.v) v[m.type][t] = s.v[t];
    return {
      type: m.type, mise: m.mise,
      palette: s.palette || m.palette, typo: s.typo || m.typo,
      format: s.format || m.format || '30x40', cadre: s.cadre || 'sans', v: v
    };
  };
  PT.prix = function (e) {
    return PT.format(e.format).prix + PT.TYPES[e.type].supplement + PT.cadre(e.cadre).prix[PT.format(e.format).id];
  };
  PT.joursAtelier = function (e) { return 2 + (e.format === '70x100' ? 1 : 0) + PT.cadre(e.cadre).jours; };

  /* ---------- Outils ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function r1(n) { return Math.round(n * 10) / 10; }
  function borne(n, a, b) { return Math.max(a, Math.min(b, n)); }
  function maj(s) { return String(s).toLocaleUpperCase('fr-FR'); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function hex(c) { c = c.replace('#', ''); return [parseInt(c.substr(0, 2), 16), parseInt(c.substr(2, 2), 16), parseInt(c.substr(4, 2), 16)]; }
  function mix(a, b, t) {
    var A = hex(a), B = hex(b), o = '#', i, n;
    for (i = 0; i < 3; i++) { n = Math.round(A[i] + (B[i] - A[i]) * t).toString(16); o += n.length < 2 ? '0' + n : n; }
    return o;
  }
  function hash(str) { var h = 2166136261, i; for (i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function alea(graine) {
    var a = graine >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  PT.util = { esc: esc, mix: mix, hash: hash, maj: maj };

  /* Mesure de texte (canvas), pour ajuster les corps au gabarit. */
  var cv = document.createElement('canvas').getContext('2d');
  function police(f, corps) { return (f.it ? 'italic ' : '') + (f.w || 400) + ' ' + corps + 'px ' + (REPLI[f.fam] || f.fam); }
  function larg(s, f, corps, approche) {
    if (!s) return 0;
    cv.font = police(f, 100);
    return cv.measureText(s).width * corps / 100 + (approche || 0) * corps * s.length;
  }
  function hCap(f, corps, temoin) {
    cv.font = police(f, 100);
    var m = cv.measureText(temoin || 'H');
    return (m.actualBoundingBoxAscent || 70) * corps / 100;
  }

  /* ---------- Dates et mesures en français ---------- */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  PT.MOIS = MOIS; PT.JOURS = JOURS;
  function lireDate(s) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s || '');
    if (!m) return null;
    var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
    if (d.getUTCMonth() !== +m[2] - 1 || +m[1] < 1000) return null;
    return { a: +m[1], m: +m[2], j: +m[3], js: d.getUTCDay(), t: d.getTime() };
  }
  function dateLongue(d) { return d ? (d.j === 1 ? '1er' : d.j) + ' ' + MOIS[d.m - 1] + ' ' + d.a : ''; }
  function heureFr(s) { var m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? (+m[1]) + ' h ' + m[2] : ''; }
  function heureDec(s) { var m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? (+m[1]) + (+m[2]) / 60 : 0; }
  function poidsFr(g) { g = parseFloat(g); return isFinite(g) && g > 0 ? (g / 1000).toFixed(3).replace('.', ',') + ' kg' : ''; }
  function tailleFr(t) { t = parseFloat(String(t).replace(',', '.')); return isFinite(t) && t > 0 ? String(Math.round(t * 10) / 10).replace('.', ',') + ' cm' : ''; }
  function coord(val, pos, neg) {
    val = parseFloat(String(val).replace(',', '.'));
    if (!isFinite(val)) return '';
    return Math.abs(val).toFixed(4).replace('.', ',') + '° ' + (val >= 0 ? pos : neg);
  }
  PT.fr = { dateLongue: function (s) { return dateLongue(lireDate(s)); }, heure: heureFr, poids: poidsFr, taille: tailleFr, coord: coord };

  var LUNES = ['Nouvelle lune', 'Premier croissant', 'Premier quartier', 'Lune gibbeuse croissante', 'Pleine lune', 'Lune gibbeuse décroissante', 'Dernier quartier', 'Dernier croissant'];
  function lune(d, heure) {
    var jj = d.t / 86400000 + 2440587.5 + (heureDec(heure) - 1) / 24;
    var age = ((jj - 2451550.1) / 29.530588853) % 1;
    if (age < 0) age += 1;
    return { f: age, nom: LUNES[Math.floor(age * 8 + 0.5) % 8] };
  }
  function glypheLune(x, y, r, f, plein, contour) {
    var decroit = f > 0.5, g = decroit ? 1 - f : f, rx = r1(r * Math.abs(Math.cos(2 * Math.PI * g)));
    var d = 'M0 ' + (-r) + 'A' + r + ' ' + r + ' 0 0 1 0 ' + r + 'A' + rx + ' ' + r + ' 0 0 ' + (g < 0.25 ? 0 : 1) + ' 0 ' + (-r) + 'Z';
    return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')' + (decroit ? ' scale(-1 1)' : '') + '"><circle r="' + r + '" fill="none" stroke="' + contour + '" stroke-width="1.1"/><path d="' + d + '" fill="' + plein + '"/></g>';
  }

  /* ---------- Ciel décoratif, tiré d'une graine ---------- */
  var cacheCiel = {}, cacheRelief = {};
  function ciel(cle) {
    if (cacheCiel[cle]) return cacheCiel[cle];
    var r = alea(hash('ciel|' + cle)), etoiles = [], voie = [], cons = [], i, k, t, d, a, essais = 0;
    for (i = 0; i < 460; i++) etoiles.push({ x: r() * 2 - 1, y: r() * 2 - 1, m: Math.pow(r(), 6) });
    a = r() * Math.PI; var dec = (r() - 0.5) * 0.5, ca = Math.cos(a), sa = Math.sin(a);
    for (i = 0; i < 420; i++) {
      t = (r() * 2 - 1) * 1.45; d = (r() + r() + r() - 1.5) * 0.2 + dec;
      voie.push({ x: ca * t - sa * d, y: sa * t + ca * d, o: 0.16 + r() * 0.3 });
    }
    while (cons.length < 9 && essais < 400) {
      essais++;
      var cx = (r() * 2 - 1) * 0.8, cy = (r() * 2 - 1) * 0.8, ok = Math.sqrt(cx * cx + cy * cy) < 0.74;
      for (k = 0; ok && k < cons.length; k++) if (Math.abs(cons[k].cx - cx) < 0.44 && Math.abs(cons[k].cy - cy) < 0.44) ok = false;
      if (!ok) continue;
      var n = 4 + Math.floor(r() * 4), pts = [{ x: cx, y: cy, m: 1 }], aretes = [], dir = r() * Math.PI * 2;
      for (k = 1; k < n; k++) {
        var src = (k > 2 && r() < 0.24) ? Math.floor(r() * (k - 1)) : k - 1;
        dir += (r() - 0.5) * 2.1;
        var lg = 0.085 + r() * 0.11;
        pts.push({ x: pts[src].x + Math.cos(dir) * lg, y: pts[src].y + Math.sin(dir) * lg, m: 0.35 + r() * 0.55 });
        aretes.push([src, k]);
      }
      cons.push({ cx: cx, cy: cy, pts: pts, aretes: aretes });
    }
    return (cacheCiel[cle] = { etoiles: etoiles, voie: voie, cons: cons });
  }

  /* dessine le ciel : centre (cx, cy), demi-côté S, test d'appartenance, zone à éviter */
  function dessineCiel(c, cle, cx, cy, S, dedans, evite, coul, Sy) {
    var s = ciel(cle), o = [], i, k, e, x, y, rad, dv = '';
    Sy = Sy || S;
    function libre(px, py, marge) {
      if (!dedans(px, py, marge || 0)) return false;
      return !(evite && px > evite[0] && px < evite[2] && py > evite[1] && py < evite[3]);
    }
    for (i = 0; i < s.voie.length; i++) {
      e = s.voie[i]; x = cx + e.x * S; y = cy + e.y * Sy;
      if (libre(x, y, 2)) dv += 'M' + r1(x) + ' ' + r1(y) + 'h.01';
    }
    if (dv) o.push('<path d="' + dv + '" stroke="' + coul.etoile + '" stroke-width="1.7" stroke-linecap="round" opacity=".3" fill="none"/>');
    var petites = '', moyennes = '';
    for (i = 0; i < s.etoiles.length; i++) {
      e = s.etoiles[i]; x = cx + e.x * S; y = cy + e.y * Sy; rad = 0.9 + e.m * 3.6;
      if (!libre(x, y, rad + 3)) continue;
      if (e.m < 0.12) petites += 'M' + r1(x) + ' ' + r1(y) + 'h.01';
      else if (e.m < 0.5) moyennes += 'M' + r1(x) + ' ' + r1(y) + 'h.01';
      else {
        o.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="' + r1(rad) + '" fill="' + coul.etoile + '"/>');
        if (e.m > 0.86) o.push(scintille(x, y, rad * 3.4, coul.etoile));
      }
    }
    if (petites) o.push('<path d="' + petites + '" stroke="' + coul.etoile + '" stroke-width="2.2" stroke-linecap="round" opacity=".7" fill="none"/>');
    if (moyennes) o.push('<path d="' + moyennes + '" stroke="' + coul.etoile + '" stroke-width="3.6" stroke-linecap="round" opacity=".9" fill="none"/>');
    for (k = 0; k < s.cons.length; k++) {
      var cn = s.cons[k], P = [], tout = true, dl = '';
      for (i = 0; i < cn.pts.length; i++) {
        x = cx + cn.pts[i].x * S; y = cy + cn.pts[i].y * Sy;
        P.push([x, y, 2.4 + cn.pts[i].m * 2.4]);
        if (!libre(x, y, 10)) tout = false;
      }
      if (!tout) continue;
      for (i = 0; i < cn.aretes.length; i++) {
        var A = P[cn.aretes[i][0]], B = P[cn.aretes[i][1]], dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy) || 1;
        var g1 = (A[2] + 6) / L, g2 = (B[2] + 6) / L;
        if (g1 + g2 < 0.9) dl += 'M' + r1(A[0] + dx * g1) + ' ' + r1(A[1] + dy * g1) + 'L' + r1(B[0] - dx * g2) + ' ' + r1(B[1] - dy * g2);
      }
      o.push('<path d="' + dl + '" stroke="' + coul.etoile + '" stroke-width="1.15" opacity=".62" fill="none"/>');
      for (i = 0; i < P.length; i++) o.push('<circle cx="' + r1(P[i][0]) + '" cy="' + r1(P[i][1]) + '" r="' + r1(P[i][2]) + '" fill="' + (i === 0 ? coul.accent : coul.etoile) + '"/>');
      o.push(scintille(P[0][0], P[0][1], 15, coul.accent));
    }
    return o.join('');
  }
  function scintille(x, y, l, coul) {
    var e = l * 0.11;
    return '<path d="M' + r1(x) + ' ' + r1(y - l) + 'L' + r1(x + e) + ' ' + r1(y - e) + 'L' + r1(x + l) + ' ' + r1(y) + 'L' + r1(x + e) + ' ' + r1(y + e) + 'L' + r1(x) + ' ' + r1(y + l) + 'L' + r1(x - e) + ' ' + r1(y + e) + 'L' + r1(x - l) + ' ' + r1(y) + 'L' + r1(x - e) + ' ' + r1(y - e) + 'Z" fill="' + coul + '"/>';
  }

  /* ---------- Relief décoratif : courbes de niveau par carrés mobiles ---------- */
  function relief(cle) {
    if (cacheRelief[cle]) return cacheRelief[cle];
    var r = alea(hash('relief|' + cle)), N = 56, bosses = [{ x: 0, y: 0, a: 1.25, s: 0.34 }], i, j, k, v = [], mn = 1e9, mx = -1e9;
    for (i = 0; i < 9; i++) bosses.push({ x: (r() * 2 - 1) * 1.05, y: (r() * 2 - 1) * 1.05, a: (r() < 0.3 ? -1 : 1) * (0.45 + r() * 0.8), s: 0.2 + r() * 0.36 });
    var px = (r() - 0.5) * 0.5, py = (r() - 0.5) * 0.5;
    for (j = 0; j <= N; j++) {
      v[j] = [];
      for (i = 0; i <= N; i++) {
        var x = -1 + 2 * i / N, y = -1 + 2 * j / N, h = px * x + py * y;
        for (k = 0; k < bosses.length; k++) { var b = bosses[k], dx = x - b.x, dy = y - b.y; h += b.a * Math.exp(-(dx * dx + dy * dy) / (2 * b.s * b.s)); }
        v[j][i] = h; if (h < mn) mn = h; if (h > mx) mx = h;
      }
    }
    var NIV = 13, chemins = [];
    function pos(a, b, niv) { return (niv - a) / (b - a); }
    for (k = 1; k < NIV; k++) {
      var niv = mn + (mx - mn) * k / NIV, liste = [];
      for (j = 0; j < N; j++) for (i = 0; i < N; i++) {
        var a = v[j][i], bb = v[j][i + 1], cc = v[j + 1][i + 1], dd = v[j + 1][i];
        var idx = (a > niv ? 8 : 0) | (bb > niv ? 4 : 0) | (cc > niv ? 2 : 0) | (dd > niv ? 1 : 0);
        if (idx === 0 || idx === 15) continue;
        var X = -1000 + 2000 * i / N, Y = -1000 + 2000 * j / N, U = 2000 / N;
        var haut = [X + U * pos(a, bb, niv), Y], droite = [X + U, Y + U * pos(bb, cc, niv)], bas = [X + U * pos(dd, cc, niv), Y + U], gauche = [X, Y + U * pos(a, dd, niv)];
        var segs;
        switch (idx) {
          case 1: case 14: segs = [[gauche, bas]]; break;
          case 2: case 13: segs = [[bas, droite]]; break;
          case 3: case 12: segs = [[gauche, droite]]; break;
          case 4: case 11: segs = [[haut, droite]]; break;
          case 6: case 9: segs = [[haut, bas]]; break;
          case 7: case 8: segs = [[gauche, haut]]; break;
          case 5: segs = [[gauche, haut], [bas, droite]]; break;
          default: segs = [[gauche, bas], [haut, droite]];
        }
        for (var q = 0; q < segs.length; q++) liste.push([Math.round(segs[q][0][0]) + ' ' + Math.round(segs[q][0][1]), Math.round(segs[q][1][0]) + ' ' + Math.round(segs[q][1][1])]);
      }
      chemins.push(chaine(liste));
    }
    return (cacheRelief[cle] = chemins);
  }

  /* relie les segments bout à bout pour tracer des courbes continues */
  function chaine(liste) {
    var voisins = {}, vus = [], d = '', i;
    function note(cle, n) { (voisins[cle] = voisins[cle] || []).push(n); }
    for (i = 0; i < liste.length; i++) { if (liste[i][0] === liste[i][1]) { vus[i] = true; continue; } note(liste[i][0], i); note(liste[i][1], i); }
    function suit(depart, n) {
      var pts = [depart], cle = depart, suivant;
      while (n !== undefined) {
        vus[n] = true;
        cle = liste[n][0] === cle ? liste[n][1] : liste[n][0];
        pts.push(cle);
        suivant = undefined;
        for (var q = 0; q < voisins[cle].length; q++) if (!vus[voisins[cle][q]]) { suivant = voisins[cle][q]; break; }
        n = suivant;
      }
      return pts;
    }
    function ecrit(pts) { d += 'M' + pts[0] + 'L' + pts.slice(1).join(' ') + (pts.length > 3 && pts[0] === pts[pts.length - 1] ? 'Z' : ''); }
    for (i = 0; i < liste.length; i++) if (!vus[i] && (voisins[liste[i][0]].length === 1 || voisins[liste[i][1]].length === 1)) ecrit(suit(voisins[liste[i][0]].length === 1 ? liste[i][0] : liste[i][1], i));
    for (i = 0; i < liste.length; i++) if (!vus[i]) ecrit(suit(liste[i][0], i));
    return d;
  }

  /* ---------- Contexte de composition ---------- */
  var compteur = 0;
  function contexte(e) {
    var f = PT.format(e.format), pal = PT.palette(e.palette), ty = PT.typo(e.typo);
    var c = {
      W: 1000, H: Math.round(1000 * f.h / f.l), M: 84, fmt: f, ty: ty, v: e.v[e.type] || {}, out: [], avert: [], info: {}, uid: 'pt' + (++compteur),
      p: { papier: pal.papier, encre: pal.encre, accent: pal.accent, doux: mix(pal.encre, pal.papier, pal.sombre ? 0.36 : 0.3), filet: mix(pal.encre, pal.papier, 0.55), sombre: !!pal.sombre },
      D: { fam: ty.fam, w: ty.w }, F: { fam: ty.fam, w: ty.wFort },
      I: ty.ital ? { fam: ty.fam, w: ty.w, it: 1 } : { fam: ty.fam, w: ty.wLeger || ty.w },
      L: { fam: ty.lab, w: ty.labW }
    };
    c.t = function (x, y, s, f2, corps, o) {
      if (!s) return;
      o = o || {};
      var ap = o.approche || 0, anc = o.ancre || 'start';
      if (ap) { if (anc === 'middle') x += ap * corps / 2; else if (anc === 'end') x += ap * corps; }
      c.out.push('<text x="' + r1(x) + '" y="' + r1(y) + '" font-family="' + (REPLI[f2.fam] || f2.fam) + '" font-size="' + r1(corps) + '" font-weight="' + (f2.w || 400) + '"' +
        (f2.it ? ' font-style="italic"' : '') + (anc !== 'start' ? ' text-anchor="' + anc + '"' : '') + (ap ? ' letter-spacing="' + r1(ap * corps) + '"' : '') +
        (o.tl ? ' textLength="' + r1(o.tl) + '" lengthAdjust="spacing"' : '') +
        ' fill="' + (o.coul || c.p.encre) + '"' + (o.rot ? ' transform="rotate(' + o.rot + ' ' + r1(x) + ' ' + r1(y) + ')"' : '') + '>' + (o.brut || esc(s)) + '</text>');
    };
    c.lab = function (x, y, s, corps, o) {
      o = o || {};
      if (o.approche === undefined) o.approche = ty.labTrack;
      c.t(x, y, maj(s), c.L, corps, o);
    };
    /* corps ajusté à une largeur ; signale le champ si le corps passe sous le seuil */
    c.ajuste = function (s, f2, largeur, max, min, champ, approche) {
      if (!s) return max;
      var corps = Math.min(max, largeur / (larg(s, f2, 100, approche) / 100) * 0.985);
      if (min && corps < min && champ && c.avert.indexOf(champ) < 0) c.avert.push(champ);
      return corps;
    };
    c.trait = function (x1, y1, x2, y2, ep, coul) { c.out.push('<path d="M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x2) + ' ' + r1(y2) + '" stroke="' + (coul || c.p.encre) + '" stroke-width="' + (ep || 1.3) + '" fill="none"/>'); };
    return c;
  }
  function net(s) { return String(s == null ? '' : s).replace(/\s+/g, ' ').trim(); }
  function de(mot) { return (/^[aeiouyhéèàâêîôûœ]/i.test(mot) ? 'd’' : 'de ') + mot; }
  function etoile4(c, x, y, l) { c.out.push(scintille(x, y, l, c.p.accent)); }

  /* =======================================================================
     NAISSANCE
     ======================================================================= */
  function donneesNaissance(c) {
    var v = c.v, d = lireDate(v.date);
    return {
      prenom: net(v.prenom), d: d, date: dateLongue(d), jour: d ? JOURS[d.js] : '', mois: d ? MOIS[d.m - 1] : '',
      heure: heureFr(v.heure), lieu: net(v.lieu), poids: poidsFr(v.poids), taille: tailleFr(v.taille),
      num: d ? [pad(d.j), pad(d.m), String(d.a).slice(2)] : ['', '', '']
    };
  }
  var naissance = {};
  naissance.toise = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesNaissance(c);
    var mm = 1000 / c.fmt.l, taille = borne(parseFloat(String(c.v.taille).replace(',', '.')) || 50, 20, 70);
    var dispo = H - 2 * M, k = 1;
    while (k < 6 && taille * 10 * mm / k > dispo) k++;
    var cm = 10 * mm / k, L = taille * cm, x0 = M + 46, yb = H - M, yt = yb - L, d = '', i, y;
    for (i = 0; i <= Math.floor(taille + 1e-6); i++) {
      y = yb - i * cm;
      d += 'M' + x0 + ' ' + r1(y) + 'h' + (i % 10 === 0 ? 34 : i % 5 === 0 ? 22 : 12);
      if (i % 10 === 0 && i > 0) c.lab(x0 - 14, y + 5.5, String(i), 15, { ancre: 'end', approche: 0 });
    }
    c.out.push('<path d="' + d + '" stroke="' + P.encre + '" stroke-width="1.4" fill="none"/>');
    c.trait(x0, yt, x0, yb, 2.2);
    c.trait(x0 - 26, yb, x0 + 72, yb, 2.6);
    c.trait(x0, yt, x0 + 72, yt, 2.6, P.accent);
    c.out.push('<path d="M' + (x0 + 72) + ' ' + r1(yt) + 'l14 -8v16z" fill="' + P.accent + '"/>');
    c.info.echelle = k;

    var xL = 304, xR = W - M, tw = xR - xL;
    var corps = c.ajuste(n.prenom, c.D, tw, 196, 122, 'prenom', c.ty.serre), cap = hCap(c.D, corps);
    var yn = M + cap;
    c.t(xL - corps * 0.035, yn, n.prenom, c.D, corps, { approche: c.ty.serre });
    var phrase = n.jour ? 'Un ' + n.jour + ' ' + de(n.mois) + (n.lieu ? ', à ' + n.lieu : '') : n.lieu;
    c.t(xL, yn + corps * 0.3 + 48, phrase, c.I, c.ajuste(phrase, c.I, tw, 37), {});

    var y3 = H - M, col2 = xL + tw * 0.52, lc = tw * 0.45;
    function paire(x, yv, etiquette, valeur) {
      c.lab(x, yv - 54, etiquette, 13.5, { coul: P.doux });
      c.t(x, yv, valeur, c.D, c.ajuste(valeur, c.D, lc, 40), {});
    }
    c.trait(xL, y3 - 262, xR, y3 - 262, 1.3);
    paire(xL, y3 - 176, 'Date', n.date); paire(col2, y3 - 176, 'Heure', n.heure);
    c.trait(xL, y3 - 146, xR, y3 - 146, 1.3, P.filet);
    paire(xL, y3 - 60, 'Poids', n.poids); paire(col2, y3 - 60, 'Taille', n.taille);
    c.trait(xL, y3 - 30, xR, y3 - 30, 1.3);
    c.lab(xL, y3, k === 1 ? 'Toise imprimée à taille réelle · échelle 1:1' : 'Toise imprimée à l’échelle 1:' + k, 12.5, { coul: P.doux, approche: Math.min(c.ty.labTrack, 0.14) });
  };
  naissance.fiche = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesNaissance(c), cx = W / 2;
    etoile4(c, cx, H * 0.105, 17);
    c.lab(cx, H * 0.178, 'Bienvenue', 17, { ancre: 'middle', approche: 0.42 });
    var corps = c.ajuste(n.prenom, c.D, 800, 226, 140, 'prenom', c.ty.serre), cap = hCap(c.D, corps);
    var yn = H * 0.385 + cap / 2;
    c.t(cx, yn, n.prenom, c.D, corps, { ancre: 'middle', approche: c.ty.serre });
    var phrase = [n.jour ? n.jour + ' ' + n.date : '', n.heure ? 'à ' + n.heure : ''].filter(Boolean).join(', ');
    c.t(cx, yn + corps * 0.3 + 58, phrase, c.I, c.ajuste(phrase, c.I, 780, 41), { ancre: 'middle' });
    c.trait(cx - 46, H * 0.615, cx + 46, H * 0.615, 2.2, P.accent);
    var yc = H * 0.705, cols = [['Poids', n.poids], ['Taille', n.taille], ['Lieu', n.lieu]], i, x;
    for (i = 0; i < 3; i++) {
      x = cx + (i - 1) * 272;
      c.lab(x, yc, cols[i][0], 13.5, { ancre: 'middle', coul: P.doux });
      c.t(x, yc + 60, cols[i][1], c.D, c.ajuste(cols[i][1], c.D, 236, 44), { ancre: 'middle' });
      if (i) c.trait(x - 136, yc - 16, x - 136, yc + 72, 1.2, P.filet);
    }
    c.lab(cx, H - M, n.num.filter(Boolean).join(' · '), 16, { ancre: 'middle', approche: 0.34, coul: P.doux });
  };
  naissance.chiffres = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesNaissance(c), i;
    c.lab(M, M + 14, n.lieu || 'Naissance', 15.5, {});
    c.lab(W - M, M + 14, n.jour || '', 15.5, { ancre: 'end', coul: P.doux });
    c.trait(M, M + 36, W - M, M + 36, 1.4);
    var y0 = M + 36, yf = H * 0.7, lh = (yf - y0) / 3, ratio = hCap(c.F, 100, '0') / 100;
    var corps = Math.min(lh * 0.72 / ratio, 560 / (larg('00', c.F, 100, c.ty.serre) / 100));
    var infos = [['Heure', n.heure], ['Poids', n.poids], ['Taille', n.taille]];
    for (i = 0; i < 3; i++) {
      var base = y0 + lh * i + lh * 0.5 + corps * ratio / 2;
      c.t(M - corps * 0.045, base, n.num[i], c.F, corps, { approche: c.ty.serre, coul: i === 1 ? P.accent : P.encre });
      c.lab(W - M, base - 56, infos[i][0], 13.5, { ancre: 'end', coul: P.doux });
      c.t(W - M, base, infos[i][1], c.D, c.ajuste(infos[i][1], c.D, 260, 44), { ancre: 'end' });
      c.trait(M, y0 + lh * (i + 1), W - M, y0 + lh * (i + 1), i === 2 ? 1.4 : 1.2, i === 2 ? P.encre : P.filet);
    }
    var cn = c.ajuste(n.prenom, c.I, W - 2 * M, 152, 120, 'prenom', c.ty.serre);
    c.t(M - cn * 0.02, H - M - 58, n.prenom, c.I, cn, { approche: c.ty.serre });
    c.lab(M, H - M, n.date, 15.5, {});
  };

  /* =======================================================================
     CARTE DU CIEL
     ======================================================================= */
  function donneesCiel(c) {
    var v = c.v, d = lireDate(v.date);
    var o = { titre: net(v.titre), noms: net(v.noms), d: d, date: dateLongue(d), heure: heureFr(v.heure), lieu: net(v.lieu) };
    o.cle = (v.date || '') + '|' + (v.heure || '') + '|' + o.lieu.toLowerCase();
    o.ligne = [o.date, o.heure, o.lieu].filter(Boolean).join(' · ');
    o.lune = d ? lune(d, v.heure) : null;
    c.info.lune = o.lune ? o.lune.nom : '';
    return o;
  }
  function couleursCiel(P) {
    return P.sombre
      ? { fond: mix(P.papier, '#000000', 0.3), etoile: P.encre, accent: P.accent, texte: P.encre, doux: P.doux }
      : { fond: P.encre, etoile: P.papier, accent: P.accent !== P.encre ? P.accent : P.papier, texte: P.papier, doux: mix(P.papier, P.encre, 0.3) };
  }
  function texteCiel(c, n, yHaut, coul) {
    var W = c.W, H = c.H, M = c.M, cx = W / 2, zone = H - M - yHaut;
    var f = c.ty.ital ? c.I : c.D, corps = c.ajuste(n.titre, f, 820, 60, 38, 'titre');
    var yt = yHaut + zone * 0.33;
    c.t(cx, yt, n.titre, f, corps, { ancre: 'middle' });
    c.lab(cx, yt + 64, n.noms, c.ajuste(maj(n.noms), c.L, 800, 21, 0, null, 0.28), { ancre: 'middle', approche: 0.28 });
    c.lab(cx, yt + 108, n.ligne, c.ajuste(maj(n.ligne), c.L, 800, 14.5, 0, null, c.ty.labTrack), { ancre: 'middle', coul: c.p.doux });
    if (n.lune) {
      var txt = maj(n.lune.nom), lw = larg(txt, c.L, 12.5, c.ty.labTrack);
      c.out.push(glypheLune(cx - lw / 2 - 12, H - M - 4.5, 8, n.lune.f, c.p.encre, c.p.encre));
      c.lab(cx + 12, H - M, n.lune.nom, 12.5, { ancre: 'middle', coul: c.p.doux });
    }
  }
  var cielM = {};
  cielM.disque = function (c) {
    var W = c.W, M = c.M, P = c.p, n = donneesCiel(c), K = couleursCiel(P), cx = W / 2, R = 352, cy = M + 56 + R, i, a, d = '';
    c.out.push('<clipPath id="' + c.uid + 'c"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/></clipPath>');
    c.out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + K.fond + '"/>');
    var g = '<g fill="none" stroke="' + K.etoile + '" stroke-width="1" opacity=".2"><circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R * 0.34) + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r1(R * 0.67) + '"/>';
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; g += '<path d="M' + r1(cx + Math.cos(a) * R * 0.34) + ' ' + r1(cy + Math.sin(a) * R * 0.34) + 'L' + r1(cx + Math.cos(a) * R) + ' ' + r1(cy + Math.sin(a) * R) + '"/>'; }
    c.out.push(g + '</g>');
    c.out.push('<g clip-path="url(#' + c.uid + 'c)">' + dessineCiel(c, n.cle, cx, cy, R, function (x, y, m) { var dx = x - cx, dy = y - cy; return Math.sqrt(dx * dx + dy * dy) < R - m; }, null, K) + '</g>');
    c.out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 15) + '" fill="none" stroke="' + P.encre + '" stroke-width="1.3"/>');
    for (i = 0; i < 72; i++) { a = i * Math.PI / 36; var l1 = R + 15, l2 = R + (i % 6 === 0 ? 29 : 22); if (i % 18 === 0) continue; d += 'M' + r1(cx + Math.cos(a) * l1) + ' ' + r1(cy + Math.sin(a) * l1) + 'L' + r1(cx + Math.cos(a) * l2) + ' ' + r1(cy + Math.sin(a) * l2); }
    c.out.push('<path d="' + d + '" stroke="' + P.encre + '" stroke-width="1.1" fill="none"/>');
    var card = [['N', 0, -1], ['E', 1, 0], ['S', 0, 1], ['O', -1, 0]];
    for (i = 0; i < 4; i++) c.lab(cx + card[i][1] * (R + 36), cy + card[i][2] * (R + 36) + 5.5, card[i][0], 15, { ancre: 'middle', approche: 0 });
    texteCiel(c, n, cy + R + 76, K);
  };
  cielM.pleine = function (c) {
    var W = c.W, H = c.H, P = c.p, n = donneesCiel(c), K = couleursCiel(P), b = 46, x0 = 116;
    c.out.push('<clipPath id="' + c.uid + 'c"><rect x="' + b + '" y="' + b + '" width="' + (W - 2 * b) + '" height="' + (H - 2 * b) + '"/></clipPath>');
    c.out.push('<rect x="' + b + '" y="' + b + '" width="' + (W - 2 * b) + '" height="' + (H - 2 * b) + '" fill="' + K.fond + '"' + (P.sombre ? ' stroke="' + P.filet + '" stroke-width="1.2"' : '') + '/>');
    var f = c.ty.ital ? c.I : c.D, corps = c.ajuste(n.titre, f, W - 2 * x0, 74, 42, 'titre'), yt = H - 262;
    var lt = larg(n.titre, f, corps), ln = larg(maj(n.noms), c.L, 21, 0.28), ll = larg(maj(n.ligne), c.L, 14.5, c.ty.labTrack);
    var ev = [b, yt - corps * 0.95, x0 + Math.max(lt, ln, ll) + 40, H - b];
    c.out.push('<g clip-path="url(#' + c.uid + 'c)">' + dessineCiel(c, n.cle, W / 2, H / 2, W / 2 - b, function (x, y, m) { return x > b + m && x < W - b - m && y > b + m && y < H - b - m; }, ev, K, H / 2 - b) + '</g>');
    c.t(x0, yt, n.titre, f, corps, { coul: K.texte });
    c.lab(x0, yt + 62, n.noms, c.ajuste(maj(n.noms), c.L, W - 2 * x0, 21, 0, null, 0.28), { approche: 0.28, coul: K.texte });
    c.lab(x0, yt + 104, n.ligne, c.ajuste(maj(n.ligne), c.L, W - 2 * x0, 14.5, 0, null, c.ty.labTrack), { coul: K.doux });
    if (n.lune) {
      c.out.push(glypheLune(x0 + 8, H - 108.5, 8, n.lune.f, K.texte, K.texte));
      c.lab(x0 + 28, H - 104, n.lune.nom, 12.5, { coul: K.doux });
    }
  };
  cielM.arche = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesCiel(c), K = couleursCiel(P), cx = W / 2, r = 286, yh = M + 8, yb = Math.round(H * 0.652);
    function arc(dec) { var rr = r + dec; return 'M' + (cx - rr) + ' ' + (yb + dec) + 'V' + (yh + r) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + (cx + rr) + ' ' + (yh + r) + 'V' + (yb + dec) + 'Z'; }
    c.out.push('<clipPath id="' + c.uid + 'c"><path d="' + arc(0) + '"/></clipPath>');
    c.out.push('<path d="' + arc(0) + '" fill="' + K.fond + '"/>');
    var cyc = (yh + yb) / 2, S = r, Sy = (yb - yh) / 2;
    c.out.push('<g clip-path="url(#' + c.uid + 'c)">' + dessineCiel(c, n.cle, cx, cyc, S, function (x, y, m) {
      if (x < cx - r + m || x > cx + r - m || y > yb - m) return false;
      if (y >= yh + r) return true;
      var dx = x - cx, dy = y - (yh + r); return Math.sqrt(dx * dx + dy * dy) < r - m;
    }, null, K, Sy) + '</g>');
    c.out.push('<path d="' + arc(15) + '" fill="none" stroke="' + P.encre + '" stroke-width="1.3"/>');
    texteCiel(c, n, yb + 64, K);
  };

  /* =======================================================================
     PRÉNOMS DE LA FAMILLE
     ======================================================================= */
  function donneesFamille(c) {
    var v = c.v, liste = String(v.prenoms || '').split('|').map(net).filter(Boolean).slice(0, 6);
    return { titre: net(v.titre), noms: liste, mention: net(v.mention) };
  }
  var famille = {};
  famille.justifiee = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesFamille(c), TW = W - 2 * M, i;
    c.trait(M, M, W - M, M, 1.4);
    c.lab(M, M + 38, n.titre, 16.5, { coul: P.accent });
    c.lab(W - M, M + 38, n.noms.length > 1 ? n.noms.length + ' prénoms' : '', 16.5, { ancre: 'end', coul: P.doux });
    c.trait(M, H - M - 54, W - M, H - M - 54, 1.4);
    var fm = c.ty.ital ? c.I : c.D;
    c.t(M, H - M, n.mention, fm, c.ajuste(n.mention, fm, TW, 34), {});
    var yA = M + 92, yB = H - M - 96, dispo = yB - yA, lignes = [], total = 0, ratio = hCap(c.F, 100) / 100;
    if (!n.noms.length) return;
    function monte(plafond) {
      lignes = []; total = 0;
      for (i = 0; i < n.noms.length; i++) {
        var s = maj(n.noms[i]), l100 = larg(s, c.F, 100) / 100;
        var corps = Math.min(plafond, TW / l100), acc = /[ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ]/.test(s);
        var h = corps * ratio, avant = i === 0 ? (acc ? corps * 0.2 : 0) : Math.max(30, corps * (acc ? 0.3 : 0.14));
        lignes.push({ s: s, corps: corps, h: h, avant: avant });
        total += h + avant;
      }
      return total;
    }
    var bas = 70, haut = 400, tour;
    if (monte(haut) > dispo) { for (tour = 0; tour < 12; tour++) { var mi = (bas + haut) / 2; if (monte(mi) > dispo) haut = mi; else bas = mi; } monte(bas); }
    var k = Math.min(1, dispo / total);
    if (k < 1 || bas < 110 && haut < 400) c.avert.push('prenoms');
    var lgBloc = TW * k, x = M + (TW - lgBloc) / 2, y = yA + (dispo - total * k) / 2;
    for (i = 0; i < lignes.length; i++) {
      var L = lignes[i];
      y += L.avant * k;
      c.t(x, y + L.h * k, L.s, c.F, L.corps * k, L.s.length > 1 ? { tl: lgBloc } : {});
      y += L.h * k;
    }
  };
  famille.colonne = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesFamille(c), cx = W / 2, i;
    etoile4(c, cx, M + 16, 15);
    c.lab(cx, M + 76, n.titre, 17, { ancre: 'middle', approche: 0.34 });
    var fm = c.ty.ital ? c.I : c.D;
    c.trait(cx - 40, H - M - 66, cx + 40, H - M - 66, 2, P.accent);
    c.t(cx, H - M, n.mention, fm, c.ajuste(n.mention, fm, 780, 34), { ancre: 'middle' });
    var N = n.noms.length; if (!N) return;
    var plusLong = 0;
    for (i = 0; i < N; i++) plusLong = Math.max(plusLong, larg((i === N - 1 && N > 1 ? '& ' : '') + n.noms[i], c.D, 100, c.ty.serre));
    var corps = Math.min(124, 720 / (plusLong / 100)), yA = M + 132, yB = H - M - 118, dispo = yB - yA, inter = corps * 1.26;
    if (N * inter > dispo) { corps *= dispo / (N * inter); inter = corps * 1.26; }
    if (corps < 62) c.avert.push('prenoms');
    var y = yA + (dispo - N * inter) / 2 + inter * 0.5 + hCap(c.D, corps) / 2;
    for (i = 0; i < N; i++) {
      var dernier = i === N - 1 && N > 1;
      c.t(cx, y + i * inter, n.noms[i], c.D, corps, {
        ancre: 'middle', approche: c.ty.serre,
        brut: dernier ? '<tspan fill="' + P.accent + '"' + (c.ty.ital ? ' font-style="italic"' : '') + '>&amp;</tspan> ' + esc(n.noms[i]) : null
      });
    }
  };
  famille.initiales = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesFamille(c), i, N = n.noms.length;
    c.lab(M, M + 14, n.titre, 15.5, {});
    c.lab(W - M, M + 14, N > 1 ? N + ' prénoms' : '', 15.5, { ancre: 'end', coul: P.doux });
    c.trait(M, M + 36, W - M, M + 36, 1.4);
    var fm = c.ty.ital ? c.I : c.D, yBas = H - M - 60;
    c.trait(M, yBas, W - M, yBas, 1.4);
    c.t(M, H - M, n.mention, fm, c.ajuste(n.mention, fm, W - 2 * M, 34), {});
    if (!N) return;
    var cols = N === 1 ? 1 : N === 3 ? 1 : N <= 4 ? 2 : 3, rangs = Math.ceil(N / cols);
    if (N === 2) { cols = 1; rangs = 2; }
    var y0 = M + 36, cw = (W - 2 * M) / cols, ch = (yBas - y0) / rangs, ratio = hCap(c.D, 100) / 100;
    for (i = 0; i < N; i++) {
      var col = i % cols, rg = Math.floor(i / cols), x = M + cw * col + cw / 2, yc = y0 + ch * rg;
      var lettre = maj(n.noms[i].charAt(0)), corps = Math.min(ch * 0.56 / ratio, cw * 0.66 / (larg('M', c.D, 100) / 100), 400);
      var acc = /[ÀÂÄÉÈÊËÎÏÔÖÙÛÜÇ]/.test(lettre);
      var base = yc + ch * 0.47 + corps * ratio / 2 + (acc ? corps * 0.07 : 0);
      c.t(x, base, lettre, c.D, corps, { ancre: 'middle', coul: i % 2 === 1 && P.accent !== P.encre ? P.accent : P.encre });
      c.lab(x, base + Math.max(40, corps * 0.16), n.noms[i], c.ajuste(maj(n.noms[i]), c.L, cw - 40, 15, 0, null, 0.28), { ancre: 'middle', approche: 0.28 });
      if (col) c.trait(M + cw * col, yc + 26, M + cw * col, yc + ch - 26, 1.2, P.filet);
      if (rg && col === 0) c.trait(M, yc, W - M, yc, 1.2, P.filet);
    }
  };

  /* =======================================================================
     LIEU ET COORDONNÉES
     ======================================================================= */
  function donneesLieu(c) {
    var v = c.v, la = parseFloat(String(v.lat).replace(',', '.')), lo = parseFloat(String(v.lon).replace(',', '.'));
    return {
      nom: net(v.nom), legende: net(v.legende), date: net(v.ldate),
      lat: coord(v.lat, 'N', 'S'), lon: coord(v.lon, 'E', 'O'),
      cle: (isFinite(la) ? la.toFixed(4) : '0') + '|' + (isFinite(lo) ? lo.toFixed(4) : '0')
    };
  }
  function texteLieu(c, n, yHaut) {
    var W = c.W, H = c.H, M = c.M, cx = W / 2, zone = H - M - yHaut;
    var corps = c.ajuste(n.nom, c.D, 820, 98, 54, 'nom', c.ty.serre), yn = yHaut + zone * 0.34;
    c.t(cx, yn, n.nom, c.D, corps, { ancre: 'middle', approche: c.ty.serre });
    var co = [n.lat, n.lon].filter(Boolean).join('  ·  ');
    c.lab(cx, yn + 58, co, 18, { ancre: 'middle', approche: Math.min(c.ty.labTrack, 0.14) });
    var fm = c.ty.ital ? c.I : c.D;
    c.t(cx, yn + 116, n.legende, fm, c.ajuste(n.legende, fm, 800, 33, 22, 'legende'), { ancre: 'middle' });
    c.lab(cx, H - M, n.date, 13.5, { ancre: 'middle', coul: c.p.doux });
  }
  function repere(c, x, y) {
    c.out.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="19" fill="' + c.p.papier + '"/><circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="16" fill="none" stroke="' + c.p.accent + '" stroke-width="1.8"/><circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="6.5" fill="' + c.p.accent + '"/>');
  }
  var lieu = {};
  lieu.relief = function (c) {
    var W = c.W, M = c.M, P = c.p, n = donneesLieu(c), cx = W / 2, R = 352, cy = M + 56 + R, ch = relief(n.cle), i, g = '';
    c.out.push('<clipPath id="' + c.uid + 'c"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/></clipPath>');
    var ech = R / 1000;
    for (i = 0; i < ch.length; i++) g += '<path d="' + ch[i] + '" stroke-width="' + r1((i % 4 === 3 ? 3 : 1.7) / ech) + '"/>';
    c.out.push('<g clip-path="url(#' + c.uid + 'c)"><g transform="translate(' + cx + ' ' + cy + ') scale(' + ech + ')" fill="none" stroke="' + P.encre + '" stroke-linecap="round" stroke-linejoin="round">' + g + '</g></g>');
    c.out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="' + P.encre + '" stroke-width="1.8"/>');
    c.out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 15) + '" fill="none" stroke="' + P.encre + '" stroke-width="1.1"/>');
    c.out.push('<path d="M' + cx + ' ' + (cy - R - 44) + 'l8 20h-16z" fill="' + P.accent + '"/>');
    repere(c, cx, cy);
    texteLieu(c, n, cy + R + 76);
  };
  lieu.coordonnees = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesLieu(c), TW = W - 2 * M;
    c.lab(M, M + 14, n.date || 'Position', 15.5, {});
    c.lab(W - M, M + 14, 'Latitude · Longitude', 15.5, { ancre: 'end', coul: P.doux });
    c.trait(M, M + 36, W - M, M + 36, 1.4);
    var f = { fam: c.ty.fam, w: c.ty.wLeger || c.ty.w }, ratio = hCap(f, 100, '0') / 100;
    var corps = Math.min(c.ajuste(n.lat, f, TW, 178, 0, null, c.ty.serre), c.ajuste(n.lon, f, TW, 178, 0, null, c.ty.serre));
    var y1 = H * 0.17, y2 = y1 + corps * ratio + 150;
    c.lab(M, y1, 'Latitude', 13.5, { coul: P.doux });
    c.t(M - corps * 0.04, y1 + 44 + corps * ratio, n.lat, f, corps, { approche: c.ty.serre });
    c.lab(M, y2, 'Longitude', 13.5, { coul: P.doux });
    c.t(M - corps * 0.04, y2 + 44 + corps * ratio, n.lon, f, corps, { approche: c.ty.serre, coul: P.accent });
    var yr = H - M - 204;
    c.trait(M, yr, W - M, yr, 1.4);
    repere(c, W - M - 19, yr);
    var cn = c.ajuste(n.nom, c.D, TW, 92, 52, 'nom', c.ty.serre);
    c.t(M - cn * 0.03, H - M - 72, n.nom, c.D, cn, { approche: c.ty.serre });
    var fm = c.ty.ital ? c.I : c.D;
    c.t(M, H - M, n.legende, fm, c.ajuste(n.legende, fm, TW, 33, 22, 'legende'), {});
  };
  lieu.mire = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesLieu(c), px = W / 2, py = Math.round(H * 0.385), i, a, d = '', pas = 43, RM = pas * 7;
    for (i = 1; i <= 7; i++) c.out.push('<circle cx="' + px + '" cy="' + py + '" r="' + (pas * i) + '" fill="none" stroke="' + P.encre + '" stroke-width="' + (i === 7 ? 1.9 : 1.1) + '"/>');
    for (i = 0; i < 72; i++) { a = i * Math.PI / 36; if (i % 18 === 0) continue; var l2 = RM + (i % 6 === 0 ? 16 : 9); d += 'M' + r1(px + Math.cos(a) * RM) + ' ' + r1(py + Math.sin(a) * RM) + 'L' + r1(px + Math.cos(a) * l2) + ' ' + r1(py + Math.sin(a) * l2); }
    c.out.push('<path d="' + d + '" stroke="' + P.encre + '" stroke-width="1.1" fill="none"/>');
    c.trait(M, py, px - 26, py, 1.2); c.trait(px + 26, py, W - M, py, 1.2);
    c.trait(px, M, px, py - 26, 1.2); c.trait(px, py + 26, px, py + RM + 54, 1.2);
    repere(c, px, py);
    c.lab(W - M, py - 12, n.lat, 12.5, { ancre: 'end', approche: 0.08 });
    c.lab(M, py - 12, 'Latitude', 11.5, { coul: P.doux, approche: 0.08 });
    c.lab(px + 12, M + 2, n.lon, 12.5, { ancre: 'end', approche: 0.08, rot: -90 });
    c.lab(px - 12, M + 2, 'Longitude', 11.5, { coul: P.doux, approche: 0.08, rot: 90 });
    texteLieu(c, n, py + RM + 84);
  };

  var COMPOSE = { naissance: naissance, ciel: cielM, famille: famille, lieu: lieu };

  /* ---------- Sortie : affiche seule, encadrée, ou dans une pièce ---------- */
  PT.compose = function (e) {
    var c = contexte(e), fn = (COMPOSE[e.type] || {})[e.mise];
    if (fn) fn(c);
    return { W: c.W, H: c.H, corps: '<rect width="' + c.W + '" height="' + c.H + '" fill="' + c.p.papier + '"/>' + c.out.join(''), avert: c.avert, info: c.info, papier: c.p.papier, sombre: c.p.sombre };
  };
  function moulure(cad, TW, TH, fw) {
    var o = '<rect width="' + r1(TW) + '" height="' + r1(TH) + '" fill="' + cad.teinte + '"/>', i, d = '';
    var n = Math.max(2, Math.round(fw / 9));
    for (i = 1; i <= n; i++) { var p = r1(fw * i / (n + 1)); d += 'M' + p + ' ' + p + 'H' + r1(TW - p) + 'M' + p + ' ' + r1(TH - p) + 'H' + r1(TW - p) + 'M' + p + ' ' + p + 'V' + r1(TH - p) + 'M' + r1(TW - p) + ' ' + p + 'V' + r1(TH - p); }
    o += '<path d="' + d + '" stroke="' + cad.fonce + '" stroke-width="' + r1(fw * 0.03 + 0.5) + '" opacity=".28" fill="none"/>';
    o += '<path d="M0 0L' + r1(fw) + ' ' + r1(fw) + 'M' + r1(TW) + ' 0L' + r1(TW - fw) + ' ' + r1(fw) + 'M0 ' + r1(TH) + 'L' + r1(fw) + ' ' + r1(TH - fw) + 'M' + r1(TW) + ' ' + r1(TH) + 'L' + r1(TW - fw) + ' ' + r1(TH - fw) + '" stroke="' + cad.fonce + '" stroke-width="' + r1(fw * 0.04 + 0.6) + '" opacity=".7"/>';
    o += '<path d="M0 ' + r1(TH) + 'V0H' + r1(TW) + '" stroke="' + cad.clair + '" stroke-width="' + r1(fw * 0.1) + '" fill="none" opacity=".8"/>';
    o += '<rect x="' + r1(fw) + '" y="' + r1(fw) + '" width="' + r1(TW - 2 * fw) + '" height="' + r1(TH - 2 * fw) + '" fill="none" stroke="' + cad.fonce + '" stroke-width="' + r1(fw * 0.14) + '"/>';
    return o;
  }
  /* opts : { cadre:bool, pos:{x,y,w,h} (svg imbriqué), titre } */
  PT.svg = function (e, opts) {
    opts = opts || {};
    var comp = PT.compose(e), cad = PT.cadre(e.cadre), avecCadre = opts.cadre && cad.larg > 0;
    var fw = avecCadre ? cad.larg * 1000 / PT.format(e.format).l : 0, TW = comp.W + 2 * fw, TH = comp.H + 2 * fw;
    var dedans = avecCadre
      ? moulure(cad, TW, TH, fw) + '<g transform="translate(' + r1(fw) + ' ' + r1(fw) + ')">' + comp.corps + '<rect width="' + comp.W + '" height="' + comp.H + '" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="5"/></g>'
      : comp.corps;
    var attr = opts.pos
      ? ' x="' + r1(opts.pos.x) + '" y="' + r1(opts.pos.y) + '" width="' + r1(opts.pos.w) + '" height="' + r1(opts.pos.h) + '"'
      : ' class="aff' + (opts.classe ? ' ' + opts.classe : '') + '" role="img" aria-label="' + esc(opts.titre || 'Affiche personnalisée') + '"';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg"' + attr + ' viewBox="0 0 ' + r1(TW) + ' ' + r1(TH) + '" style="font-variant-numeric:lining-nums;font-kerning:normal" text-rendering="geometricPrecision">' + dedans + '</svg>';
    return { svg: svg, avert: comp.avert, info: comp.info, ratio: TW / TH, sombre: comp.sombre };
  };

  /* Vue dans une pièce : 4 unités par centimètre, enfilade de 180 cm. */
  PT.piece = function (e) {
    var f = PT.format(e.format), cad = PT.cadre(e.cadre), E = 4, fw = cad.larg / 10 * E;
    var w = f.l / 10 * E + 2 * fw, h = f.h / 10 * E + 2 * fw, cx = 800, cy = Math.min(300, 512 - h / 2), x = cx - w / 2, y = cy - h / 2;
    var mono = REPLI['IBM Plex Mono'], o = '';
    o += '<rect width="1600" height="850" fill="#DCDBD4"/>';
    o += '<path d="M1010 0h150L1010 850H860zM1200 0h170L1220 850h-170z" fill="#E7E6DF"/>';
    o += '<rect y="826" width="1600" height="24" fill="#EFEEE8"/><path d="M0 826h1600" stroke="#C9C8C0" stroke-width="1.5"/>';
    o += '<rect y="850" width="1600" height="150" fill="#B9A083"/><path d="M0 850h1600" stroke="#8F785C" stroke-width="2"/>';
    o += '<path d="M0 892h1600M0 944h1600M180 850v42M620 850v42M1090 850v42M1470 850v42M380 892v52M880 892v52M1290 892v52M120 944v56M700 944v56M1180 944v56" stroke="#A48B6E" stroke-width="1.5" fill="none"/>';
    /* olivier à gauche */
    o += '<ellipse cx="236" cy="886" rx="74" ry="9" fill="#000" opacity=".12"/>';
    o += '<path d="M236 760C232 640 246 560 228 470M236 660C262 610 280 590 300 560M232 600C206 560 190 540 176 500" stroke="#6B5540" stroke-width="5" fill="none" stroke-linecap="round"/>';
    var feuilles = [[228, 452, 30], [196, 478, 26], [262, 486, 28], [176, 500, 24], [300, 548, 26], [246, 420, 24], [206, 430, 22], [286, 508, 22], [158, 468, 18], [322, 524, 18], [270, 448, 20], [222, 500, 22]], i;
    for (i = 0; i < feuilles.length; i++) o += '<circle cx="' + feuilles[i][0] + '" cy="' + feuilles[i][1] + '" r="' + feuilles[i][2] + '" fill="' + (i % 3 === 0 ? '#75855F' : i % 3 === 1 ? '#5F7050' : '#8A9872') + '"/>';
    o += '<path d="M184 756h104l-12 128h-80z" fill="#C4694A"/><path d="M178 744h116v18H178z" fill="#B45A3C"/>';
    /* enfilade */
    o += '<ellipse cx="800" cy="886" rx="390" ry="10" fill="#000" opacity=".14"/>';
    o += '<path d="M478 800l-10 86h12l22-86zM1122 800l10 86h-12l-22-86z" fill="#B98C58"/><path d="M560 800l-4 70h9l11-70zM1040 800l4 70h-9l-11-70z" fill="#9C7446"/>';
    o += '<rect x="440" y="592" width="720" height="212" fill="#27314F"/><rect x="430" y="580" width="740" height="14" fill="#1C2440"/>';
    o += '<path d="M620 606v186M800 606v186M980 606v186" stroke="#19213A" stroke-width="2"/><path d="M440 606h720" stroke="#323D60" stroke-width="2"/>';
    o += '<g fill="#C9A14A"><circle cx="606" cy="694" r="5"/><circle cx="634" cy="694" r="5"/><circle cx="966" cy="694" r="5"/><circle cx="994" cy="694" r="5"/></g>';
    /* lampe */
    o += '<circle cx="516" cy="552" r="28" fill="#EEE8DB"/><rect x="511" y="500" width="10" height="28" fill="#B8924A"/><path d="M470 502h92l-16-70h-60z" fill="#F6F1E6"/><path d="M470 502h92" stroke="#DAD3C3" stroke-width="2"/>';
    /* livres et vase */
    o += '<rect x="964" y="564" width="112" height="16" fill="#C2452D"/><rect x="972" y="549" width="98" height="15" fill="#F1ECE0"/><rect x="968" y="536" width="104" height="13" fill="#2233D9"/>';
    o += '<path d="M1104 506C1120 470 1128 430 1150 392M1104 506C1100 462 1090 438 1094 400M1104 506C1126 480 1150 470 1176 452" stroke="#6E6A52" stroke-width="2.2" fill="none" stroke-linecap="round"/>';
    o += '<g fill="#A8A27E"><ellipse cx="1150" cy="392" rx="6" ry="13" transform="rotate(24 1150 392)"/><ellipse cx="1094" cy="400" rx="6" ry="13" transform="rotate(-6 1094 400)"/><ellipse cx="1176" cy="452" rx="6" ry="12" transform="rotate(60 1176 452)"/><ellipse cx="1128" cy="440" rx="5" ry="11" transform="rotate(30 1128 440)"/><ellipse cx="1096" cy="450" rx="5" ry="10" transform="rotate(-14 1096 450)"/></g>';
    o += '<path d="M1090 580C1072 552 1092 528 1094 504h20C1116 528 1136 552 1118 580z" fill="#E4DDCD"/>';
    /* guéridon */
    o += '<ellipse cx="1376" cy="886" rx="66" ry="8" fill="#000" opacity=".12"/><path d="M1340 742l-14 144M1412 742l14 144M1376 742v130" stroke="#3A3A37" stroke-width="5" stroke-linecap="round"/><rect x="1316" y="732" width="120" height="10" rx="2" fill="#2A2A28"/>';
    o += '<rect x="1340" y="716" width="72" height="8" fill="#F1ECE0"/><rect x="1346" y="724" width="62" height="8" fill="#C9A26B"/>';
    /* l'affiche */
    o += '<rect x="' + r1(x + 5) + '" y="' + r1(y + 9) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="#000" opacity="' + (fw ? '.16' : '.1') + '"/>';
    o += PT.svg(e, { cadre: true, pos: { x: x, y: y, w: w, h: h } }).svg;
    if (!fw) o += '<g fill="#2A2A28"><rect x="' + r1(x + w * 0.22 - 5) + '" y="' + r1(y - 7) + '" width="10" height="17" rx="1.5"/><rect x="' + r1(x + w * 0.78 - 5) + '" y="' + r1(y - 7) + '" width="10" height="17" rx="1.5"/></g>';
    /* cotes */
    var xc = r1(x + w + 26);
    o += '<g stroke="#15161B" stroke-width="1.5" opacity=".6" fill="none"><path d="M' + xc + ' ' + r1(y) + 'V' + r1(y + h) + 'M' + (xc - 7) + ' ' + r1(y) + 'h14M' + (xc - 7) + ' ' + r1(y + h) + 'h14"/><path d="M440 912H1160M440 904v16M1160 904v16"/></g>';
    o += '<text x="' + (xc + 14) + '" y="' + r1(cy + 6) + '" font-family="' + mono + '" font-size="19" fill="#15161B" opacity=".72">' + Math.round(f.h / 10) + ' cm</text>';
    o += '<text x="800" y="935" text-anchor="middle" font-family="' + mono + '" font-size="19" fill="#15161B" opacity=".72">enfilade de 180 cm</text>';
    return '<svg xmlns="http://www.w3.org/2000/svg" class="piece" viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="img" aria-label="L’affiche ' + esc(f.nom) + (fw ? ', cadre ' + esc(cad.nom.toLowerCase()) : ', sans cadre') + ', accrochée au-dessus d’une enfilade de 180 cm" style="font-variant-numeric:lining-nums">' + o + '</svg>';
  };

  /* ---------- Chargement des polices puis rendu des emplacements ---------- */
  var pret = null;
  PT.pret = function () {
    if (pret) return pret;
    var liste = [];
    PT.TYPOS.forEach(function (t) {
      liste.push(t.w + ' 40px "' + t.fam + '"', t.wFort + ' 40px "' + t.fam + '"', t.labW + ' 20px "' + t.lab + '"');
      if (t.ital) liste.push('italic ' + t.w + ' 40px "' + t.fam + '"');
      if (t.wLeger) liste.push(t.wLeger + ' 40px "' + t.fam + '"');
    });
    liste.push('400 20px "IBM Plex Mono"');
    var charge = (document.fonts && document.fonts.load)
      ? Promise.all(liste.map(function (f) { return document.fonts.load(f, 'Aé0').catch(function () {}); }))
      : Promise.resolve();
    pret = Promise.race([charge, new Promise(function (ok) { setTimeout(ok, 3500); })]);
    return pret;
  };

  /* <div data-affiche="toise" data-palette="…" data-cadre="chene" data-v='{"prenom":"Rose"}'> */
  PT.lireEmplacement = function (el) {
    var v = {};
    try { v = el.getAttribute('data-v') ? JSON.parse(el.getAttribute('data-v')) : {}; } catch (err) { v = {}; }
    return PT.etat(el.getAttribute('data-affiche'), {
      palette: el.getAttribute('data-palette'), typo: el.getAttribute('data-typo'),
      format: el.getAttribute('data-format'), cadre: el.getAttribute('data-cadre'), v: v
    });
  };
  PT.rendre = function (racine) {
    var els = (racine || document).querySelectorAll('[data-affiche]');
    Array.prototype.forEach.call(els, function (el) {
      var e = PT.lireEmplacement(el), m = PT.modele(el.getAttribute('data-affiche'));
      el.innerHTML = PT.svg(e, { cadre: true, titre: el.getAttribute('data-titre') || (m.nom + ', ' + PT.TYPES[m.type].nom.toLowerCase()) }).svg;
      el.classList.add('est-tiree');
      el._etat = e;
    });
  };
})();
