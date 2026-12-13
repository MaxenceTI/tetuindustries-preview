/* Gazouille, fiche produit : un seul template pour tous les produits (?p=handle), thème par parfum */
(function () {
  'use strict';
  var GZ = window.GZ, A = window.GZapp, $ = A.$, $$ = A.$$, esc = A.esc;
  var main = $('#pdp'); if (!main) return;
  var handle = new URLSearchParams(location.search).get('p') || 'framboise';
  var p = GZ.get(handle);
  var body = document.body;

  if (!p) {
    document.title = 'Goût introuvable · Gazouille';
    main.innerHTML = '<section class="container lost"><p class="eyebrow">Erreur de recette</p><h1 class="display">Ce goût n’existe pas (encore).</h1>' +
      '<p>On a cherché partout, même au fond du frigo. Mais voici les quatre qui existent vraiment :</p><ul class="empty__chips">' +
      GZ.flavors.map(function (f) { return '<li><a class="chip chip--flavor" style="--c:' + f.color + '" href="produit.html?p=' + f.handle + '"><span class="dot" aria-hidden="true"></span>' + esc(f.name) + '</a></li>'; }).join('') + '</ul></section>';
    return;
  }

  /* thème : toute la page suit la couleur du parfum */
  body.style.setProperty('--bg', p.color);
  body.style.setProperty('--accent', p.accent);
  body.style.setProperty('--pb', p.photoBg);
  body.style.setProperty('--page', p.color);
  var fi = GZ.flavors.indexOf(p);
  body.style.setProperty('--band', fi >= 0 ? GZ.flavors[(fi + 1) % 4].color : '#FF5C8D');
  body.classList.add('theme-' + p.handle);
  document.title = p.name + ' · ' + (p.type === 'flavor' ? 'boisson pétillante peu sucrée' : p.tagline.split('.')[0].toLowerCase()) + ' | Gazouille';
  var md = $('meta[name="description"]'); if (md) md.setAttribute('content', p.tagline + ' ' + (p.type === 'flavor' ? p.sugar + ' g de sucre par canette, sans édulcorant.' : ''));

  var isFlavor = p.type === 'flavor', isBox = p.type === 'box';
  var state = { pack: p.packs[p.packs.length > 1 ? 1 : 0].id, mode: 'once', qty: 1 };

  /* ---------- galerie ---------- */
  function crop(name, pos, scale, alt, sizes) {
    return '<div class="crop" style="--pos:' + pos + ';--z:' + scale + '">' + A.picture(name, { sizes: sizes || '(min-width: 1024px) 45vw, 100vw', alt: alt }) + '</div>';
  }
  function nutriTable() {
    return '<div class="nutri"><p class="nutri__title" id="nutri-t">Valeurs nutritionnelles</p><table aria-labelledby="nutri-t"><thead><tr><th scope="col"><span class="sr-only">Nutriment</span></th><th scope="col">100 ml</th><th scope="col">Canette 33 cl</th></tr></thead><tbody>' +
      p.nutrition.rows.map(function (r, i) { return '<tr' + (i === 3 ? ' class="sub"' : '') + '><th scope="row">' + r[0] + '</th><td>' + r[1] + '</td><td>' + r[2] + '</td></tr>'; }).join('') +
      '</tbody></table><p class="nutri__foot">Sans édulcorant · Sans conservateur · Vegan' + (p.caffeine ? ' · Caféine : ' + p.caffeine + ' mg/canette (maté)' : ' · Sans caféine') + '</p></div>';
  }
  var slides;
  if (isFlavor) {
    slides = [
      { label: 'Canette', html: crop(p.image, '50% 50%', 1, 'Canette ' + p.name + ' de 33 cl, avec ses ingrédients frais', null), thumb: [p.image, '50% 50%', 1.25] },
      { label: 'Gros plan', html: crop(p.image, '50% 40%', 1.75, 'Gros plan sur la canette perlée de gouttes, motif de vagues'), thumb: [p.image, '50% 38%', 2.6] },
      { label: 'En vol', html: crop('hero', p.heroPos, 2.1, 'La canette ' + p.short + ' en suspension avec des fruits et des bulles'), thumb: ['hero', p.heroPos, 3.6] },
      { label: 'Entre potes', html: crop('moment', p.momentPos, 1.9, 'Des mains qui trinquent avec la canette ' + p.short + ' lors d’un pique-nique'), thumb: ['moment', p.momentPos, 3] },
      { label: 'Nutrition', html: nutriTable(), thumb: null }
    ];
  } else if (p.type === 'bundle') {
    slides = [
      { label: 'Le pack', html: crop('bundle', '50% 50%', 1, 'La box en carton remplie de canettes colorées, et quatre canettes alignées devant'), thumb: ['bundle', '50% 50%', 1.2] },
      { label: 'Les 4 goûts', html: crop('bundle', '62% 72%', 1.8, 'Les quatre canettes Gazouille alignées'), thumb: ['bundle', '62% 72%', 2.4] },
      { label: 'En vol', html: crop('hero', '62% 50%', 1.5, 'Les quatre canettes en suspension avec fruits et bulles'), thumb: ['hero', '62% 50%', 2.4] },
      { label: 'Entre potes', html: crop('moment', '52% 40%', 1.2, 'Quatre mains qui trinquent au-dessus d’une nappe vichy'), thumb: ['moment', '52% 40%', 2] },
      { label: 'Nutrition', html: nutriTable(), thumb: null }
    ];
  } else {
    slides = [
      { label: 'Ta box', html: '<div class="crop crop--svg">' + A.boxMiniSVG({ framboise: 4, yuzu: 3, concombre: 3, myrtille: 2 }) + '</div>', thumb: 'svg' },
      { label: 'Livrée comme ça', html: crop('bundle', '45% 35%', 1.35, 'Une box en carton remplie de canettes Gazouille'), thumb: ['bundle', '45% 35%', 2] },
      { label: 'Les 4 goûts', html: crop('hero', '62% 50%', 1.5, 'Les quatre canettes en suspension avec fruits et bulles'), thumb: ['hero', '62% 50%', 2.4] },
      { label: 'Entre potes', html: crop('moment', '52% 40%', 1.2, 'Quatre mains qui trinquent au-dessus d’une nappe vichy'), thumb: ['moment', '52% 40%', 2] },
      { label: 'Nutrition', html: nutriTable(), thumb: null }
    ];
  }
  // le hero est prioritaire (LCP) : on retire le lazy de la 1re image
  var galleryHTML =
    '<div class="gallery" role="region" aria-roledescription="carrousel" aria-label="Photos de ' + esc(p.name) + '">' +
    '<div class="gallery__track" tabindex="0" aria-label="Faire défiler les photos">' +
    slides.map(function (s, i) { return '<div class="gallery__slide' + (s.thumb ? '' : ' gallery__slide--nutri') + '" role="group" aria-roledescription="diapositive" aria-label="' + (i + 1) + ' sur ' + slides.length + ' : ' + s.label + '">' + s.html + '</div>'; }).join('') +
    '</div>' +
    '<button type="button" class="gallery__nav gallery__nav--prev" aria-label="Photo précédente">' + A.icon('arrow') + '</button>' +
    '<button type="button" class="gallery__nav gallery__nav--next" aria-label="Photo suivante">' + A.icon('arrow') + '</button>' +
    '<span class="gallery__count" aria-hidden="true"><b>1</b>/' + slides.length + '</span>' +
    '<span class="sticker sticker--logo" aria-hidden="true">gazouille</span>' +
    '</div>' +
    '<div class="thumbs" role="tablist" aria-label="Choisir une photo">' +
    slides.map(function (s, i) {
      var inner = s.thumb === 'svg' ? '<span class="thumb__svg">' + A.boxMiniSVG({ framboise: 4, yuzu: 3, concombre: 3, myrtille: 2 }) + '</span>'
        : s.thumb ? '<span class="crop" style="--pos:' + s.thumb[1] + ';--z:' + s.thumb[2] + '">' + A.picture(s.thumb[0], { sizes: '72px', alt: '' }) + '</span>'
        : '<span class="thumb__txt">kcal</span>';
      return '<button type="button" role="tab" class="thumb" aria-selected="' + (i === 0) + '" aria-label="' + s.label + '" data-i="' + i + '">' + inner + '</button>';
    }).join('') + '</div>';

  /* ---------- bloc achat ---------- */
  function packsHTML() {
    if (isBox) return '';
    return '<fieldset class="variants' + (p.packs.length === 1 ? ' variants--single' : '') + '"><legend class="field-label">Format <span class="muted" data-pack-label></span></legend><div class="variants__grid">' +
      p.packs.map(function (pk) {
        var id = 'v-' + pk.id;
        return '<input class="sr-only" type="radio" name="variant" id="' + id + '" value="' + pk.id + '"' + (pk.id === state.pack ? ' checked' : '') + '>' +
          '<label class="variant" for="' + id + '">' + (pk.badge ? '<span class="variant__badge">' + pk.badge + '</span>' : '') +
          '<span class="variant__name">' + pk.label + '</span><span class="variant__price" data-vp="' + pk.id + '">' + A.moneyFixed(pk.price) + '</span>' +
          '<span class="variant__unit" data-vu="' + pk.id + '">' + A.perCanLabel(pk.price / pk.cans) + '</span></label>';
      }).join('') + '</div></fieldset>';
  }
  var buyHTML =
    '<nav class="crumbs" aria-label="Fil d’Ariane"><ol><li><a href="index.html">Accueil</a></li><li><a href="collection.html">Tous nos goûts</a></li><li aria-current="page">' + esc(p.name) + '</li></ol></nav>' +
    '<span class="sticker sticker--tag">' + esc(p.highlight) + '</span>' +
    '<h1 class="pdp__title">' + esc(p.name).replace('–', '<span class="dash">–</span>') + '</h1>' +
    '<p class="pdp__tag">' + esc(p.tagline) + '</p>' +
    '<ul class="pdp__notes">' + p.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
    (isBox
      ? '<p class="pdp__desc">' + esc(p.description) + '</p><p class="pdp__price-line"><span class="pdp__price">dès ' + A.moneyFixed(2790) + '</span><span class="pdp__unit">soit 2,33 €/canette · TVA incluse</span></p>' +
        '<a class="btn btn--lg btn--block btn--ink" href="#composer-section">Composer ma box' + A.icon('arrow', 'ico--down') + '</a>'
      : '<div class="pdp__price-line" aria-live="polite"><s class="pdp__was" data-was hidden></s><span class="pdp__price" data-price></span><span class="pdp__unit" data-unit></span></div>' +
        (p.subscription ? '<div class="toggle toggle--pdp" role="radiogroup" aria-label="Mode d’achat"><input class="sr-only" type="radio" name="mode" id="m-once" value="once" checked><label for="m-once">Achat unique</label>' +
          '<input class="sr-only" type="radio" name="mode" id="m-sub" value="sub"><label for="m-sub">Abonnement <b>–15 %</b></label><span class="toggle__thumb" aria-hidden="true"></span></div>' +
          '<p class="sub-note" data-sub-note hidden>' + A.icon('repeat') + 'Livré toutes les 4 semaines. Pause, changement de goût ou annulation en 2 clics, sans frais.</p>' : '') +
        packsHTML() +
        '<div class="buy-row" id="buy-row"><div class="stepper stepper--lg" role="group" aria-label="Quantité"><button type="button" data-qty="-1" aria-label="Diminuer la quantité" disabled>' + A.icon('minus') + '</button>' +
        '<output id="qty" aria-live="polite">1</output><button type="button" data-qty="1" aria-label="Augmenter la quantité">' + A.icon('plus') + '</button></div>' +
        '<button type="button" class="btn btn--lg btn--ink btn--grow" id="atc" data-pdp-add><span data-atc-label>Ajouter au panier</span></button></div>') +
    '<ul class="assure">' +
      '<li>' + A.icon('truck') + '<p><span data-delivery></span><br><span class="muted">Livraison 4,90 € · offerte dès 39 €</span></p></li>' +
      '<li>' + A.icon('return') + '<p><strong>Pas convaincu ? On rembourse le 1er pack.</strong><br><a class="link" href="#acc-livraison" data-open-returns>Voir les conditions de retour</a></p></li>' +
    '</ul>' +
    '<div class="accs">' + [
      ['ingredients', 'Ingrédients', '<p>' + esc(p.ingredients) + '</p><p class="muted">Allergènes : aucun des 14 allergènes majeurs. Fabriqué dans un atelier qui ne traite pas de fruits à coque.</p>'],
      ['nutrition', 'Nutrition', '<p>' + p.sugar + ' g de sucres et ' + p.nutrition.kcal + ' kcal par canette de 33 cl' + (p.caffeine ? ', ' + p.caffeine + ' mg de caféine (maté). Déconseillé aux enfants et aux femmes enceintes' : ', sans caféine') + '. Les sucres viennent uniquement des fruits : ni sucre ajouté au-delà de 1 g, ni édulcorant.</p>' + nutriTable()],
      ['conservation', 'Conservation & consigne', commonConservation()],
      ['livraison', 'Livraison & retours', commonLivraison()]
    ].map(function (a) {
      return '<div class="acc"><h2 class="acc__h"><button type="button" class="acc__btn" id="acc-' + a[0] + '" aria-expanded="false" aria-controls="accp-' + a[0] + '" data-acc>' + a[1] + '<span class="acc__ico" aria-hidden="true"></span></button></h2>' +
        '<div class="acc__panel" id="accp-' + a[0] + '" role="region" aria-labelledby="acc-' + a[0] + '" hidden><div class="acc__inner">' + a[2] + '</div></div></div>';
    }).join('') + '</div>';
  function commonConservation() {
    return '<p>À conserver au frais et à l’abri de la lumière. Meilleure entre 4 et 6 °C · compte 2 h au frigo, ou 15 min au congélateur si l’apéro a commencé sans toi.</p><p>À consommer de préférence avant la date imprimée sous la canette (12 mois). Une fois ouverte, elle se boit dans la journée : les bulles n’attendent personne.</p><p><strong>Consigne :</strong> nos canettes sont en aluminium recyclé à 70 % et recyclables à l’infini. Pas encore de consigne pour les canettes en France : direction le bac jaune, sans les écraser, le tri optique les reconnaît mieux entières.</p>';
  }
  function commonLivraison() {
    return '<p><strong>Livraison :</strong> 4,90 € en point relais ou à domicile, offerte dès 39 €. Commande passée avant 13 h un jour ouvré = expédiée le jour même, livrée le surlendemain.</p><p id="retours"><strong>Retours :</strong> pas convaincu ? On te rembourse ton premier pack, même entamé, dans les 30 jours. Écris-nous, on t’envoie une étiquette de retour prépayée.</p><p><strong>Abonnement :</strong> sans engagement. Tu changes de goût, décales ou annules en deux clics depuis ton compte, jusqu’à 3 jours avant l’envoi.</p>';
  }


  /* ---------- bandeau défilant + mosaïque ---------- */
  function bandHTML(items) {
    var star = '<svg class="band__star" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5c.9 5.4 3.6 8.4 10.5 10.5-6.9 2.1-9.6 5.1-10.5 10.5C11.1 17.1 8.4 14.1 1.5 12 8.4 9.9 11.1 6.9 12 1.5z" fill="currentColor"/></svg>';
    var g = items.map(function (t) { return '<span class="band__item">' + esc(t) + '</span>' + star; }).join('');
    return '<div class="band band--pdp" role="region" aria-label="L’essentiel en bref"><div class="band__marquee" id="band-pdp"><div class="band__track"><div class="band__group">' + g + '</div><div class="band__group" aria-hidden="true">' + g + '</div></div></div>' +
      '<button type="button" class="band__pause" data-marquee-toggle aria-controls="band-pdp" aria-pressed="false" aria-label="Mettre en pause le défilement">' + A.icon('pause') + '</button></div>';
  }
  function mosaicHTML() {
    var t = isFlavor
      ? [[p.image, '50% 72%', 2.2, 'Les ingrédients frais posés au pied de la canette'], ['hero', p.heroPos, 2.6, 'La canette ' + p.short + ' en vol'], ['moment', p.momentPos, 2.2, 'La canette ' + p.short + ' qui trinque']]
      : [['bundle', '45% 30%', 1.4, 'La box en carton remplie de canettes'], ['hero', '62% 50%', 1.6, 'Les quatre canettes en suspension'], ['moment', '52% 40%', 1.4, 'Quatre mains qui trinquent']];
    return '<div class="story__mosaic" data-reveal>' + t.map(function (x, i) {
      return '<figure class="mtile mtile--' + i + '"><div class="crop" style="--pos:' + x[1] + ';--z:' + x[2] + '">' + A.picture(x[0], { sizes: i === 0 ? '(min-width: 1024px) 28vw, 60vw' : '(min-width: 1024px) 14vw, 40vw', alt: x[3] }) + '</div></figure>';
    }).join('') + (isFlavor ? '<span class="sticker sticker--bubble story__bubble">' + esc(p.mood) + '</span>' : '<span class="sticker sticker--bubble story__bubble">Le meilleur moyen de trouver ton goût.</span>') + '</div>';
  }
  /* ---------- faits clés + description ---------- */
  var factsHTML = '<section class="facts" aria-label="L’essentiel"><div class="container facts__grid">' +
    [[p.sugar + ' g', 'de sucre par canette'], [p.nutrition.kcal + ' kcal', 'pour 33 cl'], [p.caffeine ? p.caffeine + ' mg' : '0 mg', 'de caféine'], ['0', 'édulcorant, colorant ou conservateur']].map(function (f, i) {
      return '<div class="fact" data-reveal style="--i:' + i + '"><span class="fact__v">' + f[0] + '</span><span class="fact__l">' + f[1] + '</span></div>';
    }).join('') + '</div></section>' +
    bandHTML(isFlavor ? [p.notes[0], p.notes[1], p.sugar + ' g de sucre', 'Zéro édulcorant', 'Canette 33 cl', 'Livré après-demain'] : ['4 goûts', '4 g de sucre max', 'Zéro édulcorant', 'Livré après-demain', '–15 % en abonnement']) +
    '<section class="story container"><div class="story__text" data-reveal><p class="eyebrow">Ce qu’il y a dedans</p><h2 class="h2">' + (isFlavor ? 'Du vrai fruit, des plantes, des bulles. C’est tout.' : isBox ? 'Ton mix, tes règles.' : 'Les quatre, sans te prendre la tête.') + '</h2><p class="lead">' + esc(p.description) + '</p></div>' +
    mosaicHTML() + '</section>';

  /* ---------- cross-sell + avis ---------- */
  var others = GZ.flavors.filter(function (f) { return f.handle !== p.handle; });
  var pick = isFlavor ? others.sort(function (a, b) { return b.popularity - a.popularity; }).slice(0, 2) : GZ.flavors.slice(0, 2);
  var crossHTML = '<section class="cross container" aria-labelledby="cross-t"><div class="sec-head"><h2 class="h2" id="cross-t">Fais-le trinquer avec</h2><a class="link" href="collection.html">Tous les goûts' + A.icon('arrow') + '</a></div>' +
    '<div class="cross__grid">' + pick.map(function (f) {
      return '<article class="xcard" data-card="' + f.handle + '" data-reveal style="--c:' + f.color + ';--pb:' + f.photoBg + '">' +
        '<a class="xcard__media card__media" href="produit.html?p=' + f.handle + '" tabindex="-1" aria-hidden="true">' + A.picture(f.image, { sizes: '160px', alt: '' }) + '</a>' +
        '<div class="xcard__body"><h3 class="xcard__title"><a href="produit.html?p=' + f.handle + '">' + esc(f.name) + '</a></h3><p class="muted">' + esc(f.notes.slice(0, 2).join(' · ')) + '</p>' +
        '<p class="xcard__price">Pack 12 · ' + A.moneyFixed(2790) + ' <span class="muted">(2,33 €/canette)</span></p>' +
        '<button type="button" class="btn btn--sm" data-add data-handle="' + f.handle + '" data-pack="p12" aria-label="Ajouter ' + esc(f.name) + ', Pack 12, en un clic">' + A.icon('plus') + 'Ajouter</button></div></article>';
    }).join('') + '</div></section>';
  var revs = GZ.reviews.filter(function (r) { return r.flavor === p.handle; }).concat(GZ.reviews.filter(function (r) { return r.flavor !== p.handle; })).slice(0, 3);
  var reviewsHTML = '<section class="pdp-reviews container" aria-labelledby="rev-t"><div class="sec-head"><h2 class="h2" id="rev-t">Avis, exemples fictifs</h2><p class="muted">Rédigés pour cette démo, ils ne proviennent pas de vrais clients.</p></div><div class="pdp-reviews__grid">' +
    revs.map(function (r, i) {
      var f = GZ.get(r.flavor);
      return '<figure class="review review--static" data-reveal style="--rot:' + [-1.5, 1, -0.8][i] + 'deg;--c:' + f.color + ';--i:' + i + '"><div class="review__stars" aria-label="Note d’exemple : 5 sur 5">★★★★★</div><blockquote>« ' + esc(r.text) + ' »</blockquote><figcaption><span class="review__name">' + esc(r.name) + '</span><span class="review__fav"><span class="dot" aria-hidden="true"></span>Fan de ' + esc(f.short) + '</span></figcaption></figure>';
    }).join('') + '</div></section>';

  /* ---------- barre d'achat collante (mobile) ---------- */
  var stickyHTML = isBox ? '' :
    '<div class="sticky-atc" id="sticky-atc" aria-hidden="true">' +
    '<span class="sticky-atc__thumb" style="--pb:' + p.photoBg + '">' + A.picture(p.image, { sizes: '44px', alt: '' }) + '</span>' +
    (p.packs.length > 1 ? '<div class="mini-packs" role="radiogroup" aria-label="Format">' + p.packs.map(function (pk) {
      return '<button type="button" role="radio" aria-checked="' + (pk.id === state.pack) + '" data-mini="' + pk.id + '" tabindex="-1">' + pk.cans + '</button>';
    }).join('') + '</div>' : '<span class="sticky-atc__name">' + esc(p.name) + '</span>') +
    '<button type="button" class="btn btn--ink sticky-atc__btn" data-pdp-add tabindex="-1"><span data-atc-label-short></span></button></div>';

  main.innerHTML =
    '<section class="pdp__top"><div class="container pdp__grid"><div class="pdp__gallery">' + galleryHTML + '</div><div class="pdp__buy">' + buyHTML + '</div></div>' +
    '<div class="pdp__bubbles bubbles" aria-hidden="true">' + Array.apply(null, Array(10)).map(function (_, i) { return '<i style="--x:' + (5 + i * 9.5) + '%;--s:' + (8 + (i * 7) % 22) + 'px;--d:' + (7 + (i * 3) % 6) + 's;--delay:-' + (i * 1.3).toFixed(1) + 's"></i>'; }).join('') + '</div></section>' +
    (isBox ? '<section class="composer-section" id="composer-section" aria-labelledby="cmp-t"><div class="container"><div class="sec-head sec-head--center"><p class="eyebrow">Étape par étape</p><h2 class="h2" id="cmp-t">Remplis ta box</h2><p class="lead">Ajoute les goûts un par un. La box se ferme quand elle est pleine.</p></div><div id="composer"></div></div></section>' : '') +
    factsHTML + crossHTML + stickyHTML;

  if (isBox && window.GZcomposer) window.GZcomposer.mount($('#composer'), { preset: ['framboise', 'yuzu', 'concombre', 'myrtille'] });

  /* ---------- logique ---------- */
  function refresh() {
    if (isBox) return;
    var u = A.unitPrice(p, state.pack, state.mode), total = u.price * state.qty;
    var was = $('[data-was]'); was.hidden = state.mode !== 'sub'; was.textContent = A.moneyFixed(u.full * state.qty);
    $('[data-price]').textContent = A.moneyFixed(total);
    $('[data-unit]').textContent = A.perCanLabel(u.perCan) + ' · TVA incluse';
    var pl = $('[data-pack-label]'); if (pl) pl.textContent = '· ' + u.pack.label + ' (' + u.pack.cans + ' × 33 cl)';
    $$('[data-atc-label]').forEach(function (l) { l.textContent = 'Ajouter · ' + A.moneyFixed(total); });
    $$('[data-atc-label-short]').forEach(function (l) { l.textContent = 'Ajouter · ' + A.moneyFixed(total); });
    $$('[data-vp]').forEach(function (el) { var x = A.unitPrice(p, el.dataset.vp, state.mode); el.textContent = A.moneyFixed(x.price); });
    $$('[data-vu]').forEach(function (el) { var x = A.unitPrice(p, el.dataset.vu, state.mode); el.textContent = A.perCanLabel(x.perCan); });
    $$('[data-mini]').forEach(function (b) { b.setAttribute('aria-checked', String(b.dataset.mini === state.pack)); });
    var sn = $('[data-sub-note]'); if (sn) sn.hidden = state.mode !== 'sub';
    $('#qty').textContent = state.qty;
    $('[data-qty="-1"]').disabled = state.qty <= 1;
    A.typo(main);
  }
  main.addEventListener('change', function (e) {
    if (e.target.name === 'variant') { state.pack = e.target.value; refresh(); }
    if (e.target.name === 'mode') { state.mode = e.target.value; $('.toggle--pdp').classList.toggle('is-sub', state.mode === 'sub'); refresh(); }
  });
  main.addEventListener('click', function (e) {
    var q = e.target.closest('[data-qty]'); if (q) { state.qty = Math.max(1, Math.min(20, state.qty + Number(q.dataset.qty))); refresh(); return; }
    var m = e.target.closest('[data-mini]'); if (m) { state.pack = m.dataset.mini; var r = $('#v-' + state.pack); if (r) r.checked = true; refresh(); return; }
    var add = e.target.closest('[data-pdp-add]');
    if (add) {
      add.classList.add('is-adding'); setTimeout(function () { add.classList.remove('is-adding'); }, 600);
      A.addToCart({ handle: p.handle, pack: state.pack, mode: state.mode, qty: state.qty, openDrawer: true }, $('.gallery__slide img') || add);
      return;
    }
    var ret = e.target.closest('[data-open-returns]');
    if (ret) {
      e.preventDefault();
      var b = $('#acc-livraison'); if (b.getAttribute('aria-expanded') !== 'true') b.click();
      b.scrollIntoView({ behavior: A.isReduced() ? 'auto' : 'smooth', block: 'center' }); b.focus({ preventScroll: true });
    }
  });

  /* galerie : scroll-snap + pastilles synchronisées */
  var track = $('.gallery__track'), thumbs = $$('.thumb'), count = $('.gallery__count b');
  function go(i) { i = Math.max(0, Math.min(slides.length - 1, i)); track.scrollTo({ left: i * track.clientWidth, behavior: A.isReduced() ? 'auto' : 'smooth' }); }
  function current() { return Math.round(track.scrollLeft / Math.max(1, track.clientWidth)); }
  var st;
  track.addEventListener('scroll', function () {
    clearTimeout(st); st = setTimeout(function () {
      var i = current(); thumbs.forEach(function (t, j) { t.setAttribute('aria-selected', String(i === j)); }); count.textContent = i + 1;
      $('.gallery__nav--prev').disabled = i === 0; $('.gallery__nav--next').disabled = i === slides.length - 1;
    }, 60);
  }, { passive: true });
  thumbs.forEach(function (t) { t.addEventListener('click', function () { go(Number(t.dataset.i)); }); });
  $('.thumbs').addEventListener('keydown', function (e) {
    var i = thumbs.indexOf(document.activeElement); if (i < 0) return;
    var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : -1;
    if (j >= 0 && j < thumbs.length) { e.preventDefault(); thumbs[j].focus(); go(j); }
  });
  track.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
  });
  $('.gallery__nav--prev').addEventListener('click', function () { go(current() - 1); });
  $('.gallery__nav--next').addEventListener('click', function () { go(current() + 1); });
  $('.gallery__nav--prev').disabled = true;
  // la première image est le LCP : chargement prioritaire
  var firstImg = $('.gallery__slide img'); if (firstImg) { firstImg.removeAttribute('loading'); firstImg.setAttribute('fetchpriority', 'high'); }

  /* sticky ATC : visible quand le bouton principal sort de l'écran */
  var sticky = $('#sticky-atc'), buyRow = $('#buy-row');
  if (sticky && buyRow && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (en) {
      var show = !en[0].isIntersecting;
      sticky.classList.toggle('is-on', show);
      sticky.setAttribute('aria-hidden', String(!show));
      $$('button', sticky).forEach(function (b) { b.tabIndex = show ? 0 : -1; });
    }, { threshold: 0 }).observe(buyRow);
  }
  // livraison estimée : rafraîchie chaque minute (le compte à rebours porte sur une vraie heure limite)
  setInterval(function () { $$('[data-delivery]').forEach(function (el) { el.innerHTML = A.deliveryHTML(); A.typo(el); }); }, 60000);
  refresh();
})();
