/* =========================================================================
   Calage : catalogue, prix par quantité, formats.
   Un modèle regroupe plusieurs formats. Chaque format porte une référence.
   Fichier lisible par le navigateur (window.Calage) et par Node.
   ========================================================================= */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Calage = api;
})(this, function () {
  'use strict';

  var FRANCO = 250;        /* livraison offerte à partir de ce montant */
  var PORT = 14.9;         /* participation au transport en dessous */
  var SEUIL_DEVIS = 1500;  /* au-delà, le panier passe sur devis */

  var FAMILLES = [
    { id: 'cartons', nom: 'Cartons', court: 'Caisses simple et double cannelure', modele: 'caisse-simple' },
    { id: 'boites', nom: 'Boîtes postales', court: 'Montage sans adhésif, formats lettre et colis', modele: 'boite-postale-kraft' },
    { id: 'enveloppes', nom: 'Enveloppes et pochettes', court: 'Matelassées papier, carton rigide, soufflet', modele: 'enveloppe-matelassee' },
    { id: 'calage', nom: 'Calage papier', court: 'Kraft en rouleau, frisure, papier de soie', modele: 'papier-calage' },
    { id: 'adhesifs', nom: 'Adhésifs', court: 'Kraft, bande gommée, marquage Fragile', modele: 'adhesif-kraft' },
    { id: 'etiquettes', nom: 'Étiquettes', court: 'Thermiques, manutention, porte-documents', modele: 'etiquette-thermique' }
  ];

  var USAGES = [
    { id: 'lettre', nom: 'Passe en boîte aux lettres' },
    { id: 'fragile', nom: 'Objets fragiles' },
    { id: 'lourd', nom: 'Charges lourdes' },
    { id: 'textile', nom: 'Textile' },
    { id: 'papier', nom: 'Livres et documents' },
    { id: 'fermeture', nom: 'Fermer et marquer' }
  ];

  var P4 = [25, 100, 500, 1000];
  var P5 = [25, 100, 500, 1000, 2500];

  var MODELES = [
    {
      id: 'caisse-simple', prefixe: 'CS', famille: 'cartons', boite: true,
      nom: 'Caisse carton simple cannelure', court: 'Caisse simple cannelure',
      accroche: 'La caisse américaine de tous les jours, pour les colis jusqu’à 20 kg.',
      description: 'Cannelure B de 3 mm, kraft brun recyclé à 85 %. Livrée à plat par paquets de 25, elle se monte en dix secondes et se ferme à l’adhésif ou à la bande gommée.',
      points: ['Résiste à 20 kg de charge', 'Rabats jointifs, fond plat', 'Carton recyclé et recyclable', 'Marquage sur demande dès 500 pièces'],
      couleur: 'Kraft brun', usages: ['fragile', 'textile'], unite: ['pièce', 'pièces'], lot: 25,
      paliers: P4, remises: [0, 0.12, 0.24, 0.32],
      specs: [['Matière', 'Carton ondulé, cannelure B'], ['Épaisseur', '3 mm'], ['Charge conseillée', 'Jusqu’à 20 kg'], ['Fermeture', 'Adhésif ou bande gommée'], ['Livraison', 'À plat, cerclée par 25']],
      paroi: 3, grammage: 420, dessin: { type: 'caisse' },
      complements: ['adhesif-kraft', 'papier-calage', 'etiquette-thermique'],
      formats: [
        { dims: [200, 150, 100], base: 0.48 }, { dims: [250, 200, 150], base: 0.62 },
        { dims: [300, 200, 150], base: 0.69 }, { dims: [310, 220, 200], base: 0.84, note: 'A4' },
        { dims: [400, 300, 200], base: 1.12 }, { dims: [400, 300, 300], base: 1.29 },
        { dims: [500, 400, 300], base: 1.78 }, { dims: [600, 400, 400], base: 2.24 }
      ]
    },
    {
      id: 'caisse-double', prefixe: 'CD', famille: 'cartons', boite: true,
      nom: 'Caisse carton double cannelure', court: 'Caisse double cannelure',
      accroche: 'Deux cannelures superposées pour le lourd, le fragile et le gerbage.',
      description: 'Double cannelure BC de 7 mm. Elle encaisse les chocs de messagerie et supporte l’empilage en entrepôt. Le choix sûr pour la vaisselle, les bouteilles et les pièces mécaniques.',
      points: ['Résiste à 40 kg de charge', 'Supporte le gerbage sur palette', 'Parois de 7 mm', 'Carton recyclé et recyclable'],
      couleur: 'Kraft brun', usages: ['fragile', 'lourd'], unite: ['pièce', 'pièces'], lot: 10,
      paliers: [10, 50, 200, 500], remises: [0, 0.1, 0.2, 0.28],
      specs: [['Matière', 'Carton ondulé, double cannelure BC'], ['Épaisseur', '7 mm'], ['Charge conseillée', 'Jusqu’à 40 kg'], ['Fermeture', 'Bande gommée renforcée conseillée'], ['Livraison', 'À plat, cerclée par 10']],
      paroi: 7, grammage: 700, dessin: { type: 'caisse', double: true },
      complements: ['bande-gommee', 'frisure', 'etiquette-manutention'],
      formats: [
        { dims: [300, 200, 200], base: 1.38 }, { dims: [400, 300, 300], base: 2.05 },
        { dims: [500, 400, 400], base: 3.1 }, { dims: [600, 400, 400], base: 3.62 }
      ]
    },
    {
      id: 'boite-postale-kraft', prefixe: 'BP', famille: 'boites', boite: true,
      nom: 'Boîte postale kraft', court: 'Boîte postale kraft',
      accroche: 'Se monte sans adhésif, s’ouvre comme un coffret. Le format préféré des boutiques en ligne.',
      description: 'Micro-cannelure E de 1,5 mm, kraft brun dehors comme dedans. Le couvercle se rabat et se verrouille par deux pattes, sans adhésif. Votre client l’ouvre d’un geste, sans cutter.',
      points: ['Montage en 15 secondes, sans adhésif', 'Couvercle à rabat et pattes de verrouillage', 'Face intérieure kraft, prête à tamponner', 'Formats calés sur les tarifs postaux'],
      couleur: 'Kraft brun', usages: ['fragile', 'textile', 'papier'], unite: ['pièce', 'pièces'], lot: 25,
      paliers: P5, remises: [0, 0.12, 0.22, 0.3, 0.36],
      specs: [['Matière', 'Carton micro-cannelure E'], ['Épaisseur', '1,5 mm'], ['Charge conseillée', 'Jusqu’à 5 kg'], ['Fermeture', 'Pattes de verrouillage, sans adhésif'], ['Livraison', 'À plat, par paquets de 25']],
      paroi: 1.5, grammage: 380, dessin: { type: 'postale' },
      complements: ['papier-soie', 'frisure', 'adhesif-kraft'],
      formats: [
        { dims: [150, 100, 50], base: 0.52 }, { dims: [200, 140, 75], base: 0.68 },
        { dims: [250, 150, 100], base: 0.79 }, { dims: [250, 200, 100], base: 0.88 },
        { dims: [310, 215, 100], base: 1.04, note: 'A4' }, { dims: [350, 250, 120], base: 1.26 },
        { dims: [430, 300, 120], base: 1.58, note: 'A3' }
      ]
    },
    {
      id: 'boite-postale-blanche', prefixe: 'BB', famille: 'boites', boite: true,
      nom: 'Boîte postale blanche', court: 'Boîte postale blanche',
      accroche: 'La même boîte à rabat, en blanc mat. Pour les marques qui soignent le déballage.',
      description: 'Micro-cannelure E, face extérieure blanche couchée mate, intérieur kraft. Un fond neutre pour vos tampons, vos étiquettes et vos adhésifs de marque.',
      points: ['Blanc mat à l’extérieur, kraft à l’intérieur', 'Montage sans adhésif', 'Surface lisse pour tampon et étiquette', 'Carton recyclable'],
      couleur: 'Blanc', usages: ['fragile', 'textile'], unite: ['pièce', 'pièces'], lot: 25,
      paliers: P5, remises: [0, 0.12, 0.22, 0.3, 0.36],
      specs: [['Matière', 'Carton micro-cannelure E, couché blanc'], ['Épaisseur', '1,5 mm'], ['Charge conseillée', 'Jusqu’à 5 kg'], ['Fermeture', 'Pattes de verrouillage, sans adhésif'], ['Livraison', 'À plat, par paquets de 25']],
      paroi: 1.5, grammage: 400, dessin: { type: 'postale', blanc: true },
      complements: ['papier-soie', 'adhesif-fragile', 'etiquette-thermique'],
      formats: [
        { dims: [200, 140, 75], base: 0.79 }, { dims: [250, 200, 100], base: 1.02 },
        { dims: [310, 215, 100], base: 1.19, note: 'A4' }
      ]
    },
    {
      id: 'boite-extra-plate', prefixe: 'BL', famille: 'boites', boite: true,
      nom: 'Boîte extra-plate', court: 'Boîte extra-plate',
      accroche: 'Moins de 3,5 cm d’épaisseur : elle passe par la fente de la boîte aux lettres.',
      description: 'Pensée pour les envois suivis au format lettre. Micro-cannelure E, fermeture par rabat à languette, bande d’arrachage pour une ouverture nette.',
      points: ['Épaisseur extérieure inférieure à 3,5 cm', 'Bande d’arrachage intégrée', 'Aucun adhésif nécessaire', 'Idéale pour bijoux, papeterie, accessoires'],
      couleur: 'Kraft brun', usages: ['lettre', 'papier'], unite: ['pièce', 'pièces'], lot: 25,
      paliers: P5, remises: [0, 0.12, 0.22, 0.3, 0.36],
      specs: [['Matière', 'Carton micro-cannelure E'], ['Épaisseur', '1,5 mm'], ['Charge conseillée', 'Jusqu’à 2 kg'], ['Fermeture', 'Languette et bande d’arrachage'], ['Livraison', 'À plat, par paquets de 25']],
      paroi: 1.5, grammage: 380, dessin: { type: 'postale', plate: true },
      complements: ['papier-soie', 'etiquette-thermique', 'enveloppe-matelassee'],
      formats: [
        { dims: [220, 155, 25], base: 0.49, note: 'A5' }, { dims: [240, 170, 28], base: 0.55 },
        { dims: [310, 220, 28], base: 0.66, note: 'A4' }
      ]
    },
    {
      id: 'boite-longue', prefixe: 'BT', famille: 'boites', boite: true,
      nom: 'Boîte longue', court: 'Boîte longue',
      accroche: 'Section carrée pour bouteilles, affiches roulées, bougeoirs et tringles.',
      description: 'Simple cannelure B, fermeture à rabats aux deux extrémités. Plus stable qu’un tube rond : elle ne roule pas sur les tapis de tri.',
      points: ['Section carrée de 105 mm', 'Ne roule pas, s’empile', 'Ouverture aux deux bouts', 'Compatible bouteille de 75 cl'],
      couleur: 'Kraft brun', usages: ['fragile', 'papier'], unite: ['pièce', 'pièces'], lot: 25,
      paliers: P4, remises: [0, 0.12, 0.22, 0.3],
      specs: [['Matière', 'Carton ondulé, cannelure B'], ['Épaisseur', '3 mm'], ['Charge conseillée', 'Jusqu’à 8 kg'], ['Fermeture', 'Rabats aux deux extrémités'], ['Livraison', 'À plat, par paquets de 25']],
      paroi: 3, grammage: 420, dessin: { type: 'caisse', longue: true },
      complements: ['papier-calage', 'adhesif-fragile', 'etiquette-manutention'],
      formats: [
        { dims: [330, 105, 105], base: 0.82, note: 'Bouteille 75 cl' }, { dims: [430, 105, 105], base: 0.94 },
        { dims: [610, 105, 105], base: 1.18, note: 'Affiche 60 cm' }
      ]
    },
    {
      id: 'enveloppe-matelassee', prefixe: 'EM', famille: 'enveloppes',
      nom: 'Enveloppe matelassée papier', court: 'Enveloppe matelassée',
      accroche: 'Rembourrage en fibres de papier, sans bulles plastique. Se recycle avec le carton.',
      description: 'Kraft brun de 90 g, matelassage en ouate de papier recyclé. Fermeture par bande adhésive protégée. Une seule matière : votre client la jette dans le bac papier.',
      points: ['Aucun plastique, recyclage papier', 'Bande adhésive à fermeture définitive', 'Protège des chocs légers', 'Bien plus fine qu’une boîte'],
      couleur: 'Kraft brun', usages: ['lettre', 'papier'], unite: ['pièce', 'pièces'], lot: 50,
      paliers: [50, 200, 500, 1000], remises: [0, 0.1, 0.2, 0.28],
      specs: [['Matière', 'Kraft 90 g et ouate de papier'], ['Fermeture', 'Bande adhésive protégée'], ['Recyclage', 'Filière papier et carton'], ['Livraison', 'Par cartons de 50']],
      dessin: { type: 'enveloppe', ep: 9 },
      complements: ['etiquette-thermique', 'pochette-rigide', 'porte-documents'],
      formats: [
        { dims: [150, 215], base: 0.34, note: 'CD, bijoux' }, { dims: [180, 265], base: 0.41, note: 'A5' },
        { dims: [220, 340], base: 0.52, note: 'A4' }, { dims: [270, 360], base: 0.61 },
        { dims: [350, 470], base: 0.83, note: 'A3' }
      ]
    },
    {
      id: 'pochette-rigide', prefixe: 'PC', famille: 'enveloppes',
      nom: 'Pochette carton rigide', court: 'Pochette carton rigide',
      accroche: 'Carton plein de 450 g : vos tirages, livres et documents arrivent sans un pli.',
      description: 'Carton compact brun, fermeture adhésive et bande d’arrachage. Rigide sur toute la surface, elle remplace le calage pour tout ce qui est plat.',
      points: ['Carton compact 450 g', 'Bande d’arrachage', 'Fermeture adhésive', 'Reste sous 3 cm une fois remplie'],
      couleur: 'Kraft brun', usages: ['lettre', 'papier'], unite: ['pièce', 'pièces'], lot: 25,
      paliers: P4, remises: [0, 0.1, 0.2, 0.28],
      specs: [['Matière', 'Carton compact 450 g'], ['Fermeture', 'Adhésive, bande d’arrachage'], ['Recyclage', 'Filière papier et carton'], ['Livraison', 'Par paquets de 25']],
      dessin: { type: 'enveloppe', ep: 4, rigide: true },
      complements: ['etiquette-manutention', 'enveloppe-matelassee', 'etiquette-thermique'],
      formats: [
        { dims: [176, 250], base: 0.38, note: 'B5' }, { dims: [235, 340], base: 0.49, note: 'A4' },
        { dims: [320, 455], base: 0.78, note: 'A3' }
      ]
    },
    {
      id: 'pochette-soufflet', prefixe: 'PK', famille: 'enveloppes',
      nom: 'Pochette kraft à soufflet', court: 'Pochette à soufflet',
      accroche: 'Le sachet d’expédition du textile, en papier épais. Deux bandes adhésives : une pour l’aller, une pour le retour.',
      description: 'Kraft brun de 120 g, soufflets latéraux pour prendre du volume. La seconde bande adhésive permet à votre client de renvoyer l’article dans le même emballage.',
      points: ['Deux bandes adhésives, aller et retour', 'Soufflets extensibles', 'Kraft 120 g résistant à la déchirure', 'Recyclage papier'],
      couleur: 'Kraft brun', usages: ['textile'], unite: ['pièce', 'pièces'], lot: 50,
      paliers: [50, 200, 500, 1000], remises: [0, 0.1, 0.2, 0.28],
      specs: [['Matière', 'Kraft brun 120 g'], ['Fermeture', 'Double bande adhésive'], ['Recyclage', 'Filière papier et carton'], ['Livraison', 'Par cartons de 50']],
      dessin: { type: 'enveloppe', ep: 26, soufflet: true },
      complements: ['etiquette-thermique', 'papier-soie', 'adhesif-kraft'],
      formats: [
        { dims: [250, 350, 50], base: 0.36, note: 'T-shirt, accessoires' }, { dims: [350, 450, 80], base: 0.48, note: 'Pull, jean' }
      ]
    },
    {
      id: 'papier-calage', prefixe: 'CK', famille: 'calage',
      nom: 'Papier de calage kraft', court: 'Papier de calage',
      accroche: 'Froissé à la main, il cale, enveloppe et comble les vides. Le calage le plus polyvalent.',
      description: 'Kraft brun recyclé en rouleau. On tire, on déchire, on froisse : pas de machine, pas de plastique. Un rouleau de 200 m cale environ 300 colis de taille moyenne.',
      points: ['100 % papier recyclé', 'Se déchire à la main', 'Compatible dérouleur de comptoir', 'Recyclage papier'],
      couleur: 'Kraft brun', usages: ['fragile'], unite: ['rouleau', 'rouleaux'], lot: 1,
      paliers: [1, 4, 10, 24], remises: [0, 0.08, 0.15, 0.22],
      specs: [['Matière', 'Kraft brun recyclé'], ['Mandrin', '76 mm'], ['Recyclage', 'Filière papier et carton'], ['Livraison', 'À l’unité, sous film papier']],
      dessin: { type: 'rouleau-papier' },
      complements: ['caisse-simple', 'frisure', 'adhesif-kraft'],
      formats: [
        { ref: 'CK-3520', label: '350 mm × 200 m', note: '70 g', base: 18.9, larg: 350 },
        { ref: 'CK-7015', label: '700 mm × 150 m', note: '90 g', base: 34.5, larg: 700 }
      ]
    },
    {
      id: 'frisure', prefixe: 'FR', famille: 'calage',
      nom: 'Frisure de papier', court: 'Frisure de papier',
      accroche: 'Le nid de papier qui cale et qui présente. Vos produits arrivent en place, et bien entourés.',
      description: 'Bandelettes de papier plissées en accordéon. Elles se détendent dans la boîte et bloquent le produit. Comptez 40 g pour une boîte postale de 25 cm.',
      points: ['Cale et met en valeur', 'Papier recyclé, sans poussière', 'Deux teintes', 'Recyclage papier'],
      couleur: 'Kraft brun', usages: ['fragile'], unite: ['colis', 'colis'], lot: 1,
      paliers: [1, 5, 10, 30], remises: [0, 0.08, 0.15, 0.22],
      specs: [['Matière', 'Papier recyclé plissé'], ['Largeur du brin', '4 mm'], ['Recyclage', 'Filière papier et carton'], ['Livraison', 'En sac papier ou en carton']],
      dessin: { type: 'frisure' },
      complements: ['boite-postale-kraft', 'papier-soie', 'boite-postale-blanche'],
      formats: [
        { ref: 'FR-K01', label: 'Sac de 1 kg, kraft', base: 9.8, taille: 0.7 },
        { ref: 'FR-K05', label: 'Carton de 5 kg, kraft', base: 39, taille: 1 },
        { ref: 'FR-B01', label: 'Sac de 1 kg, blanc', base: 10.6, taille: 0.7, blanc: true }
      ]
    },
    {
      id: 'papier-soie', prefixe: 'PS', famille: 'calage',
      nom: 'Papier de soie', court: 'Papier de soie',
      accroche: 'La première chose que votre client touche en ouvrant la boîte.',
      description: 'Papier de soie 18 g sans acide, en rames de 480 feuilles de 50 × 75 cm. Il enveloppe le textile, sépare les pièces et protège les surfaces polies.',
      points: ['480 feuilles par rame', 'Sans acide, ne déteint pas', 'Format 50 × 75 cm', 'Recyclage papier'],
      couleur: 'Blanc', usages: ['textile', 'fragile'], unite: ['rame', 'rames'], lot: 1,
      paliers: [1, 5, 10, 25], remises: [0, 0.08, 0.15, 0.22],
      specs: [['Matière', 'Papier de soie 18 g, sans acide'], ['Format', '50 × 75 cm'], ['Conditionnement', 'Rame de 480 feuilles'], ['Recyclage', 'Filière papier et carton']],
      dessin: { type: 'soie' },
      complements: ['boite-postale-blanche', 'frisure', 'pochette-soufflet'],
      formats: [
        { ref: 'PS-B480', label: 'Blanc, rame de 480 feuilles', base: 21.5, blanc: true },
        { ref: 'PS-K480', label: 'Kraft naturel, rame de 480 feuilles', base: 23 }
      ]
    },
    {
      id: 'adhesif-kraft', prefixe: 'AK', famille: 'adhesifs',
      nom: 'Adhésif papier kraft', court: 'Adhésif kraft',
      accroche: 'Un adhésif en papier, qui se recycle avec le carton sur lequel il est collé.',
      description: 'Support kraft de 57 g, colle caoutchouc naturel. Il se déchire à la main, se déroule sans bruit et accepte le marqueur et le tampon.',
      points: ['Support papier, colle naturelle', 'Se recycle avec le carton', 'Se déchire à la main', 'Déroulement silencieux'],
      couleur: 'Kraft brun', usages: ['fermeture'], unite: ['rouleau', 'rouleaux'], lot: 6,
      paliers: [6, 36, 72, 144], remises: [0, 0.1, 0.18, 0.26],
      specs: [['Support', 'Papier kraft 57 g'], ['Colle', 'Caoutchouc naturel'], ['Longueur', '50 m'], ['Conditionnement', 'Carton de 6 rouleaux']],
      dessin: { type: 'adhesif' },
      complements: ['caisse-simple', 'adhesif-fragile', 'bande-gommee'],
      formats: [
        { ref: 'AK-5050', label: '50 mm × 50 m', base: 3.2, larg: 50 },
        { ref: 'AK-7550', label: '75 mm × 50 m', base: 4.6, larg: 75 }
      ]
    },
    {
      id: 'bande-gommee', prefixe: 'BG', famille: 'adhesifs',
      nom: 'Bande gommée renforcée', court: 'Bande gommée',
      accroche: 'Elle fusionne avec le carton. Une seule bande suffit, et toute ouverture se voit.',
      description: 'Kraft de 125 g armé de fils de verre, colle végétale réactivée à l’eau. La fermeture des caisses lourdes et des envois de valeur. S’utilise avec un humecteur.',
      points: ['Armée de fils croisés', 'Colle végétale activée à l’eau', 'Fermeture inviolable', 'Une bande par rabat suffit'],
      couleur: 'Kraft brun', usages: ['fermeture', 'lourd'], unite: ['rouleau', 'rouleaux'], lot: 1,
      paliers: [1, 6, 12, 36], remises: [0, 0.08, 0.15, 0.22],
      specs: [['Support', 'Kraft 125 g armé'], ['Colle', 'Amidon, activation à l’eau'], ['Longueur', '200 m'], ['Conditionnement', 'À l’unité']],
      dessin: { type: 'adhesif', gros: true },
      complements: ['caisse-double', 'etiquette-manutention', 'adhesif-kraft'],
      formats: [
        { ref: 'BG-7020', label: '70 mm × 200 m', base: 13.9, larg: 70 }
      ]
    },
    {
      id: 'adhesif-fragile', prefixe: 'AF', famille: 'adhesifs',
      nom: 'Adhésif imprimé Fragile', court: 'Adhésif Fragile',
      accroche: 'Ferme le colis et prévient le transporteur, d’un seul geste.',
      description: 'Adhésif papier blanc imprimé «\u00a0Fragile\u00a0» en continu. Lisible de loin sur le kraft, il remplace l’étiquette de manutention sur les petits colis.',
      points: ['Impression continue, lisible de loin', 'Support papier recyclable', 'Colle caoutchouc naturel', 'Se déchire à la main'],
      couleur: 'Blanc', usages: ['fermeture', 'fragile'], unite: ['rouleau', 'rouleaux'], lot: 6,
      paliers: [6, 36, 72, 144], remises: [0, 0.1, 0.18, 0.26],
      specs: [['Support', 'Papier blanc 60 g'], ['Colle', 'Caoutchouc naturel'], ['Longueur', '50 m'], ['Conditionnement', 'Carton de 6 rouleaux']],
      dessin: { type: 'adhesif', fragile: true },
      complements: ['caisse-double', 'etiquette-manutention', 'frisure'],
      formats: [
        { ref: 'AF-5050', label: '50 mm × 50 m', base: 3.9, larg: 50 }
      ]
    },
    {
      id: 'etiquette-thermique', prefixe: 'ET', famille: 'etiquettes',
      nom: 'Étiquettes thermiques d’expédition', court: 'Étiquettes thermiques',
      accroche: 'Le format 100 × 150 des transporteurs, sans encre ni ruban.',
      description: 'Papier thermique direct, adhésif permanent. Compatibles avec les imprimantes de bureau à mandrin de 25 mm. Rouleaux de 500 étiquettes prédécoupées.',
      points: ['Thermique direct, sans ruban', 'Mandrin de 25 mm', '500 étiquettes par rouleau', 'Adhésif permanent'],
      couleur: 'Blanc', usages: ['fermeture'], unite: ['rouleau', 'rouleaux'], lot: 4,
      paliers: [4, 12, 48, 96], remises: [0, 0.1, 0.18, 0.26],
      specs: [['Matière', 'Papier thermique direct'], ['Mandrin', '25 mm'], ['Conditionnement', 'Carton de 4 rouleaux'], ['Compatibilité', 'Imprimantes thermiques de bureau']],
      dessin: { type: 'etiquettes' },
      complements: ['porte-documents', 'etiquette-manutention', 'boite-postale-kraft'],
      formats: [
        { ref: 'ET-1015', label: '100 × 150 mm, rouleau de 500', base: 6.4, eh: 150 },
        { ref: 'ET-1010', label: '100 × 100 mm, rouleau de 500', base: 5.2, eh: 100 }
      ]
    },
    {
      id: 'etiquette-manutention', prefixe: 'EF', famille: 'etiquettes',
      nom: 'Étiquettes de manutention', court: 'Étiquettes de manutention',
      accroche: 'Fragile, Haut, Craint l’humidité : les pictogrammes que tout transporteur comprend.',
      description: 'Étiquettes adhésives en papier, pictogrammes normalisés. Collez-les sur deux faces opposées du colis. Rouleaux de 250 étiquettes.',
      points: ['Pictogrammes normalisés', '250 étiquettes par rouleau', 'Papier et colle sans solvant', 'Lisibles sur kraft et sur blanc'],
      couleur: 'Blanc', usages: ['fermeture', 'fragile'], unite: ['rouleau', 'rouleaux'], lot: 1,
      paliers: [1, 6, 12, 48], remises: [0, 0.08, 0.15, 0.22],
      specs: [['Matière', 'Papier adhésif mat'], ['Format', '74 × 105 mm'], ['Conditionnement', 'Rouleau de 250'], ['Mandrin', '40 mm']],
      dessin: { type: 'etiquettes', manut: true },
      complements: ['adhesif-fragile', 'caisse-double', 'etiquette-thermique'],
      formats: [
        { ref: 'EF-FRA', label: 'Fragile, rouleau de 250', base: 7.9, picto: 'fragile' },
        { ref: 'EF-HAU', label: 'Haut, rouleau de 250', base: 7.9, picto: 'haut' },
        { ref: 'EF-SEC', label: 'Craint l’humidité, rouleau de 250', base: 7.9, picto: 'parapluie' }
      ]
    },
    {
      id: 'porte-documents', prefixe: 'PD', famille: 'etiquettes',
      nom: 'Pochette porte-documents papier', court: 'Pochette porte-documents',
      accroche: 'Le bon de livraison voyage sur le colis, dans une pochette en papier.',
      description: 'Pochette adhésive en papier cristal, imprimée «\u00a0Documents ci-inclus\u00a0». Elle se colle sur le carton et se recycle avec lui. Boîtes distributrices de 250.',
      points: ['Papier cristal translucide', 'Se recycle avec le carton', 'Dos adhésif pleine surface', 'Boîte distributrice de 250'],
      couleur: 'Blanc', usages: ['fermeture', 'papier'], unite: ['boîte', 'boîtes'], lot: 1,
      paliers: [1, 4, 10, 20], remises: [0, 0.08, 0.15, 0.22],
      specs: [['Matière', 'Papier cristal 40 g'], ['Impression', 'Documents ci-inclus'], ['Conditionnement', 'Boîte de 250 pochettes'], ['Recyclage', 'Filière papier et carton']],
      dessin: { type: 'porte-doc' },
      complements: ['etiquette-thermique', 'caisse-simple', 'etiquette-manutention'],
      formats: [
        { ref: 'PD-C6', label: 'C6, 165 × 122 mm, boîte de 250', base: 22, dims2: [165, 122] },
        { ref: 'PD-DL', label: 'DL, 228 × 120 mm, boîte de 250', base: 26.5, dims2: [228, 120] }
      ]
    }
  ];

  /* ---------- Mise en forme ---------- */
  var nfEuro = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR' });
  var nfNb = new Intl.NumberFormat('fr-FR');
  function euro(n) { return nfEuro.format(n).replace(/ /g, ' '); }
  function nombre(n) { return nfNb.format(n).replace(/ /g, ' '); }
  function pad2(n) { n = Math.round(n / 10); return (n < 10 ? '0' : '') + n; }
  function arrondi(n) { return Math.round(n * 100) / 100; }

  /* ---------- Index ---------- */
  var parRef = {}, parModele = {}, LISTE = [];
  MODELES.forEach(function (m) {
    parModele[m.id] = m;
    m.formats.forEach(function (f, i) {
      f.modele = m.id;
      f.index = i;
      if (!f.ref) f.ref = m.prefixe + '-' + f.dims.map(pad2).join('');
      if (!f.label) f.label = f.dims.join(' × ') + ' mm';
      f.lot = f.lot || m.lot;
      f.prix = m.remises.map(function (r) { return arrondi(f.base * (1 - r)); });
      parRef[f.ref] = f;
      LISTE.push(f);
    });
  });

  function modele(id) { return parModele[id] || null; }
  function format(ref) { return parRef[ref] || null; }
  function famille(id) { for (var i = 0; i < FAMILLES.length; i++) if (FAMILLES[i].id === id) return FAMILLES[i]; return null; }

  /* Prix d'une référence pour une quantité : palier atteint, total, palier suivant. */
  function prix(ref, qte) {
    var f = parRef[ref]; if (!f) return null;
    var m = parModele[f.modele], p = m.paliers, i = 0, k;
    for (k = 0; k < p.length; k++) if (qte >= p[k]) i = k;
    var unit = f.prix[i], total = arrondi(unit * qte), suivant = null;
    if (i < p.length - 1) {
      var u2 = f.prix[i + 1];
      suivant = {
        index: i + 1, min: p[i + 1], unit: u2, manque: p[i + 1] - qte,
        pourcent: Math.round((1 - u2 / f.prix[0]) * 100),
        gainUnit: arrondi(unit - u2),
        totalAuPalier: arrondi(u2 * p[i + 1]),
        /* ce que coûterait le palier suivant, comparé au prix actuel pour la même quantité */
        economie: arrondi((unit - u2) * p[i + 1])
      };
    }
    return {
      index: i, unit: unit, total: total, suivant: suivant,
      pourcent: Math.round((1 - unit / f.prix[0]) * 100),
      economie: arrondi((f.prix[0] - unit) * qte)
    };
  }
  /* Quantité au-delà de laquelle on propose un devis */
  function seuilDevis(ref) {
    var m = parModele[parRef[ref].modele], p = m.paliers;
    return Math.round(p[p.length - 1] * 2.5);
  }
  function prixMini(m) { var v = Infinity; m.formats.forEach(function (f) { v = Math.min(v, f.prix[f.prix.length - 1]); }); return v; }
  function prixDepart(m) { var v = Infinity; m.formats.forEach(function (f) { v = Math.min(v, f.prix[0]); }); return v; }
  function unite(m, n) { return n > 1 ? m.unite[1] : m.unite[0]; }
  function lien(f) { return 'produit.html?p=' + f.modele + '&f=' + encodeURIComponent(f.ref); }

  /* Poids et dimensions extérieures estimés des boîtes */
  function exterieur(f) {
    var m = parModele[f.modele]; if (!m.boite) return null;
    var e = m.paroi, d = f.dims;
    return [Math.round(d[0] + 2 * e), Math.round(d[1] + 2 * e), Math.round(d[2] + 4 * e)];
  }
  function poids(f) {
    var m = parModele[f.modele]; if (!m.boite) return null;
    var d = f.dims, surface = 2 * (d[0] * d[1] + d[0] * d[2] + d[1] * d[2]) / 1e6 * (m.dessin.type === 'postale' ? 1.7 : 1.3);
    return Math.round(surface * m.grammage / 5) * 5;
  }

  /* ---------- Stock de l'entrepôt ----------
     Quantité tenue pour chaque référence, en unités de vente. Une référence sur sept
     est basse : elle attend la prochaine palette (arrivages le mardi et le jeudi). */
  function hache(t) { var h = 7; for (var i = 0; i < t.length; i++) h = (h * 31 + t.charCodeAt(i)) % 100003; return h; }
  function stock(f) {
    var h = hache(f.ref), bas = h % 7 === 3;
    var paquets = bas ? 2 + h % 5 : 14 + h % 47;
    return { qte: paquets * f.lot, bas: bas };
  }

  /* ---------- Poids volumétrique ----------
     Messageries express et envois internationaux : le colis est taxé au plus lourd
     du poids réel et du poids volumétrique, L × l × h en cm divisé par 5 000. */
  var DIVISEUR = 5000;
  function poidsVolumetrique(cm) { return cm[0] * cm[1] * cm[2] / DIVISEUR; }
  /* Papier de 70 cm froissé : environ 3 litres de vide comblés par mètre tiré. */
  var LITRES_PAR_METRE = 3;

  /* Dernière commande du compte de visite */
  var DERNIERE = {
    numero: 'CA-20417', date: '18 novembre 2026',
    lignes: [
      { ref: 'BP-201408', qte: 200 }, { ref: 'CS-302015', qte: 100 },
      { ref: 'AK-5050', qte: 12 }, { ref: 'CK-3520', qte: 2 }, { ref: 'ET-1015', qte: 8 }
    ]
  };

  return {
    FRANCO: FRANCO, PORT: PORT, SEUIL_DEVIS: SEUIL_DEVIS,
    FAMILLES: FAMILLES, USAGES: USAGES, MODELES: MODELES, LISTE: LISTE, DERNIERE: DERNIERE,
    modele: modele, format: format, famille: famille, prix: prix, seuilDevis: seuilDevis,
    prixMini: prixMini, prixDepart: prixDepart, unite: unite, lien: lien,
    exterieur: exterieur, poids: poids, euro: euro, nombre: nombre, arrondi: arrondi,
    stock: stock, DIVISEUR: DIVISEUR, poidsVolumetrique: poidsVolumetrique, LITRES_PAR_METRE: LITRES_PAR_METRE,
    PAIEMENT: 'Paiement par carte ou virement'
  };
});
