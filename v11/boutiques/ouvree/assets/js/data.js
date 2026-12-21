/* Ouvrée, données de la maquette (marque fictive) */
(function (w) {
  'use strict';
  var NN = '\u202f';
  var NB = '\u00a0';

  var IMAGES = {
    hero:      { alt: 'Nature morte\u202f: vase en céramique, tasse et linge de table sur une nappe de lin cru', w: 800, h: 1200, widths: [480, 800, 1280, 1600], avif: [800, 1280] },
    bowls:     { alt: 'Service de bols verts émaillés, assiette mouchetée, tasse et pichet posés sur un drap de lin', w: 800, h: 1200, widths: [480, 800, 1280], avif: [800, 1280] },
    plates:    { alt: 'Assiettes carrées en grès empilées, bol et serviette de lin roulée dans un rond de cuir', w: 800, h: 638, widths: [480, 800, 1280], avif: [800, 1280] },
    workshop:  { alt: 'Bol en terre encore cru, posé sur une plaque dans un atelier de céramique', w: 800, h: 1199, widths: [480, 800, 1280, 1600], avif: [800, 1280] },
    table:     { alt: 'Table dressée\u202f: plat sombre, bol en grès, serviette de lin et bougies', w: 800, h: 1198, widths: [480, 800, 1280, 1600], avif: [800, 1280] },
    mug:       { alt: 'Tasse en grès bicolore posée sur un linge de lin, feuilles d’automne en décor', w: 800, h: 1186, widths: [480, 800, 1280], avif: [] },
    pots:      { alt: 'Pile d’assiettes en grès irrégulier et bols bleu pâle sur une étagère de bois', w: 800, h: 533, widths: [480, 800, 1280], avif: [] },
    clay:      { alt: 'Trois soliflores en grès clair, émail piqué, devant un fond sombre', w: 800, h: 533, widths: [480, 800, 1280], avif: [] },
    vase:      { alt: 'Petit vase blanc, une branche d’eucalyptus, sur une table laquée', w: 800, h: 1200, widths: [480, 800, 1280], avif: [] },
    bols:      { alt: 'Trois bols gigognes en grès émaillé vert, posés sur un drap de lin', w: 704, h: 880, widths: [480, 704], avif: [] },
    serviettes: { alt: 'Serviette de lin prune glissée dans un rond de cuir, à côté d’une assiette en grès', w: 654, h: 817, widths: [480, 654], avif: [] },
    tasse:     { alt: 'Tasse en grès bicolore posée sur un linge de lin', w: 880, h: 1100, widths: [480, 880], avif: [] }
  };

  var ARTISANS = {
    ceramique: {
      id: 'ceramique',
      name: 'L’atelier terre',
      role: 'Céramique',
      place: 'Drôme',
      text: 'Les pièces en grès sont tournées, séchées, émaillées puis cuites. Chaque émail réagit un peu autrement\u202f: c’est voulu.'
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
    { handle: 'bols-ligne-claire', name: 'Bols Ligne claire', tagline: 'Trois bols gigognes, émail vert profond.', price: 8900, room: 'table', matter: 'gres', artisan: 'ceramique', img: 'bols', gallery: ['bols', 'bowls', 'workshop'], dims: { kind: 'bowl', d: 16, h: 8 }, unique: true, set: ['assiette-lisiere', 'vase-galet', 'serviettes-jour'], desc: 'Trois bols gigognes en grès, tournés puis émaillés. Le vert varie d’une pièce à l’autre\u202f: ce n’est pas un défaut, c’est la cuisson.', composition: 'Grès émaillé.' },
    { handle: 'assiette-lisiere', name: 'Assiette Lisière', tagline: 'Le bord irrégulier de la main qui l’a tournée.', price: 4200, room: 'table', matter: 'gres', artisan: 'ceramique', img: 'pots', gallery: ['pots', 'plates', 'bowls'], dims: { kind: 'plate', d: 24, h: 2.5 }, unique: true, set: ['bols-ligne-claire', 'tasse-bolee', 'serviettes-jour'], desc: 'Assiette à dîner en grès, diamètre d’environ 24 cm. Le bord n’est pas parfaitement rond\u202f: chaque pièce est un peu différente.', composition: 'Grès émaillé.' },
    { handle: 'tasse-bolee', name: 'Tasse Bolée', tagline: 'Une anse franche, un fond qui tient au chaud.', price: 2800, room: 'cuisine', matter: 'gres', artisan: 'ceramique', img: 'tasse', gallery: ['tasse', 'mug', 'hero'], dims: { kind: 'cup', d: 9, h: 8, vol: 22 }, unique: true, set: ['vase-galet', 'assiette-lisiere'], desc: 'Tasse en grès, environ 22 cl. L’émail bicolore change légèrement d’une fournée à l’autre.', composition: 'Grès émaillé.' },
    { handle: 'vase-galet', name: 'Vase Galet', tagline: 'Une branche, pas plus.', price: 7600, room: 'table', matter: 'gres', artisan: 'ceramique', img: 'vase', gallery: ['vase', 'clay'], dims: { kind: 'vase', d: 10, h: 16 }, unique: true, set: ['tasse-bolee', 'bols-ligne-claire'], desc: 'Vase en grès blanc, en forme de galet, pour une branche d’eucalyptus ou une tige seule.', composition: 'Grès émaillé.' },
    { handle: 'vase-colonne', name: 'Vase Colonne', tagline: 'Un soliflore, ou trois, sur une commode.', price: 6400, room: 'chambre', matter: 'gres', artisan: 'ceramique', img: 'clay', gallery: ['clay', 'hero'], dims: { kind: 'vase', d: 8, h: 22 }, unique: true, set: [], desc: 'Soliflore en grès, émail piqué, à poser seul ou en petit groupe.', composition: 'Grès émaillé.' },
    { handle: 'nappe-toile-brute', name: 'Nappe Toile brute', tagline: 'Du lin déjà lavé, qui tombe tout de suite.', price: 12000, room: 'table', matter: 'lin', artisan: 'lin', img: 'hero', gallery: ['hero', 'bowls', 'mug'], dims: { kind: 'cloth', w: 170, h: 250 }, unique: false, variants: [{ k: 'format', opts: ['170 × 250 cm', '170 × 300 cm'] }], set: ['serviettes-jour', 'assiette-lisiere'], desc: 'Nappe en lin lavé, ourlets à la main. Elle se patine avec les repas.', composition: 'Lin lavé.' },
    { handle: 'serviettes-jour', name: 'Serviettes Jour', tagline: 'Un lot de quatre, même toile que la nappe.', price: 4800, room: 'table', matter: 'lin', artisan: 'lin', img: 'serviettes', gallery: ['serviettes', 'plates', 'table'], dims: { kind: 'cloth', w: 45, h: 45 }, unique: false, set: ['nappe-toile-brute', 'assiette-lisiere'], desc: 'Lot de quatre serviettes en lin lavé, 45 × 45 cm.', composition: 'Lin lavé.' },
    { handle: 'plat-courbe', name: 'Plat Courbe', tagline: 'Le plat du milieu de table, un peu creux.', price: 9500, room: 'cuisine', matter: 'gres', artisan: 'ceramique', img: 'table', gallery: ['table', 'pots', 'plates'], dims: { kind: 'plate', d: 32, h: 4 }, unique: true, set: ['bols-ligne-claire', 'assiette-lisiere'], desc: 'Plat de service en grès, légèrement creux, pour un rôti ou un tas de légumes.', composition: 'Grès émaillé.' }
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
