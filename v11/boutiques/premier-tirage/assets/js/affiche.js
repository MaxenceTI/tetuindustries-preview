/* =========================================================================
   Premier Tirage : moteur de composition des affiches (SVG)
   Chaque affiche est composée sur une largeur de 1000 unités ; la hauteur
   suit le format. Tout est dessiné ici : textes, toise, ciel, globe, cadres,
   vue dans une pièce. Aucune image, aucune requête : les positions d'étoiles,
   les constellations et les terres émergées viennent de donnees.js.
   Une seule grammaire pour tous les modèles : marge de 84 unités, trois
   épaisseurs de trait (EP), trois corps d'étiquette (13,5, 15,5 et 21).
   ========================================================================= */
(function () {
  'use strict';
  var PT = window.PT = window.PT || {};

  /* ---------- Référentiels ---------- */
  PT.FORMATS = [
    { id: '21x30', l: 210, h: 297, nom: '21 × 29,7 cm', court: '21 × 30', prix: 29 },
    { id: '30x40', l: 300, h: 400, nom: '30 × 40 cm', court: '30 × 40', prix: 39 },
    { id: '50x70', l: 500, h: 700, nom: '50 × 70 cm', court: '50 × 70', prix: 55 },
    { id: '70x100', l: 700, h: 1000, nom: '70 × 100 cm', court: '70 × 100', prix: 79 }
  ];
  PT.CADRES = [
    { id: 'sans', nom: 'Sans cadre', detail: 'Feuille seule, roulée en tube rigide', larg: 0, jours: 0, prix: { '21x30': 0, '30x40': 0, '50x70': 0, '70x100': 0 } },
    { id: 'chene', nom: 'Chêne massif', detail: 'Baguette de 18 mm, huilée', larg: 18, jours: 3, teinte: '#C9A26B', fonce: '#A47E49', clair: '#DDBB88', prix: { '21x30': 29, '30x40': 39, '50x70': 59, '70x100': 95 } },
    { id: 'noir', nom: 'Frêne teinté noir', detail: 'Baguette de 14 mm, veinage apparent', larg: 14, jours: 3, teinte: '#222220', fonce: '#0E0E0D', clair: '#3A3A37', prix: { '21x30': 26, '30x40': 35, '50x70': 54, '70x100': 89 } }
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
      mises: [{ id: 'globe', nom: 'Globe' }, { id: 'coordonnees', nom: 'Coordonnées' }, { id: 'mire', nom: 'Mire' }],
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
      accroche: 'Le ciel de votre date, rond comme une carte d’astronome, votre phrase en dessous.', v: {} },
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
    { id: 'globe', type: 'lieu', mise: 'globe', nom: 'Le Globe', palette: 'sapin', typo: 'garalde', occasions: ['cremaillere', 'anniversaire'],
      accroche: 'La Terre vue juste au-dessus de votre point, méridiens et parallèles tous les quinze degrés.', v: {} },
    { id: 'coordonnees', type: 'lieu', mise: 'coordonnees', nom: 'Les Coordonnées', palette: 'encre', typo: 'geometrique', occasions: ['cremaillere', 'mariage'],
      accroche: 'Latitude et longitude en grand corps, rien d’autre.', v: { nom: 'Rue des Carmes', legende: 'Notre première adresse à deux', lat: '47.2184', lon: '-1.5536', ldate: 'Nantes, mai 2023' } },
    { id: 'mire', type: 'lieu', mise: 'mire', nom: 'La Mire', palette: 'brique', typo: 'etroite', occasions: ['mariage', 'anniversaire'],
      accroche: 'Deux axes, sept cercles, un point : exactement là.', v: { nom: 'Cap Ferret', legende: 'Là où tu as dit oui', lat: '44.6208', lon: '-1.2472', ldate: '19 juillet 2025' } }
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
  /* l'ancien modèle « Le Relief » est devenu « Le Globe » : les liens et paniers enregistrés suivent */
  function alias(mise) { return mise === 'relief' ? 'globe' : mise; }
  PT.modele = function (id) { return parId(PT.MODELES, alias(id)); };
  PT.modelePour = function (type, mise) {
    mise = alias(mise);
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
  function heureFr(s) { var m = /^(\d{1,2}):(\d{2})/.exec(s || ''); return m ? (+m[1]) + ' h ' + m[2] : ''; }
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
    return '<g transform="translate(' + r1(x) + ' ' + r1(y) + ')' + (decroit ? ' scale(-1 1)' : '') + '"><circle r="' + r + '" fill="none" stroke="' + contour + '" stroke-width="1.2"/><path d="' + d + '" fill="' + plein + '"/></g>';
  }

  /* ---------- Épaisseurs de trait communes à tous les modèles ---------- */
  var EP = { f: 1.2, m: 1.6, F: 2.4 };

  /* ---------- Données des dessins (donnees.js), décodées une fois ---------- */
  var DON = null;
  function donnees() {
    if (DON) return DON;
    var src = window.PT_DONNEES || { etoiles: '', lignes: '', terres: '' }, s = src.etoiles, e = [], l = [], t = [], i;
    function n36(ch, a, b) { return parseInt(ch.substr(a, b), 36); }
    for (i = 0; i + 8 <= s.length; i += 8) e.push([n36(s, i, 3) / 100, n36(s, i + 3, 3) / 100 - 90, n36(s, i + 6, 2) / 10 - 2]);
    src.lignes.split(';').forEach(function (cn) {
      cn.split(',').forEach(function (p) {
        var pts = [], j;
        for (j = 0; j + 6 <= p.length; j += 6) pts.push([n36(p, j, 3) / 100, n36(p, j + 3, 3) / 100 - 90]);
        if (pts.length > 1) l.push(pts);
      });
    });
    src.terres.split(',').forEach(function (p) {
      var pts = [], j;
      for (j = 0; j + 6 <= p.length; j += 6) pts.push([n36(p, j, 3) / 10 - 180, n36(p, j + 3, 3) / 10 - 90]);
      if (pts.length > 2) t.push(pts);
    });
    return (DON = { etoiles: e, lignes: l, terres: t });
  }

  /* ---------- Lieux connus pour la carte du ciel (latitude, longitude) ---------- */
  var LIEUX = [
    ['Nice', 43.7102, 7.262], ['Montpellier', 43.6108, 3.8767], ['Angers', 47.4784, -0.5632], ['Tours', 47.3941, 0.6848],
    ['Uzès', 44.0125, 4.4197], ['Grenoble', 45.1885, 5.7245], ['Dijon', 47.322, 5.0415], ['Reims', 49.2583, 4.0317],
    ['Rouen', 49.4432, 1.0999], ['Caen', 49.1829, -0.3707], ['Brest', 48.3904, -4.4861], ['Le Mans', 48.0061, 0.1996],
    ['Clermont-Ferrand', 45.7772, 3.087], ['Limoges', 45.8336, 1.2611], ['Poitiers', 46.5802, 0.3404], ['La Rochelle', 46.1603, -1.1511],
    ['Orléans', 47.9029, 1.9093], ['Metz', 49.1193, 6.1757], ['Nancy', 48.6921, 6.1844], ['Besançon', 47.2378, 6.0241],
    ['Avignon', 43.9493, 4.8055], ['Nîmes', 43.8367, 4.3601], ['Perpignan', 42.6887, 2.8948], ['Pau', 43.2951, -0.3708],
    ['Bayonne', 43.4929, -1.4748], ['Toulon', 43.1242, 5.928], ['Saint-Étienne', 45.4397, 4.3872], ['Amiens', 49.8941, 2.2958],
    ['Le Havre', 49.4944, 0.1079], ['Arcachon', 44.6586, -1.1689], ['Cap Ferret', 44.6208, -1.2472], ['Saint-Malo', 48.6493, -2.0257],
    ['Vannes', 47.6582, -2.7608], ['Quimper', 47.9961, -4.1024], ['Chambéry', 45.5646, 5.9178], ['Colmar', 48.0794, 7.3585],
    ['Mulhouse', 47.7508, 7.3359], ['Bastia', 42.6977, 9.4508], ['Aix-en-Provence', 43.5297, 5.4474], ['Versailles', 48.8049, 2.1204]
  ];
  function cleLieu(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, ' ').trim(); }
  function trouveLieu(nom) {
    var k = cleLieu(nom), liste = PT.VILLES.concat(LIEUX), i;
    for (i = 0; k && i < liste.length; i++) if (cleLieu(liste[i][0]) === k) return { lat: liste[i][1], lon: liste[i][2], trouve: true };
    return { lat: 46.6, lon: 2.4, trouve: false }; /* centre de la France métropolitaine */
  }
  PT.trouveLieu = trouveLieu;

  /* heure saisie à l'heure de Paris (heure d'été du dernier dimanche de mars au dernier dimanche d'octobre, depuis 1976) */
  function dernierDimanche(a, m) { var d = new Date(Date.UTC(a, m + 1, 0)); return d.getUTCDate() - d.getUTCDay(); }
  function instantUT(d, heure) {
    var t = Date.UTC(d.a, d.m - 1, d.j) + heureDec(heure) * 3600000, ete = false;
    if (d.a >= 1976) {
      var u = t - 3600000;
      ete = u >= Date.UTC(d.a, 2, dernierDimanche(d.a, 2), 1) && u < Date.UTC(d.a, 9, dernierDimanche(d.a, 9), 1);
    }
    return t - (ete ? 2 : 1) * 3600000;
  }

  /* ---------- Ciel réel : chaque étoile ramenée à sa hauteur et à son azimut pour l'instant et le lieu ---------- */
  var cacheCiel = {};
  function ciel(n) {
    if (cacheCiel[n.cle]) return cacheCiel[n.cle];
    var D = donnees(), rad = Math.PI / 180, jd = n.ut / 86400000 + 2440587.5;
    var tsl = 280.46061837 + 360.98564736629 * (jd - 2451545) + n.coord.lon;
    var sp = Math.sin(n.coord.lat * rad), cp = Math.cos(n.coord.lat * rad);
    function horizon(ad, de) { /* → [hauteur en degrés, azimut en radians compté du nord vers l'est] */
      var H = (tsl - ad) * rad, d = de * rad, sd = Math.sin(d), cd = Math.cos(d), ch = Math.cos(H);
      return [Math.asin(sd * sp + cd * cp * ch) / rad, Math.atan2(-cd * Math.sin(H), sd * cp - cd * sp * ch)];
    }
    return (cacheCiel[n.cle] = {
      etoiles: D.etoiles.map(function (s) { var h = horizon(s[0], s[1]); h.push(s[2]); return h; }),
      lignes: D.lignes.map(function (pts) { return pts.map(function (p) { return horizon(p[0], p[1]); }); })
    });
  }
  /* projection stéréographique centrée sur le zénith : nord en haut, est à gauche, comme quand on lève les yeux */
  function projette(h, cx, cy, Rh) {
    var r = Rh * Math.tan((90 - h[0]) * Math.PI / 360);
    return [cx - r * Math.sin(h[1]), cy - r * Math.cos(h[1])];
  }
  /* dessine le ciel : centre (cx, cy), rayon de l'horizon Rh, test d'appartenance, zone à éviter */
  function dessineCiel(c, n, cx, cy, Rh, dedans, evite, coul) {
    var s = ciel(n), o = [], brillantes = [], i, k, p, P, dl = '', faibles = '', moyennes = '';
    function libre(px, py, marge) {
      if (!dedans(px, py, marge || 0)) return false;
      return !(evite && px > evite[0] && px < evite[2] && py > evite[1] && py < evite[3]);
    }
    /* constellations : un trait fin, interrompu avant chaque étoile */
    for (k = 0; k < s.lignes.length; k++) {
      var pts = s.lignes[k];
      for (i = 1; i < pts.length; i++) {
        if (pts[i - 1][0] < 0 || pts[i][0] < 0) continue;
        var A = projette(pts[i - 1], cx, cy, Rh), B = projette(pts[i], cx, cy, Rh);
        if (!libre(A[0], A[1], 4) || !libre(B[0], B[1], 4)) continue;
        var dx = B[0] - A[0], dy = B[1] - A[1], L = Math.sqrt(dx * dx + dy * dy);
        if (L < 20) continue;
        dl += 'M' + r1(A[0] + dx * 8 / L) + ' ' + r1(A[1] + dy * 8 / L) + 'L' + r1(B[0] - dx * 8 / L) + ' ' + r1(B[1] - dy * 8 / L);
      }
    }
    if (dl) o.push('<path d="' + dl + '" stroke="' + coul.etoile + '" stroke-width="' + EP.f + '" stroke-linecap="round" opacity=".55" fill="none"/>');
    /* étoiles visibles à l'œil nu, du plus faible au plus brillant */
    for (i = s.etoiles.length - 1; i >= 0; i--) {
      p = s.etoiles[i];
      if (p[0] < 0) continue;
      P = projette(p, cx, cy, Rh);
      var m = p[2], ray = 0.95 + 0.82 * (5 - m);
      if (!libre(P[0], P[1], ray + 2)) continue;
      if (m > 4) faibles += 'M' + r1(P[0]) + ' ' + r1(P[1]) + 'h.01';
      else if (m > 3) moyennes += 'M' + r1(P[0]) + ' ' + r1(P[1]) + 'h.01';
      else brillantes.push('<circle cx="' + r1(P[0]) + '" cy="' + r1(P[1]) + '" r="' + r1(ray) + '" fill="' + coul.etoile + '"/>');
    }
    if (faibles) o.push('<path d="' + faibles + '" stroke="' + coul.etoile + '" stroke-width="2" stroke-linecap="round" opacity=".7" fill="none"/>');
    if (moyennes) o.push('<path d="' + moyennes + '" stroke="' + coul.etoile + '" stroke-width="3.4" stroke-linecap="round" opacity=".9" fill="none"/>');
    return o.concat(brillantes).join('');
  }
  function scintille(x, y, l, coul) {
    var e = l * 0.11;
    return '<path d="M' + r1(x) + ' ' + r1(y - l) + 'L' + r1(x + e) + ' ' + r1(y - e) + 'L' + r1(x + l) + ' ' + r1(y) + 'L' + r1(x + e) + ' ' + r1(y + e) + 'L' + r1(x) + ' ' + r1(y + l) + 'L' + r1(x - e) + ' ' + r1(y + e) + 'L' + r1(x - l) + ' ' + r1(y) + 'L' + r1(x - e) + ' ' + r1(y - e) + 'Z" fill="' + coul + '"/>';
  }

  /* ---------- Contexte de composition ---------- */
  var compteur = 0;
  function contexte(e, seuil) {
    var f = PT.format(e.format), pal = PT.palette(e.palette), ty = PT.typo(e.typo);
    var c = {
      W: 1000, H: Math.round(1000 * f.h / f.l), M: 84, fmt: f, ty: ty, v: e.v[e.type] || {}, out: [], avert: [], info: {}, uid: 'pt' + (++compteur), seuil: seuil || 0,
      p: { papier: pal.papier, encre: pal.encre, accent: pal.accent, doux: mix(pal.encre, pal.papier, pal.sombre ? 0.36 : 0.3), filet: mix(pal.encre, pal.papier, 0.55), sombre: !!pal.sombre },
      D: { fam: ty.fam, w: ty.w }, F: { fam: ty.fam, w: ty.wFort },
      I: ty.ital ? { fam: ty.fam, w: ty.w, it: 1 } : { fam: ty.fam, w: ty.wLeger || ty.w },
      L: { fam: ty.lab, w: ty.labW }
    };
    /* en vignette, un texte qui ferait moins de 3 px à l’écran n’est pas dessiné : il ne ferait qu’une tache grise */
    c.t = function (x, y, s, f2, corps, o) {
      if (!s || corps < c.seuil) return;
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
    c.trait = function (x1, y1, x2, y2, ep, coul) { c.out.push('<path d="M' + r1(x1) + ' ' + r1(y1) + 'L' + r1(x2) + ' ' + r1(y2) + '" stroke="' + (coul || c.p.encre) + '" stroke-width="' + (ep || EP.m) + '" fill="none"/>'); };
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
      if (i % 10 === 0 && i > 0) c.lab(x0 - 14, y + 5.5, String(i), 15.5, { ancre: 'end', approche: 0 });
    }
    c.out.push('<path d="' + d + '" stroke="' + P.encre + '" stroke-width="' + EP.f + '" fill="none"/>');
    c.trait(x0, yt, x0, yb, EP.F);
    c.trait(x0 - 26, yb, x0 + 72, yb, EP.F);
    c.trait(x0, yt, x0 + 72, yt, EP.F, P.accent);
    c.out.push('<path d="M' + (x0 + 72) + ' ' + r1(yt) + 'l14 -8v16z" fill="' + P.accent + '"/>');
    c.info.echelle = k;

    /* le prénom se pose sur la graduation du jour de naissance, la fiche des mesures descend jusqu'au pied de la toise */
    var xL = 304, xR = W - M, tw = xR - xL;
    var corps = c.ajuste(n.prenom, c.D, tw, 196, 122, 'prenom', c.ty.serre), cap = hCap(c.D, corps);
    var yn = Math.max(M + cap, yt);
    c.t(xL - corps * 0.035, yn, n.prenom, c.D, corps, { approche: c.ty.serre });
    var phrase = n.jour ? 'Un ' + n.jour + ' ' + de(n.mois) + (n.lieu ? ', à ' + n.lieu : '') : n.lieu;
    var yp = yn + 68;
    c.t(xL, yp, phrase, c.I, c.ajuste(phrase, c.I, tw, 37), {});
    var mesures = [['Date', n.date], ['Heure', n.heure], ['Poids', n.poids], ['Taille', n.taille]];
    var yA = yp + 76, yB = yb - 66, pas = (yB - yA) / 4;
    c.trait(xL, yA, xR, yA, EP.m);
    for (i = 0; i < 4; i++) {
      y = yA + pas * (i + 1);
      c.lab(xL, y - 28, mesures[i][0], 13.5, { coul: P.doux });
      c.t(xR, y - 26, mesures[i][1], c.D, c.ajuste(mesures[i][1], c.D, tw * 0.6, 46), { ancre: 'end' });
      c.trait(xL, y, xR, y, i === 3 ? EP.m : EP.f, i === 3 ? P.encre : P.filet);
    }
    c.lab(xL, yb, k === 1 ? 'Toise imprimée à taille réelle · échelle 1:1' : 'Toise imprimée à l’échelle 1:' + k, 13.5, { coul: P.doux, approche: Math.min(c.ty.labTrack, 0.14) });
  };
  naissance.fiche = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesNaissance(c), cx = W / 2;
    etoile4(c, cx, H * 0.105, 17);
    c.lab(cx, H * 0.178, 'Bienvenue', 15.5, { ancre: 'middle', approche: 0.42 });
    var corps = c.ajuste(n.prenom, c.D, 800, 226, 140, 'prenom', c.ty.serre), cap = hCap(c.D, corps);
    var yn = H * 0.385 + cap / 2;
    c.t(cx, yn, n.prenom, c.D, corps, { ancre: 'middle', approche: c.ty.serre });
    var phrase = [n.jour ? n.jour + ' ' + n.date : '', n.heure ? 'à ' + n.heure : ''].filter(Boolean).join(', ');
    c.t(cx, yn + corps * 0.3 + 58, phrase, c.I, c.ajuste(phrase, c.I, 780, 41), { ancre: 'middle' });
    c.trait(cx - 46, H * 0.615, cx + 46, H * 0.615, EP.F, P.accent);
    var yc = H * 0.705, cols = [['Poids', n.poids], ['Taille', n.taille], ['Lieu', n.lieu]], i, x;
    for (i = 0; i < 3; i++) {
      x = cx + (i - 1) * 272;
      c.lab(x, yc, cols[i][0], 13.5, { ancre: 'middle', coul: P.doux });
      c.t(x, yc + 60, cols[i][1], c.D, c.ajuste(cols[i][1], c.D, 236, 44), { ancre: 'middle' });
      if (i) c.trait(x - 136, yc - 16, x - 136, yc + 72, EP.f, P.filet);
    }
    c.lab(cx, H - M, n.num.filter(Boolean).join(' · '), 15.5, { ancre: 'middle', approche: 0.34, coul: P.doux });
  };
  naissance.chiffres = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesNaissance(c), i;
    c.lab(M, M + 14, n.lieu || 'Naissance', 15.5, {});
    c.lab(W - M, M + 14, n.jour || '', 15.5, { ancre: 'end', coul: P.doux });
    c.trait(M, M + 36, W - M, M + 36, EP.m);
    var y0 = M + 36, yf = H * 0.7, lh = (yf - y0) / 3, ratio = hCap(c.F, 100, '0') / 100;
    var corps = Math.min(lh * 0.72 / ratio, 560 / (larg('00', c.F, 100, c.ty.serre) / 100));
    var infos = [['Heure', n.heure], ['Poids', n.poids], ['Taille', n.taille]];
    for (i = 0; i < 3; i++) {
      var base = y0 + lh * i + lh * 0.5 + corps * ratio / 2;
      c.t(M - corps * 0.045, base, n.num[i], c.F, corps, { approche: c.ty.serre, coul: i === 1 ? P.accent : P.encre });
      c.lab(W - M, base - 56, infos[i][0], 13.5, { ancre: 'end', coul: P.doux });
      c.t(W - M, base, infos[i][1], c.D, c.ajuste(infos[i][1], c.D, 260, 44), { ancre: 'end' });
      c.trait(M, y0 + lh * (i + 1), W - M, y0 + lh * (i + 1), i === 2 ? EP.m : EP.f, i === 2 ? P.encre : P.filet);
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
    o.coord = trouveLieu(o.lieu);
    o.ut = instantUT(d || lireDate('2025-06-14'), v.heure || '22:00');
    o.cle = o.ut + '|' + o.coord.lat + '|' + o.coord.lon;
    o.ligne = [o.date, o.heure, o.lieu].filter(Boolean).join(' · ');
    o.lune = d ? lune(d, v.heure) : null;
    c.info.lune = o.lune ? o.lune.nom : '';
    c.info.lieuCiel = o.coord.trouve ? o.lieu : '';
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
    c.lab(cx, yt + 108, n.ligne, c.ajuste(maj(n.ligne), c.L, 800, 15.5, 0, null, c.ty.labTrack), { ancre: 'middle', coul: c.p.doux });
    if (n.lune && 13.5 >= c.seuil) {
      var txt = maj(n.lune.nom), lw = larg(txt, c.L, 13.5, c.ty.labTrack);
      c.out.push(glypheLune(cx - lw / 2 - 12, H - M - 4.5, 8, n.lune.f, c.p.encre, c.p.encre));
      c.lab(cx + 12, H - M, n.lune.nom, 13.5, { ancre: 'middle', coul: c.p.doux });
    }
  }
  var cielM = {};
  cielM.disque = function (c) {
    var W = c.W, M = c.M, P = c.p, n = donneesCiel(c), K = couleursCiel(P), cx = W / 2, R = 352, cy = M + 56 + R, i, a, d = '';
    c.out.push('<clipPath id="' + c.uid + 'c"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/></clipPath>');
    c.out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + K.fond + '"/>');
    /* grille de hauteur et d'azimut : cercles à 30° et 60° au-dessus de l'horizon, rayons tous les 30° */
    var r30 = R * Math.tan(Math.PI / 6), r60 = R * Math.tan(Math.PI / 12);
    var g = '<g fill="none" stroke="' + K.etoile + '" stroke-width="' + EP.f + '" opacity=".18"><circle cx="' + cx + '" cy="' + cy + '" r="' + r1(r60) + '"/><circle cx="' + cx + '" cy="' + cy + '" r="' + r1(r30) + '"/>';
    for (i = 0; i < 12; i++) { a = i * Math.PI / 6; g += '<path d="M' + r1(cx + Math.cos(a) * r60) + ' ' + r1(cy + Math.sin(a) * r60) + 'L' + r1(cx + Math.cos(a) * R) + ' ' + r1(cy + Math.sin(a) * R) + '"/>'; }
    c.out.push(g + '</g>');
    c.out.push('<g clip-path="url(#' + c.uid + 'c)">' + dessineCiel(c, n, cx, cy, R, function (x, y, m) { var dx = x - cx, dy = y - cy; return Math.sqrt(dx * dx + dy * dy) < R - m; }, null, K) + '</g>');
    c.out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 15) + '" fill="none" stroke="' + P.encre + '" stroke-width="' + EP.m + '"/>');
    for (i = 0; i < 72; i++) { a = i * Math.PI / 36; var l1 = R + 15, l2 = R + (i % 6 === 0 ? 29 : 22); if (i % 18 === 0) continue; d += 'M' + r1(cx + Math.cos(a) * l1) + ' ' + r1(cy + Math.sin(a) * l1) + 'L' + r1(cx + Math.cos(a) * l2) + ' ' + r1(cy + Math.sin(a) * l2); }
    c.out.push('<path d="' + d + '" stroke="' + P.encre + '" stroke-width="' + EP.f + '" fill="none"/>');
    /* vu d'en dessous : l'est est à gauche, l'ouest à droite */
    var card = [['N', 0, -1], ['E', -1, 0], ['S', 0, 1], ['O', 1, 0]];
    for (i = 0; i < 4; i++) c.lab(cx + card[i][1] * (R + 36), cy + card[i][2] * (R + 36) + 5.5, card[i][0], 15.5, { ancre: 'middle', approche: 0 });
    texteCiel(c, n, cy + R + 76, K);
  };
  cielM.pleine = function (c) {
    var W = c.W, H = c.H, P = c.p, n = donneesCiel(c), K = couleursCiel(P), b = 46, x0 = 116;
    c.out.push('<clipPath id="' + c.uid + 'c"><rect x="' + b + '" y="' + b + '" width="' + (W - 2 * b) + '" height="' + (H - 2 * b) + '"/></clipPath>');
    c.out.push('<rect x="' + b + '" y="' + b + '" width="' + (W - 2 * b) + '" height="' + (H - 2 * b) + '" fill="' + K.fond + '"' + (P.sombre ? ' stroke="' + P.filet + '" stroke-width="' + EP.f + '"' : '') + '/>');
    var f = c.ty.ital ? c.I : c.D, corps = c.ajuste(n.titre, f, W - 2 * x0, 74, 42, 'titre'), yt = H - 262;
    var lt = larg(n.titre, f, corps), ln = larg(maj(n.noms), c.L, 21, 0.28), ll = larg(maj(n.ligne), c.L, 15.5, c.ty.labTrack);
    var ev = [b, yt - corps * 0.95, x0 + Math.max(lt, ln, ll) + 40, H - b];
    /* toute la feuille au-dessus de l'horizon : l'horizon passe par les coins */
    var Rh = Math.sqrt(Math.pow(W / 2 - b, 2) + Math.pow(H / 2 - b, 2));
    c.out.push('<g clip-path="url(#' + c.uid + 'c)">' + dessineCiel(c, n, W / 2, H / 2, Rh, function (x, y, m) { return x > b + m && x < W - b - m && y > b + m && y < H - b - m; }, ev, K) + '</g>');
    c.t(x0, yt, n.titre, f, corps, { coul: K.texte });
    c.lab(x0, yt + 62, n.noms, c.ajuste(maj(n.noms), c.L, W - 2 * x0, 21, 0, null, 0.28), { approche: 0.28, coul: K.texte });
    c.lab(x0, yt + 104, n.ligne, c.ajuste(maj(n.ligne), c.L, W - 2 * x0, 15.5, 0, null, c.ty.labTrack), { coul: K.doux });
    if (n.lune && 13.5 >= c.seuil) {
      c.out.push(glypheLune(x0 + 8, H - 108.5, 8, n.lune.f, K.texte, K.texte));
      c.lab(x0 + 28, H - 104, n.lune.nom, 13.5, { coul: K.doux });
    }
  };
  cielM.arche = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesCiel(c), K = couleursCiel(P), cx = W / 2, r = 286, yh = M + 8, yb = Math.round(H * 0.652);
    function arc(dec) { var rr = r + dec; return 'M' + (cx - rr) + ' ' + (yb + dec) + 'V' + (yh + r) + 'A' + rr + ' ' + rr + ' 0 0 1 ' + (cx + rr) + ' ' + (yh + r) + 'V' + (yb + dec) + 'Z'; }
    c.out.push('<clipPath id="' + c.uid + 'c"><path d="' + arc(0) + '"/></clipPath>');
    c.out.push('<path d="' + arc(0) + '" fill="' + K.fond + '"/>');
    var cyc = (yh + yb) / 2, Rh = Math.sqrt(r * r + Math.pow((yb - yh) / 2, 2));
    c.out.push('<g clip-path="url(#' + c.uid + 'c)">' + dessineCiel(c, n, cx, cyc, Rh, function (x, y, m) {
      if (x < cx - r + m || x > cx + r - m || y > yb - m) return false;
      if (y >= yh + r) return true;
      var dx = x - cx, dy = y - (yh + r); return Math.sqrt(dx * dx + dy * dy) < r - m;
    }, null, K) + '</g>');
    c.out.push('<path d="' + arc(15) + '" fill="none" stroke="' + P.encre + '" stroke-width="' + EP.m + '"/>');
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
    c.trait(M, M, W - M, M, EP.m);
    c.lab(M, M + 38, n.titre, 15.5, { coul: P.accent });
    c.lab(W - M, M + 38, n.noms.length > 1 ? n.noms.length + ' prénoms' : '', 15.5, { ancre: 'end', coul: P.doux });
    c.trait(M, H - M - 54, W - M, H - M - 54, EP.m);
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
    c.lab(cx, M + 76, n.titre, 15.5, { ancre: 'middle', approche: 0.34 });
    var fm = c.ty.ital ? c.I : c.D;
    c.trait(cx - 40, H - M - 66, cx + 40, H - M - 66, EP.F, P.accent);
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
    c.trait(M, M + 36, W - M, M + 36, EP.m);
    var fm = c.ty.ital ? c.I : c.D, yBas = H - M - 60;
    c.trait(M, yBas, W - M, yBas, EP.m);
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
      c.lab(x, base + Math.max(40, corps * 0.16), n.noms[i], c.ajuste(maj(n.noms[i]), c.L, cw - 40, 15.5, 0, null, 0.28), { ancre: 'middle', approche: 0.28 });
      if (col) c.trait(M + cw * col, yc + 26, M + cw * col, yc + ch - 26, EP.f, P.filet);
      if (rg && col === 0) c.trait(M, yc, W - M, yc, EP.f, P.filet);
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
      la: isFinite(la) ? borne(la, -90, 90) : 46.6, lo: isFinite(lo) ? lo : 2.4
    };
  }
  function texteLieu(c, n, yHaut) {
    var W = c.W, H = c.H, M = c.M, cx = W / 2, zone = H - M - yHaut;
    var corps = c.ajuste(n.nom, c.D, 820, 98, 54, 'nom', c.ty.serre), yn = yHaut + zone * 0.34;
    c.t(cx, yn, n.nom, c.D, corps, { ancre: 'middle', approche: c.ty.serre });
    var co = [n.lat, n.lon].filter(Boolean).join('  ·  ');
    c.lab(cx, yn + 58, co, c.ajuste(maj(co), c.L, 820, 21, 0, null, Math.min(c.ty.labTrack, 0.14)), { ancre: 'middle', approche: Math.min(c.ty.labTrack, 0.14) });
    var fm = c.ty.ital ? c.I : c.D;
    c.t(cx, yn + 116, n.legende, fm, c.ajuste(n.legende, fm, 800, 33, 22, 'legende'), { ancre: 'middle' });
    c.lab(cx, H - M, n.date, 13.5, { ancre: 'middle', coul: c.p.doux });
  }
  function repere(c, x, y) {
    c.out.push('<circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="19" fill="' + c.p.papier + '"/><circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="16" fill="none" stroke="' + c.p.accent + '" stroke-width="' + EP.m + '"/><circle cx="' + r1(x) + '" cy="' + r1(y) + '" r="6.5" fill="' + c.p.accent + '"/>');
  }
  var lieu = {};
  /* Le Globe : la Terre en projection orthographique, vue juste au-dessus du point saisi (terres de Natural Earth). */
  lieu.globe = function (c) {
    var W = c.W, M = c.M, P = c.p, n = donneesLieu(c), cx = W / 2, R = 352, cy = M + 56 + R, rad = Math.PI / 180, D = donnees();
    var s0 = Math.sin(n.la * rad), c0 = Math.cos(n.la * rad), la, lo;
    function pr(lon, lat) {
      var l = lat * rad, dl = (lon - n.lo) * rad, cl = Math.cos(l);
      return [cx + R * cl * Math.sin(dl), cy - R * (c0 * Math.sin(l) - s0 * cl * Math.cos(dl)), s0 * Math.sin(l) + c0 * cl * Math.cos(dl) >= 0];
    }
    /* trace les parties visibles d'une suite de points */
    function trace(pts, ferme) {
      var d = '', ouvert = false, j, A, B;
      for (j = 1; j < pts.length + (ferme ? 1 : 0); j++) {
        A = pts[j - 1]; B = pts[j % pts.length];
        if (A[2] && B[2]) { d += (ouvert ? 'L' : 'M' + r1(A[0]) + ' ' + r1(A[1]) + 'L') + r1(B[0]) + ' ' + r1(B[1]); ouvert = true; } else ouvert = false;
      }
      return d;
    }
    var grille = '', fond = '', cotes = '', pts;
    for (la = -75; la <= 75; la += 15) { pts = []; for (lo = -180; lo <= 180; lo += 3) pts.push(pr(lo, la)); grille += trace(pts, false); }
    for (lo = -180; lo < 180; lo += 15) { pts = []; for (la = -90; la <= 90; la += 3) pts.push(pr(lo, la)); grille += trace(pts, false); }
    D.terres.forEach(function (anneau) {
      var q = anneau.map(function (p) { return pr(p[0], p[1]); });
      if (!q.some(function (p) { return p[2]; })) return;
      /* remplissage : les points de la face cachée sont ramenés sur le bord du globe */
      fond += 'M' + q.map(function (p) {
        if (p[2]) return r1(p[0]) + ' ' + r1(p[1]);
        var dx = p[0] - cx, dy = p[1] - cy, k = R / (Math.sqrt(dx * dx + dy * dy) || 1);
        return r1(cx + dx * k) + ' ' + r1(cy + dy * k);
      }).join('L') + 'Z';
      cotes += trace(q, true);
    });
    c.out.push('<clipPath id="' + c.uid + 'c"><circle cx="' + cx + '" cy="' + cy + '" r="' + R + '"/></clipPath>');
    c.out.push('<g clip-path="url(#' + c.uid + 'c)">' +
      '<path d="' + grille + '" stroke="' + P.encre + '" stroke-width="' + EP.f + '" opacity=".26" fill="none"/>' +
      '<path d="' + fond + '" fill="' + mix(P.papier, P.encre, 0.15) + '"/>' +
      '<path d="' + cotes + '" stroke="' + P.encre + '" stroke-width="' + EP.f + '" stroke-linejoin="round" fill="none"/></g>');
    c.out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="' + P.encre + '" stroke-width="' + EP.m + '"/>');
    c.out.push('<circle cx="' + cx + '" cy="' + cy + '" r="' + (R + 15) + '" fill="none" stroke="' + P.encre + '" stroke-width="' + EP.f + '"/>');
    repere(c, cx, cy);
    texteLieu(c, n, cy + R + 76);
  };
  lieu.coordonnees = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesLieu(c), TW = W - 2 * M;
    c.lab(M, M + 14, n.date || 'Position', 15.5, {});
    c.lab(W - M, M + 14, 'Latitude · Longitude', 15.5, { ancre: 'end', coul: P.doux });
    c.trait(M, M + 36, W - M, M + 36, EP.m);
    var f = { fam: c.ty.fam, w: c.ty.wLeger || c.ty.w }, ratio = hCap(f, 100, '0') / 100;
    var corps = Math.min(c.ajuste(n.lat, f, TW, 178, 0, null, c.ty.serre), c.ajuste(n.lon, f, TW, 178, 0, null, c.ty.serre));
    /* les deux lignes de chiffres centrées entre le filet du haut et celui du bas */
    var yr = H - M - 204, bloc = 2 * corps * ratio + 207;
    var y1 = (M + 36 + yr) / 2 - bloc / 2 + 13, y2 = y1 + corps * ratio + 150;
    c.lab(M, y1, 'Latitude', 13.5, { coul: P.doux });
    c.t(M - corps * 0.04, y1 + 44 + corps * ratio, n.lat, f, corps, { approche: c.ty.serre });
    c.lab(M, y2, 'Longitude', 13.5, { coul: P.doux });
    c.t(M - corps * 0.04, y2 + 44 + corps * ratio, n.lon, f, corps, { approche: c.ty.serre, coul: P.accent });
    c.trait(M, yr, W - M, yr, EP.m);
    repere(c, W - M - 19, yr);
    var cn = c.ajuste(n.nom, c.D, TW, 92, 52, 'nom', c.ty.serre);
    c.t(M - cn * 0.03, H - M - 72, n.nom, c.D, cn, { approche: c.ty.serre });
    var fm = c.ty.ital ? c.I : c.D;
    c.t(M, H - M, n.legende, fm, c.ajuste(n.legende, fm, TW, 33, 22, 'legende'), {});
  };
  lieu.mire = function (c) {
    var W = c.W, H = c.H, M = c.M, P = c.p, n = donneesLieu(c), px = W / 2, py = Math.round(H * 0.385), i, a, d = '', pas = 43, RM = pas * 7;
    for (i = 1; i <= 7; i++) c.out.push('<circle cx="' + px + '" cy="' + py + '" r="' + (pas * i) + '" fill="none" stroke="' + P.encre + '" stroke-width="' + (i === 7 ? EP.m : EP.f) + '"/>');
    for (i = 0; i < 72; i++) { a = i * Math.PI / 36; if (i % 18 === 0) continue; var l2 = RM + (i % 6 === 0 ? 16 : 9); d += 'M' + r1(px + Math.cos(a) * RM) + ' ' + r1(py + Math.sin(a) * RM) + 'L' + r1(px + Math.cos(a) * l2) + ' ' + r1(py + Math.sin(a) * l2); }
    c.out.push('<path d="' + d + '" stroke="' + P.encre + '" stroke-width="' + EP.f + '" fill="none"/>');
    c.trait(M, py, px - 26, py, EP.f); c.trait(px + 26, py, W - M, py, EP.f);
    c.trait(px, M, px, py - 26, EP.f); c.trait(px, py + 26, px, py + RM + 54, EP.f);
    repere(c, px, py);
    c.lab(W - M, py - 14, n.lat, 13.5, { ancre: 'end', approche: 0.08 });
    c.lab(M, py - 14, 'Latitude', 13.5, { coul: P.doux, approche: 0.08 });
    c.lab(px + 14, M + 2, n.lon, 13.5, { ancre: 'end', approche: 0.08, rot: -90 });
    c.lab(px - 14, M + 2, 'Longitude', 13.5, { coul: P.doux, approche: 0.08, rot: 90 });
    texteLieu(c, n, py + RM + 84);
  };

  var COMPOSE = { naissance: naissance, ciel: cielM, famille: famille, lieu: lieu };

  /* ---------- Sortie : affiche seule, encadrée, ou dans une pièce ---------- */
  PT.compose = function (e, seuil) {
    var c = contexte(e, seuil), fn = (COMPOSE[e.type] || {})[alias(e.mise)];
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
  /* opts : { cadre:bool, pos:{x,y,w,h} (svg imbriqué), titre, px: largeur affichée en pixels (vignettes) } */
  PT.svg = function (e, opts) {
    opts = opts || {};
    var cad = PT.cadre(e.cadre), avecCadre = opts.cadre && cad.larg > 0;
    var fw = avecCadre ? cad.larg * 1000 / PT.format(e.format).l : 0;
    var comp = PT.compose(e, opts.px > 0 ? 3 * (1000 + 2 * fw) / opts.px : 0), TW = comp.W + 2 * fw, TH = comp.H + 2 * fw;
    var dedans = avecCadre
      ? moulure(cad, TW, TH, fw) + '<g transform="translate(' + r1(fw) + ' ' + r1(fw) + ')">' + comp.corps + '<rect width="' + comp.W + '" height="' + comp.H + '" fill="none" stroke="#000" stroke-opacity=".28" stroke-width="5"/></g>'
      : comp.corps;
    var attr = opts.pos
      ? ' x="' + r1(opts.pos.x) + '" y="' + r1(opts.pos.y) + '" width="' + r1(opts.pos.w) + '" height="' + r1(opts.pos.h) + '"'
      : ' class="aff' + (opts.classe ? ' ' + opts.classe : '') + '" role="img" aria-label="' + esc(opts.titre || 'Affiche personnalisée') + '"';
    var svg = '<svg xmlns="http://www.w3.org/2000/svg"' + attr + ' viewBox="0 0 ' + r1(TW) + ' ' + r1(TH) + '" style="font-variant-numeric:lining-nums;font-kerning:normal" text-rendering="geometricPrecision">' + dedans + '</svg>';
    return { svg: svg, avert: comp.avert, info: comp.info, ratio: TW / TH, sombre: comp.sombre };
  };

  /* Vue dans une pièce : une photo de salon, l'affiche posée à l'échelle (canapé de 2 m, 5,05 unités par centimètre). */
  PT.piece = function (e) {
    var f = PT.format(e.format), cad = PT.cadre(e.cadre), E = 5.05, fw = cad.larg / 10 * E;
    var w = f.l / 10 * E + 2 * fw, h = f.h / 10 * E + 2 * fw, cx = 805, cy = Math.min(300, 552 - h / 2), x = cx - w / 2, y = cy - h / 2;
    var mono = REPLI['IBM Plex Mono'], o = '';
    var photo = 'assets/img/salon-' + (window.innerWidth < 700 ? '960' : '1600') + '.webp';
    o += '<rect width="1600" height="1063" fill="#E4E1DB"/>';
    o += '<image href="' + photo + '" x="0" y="0" width="1600" height="1063" preserveAspectRatio="xMidYMid slice"/>';
    /* l'affiche et son ombre portée sur le mur */
    o += '<rect x="' + r1(x + 4) + '" y="' + r1(y + 8) + '" width="' + r1(w) + '" height="' + r1(h) + '" fill="#3A2E22" opacity="' + (fw ? '.2' : '.12') + '" filter="url(#piece-flou)"/>';
    o += PT.svg(e, { cadre: true, pos: { x: x, y: y, w: w, h: h } }).svg;
    if (!fw) o += '<g fill="#2A2A28"><rect x="' + r1(x + w * 0.22 - 5) + '" y="' + r1(y - 7) + '" width="10" height="17" rx="1.5"/><rect x="' + r1(x + w * 0.78 - 5) + '" y="' + r1(y - 7) + '" width="10" height="17" rx="1.5"/></g>';
    /* cote de hauteur */
    var xc = r1(x + w + 26);
    o += '<g stroke="#15161B" stroke-width="1.5" opacity=".6" fill="none"><path d="M' + xc + ' ' + r1(y) + 'V' + r1(y + h) + 'M' + (xc - 7) + ' ' + r1(y) + 'h14M' + (xc - 7) + ' ' + r1(y + h) + 'h14"/></g>';
    o += '<text x="' + (xc + 14) + '" y="' + r1(cy + 6) + '" font-family="' + mono + '" font-size="19" fill="#15161B" opacity=".78">' + Math.round(f.h / 10) + ' cm</text>';
    o += '<text x="' + (xc + 14) + '" y="' + r1(cy + 32) + '" font-family="' + mono + '" font-size="15" fill="#15161B" opacity=".6">canapé de 2 m</text>';
    return '<svg xmlns="http://www.w3.org/2000/svg" class="piece" viewBox="0 0 1600 1063" preserveAspectRatio="xMidYMid slice" role="img" aria-label="L’affiche ' + esc(f.nom) + (fw ? ', cadre ' + esc(cad.nom.toLowerCase()) : ', sans cadre') + ', accrochée dans un salon au-dessus d’un canapé de 2 m" style="font-variant-numeric:lining-nums"><defs><filter id="piece-flou" x="-10%" y="-10%" width="120%" height="120%"><feGaussianBlur stdDeviation="7"/></filter></defs>' + o + '</svg>';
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
      el.innerHTML = PT.svg(e, { cadre: true, px: el.getBoundingClientRect().width, titre: el.getAttribute('data-titre') || (m.nom + ', ' + PT.TYPES[m.type].nom.toLowerCase()) }).svg;
      el.classList.add('est-tiree');
      el._etat = e;
    });
  };
})();
