/* Névé : les données.
   Le matériel de l'atelier, le barème dégressif, le calendrier de disponibilité
   et les conseils de taille. Tout le site lit ici, rien n'est chargé de l'extérieur. */
window.NV = (function () {
  'use strict';

  var ESP = ' '; /* espace insécable, valable en texte comme en HTML */

  /* ============================ REPÈRES ============================ */
  var ACTIVITES = [
    { id: 'ski', nom: 'Ski de piste', court: 'Ski', detail: 'Remontées mécaniques et pistes damées.' },
    { id: 'rando', nom: 'Ski de randonnée', court: 'Randonnée', detail: 'Montée à peaux, descente hors des pistes.' },
    { id: 'raquettes', nom: 'Raquettes', court: 'Raquettes', detail: 'Sentiers forestiers, plateaux, alpages.' }
  ];
  var NIVEAUX = [
    { id: 'debut', n: 1, nom: 'Débutant', detail: 'Premières journées, pistes vertes et bleues.', court: 'Débutant' },
    { id: 'inter', n: 2, nom: 'Intermédiaire', detail: 'À l’aise sur toutes les pistes damées.', court: 'Intermédiaire' },
    { id: 'confirme', n: 3, nom: 'Confirmé', detail: 'Neige fraîche, dénivelé, journées longues.', court: 'Confirmé' }
  ];
  var FAMILLES = [
    { id: 'skis', nom: 'Skis', unite: 'la paire' },
    { id: 'chaussures', nom: 'Chaussures', unite: 'la paire' },
    { id: 'batons', nom: 'Bâtons', unite: 'la paire' },
    { id: 'casque', nom: 'Casque', unite: 'le casque' },
    { id: 'raquettes', nom: 'Raquettes', unite: 'la paire' },
    { id: 'securite', nom: 'Sécurité', unite: 'le pack' },
    { id: 'sac', nom: 'Sac à dos', unite: 'le sac' }
  ];

  /* ============================ BARÈME ============================
     Taux appliqué à chaque jour selon la durée totale. Au septième jour,
     le tarif semaine prend le relais : sept jours coûtent moins cher que six. */
  var TAUX = [1, .90, .85, .79, .75, .72, .60];
  var JOUR_SUP = .50; /* au-delà de sept jours, chaque journée en plus */
  var PALIERS = [
    { nom: 'Tarif journée', court: '1 jour', taux: 1, de: 1, a: 1 },
    { nom: 'Remise court séjour', court: '2 à 3 jours', taux: .85, de: 2, a: 3 },
    { nom: 'Remise séjour', court: '4 à 6 jours', taux: .72, de: 4, a: 6 },
    { nom: 'Tarif semaine', court: '7 jours et plus', taux: .60, de: 7, a: 0 }
  ];

  var CAUTION = { texte: 'Empreinte bancaire prise au retrait, jamais débitée, effacée au retour du matériel.' };
  var ASSURANCE = { parJour: 2.5, plafond: 16, nom: 'Assurance casse et vol' };
  var LIVRAISON = { prix: 18, seuil: 300, rayon: '45 minutes autour de Grenoble' };
  var ATELIER = { nom: 'L’atelier Névé', lieu: 'Quartier Berriat, Grenoble', horaire: 'Du lundi au samedi, 8 h à 19 h' };
  var CRENEAUX_RETRAIT = [
    { id: 'veille', quand: -1, nom: '17 h à 19 h', detail: 'La veille au soir, sans journée de location en plus.' },
    { id: 'tot', quand: 0, nom: '7 h à 8 h 30', detail: 'Pour prendre la première benne.' },
    { id: 'matin', quand: 0, nom: '8 h 30 à 12 h', detail: 'Le créneau le plus calme de la journée.' },
    { id: 'aprem', quand: 0, nom: '14 h à 19 h', detail: 'Réglages faits devant vous, sans attendre.' }
  ];
  var CRENEAUX_LIVRAISON = [
    { id: 'liv-soir', quand: -1, nom: '17 h à 19 h', detail: 'La veille, à votre arrivée sur place.' },
    { id: 'liv-tard', quand: -1, nom: '19 h à 21 h', detail: 'La veille, après le dîner.' },
    { id: 'liv-matin', quand: 0, nom: '7 h à 9 h', detail: 'Le jour même, essayage et réglages devant vous.' }
  ];

  /* ============================ LE MATÉRIEL ============================
     niveaux : [mini, maxi] sur l'échelle 1 débutant, 2 intermédiaire, 3 confirmé.
     prixJ : tarif d'une journée pleine. caution : valeur retenue en empreinte.
     stock : nombre d'exemplaires à l'atelier. tendu : à quel point l'article part vite. */
  function cm(l) { return l.map(function (v) { return { v: v, l: v + ESP + 'cm' }; }); }
  function pointures(a, b) { var o = [], i; for (i = a; i <= b; i++) o.push({ v: i, l: String(i) }); return o; }
  var UNIQUE = [{ v: 0, l: 'Taille unique' }];

  var MATERIEL = [
    {
      id: 'brise', code: 'SK-076', nom: 'Brise 76', famille: 'skis', cats: ['ski'], niveaux: [1, 2],
      prixJ: 19, caution: 250, stock: 14, tendu: .92, tailles: cm([140, 148, 156, 163, 170]),
      accroche: 'Le ski court et tolérant qui pardonne les premières journées.',
      texte: 'Un patin étroit, un noyau souple et une spatule relevée : il tourne presque tout seul et ne part pas en travers à la moindre erreur de carre. C’est le ski que nous donnons à neuf clients sur dix qui débutent.',
      detail: [['Largeur au patin', '76 mm'], ['Rayon', '13 m'], ['Noyau', 'Peuplier'], ['Fixations', 'Déclenchement réglé à votre poids']],
      fourni: ['Fixations réglées à votre poids et à votre pointure', 'Semelles fartées la veille du retrait', 'Carres affûtées à 88 degrés'],
      saisons: 1, usure: 'Deuxième hiver, semelles sans rayure traversante.',
      conseil: { base: -12, vers: [-14, -10, -8] }
    },
    {
      id: 'arolle', code: 'SK-084', nom: 'Arolle 84', famille: 'skis', cats: ['ski'], niveaux: [2, 3],
      prixJ: 26, caution: 320, stock: 10, tendu: 1.12, tailles: cm([156, 164, 172, 178, 185]),
      accroche: 'Un ski de tous les jours : la piste le matin, la neige froide l’après-midi.',
      texte: 'Quatre-vingt-quatre millimètres au patin, c’est la largeur qui tient encore la carre sur une piste gelée tout en flottant dans vingt centimètres de poudre. Notre modèle le plus demandé, et le premier à manquer les samedis.',
      detail: [['Largeur au patin', '84 mm'], ['Rayon', '16 m'], ['Noyau', 'Peuplier et frêne'], ['Cambre', 'Classique, spatule relevée']],
      fourni: ['Fixations réglées à votre poids et à votre pointure', 'Semelles fartées la veille du retrait', 'Carres affûtées à 88 degrés'],
      saisons: 0, usure: 'Premier hiver, matériel neuf de la saison.',
      conseil: { base: -7, vers: [-10, -7, -4] }
    },
    {
      id: 'serac', code: 'SK-096', nom: 'Sérac 96', famille: 'skis', cats: ['ski'], niveaux: [3, 3],
      prixJ: 34, caution: 420, stock: 6, tendu: 1.2, tailles: cm([172, 180, 187]),
      accroche: 'Large, long, fait pour les jours où il a neigé toute la nuit.',
      texte: 'Quatre-vingt-seize millimètres au patin et une spatule très relevée : il porte dans la neige profonde et encaisse la vitesse. Sur une piste dure, il demande des cuisses et de la technique. Nous ne le louons pas à la légère.',
      detail: [['Largeur au patin', '96 mm'], ['Rayon', '19 m'], ['Noyau', 'Paulownia et carbone'], ['Cambre', 'Double spatule relevée']],
      fourni: ['Fixations réglées à votre poids et à votre pointure', 'Semelles fartées la veille du retrait', 'Carres détalonnées pour la neige fraîche'],
      saisons: 0, usure: 'Premier hiver, matériel neuf de la saison.',
      conseil: { base: -2, vers: [-4, -4, -2] }
    },
    {
      id: 'aplomb', code: 'CH-070', nom: 'Aplomb 70', famille: 'chaussures', cats: ['ski'], niveaux: [1, 2],
      prixJ: 14, caution: 150, stock: 18, tendu: .9, tailles: pointures(35, 47),
      accroche: 'Une coque large et un flex souple : on tient la journée sans y penser.',
      texte: 'Le chausson est thermoformable et le collier s’ouvre en grand, ce qui change tout quand on enfile des chaussures de ski pour la troisième fois de sa vie. Flex 70 : assez ferme pour transmettre, assez souple pour fléchir les genoux.',
      detail: [['Flex', '70'], ['Largeur de coque', '102 mm'], ['Boucles', '4 micrométriques'], ['Chausson', 'Thermoformable']],
      fourni: ['Chaussons séchés et désinfectés après chaque retour', 'Réglage du serrage au comptoir', 'Échange de pointure gratuit pendant le séjour'],
      saisons: 1, usure: 'Deuxième hiver, semelles et crochets vérifiés.',
      conseil: { pointure: 0 }
    },
    {
      id: 'etrier', code: 'CH-110', nom: 'Étrier 110', famille: 'chaussures', cats: ['ski'], niveaux: [3, 3],
      prixJ: 18, caution: 200, stock: 8, tendu: 1.1, tailles: pointures(38, 47),
      accroche: 'Coque étroite, flex 110 : la chaussure de ceux qui appuient.',
      texte: 'Quatre-vingt-dix-huit millimètres de largeur, un chausson dense, un collier haut. Elle demande un pied fin et une bonne technique, et elle rend chaque mouvement de cheville directement à la carre.',
      detail: [['Flex', '110'], ['Largeur de coque', '98 mm'], ['Boucles', '4 aluminium'], ['Chausson', 'Thermoformé, densité élevée']],
      fourni: ['Chaussons séchés et désinfectés après chaque retour', 'Thermoformage à la demande, sur rendez-vous', 'Échange de pointure gratuit pendant le séjour'],
      saisons: 0, usure: 'Premier hiver, matériel neuf de la saison.',
      conseil: { pointure: 0 }
    },
    {
      id: 'aiguille', code: 'BA-120', nom: 'Aiguille', famille: 'batons', cats: ['ski'], niveaux: [1, 3],
      prixJ: 5, caution: 40, stock: 24, tendu: .8, tailles: cm([100, 105, 110, 115, 120, 125, 130]),
      accroche: 'Aluminium, rondelle de piste, poignée qui ne glisse pas sous le gant.',
      texte: 'Rien d’extraordinaire, et c’est exactement ce qu’on demande à une paire de bâtons : la bonne longueur, une dragonne réglable et une pointe qui accroche la glace du portillon.',
      detail: [['Tube', 'Aluminium 7075'], ['Rondelle', 'Piste, 50 mm'], ['Poignée', 'Mousse bi-densité'], ['Dragonne', 'Réglable']],
      fourni: ['Dragonnes réglées à votre poignet', 'Pointes carbure vérifiées'],
      saisons: 2, usure: 'Troisième hiver, tubes droits, pointes remplacées.',
      conseil: { ratio: .66 }
    },
    {
      id: 'dome', code: 'CA-001', nom: 'Dôme', famille: 'casque', cats: ['ski', 'rando'], niveaux: [1, 3],
      prixJ: 7, caution: 60, stock: 20, tendu: .85, tailles: [{ v: 54, l: 'S, 54 à 56 cm' }, { v: 57, l: 'M, 56 à 59 cm' }, { v: 60, l: 'L, 59 à 62 cm' }],
      accroche: 'Coque ventilée, molette à l’arrière, masque fourni avec.',
      texte: 'Un casque se règle en deux secondes et se prête mal : nous le désinfectons après chaque location et nous changeons la mousse chaque saison. Le masque à écran photochromique part avec, sans supplément.',
      detail: [['Coque', 'Injectée, ventilation réglable'], ['Réglage', 'Molette occipitale'], ['Masque fourni', 'Écran photochromique'], ['Contrôle', 'À chaque retour']],
      fourni: ['Masque à écran photochromique', 'Mousses désinfectées après chaque retour', 'Mousses intérieures changées chaque saison'],
      saisons: 0, usure: 'Premier hiver, coque sans impact.',
      conseil: { tete: true }
    },
    {
      id: 'vire', code: 'RA-088', nom: 'Vire 88', famille: 'skis', cats: ['rando'], niveaux: [2, 3],
      prixJ: 39, caution: 480, stock: 7, tendu: 1.18, tailles: cm([157, 164, 171, 178, 184]),
      accroche: 'Mille cent grammes par ski, peaux découpées à votre longueur.',
      texte: 'Noyau de paulownia, fixations à inserts, couteaux compris : le kit complet pour une montée de mille mètres sans se faire mal aux cuisses. Les peaux sont ajustées à la longueur exacte du ski que vous emportez.',
      detail: [['Largeur au patin', '88 mm'], ['Poids', '1 100 g par ski'], ['Fixations', 'À inserts, couteaux compris'], ['Peaux', 'Mohair et nylon, découpées sur mesure']],
      fourni: ['Peaux découpées à la longueur de vos skis', 'Couteaux de la bonne largeur', 'Fixations réglées et testées au comptoir'],
      saisons: 0, usure: 'Premier hiver, matériel neuf de la saison.',
      conseil: { base: -10, vers: [-12, -10, -7] }
    },
    {
      id: 'cheminee', code: 'RC-120', nom: 'Cheminée', famille: 'chaussures', cats: ['rando'], niveaux: [2, 3],
      prixJ: 22, caution: 260, stock: 9, tendu: 1.05, tailles: pointures(37, 47),
      accroche: 'Mode marche à soixante degrés, deux boucles, un kilo deux.',
      texte: 'Le basculement du collier se fait d’une main, avec les gants. En descente, le flex se verrouille assez haut pour skier un couloir sans avoir l’impression d’être en pantoufles.',
      detail: [['Poids', '1 200 g'], ['Débattement', '60 degrés'], ['Boucles', '2 plus un strap'], ['Semelle', 'Gomme crantée, inserts avant']],
      fourni: ['Chaussons séchés et désinfectés après chaque retour', 'Vérification des inserts avant le départ', 'Échange de pointure gratuit pendant le séjour'],
      saisons: 1, usure: 'Deuxième hiver, inserts et semelles contrôlés.',
      conseil: { pointure: 0 }
    },
    {
      id: 'trilogie', code: 'SE-003', nom: 'Trilogie', famille: 'securite', cats: ['rando'], niveaux: [1, 3],
      prixJ: 16, caution: 300, stock: 12, tendu: 1.08, tailles: UNIQUE,
      accroche: 'Détecteur, pelle, sonde. Les trois, ou rien.',
      texte: 'Nous ne louons pas le détecteur seul : les trois objets servent ensemble ou ne servent à rien. Au comptoir, nous vérifions l’émission et la réception avec vous, et nous vous montrons le dépliage de la sonde. Cela prend cinq minutes.',
      detail: [['Détecteur', '3 antennes, portée 55 m'], ['Pelle', 'Aluminium, manche télescopique'], ['Sonde', '240 cm, câble acier'], ['Piles', 'Neuves, testées devant vous']],
      fourni: ['Piles neuves testées devant vous', 'Mode recherche expliqué au comptoir', 'Housse de portage'],
      saisons: 1, usure: 'Deuxième hiver, électronique vérifiée chaque mois.',
      conseil: { unique: true }
    },
    {
      id: 'combe', code: 'SA-030', nom: 'Combe 30', famille: 'sac', cats: ['rando', 'raquettes'], niveaux: [1, 3],
      prixJ: 8, caution: 70, stock: 14, tendu: .88, tailles: UNIQUE,
      accroche: 'Trente litres, accès dos, porte-skis diagonal.',
      texte: 'Le compartiment sécurité s’ouvre par devant sans vider le sac, ce qui compte le jour où il faut sortir la pelle vite. Dos réglable, poche à gourde isolée, et de quoi sangler les raquettes quand on marche avec.',
      detail: [['Volume', '30 litres'], ['Poids', '1 050 g'], ['Accès', 'Dos complet et compartiment sécurité'], ['Portage', 'Skis en diagonale ou raquettes']],
      fourni: ['Sangles de portage pour skis ou raquettes', 'Poche à gourde isolée, nettoyée'],
      saisons: 2, usure: 'Troisième hiver, coutures et boucles révisées.',
      conseil: { unique: true }
    },
    {
      id: 'empreinte', code: 'RQ-025', nom: 'Empreinte 25', famille: 'raquettes', cats: ['raquettes'], niveaux: [1, 3],
      prixJ: 11, caution: 90, stock: 18, tendu: .95,
      tailles: [{ v: 22, l: 'Modèle 22, jusqu’à 1,65 m' }, { v: 25, l: 'Modèle 25, de 1,65 à 1,85 m' }, { v: 28, l: 'Modèle 28, au-delà de 1,85 m' }],
      accroche: 'Cale de montée, fixation à une sangle, crampon acier.',
      texte: 'On entre dedans avec des chaussures de randonnée et on serre une seule sangle, même avec des moufles. La cale de montée se relève du bout du bâton : dans une pente raide, elle économise les mollets.',
      detail: [['Tamis', 'Composite, 22, 25 ou 28 pouces'], ['Fixation', 'Sangle unique à cliquet'], ['Crampon', 'Acier inoxydable, 8 dents'], ['Cale de montée', 'Deux hauteurs']],
      fourni: ['Housse de transport', 'Réglage de la fixation à votre chaussure'],
      saisons: 1, usure: 'Deuxième hiver, sangles et crampons contrôlés.',
      conseil: { stature: true }
    },
    {
      id: 'sente', code: 'BM-130', nom: 'Sente', famille: 'batons', cats: ['raquettes', 'rando'], niveaux: [1, 3],
      prixJ: 5, caution: 40, stock: 20, tendu: .82, tailles: cm([105, 110, 115, 120, 125, 130]),
      accroche: 'Télescopiques, grande rondelle, poignée longue pour les traversées.',
      texte: 'Deux brins qui se rallongent de vingt-cinq centimètres : court en montée, long en descente, et on change au milieu du sentier sans enlever les gants. La grande rondelle empêche le bâton de s’enfoncer jusqu’au coude.',
      detail: [['Tube', 'Aluminium, 2 brins'], ['Réglage', 'De 105 à 130 cm'], ['Rondelle', 'Neige profonde, 100 mm'], ['Poignée', 'Liège, prolongée en mousse']],
      fourni: ['Rondelles neige profonde montées', 'Serrages vérifiés au comptoir'],
      saisons: 2, usure: 'Troisième hiver, serrages et pointes remplacés.',
      conseil: { ratio: .66 }
    }
  ];
  MATERIEL.forEach(function (a, i) { a.n = i + 1; });

  /* ============================ OUTILS ============================ */
  function art(id) { for (var i = 0; i < MATERIEL.length; i++) if (MATERIEL[i].id === id) return MATERIEL[i]; return null; }
  function de(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return null; }
  function famille(id) { return de(FAMILLES, id); }
  function euros(v) {
    var s = (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
    s = s.replace(/^(-?\d+)(\d{3})(?=,)/, '$1' + ESP + '$2'); /* 1 269 € : les milliers séparés */
    return s.replace(/,00$/, '') + ESP + '€';
  }
  function liste(mots) { return mots.length < 2 ? mots.join('') : mots.slice(0, -1).join(', ') + ' et ' + mots[mots.length - 1]; }

  /* ---------- Dates ---------- */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JOURS_C = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];

  function jour(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 12, 0, 0, 0); }
  function aujourdhui() { return jour(new Date()); }
  function iso(d) { var m = d.getMonth() + 1, j = d.getDate(); return d.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (j < 10 ? '0' : '') + j; }
  function deIso(s) { var p = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(String(s || '')); if (!p) return null; var d = new Date(+p[1], +p[2] - 1, +p[3], 12); return isNaN(d.getTime()) ? null : d; }
  function plus(d, n) { var x = new Date(d.getTime()); x.setDate(x.getDate() + n); return jour(x); }
  function ecart(a, b) { return Math.round((jour(b).getTime() - jour(a).getTime()) / 86400000); }
  function duree(a, b) { return ecart(a, b) + 1; }
  function num(d) { return d.getDate() === 1 ? '1er' : String(d.getDate()); }
  function dateCourte(d) { return JOURS_C[d.getDay()] + ' ' + num(d) + ESP + MOIS_C[d.getMonth()]; }
  function dateLongue(d) { return JOURS[d.getDay()] + ' ' + num(d) + ESP + MOIS[d.getMonth()]; }
  function plage(a, b) {
    var an = a.getFullYear() !== aujourdhui().getFullYear() ? ' ' + a.getFullYear() : '';
    var bn = b.getFullYear() !== aujourdhui().getFullYear() ? ' ' + b.getFullYear() : '';
    if (ecart(a, b) === 0) return 'le ' + num(a) + ESP + MOIS[a.getMonth()] + bn;
    if (a.getMonth() === b.getMonth() && a.getFullYear() === b.getFullYear()) return 'du ' + num(a) + ' au ' + num(b) + ESP + MOIS[b.getMonth()] + bn;
    return 'du ' + num(a) + ESP + MOIS[a.getMonth()] + an + ' au ' + num(b) + ESP + MOIS[b.getMonth()] + bn;
  }
  function plageCourte(a, b) {
    if (ecart(a, b) === 0) return num(a) + ESP + MOIS_C[a.getMonth()];
    if (a.getMonth() === b.getMonth()) return 'du ' + num(a) + ' au ' + num(b) + ESP + MOIS_C[b.getMonth()];
    return 'du ' + num(a) + ESP + MOIS_C[a.getMonth()] + ' au ' + num(b) + ESP + MOIS_C[b.getMonth()];
  }
  function jours(txt) { return txt + (txt === 1 ? ' jour' : ' jours'); }

  /* Raccourcis de dates, calculés depuis le jour réel. */
  function prochainSamedi(d) { var j = d.getDay(); return plus(d, (6 - j + 7) % 7); }
  function raccourcis() {
    var h = aujourdhui(), sam = prochainSamedi(h);
    var fev = new Date(h.getFullYear(), 1, 7, 12);
    if (ecart(h, jour(fev)) < 0) fev = new Date(h.getFullYear() + 1, 1, 7, 12);
    var samFev = prochainSamedi(jour(fev));
    return [
      { id: 'we', nom: 'Ce week-end', debut: sam, fin: plus(sam, 1), aide: 'Samedi et dimanche' },
      { id: 'semaine', nom: 'Une semaine', debut: sam, fin: plus(sam, 6), aide: 'Du samedi au vendredi' },
      { id: 'fevrier', nom: 'Vacances de février', debut: samFev, fin: plus(samFev, 7), aide: 'Du samedi au samedi, 8 jours' }
    ];
  }
  function sejourParDefaut() { var r = raccourcis()[0]; return { debut: iso(r.debut), fin: iso(r.fin) }; }

  /* ---------- Barème ---------- */
  function coef(n) {
    if (n <= 0) return 0;
    if (n <= 7) return n * TAUX[n - 1];
    return 7 * TAUX[6] + (n - 7) * JOUR_SUP;
  }
  function palier(n) {
    if (n <= 1) return PALIERS[0];
    if (n <= 3) return PALIERS[1];
    if (n <= 6) return PALIERS[2];
    return PALIERS[3];
  }
  /* Prix d'un article sur n jours, arrondi au demi-euro. */
  function prix(prixJ, n) { return Math.round(prixJ * coef(n) * 2) / 2; }
  function prixArt(a, n) { return prix(a.prixJ, n); }
  function plein(prixJ, n) { return prixJ * n; }

  /* ============================ DISPONIBILITÉ ============================
     Le calendrier de l'atelier est reconstruit de façon stable à partir de la date
     et de la référence de l'article : la même période rend toujours le même état. */
  var SAISON = [.08, .17, .06, -.04, -.13, -.13, -.13, -.13, -.13, -.09, .02, .10];
  var SEMAINE = [.62, .36, .30, .34, .42, .52, .70];
  function graine(s) {
    var h = 2166136261, i;
    for (i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    return ((h ^ h >>> 15) >>> 0) / 4294967296;
  }
  function tension(d) { return Math.max(0, Math.min(.98, SEMAINE[d.getDay()] + SAISON[d.getMonth()])); }
  function reste(a, d) {
    var t = tension(d) * a.tendu + (graine(a.code + iso(d)) * .22 - .11);
    var pris = Math.round(a.stock * Math.max(0, Math.min(1.04, t)));
    return Math.max(0, a.stock - Math.min(a.stock, pris));
  }
  /* État d'un article sur une période : le minimum restant, et le détail jour par jour. */
  function dispo(a, debut, n) {
    var js = [], i, min = a.stock, r;
    for (i = 0; i < n; i++) { r = reste(a, plus(debut, i)); js.push({ d: plus(debut, i), reste: r }); if (r < min) min = r; }
    return { reste: min, jours: js };
  }
  /* Première suite de jours complets dans la période. */
  function trou(js) {
    var i, a = -1, b = -1;
    for (i = 0; i < js.length; i++) {
      if (js[i].reste === 0) { if (a < 0) a = i; b = i; }
      else if (a >= 0) break;
    }
    return a < 0 ? null : { debut: js[a].d, fin: js[b].d, apres: js[b].d };
  }
  /* Prochaine période de même durée entièrement disponible, dans les six semaines. */
  function prochaine(a, debut, n, q) {
    var i, d;
    q = q || 1;
    for (i = 1; i <= 45; i++) {
      d = plus(debut, i);
      if (dispo(a, d, n).reste >= q) return d;
    }
    return null;
  }

  /* ============================ CONSEIL DE TAILLE ============================
     pers : { nom, taille (cm), pointure, niveau (1 à 3) }. */
  function proche(tailles, v) {
    var best = tailles[0], i;
    for (i = 1; i < tailles.length; i++) if (Math.abs(tailles[i].v - v) < Math.abs(best.v - v)) best = tailles[i];
    return best;
  }
  function conseilTaille(a, pers) {
    var c = a.conseil, t = pers && pers.taille ? pers.taille : 0, p = pers && pers.pointure ? pers.pointure : 0;
    var niv = pers && pers.niveau ? pers.niveau : 2;
    if (!c || c.unique) return { taille: a.tailles[0], pourquoi: 'Une seule taille, réglable au comptoir.' };
    if (c.pointure !== undefined) {
      if (!p) return { taille: null, pourquoi: 'Indiquez une pointure pour la coque.' };
      var pt = proche(a.tailles, p);
      return { taille: pt, pourquoi: pt.v === p ? 'Votre pointure exacte, coque à votre nom.' : 'Pointure la plus proche en stock, essayage au comptoir.' };
    }
    if (c.ratio) {
      if (!t) return { taille: null, pourquoi: 'Indiquez une taille pour la longueur des bâtons.' };
      var bl = proche(a.tailles, Math.round(t * c.ratio / 5) * 5);
      return { taille: bl, pourquoi: 'Coude à angle droit quand la pointe touche le sol.' };
    }
    if (c.tete) {
      if (!t) return { taille: null, pourquoi: 'Trois tours de tête, réglables à la molette.' };
      var tt = t < 160 ? a.tailles[0] : t < 180 ? a.tailles[1] : a.tailles[2];
      return { taille: tt, pourquoi: 'Taille la plus courante pour cette stature, à affiner sur place.' };
    }
    if (c.stature) {
      if (!t) return { taille: null, pourquoi: 'Le tamis se choisit selon la stature et la charge.' };
      var st = t < 165 ? a.tailles[0] : t < 185 ? a.tailles[1] : a.tailles[2];
      return { taille: st, pourquoi: 'Tamis adapté à votre stature, sac compris.' };
    }
    if (c.vers) {
      if (!t) return { taille: null, pourquoi: 'Indiquez une taille pour la longueur de ski.' };
      var off = c.vers[Math.max(0, Math.min(2, niv - 1))];
      var sk = proche(a.tailles, t + off);
      var dit = niv === 1 ? 'Court de ' + Math.abs(off) + ' cm : il tourne plus vite et pardonne davantage.'
        : niv === 2 ? 'Sous la taille de ' + Math.abs(off) + ' cm : le compromis maniabilité et tenue.'
          : 'Proche de votre taille : il tient la vitesse et porte dans la neige fraîche.';
      return { taille: sk, pourquoi: dit };
    }
    return { taille: a.tailles[0], pourquoi: '' };
  }

  /* Le pack conseillé pour une personne : change avec le niveau. */
  function pack(pers, activite) {
    var niv = pers && pers.niveau ? pers.niveau : 2;
    if (activite === 'raquettes') return ['empreinte', 'sente', 'combe'];
    if (activite === 'rando') return niv >= 2 ? ['vire', 'cheminee', 'sente', 'trilogie', 'combe'] : ['empreinte', 'sente', 'combe'];
    return niv === 1 ? ['brise', 'aplomb', 'aiguille', 'dome']
      : niv === 2 ? ['arolle', 'aplomb', 'aiguille', 'dome']
        : ['serac', 'etrier', 'aiguille', 'dome'];
  }
  function nomPack(pers, activite) {
    var niv = pers && pers.niveau ? pers.niveau : 2;
    if (activite === 'raquettes') return 'Pack raquettes';
    if (activite === 'rando') return niv >= 2 ? 'Pack randonnée complet' : 'Pack raquettes, le temps d’apprendre';
    return niv === 1 ? 'Pack première semaine' : niv === 2 ? 'Pack toutes pistes' : 'Pack grande descente';
  }
  /* L'article convient-il au niveau de la personne ? */
  function pourNiveau(a, niv) { return niv >= a.niveaux[0] && niv <= a.niveaux[1]; }
  function noteNiveau(a, niv) {
    if (pourNiveau(a, niv)) return '';
    if (niv < a.niveaux[0]) return a.niveaux[0] === 3 ? 'Réservé aux skieurs confirmés.' : 'Demande déjà de l’aisance sur les pistes.';
    return 'Un peu tendre pour votre niveau, mais rien ne l’interdit.';
  }

  /* Saison d'achat, calculée depuis la date du jour. */
  function saisonDe(n) {
    var h = aujourdhui(), y = h.getFullYear();
    if (h.getMonth() < 7) y -= 1;
    y -= (n || 0);
    return y + '/' + String(y + 1).slice(2);
  }
  function hivers(n) { return n === 0 ? 'Premier hiver de location' : n === 1 ? 'Deuxième hiver de location' : 'Troisième hiver de location'; }

  return {
    ESP: ESP, ACTIVITES: ACTIVITES, NIVEAUX: NIVEAUX, FAMILLES: FAMILLES, MATERIEL: MATERIEL,
    PALIERS: PALIERS, TAUX: TAUX, CAUTION: CAUTION, ASSURANCE: ASSURANCE, LIVRAISON: LIVRAISON,
    ATELIER: ATELIER, CRENEAUX_RETRAIT: CRENEAUX_RETRAIT, CRENEAUX_LIVRAISON: CRENEAUX_LIVRAISON,
    MOIS: MOIS, JOURS_C: JOURS_C,
    art: art, de: de, famille: famille, euros: euros, liste: liste,
    jour: jour, aujourdhui: aujourdhui, iso: iso, deIso: deIso, plus: plus, ecart: ecart, duree: duree,
    num: num, dateCourte: dateCourte, dateLongue: dateLongue, plage: plage, plageCourte: plageCourte, jours: jours,
    raccourcis: raccourcis, sejourParDefaut: sejourParDefaut,
    coef: coef, palier: palier, prix: prix, prixArt: prixArt, plein: plein,
    reste: reste, dispo: dispo, trou: trou, prochaine: prochaine,
    conseilTaille: conseilTaille, pack: pack, nomPack: nomPack, pourNiveau: pourNiveau, noteNiveau: noteNiveau,
    saisonDe: saisonDe, hivers: hivers
  };
})();
