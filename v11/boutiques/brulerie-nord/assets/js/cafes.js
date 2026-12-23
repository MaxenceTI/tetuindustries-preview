/* =========================================================================
   Brûlerie Nord : la carte des cafés, les prix, les dates
   Tout ce qui se calcule (prix, tasses, lots, calendrier) part d'ici.
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN = window.BN || {};

  /* ---------- Les cafés ---------- */
  BN.CAFES = [
    {
      id: 'pave', n: '01', nom: 'Pavé', type: 'Assemblage maison',
      pays: 'Brésil et Guatemala', region: 'Cerrado Mineiro et Huehuetenango',
      altitude: '1\u00a0100 à 1\u00a0600\u00a0m', procede: 'Nature et lavé', variete: 'Bourbon jaune, Caturra',
      etiquette: 'Assemblage expresso',
      torref: 4, torrefNom: 'Poussée, pensée pour l’expresso',
      notes: ['cacao amer', 'noisette grillée', 'caramel brun'],
      corps: 5, acidite: 1, douceur: 3,
      profils: ['corse', 'gourmand'], cafetieres: ['expresso', 'italienne'], moments: ['matin', 'midi'],
      prix: 9.8, sac: '#211D1C', accent: '#B3261E', lien: '#F3E9D2',
      phrase: 'L’expresso de la maison, dense et franc.',
      texte: 'Notre assemblage pour l’expresso : 70\u00a0% de brésil nature pour le corps et la noisette, 30\u00a0% de guatemala lavé pour la longueur. Il encaisse le lait sans disparaître et donne une crème épaisse, couleur brique.'
    },
    {
      id: 'beffroi', n: '02', nom: 'Beffroi', type: 'Origine unique',
      pays: 'Éthiopie', region: 'Guji',
      altitude: '1\u00a0950 à 2\u00a0200\u00a0m', procede: 'Lavé', variete: 'Variétés anciennes d’Éthiopie',
      etiquette: 'Éthiopie · lavé',
      torref: 2, torrefNom: 'Claire, pensée pour le filtre',
      notes: ['bergamote', 'jasmin', 'pêche blanche'],
      corps: 2, acidite: 5, douceur: 3,
      profils: ['floral', 'fruite'], cafetieres: ['filtre', 'piston'], moments: ['matin', 'aprem'],
      prix: 12.9, sac: '#9FBFD6', accent: '#1E3A5F', lien: '#1F1A17',
      phrase: 'Clair et haut perché, tout en fleurs.',
      texte: 'Un lavé d’altitude, récolté à la main sur de petites parcelles. En filtre, il sent le thé à la bergamote et finit sur la pêche blanche. À boire sans sucre, et sans se presser.'
    },
    {
      id: 'estaminet', n: '03', nom: 'Estaminet', type: 'Origine unique',
      pays: 'Colombie', region: 'Huila',
      altitude: '1\u00a0700\u00a0m', procede: 'Lavé', variete: 'Caturra, Castillo',
      etiquette: 'Colombie · lavé',
      torref: 3, torrefNom: 'Médiane, à l’aise partout',
      notes: ['caramel', 'pomme cuite', 'amande'],
      corps: 3, acidite: 3, douceur: 4,
      profils: ['gourmand'], cafetieres: ['filtre', 'piston', 'italienne', 'expresso'], moments: ['matin', 'midi', 'aprem'],
      prix: 11.2, sac: '#E3A92B', accent: '#8E1B1F', lien: '#1F1A17',
      phrase: 'Le café de tous les jours, rond et sans histoire.',
      texte: 'Celui que l’on sert à toute la tablée. Un lavé de Huila, sucré et équilibré, qui se plaît dans toutes les cafetières. Si vous ne savez pas par où commencer, commencez ici.'
    },
    {
      id: 'canal', n: '04', nom: 'Canal', type: 'Origine unique',
      pays: 'Kenya', region: 'Nyeri',
      altitude: '1\u00a0800\u00a0m', procede: 'Lavé', variete: 'SL28, SL34',
      etiquette: 'Kenya · lavé',
      torref: 2, torrefNom: 'Claire, pensée pour le filtre',
      notes: ['cassis', 'pamplemousse', 'thé noir'],
      corps: 3, acidite: 5, douceur: 2,
      profils: ['fruite'], cafetieres: ['filtre', 'piston'], moments: ['matin', 'aprem'],
      prix: 13.6, sac: '#2C5A47', accent: '#2C5A47', lien: '#F3E9D2',
      phrase: 'Vif et juteux, pour ceux qui aiment que ça réveille.',
      texte: 'Un kenya comme on les aime\u00a0: une acidité nette de fruit noir, une finale de thé. Superbe en filtre le matin, surprenant au piston. Ce n’est pas le plus sage de la carte, et c’est voulu.'
    },
    {
      id: 'braderie', n: '05', nom: 'Braderie', type: 'Origine unique',
      pays: 'Brésil', region: 'Sul de Minas',
      altitude: '1\u00a0100\u00a0m', procede: 'Nature', variete: 'Bourbon jaune',
      etiquette: 'Brésil · nature',
      torref: 3, torrefNom: 'Médiane, à l’aise partout',
      notes: ['chocolat au lait', 'noisette', 'biscuit'],
      corps: 4, acidite: 1, douceur: 5,
      profils: ['gourmand'], cafetieres: ['piston', 'italienne', 'expresso'], moments: ['midi', 'aprem'],
      prix: 9.9, sac: '#D4482A', accent: '#A4241D', lien: '#F3E9D2',
      phrase: 'Doux comme un goûter, presque sans acidité.',
      texte: 'Un brésil nature séché au soleil, tout en rondeur. C’est le café des amateurs de chocolat et de ceux que l’acidité fatigue. Très à l’aise en italienne et au piston, avec ou sans lait.'
    },
    {
      id: 'ducasse', n: '06', nom: 'Ducasse', type: 'Origine unique',
      pays: 'Éthiopie', region: 'Sidama',
      altitude: '2\u00a0000\u00a0m', procede: 'Nature', variete: 'Variétés anciennes d’Éthiopie',
      etiquette: 'Éthiopie · nature',
      torref: 2, torrefNom: 'Claire, pensée pour le filtre',
      notes: ['fraise', 'myrtille', 'cacao'],
      corps: 3, acidite: 4, douceur: 4,
      profils: ['fruite'], cafetieres: ['filtre', 'piston'], moments: ['aprem', 'matin'],
      prix: 13.2, sac: '#E9A7A5', accent: '#9B2242', lien: '#1F1A17',
      phrase: 'Un nature exubérant, qui sent la confiture.',
      texte: 'Les cerises sèchent entières, au soleil, et le grain garde le fruit. Fraise mûre à l’ouverture du sachet, myrtille dans la tasse. Un café de fête, comme son nom\u00a0: dans le Nord, la ducasse, c’est la fête du village.'
    },
    {
      id: 'carillon', n: '07', nom: 'Carillon', type: 'Origine unique',
      pays: 'Guatemala', region: 'Huehuetenango',
      altitude: '1\u00a0650\u00a0m', procede: 'Lavé', variete: 'Bourbon, Caturra',
      etiquette: 'Guatemala · lavé',
      torref: 3, torrefNom: 'Médiane, à l’aise partout',
      notes: ['chocolat noir', 'orange confite', 'praliné'],
      corps: 4, acidite: 3, douceur: 3,
      profils: ['gourmand', 'corse'], cafetieres: ['filtre', 'piston', 'italienne', 'expresso'], moments: ['midi', 'matin'],
      prix: 11.9, sac: '#22385C', accent: '#22385C', lien: '#F3E9D2',
      phrase: 'Chocolat noir et orange, structuré sans être dur.',
      texte: 'Un guatemala d’altitude, dense et net. Assez de corps pour l’expresso, assez de relief pour le filtre. Le dimanche midi, après le dessert, c’est lui que l’on sort.'
    },
    {
      id: 'dimanche', n: '08', nom: 'Dimanche', type: 'Décaféiné',
      pays: 'Colombie', region: 'Cauca',
      altitude: '1\u00a0750\u00a0m', procede: 'Lavé, décaféiné à la canne à sucre', variete: 'Castillo, Colombia',
      etiquette: 'Colombie · décaféiné',
      torref: 3, torrefNom: 'Médiane, à l’aise partout',
      notes: ['sucre roux', 'fruits secs', 'cacao doux'],
      corps: 3, acidite: 2, douceur: 4,
      profils: ['deca', 'gourmand'], cafetieres: ['filtre', 'piston', 'italienne', 'expresso'], moments: ['soir'],
      prix: 11.9, sac: '#B8B0D9', accent: '#43387F', lien: '#1F1A17',
      phrase: 'Le décaféiné qui a le goût de café.',
      texte: 'Décaféiné en Colombie avec un extrait naturel de canne à sucre, un procédé doux qui laisse le grain intact. Pour le café d’après le dîner, sans compter les moutons ensuite.'
    }
  ];

  /* La sélection du torréfacteur : un café différent à chaque envoi, prix unique. */
  BN.SELECTION = {
    id: 'selection', n: '00', nom: 'Sélection', nomLong: 'La sélection du torréfacteur', type: 'Abonnement uniquement',
    etiquette: 'Un café par envoi',
    notes: ['choisi le lundi', 'selon les arrivages', 'jamais deux fois de suite'],
    prix: 11.5, sac: '#A4241D', accent: '#A4241D', lien: '#F3E9D2',
    phrase: 'Un café différent à chaque envoi, choisi par le torréfacteur.',
    rotation: ['estaminet', 'canal', 'carillon', 'ducasse', 'braderie', 'beffroi']
  };

  BN.PROFILS = [
    { id: 'gourmand', nom: 'Gourmand', detail: 'Chocolat, noisette, caramel' },
    { id: 'fruite', nom: 'Fruité', detail: 'Fruits rouges, agrumes' },
    { id: 'floral', nom: 'Floral', detail: 'Fleurs, thé, délicatesse' },
    { id: 'corse', nom: 'Corsé', detail: 'Du corps, de l’amertume' },
    { id: 'deca', nom: 'Décaféiné', detail: 'Sans caféine' }
  ];

  /* ---------- Moutures, quantités, rythmes ---------- */
  BN.MOUTURES = [
    { id: 'grains', nom: 'En grains', court: 'Grains', detail: 'Vous moulez à la maison, juste avant.', dose: 10, tasse: 'une tasse' },
    { id: 'filtre', nom: 'Filtre', court: 'Filtre', detail: 'Cafetière filtre, V60, Chemex. Mouture moyenne.', dose: 12, tasse: 'une tasse de 20 cl' },
    { id: 'piston', nom: 'Piston', court: 'Piston', detail: 'Cafetière à piston. Mouture grosse.', dose: 12, tasse: 'une tasse de 20 cl' },
    { id: 'italienne', nom: 'Italienne', court: 'Italienne', detail: 'Moka sur le feu. Mouture fine.', dose: 8, tasse: 'une petite tasse' },
    { id: 'expresso', nom: 'Expresso', court: 'Expresso', detail: 'Machine à porte-filtre. Mouture très fine.', dose: 9, tasse: 'un expresso' }
  ];
  BN.TAILLES = [
    { g: 250, nom: '250 g', coef: 1 },
    { g: 500, nom: '500 g', coef: 1.9 },
    { g: 1000, nom: '1 kg', coef: 3.6 }
  ];
  BN.RYTHMES = [2, 3, 4];
  BN.REMISE_ABO = 0.10;
  BN.LIVRAISON = 4.9;
  BN.FRANCO = 35;

  /* ---------- Accès ---------- */
  BN.cafe = function (id) {
    if (id === 'selection') return BN.SELECTION;
    for (var i = 0; i < BN.CAFES.length; i++) if (BN.CAFES[i].id === id) return BN.CAFES[i];
    return null;
  };
  BN.mouture = function (id) {
    for (var i = 0; i < BN.MOUTURES.length; i++) if (BN.MOUTURES[i].id === id) return BN.MOUTURES[i];
    return BN.MOUTURES[0];
  };
  BN.taille = function (g) {
    g = +g;
    for (var i = 0; i < BN.TAILLES.length; i++) if (BN.TAILLES[i].g === g) return BN.TAILLES[i];
    return BN.TAILLES[0];
  };
  BN.nomCafe = function (c) { return c.nomLong || ('N° ' + c.n + ' ' + c.nom); };

  /* ---------- Prix ---------- */
  BN.prixUnite = function (cafe, g) {
    return Math.round(cafe.prix * BN.taille(g).coef * 10) / 10;
  };
  BN.prixAbo = function (cafe, g) {
    return Math.round(BN.prixUnite(cafe, g) * (1 - BN.REMISE_ABO) * 100) / 100;
  };
  BN.euro = function (n) {
    var s = (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
    return s + ' €';
  };
  BN.tasses = function (g, moutureId) {
    return Math.floor(g / BN.mouture(moutureId).dose);
  };
  BN.prixTasse = function (prix, g, moutureId) {
    return prix / BN.tasses(g, moutureId);
  };

  /* Assistant : à partir d'un nombre de tasses par jour, quelle quantité, quel rythme ?
     On cherche le couple qui couvre au plus juste la consommation, et à égalité le plus frais. */
  BN.conseil = function (tassesJour, moutureId) {
    var dose = BN.mouture(moutureId).dose;
    var parSemaine = tassesJour * dose * 7;
    var meilleur = null;
    BN.TAILLES.forEach(function (t) {
      BN.RYTHMES.forEach(function (r) {
        var couverture = t.g / (parSemaine * r);
        var ecart = Math.abs(Math.log(couverture));
        if (!meilleur || ecart < meilleur.ecart - 0.001 || (Math.abs(ecart - meilleur.ecart) <= 0.001 && r < meilleur.rythme)) {
          meilleur = { taille: t.g, rythme: r, ecart: ecart, couverture: couverture };
        }
      });
    });
    meilleur.parSemaine = parSemaine;
    meilleur.dose = dose;
    return meilleur;
  };

  /* ---------- Dates ---------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  BN.MOIS = MOIS; BN.MOIS_C = MOIS_C; BN.JOURS = JOURS;

  /* ?jour=AAAA-MM-JJ force la date du jour, pour revoir le calendrier d'une semaine à lundi férié. */
  var JOUR_FORCE = (function () { var m = /[?&]jour=(\d{4})-(\d{2})-(\d{2})/.exec(location.search); return m ? new Date(+m[1], +m[2] - 1, +m[3], 12) : null; })();
  BN.aujourdhui = function () { if (JOUR_FORCE) return new Date(JOUR_FORCE); var d = new Date(); return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12); };
  BN.plus = function (d, jours) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + jours, 12); };
  BN.iso = function (d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  };
  BN.deIso = function (s) { var p = String(s).split('-'); return new Date(+p[0], +p[1] - 1, +p[2], 12); };
  BN.ecartJours = function (a, b) { return Math.round((b - a) / 864e5); };

  /* ---------- Jours fériés français, y compris ceux qui bougent avec Pâques ---------- */
  function paques(an) {
    var a = an % 19, b = Math.floor(an / 100), c = an % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mois = Math.floor((h + l - 7 * m + 114) / 31);
    return new Date(an, mois - 1, ((h + l - 7 * m + 114) % 31) + 1, 12);
  }
  var FIXES = { '0-1': 'jour de l’an', '4-1': 'fête du Travail', '4-8': '8 mai', '6-14': '14 juillet', '7-15': 'Assomption', '10-1': 'Toussaint', '10-11': '11 novembre', '11-25': 'Noël' };
  /* le nom du jour férié, ou null */
  BN.ferie = function (d) {
    var f = FIXES[d.getMonth() + '-' + d.getDate()];
    if (f) return f;
    var j = BN.ecartJours(paques(d.getFullYear()), new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12));
    return j === 1 ? 'lundi de Pâques' : j === 39 ? 'Ascension' : j === 50 ? 'lundi de Pentecôte' : null;
  };
  /* jour ouvré pour l'atelier et le transporteur : ni dimanche, ni férié */
  function ouvre(d) { while (d.getDay() === 0 || BN.ferie(d)) d = BN.plus(d, 1); return d; }

  /* La semaine de l'atelier, pour n'importe quel jour de cette semaine :
     clôture le dimanche d'avant à minuit, torréfaction le lundi (le mardi si le lundi est férié),
     expédition le lendemain, chez vous deux jours ouvrés plus tard. */
  BN.lundi = function (d) { return BN.plus(d, -((d.getDay() + 6) % 7)); };
  BN.semaine = function (d) {
    var lun = BN.lundi(d), tor = lun;
    while (BN.ferie(tor)) tor = BN.plus(tor, 1);
    var env = ouvre(BN.plus(tor, 1));
    return { cloture: BN.plus(lun, -1), lundi: lun, torref: tor, envoi: env, livraison: ouvre(BN.plus(env, 2)), decale: tor > lun ? BN.ferie(lun) : null };
  };
  BN.torrefDe = function (d) { return BN.semaine(d).torref; };
  BN.envoiDe = function (d) { return BN.semaine(d).envoi; };
  BN.clotureDe = function (d) { return BN.semaine(d).cloture; };

  /* La prochaine torréfaction : celle de la semaine qui suit la prochaine clôture (dimanche minuit). */
  BN.prochaineSemaine = function (depuis) {
    var d = depuis || BN.aujourdhui();
    var n = (8 - d.getDay()) % 7; if (n === 0) n = 7;
    return BN.semaine(BN.plus(d, n));
  };
  BN.prochaineTorref = function (depuis) { return BN.prochaineSemaine(depuis).torref; };
  BN.prochainEnvoi = function (depuis) { return BN.prochaineSemaine(depuis).envoi; };
  BN.envois = function (premier, rythme, nb) {
    var l = [];
    for (var i = 0; i < nb; i++) l.push(BN.envoiDe(BN.plus(premier, i * rythme * 7)));
    return l;
  };
  BN.jour = function (d) { return JOURS[d.getDay()]; };
  BN.dateLongue = function (d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; };
  BN.dateMoyenne = function (d) { return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; };
  BN.dateCourte = function (d) { return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS_C[d.getMonth()]; };
  BN.dateTampon = function (d) { return ('0' + d.getDate()).slice(-2) + '.' + ('0' + (d.getMonth() + 1)).slice(-2); };

  BN.semaineIso = function (d) {
    var t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()));
    var j = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - j);
    var debut = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return { an: t.getUTCFullYear(), sem: Math.ceil(((t - debut) / 864e5 + 1) / 7) };
  };
  /* Numéro de lot : année, semaine de torréfaction, numéro du café. */
  BN.lot = function (cafe, torref) {
    var s = BN.semaineIso(torref || BN.prochaineTorref());
    return 'L' + String(s.an).slice(-2) + ('0' + s.sem).slice(-2) + '-' + cafe.n;
  };
  /* Le café de la sélection pour un envoi donné : il tourne avec les semaines. */
  BN.cafeSelection = function (envoi) {
    var s = BN.semaineIso(envoi);
    var r = BN.SELECTION.rotation;
    return BN.cafe(r[(s.sem + s.an) % r.length]);
  };

  BN.pluriel = function (n, un, plusieurs) { return n + ' ' + (n > 1 ? plusieurs : un); };
  BN.rythmeTexte = function (r) { return 'toutes les ' + r + ' semaines'; };
})();
