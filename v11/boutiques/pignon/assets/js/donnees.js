/* Pignon : les données.
   Modèles, tailles, couleurs, transmissions, guidons, options, et tout ce qui se calcule
   à partir d'une composition : prix, poids, délai d'assemblage, résumé, adresse. */
(function () {
  'use strict';
  var P = window.Pignon = {};
  var NB = ' ';

  /* ---------- Couleurs de cadre (peinture poudre, même prix pour toutes) ---------- */
  P.COULEURS = [
    { id: 'minium', nom: 'Rouge minium', hex: '#F0512B' },
    { id: 'bouteille', nom: 'Vert bouteille', hex: '#1F5C45' },
    { id: 'nuit', nom: 'Bleu nuit', hex: '#25346B' },
    { id: 'ocre', nom: 'Ocre jaune', hex: '#E5A823' },
    { id: 'creme', nom: 'Crème', hex: '#F4ECD6' },
    { id: 'graphite', nom: 'Graphite', hex: '#3A4042' }
  ];

  /* ---------- Tailles de cadre ----------
     tube : longueur du tube de selle (mm), pente : dénivelé du tube horizontal (mm),
     emp : écart d'empattement, ej : entrejambe de référence pour régler la selle du dessin. */
  P.TAILLES = [
    { id: 'S', tube: 420, pente: 110, emp: -25, ej: 75, stature: [155, 167] },
    { id: 'M', tube: 470, pente: 85, emp: 0, ej: 81, stature: [166, 178] },
    { id: 'L', tube: 500, pente: 70, emp: 22, ej: 86, stature: [177, 188] },
    { id: 'XL', tube: 530, pente: 55, emp: 45, ej: 92, stature: [187, 200] }
  ];
  P.POIDS_TAILLE = { S: -0.2, M: 0, L: 0.2, XL: 0.4 };

  /* ---------- Transmissions ---------- */
  P.TRANSMISSIONS = [
    { id: 'mono', nom: 'Mono-vitesse', court: '1 vitesse', vitesses: 1, prix: 0, poids: 0, jours: 0,
      txt: 'Un plateau, un pignon, une chaîne bien droite. Presque rien à régler, idéal en ville plate.' },
    { id: 'moyeu', nom: 'Moyeu 8 vitesses', court: '8 vitesses, moyeu', vitesses: 8, prix: 340, poids: 1.3, jours: 2,
      txt: 'Les vitesses sont à l’abri dans le moyeu arrière. Elles passent même à l’arrêt, au feu rouge.' },
    { id: 'derailleur', nom: 'Dérailleur 11 vitesses', court: '11 vitesses, dérailleur', vitesses: 11, prix: 280, poids: 0.7, jours: 1,
      txt: 'Un seul plateau, onze pignons. Pour le relief, les chemins et le vélo chargé.' }
  ];

  /* ---------- Guidons ---------- */
  P.GUIDONS = [
    { id: 'droit', nom: 'Droit', position: 'Active', prix: 0, poids: 0,
      txt: 'Mains écartées, buste légèrement penché. Précis dans la circulation.' },
    { id: 'releve', nom: 'Relevé', position: 'Droite', prix: 25, poids: 0.15,
      txt: 'Poignées ramenées vers vous, dos droit. On regarde loin devant.' },
    { id: 'course', nom: 'Course', position: 'Allongée', prix: 95, poids: 0.3,
      txt: 'Trois positions de mains pour les longues sorties. Leviers de frein intégrés.' }
  ];

  /* ---------- Options ---------- */
  P.OPTIONS = [
    { id: 'gb', nom: 'Garde-boue', prix: 79, poids: 0.55, jours: 0,
      txt: 'Aluminium, enveloppants. Le dos et les chaussures restent secs.' },
    { id: 'pb', nom: 'Porte-bagages', prix: 99, poids: 0.65, jours: 0,
      txt: 'Acier tubulaire, reçoit deux sacoches. La charge admise dépend du cadre, de 15 à 25 kg.' },
    { id: 'dy', nom: 'Éclairage dynamo', prix: 199, poids: 0.6, jours: 2,
      txt: 'Moyeu dynamo dans la roue avant, phares avant et arrière. Jamais de pile, jamais de recharge.' },
    { id: 'bq', nom: 'Béquille', prix: 35, poids: 0.3, jours: 0,
      txt: 'Latérale, réglable en hauteur. Tient le vélo chargé.' }
  ];

  /* ---------- Usages (filtres) ---------- */
  P.USAGES = [
    { id: 'ville', nom: 'Ville' },
    { id: 'quotidien', nom: 'Trajets quotidiens' },
    { id: 'chemins', nom: 'Chemins' },
    { id: 'voyage', nom: 'Voyage' }
  ];

  /* ---------- Modèles ----------
     prix et poids : cadre taille M, mono-vitesse, guidon droit, sans option.
     cadre : 'ferme' (losange) ou 'ouvert' (col de cygne). pneu : section en mm. */
  P.JOURS_BASE = 6;
  P.MODELES = [
    { id: 'faubourg', nom: 'Faubourg', usages: ['ville', 'quotidien'], usage: 'Ville',
      accroche: 'Le vélo de tous les jours, sans rien de trop.',
      texte: 'Un cadre acier, une chaîne, deux freins. Le Faubourg est le plus léger de la gamme et le plus simple à vivre : il se porte dans l’escalier et se règle avec deux clés.',
      prix: 1190, poids: 9.6, cadre: 'ferme', pneu: 32, flanc: false,
      terrain: 'Bitume', distance: 'Jusqu’à 15 km par trajet', charge: 15, positionNote: 'Vive',
      cfg: { c: 'minium', tr: 'mono', g: 'droit', o: [] } },
    { id: 'canal', nom: 'Canal', usages: ['ville'], usage: 'Ville, cadre ouvert',
      accroche: 'On monte dessus comme on s’assoit : sans lever la jambe.',
      texte: 'Son cadre ouvert s’enjambe à hauteur de genou, en jupe, en manteau long ou avec un siège enfant à l’arrière. Position droite, pneus larges, moyeu à vitesses : la ville sans y penser.',
      prix: 1290, poids: 11.2, cadre: 'ouvert', pneu: 42, flanc: true, pentePlus: 55,
      terrain: 'Bitume, pavés', distance: 'Jusqu’à 10 km par trajet', charge: 25, positionNote: 'Tranquille',
      cfg: { c: 'creme', tr: 'moyeu', g: 'releve', o: ['gb', 'bq'] } },
    { id: 'navette', nom: 'Navette', fem: true, usages: ['quotidien', 'ville'], usage: 'Trajets quotidiens',
      accroche: 'Aller au travail tous les jours, par tous les temps.',
      texte: 'Pensé pour celles et ceux qui roulent en janvier comme en juin. Vitesses dans le moyeu, éclairage qui ne tombe jamais en panne, garde-boue de série dans notre composition.',
      prix: 1390, poids: 10.3, cadre: 'ferme', pneu: 35, flanc: false,
      terrain: 'Bitume, pistes', distance: '10 à 30 km par jour', charge: 25, positionNote: 'Efficace',
      cfg: { c: 'graphite', tr: 'moyeu', g: 'droit', o: ['gb', 'dy'] } },
    { id: 'halage', nom: 'Halage', usages: ['chemins', 'voyage'], usage: 'Chemins',
      accroche: 'Quand la piste s’arrête, lui continue.',
      texte: 'Des pneus de 45 mm qui avalent le gravier, un cintre de course pour changer de position, onze vitesses pour les côtes. Le Halage file sur route et ne ralentit pas sur les chemins.',
      prix: 1490, poids: 10.1, cadre: 'ferme', pneu: 45, flanc: true, pentePlus: 15,
      terrain: 'Route, gravier, chemins', distance: 'Sorties de 40 à 100 km', charge: 20, positionNote: 'Sportive',
      cfg: { c: 'bouteille', tr: 'derailleur', g: 'course', o: [] } },
    { id: 'etape', nom: 'Étape', fem: true, usages: ['voyage', 'quotidien'], usage: 'Voyage léger',
      accroche: 'Une semaine sur la route, deux sacoches, pas plus.',
      texte: 'La randonneuse telle qu’on l’aime : tube horizontal presque droit, garde-boue, porte-bagages et lumière par dynamo. Elle fait le tour de la Bretagne et la tournée du marché.',
      prix: 1590, poids: 10.6, cadre: 'ferme', pneu: 38, flanc: true, pentePlus: -30, tubePlus: 30,
      terrain: 'Route, voies vertes', distance: 'Étapes de 60 à 120 km', charge: 25, positionNote: 'Endurante',
      cfg: { c: 'nuit', tr: 'derailleur', g: 'course', o: ['gb', 'pb', 'dy'] } },
    { id: 'long-cours', nom: 'Long-Cours', usages: ['voyage', 'chemins'], usage: 'Grand voyage',
      accroche: 'Chargé comme un mulet, stable comme un train.',
      texte: 'Cadre renforcé, bases longues, pneus de 50 mm : le Long-Cours reste droit avec quatre sacoches et trois semaines de route devant lui. Position haute pour regarder le paysage.',
      prix: 1690, poids: 11.9, cadre: 'ferme', pneu: 50, flanc: false, bases: 465, emp: 1085, pentePlus: 10,
      terrain: 'Route, pistes, chemins', distance: 'Plusieurs semaines', charge: 40, positionNote: 'Posée',
      cfg: { c: 'ocre', tr: 'derailleur', g: 'releve', o: ['gb', 'pb', 'dy', 'bq'] } }
  ];

  /* ---------- Accès ---------- */
  function trouver(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return null; }
  P.modele = function (id) { return trouver(P.MODELES, id) || P.MODELES[0]; };
  P.taille = function (id) { return trouver(P.TAILLES, id) || P.TAILLES[1]; };
  P.couleur = function (id) { return trouver(P.COULEURS, id) || P.COULEURS[0]; };
  P.transmission = function (id) { return trouver(P.TRANSMISSIONS, id) || P.TRANSMISSIONS[0]; };
  P.guidon = function (id) { return trouver(P.GUIDONS, id) || P.GUIDONS[0]; };
  P.option = function (id) { return trouver(P.OPTIONS, id); };
  P.existe = function (liste, id) { return !!trouver(liste, id); };

  /* ---------- Composition ----------
     { m: modèle, t: taille, c: couleur, tr: transmission, g: guidon, o: [options] } */
  P.composition = function (idModele, surcharge) {
    var m = P.modele(idModele), s = surcharge || {};
    var c = { m: m.id, t: 'M', c: m.cfg.c, tr: m.cfg.tr, g: m.cfg.g, o: m.cfg.o.slice() };
    if (P.existe(P.TAILLES, s.t)) c.t = s.t;
    if (P.existe(P.COULEURS, s.c)) c.c = s.c;
    if (P.existe(P.TRANSMISSIONS, s.tr)) c.tr = s.tr;
    if (P.existe(P.GUIDONS, s.g)) c.g = s.g;
    if (Array.isArray(s.o)) c.o = P.OPTIONS.map(function (o) { return o.id; }).filter(function (id) { return s.o.indexOf(id) > -1; });
    return c;
  };

  P.versURL = function (c) {
    return 'modele=' + c.m + '&taille=' + c.t + '&couleur=' + c.c + '&transmission=' + c.tr + '&guidon=' + c.g
      + '&options=' + (c.o.length ? c.o.join('.') : 'aucune');
  };
  P.depuisURL = function (recherche) {
    var q = {}, s = {};
    String(recherche || '').replace(/^\?/, '').split('&').forEach(function (p) {
      var kv = p.split('='); if (kv[0]) q[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || '');
    });
    if (q.taille) s.t = q.taille.toUpperCase();
    if (q.couleur) s.c = q.couleur;
    if (q.transmission) s.tr = q.transmission;
    if (q.guidon) s.g = q.guidon;
    if (q.options !== undefined) s.o = q.options === 'aucune' ? [] : q.options.split('.');
    return { cfg: P.composition(q.modele, s), q: q, connu: P.existe(P.MODELES, q.modele), tailleDonnee: P.existe(P.TAILLES, s.t) };
  };

  /* ---------- Chiffrage ---------- */
  P.chiffrer = function (c) {
    var m = P.modele(c.m), tr = P.transmission(c.tr), g = P.guidon(c.g);
    var prix = m.prix + tr.prix + g.prix;
    var poids = m.poids + (P.POIDS_TAILLE[c.t] || 0) + tr.poids + g.poids;
    var jours = P.JOURS_BASE + tr.jours;
    c.o.forEach(function (id) { var o = P.option(id); if (o) { prix += o.prix; poids += o.poids; jours += o.jours; } });
    return { prix: prix, poids: Math.round(poids * 10) / 10, jours: jours };
  };
  P.prixPresente = function (m) { return P.chiffrer(P.composition(m.id)).prix; };

  /* ---------- Mise en forme ---------- */
  P.euros = function (n, centimes) {
    var e = Math.floor(Math.abs(n)), c = Math.round((Math.abs(n) - e) * 100);
    if (c === 100) { e += 1; c = 0; }
    var s = String(e).replace(/\B(?=(\d{3})+(?!\d))/g, NB);
    if (centimes || c) s += ',' + (c < 10 ? '0' : '') + c;
    return (n < 0 ? '- ' : '') + s + NB + '€';
  };
  P.kg = function (n) { return n.toFixed(1).replace('.', ',') + NB + 'kg'; };
  P.cm = function (n, d) { return (d ? n.toFixed(1).replace('.', ',') : String(Math.round(n))) + NB + 'cm'; };
  P.pluriel = function (n, un, plusieurs) { return n + NB + (n > 1 ? plusieurs : un); };
  P.jours = function (n) { return P.pluriel(n, 'jour ouvré', 'jours ouvrés'); };
  P.liste = function (t) {
    if (!t.length) return '';
    if (t.length === 1) return t[0];
    return t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1];
  };

  /* Article devant un nom de modèle : le Faubourg, la Navette, l'Étape, du Canal, de la Navette, de l'Étape,
     un Canal, une Navette, mon Faubourg, ma Navette, mon Étape */
  function voyelle(nom) { return /^[aeiouyéèêàâîôû]/i.test(nom); }
  P.le = function (m) { return (voyelle(m.nom) ? 'l’' : m.fem ? 'la ' : 'le ') + m.nom; };
  P.du = function (m) { return (voyelle(m.nom) ? 'de l’' : m.fem ? 'de la ' : 'du ') + m.nom; };
  P.un = function (m) { return (m.fem ? 'une ' : 'un ') + m.nom; };
  P.mon = function (m) { return (m.fem && !voyelle(m.nom) ? 'ma ' : 'mon ') + m.nom; };

  P.equipement = function (c) {
    return c.o.map(function (id) { return P.option(id).nom; });
  };
  /* Résumé pour le panier et la fiche : paires libellé, valeur. */
  P.resume = function (c) {
    var eq = P.equipement(c);
    return [
      ['Cadre', 'Taille ' + c.t + ', ' + P.couleur(c.c).nom.toLowerCase()],
      ['Transmission', P.transmission(c.tr).nom],
      ['Guidon', P.guidon(c.g).nom],
      ['Options', eq.length ? P.liste(eq.map(function (x, i) { return i ? x.toLowerCase() : x; })) : 'Aucune']
    ];
  };
  /* Description textuelle du dessin, pour les lecteurs d'écran. */
  P.decrire = function (c) {
    var eq = P.equipement(c).map(function (s) { return s.toLowerCase(); });
    return 'Vélo ' + P.modele(c.m).nom + ' vu de profil, cadre ' + P.couleur(c.c).nom.toLowerCase() + ' taille ' + c.t
      + ', ' + P.transmission(c.tr).nom.toLowerCase() + ', guidon ' + P.guidon(c.g).nom.toLowerCase()
      + (eq.length ? ', avec ' + P.liste(eq) : '') + '.';
  };

  /* ---------- Paiement en plusieurs fois ----------
     3 et 4 fois sans frais. 10 fois : frais fixes de 2,9 % répartis sur les mensualités. */
  P.ECHEANCIERS = [
    { n: 3, frais: 0, nom: '3 fois' },
    { n: 4, frais: 0, nom: '4 fois' },
    { n: 10, frais: 0.029, nom: '10 fois' }
  ];
  P.echeancier = function (montant, n) {
    var e = P.ECHEANCIERS.filter(function (x) { return x.n === n; })[0] || P.ECHEANCIERS[0];
    var frais = Math.round(montant * e.frais * 100) / 100;
    var total = montant + frais;
    var mens = Math.floor(total / e.n * 100) / 100;
    var premiere = Math.round((total - mens * (e.n - 1)) * 100) / 100;
    return { n: e.n, frais: frais, total: total, mensualite: mens, premiere: premiere, taux: e.frais };
  };

  /* ---------- Jours fériés (France métropolitaine) : l'atelier est fermé ---------- */
  P.ferie = function (d) {
    var a = d.getFullYear(), md = (d.getMonth() + 1) + '-' + d.getDate();
    if (['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'].indexOf(md) > -1) return true;
    /* Pâques (algorithme de Meeus), puis lundi de Pâques, Ascension, lundi de Pentecôte */
    var g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    var i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    var j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j;
    var mois = 3 + Math.floor((l + 40) / 44), jour = l + 28 - 31 * Math.floor(mois / 4);
    var paques = new Date(a, mois - 1, jour), t = new Date(a, d.getMonth(), d.getDate()) - paques;
    return [1, 39, 50].some(function (n) { return Math.round(t / 864e5) === n; });
  };

  /* ---------- Mémoire de session ---------- */
  P.memo = {
    lire: function (cle, defaut) {
      try { var v = JSON.parse(sessionStorage.getItem('pignon.' + cle)); return v == null ? defaut : v; } catch (e) { return defaut; }
    },
    ecrire: function (cle, v) { try { sessionStorage.setItem('pignon.' + cle, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } }
  };
})();
