/* CRAN/ · catalogue (chargé en <script> pour fonctionner aussi en file://).
   Prix en centimes. Le stock est une valeur FIXE par taille : il ne baisse que lorsque
   l'utilisateur ajoute au panier (aucun décompte automatique). */
window.CRAN = window.CRAN || {};
CRAN.settings = {
  freeShipping: 15000,      // livraison offerte dès 150 €
  expressTier: 25000,       // palier 2 : express 24 h offerte dès 250 €
  shipping: 690,            // 6,90 €
  cutoffHour: 14,           // commande avant 14 h → expédié le jour même (jours ouvrés)
  transitDays: 2,           // 48 h
  dropSize: 300,
  storageKey: 'tetu:cart:cran',
  nlKey: 'tetu:nl:cran'
};

/* Tailles d'images disponibles (largeurs générées) + ratio h/w */
CRAN.imgs = {
  'hero':     { w: [480, 800, 1280], r: 720 / 1280 },
  'lookbook': { w: [480, 720], r: 1280 / 720 },
  'detail':   { w: [480, 800, 1024], r: 1 },
  'p-hoodie': { w: [480, 800, 864], r: 1152 / 864 },
  'p-cargo':  { w: [480, 800, 864], r: 1152 / 864 },
  'p-tee':    { w: [480, 800, 864], r: 1152 / 864 },
  'p-bonnet': { w: [480, 800, 864], r: 1152 / 864 }
};

