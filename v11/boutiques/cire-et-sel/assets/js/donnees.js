/* =========================================================================
   Cire et Sel : la gamme, les prix, les emballages
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS = window.CS || {};

  CS.familles = {
    marin: 'Marin et frais',
    vert: 'Vert et agrume',
    floral: 'Floral et aromatique',
    boise: 'Boisé et épicé'
  };

  CS.ambiances = {
    matin: 'Le matin',
    soir: 'Le soir',
    cuisine: 'En cuisine',
    bain: 'Au bain'
  };

  CS.pieces = {
    entree: { nom: 'L’entrée', mot: 'Ce qui accueille, sans s’imposer à ceux qui passent.' },
    salon: { nom: 'Le salon', mot: 'Une grande pièce demande une senteur qui tient la distance.' },
    cuisine: { nom: 'La cuisine', mot: 'Des notes franches, qui s’accordent avec ce qui mijote.' },
    chambre: { nom: 'La chambre', mot: 'Rien de capiteux : une senteur qui se fait oublier.' },
    bain: { nom: 'La salle de bain', mot: 'Petite pièce, vapeur chaude : une bougie légère suffit.' },
    bureau: { nom: 'Le bureau', mot: 'De quoi tenir compagnie sans distraire.' }
  };

  CS.intensites = ['', 'Très discrète', 'Discrète', 'Présente', 'Enveloppante', 'Puissante'];

  /* Formats : poids, durée de combustion, prix du pot garni et de la recharge */
  CS.formats = {
    120: { g: 120, nom: 'Le petit pot', heures: 25, prix: 19, recharge: 13, meches: 1 },
    220: { g: 220, nom: 'Le pot d’atelier', heures: 45, prix: 29, recharge: 21, meches: 1 },
    400: { g: 400, nom: 'Le grand pot', heures: 70, prix: 46, recharge: 34, meches: 2 }
  };

  /* Coffret de trois : prix fixe selon le format */
  CS.coffret = {
    120: 49,
    220: 75
  };
  CS.boites = {
    kraft: { nom: 'Kraft naturel', plus: 0, mot: 'Carton brut, étiquette ivoire' },
    noir: { nom: 'Noir mat', plus: 3, mot: 'Carton teinté, marquage bronze' }
  };
  CS.soies = {
    sel: { nom: 'Sel', c: '#E9DFCD' },
    braise: { nom: 'Braise', c: '#D2643C' },
    sauge: { nom: 'Sauge', c: '#7C9070' },
    encre: { nom: 'Encre', c: '#3B4A72' }
  };

  CS.FRANCO = 60;
  CS.PORT = 5.9;
  CS.MESSAGE_MAX = 180;

  CS.bougies = [
    {
      id: 'maree-basse', n: 1, nom: 'Marée basse', lignes: ['Marée', 'basse'], couleur: '#5F8F8C',
      famille: 'marin', ambiances: ['matin', 'bain'], pieces: ['bain', 'entree'], intensite: 2,
      accroche: 'L’estran à sept heures, quand la mer s’est retirée.',
      texte: 'Un air iodé et minéral, plus proche du galet mouillé que du parfum de vacances. Le sel ouvre, la criste-marine apporte son vert un peu poivré, le bois flotté reste longtemps après la flamme.',
      tete: ['Sel marin', 'Bergamote'], coeur: ['Criste-marine', 'Algue laminaire'], fond: ['Bois flotté', 'Musc blanc']
    },
    {
      id: 'linge-au-vent', n: 2, nom: 'Linge au vent', lignes: ['Linge', 'au vent'], couleur: '#7B9BC6',
      famille: 'marin', ambiances: ['matin', 'bain'], pieces: ['chambre', 'bain'], intensite: 2,
      accroche: 'Un drap qui sèche dehors, un jour de grand ciel.',
      texte: 'La senteur du propre, sans lessive ni sucre. Un citron bref, une fleur de coton très douce, puis un musc clair qui donne à la pièce l’air d’avoir été aérée toute la matinée.',
      tete: ['Citron', 'Petit-grain'], coeur: ['Fleur de coton', 'Muguet'], fond: ['Musc blanc', 'Cèdre clair']
    },
    {
      id: 'figuier-du-mur', n: 3, nom: 'Figuier du mur', lignes: ['Figuier', 'du mur'], couleur: '#84933F',
      famille: 'vert', ambiances: ['matin', 'cuisine'], pieces: ['entree', 'cuisine', 'bureau'], intensite: 3,
      accroche: 'La feuille froissée entre les doigts, le fruit encore tiède.',
      texte: 'Tout l’arbre et pas seulement la figue : la feuille verte et râpeuse, la sève laiteuse, le bois chauffé par le mur. Une senteur de fin d’été qui reste nette, jamais confiturée.',
      tete: ['Feuille de figuier', 'Bourgeon de cassis'], coeur: ['Lait de figue', 'Feuille de tomate'], fond: ['Bois de cèdre', 'Mousse']
    },
    {
      id: 'midi-au-jardin', n: 4, nom: 'Midi au jardin', lignes: ['Midi', 'au jardin'], couleur: '#D7A02B',
      famille: 'vert', ambiances: ['matin', 'cuisine'], pieces: ['cuisine'], intensite: 3,
      accroche: 'Un citron coupé sur la planche, du romarin plein les mains.',
      texte: 'Pensée pour la cuisine : elle chasse les odeurs de cuisson sans rien masquer. Le citron et le pamplemousse partent vite, les herbes du jardin s’installent, le vétiver tient le tout au sec.',
      tete: ['Citron', 'Pamplemousse'], coeur: ['Romarin', 'Basilic'], fond: ['Vétiver', 'Thym']
    },
    {
      id: 'fleur-de-sel', n: 5, nom: 'Fleur de sel', lignes: ['Fleur', 'de sel'], couleur: '#D49C8C',
      famille: 'floral', ambiances: ['soir', 'bain'], pieces: ['chambre', 'bain'], intensite: 2,
      accroche: 'Une fleur d’oranger posée sur une peau encore salée.',
      texte: 'Notre senteur la plus douce. La fleur d’oranger y est traitée sans miel ni sucre, relevée d’une pointe saline qui la garde fraîche. Elle accompagne un bain, puis la chambre.',
      tete: ['Néroli', 'Bergamote'], coeur: ['Fleur d’oranger', 'Jasmin'], fond: ['Musc', 'Ambre blanc']
    },
    {
      id: 'lavande-grise', n: 6, nom: 'Lavande grise', lignes: ['Lavande', 'grise'], couleur: '#8F86BB',
      famille: 'floral', ambiances: ['soir', 'bain'], pieces: ['chambre'], intensite: 3,
      accroche: 'La lavande d’août, coupée, liée, pendue tête en bas.',
      texte: 'Une lavande sèche et herbacée, loin du sachet d’armoire. La sauge lui donne du gris, le foin de la rondeur. Allumée une heure avant le coucher, elle prépare la chambre.',
      tete: ['Lavande fine', 'Menthe poivrée'], coeur: ['Sauge sclarée', 'Géranium'], fond: ['Foin', 'Fève tonka']
    },
    {
      id: 'feu-de-varech', n: 7, nom: 'Feu de varech', lignes: ['Feu', 'de varech'], couleur: '#BA4A2C',
      famille: 'boise', ambiances: ['soir'], pieces: ['salon'], intensite: 5,
      accroche: 'Le goémon qu’on brûle sur la dune, la fumée qui rentre avec vous.',
      texte: 'La plus sombre de la gamme. Un feu de plein air, résineux et légèrement iodé, qui remplit un salon en un quart d’heure. À réserver aux grandes pièces et aux soirs de vent.',
      tete: ['Poivre noir', 'Baie de genièvre'], coeur: ['Bois de gaïac', 'Encens'], fond: ['Bouleau fumé', 'Cuir']
    },
    {
      id: 'veillee', n: 8, nom: 'Veillée', lignes: ['Veillée'], couleur: '#9C6A3E',
      famille: 'boise', ambiances: ['soir'], pieces: ['salon', 'bureau'], intensite: 4,
      accroche: 'Un fauteuil, un livre, le tabac blond d’une pipe éteinte.',
      texte: 'Chaude sans être sucrée. La cardamome ouvre sur un tabac blond miellé, puis le cèdre et la fève tonka s’installent pour la soirée. Elle va aussi bien au salon qu’au bureau.',
      tete: ['Cardamome', 'Bergamote'], coeur: ['Tabac blond', 'Miel'], fond: ['Fève tonka', 'Cèdre']
    },
    {
      id: 'pain-d-epices', n: 9, nom: 'Pain d’épices', lignes: ['Pain', 'd’épices'], couleur: '#A23548',
      famille: 'boise', ambiances: ['soir', 'cuisine'], pieces: ['cuisine', 'salon'], intensite: 4,
      accroche: 'La cuisine en décembre, quand le four est encore chaud.',
      texte: 'L’orange amère, la cannelle et le gingembre, liés par un miel de sarrasin presque grillé. Gourmande, mais tenue par le clou de girofle : on pense au gâteau, pas à la confiserie.',
      tete: ['Orange amère', 'Gingembre'], coeur: ['Cannelle', 'Miel de sarrasin'], fond: ['Clou de girofle', 'Vanille']
    }
  ];

  CS.parId = {};
  CS.bougies.forEach(function (b) { CS.parId[b.id] = b; });

  /* ---------- Formats d'affichage ---------- */
  CS.euro = function (n) {
    var s = (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
    if (/,00$/.test(s)) s = s.slice(0, -3);
    return s + ' €';
  };
  CS.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  CS.dateLongue = function (iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3]);
    if (isNaN(d)) return '';
    return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()];
  };
  /* Jours sans expédition : le dimanche et les jours fériés, y compris ceux qui suivent Pâques
     (lundi de Pâques, Ascension, lundi de Pentecôte). */
  var FERIES = ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'];
  var paques = function (an) {
    var a = an % 19, b = Math.floor(an / 100), c = an % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(an, mois - 1, jour);
  };
  CS.ferme = function (x) {
    var k = ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2);
    if (x.getDay() === 0 || FERIES.indexOf(k) > -1) return true;
    var p = paques(x.getFullYear()), ecart = Math.round((new Date(x.getFullYear(), x.getMonth(), x.getDate()) - p) / 864e5);
    return ecart === 1 || ecart === 39 || ecart === 50;
  };
  var isoDe = function (d) { var p = function (n) { return (n < 10 ? '0' : '') + n; }; return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()); };
  CS.isoDans = function (jours) {
    var d = new Date(); d.setDate(d.getDate() + jours);
    while (CS.ferme(d)) d.setDate(d.getDate() + 1);
    return isoDe(d);
  };
  /* Pour une arrivée choisie : le colis part deux jours avant, un jour ouvré (on recule si besoin). */
  CS.expedition = function (iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    if (!m) return '';
    var d = new Date(+m[1], +m[2] - 1, +m[3] - 2);
    while (CS.ferme(d)) d.setDate(d.getDate() - 1);
    return isoDe(d);
  };
  CS.pluriel = function (n, un, plusieurs) { return n + ' ' + (n > 1 ? plusieurs : un); };
})();
