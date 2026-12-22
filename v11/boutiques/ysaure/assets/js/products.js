/* Ysaure, catalogue (chargé en <script> pour fonctionner aussi en file://) */
window.YSAURE_DATA = (function () {
  var IMG = 'assets/img/';
  var SHARED_ACC = {
    ship:
      '<p>Livraison assurée offerte en France métropolitaine, remise contre signature (Colissimo Expert). Livraison express assurée offerte dès 800&nbsp;€, sinon 25&nbsp;€.</p>' +
      '<p>Retours et échanges gratuits pendant 30&nbsp;jours, dans l’écrin d’origine. Les pièces gravées ne sont ni reprises ni échangées, mais restent garanties à vie.</p>',
  };
  var products = [
    {
      handle: 'jonc-sillon', name: 'Jonc Sillon', type: 'bague', typeLabel: 'Bague', stone: 'sans', price: 69000,
      added: '2026-09-02', rank: 1, lead: 'made',
      tagline: 'Un jonc fondu à la main, puis laissé tel quel.',
      short: 'Jonc de 3&nbsp;mm martelé à la main&#8239;; chaque sillon est unique.',
      img: { base: 'p-sillon', w: [800, 864], ratio: [864, 1152], alt: 'Jonc Sillon en or jaune martelé, posé sur un bloc de pierre calcaire' },
      hover: '52% 46%',
      gallery: [
        { kind: 'packshot', label: 'Vue de face' },
        { kind: 'macro', pos: '52% 45%', zoom: 2.2, label: 'Détail du martelage' },
        { kind: 'flat', src: 'flatlay', pos: '19% 33%', zoom: 2.4, label: 'Mise en scène' },
        { kind: 'scale', mm: 3, label: 'Dimensions' }
      ],
      options: [
        { name: 'Métal', key: 'metal', type: 'metal', values: ['Or jaune', 'Or rose', 'Or blanc'] },
        { name: 'Taille', key: 'taille', type: 'size', values: ['48', '50', '52', '54', '56', '58'], soldout: ['48'] }
      ],
      engraving: true, guide: 'ring',
      acc: {
        details: '<ul><li>Largeur 3&nbsp;mm, épaisseur 1,6&nbsp;mm</li><li>Poids moyen 4,2&nbsp;g en taille 54</li><li>Finition martelée, intérieur poli confort</li><li>Poinçon d’État (tête d’aigle) et poinçon de maître</li><li>Demi-tailles sur demande, sans supplément</li></ul>',
        mat: '<p>Or 18&nbsp;carats (750&nbsp;‰) issu à 100&nbsp;% de recyclage, affiné en France. Chaque lingot est accompagné d’un certificat de traçabilité conservé à l’atelier.</p>',
        care: '<p>Eau tiède savonneuse et brosse souple. Le martelage se patine avec le temps&#8239;: c’est voulu. Un polissage par an est offert à l’atelier.</p>'
      },
      with: ['bague-ecume', 'chevaliere-heritage']
    },
    {
      handle: 'creoles-lune', name: 'Créoles Lune', type: 'oreilles', typeLabel: 'Boucles d’oreilles', stone: 'sans', price: 54000,
      added: '2026-10-14', rank: 3, lead: 'made',
      tagline: 'Une courbe légèrement ovale, plus douce que le cercle.',
      short: 'Créoles pleines à la courbe légèrement ovale, fermoir invisible.',
      img: { base: 'p-creoles', w: [800, 864], ratio: [864, 1152], alt: 'Paire de créoles Lune en or jaune satiné sur une pierre calcaire, lumière rasante' },
      hover: '42% 40%',
      gallery: [
        { kind: 'packshot', label: 'Vue de face' },
        { kind: 'macro', pos: '40% 32%', zoom: 2.2, label: 'Fermoir à charnière' },
        { kind: 'flat', src: 'hero', pos: '69% 3%', zoom: 3.4, label: 'Portées' },
        { kind: 'scale', mm: 20, label: 'Dimensions' }
      ],
      options: [
        { name: 'Diamètre', key: 'diametre', type: 'pill', values: ['14 mm', '20 mm'], prices: { '14 mm': 54000, '20 mm': 62000 } },
        { name: 'Métal', key: 'metal', type: 'metal', values: ['Or jaune', 'Or blanc'] }
      ],
      instock: { diametre: '14 mm' },
      acc: {
        details: '<ul><li>Diamètre intérieur 14 ou 20&nbsp;mm, section 4&nbsp;mm</li><li>Poids&#8239;: 3,8&nbsp;g (14&nbsp;mm) ou 5,6&nbsp;g (20&nbsp;mm) la paire</li><li>Pleines à l’œil, évidées à l’intérieur pour rester légères</li><li>Fermoir à charnière invisible une fois portées</li></ul>',
        mat: '<p>Or 18&nbsp;carats recyclé, finition satinée à la main. La tige est en or massif, sans alliage nickel.</p>',
        care: '<p>Retirez-les pour dormir les premières semaines, le temps que la charnière se fasse. Un chiffon de lin suffit à leur rendre leur satiné.</p>'
      },
      with: ['collier-fil-d-or', 'jonc-sillon']
    },
    {
      handle: 'collier-fil-d-or', name: 'Collier Fil d’or', type: 'cou', typeLabel: 'Collier', stone: 'sans', price: 48000,
      added: '2026-06-20', rank: 4, lead: 'stock',
      tagline: 'Une maille de 0,9&nbsp;mm qu’on ne retire plus.',
      short: 'Une maille forçat de 0,9&nbsp;mm, pensée pour être portée sans jamais l’enlever.',
      img: { base: 'p-collier', w: [800, 864], ratio: [864, 1152], alt: 'Collier Fil d’or, fine maille forçat en or jaune posée sur un galet clair' },
      hover: '62% 54%',
      gallery: [
        { kind: 'packshot', label: 'Vue de face' },
        { kind: 'macro', pos: '60% 50%', zoom: 2.6, label: 'Maille forçat' },
        { kind: 'flat', src: 'hero', pos: '82% 60%', zoom: 2.4, label: 'Porté' },
        { kind: 'scale', mm: 0.9, label: 'Dimensions' }
      ],
      options: [
        { name: 'Longueur', key: 'longueur', type: 'pill', values: ['40 cm', '45 cm'] },
        { name: 'Métal', key: 'metal', type: 'metal', values: ['Or jaune', 'Or rose'] }
      ],
      acc: {
        details: '<ul><li>Maille forçat de 0,9&nbsp;mm</li><li>Longueur 40 ou 45&nbsp;cm, anneau de rappel à 38 ou 42&nbsp;cm</li><li>Fermoir anneau-ressort poinçonné</li><li>Poids 2,1&nbsp;g (45&nbsp;cm)</li></ul>',
        mat: '<p>Or 18&nbsp;carats recyclé. Maille assemblée et soudée maillon par maillon pour supporter la douche, la mer et le sommeil.</p>',
        care: '<p>Il peut rester porté en permanence. Évitez seulement le chlore des piscines, qui ternit l’or à la longue.</p>'
      },
      with: ['creoles-lune', 'bracelet-maille-fine']
    },
    {
      handle: 'bague-ecume', name: 'Bague Écume', type: 'bague', typeLabel: 'Bague', stone: 'perle', price: 89000,
      added: '2026-11-04', rank: 2, lead: 'made',
      tagline: 'Une perle de Tahiti posée là, comme laissée par la marée.',
      short: 'Une perle de Tahiti baroque posée sur un anneau fin, sans griffes visibles.',
      img: { base: 'p-ecume', w: [800, 864], ratio: [864, 1152], alt: 'Bague Écume&#8239;: perle de Tahiti baroque gris-vert sur un anneau d’or fin, posée sur un cube de pierre' },
      hover: '50% 34%',
      gallery: [
        { kind: 'packshot', label: 'Vue de face' },
        { kind: 'macro', pos: '50% 32%', zoom: 2.4, label: 'Orient de la perle' },
        { kind: 'flat', src: 'flatlay', pos: '20% 62%', zoom: 2.4, label: 'Mise en scène' },
        { kind: 'scale', mm: 11, label: 'Dimensions' }
      ],
      options: [
        { name: 'Métal', key: 'metal', type: 'metal', values: ['Or jaune', 'Or blanc'] },
        { name: 'Taille', key: 'taille', type: 'size', values: ['48', '50', '52', '54', '56', '58'], soldout: ['58'] }
      ],
      guide: 'ring',
      acc: {
        details: '<ul><li>Perle de Tahiti baroque, 10 à 11&nbsp;mm</li><li>Anneau de 1,8&nbsp;mm, finition satinée</li><li>Perle montée sur tige goupillée, sans griffes</li><li>Teinte et forme propres à chaque perle</li></ul>',
        mat: '<p>Perles de culture achetées en direct à une ferme perlière de l’archipel des Tuamotu, triées une à une à l’atelier. Or 18&nbsp;carats recyclé.</p>',
        care: '<p>La perle se met en dernier et s’enlève en premier&#8239;: ni parfum, ni crème. Essuyez-la avec un chiffon doux et humide.</p>'
      },
      with: ['jonc-sillon', 'collier-fil-d-or']
    },
    {
      handle: 'chevaliere-heritage', name: 'Chevalière Héritage', type: 'bague', typeLabel: 'Bague', stone: 'sans', price: 125000,
      added: '2026-03-12', rank: 5, lead: 'made',
      tagline: 'Un plateau ovale, des initiales, et rien de plus.',
      short: 'Chevalière plateau ovale, gravure d’initiales offerte.',
      img: { base: 'p-chevaliere', w: [504], ratio: [504, 672], alt: 'Chevalière Héritage en or jaune, plateau ovale gravé, posée sur un établi d’atelier' },
      hover: '50% 50%',
      gallery: [
        { kind: 'image', src: 'p-chevaliere', w: [504], ratio: [504, 672], label: 'À l’atelier', alt: 'Chevalière en cours de limage sur l’établi, vue d’atelier, non contractuelle' },
        { kind: 'image', src: 'p-chevaliere-flat', w: [270], ratio: [270, 360], label: 'Composition', alt: 'Recadrage d’une composition d’atelier, visuel non contractuel' }
      ],
      options: [
        { name: 'Métal', key: 'metal', type: 'metal', values: ['Or jaune'] },
        { name: 'Taille', key: 'taille', type: 'size', values: ['50', '52', '54', '56', '58', '60', '62', '64'] }
      ],
      engraving: true, engravingFree: true, guide: 'ring',
      acc: {
        details: '<ul><li>Plateau ovale 12&nbsp;×&nbsp;10&nbsp;mm</li><li>Poids moyen 8,5&nbsp;g en taille 56</li><li>Gravure d’initiales au burin, offerte (12&nbsp;caractères)</li><li>Tailles 50 à 64</li></ul>',
        mat: '<p>Or 18&nbsp;carats recyclé, coulé à l’atelier puis repris à la lime et au brunissoir. Environ 9&nbsp;heures de travail par pièce.</p>',
        care: '<p>Le plateau se raye avec les années&#8239;: un repolissage à l’atelier lui rend son miroir, sans effacer la gravure.</p>'
      },
      with: ['jonc-sillon', 'bracelet-maille-fine']
    },
    {
      handle: 'bracelet-maille-fine', name: 'Bracelet Maille fine', type: 'poignet', typeLabel: 'Bracelet', stone: 'sans', price: 76000,
      added: '2026-08-28', rank: 6, lead: 'made',
      tagline: 'Onze palmes ciselées, articulées une à une.',
      short: 'Maille palmier souple, fermoir mousqueton poinçonné.',
      img: { base: 'p-bracelet', w: [360], ratio: [360, 480], alt: 'Bracelet Maille fine en or jaune, maille palmier souple et fermoir mousqueton' },
      hover: '50% 50%',
      gallery: [
        { kind: 'image', src: 'p-bracelet', w: [360], ratio: [360, 480], label: 'La pièce', alt: 'Bracelet Maille fine en or jaune' },
        { kind: 'flat', src: 'flatlay', pos: '76% 66%', zoom: 1.9, label: 'Mise en scène' }
      ],
      options: [
        { name: 'Longueur', key: 'longueur', type: 'pill', values: ['16 cm', '18 cm'] },
        { name: 'Métal', key: 'metal', type: 'metal', values: ['Or jaune', 'Or rose'] }
      ],
      acc: {
        details: '<ul><li>11 maillons palmes de 7&nbsp;mm, articulés</li><li>Longueur 16 ou 18&nbsp;cm</li><li>Fermoir mousqueton poinçonné</li><li>Poids 6,4&nbsp;g (18&nbsp;cm)</li></ul>',
        mat: '<p>Or 18&nbsp;carats recyclé. Chaque palme est ciselée à la main avant l’assemblage&#8239;: aucune n’est tout à fait identique à sa voisine.</p>',
        care: '<p>Rangez-le à plat, dans son compartiment, pour que les palmes ne s’accrochent pas entre elles.</p>'
      },
      with: ['chevaliere-heritage', 'collier-fil-d-or']
    },
    {
      handle: 'ecrin-voyage', name: 'Écrin voyage', type: 'ecrin', typeLabel: 'Écrin', stone: 'sans', price: 4500,
      added: '2026-05-05', rank: 7, lead: 'stock', css: true,
      tagline: 'Quatre pièces, un cuir qui se patine.',
      short: 'Écrin en cuir tanné végétal pour 4 pièces.',
      img: { alt: 'Écrin voyage en cuir, couture sellier' },
      gallery: [
        { kind: 'css', label: 'Fermé' },
        { kind: 'css', open: true, label: 'Ouvert' }
      ],
      options: [
        { name: 'Coloris', key: 'coloris', type: 'leather', values: ['Sable', 'Nuit'] }
      ],
      acc: {
        details: '<ul><li>11&nbsp;×&nbsp;8&nbsp;×&nbsp;3,5&nbsp;cm</li><li>4 compartiments, dont un rouleau à bagues</li><li>Fermeture pression aimantée</li></ul>',
        mat: '<p>Cuir de veau tanné végétal, doublure en suédine. Couture sellier au fil de lin ciré, faite à la main.</p>',
        care: '<p>Une noisette de baume incolore deux fois par an. Le cuir fonce à la lumière&#8239;: c’est sa patine.</p>'
      },
      with: ['collier-fil-d-or', 'creoles-lune']
    }
  ];
  /* Les trois temps de fabrication d'une pièce faite à la commande (fiche produit et accueil) */
  var fabrication = [
    { nom: 'Fonte', texte: 'L’or recyclé 18&nbsp;k est coulé en lingot, puis laminé à l’épaisseur voulue.', de: 1, a: 5 },
    { nom: 'Façonnage', texte: 'Mise en forme, martelage ou sertissage à l’établi, à la main.', de: 6, a: 16 },
    { nom: 'Poinçon &amp; écrin', texte: 'Contrôle à la Garantie de Paris, polissage, gravure, mise en écrin.', de: 17, a: 21 }
  ];
  products.forEach(function (p) { p.acc.ship = SHARED_ACC.ship; });
  return {
    imgPath: IMG,
    freeExpress: 80000,
    expressPrice: 2500,
    upsellHandle: 'ecrin-voyage',
    fabrication: fabrication,
    products: products,
    get: function (h) { for (var i = 0; i < products.length; i++) if (products[i].handle === h) return products[i]; return null; }
  };
})();
