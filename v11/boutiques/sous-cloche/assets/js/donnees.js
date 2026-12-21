/* Sous Cloche : les données.
   La cave (douze fromages vendus à la coupe), les deux boutiques et leurs horaires,
   le calcul des créneaux de retrait (préparation de 24 h) et celui du plateau.
   Tout le reste du site lit ici. */
window.SC = (function () {
  'use strict';

  var LAITS = {
    vache:  { nom: 'Vache',  de: 'de vache' },
    chevre: { nom: 'Chèvre', de: 'de chèvre' },
    brebis: { nom: 'Brebis', de: 'de brebis' }
  };
  var CARACTERES = {
    doux:   { nom: 'Doux',   txt: 'Lacté, frais, sans piquant.' },
    fruite: { nom: 'Fruité', txt: 'Du goût, de la longueur, rien d’agressif.' },
    corse:  { nom: 'Corsé',  txt: 'Du nez, du piquant, de la tenue.' }
  };
  var POIDS = [150, 250, 400];
  /* État en vitrine, boutique par boutique. */
  var DISPOS = {
    vitrine:  { nom: 'En vitrine',           cls: 'ok',   txt: 'coupé à votre passage ou préparé pour votre créneau' },
    peu:      { nom: 'Dernières parts',      cls: 'peu',  txt: 'il en reste peu, commandez pour être servi' },
    commande: { nom: 'Sur commande, 48 h',   cls: 'cmd',  txt: 'nous le faisons venir de l’autre boutique' }
  };

  /* ---------- La cave ---------- */
  var FROMAGES = [
    { id: 'grand-pre', nom: 'Le Grand Pré', type: 'Pâte pressée cuite, 18 mois', lait: 'vache', traitement: 'Lait cru', caractere: 'fruite', force: 3,
      affinage: '18 mois en cave fraîche', origine: 'Massif du Jura', prixKg: 44,
      phrase: 'Des cristaux qui croquent, un fruité de noix et de caramel blond.',
      texte: 'Une grande meule de quarante kilos, retournée et frottée chaque semaine pendant dix-huit mois. La pâte est ferme, dorée, parsemée de petits cristaux qui craquent sous la dent. C’est le fromage qui met tout le monde d’accord, du goûter au plateau.',
      accord: { pain: 'Pain de campagne au levain', fruit: 'Noix fraîches et poire', douceur: 'Miel de sapin', verre: 'Jus de raisin blanc bien frais' },
      sortir: '45 minutes avant de servir', garde: '3 semaines dans son papier', dispo: { hp: 'vitrine', ch: 'vitrine' } },
    { id: 'grand-blanc', nom: 'Le Grand Blanc', type: 'Brie fermier au lait cru', lait: 'vache', traitement: 'Lait cru', caractere: 'fruite', force: 3,
      affinage: '7 semaines sur paille', origine: 'Île-de-France', prixKg: 31,
      phrase: 'Crémeux jusqu’au cœur, entre champignon frais et noisette.',
      texte: 'Une galette de trois kilos sous une croûte blanche et duveteuse. Nous l’attendons jusqu’à ce que le cœur ne soit plus crayeux : il se tient à la coupe et s’assouplit dans l’assiette. Son parfum de sous-bois reste longtemps en bouche.',
      accord: { pain: 'Baguette de tradition', fruit: 'Raisin frais', douceur: 'Gelée de coing', verre: 'Pétillant de pomme sans alcool' },
      sortir: '1 heure avant de servir', garde: '8 jours dans son papier', dispo: { hp: 'vitrine', ch: 'peu' } },
    { id: 'nuage', nom: 'Le Nuage', type: 'Triple crème à croûte fleurie', lait: 'vache', traitement: 'Lait pasteurisé', caractere: 'doux', force: 1,
      affinage: '3 semaines', origine: 'Bourgogne', prixKg: 39,
      phrase: 'Du beurre qui aurait appris à tenir debout.',
      texte: 'Le lait est enrichi de crème avant le caillage : la pâte fond comme une chantilly à peine salée. On le sert bien frais, en parts épaisses, et il plaît à ceux qui disent ne pas aimer le fromage.',
      accord: { pain: 'Brioche toastée', fruit: 'Framboises ou fraises', douceur: 'Confiture de griottes', verre: 'Jus de pomme pétillant' },
      sortir: '20 minutes avant de servir', garde: '10 jours au frais', dispo: { hp: 'vitrine', ch: 'vitrine' } },
    { id: 'boule-d-or', nom: 'La Boule d’or', type: 'Mimolette extra-vieille, 22 mois', lait: 'vache', traitement: 'Lait pasteurisé', caractere: 'corse', force: 4,
      affinage: '22 mois, croûte brossée', origine: 'Flandre', prixKg: 41,
      phrase: 'Cassante, presque caramélisée, noisette grillée en finale.',
      texte: 'Une boule orange vif sous une croûte grise et grêlée. À vingt-deux mois, elle ne se coupe plus, elle se casse : nous la servons en éclats. Le goût rappelle la noisette grillée et le caramel au beurre salé.',
      accord: { pain: 'Pain aux céréales', fruit: 'Pomme acidulée', douceur: 'Chutney de figues', verre: 'Jus de pomme trouble' },
      sortir: '30 minutes avant de servir', garde: '1 mois dans son papier', dispo: { hp: 'peu', ch: 'vitrine' } },
    { id: 'ardoise', nom: 'L’Ardoise', type: 'Tomme de montagne à croûte grise', lait: 'vache', traitement: 'Lait cru', caractere: 'doux', force: 2,
      affinage: '3 mois en cave humide', origine: 'Savoie', prixKg: 28,
      phrase: 'Souple et lactée, un parfum de cave et de foin coupé.',
      texte: 'Sous sa croûte grise et fleurie, une pâte souple, percée de petites ouvertures, au goût de lait et de noisette fraîche. C’est la tomme de tous les jours, celle que les enfants redemandent.',
      accord: { pain: 'Pain de seigle', fruit: 'Pomme reinette', douceur: 'Confiture de myrtilles', verre: 'Jus de pomme et coing' },
      sortir: '45 minutes avant de servir', garde: '2 semaines dans son papier', dispo: { hp: 'vitrine', ch: 'vitrine' } },
    { id: 'rouquin', nom: 'Le Rouquin', type: 'Pâte molle à croûte lavée', lait: 'vache', traitement: 'Lait cru', caractere: 'corse', force: 5,
      affinage: '6 semaines, lavé à l’eau salée', origine: 'Thiérache', prixKg: 34,
      phrase: 'Il sent fort et goûte fin : cœur fondant sous croûte orangée.',
      texte: 'Un pavé frotté à l’eau salée deux fois par semaine, jusqu’à prendre cette couleur de brique. Le nez est puissant, la bouche étonnamment douce et lactée. À garder dans sa boîte, et à sortir en dernier sur le plateau.',
      accord: { pain: 'Pain de seigle aux graines', fruit: 'Poire bien mûre', douceur: 'Confit d’oignons', verre: 'Pétillant de pomme sans alcool, très frais' },
      sortir: '1 heure avant de servir', garde: '10 jours dans sa boîte', dispo: { hp: 'vitrine', ch: 'commande' } },
    { id: 'cendree', nom: 'La Cendrée', type: 'Bûche de chèvre cendrée', lait: 'chevre', traitement: 'Lait cru', caractere: 'fruite', force: 3,
      affinage: '3 semaines', origine: 'Touraine', prixKg: 46,
      phrase: 'Pâte fine et serrée, noisette et pointe d’acidité.',
      texte: 'Une bûche roulée dans la cendre de bois, qui bleuit en s’affinant. La pâte est blanche, lisse, de plus en plus fondante sous la croûte. Nous la coupons en rondelles épaisses, au fil.',
      accord: { pain: 'Pain aux noix', fruit: 'Figues fraîches', douceur: 'Miel d’acacia', verre: 'Jus de raisin blanc' },
      sortir: '30 minutes avant de servir', garde: '10 jours au frais', dispo: { hp: 'vitrine', ch: 'vitrine' } },
    { id: 'tout-frais', nom: 'Le Tout Frais', type: 'Chèvre frais moulé à la louche', lait: 'chevre', traitement: 'Lait cru', caractere: 'doux', force: 1,
      affinage: '4 jours d’égouttage', origine: 'Pays nantais', prixKg: 30,
      phrase: 'Égoutté quatre jours seulement, frais comme un yaourt.',
      texte: 'Il arrive de la ferme le mardi et le vendredi, posé sur sa feuille. Nature, avec de la ciboulette, ou sous un filet de miel : c’est le plus simple de la vitrine, et celui qui part le plus vite.',
      accord: { pain: 'Pain grillé encore tiède', fruit: 'Tomates cerises ou radis', douceur: 'Miel de printemps', verre: 'Citronnade maison' },
      sortir: 'À servir frais', garde: '5 jours au frais', dispo: { hp: 'vitrine', ch: 'peu' } },
    { id: 'biquette', nom: 'La Biquette', type: 'Tomme de chèvre', lait: 'chevre', traitement: 'Lait cru', caractere: 'fruite', force: 3,
      affinage: '4 mois', origine: 'Pyrénées', prixKg: 47,
      phrase: 'Blanche, ferme, un goût de noisette qui dure.',
      texte: 'Une petite meule à croûte beige, à la pâte d’un blanc de craie. Plus ronde qu’un chèvre frais, sans son acidité : un goût net de noisette et d’herbe sèche. Elle se coupe en fines lamelles.',
      accord: { pain: 'Pain de campagne', fruit: 'Abricots secs', douceur: 'Confiture de cerises noires', verre: 'Jus de pomme et poire' },
      sortir: '45 minutes avant de servir', garde: '3 semaines dans son papier', dispo: { hp: 'commande', ch: 'vitrine' } },
    { id: 'estive', nom: 'L’Estive', type: 'Tomme de brebis d’alpage', lait: 'brebis', traitement: 'Lait cru', caractere: 'fruite', force: 3,
      affinage: '8 mois', origine: 'Pays basque', prixKg: 48,
      phrase: 'Pâte ivoire, grasse sous le doigt, fruits secs et foin.',
      texte: 'Fabriquée l’été, quand les troupeaux montent. La pâte est dense, d’un ivoire régulier, avec un gras qui tapisse le palais. On la sert comme là-bas : en tranches fines, avec une cuillerée de confiture de cerises noires.',
      accord: { pain: 'Pain de maïs ou de campagne', fruit: 'Cerneaux de noix', douceur: 'Confiture de cerises noires', verre: 'Jus de pomme fermier' },
      sortir: '45 minutes avant de servir', garde: '3 semaines dans son papier', dispo: { hp: 'vitrine', ch: 'vitrine' } },
    { id: 'caveau', nom: 'Le Caveau', type: 'Bleu de brebis', lait: 'brebis', traitement: 'Lait cru', caractere: 'corse', force: 5,
      affinage: '5 mois en cave naturelle', origine: 'Causses de l’Aveyron', prixKg: 45,
      phrase: 'Fondant, salin, veiné de bleu jusqu’au bord.',
      texte: 'Piqué à l’aiguille pour que le bleu s’installe, puis affiné cinq mois sous sa feuille d’étain. La pâte est ivoire, beurrée, le bleu franc sans brûler. Un peu suffit : comptez-en moins que des autres.',
      accord: { pain: 'Pain aux noix et raisins', fruit: 'Poire ou raisin noir', douceur: 'Miel de châtaignier', verre: 'Jus de poire' },
      sortir: '30 minutes avant de servir', garde: '2 semaines dans sa feuille', dispo: { hp: 'vitrine', ch: 'peu' } },
    { id: 'douce', nom: 'La Douce', type: 'Brebis lactique à croûte ridée', lait: 'brebis', traitement: 'Lait cru', caractere: 'doux', force: 2,
      affinage: '12 jours', origine: 'Rouergue', prixKg: 37,
      phrase: 'Un palet ridé qui coule en crème dès qu’on l’entame.',
      texte: 'Un petit palet à la croûte fine et plissée. À cœur, une crème de brebis qui s’étale toute seule sur le pain : douce, légèrement sucrée, avec le parfum de la bergerie en fond. À manger à la cuillère quand il est bien fait.',
      accord: { pain: 'Pain grillé', fruit: 'Raisin blanc', douceur: 'Confiture de figues', verre: 'Infusion froide de verveine' },
      sortir: '30 minutes avant de servir', garde: '8 jours au frais', dispo: { hp: 'peu', ch: 'vitrine' } }
  ];
  var parId = {};
  FROMAGES.forEach(function (f) { parId[f.id] = f; });

  /* ---------- Les deux boutiques. Horaires en minutes depuis minuit, 0 = dimanche. ---------- */
  var MATIN = [570, 780], SOIR = [930, 1170];
  var BOUTIQUES = [
    { id: 'hp', nom: 'Hauts-Pavés', aux: 'aux Hauts-Pavés', adresse: 'Quartier des Hauts-Pavés', ville: 'Nantes',
      acces: 'À quatre minutes à pied du marché, arceaux à vélo devant la vitrine.',
      note: 'La boutique d’origine, avec la cave d’affinage au sous-sol.',
      photo: ['boutique-hauts-paves', 'Deux tommes à croûte naturelle, l’une entamée, devant le mur de pierre de la cave.'],
      horaires: { 0: [MATIN], 1: [], 2: [MATIN, SOIR], 3: [MATIN, SOIR], 4: [MATIN, SOIR], 5: [MATIN, SOIR], 6: [MATIN, SOIR] },
      lignes: [['Mardi au samedi', '9 h 30 à 13 h, 15 h 30 à 19 h 30'], ['Dimanche', '9 h 30 à 13 h'], ['Lundi', 'Fermé']] },
    { id: 'ch', nom: 'Chantenay', aux: 'à Chantenay', adresse: 'Quartier de Chantenay', ville: 'Nantes',
      acces: 'Sur la place, deux places de dépose-minute devant la porte.',
      note: 'La petite dernière, ouverte en continu le samedi.',
      photo: ['boutique-chantenay', 'L’étal de la boutique : meules entamées, fromages à la coupe et nappes à carreaux.'],
      horaires: { 0: [], 1: [], 2: [[600, 810], [960, 1170]], 3: [[600, 810], [960, 1170]], 4: [[600, 810], [960, 1170]], 5: [[600, 810], [960, 1170]], 6: [[570, 1170]] },
      lignes: [['Mardi au vendredi', '10 h à 13 h 30, 16 h à 19 h 30'], ['Samedi', '9 h 30 à 19 h 30, sans pause'], ['Dimanche et lundi', 'Fermé']] }
  ];
  var DELAI_H = 24;      /* préparation : 24 heures pleines */
  var PAS = 30;          /* créneaux d'une demi-heure */
  var NB_JOURS = 8;      /* jours proposés à partir de demain */

  /* ---------- Le plateau ---------- */
  var STYLES = {
    doux:      { nom: 'Doux', txt: 'Crémeux, lactés, pour tous les palais.', ordre: ['nuage', 'tout-frais', 'ardoise', 'douce', 'grand-blanc', 'biquette'] },
    caractere: { nom: 'De caractère', txt: 'Croûtes lavées, bleu, longs affinages.', ordre: ['rouquin', 'caveau', 'boule-d-or', 'cendree', 'estive', 'grand-pre'] },
    mixte:     { nom: 'Mixte', txt: 'Du plus doux au plus corsé, trois laits.', ordre: ['grand-pre', 'cendree', 'nuage', 'caveau', 'estive', 'rouquin'] }
  };
  var MOMENTS = {
    fin:   { nom: 'En fin de repas', g: 80,  txt: '80 g par personne' },
    repas: { nom: 'En plat unique',  g: 180, txt: '180 g par personne' }
  };
  var PRESENTATIONS = {
    papier:  { nom: 'Emballé au papier', txt: 'Chaque fromage dans son papier, avec son étiquette. Vous dressez chez vous.', prix: 0 },
    ardoise: { nom: 'Dressé sur ardoise', txt: 'Prêt à poser sur la table, sous cloche de transport. Consigne rendue au retour de l’ardoise.', prix: 9 }
  };
  var PART_MIN = 60;     /* nous ne coupons pas en dessous de 60 g */

  /* ---------- Dire les choses ---------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JOURS_C = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var NB = ' ';
  function euros(n) { return (Math.round(n * 100) / 100).toFixed(2).replace('.', ',') + NB + '€'; }
  function heure(m) { var h = Math.floor(m / 60), r = m % 60; return h + NB + 'h' + (r ? NB + (r < 10 ? '0' : '') + r : ''); }
  function poids(g) { return g >= 1000 ? (Math.round(g / 10) / 100).toString().replace('.', ',') + NB + 'kg' : g + NB + 'g'; }
  function jourLong(d) { return JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }
  function cle(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
  function deCle(c) { var p = c.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function plus(d, n) { var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() + n); return x; }

  /* L'heure qu'il est. Le paramètre ?quand=2026-12-13T16:10 sert aux essais. */
  function maintenant() {
    var m = /[?&]quand=(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(window.location.search);
    return m ? new Date(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) : new Date();
  }

  function boutique(id) { for (var i = 0; i < BOUTIQUES.length; i++) if (BOUTIQUES[i].id === id) return BOUTIQUES[i]; return BOUTIQUES[0]; }
  function prix(f, g) { return Math.round(f.prixKg * g / 10) / 100; }

  /* Tirage stable : les mêmes créneaux sont complets d'une visite à l'autre. */
  function hasard(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = (h * 16777619) >>> 0; }
    return h % 100;
  }

  /* Créneaux d'un jour dans une boutique.
     etat : 'libre', 'complet', ou 'tot' quand le créneau tombe avant la fin des 24 h de préparation. */
  /* Jours fériés : les boutiques sont fermées (dates fixes, plus lundi de Pâques, Ascension et lundi de Pentecôte). */
  function paques(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    return new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
  }
  function ferie(date) {
    if (['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'].indexOf((date.getMonth() + 1) + '-' + date.getDate()) >= 0) return true;
    var p = paques(date.getFullYear()), c = cle(date);
    return [1, 39, 50].some(function (n) { return cle(plus(p, n)) === c; });
  }
  function creneaux(bid, date, depuis) {
    var b = boutique(bid), plages = ferie(date) ? [] : b.horaires[date.getDay()] || [], c = cle(date), liste = [];
    var limite = depuis.getTime() + DELAI_H * 3600000;
    var seuil = date.getDay() === 6 ? 38 : 22;
    plages.forEach(function (p) {
      for (var m = p[0]; m + PAS <= p[1]; m += PAS) {
        var t = new Date(date.getFullYear(), date.getMonth(), date.getDate(), Math.floor(m / 60), m % 60).getTime();
        liste.push({ m: m, etat: t < limite ? 'tot' : hasard(b.id + c + m) < seuil ? 'complet' : 'libre' });
      }
    });
    return liste;
  }
  /* Les jours proposés, à partir de demain. */
  function jours(bid, depuis) {
    var l = [];
    for (var i = 1; i <= NB_JOURS; i++) {
      var d = plus(depuis, i), cs = creneaux(bid, d, depuis);
      var libres = cs.filter(function (x) { return x.etat === 'libre'; }).length;
      var apres = cs.filter(function (x) { return x.etat !== 'tot'; }).length;
      l.push({ date: d, cle: cle(d), creneaux: cs, libres: libres, etat: ferie(d) ? 'ferie' : !cs.length ? 'ferme' : !apres ? 'tot' : !libres ? 'complet' : 'ok' });
    }
    return l;
  }
  /* Premier créneau libre, 24 h après l'instant donné. */
  function premier(bid, depuis) {
    for (var i = 1; i <= 15; i++) {
      var d = plus(depuis, i), cs = creneaux(bid, d, depuis);
      for (var k = 0; k < cs.length; k++) if (cs[k].etat === 'libre') return { date: d, cle: cle(d), m: cs[k].m };
    }
    return null;
  }
  function direCreneau(c) { return c ? jourLong(c.date) + ' à ' + heure(c.m) : ''; }

  /* La boutique est-elle ouverte en ce moment ? */
  function etat(bid, quand) {
    var b = boutique(bid), m = quand.getHours() * 60 + quand.getMinutes(), pl = ferie(quand) ? [] : b.horaires[quand.getDay()] || [], i;
    for (i = 0; i < pl.length; i++) if (m >= pl[i][0] && m < pl[i][1]) return { ouvert: true, txt: 'ouverte jusqu’à ' + heure(pl[i][1]) };
    for (i = 0; i < pl.length; i++) if (m < pl[i][0]) return { ouvert: false, txt: 'rouvre à ' + heure(pl[i][0]) };
    for (var j = 1; j <= 7; j++) {
      var d = plus(quand, j), p = ferie(d) ? [] : b.horaires[d.getDay()] || [];
      if (p.length) return { ouvert: false, txt: 'rouvre ' + (j === 1 ? 'demain' : JOURS[d.getDay()]) + ' à ' + heure(p[0][0]) };
    }
    return { ouvert: false, txt: 'fermée' };
  }

  /* ---------- Calcul du plateau ---------- */
  function nbFromages(n) { return n <= 4 ? 4 : n <= 8 ? 5 : 6; }
  function part(n, moment, nb) { return Math.max(PART_MIN, Math.round(n * MOMENTS[moment].g / nb / 10) * 10); }
  function composer(n, style) { return STYLES[style].ordre.slice(0, nbFromages(n)); }
  function prixPlateau(ids, g) { var s = 0; ids.forEach(function (id) { s += prix(parId[id], g); }); return Math.round(s * 100) / 100; }

  return {
    LAITS: LAITS, CARACTERES: CARACTERES, POIDS: POIDS, DISPOS: DISPOS, FROMAGES: FROMAGES, BOUTIQUES: BOUTIQUES,
    STYLES: STYLES, MOMENTS: MOMENTS, PRESENTATIONS: PRESENTATIONS, PART_MIN: PART_MIN, DELAI_H: DELAI_H,
    JOURS: JOURS, JOURS_C: JOURS_C, MOIS: MOIS, MOIS_C: MOIS_C,
    fromage: function (id) { return parId[id] || null; },
    boutique: boutique, prix: prix, euros: euros, heure: heure, poids: poids, jourLong: jourLong, cle: cle, deCle: deCle,
    maintenant: maintenant, creneaux: creneaux, jours: jours, premier: premier, direCreneau: direCreneau, etat: etat,
    nbFromages: nbFromages, part: part, composer: composer, prixPlateau: prixPlateau
  };
})();
