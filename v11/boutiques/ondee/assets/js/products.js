/* Ondée, catalogue (chargé en <script> pour fonctionner aussi en file://).
   Prix en centimes, comme l'API Shopify. */
window.ONDEE_PRODUCTS = [
  {
    handle: 'huile-lactee',
    keys: [{ n: 'Huile de tournesol', pc: '48 %', r: 'Dissout sans décaper', c: '#E3C988' }, { n: 'Huile d’avoine', pc: '12 %', r: 'Apaise et protège', c: '#D9B98A' }, { n: 'Vitamine E', pc: '0,5 %', r: 'Préserve la formule', c: '#A3AE95' }],
    name: 'Huile Lactée',
    kind: 'Démaquillant',
    tagline: 'L’huile qui se change en lait au contact de l’eau.',
    texture: 'huile soyeuse → lait',
    color: '#E7CF9C',
    image: 'p-huile',
    alt: 'Flacon de verre dépoli rempli d’une huile dorée, posé sur un bloc de travertin dans la lumière du matin',
    needs: ['Apaiser'],
    skin: ['Sensible', 'Sèche', 'Mixte'],
    moments: ['Matin', 'Soir'],
    format: 'Soin',
    popularity: 2,
    added: '2026-03-02',
    subscribable: true,
    variants: [
      { id: '50', label: '50 ml', ml: 50, price: 3400 },
      { id: '100', label: '100 ml', ml: 100, price: 5800 }
    ],
    forSkin: 'toutes les peaux, même réactives',
    benefits: [
      'Dissout le maquillage, l’écran solaire et la pollution sans frotter.',
      'Émulsionne en un lait fluide qui se rince sans film gras.',
      'Laisse la peau souple, jamais tiraillée, dès le premier rinçage.'
    ],
    inci: '<strong>Helianthus Annuus Seed Oil</strong>, Polyglyceryl-4 Oleate, <strong>Avena Sativa Kernel Oil</strong>, Caprylic/Capric Triglyceride, <strong>Avena Sativa Kernel Extract</strong>, Tocopherol, Parfum (huiles essentielles), Linalool.',
    usage: 'Sur visage sec, masser une à deux pressions du bout des doigts pendant 30 secondes. Mouiller les mains, masser encore\u202f: l’huile devient lait. Rincer à l’eau tiède.',
    natural: '99\u202f%',
    next: 'serum-rosee'
  },
  {
    handle: 'serum-rosee',
    keys: [{ n: 'Eau de rose de Damas', pc: '62 %', r: 'Apaise les rougeurs', c: '#E79AA0' }, { n: 'Acide hyaluronique végétal', pc: '1,2 %', r: 'Repulpe et désaltère', c: '#8DB6B6' }, { n: 'Extrait d’avoine', pc: '2 %', r: 'Renforce la barrière', c: '#E3C988' }],
    name: 'Sérum Rosée',
    kind: 'Sérum hydratant',
    tagline: 'Un gel frais à l’eau de rose, que la peau boit comme une pluie fine.',
    texture: 'gel aqueux',
    color: '#EBC3BA',
    image: 'p-serum',
    alt: 'Flacon compte-gouttes en verre ambré près d’un pétale de rose et d’une pipette, sur une pierre claire',
    needs: ['Hydrater', 'Éclat'],
    skin: ['Sensible', 'Mixte', 'Sèche'],
    moments: ['Matin', 'Soir', 'Après-bain'],
    format: 'Soin',
    popularity: 1,
    added: '2026-09-15',
    subscribable: true,
    variants: [
      { id: '30', label: '30 ml', ml: 30, price: 3200 },
      { id: '50', label: '50 ml', ml: 50, price: 4600 }
    ],
    forSkin: 'peau sensible, déshydratée',
    benefits: [
      'Repulpe et désaltère grâce à l’acide hyaluronique végétal (issu de fermentation).',
      'L’eau de rose de Damas apaise les rougeurs passagères.',
      'Se superpose sans coller, idéal sous l’huile ou le baume.'
    ],
    inci: '<strong>Rosa Damascena Flower Water</strong>, Aqua, Glycerin, <strong>Sodium Hyaluronate</strong>, <strong>Avena Sativa Kernel Extract</strong>, Xanthan Gum, Sodium Levulinate, Sodium Anisate, Citric Acid.',
    usage: 'Matin et soir, déposer trois gouttes dans le creux de la main, réchauffer puis presser doucement sur le visage et le cou encore humides.',
    natural: '98\u202f%',
    next: 'baume-nuit'
  },
  {
    handle: 'baume-nuit',
    keys: [{ n: 'Beurre de karité', pc: '34 %', r: 'Nourrit en profondeur', c: '#E8D5B0' }, { n: 'Camomille romaine', pc: '3 %', r: 'Calme l’inconfort', c: '#EFCB55' }, { n: 'Argile rose', pc: '1,5 %', r: 'Toucher velouté', c: '#D98A70' }],
    name: 'Baume Nuit',
    kind: 'Baume visage',
    tagline: 'Camomille et karité fondent en une seconde peau pour la nuit.',
    texture: 'baume fondant',
    color: '#EFE2CC',
    image: 'p-baume',
    alt: 'Pot de verre dépoli ouvert sur un baume crème, couvercle rosé posé contre lui, fleurs de camomille séchées',
    needs: ['Nuit', 'Apaiser'],
    skin: ['Sèche', 'Sensible'],
    moments: ['Soir', 'Après-bain'],
    format: 'Soin',
    popularity: 3,
    added: '2025-11-20',
    subscribable: true,
    variants: [
      { id: '50', label: '50 ml', ml: 50, price: 3800 }
    ],
    forSkin: 'peau sèche, sensible',
    benefits: [
      'Nourrit en profondeur grâce au beurre de karité équitable du Burkina Faso.',
      'La camomille romaine de la Drôme calme les sensations d’inconfort.',
      'Fond au contact de la peau, sans effet gras au réveil.'
    ],
    inci: '<strong>Butyrospermum Parkii Butter</strong>, Caprylic/Capric Triglyceride, <strong>Chamaemelum Nobile Flower Extract</strong>, Simmondsia Chinensis Seed Oil, Euphorbia Cerifera Cera, <strong>Avena Sativa Kernel Oil</strong>, <strong>Kaolin</strong>, <strong>Illite</strong>, Tocopherol, Bisabolol.',
    usage: 'Le soir, prélever une noisette, la fondre entre les paumes puis l’appliquer par pressions sur le visage. Insister sur les zones qui tiraillent.',
    natural: '100\u202f%',
    next: 'brume-ondee'
  },
  {
    handle: 'brume-ondee',
    keys: [{ n: 'Eau de fleur d’oranger', pc: '85 %', r: 'Rafraîchit, parfume', c: '#F2E3C0' }, { n: 'Jus d’aloe vera', pc: '8 %', r: 'Hydrate', c: '#A3AE95' }, { n: 'Glycérine végétale', pc: '4 %', r: 'Retient l’eau', c: '#8DB6B6' }],
    name: 'Brume Ondée',
    kind: 'Brume corps & visage',
    tagline: 'Fleur d’oranger distillée, à vaporiser sur la peau encore tiède.',
    texture: 'eau florale',
    color: '#E6E4DC',
    image: 'p-brume',
    alt: 'Flacon vaporisateur en verre dépoli au bouchon rosé, une fine brume s’en échappe, branche de fleur d’oranger',
    needs: ['Corps', 'Hydrater'],
    skin: ['Sensible', 'Sèche', 'Mixte'],
    moments: ['Après-bain', 'Matin'],
    format: 'Soin',
    popularity: 4,
    added: '2026-06-01',
    subscribable: true,
    variants: [
      { id: '100', label: '100 ml', ml: 100, price: 2400 }
    ],
    forSkin: 'toutes les peaux',
    benefits: [
      'Rafraîchit et prépare la peau à recevoir les soins suivants.',
      'L’eau florale de fleur d’oranger laisse un sillage léger, sans alcool.',
      'Fixe le maquillage et réveille la peau en cours de journée.'
    ],
    inci: '<strong>Citrus Aurantium Amara Flower Water</strong>, Glycerin, <strong>Aloe Barbadensis Leaf Juice</strong>, Sodium Levulinate, Sodium Anisate, Lactic Acid.',
    usage: 'Après le bain, vaporiser à 20 cm du visage et du corps, yeux fermés. Laisser sécher à l’air libre ou presser avec les paumes.',
    natural: '100\u202f%',
    next: 'huile-lactee'
  },
  {
    handle: 'coffret-matin',
    keys: [{ n: 'Huile Lactée', pc: '50 ml', r: 'Étape 1 · démaquiller', c: '#E3C988' }, { n: 'Sérum Rosée', pc: '30 ml', r: 'Étape 2 · hydrater', c: '#E79AA0' }, { n: 'Brume Ondée', pc: '100 ml', r: 'Étape 3 · sceller', c: '#8DB6B6' }],
    name: 'Coffret Rituel du Matin',
    kind: 'Coffret',
    tagline: 'Huile, sérum et brume\u202f: les trois gestes du matin, réunis.',
    texture: 'trois textures',
    color: '#D9B8A3',
    image: 'hero',
    imagePos: '66% 50%',
    alt: 'Flacons d’huile, de sérum et de brume sur un bloc de travertin au bord de l’eau, linge de lin et camomille',
    needs: ['Hydrater', 'Éclat', 'Apaiser'],
    skin: ['Sensible', 'Sèche', 'Mixte'],
    moments: ['Matin'],
    format: 'Coffret',
    popularity: 5,
    added: '2026-10-28',
    subscribable: false,
    compareAt: 9000,
    variants: [
      { id: 'lin', label: 'Avec trousse en lin', price: 8100 }
    ],
    contents: 'Huile Lactée 50 ml · Sérum Rosée 30 ml · Brume Ondée 100 ml',
    forSkin: 'toutes les peaux, idéal à offrir',
    benefits: [
      'Les trois formats pleine taille, soit 9\u202f€ d’économie sur l’achat séparé.',
      'Trousse en lin lavé, cousue dans un atelier d’insertion à Valence.',
      'Une carte rituel illustrée détaille chaque geste.'
    ],
    inci: 'Voir chaque soin\u202f: Huile Lactée, Sérum Rosée, Brume Ondée. Listes complètes imprimées dans le coffret.',
    usage: 'Le matin\u202f: Huile Lactée émulsionnée à l’eau, Sérum Rosée pressé sur peau humide, Brume Ondée pour sceller. Quatre minutes, pas une de plus.',
    natural: '99\u202f%',
    next: 'baume-nuit'
  },
  {
    handle: 'carte-rituel',
    keys: [{ n: '30\u202f€', pc: 'la brume', r: 'Brume Ondée, 24\u202f€', c: '#E79AA0' }, { n: '50\u202f€', pc: '1 soin', r: 'Un soin en 50 ml, au choix', c: '#8DB6B6' }, { n: '80\u202f€', pc: 'le coffret', r: 'Le matin complet, à 1\u202f€ près', c: '#D98A70' }],
    name: 'Carte rituel',
    kind: 'Carte cadeau',
    tagline: 'Offrez un rituel, laissez-lui choisir les gestes.',
    texture: 'papier grainé',
    color: '#E6E4DC',
    image: null,
    alt: '',
    needs: [],
    skin: [],
    moments: [],
    format: 'Carte cadeau',
    popularity: 6,
    added: '2026-11-10',
    subscribable: false,
    variants: [
      { id: '30', label: '30\u202f€', price: 3000 },
      { id: '50', label: '50\u202f€', price: 5000 },
      { id: '80', label: '80\u202f€', price: 8000 }
    ],
    forSkin: 'toutes les personnes qui méritent une pause',
    benefits: [
      'Envoyée par e-mail à la date de votre choix, avec un mot personnalisé.',
      'Valable un an sur toute la boutique, en une ou plusieurs fois.',
      'Utilisable sur les soins, les coffrets et la recharge de consigne.'
    ],
    inci: 'Sans ingrédient, mais avec une vague embossée et beaucoup d’attention.',
    usage: 'Choisissez un montant, ajoutez un message au panier\u202f: la carte part par e-mail en quelques minutes.',
    natural: '',
    next: 'coffret-matin',
    digital: true
  }
];

