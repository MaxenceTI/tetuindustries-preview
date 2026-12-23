/* Ouvrée, données de la maquette (marque fictive) */
(function (w) {
  'use strict';
  var NN = '\u202f';
  var NB = '\u00a0';

  /* Les pièces sont dessinées à leurs vraies cotes (assets/img/dessins, générés par un script).
     Une seule photographie : le tournage, CC0 (voir assets/img/credits.json). */
  var IMAGES = {
    tournage:  { alt: 'Mains couvertes de terre qui centrent une motte sur le tour, en noir et blanc', w: 800, h: 1000, widths: [480, 800, 1280], avif: [] },
    'bols-ligne-claire': { svg: true, alt: 'Dessin à l’échelle des trois bols gigognes, émail vert, diamètres 16, 13 et 10\u00a0cm', w: 800, h: 1000 },
    'assiette-lisiere': { svg: true, alt: 'Dessin à l’échelle de l’assiette, vue de dessus et de profil, 24\u00a0cm de diamètre', w: 800, h: 1000 },
    'tasse-bolee': { svg: true, alt: 'Dessin à l’échelle de la tasse, émail clair, pied trempé brun, 9\u00a0cm de diamètre', w: 800, h: 1000 },
    'vase-galet': { svg: true, alt: 'Dessin à l’échelle du vase galet blanc avec une tige, 16\u00a0cm de haut', w: 800, h: 1000 },
    'vase-colonne': { svg: true, alt: 'Dessin à l’échelle du soliflore colonne, émail piqué, 22\u00a0cm de haut', w: 800, h: 1000 },
    'nappe-toile-brute': { svg: true, alt: 'Dessin de la nappe en lin pliée, 170 × 250\u00a0cm dépliée', w: 800, h: 1000 },
    'serviettes-jour': { svg: true, alt: 'Dessin des quatre serviettes de lin prune pliées, 45 × 45\u00a0cm', w: 800, h: 1000 },
    'plat-courbe': { svg: true, alt: 'Dessin à l’échelle du plat sombre, vue de dessus et de profil, 32\u00a0cm de diamètre', w: 800, h: 1000 },
    'la-table': { svg: true, alt: 'Assiette, bol et vase dessinés côte à côte à la même échelle', w: 800, h: 640 },
    'la-cuisine': { svg: true, alt: 'Plat et tasse dessinés côte à côte à la même échelle', w: 800, h: 640 },
    'la-chambre': { svg: true, alt: 'Soliflore et vase galet dessinés côte à côte à la même échelle', w: 800, h: 640 }
  };

  var ARTISANS = {
    ceramique: {
      id: 'ceramique',
      name: 'L’atelier terre',
      role: 'Céramique',
      place: 'Puisaye',
      text: 'Les pièces sont tournées dans le grès de Puisaye, séchées, émaillées puis cuites à 1\u202f280\u00a0°C. Chaque émail réagit un peu autrement\u202f: c’est voulu.'
    },
    lin: {
      id: 'lin',
      name: 'L’atelier toile',
      role: 'Linge de lin',
      place: 'Perche',
      text: 'Le lin est tissé puis lavé pour qu’il tombe déjà souple sur la table. Les ourlets sont faits à la main.'
    }
  };

  var PRODUCTS = [
    { handle: 'bols-ligne-claire', name: 'Bols Ligne claire', tagline: 'Trois bols gigognes, émail vert profond.', price: 8900, room: 'table', matter: 'gres', artisan: 'ceramique', img: 'bols-ligne-claire', gallery: ['bols-ligne-claire', 'tournage'], dims: { kind: 'bowl', d: 16, h: 8 }, unique: true, set: ['assiette-lisiere', 'vase-galet', 'serviettes-jour'], desc: 'Trois bols gigognes en grès, tournés puis émaillés. Le vert varie d’une pièce à l’autre\u202f: ce n’est pas un défaut, c’est la cuisson.', composition: 'Grès émaillé.' },
    { handle: 'assiette-lisiere', name: 'Assiette Lisière', tagline: 'Le bord irrégulier de la main qui l’a tournée.', price: 4200, room: 'table', matter: 'gres', artisan: 'ceramique', img: 'assiette-lisiere', gallery: ['assiette-lisiere', 'tournage'], dims: { kind: 'plate', d: 24, h: 2.5 }, unique: true, set: ['bols-ligne-claire', 'tasse-bolee', 'serviettes-jour'], desc: 'Assiette à dîner en grès, diamètre d’environ 24 cm. Le bord n’est pas parfaitement rond\u202f: chaque pièce est un peu différente.', composition: 'Grès émaillé.' },
    { handle: 'tasse-bolee', name: 'Tasse Bolée', tagline: 'Une anse franche, un fond qui tient au chaud.', price: 2800, room: 'cuisine', matter: 'gres', artisan: 'ceramique', img: 'tasse-bolee', gallery: ['tasse-bolee', 'tournage'], dims: { kind: 'cup', d: 9, h: 8, vol: 22 }, unique: true, set: ['vase-galet', 'assiette-lisiere'], desc: 'Tasse en grès, environ 22 cl. L’émail bicolore change légèrement d’une fournée à l’autre.', composition: 'Grès émaillé.' },
    { handle: 'vase-galet', name: 'Vase Galet', tagline: 'Une branche, pas plus.', price: 7600, room: 'table', matter: 'gres', artisan: 'ceramique', img: 'vase-galet', gallery: ['vase-galet', 'tournage'], dims: { kind: 'vase', d: 10, h: 16 }, unique: true, set: ['tasse-bolee', 'bols-ligne-claire'], desc: 'Vase en grès blanc, en forme de galet, pour une branche d’eucalyptus ou une tige seule.', composition: 'Grès émaillé.' },
    { handle: 'vase-colonne', name: 'Vase Colonne', tagline: 'Un soliflore, ou trois, sur une commode.', price: 6400, room: 'chambre', matter: 'gres', artisan: 'ceramique', img: 'vase-colonne', gallery: ['vase-colonne', 'tournage'], dims: { kind: 'vase', d: 8, h: 22 }, unique: true, set: [], desc: 'Soliflore en grès, émail piqué, à poser seul ou en petit groupe.', composition: 'Grès émaillé.' },
    { handle: 'nappe-toile-brute', name: 'Nappe Toile brute', tagline: 'Du lin déjà lavé, qui tombe tout de suite.', price: 12000, room: 'table', matter: 'lin', artisan: 'lin', img: 'nappe-toile-brute', gallery: ['nappe-toile-brute'], dims: { kind: 'cloth', w: 170, h: 250 }, unique: false, variants: [{ k: 'format', opts: ['170 × 250 cm', '170 × 300 cm'] }], set: ['serviettes-jour', 'assiette-lisiere'], desc: 'Nappe en lin lavé, ourlets à la main. Elle se patine avec les repas.', composition: 'Lin lavé.' },
    { handle: 'serviettes-jour', name: 'Serviettes Jour', tagline: 'Un lot de quatre, même toile que la nappe.', price: 4800, room: 'table', matter: 'lin', artisan: 'lin', img: 'serviettes-jour', gallery: ['serviettes-jour'], dims: { kind: 'cloth', w: 45, h: 45 }, unique: false, set: ['nappe-toile-brute', 'assiette-lisiere'], desc: 'Lot de quatre serviettes en lin lavé, 45 × 45 cm.', composition: 'Lin lavé.' },
    { handle: 'plat-courbe', name: 'Plat Courbe', tagline: 'Le plat du milieu de table, un peu creux.', price: 9500, room: 'cuisine', matter: 'gres', artisan: 'ceramique', img: 'plat-courbe', gallery: ['plat-courbe', 'tournage'], dims: { kind: 'plate', d: 32, h: 4 }, unique: true, set: ['bols-ligne-claire', 'assiette-lisiere'], desc: 'Plat de service en grès, légèrement creux, pour un rôti ou un tas de légumes.', composition: 'Grès émaillé.' }
  ];

  var SHIP = { fee: 690, freeFrom: 12000, returnsDays: 30 };

  function money(cents) {
    var n = (cents / 100).toFixed(2).replace('.', ',').replace(',00', '');
    return n + NB + '€';
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function byHandle(h) {
    for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].handle === h) return PRODUCTS[i];
    return null;
  }
  function picture(name, opts) {
    opts = opts || {};
    var info = IMAGES[name];
    if (!info) return '';
    var alt = opts.alt || info.alt;
    if (info.svg) {
      return '<picture><img src="assets/img/dessins/' + name + '.svg" width="' + info.w + '" height="' + info.h + '" alt="' + esc(alt) + '"' + (opts.cls ? ' class="' + opts.cls + '"' : '') + (opts.style ? ' style="' + opts.style + '"' : '') + (opts.eager ? ' fetchpriority="high" decoding="async"' : ' loading="lazy" decoding="async"') + '></picture>';
    }
    var widths = info.widths;
    var sizes = opts.sizes || '(min-width: 900px) 40vw, 100vw';
    var eager = !!opts.eager;
    var cls = opts.cls ? ' class="' + opts.cls + '"' : '';
    var style = opts.style ? ' style="' + opts.style + '"' : '';
    var fetchp = eager ? ' fetchpriority="high"' : '';
    var loading = eager ? ' decoding="async"' : ' loading="lazy" decoding="async"';
    var defW = widths.filter(function (x) { return x <= (opts.w || 800); }).pop() || widths[0];
    var defH = Math.round(info.h * defW / info.w);
    function srcset(ext) {
      return widths.map(function (w) { return 'assets/img/' + name + '-' + w + '.' + ext + ' ' + w + 'w'; }).join(', ');
    }
    var avif = (info.avif && info.avif.length)
      ? '<source type="image/avif" srcset="' + info.avif.map(function (w) { return 'assets/img/' + name + '-' + w + '.avif ' + w + 'w'; }).join(', ') + '" sizes="' + sizes + '">'
      : '';
    return '<picture>' + avif +
      '<source type="image/webp" srcset="' + srcset('webp') + '" sizes="' + sizes + '">' +
      '<img src="assets/img/' + name + '-' + defW + '.webp" width="' + defW + '" height="' + defH + '" alt="' + esc(alt) + '"' + cls + style + fetchp + loading + '>' +
      '</picture>';
  }

  w.Ouvree = w.Ouvree || {};
  w.Ouvree.DATA = { IMAGES: IMAGES, ARTISANS: ARTISANS, PRODUCTS: PRODUCTS, SHIP: SHIP, NN: NN, NB: NB, VISUELS_GENERES: false };
  w.Ouvree.money = money;
  w.Ouvree.esc = esc;
  w.Ouvree.byHandle = byHandle;
  w.Ouvree.picture = picture;
})(window);