CRAN.products = [
  {
    handle: 'hoodie-lourd-480', badge: 'PIÈCE PHARE', n: '01', name: 'HOODIE LOURD 480', price: 12900, cat: 'HAUT',
    material: 'MOLLETON 480 G/M²', ref: 'CRAN-04-HOODIE',
    img: 'p-hoodie',
    alt: 'Hoodie noir épais posé à plat sur du béton, capuche dressée',
    colors: ['NOIR', 'BÉTON'], photoColor: 'NOIR',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    stock: { XS: 18, S: 41, M: 63, L: 47, XL: 29, XXL: 14 },
    short: 'Molleton 480 g/m² gratté, capuche double épaisseur, coupe carrée tombante. Ça tient debout tout seul, ou presque.',
    model: 'Modèle 1,82 m, porte L',
    fit: 'ample', kind: 'hood',
    gallery: [
      { img: 'p-hoodie', alt: 'Packshot du hoodie noir à plat sur béton' },
      { img: 'detail', alt: 'Gros plan du molleton gratté et du cordon à embout métal' },
      { img: 'p-hoodie', pos: '50% 22%', zoom: 2.1, alt: 'Détail de la capuche double épaisseur' },
      { img: 'hero', pos: '33% 60%', zoom: 1, ratio: '3/4', alt: 'Hoodie porté de nuit sous un pont, flash direct' },
      { svg: 'hood', alt: 'Fiche de mesures du hoodie, taille M, en centimètres' }
    ],
    acc: {
      details: '<ul><li>Capuche double épaisseur, cordon à embout métal</li><li>Poche kangourou doublée</li><li>Bords-côtes 2×2 de 9 cm aux poignets et à la taille</li><li>Étiquette tissée «&#8239;CRAN/04 · N° ___/300&#8239;» à l’intérieur</li></ul>',
      matiere: '<p>100\u00a0% coton biologique, molleton 480 g/m² gratté à l’intérieur. Filé, tricoté, teint et confectionné à Barcelos (Portugal), dans un rayon de 40 km. Prélavé&#8239;: rétrécissement inférieur à 3\u00a0%.</p><p>Lavage à 30 °C sur l’envers, pas de sèche-linge.</p>',
      taille: '<p>Coupe carrée, épaules tombantes, longueur courte. Taille normalement pour un tombé ample&#8239;; prends une taille en dessous pour un tombé classique.</p>'
    },
    cross: ['cargo-periph', 'bonnet-chantier']
  },
  {
    handle: 'cargo-periph', n: '02', name: 'CARGO PÉRIPH', price: 14500, cat: 'BAS',
    material: 'TWILL 12 OZ', ref: 'CRAN-04-CARGO',
    img: 'p-cargo',
    alt: 'Pantalon cargo noir à six poches posé à plat sur du béton',
    colors: ['NOIR'], photoColor: 'NOIR',
    sizes: ['28', '30', '32', '34', '36'],
    stock: { '28': 22, '30': 51, '32': 58, '34': 31, '36': 0 },
    short: 'Twill de coton 12 oz, six poches à soufflet, genoux articulés, chevilles à cordon. Droit, large, increvable.',
    model: 'Modèle 1,82 m, porte 32',
    fit: 'ample', kind: 'pants',
    gallery: [
      { img: 'p-cargo', alt: 'Packshot du cargo noir à plat sur béton' },
      { img: 'p-cargo', pos: '24% 42%', zoom: 2.2, alt: 'Détail des poches à soufflet superposées' },
      { img: 'p-cargo', pos: '82% 92%', zoom: 2.4, alt: 'Détail du cordon de serrage à la cheville' },
      { img: 'lookbook', pos: '50% 78%', zoom: 1, ratio: '3/4', alt: 'Cargo porté dans un parking souterrain, de dos' },
      { svg: 'pants', alt: 'Fiche de mesures du cargo, taille 32, en centimètres' }
    ],
    acc: {
      details: '<ul><li>6 poches dont 4 à soufflet avec rabat pressionné</li><li>Genoux articulés par pinces</li><li>Cordon de serrage aux chevilles, bloqueurs mats</li><li>Braguette zippée, bouton gravé CRAN/</li></ul>',
      matiere: '<p>100\u00a0% coton, twill 12 oz (environ 400 g/m²), tissé et confectionné à Guimarães (Portugal). Teint en pièce, prélavé.</p><p>Lavage à 30 °C, séchage à plat.</p>',
      taille: '<p>Taille haute, jambe droite et large. Taille normalement. Entrejambe 81 cm en 32&#8239;: le cordon permet de casser le bas sur la chaussure.</p>'
    },
    cross: ['hoodie-lourd-480', 'tee-cran-04']
  },
  {
    handle: 'tee-cran-04', badge: '', n: '03', name: 'TEE CRAN/04', price: 4900, cat: 'HAUT',
    material: 'JERSEY 260 G/M²', ref: 'CRAN-04-TEE',
    img: 'p-tee',
    alt: 'T-shirt couleur papier épais posé à plat sur béton sombre',
    colors: ['PAPIER', 'NOIR'], photoColor: 'PAPIER',
    sizes: ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
    stock: { XS: 0, S: 38, M: 71, L: 66, XL: 44, XXL: 21 },
    short: 'Jersey 260 g/m², col côtelé épais de 3 cm, épaules tombantes. Le tee qui ne vrille pas au troisième lavage.',
    model: 'Modèle 1,82 m, porte L',
    fit: 'ample', kind: 'top',
    gallery: [
      { img: 'p-tee', alt: 'Packshot du tee couleur papier à plat' },
      { img: 'p-tee', pos: '50% 22%', zoom: 2.3, alt: 'Détail du col côtelé épais' },
      { img: 'p-tee', pos: '88% 42%', zoom: 2.4, alt: 'Détail de l’ourlet de manche et de l’épaule tombante' },
      { img: 'lookbook', pos: '45% 50%', zoom: 1.9, ratio: '3/4', alt: 'Tee porté sous une veste, ourlet visible' },
      { svg: 'top', alt: 'Fiche de mesures du tee, taille M, en centimètres' }
    ],
    acc: {
      details: '<ul><li>Col côtelé 1×1 de 3 cm, surpiqué double</li><li>Coutures latérales (pas de tubulaire qui vrille)</li><li>Impression «&#8239;CRAN/04&#8239;» à l’eau au dos de la nuque</li></ul>',
      matiere: '<p>100\u00a0% coton peigné, jersey 260 g/m², tricoté et cousu à Barcelos (Portugal). Compacté pour limiter le rétrécissement.</p>',
      taille: '<p>Coupe carrée, épaules tombantes, longueur juste sous la ceinture. Taille normalement.</p>'
    },
    cross: ['cargo-periph', 'veste-nuit']
  },
  {
    handle: 'veste-nuit', n: '04', name: 'VESTE NUIT', price: 18900, cat: 'HAUT',
    material: 'TWILL CIRÉ 12 OZ', ref: 'CRAN-04-VESTE',
    img: 'lookbook',
    alt: 'Veste de travail noire cirée portée de dos dans un parking en béton',
    colors: ['NOIR'], photoColor: 'NOIR',
    sizes: ['S', 'M', 'L', 'XL'],
    stock: { S: 9, M: 24, L: 19, XL: 7 },
    short: 'Veste de travail en twill ciré, col velours côtelé, doublure matelassée. La cire marque, se patine, raconte tes nuits.',
    model: 'Modèle 1,82 m, porte M',
    fit: 'normal', kind: 'jacket',
    gallery: [
      { img: 'lookbook', pos: '50% 38%', zoom: 1, ratio: '3/4', alt: 'Veste Nuit portée de dos, lumière flash' },
      { img: 'lookbook', pos: '46% 31%', zoom: 3, alt: 'Détail du col en velours côtelé marron' },
      { img: 'lookbook', pos: '44% 41%', zoom: 3, alt: 'Détail du twill ciré froissé' },
      { img: 'lookbook', pos: '50% 50%', zoom: 1, ratio: '3/4', alt: 'Silhouette complète\u00a0: veste, tee et cargo' },
      { svg: 'jacket', alt: 'Fiche de mesures de la veste, taille M, en centimètres' }
    ],
    acc: {
      details: '<ul><li>Col velours côtelé 8 wales, amovible</li><li>Doublure matelassée 120 g, poche intérieure zippée</li><li>Fermeture à boutons-pression en laiton noirci</li><li>Poignets réglables</li></ul>',
      matiere: '<p>Twill de coton 12 oz enduit de cire à froid, confectionné à Porto (Portugal). Recirage conseillé une fois par an. Ne pas laver en machine&#8239;: brosse et éponge humide.</p>',
      taille: '<p>Coupe droite, longueur hanche. Taille normalement&#8239;; une taille au-dessus pour porter un hoodie 480 dessous.</p>'
    },
    cross: ['tee-cran-04', 'cargo-periph']
  },
  {
    handle: 'bonnet-chantier', badge: 'COLORIS SIGNAL', n: '05', name: 'BONNET CHANTIER', price: 4500, cat: 'ACCESSOIRES',
    material: 'MÉRINOS CÔTES 2×2', ref: 'CRAN-04-BONNET',
    img: 'p-bonnet',
    alt: 'Bonnet orange signal à revers posé sur du béton fissuré',
    colors: ['SIGNAL', 'NOIR'], photoColor: 'SIGNAL',
    sizes: ['TU'],
    stock: { TU: 131 },
    short: 'Laine mérinos en côtes 2×2, revers épais de 7 cm. Orange chantier\u00a0: on te voit arriver.',
    model: 'Taille unique, tour de tête 54 à 61 cm',
    fit: 'normal', kind: 'beanie',
    gallery: [
      { img: 'p-bonnet', alt: 'Packshot du bonnet orange sur béton fissuré' },
      { img: 'p-bonnet', pos: '50% 52%', zoom: 2.4, alt: 'Détail des côtes 2×2 en mérinos' },
      { img: 'p-bonnet', pos: '60% 64%', zoom: 1.8, alt: 'Détail du revers épais' },
      { svg: 'beanie', alt: 'Fiche de mesures du bonnet en centimètres' }
    ],
    acc: {
      details: '<ul><li>Revers double de 7 cm</li><li>Remaillage main au sommet (pas de couture épaisse)</li><li>Petite étiquette tissée CRAN/ sur le revers</li></ul>',
      matiere: '<p>100\u00a0% laine mérinos extra-fine 18,5 microns, non irritante. Tricoté à Guimarães (Portugal). Lavage main à froid.</p>',
      taille: '<p>Taille unique, côtes très élastiques. Se porte haut sur la tête ou rabattu sur les oreilles.</p>'
    },
    cross: ['hoodie-lourd-480', 'chaussettes-x3']
  },
  {
    handle: 'chaussettes-x3', n: '06', name: 'CHAUS\u00ADSETTES ×3', price: 2500, cat: 'ACCESSOIRES',
    material: 'COTON PEIGNÉ', ref: 'CRAN-04-SOCKS',
    img: null, typo: true, units: 3, unitLabel: 'la paire',
    alt: '',
    colors: ['NOIR'], photoColor: null,
    sizes: ['39-42', '43-46'],
    stock: { '39-42': 88, '43-46': 0 },
    short: 'Lot de 3 paires en coton peigné, côtes hautes, pied bouclette. Trois paires noires, zéro tri le dimanche.',
    model: 'Lot de 3 paires identiques',
    fit: 'normal', kind: 'socks',
    gallery: [
      { type: 'typo', alt: 'Visuel typographique\u00a0: chaussettes, lot de trois' },
      { svg: 'socks', alt: 'Fiche de mesures des chaussettes en centimètres' }
    ],
    acc: {
      details: '<ul><li>3 paires identiques, noir</li><li>Tige haute côtelée 1×1, 22 cm</li><li>Semelle bouclette renforcée talon et pointe</li></ul>',
      matiere: '<p>80\u00a0% coton peigné, 18\u00a0% polyamide, 2\u00a0% élasthanne. Tricoté à Barcelos (Portugal). Lavage 40 °C.</p>',
      taille: '<p>39-42 ou 43-46. Entre deux pointures, prends la plus grande.</p>'
    },
    cross: ['bonnet-chantier', 'tee-cran-04']
  }
];