window.ONDEE_RITUALS = {
  matin: {
    label: 'Matin', of: 'du matin', duration: '4 min',
    intro: 'Réveiller la peau sans la brusquer.',
    steps: [
      { handle: 'huile-lactee', variant: '50', gesture: 'Masser sur peau sèche, puis émulsionner à l’eau tiède.' },
      { handle: 'serum-rosee', variant: '30', gesture: 'Trois gouttes, pressées sur la peau encore humide.' },
      { handle: 'brume-ondee', variant: '100', gesture: 'Vaporiser à 20 cm et laisser sécher à l’air.' }
    ]
  },
  soir: {
    label: 'Soir', of: 'du soir', duration: '6 min',
    intro: 'Défaire la journée, couche après couche.',
    steps: [
      { handle: 'huile-lactee', variant: '50', gesture: 'Dissoudre maquillage et écran solaire, rincer.' },
      { handle: 'serum-rosee', variant: '30', gesture: 'Presser le sérum du centre vers l’extérieur.' },
      { handle: 'baume-nuit', variant: '50', gesture: 'Fondre une noisette entre les paumes, déposer.' }
    ]
  },
  'apres-bain': {
    label: 'Après-bain', of: 'après-bain', duration: '3 min',
    intro: 'Garder la chaleur et l’eau sur la peau.',
    steps: [
      { handle: 'brume-ondee', variant: '100', gesture: 'Vaporiser sur la peau encore tiède, visage et corps.' },
      { handle: 'serum-rosee', variant: '30', gesture: 'Trois gouttes sur le visage et le cou.' },
      { handle: 'baume-nuit', variant: '50', gesture: 'Insister sur les coudes, les mains, les talons.' }
    ]
  }
};
