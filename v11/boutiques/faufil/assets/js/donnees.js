/* Faufil : les données.
   Tailles, laizes, formats de fichier, les huit patrons, et le calcul du métrage :
   les pièces de chaque patron sont réellement posées sur le tissu plié en deux,
   la longueur obtenue donne le métrage. Tout le reste du site lit ici. */
window.FF = (function () {
  'use strict';

  /* ---------- Tailles : mesures du corps en cm ---------- */
  var TAILLES = [
    { t: 34, p: 80,  ta: 62,  h: 88 },
    { t: 36, p: 84,  ta: 66,  h: 92 },
    { t: 38, p: 88,  ta: 70,  h: 96 },
    { t: 40, p: 92,  ta: 74,  h: 100 },
    { t: 42, p: 96,  ta: 78,  h: 104 },
    { t: 44, p: 100, ta: 82,  h: 108 },
    { t: 46, p: 106, ta: 88,  h: 114 },
    { t: 48, p: 112, ta: 94,  h: 120 },
    { t: 50, p: 118, ta: 100, h: 126 },
    { t: 52, p: 124, ta: 106, h: 132 }
  ];
  var LAIZES = [110, 140, 150];

  var FORMATS = [
    { id: 'a4', nom: 'A4 à assembler', court: 'A4', fichier: 'a4',
      txt: 'Vous imprimez chez vous, à 100 %, puis vous assemblez les pages bord à bord grâce aux repères.' },
    { id: 'a0', nom: 'A0 pour l’imprimeur', court: 'A0', fichier: 'a0',
      txt: 'Une grande planche à faire tirer chez un imprimeur ou un service de reprographie. Rien à assembler.' },
    { id: 'proj', nom: 'Projecteur', court: 'Projecteur', fichier: 'projecteur',
      txt: 'Le patron projeté à taille réelle sur le tissu, traits épaissis et grille de calage. Zéro papier.' }
  ];

  var NIVEAUX = {
    debutant:      { nom: 'Débutant',      crans: 1, txt: 'Coutures droites, peu de pièces, aucun montage délicat.' },
    intermediaire: { nom: 'Intermédiaire', crans: 2, txt: 'Un col, des manches ou une fermeture : une technique nouvelle par patron.' },
    confirme:      { nom: 'Confirmé',      crans: 3, txt: 'Pièces nombreuses, entoilage, finitions tailleur.' }
  };
  var ORDRE_NIVEAUX = ['debutant', 'intermediaire', 'confirme'];
  var TYPES = { hauts: 'Hauts', robes: 'Robes', bas: 'Jupes et pantalons', vestes: 'Vestes et manteaux' };
  var ORDRE_TYPES = ['hauts', 'robes', 'bas', 'vestes'];
  var ECHELLE = ['', 'Grand débutant', 'Débutant', 'Intermédiaire', 'Intermédiaire avancé', 'Confirmé'];

  function bras(i) { return 27 + 1.2 * i; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function au5(n) { return Math.ceil(n / 5 - 1e-9) * 5; }
  function au10(n) { return Math.ceil(n / 10 - 1e-9) * 10; }
  /* Une pièce : nom, forme dessinée, largeur (travers) et hauteur (droit-fil) en cm,
     pli = 1 : se pose contre la pliure ; 2 : petite pièce coupée au pli d'une chute repliée ;
     n = nombre de poses sur le tissu plié, q = consigne de coupe. */
  function P(nom, f, w, h, q, pli, n) { return { nom: nom, f: f, w: r1(w), h: r1(h), q: q, pli: pli === 1, chute: pli === 2, n: n || 1 }; }

  /* ---------- Les patrons ---------- */
  var PATRONS = [
    {
      id: 'canut', nom: 'Canut', genre: 'Chemise', type: 'hauts', niveau: 'intermediaire', prix: 14, teinte: 'lilas',
      accroche: 'La chemise à col, droite et un peu ample, qui se décline en liquette.',
      txt: 'Un vrai col chemise avec pied de col, un empiècement dos doublé et un pli creux pour l’aisance. La version longue descend en liquette arrondie, la version sans manches se finit au biais.',
      version: '2.1', maj: '18 novembre 2026', note: 'Crans de tête de manche revus du 46 au 52.',
      pages: 38, planches: 2, poids: '6,4 Mo',
      axes: { long: ['Chemise', 'Liquette'], manches: ['Manches longues', 'Sans manches'] },
      tissus: ['Popeline de coton', 'Chambray', 'Lin lavé', 'Viscose tissée'],
      pieces: function (i, o) {
        var s = TAILLES[i], L = (o.long ? 98 : 70) + .6 * i, l = [
          P('Devant', 'devant', (s.p + 14) / 4 + 7, L + 5, 'Couper 2', 0),
          P('Dos', 'dos', (s.p + 14) / 4 + 2, L - 5, 'Couper 1 au pli', 1),
          P('Empiècement dos', 'empiecement', 21 + .6 * i, 12, 'Couper 2 au pli', 1, 2),
          P('Col', 'col', 9.5, 43 + i, 'Couper 2', 0),
          P('Pied de col', 'rect', 6, 43 + i, 'Couper 2', 0),
          P('Poche', 'poche', 15, 17, 'Couper 1', 0)
        ];
        if (o.manches) {
          l.push(P('Manche', 'manche', bras(i) + 11, 58 + .4 * i, 'Couper 2', 0));
          l.push(P('Poignet', 'rect', 16, 25 + .5 * i, 'Couper 2', 0));
        }
        return l;
      },
      mercerie: function (i, o, m) {
        var L = (o.long ? 98 : 70) + .6 * i, nb = Math.floor((L - 10) / 8.5) + 2 + (o.manches ? 4 : 0);
        var l = [{ nom: 'Boutons de 11 mm', q: nb, note: 'Patte de boutonnage et col' + (o.manches ? ', poignets et fentes' : '') }];
        l.push({ nom: 'Thermocollant fin', q: au5(30 + (o.long ? 10 : 0) + (o.manches ? 10 : 0)) + ' cm', note: 'Col, pied de col' + (o.manches ? ', poignets' : '') + ' et pattes' });
        if (!o.manches) l.push({ nom: 'Biais de 20 mm', q: FF.metres(au10(2 * (44 + i) + 8) / 100), note: 'Finition des emmanchures' });
        return l;
      },
      difficulte: function (o) {
        return { crans: o.manches ? 4 : 3, heures: (o.manches ? 9 : 6) + (o.long ? 1 : 0),
          tech: ['Col avec pied de col', 'Boutonnières', 'Empiècement doublé'].concat(o.manches ? ['Montage de manches', 'Poignets et fentes'] : ['Pose de biais']) };
      },
      etapes: [
        { t: 'Couper et reporter les repères', d: 'Posez les pièces selon le plan de coupe, droit-fil parallèle à la lisière. Reportez chaque cran d’un coup de ciseaux de 3 mm.', ill: 'couper' },
        { t: 'Entoiler', d: 'Thermocollez le col, le pied de col, les pattes de boutonnage et, pour la version à manches, les poignets.', ill: 'thermo' },
        { t: 'Monter l’empiècement', d: 'Prenez le dos en sandwich entre les deux empiècements, formez le pli creux au cran, piquez puis rabattez.', ill: 'fronces' },
        { t: 'Assembler les épaules', d: 'Piquez les devants sur l’empiècement extérieur, puis fermez l’intérieur à la méthode du rouleau.', ill: 'epaules' },
        { t: 'Poser le col', d: 'Assemblez le col, retournez, surpiquez. Glissez-le entre les deux pieds de col, puis montez l’ensemble sur l’encolure.', ill: 'col' },
        { t: 'Monter les manches', d: 'Manches posées à plat, cran simple devant, cran double dos. Sans manches : posez le biais sur les emmanchures.', ill: 'manche', si: 'Selon la version' },
        { t: 'Fermer les côtés', d: 'D’une seule couture, du poignet jusqu’à l’ourlet. Finissez en couture anglaise ou au point zigzag.', ill: 'cotes' },
        { t: 'Ourlet, boutons et boutonnières', d: 'Ourlet roulotté de 7 mm. Tracez les boutonnières avec le gabarit fourni, cousez les boutons en face.', ill: 'boutons' }
      ]
    },
    {
      id: 'saone', nom: 'Saône', genre: 'Robe', type: 'robes', niveau: 'intermediaire', prix: 16, teinte: 'rose',
      accroche: 'La robe à encolure en V, taille froncée, poches dans les coutures.',
      txt: 'Un corsage ajusté par deux pinces, une jupe froncée qui tourne, des poches cachées dans les coutures de côté et une fermeture invisible au dos. Au genou ou sous le mollet, avec de petites manches ou sans.',
      version: '1.6', maj: '2 octobre 2026', note: 'Ajout de la longueur midi et du calque projecteur.',
      pages: 44, planches: 2, poids: '7,1 Mo',
      axes: { long: ['Au genou', 'Midi'], manches: ['Manches courtes', 'Sans manches'] },
      tissus: ['Viscose', 'Crêpe', 'Double gaze', 'Lin fin'],
      pieces: function (i, o) {
        var s = TAILLES[i], J = (o.long ? 84 : 58) + .4 * i, l = [
          P('Corsage devant', 'devant', (s.p + 8) / 4 + 2, 43 + .4 * i, 'Couper 1 au pli', 1),
          P('Corsage dos', 'dos', (s.p + 8) / 4 + 3, 45 + .4 * i, 'Couper 2', 0),
          P('Jupe devant', 'jupe', (s.h + 44) / 4 + 2, J + 5, 'Couper 1 au pli', 1),
          P('Jupe dos', 'jupe', (s.h + 44) / 4 + 3.5, J + 5, 'Couper 2', 0),
          P('Parementure devant', 'parementure', 14, 22, 'Couper 1 au pli', 2),
          P('Parementure dos', 'rect', 11, 13, 'Couper 2', 0),
          P('Sac de poche', 'sac', 18, 28, 'Couper 4', 0, 2)
        ];
        if (o.manches) l.push(P('Manche courte', 'manche', bras(i) + 9, 24, 'Couper 2', 0));
        return l;
      },
      mercerie: function (i, o) {
        var l = [{ nom: 'Fermeture invisible', q: '1 de 55 cm', note: 'Milieu dos' },
          { nom: 'Thermocollant fin', q: '25 cm', note: 'Parementures d’encolure' }];
        if (!o.manches) l.push({ nom: 'Biais de 20 mm', q: FF.metres(au10(2 * (43 + i) + 8) / 100), note: 'Finition des emmanchures' });
        l.push({ nom: 'Agrafe', q: 1, note: 'Haut de la fermeture' });
        return l;
      },
      difficulte: function (o) {
        return { crans: o.manches ? 4 : 3, heures: (o.manches ? 8 : 6) + (o.long ? 1 : 0),
          tech: ['Fermeture invisible', 'Fronces', 'Pinces', 'Poches dans la couture'].concat(o.manches ? ['Montage de manches'] : ['Pose de biais']) };
      },
      etapes: [
        { t: 'Couper et marquer les pinces', d: 'Reportez les pinces au fil de bâti ou à la craie, pointe comprise. Marquez le milieu devant d’un cran.', ill: 'couper' },
        { t: 'Piquer les pinces', d: 'Du bord vers la pointe, en finissant sur deux points dans le vide. Couchez-les vers le bas au fer.', ill: 'pinces' },
        { t: 'Épaules et parementure', d: 'Assemblez les épaules du corsage puis celles de la parementure. Posez-la sur l’encolure, crantez le V, sous-piquez.', ill: 'epaules' },
        { t: 'Manches ou biais', d: 'Montez les manches à plat, embu réparti entre les crans. Sans manches : biais rabattu à l’intérieur.', ill: 'manche', si: 'Selon la version' },
        { t: 'Poches et côtés de la jupe', d: 'Cousez un sac de poche sur chaque côté, au repère. Fermez les côtés en contournant les poches.', ill: 'poche' },
        { t: 'Froncer la jupe', d: 'Deux fils de fronces à 5 et 12 mm. Répartissez entre les crans, épinglez sur le corsage et piquez côté fronces.', ill: 'fronces' },
        { t: 'Poser la fermeture invisible', d: 'Au pied spécial, du haut vers le bas, de chaque côté. Fermez ensuite le milieu dos jusqu’à l’ourlet.', ill: 'zip' },
        { t: 'Ourlet', d: 'Laissez la robe suspendue une nuit, égalisez, puis ourlet double de 2 cm.', ill: 'ourlet' }
      ]
    },
    {
      id: 'traboule', nom: 'Traboule', genre: 'Top', type: 'hauts', niveau: 'debutant', prix: 9, teinte: 'paille',
      accroche: 'Le premier haut à coudre : quatre pièces, une après-midi.',
      txt: 'Un top droit à encolure ronde, fendu sur les côtés. Les parementures remplacent le biais : aucune finition délicate. Court ou en tunique, avec des manches courtes ou sans.',
      version: '1.4', maj: '9 septembre 2026', note: 'Livret refait, schémas plus grands.',
      pages: 18, planches: 1, poids: '3,2 Mo',
      axes: { long: ['Top', 'Tunique'], manches: ['Manches courtes', 'Sans manches'] },
      tissus: ['Popeline', 'Lin', 'Double gaze', 'Chambray léger'],
      pieces: function (i, o) {
        var s = TAILLES[i], L = (o.long ? 78 : 58) + .5 * i, l = [
          P('Devant', 'devant', (s.p + 10) / 4 + 1.5, L + 4, 'Couper 1 au pli', 1),
          P('Dos', 'dos', (s.p + 10) / 4 + 1.5, L + 5, 'Couper 1 au pli', 1),
          P('Parementure devant', 'parementure', 13, 13, 'Couper 1 au pli', 2),
          P('Parementure dos', 'parementure', 13, 9, 'Couper 1 au pli', 2)
        ];
        if (o.manches) l.push(P('Manche courte', 'manche', bras(i) + 9, 22, 'Couper 2', 0));
        return l;
      },
      mercerie: function (i, o) {
        var l = [{ nom: 'Thermocollant fin', q: '15 cm', note: 'Parementures d’encolure' }];
        if (!o.manches) l.push({ nom: 'Biais de 20 mm', q: FF.metres(au10(2 * (43 + i) + 8) / 100), note: 'Finition des emmanchures' });
        return l;
      },
      difficulte: function (o) {
        return { crans: o.manches ? 2 : 1, heures: (o.manches ? 3 : 2) + (o.long ? .5 : 0),
          tech: ['Coutures droites', 'Parementure d’encolure', 'Fentes de côté'].concat(o.manches ? ['Manches posées à plat'] : ['Pose de biais']) };
      },
      etapes: [
        { t: 'Couper les quatre pièces', d: 'Devant et dos contre la pliure du tissu. Marquez les crans d’épaule et le repère des fentes.', ill: 'couper' },
        { t: 'Entoiler les parementures', d: 'Thermocollez puis surfilez le bord extérieur des deux parementures.', ill: 'thermo' },
        { t: 'Assembler les épaules', d: 'Endroit contre endroit, à 1 cm. Ouvrez les coutures au fer. Faites de même pour les parementures.', ill: 'epaules' },
        { t: 'Finir l’encolure', d: 'Posez la parementure sur l’encolure, piquez, crantez l’arrondi, retournez et sous-piquez.', ill: 'col' },
        { t: 'Manches ou biais', d: 'Manches courtes posées à plat sur l’emmanchure ouverte. Sans manches : biais rabattu.', ill: 'manche', si: 'Selon la version' },
        { t: 'Fermer les côtés', d: 'Piquez jusqu’au repère de fente, ouvrez au fer, puis surpiquez le tour de la fente.', ill: 'cotes' },
        { t: 'Ourlets', d: 'Ourlet double de 1,5 cm en bas et aux manches. Un dernier coup de fer, c’est fini.', ill: 'ourlet' }
      ]
    },
    {
      id: 'bellecour', nom: 'Bellecour', genre: 'Pantalon', type: 'bas', niveau: 'debutant', prix: 12, teinte: 'eau',
      accroche: 'Le pantalon ample à taille élastiquée, sans braguette ni fermeture.',
      txt: 'Jambe large, taille haute montée sur élastique, poches dans les coutures et deux poches plaquées au dos. La version courte donne un short à revers.',
      version: '2.1', maj: '4 décembre 2026', note: 'Fourche dos adoucie, deux longueurs d’entrejambe.',
      pages: 34, planches: 2, poids: '5,8 Mo',
      axes: { long: ['Short', 'Pantalon'] },
      tissus: ['Lin', 'Sergé de coton', 'Tencel', 'Velours milleraies'],
      pieces: function (i, o) {
        var s = TAILLES[i], L = (o.long ? 104 : 44) + .6 * i;
        return [
          P('Devant', 'jambe', (s.h + 10) / 4 + 7, L + 5, 'Couper 2', 0),
          P('Dos', 'jambe', (s.h + 10) / 4 + 11.5, L + 7, 'Couper 2', 0),
          P('Ceinture', 'rect', 11, (s.h + 10) / 2 + 3, 'Couper 2', 0),
          P('Sac de poche', 'sac', 18, 28, 'Couper 4', 0, 2),
          P('Poche dos', 'poche', 17, 19, 'Couper 2', 0)
        ];
      },
      mercerie: function (i) {
        return [{ nom: 'Élastique de 30 mm', q: (TAILLES[i].ta - 4) + ' cm', note: 'Votre tour de taille moins 4 cm' },
          { nom: 'Thermocollant', q: '10 cm', note: 'Renfort des entrées de poche' }];
      },
      difficulte: function (o) {
        return { crans: 2, heures: o.long ? 4 : 3, tech: ['Fourche', 'Poches dans la couture', 'Coulisse élastiquée', 'Poches plaquées'] };
      },
      etapes: [
        { t: 'Couper les pièces', d: 'Deux devants, deux dos, la ceinture, quatre sacs de poche et deux poches plaquées. Crans de fourche bien marqués.', ill: 'couper' },
        { t: 'Poches plaquées du dos', d: 'Ourlez le haut, repliez le tour au fer avec le gabarit, épinglez au repère et surpiquez.', ill: 'poche' },
        { t: 'Poches et coutures de côté', d: 'Un sac de poche sur chaque côté, puis fermez les côtés en contournant les poches.', ill: 'cotes' },
        { t: 'Entrejambes', d: 'Fermez l’intérieur de chaque jambe, de l’ourlet à la fourche.', ill: 'ourlet' },
        { t: 'Fourche', d: 'Glissez une jambe dans l’autre, endroit contre endroit, et piquez la fourche d’une traite. Repiquez la courbe.', ill: 'fronces' },
        { t: 'Ceinture et élastique', d: 'Fermez la ceinture en anneau, pliez-la, montez-la sur la taille en laissant 4 cm. Enfilez l’élastique, refermez.', ill: 'elastique' },
        { t: 'Ourlets', d: 'Essayez, ajustez la longueur, puis ourlet double de 3 cm.', ill: 'ourlet' }
      ]
    },
    {
      id: 'soierie', nom: 'Soierie', genre: 'Blouse', type: 'hauts', niveau: 'intermediaire', prix: 13, teinte: 'rose',
      accroche: 'La blouse à empiècement froncé, pour apprivoiser les tissus fluides.',
      txt: 'Un empiècement arrondi doublé, des fronces devant et dos, une goutte boutonnée dans la nuque. Les manches trois-quarts se resserrent sur un poignet étroit.',
      version: '1.2', maj: '21 octobre 2026', note: 'Empiècement redessiné, encolure moins haute.',
      pages: 30, planches: 2, poids: '5,1 Mo',
      axes: { long: ['Blouse', 'Tunique'], manches: ['Manches trois-quarts', 'Sans manches'] },
      tissus: ['Voile de coton', 'Viscose', 'Crêpe de soie', 'Plumetis'],
      pieces: function (i, o) {
        var s = TAILLES[i], L = (o.long ? 80 : 62) + .5 * i, l = [
          P('Devant', 'jupe', (s.p + 30) / 4 + 1.5, L - 8, 'Couper 1 au pli', 1),
          P('Dos', 'jupe', (s.p + 30) / 4 + 1.5, L - 7, 'Couper 1 au pli', 1),
          P('Empiècement devant', 'empiecement', 20 + .6 * i, 14, 'Couper 2 au pli', 2, 2),
          P('Empiècement dos', 'empiecement', 21 + .6 * i, 12, 'Couper 4', 0, 2),
          P('Biais d’encolure', 'rect', 4, 62 + i, 'Couper 1', 0)
        ];
        if (o.manches) {
          l.push(P('Manche', 'manche', bras(i) + 15, 44 + .3 * i, 'Couper 2', 0));
          l.push(P('Poignet', 'rect', 10, 27 + .5 * i, 'Couper 2', 0));
        }
        return l;
      },
      mercerie: function (i, o) {
        var l = [{ nom: 'Boutons de 9 mm', q: 1 + (o.manches ? 2 : 0), note: 'Goutte du dos' + (o.manches ? ' et poignets' : '') },
          { nom: 'Thermocollant fin', q: (o.manches ? 25 : 15) + ' cm', note: 'Empiècements' + (o.manches ? ' et poignets' : '') }];
        if (!o.manches) l.push({ nom: 'Biais de 20 mm', q: FF.metres(au10(2 * (44 + i) + 8) / 100), note: 'Finition des emmanchures' });
        return l;
      },
      difficulte: function (o) {
        return { crans: o.manches ? 4 : 3, heures: (o.manches ? 7 : 5) + (o.long ? .5 : 0),
          tech: ['Fronces régulières', 'Empiècement doublé', 'Goutte et bride'].concat(o.manches ? ['Manches froncées', 'Poignets'] : ['Pose de biais']) };
      },
      etapes: [
        { t: 'Couper dans le droit-fil', d: 'Sur un tissu fluide, coupez à plat et en une épaisseur si besoin. Marquez les crans de fronces.', ill: 'couper' },
        { t: 'Entoiler les empiècements', d: 'Un seul jeu d’empiècements est thermocollé : celui qui sera à l’extérieur.', ill: 'thermo' },
        { t: 'Froncer devant et dos', d: 'Deux fils de fronces entre les crans. Tirez, répartissez, fixez autour d’une épingle.', ill: 'fronces' },
        { t: 'Monter les empiècements', d: 'Le corps froncé pris entre l’empiècement et sa doublure. Piquez côté fronces, retournez, surpiquez.', ill: 'epaules' },
        { t: 'Goutte et encolure', d: 'Formez la goutte du dos, puis posez le biais d’encolure en le prolongeant en bride.', ill: 'col' },
        { t: 'Manches ou biais', d: 'Froncez la tête et le bas de manche, montez le poignet, puis la manche. Sans manches : biais.', ill: 'manche', si: 'Selon la version' },
        { t: 'Côtés et ourlet', d: 'Coutures anglaises sur les côtés, ourlet roulotté de 7 mm.', ill: 'ourlet' },
        { t: 'Bouton', d: 'Cousez le bouton en face de la bride. Repassez les fronces à la vapeur, sans appuyer.', ill: 'boutons' }
      ]
    },
    {
      id: 'presquile', nom: 'Presqu’île', genre: 'Jupe', type: 'bas', niveau: 'debutant', prix: 10, teinte: 'paille',
      accroche: 'La jupe trapèze boutonnée devant, deux poches plaquées.',
      txt: 'Une ligne évasée sans pince devant, une ceinture droite, un boutonnage sur toute la hauteur. Une bonne première approche des boutonnières.',
      version: '1.3', maj: '30 août 2026', note: 'Gabarit de boutonnières ajouté.',
      pages: 24, planches: 1, poids: '4,0 Mo',
      axes: { long: ['Courte', 'Midi'] },
      tissus: ['Jean léger', 'Velours milleraies', 'Gabardine', 'Lin épais'],
      pieces: function (i, o) {
        var s = TAILLES[i], L = (o.long ? 76 : 46) + .4 * i, ev = o.long ? 11 : 6;
        return [
          P('Devant', 'jupe', (s.h + 6) / 4 + ev + 6, L + 5, 'Couper 2', 0),
          P('Dos', 'jupe', (s.h + 6) / 4 + ev, L + 5, 'Couper 1 au pli', 1),
          P('Ceinture', 'rect', 10, (s.ta + 10) / 2 + 2, 'Couper 2', 0),
          P('Poche', 'poche', 17, 19, 'Couper 2', 0)
        ];
      },
      mercerie: function (i, o) {
        var L = (o.long ? 76 : 46) + .4 * i;
        return [{ nom: 'Boutons de 15 mm', q: Math.floor(L / 8.5) + 2, note: 'Devant et ceinture' },
          { nom: 'Thermocollant', q: au5(30 + (o.long ? 15 : 0)) + ' cm', note: 'Ceinture et pattes de boutonnage' }];
      },
      difficulte: function (o) {
        return { crans: 2, heures: o.long ? 4 : 3, tech: ['Boutonnières', 'Ceinture droite', 'Poches plaquées', 'Pinces dos'] };
      },
      etapes: [
        { t: 'Couper et entoiler', d: 'Thermocollez la ceinture et les deux pattes de boutonnage avant de les replier au fer.', ill: 'thermo' },
        { t: 'Pinces du dos', d: 'Deux pinces, piquées du bord vers la pointe, couchées vers le milieu.', ill: 'pinces' },
        { t: 'Poches plaquées', d: 'Ourlez l’entrée, formez le tour au gabarit, surpiquez au repère sur chaque devant.', ill: 'poche' },
        { t: 'Côtés', d: 'Assemblez devants et dos, surfilez ensemble, couchez vers le dos.', ill: 'cotes' },
        { t: 'Pattes de boutonnage', d: 'Pliez deux fois chaque bord devant sur les lignes marquées, surpiquez.', ill: 'ourlet' },
        { t: 'Ceinture', d: 'Montez la ceinture sur la taille, repliez-la, fermez les extrémités, rabattez dans le sillon.', ill: 'ceinture' },
        { t: 'Ourlet et boutons', d: 'Ourlet double de 2 cm. Boutonnières verticales sur le devant droit, horizontale à la ceinture.', ill: 'boutons' }
      ]
    },
    {
      id: 'fourviere', nom: 'Fourvière', genre: 'Veste', type: 'vestes', niveau: 'confirme', prix: 18, teinte: 'eau',
      accroche: 'La veste de travail non doublée, trois poches, coutures rabattues.',
      txt: 'Un classique d’atelier : col rabattu, trois poches plaquées, coutures rabattues et propres à l’intérieur. La version longue devient surchemise, la version sans manches un gilet de travail.',
      version: '1.1', maj: '12 novembre 2026', note: 'Parementure élargie, repères de poches corrigés.',
      pages: 52, planches: 3, poids: '8,6 Mo',
      axes: { long: ['Veste', 'Surchemise longue'], manches: ['Manches longues', 'Gilet sans manches'] },
      tissus: ['Moleskine', 'Sergé de coton', 'Toile denim', 'Velours côtelé'],
      pieces: function (i, o) {
        var s = TAILLES[i], L = (o.long ? 84 : 64) + .6 * i, l = [
          P('Devant', 'devant', (s.p + 20) / 4 + 7, L + 5, 'Couper 2', 0),
          P('Dos', 'dos', (s.p + 20) / 4 + 1.5, L + 5, 'Couper 1 au pli', 1),
          P('Parementure devant', 'rect', 9, L + 5, 'Couper 2', 0),
          P('Col', 'col', 11, 46 + i, 'Couper 2', 0),
          P('Poche basse', 'poche', 20, 22, 'Couper 2', 0),
          P('Poche poitrine', 'poche', 14.5, 16.5, 'Couper 1', 0)
        ];
        if (o.manches) l.push(P('Manche', 'manche', bras(i) + 13, 62 + .4 * i, 'Couper 2', 0));
        return l;
      },
      mercerie: function (i, o) {
        var l = [{ nom: 'Boutons de 20 mm', q: (o.long ? 7 : 5) + (o.manches ? 2 : 0), note: 'Devant' + (o.manches ? ' et bas de manches' : '') },
          { nom: 'Thermocollant moyen', q: au5(o.long ? 90 : 70) + ' cm', note: 'Col et parementures' },
          { nom: 'Fil à surpiquer', q: '1 bobine', note: 'Coutures rabattues et poches' }];
        if (!o.manches) l.push({ nom: 'Biais de 25 mm', q: FF.metres(au10(2 * (48 + i) + 8) / 100), note: 'Finition des emmanchures' });
        return l;
      },
      difficulte: function (o) {
        return { crans: o.manches ? 5 : 4, heures: (o.manches ? 12 : 8) + (o.long ? 1 : 0),
          tech: ['Coutures rabattues', 'Col rabattu', 'Parementures', 'Poches plaquées'].concat(o.manches ? ['Manches et fentes'] : ['Pose de biais']) };
      },
      etapes: [
        { t: 'Couper dans un tissu épais', d: 'Tissu décati, pièces maintenues par des poids. Reportez tous les repères de poches à la craie.', ill: 'couper' },
        { t: 'Entoiler col et parementures', d: 'Thermocollant de poids moyen, fer chaud, dix secondes par zone sans glisser.', ill: 'thermo' },
        { t: 'Poser les trois poches', d: 'Avant tout assemblage, à plat. Triangles de renfort aux angles des poches basses.', ill: 'poche' },
        { t: 'Épaules en couture rabattue', d: 'Piquez envers contre envers, recoupez une marge, repliez l’autre par-dessus et surpiquez.', ill: 'epaules' },
        { t: 'Col et parementures', d: 'Le col pris entre le devant et la parementure. Crantez, retournez, roulez la couture vers le dessous.', ill: 'col' },
        { t: 'Manches', d: 'Montées à plat en couture rabattue, puis côtés et dessous de manche d’une traite. Version gilet : biais.', ill: 'manche', si: 'Selon la version' },
        { t: 'Côtés', d: 'Du bas de manche à l’ourlet, couture rabattue vers le dos.', ill: 'cotes' },
        { t: 'Ourlets', d: 'Ourlet de 3 cm pris dans la parementure, surpiqué à 2,5 cm.', ill: 'ourlet' },
        { t: 'Boutons et boutonnières', d: 'Boutonnières horizontales, renforcées. Boutons cousus avec une tige.', ill: 'boutons' }
      ]
    },
    {
      id: 'brotteaux', nom: 'Brotteaux', genre: 'Manteau', type: 'vestes', niveau: 'confirme', prix: 22, teinte: 'lilas',
      accroche: 'Le manteau droit à col tailleur, entièrement doublé.',
      txt: 'Col tailleur cranté, manche en deux pièces, poches à rabat et fente au dos. Le livret détaille l’entoilage zone par zone et le montage de la doublure à la machine.',
      version: '1.0', maj: '26 novembre 2026', note: 'Première édition.',
      pages: 74, planches: 4, poids: '11,9 Mo',
      axes: { long: ['Caban', 'Manteau long'] },
      tissus: ['Drap de laine', 'Lainage bouilli', 'Tweed', 'Gabardine épaisse'],
      pieces: function (i, o) {
        var s = TAILLES[i], L = (o.long ? 110 : 78) + .7 * i;
        return [
          P('Devant', 'devant', (s.p + 24) / 4 + 9, L + 6, 'Couper 2', 0),
          P('Dos', 'dos', (s.p + 24) / 4 + 3.5, L + 6, 'Couper 2', 0),
          P('Dessus de manche', 'manche', 25 + .7 * i, 66 + .4 * i, 'Couper 2', 0),
          P('Dessous de manche', 'rect', 17 + .6 * i, 60 + .4 * i, 'Couper 2', 0),
          P('Parementure devant', 'rect', 15, L + 6, 'Couper 2', 0),
          P('Col', 'col', 12, 48 + i, 'Couper 2', 0),
          P('Rabat de poche', 'rect', 9, 19, 'Couper 4', 0, 2),
          P('Fond de poche', 'sac', 19, 22, 'Couper 2', 0)
        ];
      },
      mercerie: function (i, o, m) {
        return [{ nom: 'Doublure', q: FF.metres(au5(m * 82) / 100), note: 'En 140 cm de laize' },
          { nom: 'Boutons de 25 mm', q: o.long ? 4 : 3, note: 'Devant, plus un de rechange' },
          { nom: 'Boutons de 15 mm', q: 6, note: 'Bas de manches' },
          { nom: 'Thermocollant tissé', q: FF.metres(au5(o.long ? 160 : 120) / 100), note: 'Devants, col, parementures, ourlets' },
          { nom: 'Épaulettes', q: '1 paire', note: 'Fines, 6 mm' }];
      },
      difficulte: function (o) {
        return { crans: 5, heures: o.long ? 20 : 16, tech: ['Col tailleur cranté', 'Manche deux pièces', 'Poches à rabat', 'Doublure à la machine', 'Fente dos'] };
      },
      etapes: [
        { t: 'Couper le lainage et la doublure', d: 'Lainage décati à la vapeur. Toutes les pièces dans le même sens si le drap a un poil.', ill: 'couper' },
        { t: 'Entoiler zone par zone', d: 'Devants entiers, col de dessous, parementures, ourlets de manche et de bas. Suivez le plan du livret.', ill: 'thermo' },
        { t: 'Poches à rabat', d: 'Rabats assemblés et retournés, fente passepoilée au repère, fond de poche fixé à l’intérieur.', ill: 'poche' },
        { t: 'Dos et fente', d: 'Milieu dos jusqu’au repère de fente, recouvrement formé au fer. Puis épaules et côtés.', ill: 'cotes' },
        { t: 'Col tailleur', d: 'Col de dessous sur l’encolure, col de dessus sur les parementures, puis les deux ensemble jusqu’au cran.', ill: 'col' },
        { t: 'Manches en deux pièces', d: 'Assemblez dessus et dessous, soutenez la tête de manche, montez en répartissant l’embu. Posez les épaulettes.', ill: 'manche' },
        { t: 'Doublure', d: 'Assemblée comme le manteau, avec un pli d’aisance au dos. Montez-la sur les parementures, retournez par une manche.', ill: 'doublure' },
        { t: 'Ourlets', d: 'Ourlets du bas et des manches au point invisible, doublure rabattue avec 1 cm de soufflet.', ill: 'ourlet' },
        { t: 'Boutons et pressage final', d: 'Boutonnières tailleur, boutons à tige. Pressez à la pattemouille, laissez refroidir sur cintre.', ill: 'boutons' }
      ]
    }
  ];

  var parId = {};
  PATRONS.forEach(function (p) { parId[p.id] = p; });

  /* ---------- Plan de coupe ----------
     Le tissu est plié en deux, lisière contre lisière : on dispose de la demi-laize.
     Les pièces sont rangées par tranches, de la plus haute à la plus courte ; celles
     « au pli » se posent contre la pliure. La somme des tranches donne la longueur. */
  function poser(pieces, W) {
    var file = [];
    pieces.forEach(function (p, k) { for (var j = 0; j < p.n; j++) file.push({ p: p, k: k, fait: false }); });
    file.sort(function (a, b) { return (b.p.h - a.p.h) || (b.p.w - a.p.w); });
    var tr = [], x = 0, poses = [];
    function mettre(it, c, b) {
      poses.push({ x: c.x + b.pris, y: b.y, w: Math.min(it.p.w, W), h: it.p.h, k: it.k, p: it.p });
      b.pris += it.p.h; it.fait = true;
    }
    function bande(c, w) { var b = { y: c.large, w: w, pris: 0 }; c.b.push(b); c.large += w; return b; }
    function caser(it) {
      var w = Math.min(it.p.w, W), i, j, c, b;
      for (i = 0; i < tr.length; i++) {
        c = tr[i];
        for (j = 0; j < c.b.length; j++) {
          b = c.b[j];
          if (w <= b.w + .01 && b.pris + it.p.h <= c.len + .01 && (!it.p.pli || b.y === 0)) { mettre(it, c, b); return true; }
        }
      }
      if (!it.p.pli) {
        for (i = 0; i < tr.length; i++) {
          c = tr[i];
          if (c.large + w <= W + .01 && it.p.h <= c.len + .01) { mettre(it, c, bande(c, w)); return true; }
        }
      }
      return false;
    }
    file.forEach(function (it, n) {
      if (it.fait || caser(it)) return;
      var c = { x: x, len: it.p.h, large: 0, b: [] };
      tr.push(c); x += c.len;
      /* Nouvelle tranche ouverte par une pièce libre : on garde la pliure pour une pièce « au pli » qui suit. */
      if (!it.p.pli) {
        for (var m = n + 1; m < file.length; m++) {
          var s = file[m];
          if (!s.fait && s.p.pli && s.p.w + Math.min(it.p.w, W) <= W + .01) { mettre(s, c, bande(c, s.p.w)); break; }
        }
      }
      mettre(it, c, bande(c, Math.min(it.p.w, W)));
    });
    return { W: W, L: x, poses: poses };
  }

  function rang(t) { for (var i = 0; i < TAILLES.length; i++) if (TAILLES[i].t === +t) return i; return 2; }
  function options(p, o) {
    return { long: !!o.long, manches: p.axes.manches ? o.manches !== false && o.manches !== 0 && o.manches !== '0' : true };
  }
  function plan(p, i, o, laize) {
    /* Une laize plus large ne peut jamais demander plus : on garde le meilleur plan des laizes inférieures. */
    var mieux = null;
    LAIZES.forEach(function (lz) {
      if (lz > laize) return;
      var pl = poser(p.pieces(i, o), lz / 2);
      if (!mieux || pl.L <= mieux.L) mieux = pl;
    });
    return mieux;
  }
  function calcul(id, choix) {
    var p = parId[id]; if (!p) return null;
    var i = rang(choix.taille), o = options(p, choix), laize = LAIZES.indexOf(+choix.laize) >= 0 ? +choix.laize : 140;
    /* Une taille au-dessus ne demande jamais moins : on retient le plus long des plans jusqu'à cette taille. */
    var pl = plan(p, i, o, laize), long = pl.L;
    for (var j = 0; j < i; j++) long = Math.max(long, plan(p, j, o, laize).L);
    var cm = Math.max(50, au5(long * 1.03 + 2));
    var d = p.difficulte(o), fil = Math.min(3, Math.max(1, Math.ceil(cm * .62 / 100)));
    var merc = p.mercerie(i, o, cm).slice();
    merc.push({ nom: 'Fil assorti', q: fil + (fil > 1 ? ' bobines' : ' bobine') + ' de 100 m', note: 'Polyester tous textiles' });
    return {
      patron: p, taille: TAILLES[i], o: o, laize: laize, cm: cm, metres: cm / 100, plan: pl,
      pieces: p.pieces(i, o), mercerie: merc,
      difficulte: { crans: d.crans, nom: ECHELLE[d.crans], heures: d.heures, tech: d.tech }
    };
  }

  /* ---------- Formats de texte ---------- */
  function metres(m) { return m.toFixed(2).replace('.', ',') + ' m'; }
  function euros(n) { return (n % 1 ? n.toFixed(2).replace('.', ',') : String(n)) + ' €'; }
  function heures(h) { return h % 1 ? Math.floor(h) + ' h 30' : h + ' h'; }
  function nomVersion(p, o) {
    var s = p.axes.long[o.long ? 1 : 0];
    if (p.axes.manches) s += ', ' + p.axes.manches[o.manches ? 0 : 1].toLowerCase();
    return s;
  }

  /* ---------- Bibliothèque de démonstration : deux patrons déjà achetés ---------- */
  var EXEMPLES = [
    { id: 'traboule', date: '14 septembre 2026', format: 'a4', commande: 'FF-2609-118', exemple: true, faits: [0, 1, 2, 3] },
    { id: 'bellecour', date: '2 novembre 2026', format: 'proj', commande: 'FF-2611-037', exemple: true, faits: [0], ancienne: '2.0' }
  ];

  return {
    TAILLES: TAILLES, LAIZES: LAIZES, FORMATS: FORMATS, NIVEAUX: NIVEAUX, ORDRE_NIVEAUX: ORDRE_NIVEAUX,
    TYPES: TYPES, ORDRE_TYPES: ORDRE_TYPES, ECHELLE: ECHELLE, PATRONS: PATRONS, EXEMPLES: EXEMPLES,
    patron: function (id) { return parId[id] || null; },
    format: function (id) { for (var i = 0; i < FORMATS.length; i++) if (FORMATS[i].id === id) return FORMATS[i]; return FORMATS[0]; },
    calcul: calcul, options: options, metres: metres, euros: euros, heures: heures, nomVersion: nomVersion
  };
})();