/* Archive : pièces épuisées des drops précédents (cartes typographiques) */
CRAN.archive = [
  { handle: 'a-hoodie-beton', n: '01', drop: '01', name: 'HOODIE BÉTON BRUT', price: 11900, cat: 'HAUT', material: 'MOLLETON 420 G/M²', date: '14.10.2023', gone: 'ÉPUISÉ EN 38 MIN', sizes: ['S', 'M', 'L', 'XL'] },
  { handle: 'a-veste-periph', n: '02', drop: '02', name: 'VESTE PÉRI\u00ADPHÉRIQUE', price: 16900, cat: 'HAUT', material: 'NYLON RIPSTOP', date: '16.03.2024', gone: 'ÉPUISÉ EN 2 H 10', sizes: ['S', 'M', 'L', 'XL'] },
  { handle: 'a-cargo-niveau', n: '03', drop: '03', name: 'CARGO NIVEAU −3', price: 13900, cat: 'BAS', material: 'TWILL 10 OZ', date: '05.04.2025', gone: 'ÉPUISÉ EN 6 H', sizes: ['28', '30', '32', '34'] },
  { handle: 'a-tee-niveau', n: '03', drop: '03', name: 'TEE NIVEAU −3', price: 4500, cat: 'HAUT', material: 'JERSEY 240 G/M²', date: '05.04.2025', gone: 'ÉPUISÉ EN 4 H', sizes: ['S', 'M', 'L', 'XL'] }
];

