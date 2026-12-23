/* La Resserre : les données.
   Quatorze lots, chacun en un seul exemplaire. Tout le site lit ici :
   l'inventaire, les filtres, la fiche, le calcul du transport et la réservation. */
window.LR = (function () {
  'use strict';

  /* ---------- Durée de la réservation ---------- */
  var RESERVE = { minutes: 20, prolonge: 10 };

  /* ---------- Repères de classement ---------- */
  var PIECES = [
    { id: 'salon',   nom: 'Salon',          court: 'Salon',         art: 'le salon' },
    { id: 'table',   nom: 'Salle à manger', court: 'Salle à manger', art: 'la salle à manger' },
    { id: 'chambre', nom: 'Chambre',        court: 'Chambre',       art: 'la chambre' },
    { id: 'entree',  nom: 'Entrée',         court: 'Entrée',        art: 'l’entrée' },
    { id: 'cuisine', nom: 'Cuisine',        court: 'Cuisine',       art: 'la cuisine' },
    { id: 'bureau',  nom: 'Bureau',         court: 'Bureau',        art: 'le bureau' }
  ];
  var EPOQUES = [
    { id: '1900', nom: 'Avant 1920', court: 'Avant 1920' },
    { id: '1930', nom: 'Années 1930', court: '1930' },
    { id: '1950', nom: 'Années 1950', court: '1950' },
    { id: '1960', nom: 'Années 1960', court: '1960' },
    { id: '1970', nom: 'Années 1970', court: '1970' },
    { id: 'atelier', nom: 'Mobilier d’atelier', court: 'Atelier' }
  ];
  var BUDGETS = [
    { id: 'b1', nom: 'Moins de 100 €', min: 0,   max: 99.99 },
    { id: 'b2', nom: '100 à 300 €',    min: 100, max: 300 },
    { id: 'b3', nom: '300 à 600 €',    min: 300.01, max: 600 },
    { id: 'b4', nom: 'Plus de 600 €',  min: 600.01, max: 100000 }
  ];
  var ETATS = [
    { id: 'impeccable', nom: 'Comme neuve', court: 'Comme neuve', detail: 'Aucun défaut à signaler, juste la patine du temps.' },
    { id: 'bon',        nom: 'Bon état, défauts assumés', court: 'Défauts assumés', detail: 'Elle a servi, cela se voit, et nous le montrons.' },
    { id: 'projet',     nom: 'À restaurer', court: 'À restaurer', detail: 'Solide, mais il reste du travail. Le prix en tient compte.' }
  ];

  /* ---------- Transport ---------- */
  var PORTS = {
    colis:  { nom: 'Point relais',        local: 7.9,  france: 7.9,  detail: 'Emballé à l’atelier, remis en point relais sous 48 heures.' },
    meuble: { nom: 'Transporteur meuble', local: 49,   france: 89,   detail: 'Livraison au pied de l’immeuble, sur rendez-vous, du mardi au samedi.' },
    lourd:  { nom: 'Transport à deux porteurs', local: 69, france: 129, detail: 'Deux porteurs, livraison dans la pièce de votre choix, étage compris.' }
  };

  /* ---------- Les lots ----------
     Un seul exemplaire par lot. statut : libre, autre (retenue par un autre visiteur), vendue.
     dim en centimètres, poids en kilos : le transport se calcule à partir de là. */
  var LOTS = [
    {
      id: 'fauteuil-cognac', lot: '114', nom: 'Fauteuil à accoudoirs, velours cognac', type: 'fauteuil',
      piece: 'salon', epoque: '1960', prix: 340, etat: 'bon', statut: 'libre', neuf: true,
      dim: { l: 72, p: 80, h: 76 }, assise: 42, poids: 19,
      accroche: 'Un fauteuil bas à accoudoirs de bois, regarni dans un velours de coton cognac.',
      provenance: 'Vide-maison à Langon, Gironde',
      histoire: 'Il dormait sous une housse dans une chambre fermée depuis quinze ans. La structure en hêtre était saine, les ressorts tenaient encore : seule la garniture avait vécu.',
      histoire2: 'Nous avons fait refaire les sangles et la couverture chez un tapissier de la rive droite, en gardant le crin d’origine. Le velours est neuf, la forme n’a pas bougé.',
      repare: ['Sangles et ressorts repris, crin d’origine conservé', 'Velours de coton neuf, teinte cognac', 'Pieds décapés puis cirés à la cire d’abeille'],
      defauts: [
        { d: 'usure', ou: 'Accoudoir droit, sur le dessus', txt: 'Le vernis est usé sur dix centimètres, là où se posait la main. Nous l’avons ciré, pas reverni : la patine reste.' },
        { d: 'rayure', ou: 'Pied arrière gauche', txt: 'Deux entailles nettes dans le bois, laissées par un aspirateur. Cirées, pas rebouchées : nous préférons qu’elles se voient.' }
      ],
      note: 'Assise basse, 42 cm, dossier légèrement incliné.'
    },
    {
      id: 'buffet-compas', lot: '108', nom: 'Buffet deux portes, pieds compas', type: 'buffet',
      piece: 'table', epoque: '1950', prix: 620, etat: 'bon', statut: 'libre', neuf: true,
      dim: { l: 140, p: 46, h: 82 }, poids: 48,
      accroche: 'Placage de frêne, poignées en laiton, quatre pieds compas d’origine.',
      provenance: 'Succession, quartier Saint-Augustin, Bordeaux',
      histoire: 'Acheté neuf par le propriétaire au début des années cinquante, il n’a jamais quitté la même salle à manger. Les enfants l’ont ouvert pendant soixante ans, et les charnières le montrent.',
      histoire2: 'Nous avons recollé un pied qui jouait, refait les taquets d’étagère, et poncé le plateau à la main avant de le huiler. Les poignées ont été nettoyées, pas repolies.',
      repare: ['Pied avant droit recollé et chevillé', 'Taquets d’étagère refaits en hêtre', 'Plateau poncé à la main puis huilé'],
      defauts: [
        { d: 'aureole', ou: 'Plateau, à gauche, côté fenêtre', txt: 'Une auréole claire de douze centimètres, laissée par un vase. Le ponçage l’a atténuée sans l’effacer : le placage est trop fin pour insister. Elle est photographiée telle quelle.' },
        { d: 'eclat', ou: 'Chant du plateau, angle avant droit', txt: 'Un éclat de placage de la taille d’un ongle. Nous l’avons stoppé à la cire dure, teintée au plus près.' }
      ],
      note: 'Une étagère réglable à l’intérieur, deux hauteurs possibles.'
    },
    {
      id: 'lampe-architecte', lot: '121', nom: 'Lampe d’architecte, bras articulé', type: 'lampe',
      piece: 'bureau', epoque: '1960', prix: 145, etat: 'bon', statut: 'libre', neuf: true,
      dim: { l: 40, p: 40, h: 88 }, poids: 4,
      accroche: 'Deux bras, trois ressorts, une tôle laquée noire qui a connu une table à dessin.',
      provenance: 'Cabinet de géomètre, Bègles',
      histoire: 'Elle vient d’un cabinet qui a fermé l’an dernier. Trois lampes identiques étaient vissées sur les tables : nous en avons gardé une, les deux autres sont parties en pièces détachées.',
      histoire2: 'Le câble en tissu a été remplacé par un électricien, la douille et la prise sont neuves. Les ressorts ont été remontés et tiennent la position sans céder.',
      repare: ['Câble textile, douille et prise refaits aux normes actuelles', 'Ressorts remontés, articulation retendue', 'Étau d’origine, filetage nettoyé'],
      defauts: [
        { d: 'eclat', ou: 'Réflecteur, bord intérieur', txt: 'La laque est partie sur deux centimètres, le métal est à nu. Nous avons seulement passé un vernis mat pour éviter qu’il s’oxyde.' }
      ],
      note: 'Se fixe sur un plateau de 2 à 6 cm d’épaisseur. Ampoule non fournie.'
    },
    {
      id: 'miroir-pareclose', lot: '096', nom: 'Miroir à pare-close, bois doré', type: 'miroir',
      piece: 'entree', epoque: '1900', prix: 280, etat: 'bon', statut: 'libre', neuf: false,
      dim: { l: 64, p: 5, h: 92 }, poids: 9,
      accroche: 'Un cadre mouluré et doré à la feuille, avec son tain d’origine, piqué.',
      provenance: 'Brocante de Lormont',
      histoire: 'Il était accroché au-dessus d’une cheminée, dans une maison de ville. La dorure a été reprise par endroits au XXe siècle, on voit la différence de ton quand la lumière rase.',
      histoire2: 'Nous avons refait le système d’accroche au dos, consolidé un angle du cadre et dépoussiéré la dorure sans la retoucher. Le miroir n’a pas été remplacé.',
      repare: ['Angle inférieur gauche consolidé à la colle de peau', 'Accroche refaite, deux points de fixation', 'Dos protégé par un carton neutre'],
      defauts: [
        { d: 'piqure', ou: 'Tain, bord inférieur et angle haut droit', txt: 'Le tain est piqué sur une bande de trois centimètres en bas, et par petites taches en haut à droite. C’est ce qui fait qu’il a cent vingt ans. Si vous voulez un miroir net, celui-ci n’est pas pour vous.' },
        { d: 'manque', ou: 'Moulure, côté droit', txt: 'Un petit manque de stuc, long de deux centimètres, sur la moulure extérieure. Nous ne l’avons pas refait : un remplissage se verrait davantage.' }
      ],
      note: 'Aussi beau posé au sol contre un mur qu’accroché.'
    },
    {
      id: 'service-faience', lot: '118', nom: 'Service de table en faïence, filet vert, 22 pièces', type: 'vaisselle',
      piece: 'cuisine', epoque: '1950', prix: 95, etat: 'bon', statut: 'libre', neuf: true,
      dim: { l: 42, p: 32, h: 34 }, poids: 11,
      accroche: 'Douze assiettes plates, huit creuses, un plat long, une soupière à couvercle.',
      provenance: 'Succession, Cenon',
      histoire: 'Un service de semaine, pas un service du dimanche : il a servi tous les jours, et c’est pour cela qu’il n’est plus complet.',
      histoire2: 'Tout a été lavé à la main, pièce par pièce. Nous avons écarté trois assiettes fêlées, elles ne sont pas dans le lot.',
      repare: ['Lavé et vérifié pièce par pièce', 'Trois assiettes fêlées retirées du lot', 'Emballage papier et calage mousse pour l’envoi'],
      defauts: [
        { d: 'rayure', ou: 'Assiettes plates, au centre', txt: 'Les traces grises du couteau, sur la plupart des assiettes plates. Normal sur une faïence de cette époque, et sans effet sur l’usage.' },
        { d: 'eclat', ou: 'Soupière, bord du couvercle', txt: 'Un éclat de trois millimètres sur le bord du couvercle, visible seulement de près. Le filet vert est usé au même endroit.' }
      ],
      note: 'Va au lave-vaisselle à basse température. Pas au micro-ondes, à cause du filet.'
    },
    {
      id: 'chaises-bistrot', lot: '112', nom: 'Paire de chaises de bistrot, bois courbé', type: 'chaise',
      piece: 'cuisine', epoque: '1930', prix: 190, etat: 'bon', statut: 'autre', neuf: false,
      dim: { l: 42, p: 48, h: 88 }, assise: 46, poids: 8,
      accroche: 'Deux chaises assorties, hêtre courbé à la vapeur, assise en contreplaqué estampé.',
      provenance: 'Fin de bail d’un café, cours de la Marne, Bordeaux',
      histoire: 'Elles viennent d’un café qui a fermé en début d’année. Nous en avons récupéré onze, toutes différentes en usure : voici la seule paire vraiment assortie.',
      histoire2: 'Les deux ont été démontées, recollées à la colle animale et remontées. Le vernis d’origine a été conservé, il est juste nourri à l’huile.',
      repare: ['Démontées, recollées, remontées une à une', 'Vis de siège remplacées', 'Patins feutre posés sous les pieds'],
      defauts: [
        { d: 'usure', ou: 'Assises, au centre', txt: 'Le vernis est parti au milieu des deux assises, le bois est clair à cet endroit. C’est la marque d’un siècle de clients.' },
        { d: 'fente', ou: 'Dossier de la chaise de gauche', txt: 'Une fente ancienne de six centimètres, stabilisée et recollée. Elle ne travaille plus, nous nous asseyons dessus tous les jours à l’atelier.' }
      ],
      note: 'Vendues par deux, pas à l’unité.'
    },
    {
      id: 'table-ferme', lot: '101', nom: 'Table de ferme, chêne, plateau de 180\u00a0cm', type: 'table',
      piece: 'table', epoque: '1900', prix: 780, etat: 'bon', statut: 'vendue', neuf: false,
      dim: { l: 180, p: 85, h: 75 }, poids: 72,
      accroche: 'Un plateau de quatre planches de chêne, des pieds tournés, une entretoise usée par les chaussures.',
      provenance: 'Ferme, entre Sauveterre et La Réole',
      histoire: 'Six générations ont mangé dessus, et le plateau le raconte : des traces de couteau, deux brûlures de casserole, une entretoise creusée au milieu par les pieds.',
      histoire2: 'Nous l’avons seulement nettoyée et huilée. Poncer aurait effacé son histoire, et ce n’est pas ce qu’on nous demande pour une table comme celle-ci.',
      repare: ['Nettoyée à la brosse douce, huilée à l’huile de lin', 'Deux chevilles de plateau refaites en chêne', 'Pieds mis de niveau, aucune cale nécessaire'],
      defauts: [
        { d: 'aureole', ou: 'Plateau, au tiers droit', txt: 'Deux auréoles sombres laissées par une casserole posée brûlante, de la taille d’une soucoupe. Conservées telles quelles.' },
        { d: 'usure', ou: 'Entretoise basse', txt: 'Creusée d’un bon centimètre au milieu, par les semelles. C’est le plus beau défaut de la table.' }
      ],
      note: 'Huit convives, dix en serrant.'
    },
    {
      id: 'commode-noyer', lot: '124', nom: 'Commode quatre tiroirs, placage de noyer', type: 'commode',
      piece: 'chambre', epoque: '1930', prix: 450, etat: 'bon', statut: 'libre', neuf: true,
      dim: { l: 96, p: 48, h: 96 }, poids: 54,
      accroche: 'Quatre tiroirs à glissières bois, un placage de noyer en frise, une clé qui fonctionne.',
      provenance: 'Appartement des Chartrons, Bordeaux',
      histoire: 'Une commode de chambre, très classique, montée par un ébéniste de la région : les assemblages sont à queues d’aronde, visibles quand on sort le tiroir.',
      histoire2: 'Les glissières ont été reprises au rabot et paraffinées : les quatre tiroirs coulissent à nouveau d’une main. Le dessus a été ciré, pas vernis.',
      repare: ['Glissières rabotées et paraffinées', 'Fond du deuxième tiroir refait en contreplaqué peuplier', 'Serrure dégrippée, clé d’origine fournie'],
      defauts: [
        { d: 'manque', ou: 'Placage, angle supérieur gauche', txt: 'Un éclat de placage de quatre centimètres, parti avant nous. Nous avons collé ce qui restait et laissé le manque visible.' },
        { d: 'rayure', ou: 'Dessus', txt: 'Un réseau de rayures fines sur tout le dessus, du genre qu’on ne voit qu’en lumière rasante. La cire les a calmées.' }
      ],
      note: 'Tiroir du haut compartimenté, avec son séparateur d’origine.'
    },
    {
      id: 'gueridon-marbre', lot: '119', nom: 'Guéridon, plateau de marbre gris', type: 'gueridon',
      piece: 'salon', epoque: '1900', prix: 210, etat: 'bon', statut: 'libre', neuf: false,
      dim: { l: 52, p: 52, h: 72 }, poids: 16,
      accroche: 'Un plateau rond en marbre gris veiné, sur un piètement tripode en fonte.',
      provenance: 'Dépôt-vente fermé, Talence',
      histoire: 'Le marbre et la fonte ne sont pas d’origine ensemble : le plateau vient d’un guéridon, le pied d’une table de café. Le mariage a été fait avant nous, et il tient très bien.',
      histoire2: 'Nous avons dérouillé la fonte, passé une cire noire, et refait le joint entre le plateau et la platine. Le marbre a été nettoyé à la pierre douce.',
      repare: ['Fonte dérouillée et cirée au noir', 'Joint plateau et platine refait', 'Patins neufs sous les trois pieds'],
      defauts: [
        { d: 'eclat', ou: 'Marbre, sur le chant', txt: 'Deux petits éclats sur le bord, de la taille d’une tête d’allumette. Le marbre est tendre, cela arrive.' },
        { d: 'oxydation', ou: 'Pied, à la base', txt: 'Des piqûres de rouille anciennes sous la cire, surtout sur un des trois pieds. Stabilisées, elles ne tachent pas le sol.' }
      ],
      note: 'Le plateau se dépose du pied : deux colis, pas un.'
    },
    {
      id: 'suspension-tole', lot: '103', nom: 'Suspension d’atelier, tôle émaillée blanche', type: 'suspension',
      piece: 'cuisine', epoque: 'atelier', prix: 120, etat: 'bon', statut: 'libre', neuf: false,
      dim: { l: 36, p: 36, h: 24 }, poids: 3,
      accroche: 'Un grand abat-jour conique en tôle émaillée, blanc dehors, blanc dedans.',
      provenance: 'Menuiserie désaffectée, Floirac',
      histoire: 'Elles étaient six, alignées au-dessus d’un établi. L’émail est épais, et il renvoie une lumière franche, sans la jaunir.',
      histoire2: 'Le câble, la douille et le serre-câble sont neufs. La rosace de plafond est fournie, en porcelaine blanche.',
      repare: ['Câble textile et douille neufs, aux normes actuelles', 'Rosace de plafond en porcelaine fournie', 'Émail lavé, aucun repeint'],
      defauts: [
        { d: 'eclat', ou: 'Bord de l’abat-jour, trois endroits', txt: 'L’émail est éclaté sur trois points du bord, le métal est visible et a légèrement noirci. C’est la signature de ces pièces, et cela se voit peu une fois la lampe en place.' }
      ],
      note: 'Diamètre 36 cm. Prévoir une ampoule à filament, le cône est ouvert.'
    },
    {
      id: 'horloge-ecole', lot: '127', nom: 'Horloge d’école, cadran émaillé', type: 'horloge',
      piece: 'bureau', epoque: '1950', prix: 160, etat: 'impeccable', statut: 'libre', neuf: true,
      dim: { l: 38, p: 9, h: 38 }, poids: 3,
      accroche: 'Un cadran de 38 cm, chiffres noirs sur émail, cerclage métal peint.',
      provenance: 'Groupe scolaire, Gradignan',
      histoire: 'Elle fonctionnait sur le réseau électrique de l’école, avec une horloge mère au secrétariat. Ce mécanisme-là ne sert plus à rien chez un particulier.',
      histoire2: 'Nous avons donc posé un mouvement à quartz à l’arrière, en gardant les aiguilles d’origine. Elle marche sur une pile, et elle est silencieuse.',
      repare: ['Mouvement à quartz silencieux posé au dos', 'Aiguilles d’origine conservées et redressées', 'Verre bombé nettoyé, joint refait'],
      defauts: [],
      note: 'Fonctionne avec une pile bâton, fournie. Aucun défaut à signaler sur celle-ci.'
    },
    {
      id: 'etagere-atelier', lot: '089', nom: 'Étagère d’atelier, acier et sapin', type: 'etagere',
      piece: 'bureau', epoque: 'atelier', prix: 390, etat: 'projet', statut: 'vendue', neuf: false,
      dim: { l: 92, p: 40, h: 186 }, poids: 38,
      accroche: 'Cinq tablettes de sapin sur une ossature d’acier boulonnée, montée dans les années cinquante.',
      provenance: 'Imprimerie, rue Lecocq, Bordeaux',
      histoire: 'Elle portait des rames de papier, ce qui explique les tablettes creusées au milieu. L’acier, lui, n’a pas bougé d’un millimètre.',
      histoire2: 'Vendue en l’état : l’ossature est saine et dérouillée, mais deux tablettes demandent à être retournées ou remplacées. Nous fournissons les cotes de coupe.',
      repare: ['Ossature brossée, dérouillée, huilée', 'Boulonnerie complète, un jeu de rechange fourni'],
      defauts: [
        { d: 'usure', ou: 'Tablettes 2 et 4', txt: 'Creusées au centre sur près d’un centimètre. Retournables une fois, sinon à refaire : trois planches de sapin de 27 mm suffisent.' },
        { d: 'oxydation', ou: 'Montants, en pied', txt: 'Rouille ancienne sur les quinze premiers centimètres. Brossée et huilée, stable, mais visible.' }
      ],
      note: 'Se démonte entièrement à la clé de 13.'
    },
    {
      id: 'vase-gres', lot: '126', nom: 'Vase en grès, émail au sel', type: 'vase',
      piece: 'salon', epoque: '1970', prix: 68, etat: 'impeccable', statut: 'libre', neuf: true,
      dim: { l: 18, p: 18, h: 28 }, poids: 2,
      accroche: 'Un grès brun tacheté, tourné à la main, signé d’un cachet sous le pied.',
      provenance: 'Atelier de potier fermé, Landes',
      histoire: 'Le cachet sous le pied n’est pas répertorié : un atelier de passage, comme il y en a eu beaucoup dans les Landes à cette époque.',
      histoire2: 'Le grès est cuit à haute température et l’émail au sel le rend étanche. Il tient l’eau sans suinter, nous l’avons vérifié quarante-huit heures.',
      repare: ['Étanchéité vérifiée pendant deux jours', 'Lavé, pied poncé pour ne pas rayer un meuble'],
      defauts: [],
      note: 'Haut de 28 cm, col de 9 cm. Aucun défaut à signaler.'
    },
    {
      id: 'tabouret-vis', lot: '131', nom: 'Tabouret d’atelier à vis, assise bois', type: 'tabouret',
      piece: 'bureau', epoque: 'atelier', prix: 130, etat: 'bon', statut: 'libre', neuf: true,
      dim: { l: 38, p: 38, h: 62 }, assise: 62, poids: 7,
      accroche: 'Une assise de hêtre qui monte et descend sur une vis d’acier, trois pieds rivetés.',
      provenance: 'Atelier de couture, Pessac',
      histoire: 'Une couturière l’a réglé pendant trente ans à la même hauteur, puis une autre l’a baissé. On voit les deux repères sur la vis, polis par le mouvement.',
      histoire2: 'La vis a été nettoyée et graissée, elle tourne sans forcer. L’assise a été poncée légèrement puis huilée, sans chercher à effacer la patine.',
      repare: ['Vis nettoyée, dégrippée et graissée', 'Rivets de pied vérifiés un à un', 'Assise huilée, patine conservée'],
      defauts: [
        { d: 'rayure', ou: 'Assise, sur le pourtour', txt: 'Des marques d’épingles et de ciseaux, fines et nombreuses. Nous les avons gardées : c’est la mémoire de l’atelier.' }
      ],
      note: 'Se règle de 52 à 70 cm d’assise.'
    }
  ];

  /* ---------- Petits outils ---------- */
  function lot(id) { for (var i = 0; i < LOTS.length; i++) if (LOTS[i].id === id) return LOTS[i]; return null; }
  function de(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return liste[i]; return null; }
  function euros(v) {
    var s = (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
    return s.replace(/,00$/, '') + '&nbsp;€';
  }
  function cm(v) { return v + '&nbsp;cm'; }
  function numero(l) { return 'Lot ' + l.lot; }
  /* Encombrement : le volume décide du mode de transport, le poids peut le faire monter d'un cran. */
  function volume(l) { return Math.round(l.dim.l * l.dim.p * l.dim.h / 1000) / 1000; }
  function port(l) {
    var v = volume(l);
    if (v > 0.6 || l.poids > 55) return 'lourd';
    if (v > 0.08 || l.poids > 20) return 'meuble';
    return 'colis';
  }
  function budget(l) { for (var i = 0; i < BUDGETS.length; i++) if (l.prix >= BUDGETS[i].min && l.prix <= BUDGETS[i].max) return BUDGETS[i].id; return 'b4'; }
  function liste(mots) { return mots.length < 2 ? mots.join('') : mots.slice(0, -1).join(', ') + ' et ' + mots[mots.length - 1]; }

  /* ---------- Les jours fériés (Pâques par le calcul de Meeus) ---------- */
  function paques(an) {
    var a = an % 19, b = Math.floor(an / 100), c = an % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
      g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
      l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451), mois = Math.floor((h + l - 7 * m + 114) / 31);
    return new Date(an, mois - 1, ((h + l - 7 * m + 114) % 31) + 1);
  }
  var FIXES = ['0-1', '4-1', '4-8', '6-14', '7-15', '10-1', '10-11', '11-25'];
  function ferie(x) {
    if (FIXES.indexOf(x.getMonth() + '-' + x.getDate()) >= 0) return true;
    var p = paques(x.getFullYear()), j = Math.round((new Date(x.getFullYear(), x.getMonth(), x.getDate()) - p) / 864e5);
    return j === 1 || j === 39 || j === 50;
  }

  /* ---------- Les jeudis ----------
     Le jeudi de déballage le plus récent (aujourd'hui si l'on est jeudi) ou le prochain.
     Pas de déballage les soirs de réveillon (24 et 31 décembre) ni un jeudi férié (l'Ascension
     tombe toujours un jeudi) : on passe au jeudi d'après, ou d'avant. */
  /* ?jour=AAAA-MM-JJ force la date du jour, pour revoir les jeudis d'une semaine fériée. */
  function aujourdhui() {
    var m = /[?&]jour=(\d{4})-(\d{2})-(\d{2})/.exec(location.search), d = m ? new Date(+m[1], +m[2] - 1, +m[3]) : new Date();
    d.setHours(12, 0, 0, 0);
    return d;
  }
  function jeudi(suivant) {
    var d = aujourdhui(), j = d.getDay(), ecart;
    if (suivant) { ecart = (4 - j + 7) % 7; if (ecart === 0) ecart = 7; }
    else ecart = -((j - 4 + 7) % 7);
    d.setDate(d.getDate() + ecart);
    while ((d.getMonth() === 11 && (d.getDate() === 24 || d.getDate() === 31)) || ferie(d)) d.setDate(d.getDate() + (suivant ? 7 : -7));
    return d;
  }
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  function num(d) { return d.getDate() === 1 ? '1er' : String(d.getDate()); }
  function dateCourte(d) { return num(d) + ' ' + MOIS[d.getMonth()]; }
  function dateLongue(d) { return JOURS[d.getDay()] + ' ' + dateCourte(d); }
  function arrivees() { var n = 0; LOTS.forEach(function (l) { if (l.neuf) n++; }); return n; }

  return {
    RESERVE: RESERVE, PIECES: PIECES, EPOQUES: EPOQUES, BUDGETS: BUDGETS, ETATS: ETATS, PORTS: PORTS, LOTS: LOTS,
    lot: lot, de: de, euros: euros, cm: cm, numero: numero, volume: volume, port: port, budget: budget, liste: liste,
    jeudi: jeudi, ferie: ferie, dateCourte: dateCourte, dateLongue: dateLongue, arrivees: arrivees
  };
})();
