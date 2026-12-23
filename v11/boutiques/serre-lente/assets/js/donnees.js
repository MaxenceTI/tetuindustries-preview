/* Serre Lente : les données.
   Les douze plantes de la serre, les repères de lumière et d'arrosage,
   et le calcul qui dit si une plante convient à une pièce. Tout le site lit ici. */
window.SL = (function () {
  'use strict';

  /* ---------- Repères ---------- */
  var LUMIERES = [
    { id: 'nord',   n: 1, nom: 'Peu de lumière', court: 'Nord',         detail: 'Pièce au nord, couloir, fond de salon.' },
    { id: 'mi',     n: 2, nom: 'Mi-ombre',       court: 'Mi-ombre',     detail: 'À deux ou trois mètres d’une fenêtre.' },
    { id: 'clair',  n: 3, nom: 'Lumineux',       court: 'Lumineux',     detail: 'Près d’une fenêtre, sans soleil direct.' },
    { id: 'soleil', n: 4, nom: 'Plein soleil',   court: 'Plein soleil', detail: 'Fenêtre au sud, soleil plusieurs heures par jour.' }
  ];
  var EAUX = [
    { id: 'rare',    n: 1, nom: 'Une fois par mois',  detail: 'Et encore, si j’y pense.',          rythme: 'Toutes les 3 à 4 semaines' },
    { id: 'moyen',   n: 2, nom: 'Tous les dix jours', detail: 'Un coup d’œil le dimanche me va.', rythme: 'Tous les 8 à 10 jours' },
    { id: 'souvent', n: 3, nom: 'Chaque semaine',     detail: 'Avec plaisir, et la brumisation aussi.', rythme: 'Deux fois par semaine' }
  ];
  var FOYER = [
    { id: 'chat',   nom: 'Un chat',             detail: 'Il mâchonne tout ce qui dépasse.', sans: 'le chat' },
    { id: 'chien',  nom: 'Un chien',            detail: 'Curieux, surtout des pots au sol.', sans: 'le chien' },
    { id: 'enfant', nom: 'Un enfant en bas âge', detail: 'Tout finit à la bouche.',           sans: 'les petites mains' }
  ];
  var PLACES = [
    { id: 'etagere', n: 1, nom: 'Une étagère, un rebord', detail: 'Moins de 40 cm de haut disponibles.' },
    { id: 'meuble',  n: 2, nom: 'Le dessus d’un meuble',  detail: 'Une console, une commode, un bureau.' },
    { id: 'sol',     n: 3, nom: 'Un coin au sol',         detail: 'De la hauteur sous plafond à occuper.' }
  ];
  var NIVEAUX = [
    { id: 'debut',  n: 1, nom: 'Je débute',        detail: 'J’ai déjà perdu un cactus.',        plante: 'Increvable' },
    { id: 'moyen',  n: 2, nom: 'Je me débrouille', detail: 'Mes plantes vivent, sans plus.',    plante: 'Facile' },
    { id: 'expert', n: 3, nom: 'J’ai la main verte', detail: 'Je connais le nom de mes boutures.', plante: 'Attentive' }
  ];
  var PORT = { seuil: 75, prix: 6.9 };

  /* ---------- Les douze plantes ----------
     lum : [mini, maxi] tolérés, sur l'échelle 1 (nord) à 4 (plein soleil) ; ideal : là où elle est la plus belle.
     eau : 1 rare, 2 tous les dix jours, 3 chaque semaine. diff : 1 increvable, 2 facile, 3 attentive.
     sure : sans danger pour chats, chiens et enfants. pots : diamètre du pot, hauteur de la plante, prix TTC. */
  var PLANTES = [
    {
      id: 'monstera', nom: 'Monstera', latin: 'Monstera deliciosa', famille: 'Aracées', origine: 'Forêts du Mexique',
      accroche: 'La grande feuille ajourée qui installe la jungle dans un angle de salon.',
      texte: 'Chaque nouvelle feuille sort enroulée, puis se déplie avec une découpe de plus que la précédente. Donnez-lui de la lumière sans soleil direct et un tuteur&nbsp;: elle grimpe d’elle-même.',
      lum: [2, 3], ideal: 3, eau: 2, diff: 2, sure: false, adulte: 180, places: ['sol'],
      eauTxt: 'Tous les 8 à 10 jours, quand la terre est sèche sur trois centimètres.',
      lumTxt: 'Près d’une fenêtre à l’est ou à l’ouest. Supporte la mi-ombre, avec des feuilles moins découpées.',
      toxTxt: 'Sève irritante si une feuille est mâchée. À tenir hors de portée des chats, des chiens et des jeunes enfants.',
      pots: [{ d: 14, h: 40, prix: 26 }, { d: 19, h: 70, prix: 48 }, { d: 24, h: 110, prix: 92 }],
      signes: [
        ['Les feuilles neuves n’ont pas de découpes', 'Elle manque de lumière. Rapprochez-la d’un mètre de la fenêtre.'],
        ['Le bord des feuilles jaunit', 'Trop d’eau. Laissez sécher la terre avant le prochain arrosage.'],
        ['Des racines sortent du pot', 'Tout va bien. Ce sont des racines aériennes, guidez-les vers le tuteur.']
      ]
    },
    {
      id: 'pilea', nom: 'Pilea', latin: 'Pilea peperomioides', famille: 'Urticacées', origine: 'Yunnan, Chine',
      accroche: 'Des feuilles rondes comme des pièces, et des rejets à offrir toute l’année.',
      texte: 'On l’appelle la plante à monnaie. Elle pousse vite, se tourne vers la lumière et donne des rejets au pied, faciles à séparer pour en faire cadeau.',
      lum: [2, 3], ideal: 3, eau: 2, diff: 2, sure: true, adulte: 35, places: ['etagere', 'meuble'],
      eauTxt: 'Tous les 8 à 10 jours. Les feuilles qui s’affaissent vous préviennent.',
      lumTxt: 'Lumière vive sans soleil direct. Tournez le pot d’un quart de tour chaque semaine pour un port régulier.',
      toxTxt: 'Sans danger pour les chats, les chiens et les enfants.',
      pots: [{ d: 10, h: 15, prix: 12 }, { d: 13, h: 25, prix: 19 }, { d: 17, h: 35, prix: 32 }],
      signes: [
        ['Elle penche toute d’un côté', 'Elle cherche la lumière. Un quart de tour par semaine suffit.'],
        ['Les feuilles se creusent en cuillère', 'Trop de soleil direct. Reculez-la de la vitre.'],
        ['Des petites pousses au pied', 'Ce sont des rejets. Séparez-les au printemps quand ils font cinq centimètres.']
      ]
    },
    {
      id: 'sanseviere', nom: 'Sansevière', latin: 'Dracaena trifasciata', famille: 'Asparagacées', origine: 'Afrique de l’Ouest',
      accroche: 'Droite, graphique, et presque impossible à faire mourir.',
      texte: 'Elle stocke l’eau dans ses feuilles épaisses et accepte tout&nbsp;: un couloir sombre, un rebord en plein soleil, trois semaines de vacances. Son seul ennemi est l’arrosoir.',
      lum: [1, 4], ideal: 3, eau: 1, diff: 1, sure: false, adulte: 90, places: ['meuble', 'sol'],
      eauTxt: 'Toutes les 3 à 4 semaines, et une seule fois en hiver. Jamais d’eau dans la soucoupe.',
      lumTxt: 'Tout lui va, du couloir au nord jusqu’au plein soleil. Elle pousse simplement plus vite à la lumière.',
      toxTxt: 'Toxique si elle est mâchée. À placer hors de portée des animaux et des jeunes enfants.',
      pots: [{ d: 12, h: 35, prix: 18 }, { d: 17, h: 60, prix: 34 }, { d: 21, h: 85, prix: 58 }],
      signes: [
        ['Une feuille devient molle à la base', 'Trop d’eau. Retirez la feuille et espacez les arrosages.'],
        ['Les pointes brunissent', 'Un choc ou un courant d’air froid. Sans gravité.'],
        ['Elle ne pousse plus', 'C’est l’hiver, elle se repose. Elle repartira au printemps.']
      ]
    },
    {
      id: 'calathea', nom: 'Calathea', latin: 'Goeppertia orbifolia', famille: 'Marantacées', origine: 'Sous-bois de Bolivie',
      accroche: 'De larges feuilles rayées d’argent, qui se redressent chaque soir.',
      texte: 'Plante de sous-bois, elle déteste le soleil et l’air sec. En échange d’une terre toujours fraîche, elle replie ses feuilles à la tombée du jour et les rouvre le matin.',
      lum: [1, 2], ideal: 2, eau: 3, diff: 3, sure: true, adulte: 80, places: ['meuble', 'sol'],
      eauTxt: 'Deux fois par semaine, à l’eau non calcaire. La terre ne doit jamais sécher tout à fait.',
      lumTxt: 'Mi-ombre ou lumière tamisée. Jamais de soleil direct, qui décolore ses rayures.',
      toxTxt: 'Sans danger pour les chats, les chiens et les enfants.',
      pots: [{ d: 14, h: 35, prix: 28 }, { d: 19, h: 55, prix: 46 }, { d: 24, h: 75, prix: 79 }],
      signes: [
        ['Le bord des feuilles brunit', 'L’air est trop sec ou l’eau trop calcaire. Brumisez, et passez à l’eau filtrée.'],
        ['Les feuilles s’enroulent sur elles-mêmes', 'Elle a soif. Baignez le pot dix minutes.'],
        ['Les rayures pâlissent', 'Trop de lumière. Éloignez-la de la fenêtre.']
      ]
    },
    {
      id: 'pothos', nom: 'Pothos', latin: 'Epipremnum aureum', famille: 'Aracées', origine: 'Îles de la Société',
      accroche: 'Une cascade de feuilles en cœur, à laisser courir du haut d’une étagère.',
      texte: 'Ses tiges prennent un mètre par an et se bouturent dans un simple verre d’eau. Il tolère l’ombre et les oublis, ce qui en fait la première plante de beaucoup de monde.',
      lum: [1, 3], ideal: 2, eau: 2, diff: 1, sure: false, adulte: 200, places: ['etagere', 'meuble'],
      eauTxt: 'Tous les 10 jours. Il préfère une semaine de retard à un arrosage de trop.',
      lumTxt: 'De la mi-ombre à la lumière vive. Dans l’ombre, ses panachures dorées s’effacent.',
      toxTxt: 'Sève irritante si une feuille est mâchée. À suspendre hors de portée des chats et des chiens.',
      pots: [{ d: 12, h: 25, prix: 14 }, { d: 15, h: 50, prix: 24 }, { d: 19, h: 90, prix: 39 }],
      signes: [
        ['Les feuilles perdent leur doré', 'Il manque de lumière. Rapprochez-le d’une fenêtre.'],
        ['De longues tiges nues', 'Taillez au-dessus d’un nœud&nbsp;: il se ramifie, et vous gardez les boutures.'],
        ['Des feuilles jaunes au pied', 'Trop d’eau. Attendez que la terre soit sèche sur deux doigts.']
      ]
    },
    {
      id: 'caoutchouc', nom: 'Caoutchouc', latin: 'Ficus elastica', famille: 'Moracées', origine: 'Assam, Inde',
      accroche: 'Un petit arbre aux feuilles vernies, pour une pièce baignée de lumière.',
      texte: 'Chaque feuille naît dans un fourreau rouge, puis s’ouvre, épaisse et brillante. Il aime rester à la même place&nbsp;: trouvez-lui un coin lumineux et ne le déplacez plus.',
      lum: [3, 4], ideal: 3, eau: 2, diff: 2, sure: false, adulte: 220, places: ['sol'],
      eauTxt: 'Tous les 10 jours en été, tous les 15 jours en hiver.',
      lumTxt: 'Beaucoup de lumière. Il accepte le soleil du matin et celui de l’hiver.',
      toxTxt: 'Son latex est irritant. À tenir hors de portée des animaux et des jeunes enfants.',
      pots: [{ d: 14, h: 45, prix: 24 }, { d: 19, h: 80, prix: 49 }, { d: 27, h: 130, prix: 109 }],
      signes: [
        ['Il perd ses feuilles du bas', 'Pas assez de lumière, ou il vient d’être déplacé. Laissez-le s’installer.'],
        ['Les feuilles sont ternes', 'De la poussière. Passez une éponge humide une fois par mois.'],
        ['Les feuilles pendent', 'Il a soif. Arrosez franchement, puis laissez égoutter.']
      ]
    },
    {
      id: 'zamioculcas', nom: 'Zamioculcas', latin: 'Zamioculcas zamiifolia', famille: 'Aracées', origine: 'Zanzibar, Tanzanie',
      accroche: 'Des tiges arquées, des folioles cirées, et un mois d’autonomie.',
      texte: 'Sous la terre, ses rhizomes gonflés d’eau lui servent de réserve. C’est la plante des entrées sombres, des bureaux et des gens qui voyagent.',
      lum: [1, 3], ideal: 2, eau: 1, diff: 1, sure: false, adulte: 90, places: ['meuble', 'sol'],
      eauTxt: 'Toutes les 3 à 4 semaines. En cas de doute, attendez encore une semaine.',
      lumTxt: 'De l’ombre claire à la lumière tamisée. Évitez seulement le soleil brûlant de l’après-midi.',
      toxTxt: 'Toxique si elle est mâchée. À placer hors de portée des animaux et des jeunes enfants.',
      pots: [{ d: 12, h: 35, prix: 19 }, { d: 17, h: 60, prix: 36 }, { d: 21, h: 85, prix: 62 }],
      signes: [
        ['Une tige jaunit entièrement', 'Trop d’eau. Coupez-la à la base et laissez la terre sécher.'],
        ['Les tiges s’écartent et tombent', 'Elle cherche la lumière. Offrez-lui une place plus claire.'],
        ['Rien ne bouge pendant des mois', 'C’est son rythme. Puis trois tiges sortent d’un coup.']
      ]
    },
    {
      id: 'chlorophytum', nom: 'Chlorophytum', latin: 'Chlorophytum comosum', famille: 'Asparagacées', origine: 'Afrique du Sud',
      accroche: 'Un jet de rubans rayés, et des bébés suspendus au bout de leurs fils.',
      texte: 'La plante araignée de nos grands-mères n’a pas volé sa réputation&nbsp;: elle pousse partout, pardonne tout, et multiplie les plantules qu’il suffit de poser sur la terre.',
      lum: [2, 3], ideal: 3, eau: 2, diff: 1, sure: true, adulte: 40, places: ['etagere', 'meuble'],
      eauTxt: 'Tous les 8 à 10 jours. Ses racines charnues encaissent un oubli.',
      lumTxt: 'Lumière vive ou mi-ombre. Le soleil direct brûle le bout des feuilles.',
      toxTxt: 'Sans danger pour les chats, les chiens et les enfants. Les chats l’adorent, d’ailleurs.',
      pots: [{ d: 12, h: 20, prix: 11 }, { d: 15, h: 30, prix: 18 }, { d: 19, h: 40, prix: 29 }],
      signes: [
        ['Le bout des feuilles brunit', 'Eau trop calcaire ou air trop sec. Coupez la pointe, changez d’eau.'],
        ['Les rayures s’estompent', 'Elle manque de lumière.'],
        ['Des fils avec de petites plantes', 'Ce sont ses plantules. Posez-les sur un pot de terre, elles s’enracinent.']
      ]
    },
    {
      id: 'fougere', nom: 'Fougère de Boston', latin: 'Nephrolepis exaltata', famille: 'Néphrolépidacées', origine: 'Forêts humides d’Amérique',
      accroche: 'Une fontaine de frondes fines, heureuse dans une salle de bain.',
      texte: 'Elle demande ce que les autres redoutent&nbsp;: de l’humidité, peu de soleil, une terre toujours fraîche. Près d’une douche ou d’un évier, elle devient énorme.',
      lum: [1, 2], ideal: 2, eau: 3, diff: 2, sure: true, adulte: 60, places: ['etagere', 'meuble'],
      eauTxt: 'Deux fois par semaine. La motte ne doit jamais sécher, sans baigner pour autant.',
      lumTxt: 'Mi-ombre ou lumière du nord. Le soleil direct grille ses frondes en une après-midi.',
      toxTxt: 'Sans danger pour les chats, les chiens et les enfants.',
      pots: [{ d: 14, h: 30, prix: 16 }, { d: 19, h: 45, prix: 27 }, { d: 24, h: 60, prix: 44 }],
      signes: [
        ['Elle sème de petites feuilles sèches', 'L’air est trop sec. Brumisez, ou installez-la dans la salle de bain.'],
        ['Des frondes brunes au centre', 'Coupez-les à la base. De nouvelles crosses les remplacent.'],
        ['Le feuillage pâlit', 'Trop de lumière. Éloignez-la de la fenêtre.']
      ]
    },
    {
      id: 'kentia', nom: 'Kentia', latin: 'Howea forsteriana', famille: 'Arécacées', origine: 'Île Lord Howe',
      accroche: 'Le palmier des salons, élégant même loin de la fenêtre.',
      texte: 'Il pousse lentement, une ou deux palmes par an, et c’est sa qualité&nbsp;: il reste à l’échelle de la pièce pendant des années. Aucun autre palmier ne supporte aussi bien l’ombre.',
      lum: [1, 3], ideal: 2, eau: 2, diff: 2, sure: true, adulte: 220, places: ['sol'],
      eauTxt: 'Tous les 10 jours. Laissez sécher le dessus de la terre entre deux arrosages.',
      lumTxt: 'Mi-ombre de préférence. Il tolère une pièce au nord et craint le soleil direct.',
      toxTxt: 'Sans danger pour les chats, les chiens et les enfants.',
      pots: [{ d: 19, h: 90, prix: 59 }, { d: 24, h: 130, prix: 98 }, { d: 30, h: 170, prix: 169 }],
      signes: [
        ['Le bout des palmes brunit', 'Air sec ou eau calcaire. Coupez la pointe en biais, brumisez.'],
        ['Une palme entière jaunit', 'C’est la plus ancienne, c’est normal. Coupez-la à la base.'],
        ['Des taches claires sur les palmes', 'Un coup de soleil. Reculez-le de la vitre.']
      ]
    },
    {
      id: 'philodendron', nom: 'Philodendron', latin: 'Philodendron hederaceum', famille: 'Aracées', origine: 'Sous-bois d’Amérique centrale',
      accroche: 'Des feuilles en cœur qui retombent d’un meuble, même loin de la fenêtre.',
      texte: 'Sous les arbres d’Amérique centrale, elle grimpe à l’ombre des troncs. Chez vous, elle se contente d’une pièce peu éclairée, mais pousse plus vite à deux mètres d’une fenêtre. Ses tiges s’allongent en guirlande&nbsp;; coupées sous un nœud, elles prennent racine en deux à trois semaines dans un verre d’eau.',
      lum: [1, 3], ideal: 2, eau: 2, diff: 1, sure: false, adulte: 70, places: ['meuble', 'sol'],
      eauTxt: 'Tous les 8 à 10 jours au printemps et en été, quand la terre est sèche sur deux ou trois centimètres. Deux fois moins en hiver, sans laisser la motte sécher tout à fait.',
      lumTxt: 'Elle supporte une pièce peu éclairée, mais pousse mieux à mi-ombre, à deux ou trois mètres d’une fenêtre. Jamais de soleil direct.',
      toxTxt: 'Toxique si on la mâche (cristaux d’oxalate de calcium) : à tenir hors de portée des chats, des chiens et des enfants.',
      pots: [{ d: 14, h: 40, prix: 29 }, { d: 19, h: 55, prix: 52 }, { d: 24, h: 70, prix: 86 }],
      signes: [
        ['Les feuilles jaunissent, la terre reste humide', 'Trop d’eau. Laissez sécher les premiers centimètres avant d’arroser de nouveau.'],
        ['Les feuilles pendent, molles', 'Elle a soif. Arrosez à fond : elle se redresse dans la journée.'],
        ['De longues tiges presque sans feuilles', 'Elle manque de lumière. Rapprochez-la d’une fenêtre et pincez les tiges pour qu’elle se ramifie.']
      ]
    },
    {
      id: 'echeveria', nom: 'Echeveria', latin: 'Echeveria elegans', famille: 'Crassulacées', origine: 'Hauts plateaux du Mexique',
      accroche: 'Une rosette givrée de bleu, pour le rebord le plus ensoleillé.',
      texte: 'Une succulente qui veut du soleil et presque pas d’eau. Plus elle reçoit de lumière, plus sa rosette reste serrée et ses pointes rosissent.',
      lum: [3, 4], ideal: 4, eau: 1, diff: 1, sure: true, adulte: 15, places: ['etagere'],
      eauTxt: 'Toutes les 3 semaines en été, une fois par mois en hiver. Arrosez la terre, jamais le cœur.',
      lumTxt: 'Plein soleil, sur un rebord au sud. À l’ombre, elle s’étire et perd sa forme.',
      toxTxt: 'Sans danger pour les chats, les chiens et les enfants.',
      pots: [{ d: 8, h: 6, prix: 8 }, { d: 11, h: 9, prix: 13 }, { d: 14, h: 12, prix: 21 }],
      signes: [
        ['La rosette s’allonge vers le haut', 'Elle manque de soleil. Offrez-lui le rebord le plus clair.'],
        ['Les feuilles du bas se rident', 'Elle a soif. Un bon arrosage, puis laissez sécher.'],
        ['Des feuilles translucides', 'Trop d’eau. Laissez la terre sécher complètement.']
      ]
    }
  ];
  var RYTHMES = {
    monstera: [9, 16], pilea: [9, 14], sanseviere: [24, 45], calathea: [4, 7], pothos: [10, 15], caoutchouc: [10, 15],
    zamioculcas: [24, 35], chlorophytum: [9, 14], fougere: [4, 6], kentia: [10, 15], philodendron: [9, 18], echeveria: [21, 30]
  };
  PLANTES.forEach(function (p, i) { p.n = i + 1; p.rythme = RYTHMES[p.id]; });

  /* ---------- Petits outils ---------- */
  function plante(id) { for (var i = 0; i < PLANTES.length; i++) if (PLANTES[i].id === id) return PLANTES[i]; return null; }
  function de(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return null; }
  function euros(v) {
    var s = (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
    return s.replace(/,00$/, '') + '&nbsp;€';
  }
  function hauteur(cm) { return cm >= 100 ? (cm / 100).toFixed(2).replace('.', ',').replace(/,00$/, '') + '&nbsp;m' : cm + '&nbsp;cm'; }
  function planche(p) { var r = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII']; return 'Pl. ' + r[p.n - 1]; }
  function prixMin(p) { return p.pots[0].prix; }
  function liste(mots) { return mots.length < 2 ? mots.join('') : mots.slice(0, -1).join(', ') + ' et ' + mots[mots.length - 1]; }

  /* ---------- Le conseil ----------
     r : réponses { l, e, f: [], p, n } (certaines peuvent manquer tant que le diagnostic est en cours).
     Rend { exclue, ecarts: [textes], raisons: [textes], note } pour une plante.
     Règle : on ne transige jamais sur la sécurité. Ailleurs, un écart d'un cran est un compromis annoncé. */
  function juger(p, r) {
    var o = { exclue: false, ecarts: [], raisons: [], note: 0, motif: '' };
    var L = r.l ? de(LUMIERES, r.l) : null, E = r.e ? de(EAUX, r.e) : null, P = r.p ? de(PLACES, r.p) : null, N = r.n ? de(NIVEAUX, r.n) : null;
    var f = r.f || [];

    if (f.length && !p.sure) { o.exclue = true; o.motif = 'Toxique si elle est mâchée'; return o; }
    if (f.length) {
      o.raisons.push('Sans danger pour ' + liste(f.map(function (x) { return de(FOYER, x).sans; })));
      o.note += 1;
    }

    if (L) {
      if (L.n < p.lum[0]) {
        if (p.lum[0] - L.n > 1) { o.exclue = true; o.motif = 'Il lui faut plus de lumière'; return o; }
        o.ecarts.push('Elle demande un peu plus de lumière&nbsp;: installez-la au plus près de la fenêtre.');
      } else if (L.n > p.lum[1]) {
        if (L.n - p.lum[1] > 1) { o.exclue = true; o.motif = 'Elle craint autant de soleil'; return o; }
        o.ecarts.push(L.n === 4 ? 'Elle craint le soleil direct&nbsp;: placez-la en retrait, ou derrière un voilage.' : 'Elle préfère l’ombre&nbsp;: éloignez-la de deux mètres de la fenêtre.');
      } else {
        o.raisons.push(['Supporte une pièce au nord', 'À l’aise à mi-ombre', 'Aime la lumière sans soleil direct', 'Encaisse le plein soleil'][L.n - 1]);
        o.note += L.n === p.ideal ? 3 : 1;
      }
    }

    if (E) {
      if (p.eau > E.n) {
        if (p.eau - E.n > 1) { o.exclue = true; o.motif = 'Elle a besoin de plus d’eau'; return o; }
        o.ecarts.push('Elle demande un arrosage un peu plus suivi&nbsp;: ' + de(EAUX, ['rare', 'moyen', 'souvent'][p.eau - 1]).rythme.toLowerCase() + '.');
      } else if (p.eau === E.n) {
        o.raisons.push(['Tient un mois sans arrosage', 'Un arrosage tous les dix jours lui suffit', 'Aime être arrosée chaque semaine'][E.n - 1]);
        o.note += 2;
      } else {
        o.raisons.push(p.eau === 1 ? 'Se contente d’un arrosage par mois' : 'Pardonne un arrosage oublié');
        o.note += E.n - p.eau > 1 ? 0 : 1;
      }
    }

    if (P) {
      if (p.places.indexOf(P.id) >= 0) {
        o.raisons.push(P.id === 'etagere' ? 'Tient sur une étagère' : P.id === 'meuble' ? 'À la bonne taille pour un meuble' : 'Occupe un coin au sol, jusqu’à ' + hauteur(p.adulte));
        o.note += 2;
      } else {
        var rangs = p.places.map(function (x) { return de(PLACES, x).n; });
        var ecart = Math.min.apply(null, rangs.map(function (x) { return Math.abs(x - P.n); }));
        if (ecart > 1) { o.exclue = true; o.motif = P.n === 1 ? 'Trop grande pour une étagère' : 'Trop petite pour un coin au sol'; return o; }
        if (P.id === 'etagere') o.ecarts.push('Elle sera à l’étroit sur une étagère&nbsp;: prévoyez le dessus d’un meuble.');
        else if (P.id === 'sol') o.ecarts.push('Elle est un peu basse pour le sol&nbsp;: posez-la sur un tabouret ou une sellette.');
        else if (Math.max.apply(null, rangs) < P.n) o.ecarts.push('Elle reste petite&nbsp;: sur un meuble, elle aimera la compagnie d’une autre plante.');
        else o.ecarts.push('Elle grandit&nbsp;: sur un meuble quelques années, puis au sol.');
      }
    }

    if (N) {
      if (p.diff > N.n) {
        if (p.diff - N.n > 1) { o.exclue = true; o.motif = 'Trop exigeante pour débuter'; return o; }
        o.ecarts.push(p.diff === 3 ? 'Elle pardonne peu les oublis&nbsp;: suivez sa fiche d’entretien à la lettre.' : 'Elle demande un peu d’attention au début&nbsp;: sa fiche d’entretien vous guide.');
      } else {
        if (p.diff === 1 && N.n === 1) o.raisons.push('Increvable, idéale pour débuter');
        else if (p.diff === 3) o.raisons.push('À la mesure d’une main verte');
        else if (p.diff === 1) o.raisons.push('Increvable, elle vous laissera tranquille');
        else o.raisons.push('Facile à vivre');
        o.note += p.diff === N.n ? 2 : 1;
      }
    }
    return o;
  }

  /* Les trois plantes à proposer : d'abord celles qui cochent tout, puis les compromis les plus légers. */
  function conseiller(r) {
    var tout = PLANTES.map(function (p) { return { p: p, j: juger(p, r) }; });
    var gardees = tout.filter(function (x) { return !x.j.exclue; });
    gardees.sort(function (a, b) { return (a.j.ecarts.length - b.j.ecarts.length) || (b.j.note - a.j.note) || (a.p.n - b.p.n); });
    return {
      trois: gardees.slice(0, 3),
      parfaites: gardees.filter(function (x) { return !x.j.ecarts.length; }).length,
      tout: tout
    };
  }
  /* Convient sans réserve aux réponses données jusqu'ici (sert au compteur du diagnostic). */
  function convient(p, r) { var j = juger(p, r); return !j.exclue && !j.ecarts.length; }

  return {
    LUMIERES: LUMIERES, EAUX: EAUX, FOYER: FOYER, PLACES: PLACES, NIVEAUX: NIVEAUX, PLANTES: PLANTES, PORT: PORT,
    plante: plante, de: de, euros: euros, hauteur: hauteur, planche: planche, prixMin: prixMin, liste: liste,
    juger: juger, conseiller: conseiller, convient: convient
  };
})();