CRAN.drops = [
  { n: '01', name: 'BÉTON BRUT', pieces: '3 PIÈCES', date: 'SAM. 14.10.2023 · 19 H', gone: 'ÉPUISÉ EN 38 MIN' },
  { n: '02', name: 'PÉRIPHÉRIQUE', pieces: '4 PIÈCES', date: 'SAM. 16.03.2024 · 19 H', gone: 'ÉPUISÉ EN 2 H 10' },
  { n: '03', name: 'NIVEAU −3', pieces: '5 PIÈCES', date: 'SAM. 05.04.2025 · 19 H', gone: 'ÉPUISÉ EN 6 H' }
];

CRAN.reviews = [];

/* Guides des tailles (cm) */
CRAN.sizeGuides = {
  hood: { cols: ['TAILLE', 'POITRINE ½', 'LONGUEUR', 'MANCHE'], rows: [['XS', 58, 66, 56], ['S', 61, 68, 58], ['M', 64, 70, 60], ['L', 67, 72, 62], ['XL', 70, 74, 63], ['XXL', 73, 76, 64]] },
  top: { cols: ['TAILLE', 'POITRINE ½', 'LONGUEUR', 'ÉPAULE'], rows: [['XS', 54, 67, 54], ['S', 57, 69, 56], ['M', 60, 71, 58], ['L', 63, 73, 60], ['XL', 66, 75, 62], ['XXL', 69, 77, 64]] },
  jacket: { cols: ['TAILLE', 'POITRINE ½', 'LONGUEUR', 'MANCHE'], rows: [['S', 59, 66, 62], ['M', 62, 68, 63], ['L', 65, 70, 64], ['XL', 68, 72, 65]] },
  pants: { cols: ['TAILLE', 'TOUR DE TAILLE', 'ENTREJAMBE', 'LARGEUR BAS'], rows: [['28', 74, 79, 24], ['30', 79, 80, 25], ['32', 84, 81, 26], ['34', 89, 82, 27], ['36', 94, 83, 28]] },
  beanie: { cols: ['TAILLE', 'TOUR DE TÊTE', 'HAUTEUR', 'REVERS'], rows: [['TU', '54-61', 24, 7]] },
  socks: { cols: ['TAILLE', 'POINTURE', 'LONG. PIED', 'TIGE'], rows: [['39-42', '39 à 42', '24-27', 22], ['43-46', '43 à 46', '27-30', 22]] }
};
