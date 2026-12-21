/* Gazouille, catalogue (chargé en <script> pour fonctionner aussi en file://).
   Prix en centimes. Le rendu se fait côté client avec un seul template, comme un section Liquid. */
(function () {
  'use strict';
  var PACKS = [
    { id: 'p6', label: 'Pack 6', cans: 6, price: 1490 },
    { id: 'p12', label: 'Pack 12', cans: 12, price: 2790 },
    { id: 'p24', label: 'Pack 24', cans: 24, price: 5040, badge: 'le + malin' }
  ];

  var commonAccordions = {
    conservation:
      '<p>À conserver au frais et à l’abri de la lumière. Meilleure entre 4 et 6 °C · compte 2 h au frigo, ou 15 min au congélateur si l’apéro a commencé sans toi.</p>' +
      '<p>À consommer de préférence avant la date imprimée sous la canette (12 mois). Une fois ouverte, elle se boit dans la journée\u00a0: les bulles n’attendent personne.</p>' +
      '<p><strong>Consigne&nbsp;:</strong> nos canettes sont en aluminium recyclé à 70&nbsp;% et recyclables à l’infini. Pas de consigne en France pour l’instant\u00a0: direction le bac jaune, sans les écraser (le tri optique les reconnaît mieux entières).</p>',
    livraison:
      '<p><strong>Livraison&nbsp;:</strong> 4,90&nbsp;€ en point relais ou à domicile, offerte dès 39&nbsp;€. Commande passée avant 13 h un jour ouvré = expédiée le jour même, livrée le surlendemain.</p>' +
      '<p id="retours"><strong>Retours&nbsp;:</strong> pas convaincu\u202f? On te rembourse ton premier pack, même entamé, dans les 30 jours. Écris-nous, on t’envoie une étiquette de retour prépayée, ou on te dit de le garder pour tes potes.</p>' +
      '<p><strong>Abonnement&nbsp;:</strong> sans engagement. Tu changes de goût, décales ou annules en deux clics depuis le lien de ton e-mail, jusqu’à 3 jours avant l’envoi.</p>'
  };

  function nutrition(kcal, sugar, carbs, salt) {
    // valeurs pour 100 ml, la canette fait 33 cl
    var k = function (v) { return Math.round(v * 10) / 10; };
    return {
      kcal: kcal, sugar: sugar,
      rows: [
        ['Énergie', Math.round(kcal / 3.3 * 4.184) + ' kJ / ' + k(kcal / 3.3).toString().replace('.', ',') + ' kcal', Math.round(kcal * 4.184) + ' kJ / ' + kcal + ' kcal'],
        ['Matières grasses', '0 g', '0 g'],
        ['Glucides', k(carbs / 3.3).toString().replace('.', ',') + ' g', carbs.toString().replace('.', ',') + ' g'],
        ['dont sucres', k(sugar / 3.3).toString().replace('.', ',') + ' g', sugar.toString().replace('.', ',') + ' g'],
        ['Protéines', '0 g', '0 g'],
        ['Sel', '0,01 g', '0,03 g']
      ]
    };
  }

  var products = [
    {
      handle: 'framboise', type: 'flavor', name: 'Framboise-Hibiscus', short: 'Framboise',
      color: '#FF5C8D', accent: '#FFD6E3', photoBg: '#F13B76',
      tagline: 'Acidulé et floral, d’un rose profond 100\u00a0% naturel.',
      notes: ['Acidulé', 'Floral', 'Rose profond'],
      mood: 'Pour les apéros qui finissent en karaoké.',
      description: 'Du jus de framboise, une infusion d’hibiscus bio et un trait de citron. Le rose vient des fleurs, pas d’un colorant. Ça pique juste ce qu’il faut, puis ça s’adoucit.',
      image: 'p-framboise', heroPos: '56% 21%', momentPos: '39% 45%',
      sugar: 4, kcal: 19, caffeine: 0, popularity: 98, added: '2025-03-01',
      ingredients: 'Eau gazéifiée, jus de framboise à base de concentré (12\u00a0%), infusion de fleurs d’hibiscus* (4\u00a0%), jus de citron, arôme naturel de framboise. *Issu de l’agriculture biologique.',
      nutrition: nutrition(19, 4, 4.4),
      packs: PACKS, subscription: true,
      highlight: 'Le chouchou de la bande'
    },
    {
      handle: 'yuzu', type: 'flavor', name: 'Yuzu-Gingembre', short: 'Yuzu',
      color: '#FFD23F', accent: '#FFF3B8', photoBg: '#F8C20A',
      tagline: 'Zesté et piquant, avec une pointe de chaleur en fin de gorgée.',
      notes: ['Zesté', 'Piquant', 'Avec un trait de maté'],
      mood: 'Pour le coup de mou de 16 h.',
      description: 'Du yuzu du Japon, du gingembre frais râpé et un trait de maté pour le réveil. C’est le seul goût de la gamme avec de la caféine\u00a0: environ un tiers d’espresso.',
      image: 'p-yuzu', heroPos: '58% 43%', momentPos: '50% 27%',
      sugar: 4, kcal: 18, caffeine: 30, popularity: 91, added: '2025-03-01',
      ingredients: 'Eau gazéifiée, jus de yuzu (6\u00a0%), jus de pomme à base de concentré, extrait de gingembre frais (1,5\u00a0%), infusion de maté* (caféine\u00a0: 30 mg par canette), arôme naturel. *Issu de l’agriculture biologique.',
      nutrition: nutrition(18, 4, 4.2),
      packs: PACKS, subscription: true,
      highlight: 'Le réveil en canette'
    },
    {
      handle: 'concombre', type: 'flavor', name: 'Concombre-Menthe', short: 'Concombre',
      color: '#3DDC97', accent: '#C9F7E2', photoBg: '#9ADBB3',
      tagline: 'Le plus désaltérant de la bande, frais comme un matin d’été.',
      notes: ['Frais', 'Herbacé', 'Ultra désaltérant'],
      mood: 'Pour après le vélo, la course ou le déménagement.',
      description: 'Du concombre pressé à froid, de la menthe poivrée et un zeste de citron vert. Le moins sucré de la gamme, avec 3 g par canette, et pourtant le plus gourmand en fraîcheur.',
      image: 'p-concombre', heroPos: '50% 48%', momentPos: '50% 55%',
      sugar: 3, kcal: 15, caffeine: 0, popularity: 86, added: '2025-06-15',
      ingredients: 'Eau gazéifiée, jus de concombre pressé à froid (10\u00a0%), jus de pomme à base de concentré, infusion de menthe poivrée* (2\u00a0%), jus de citron vert, arôme naturel. *Issu de l’agriculture biologique.',
      nutrition: nutrition(15, 3, 3.4),
      packs: PACKS, subscription: true,
      highlight: 'Le plus désaltérant'
    },
    {
      handle: 'myrtille', type: 'flavor', name: 'Myrtille-Lavande', short: 'Myrtille',
      color: '#8A7BFF', accent: '#D9D4FF', photoBg: '#7833CE',
      tagline: 'Fruité et doux, avec une touche de lavande de Provence.',
      notes: ['Fruité', 'Doux', 'Lavande de Provence'],
      mood: 'Pour les soirées plaid et série.',
      description: 'De la myrtille sauvage, une infusion de lavande de Provence et une pointe de cassis. Doux sans être sirupeux, avec une finale florale qui reste en bouche.',
      image: 'p-myrtille', heroPos: '66% 78%', momentPos: '54% 57%',
      sugar: 4, kcal: 20, caffeine: 0, popularity: 79, added: '2026-10-01',
      isNew: true,
      ingredients: 'Eau gazéifiée, jus de myrtille sauvage à base de concentré (10\u00a0%), jus de cassis (2\u00a0%), infusion de fleurs de lavande* (0,5\u00a0%), jus de citron, arôme naturel. *Issu de l’agriculture biologique.',
      nutrition: nutrition(20, 4, 4.6),
      packs: PACKS, subscription: true,
      highlight: 'Nouveau goût'
    },
    {
      handle: 'decouverte', type: 'bundle', name: 'Pack découverte', short: 'Découverte',
      color: '#FFD23F', accent: '#FFF3B8', photoBg: '#F9EAD5',
      tagline: 'Deux canettes de chaque goût pour trouver ton préféré, sans t’engager.',
      notes: ['8 canettes', '4 goûts', 'Idéal pour tester'],
      description: 'Le meilleur moyen de rencontrer toute la bande\u00a0: 2 Framboise-Hibiscus, 2 Yuzu-Gingembre, 2 Concombre-Menthe et 2 Myrtille-Lavande. Ensuite, tu sauras quoi mettre dans ta box.',
      image: 'bundle',
      sugar: 4, kcal: 18, caffeine: 30, popularity: 95, added: '2025-03-01',
      ingredients: 'Contient les 4 goûts de la gamme. Seule Yuzu-Gingembre contient de la caféine (maté, 30 mg par canette). Détail des ingrédients sur chaque fiche goût.',
      nutrition: nutrition(18, 4, 4.2),
      packs: [{ id: 'p8', label: '8 canettes', cans: 8, price: 1900 }],
      subscription: false,
      highlight: 'Pas sûr\u202f? Commence ici'
    },
    {
      handle: 'box', type: 'box', name: 'Box à composer', short: 'Box',
      color: '#3DDC97', accent: '#FFF6E9', photoBg: '#F9EAD5',
      tagline: 'Ton mix, tes règles. 12 ou 24 canettes, -15\u00a0% en abonnement.',
      notes: ['12 ou 24 canettes', 'Mix libre', '-15\u00a0% en abonnement'],
      description: 'Choisis canette par canette. Tout framboise\u202f? Moitié yuzu, moitié concombre\u202f? Personne ne juge. La box se ferme quand elle est pleine.',
      image: 'bundle',
      sugar: 4, kcal: 18, caffeine: 30, popularity: 93, added: '2025-09-01',
      ingredients: 'Selon ton mix. Seule Yuzu-Gingembre contient de la caféine (maté, 30 mg par canette).',
      nutrition: nutrition(18, 4, 4.2),
      packs: [
        { id: 'b12', label: 'Box 12', cans: 12, price: 2790 },
        { id: 'b24', label: 'Box 24', cans: 24, price: 5040, badge: 'le + malin' }
      ],
      subscription: true,
      highlight: 'Le cœur de la maison'
    }
  ];

  window.GZ = {
    products: products,
    flavors: products.filter(function (p) { return p.type === 'flavor'; }),
    get: function (h) { for (var i = 0; i < products.length; i++) if (products[i].handle === h) return products[i]; return null; },
    canPrice: 1490 / 6,     // prix à la canette dans le plus petit pack vendu (pack 6, 14,90 €), sert de référence au comparatif
    subDiscount: 0.15,
    freeShipping: 3900,
    mysteryTier: 5500,
    shippingCost: 490,
    cutoffHour: 13
  };
})();
