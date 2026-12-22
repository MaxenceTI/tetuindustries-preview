/* Ondée, fiche produit : un seul gabarit (comme un template Liquid), ?p=handle. */
(function () {
  'use strict';
  var O = window.Ondee, $ = O.$, $$ = O.$$, NN = O.NNBSP, I = O.I;
  var root = $('[data-product]');
  var handle = 'serum-rosee';
  try { handle = new URLSearchParams(location.search).get('p') || handle; } catch (e) { /* ignore */ }
  var p = O.byHandle(handle);

  if (!p) {
    root.innerHTML = '<section class="container notfound"><p class="eyebrow"><span class="eyebrow__dot"></span>Introuvable</p><h1 class="display">Ce soin <em>s’est évaporé.</em></h1><p>Le lien est peut-être ancien. Nos quatre soins vous attendent dans la collection.</p><a class="btn btn--primary" href="collection.html">Voir les soins</a></section>';
    return;
  }
  document.title = p.name + ' · ' + p.kind + ' | Ondée';
  var md = $('meta[name="description"]'); if (md) md.setAttribute('content', p.name + '\u00a0: ' + p.tagline.charAt(0).toLowerCase() + p.tagline.slice(1));

  var state = { variant: p.variants[0].id, sub: false, qty: 1 };

  /* ---------- Galerie ---------- */
  function slides() {
    if (!p.image) {
      return [
        { label: 'Recto', html: '<div class="gal__gift">' + O.giftcard('50' + NN + '€', true) + '</div>' },
        { label: 'Enveloppe', html: '<div class="gal__gift gal__gift--alt">' + O.giftcard('', true) + '<p class="gal__note">Envoyée par e-mail, avec votre mot.</p></div>' }
      ];
    }
    var main = p.image;
    return [
      { label: 'Flacon', html: O.img(main, { alt: p.alt, sizes: '(min-width: 1000px) 46vw, 100vw', eager: true, pos: p.imagePos }) },
      { label: 'Texture', html: '<div class="gal__macro" style="--c:' + p.color + '">' + O.img(main, { alt: 'Gros plan sur la matière\u202f: ' + p.texture, sizes: '(min-width: 1000px) 46vw, 100vw', pos: p.imagePos }) + '<span class="gal__macro-label">Texture · ' + p.texture + '</span></div>' },
      { label: 'Le geste', html: O.img('rituel', { alt: 'Mains en coupe au-dessus d’une vasque en pierre, une goutte d’huile s’en échappe', sizes: '(min-width: 1000px) 46vw, 100vw', pos: '52% 50%' }) },
      { label: 'Ingrédients', html: O.img('ingredients', { alt: 'Flocons d’avoine, camomille séchée, argile rose et pétales de rose sur un lin naturel', sizes: '(min-width: 1000px) 46vw, 100vw', pos: '40% 50%' }) }
    ];
  }

  function variantLabel(v) {
    var s = '<span class="vopt__main">' + O.esc(v.label) + '</span>';
    if (p.digital) return s;
    s += '<span class="vopt__sub">' + O.money(v.price) + (v.ml ? ' · ' + O.perLitre(v.price, v.ml) : '') + '</span>';
    return s;
  }

  function accordion(id, title, body, open) {
    return '<div class="acc' + (open ? ' is-open' : '') + '" id="acc-' + id + '">' +
      '<h3 class="acc__h"><button type="button" class="acc__btn" aria-expanded="' + (open ? 'true' : 'false') + '" aria-controls="acc-' + id + '-panel" id="acc-' + id + '-btn">' +
        '<span>' + title + '</span><span class="acc__ico" aria-hidden="true"></span></button></h3>' +
      '<div class="acc__panel" id="acc-' + id + '-panel" role="region" aria-labelledby="acc-' + id + '-btn"><div class="acc__inner">' + body + '</div></div></div>';
  }

  var REVIEWS = [];

  var sl = slides();
  var cur = O.variantOf(p, state.variant);
  var next = O.byHandle(p.next);
  var others = O.PRODUCTS.filter(function (x) { return x.handle !== p.handle && x.handle !== p.next; }).slice(0, 3);
  var d = O.delivery();
  var tagline = p.tagline;

  root.innerHTML =
    '<div class="container pdp">' +
      '<nav class="crumbs" aria-label="Fil d’Ariane"><ol><li><a href="index.html">Accueil</a></li><li><a href="collection.html">Les soins</a></li><li aria-current="page">' + O.esc(p.name) + '</li></ol></nav>' +
      '<div class="pdp__grid">' +
        '<section class="gal" aria-label="Galerie d’images">' +
          '<div class="gal__blob" aria-hidden="true"><svg viewBox="0 0 200 200"><path class="blob-path" d="M40 110c-12-46 22-82 64-84s76 24 72 66-36 76-76 76-48-12-60-58z"/></svg></div>' +
          '<div class="gal__frame"><div class="gal__track" tabindex="0" aria-label="Images du produit, faire défiler horizontalement">' +
            sl.map(function (s, i) { return '<div class="gal__slide" role="group" aria-roledescription="image" aria-label="' + (i + 1) + ' sur ' + sl.length + '\u00a0: ' + s.label + '">' + s.html + '</div>'; }).join('') +
          '</div><span class="gal__count" aria-hidden="true"><span data-gal-i>1</span> / ' + sl.length + '</span></div>' +
          '<div class="gal__thumbs" role="tablist" aria-label="Choisir une image">' +
            sl.map(function (s, i) {
              return '<button type="button" class="gal__thumb" role="tab" aria-selected="' + (i === 0) + '" aria-label="Image ' + (i + 1) + '\u00a0: ' + s.label + '" data-gal="' + i + '"><span class="gal__thumb-img">' + thumbInner(i) + '</span><span class="gal__thumb-l">' + s.label + '</span></button>';
            }).join('') +
          '</div>' +
        '</section>' +
        '<section class="buy" aria-labelledby="p-title">' +
          '<p class="eyebrow"><span class="eyebrow__dot"></span>' + O.esc(p.kind) + (p.natural !== '' ? ' · ' + p.natural + NN + 'd’origine naturelle' : ' · envoi par e-mail') + '</p>' +
          '<h1 id="p-title" class="buy__title">' + titleHtml(p.name) + '</h1>' +
          '<p class="buy__tag">' + O.esc(tagline) + '</p>' +
          '<ul class="badges">' + (p.digital ? '<li class="bdg bdg--rose">Envoi immédiat</li><li class="bdg bdg--water">Valable 1 an</li>' : '<li class="bdg bdg--sage">' + p.natural + NN + 'naturel</li><li class="bdg bdg--rose">Vegan</li><li class="bdg bdg--water">Verre consigné</li><li class="bdg bdg--sand">Fait dans la Drôme</li>') + '</ul>' +
          '<div class="buy__price" aria-live="polite" data-price></div>' +
          '<p class="buy__for"><span>Pour</span> ' + O.esc(p.forSkin) + '</p>' +
          (p.contents ? '<p class="buy__for"><span>Contient</span> ' + p.contents + '</p>' : '') +
          '<form class="buy__form" data-buy novalidate>' +
            '<fieldset class="vgroup"><legend>' + (p.digital ? 'Montant' : p.format === 'Coffret' ? 'Version' : 'Format') + ' <span class="vgroup__val" data-vlabel>' + O.esc(cur.label) + '</span></legend><div class="vgroup__opts">' +
              p.variants.map(function (v, i) {
                return '<label class="vopt"><input type="radio" name="variant" value="' + v.id + '"' + (i === 0 ? ' checked' : '') + '><span class="vopt__box">' + variantLabel(v) + '</span></label>';
              }).join('') +
            '</div></fieldset>' +
            (p.subscribable ?
              '<fieldset class="pgroup"><legend class="sr-only">Mode d’achat</legend>' +
                '<label class="pcard"><input type="radio" name="mode" value="one" checked><span class="pcard__box"><span class="pcard__radio" aria-hidden="true"></span><span class="pcard__txt"><strong>Achat unique</strong><span>Livré une fois, sans engagement.</span></span><span class="pcard__price" data-one></span></span></label>' +
                '<label class="pcard"><input type="radio" name="mode" value="sub"><span class="pcard__box"><span class="pcard__radio" aria-hidden="true"></span><span class="pcard__txt"><strong>Tous les 2 mois <span class="tag tag--sage">−10' + NN + '%</span></strong><span>Pause ou arrêt en un clic. Renvoyez le flacon vide avec la livraison suivante.</span></span><span class="pcard__price" data-sub></span></span></label>' +
              '</fieldset>' : '') +
            '<div class="buy__row">' +
              '<div class="qty" role="group" aria-label="Quantité"><button type="button" data-step="-1" aria-label="Diminuer la quantité">' + I.minus + '</button><input type="number" inputmode="numeric" min="1" max="20" value="1" aria-label="Quantité" data-qty-input><button type="button" data-step="1" aria-label="Augmenter la quantité">' + I.plus + '</button></div>' +
              '<button type="submit" class="btn btn--primary btn--atc" data-atc><span data-atc-label>Ajouter au panier</span></button>' +
            '</div>' +
          '</form>' +
          '<ul class="assure">' +
            '<li>' + I.truck + '<div>' + (p.digital ? '<strong>Envoi immédiat par e-mail</strong>, ou à la date de votre choix.' :
              '<strong data-delivery>' + deliveryText(d) + '</strong><span>Colissimo 4,90' + NN + '€ · offert dès 60' + NN + '€ d’achat.</span>') + '</div></li>' +
            '<li>' + returnIco() + '<div><strong>Retours 30 jours, même entamé.</strong><span>Remboursé sans question. <a href="#acc-livraison" data-open-acc="livraison">Voir la politique de retour</a></span></div></li>' +
            '<li>' + I.gift + '<div><strong>Un échantillon offert</strong><span>Choisissez-le dans le panier, parmi trois soins.</span></div></li>' +
          '</ul>' +
          '<div class="accs">' +
            accordion('bienfaits', 'Bienfaits', '<ul class="ticks">' + p.benefits.map(function (b) { return '<li>' + I.check + '<span>' + b + '</span></li>'; }).join('') + '</ul>', true) +
            accordion('ingredients', 'Ingrédients', '<p class="inci">' + p.inci + '</p><p class="muted small">Ingrédients clés en gras. ' + (p.natural !== '' ? p.natural + ' du total est d’origine naturelle. ' : '') + 'Liste susceptible d’évoluer\u202f: référez-vous à l’emballage.</p>') +
            accordion('utilisation', 'Utilisation', '<p>' + p.usage + '</p>') +
            accordion('livraison', 'Livraison & retours', '<p><strong>Livraison</strong>\u00a0: expédié depuis Crest (Drôme) sous 24 h ouvrées. Colissimo 4,90' + NN + '€, offert dès 60' + NN + '€.</p><p><strong>Retours</strong>\u00a0: 30 jours pour changer d’avis, même si le flacon est entamé. Étiquette de retour fournie.</p><p><strong>Consigne</strong>\u00a0: 2' + NN + '€ remboursés par flacon renvoyé vide, lavé et rempli à nouveau à l’atelier.</p>') +
          '</div>' +
        '</section>' +
      '</div>' +
    '</div>' +
    '<section class="keys" aria-labelledby="keys-title"><div class="container"><div class="keys__in" data-reveal>' +
      '<div class="keys__head"><p class="eyebrow eyebrow--light"><span class="eyebrow__dot"></span>' + (p.digital ? 'Montants' : p.format === 'Coffret' ? 'Dans le coffret' : 'Ingrédients clés') + '</p><h2 id="keys-title" class="h2">' + (p.digital ? 'Trois montants, <em>trois attentions.</em>' : p.format === 'Coffret' ? 'Trois soins, <em>pleine taille.</em>' : 'Ce qui fait <em>la différence.</em>') + '</h2></div>' +
      '<ul class="keys__list">' + p.keys.map(function (k, i) { return '<li class="key" style="--c:' + k.c + ';--d:' + i * 90 + 'ms"><span class="key__dot" aria-hidden="true"></span><strong class="key__pc">' + k.pc.replace(' ', NN) + '</strong><span class="key__n">' + k.n + '</span><span class="key__r">' + k.r + '</span></li>'; }).join('') + '</ul>' +
    '</div></div></section>' +
    (next ? '<section class="xsell" aria-labelledby="xsell-title"><div class="container xsell__in" data-reveal>' +
      '<div class="xsell__text"><p class="eyebrow"><span class="eyebrow__dot"></span>Étape suivante</p><h2 id="xsell-title" class="h2">Complétez <em>le rituel</em></h2><p>' + O.esc(p.name) + ' se prolonge naturellement avec ' + O.esc(next.name) + '. ' + O.esc(next.tagline) + '</p></div>' +
      '<div class="xsell__card">' +
        '<a class="xsell__img" href="produit.html?p=' + next.handle + '" tabindex="-1" aria-hidden="true">' + (next.image ? O.img(next.image, { sizes: '220px', alt: '', pos: next.imagePos }) : O.giftcard('', false)) + '</a>' +
        '<div class="xsell__info"><h3><a href="produit.html?p=' + next.handle + '">' + O.esc(next.name) + '</a></h3><p class="muted">' + O.esc(next.kind) + ' · ' + O.esc(next.variants[0].label) + '</p><p class="xsell__price">' + O.money(next.variants[0].price) + (next.variants[0].ml ? '<span class="muted"> · ' + O.perLitre(next.variants[0].price, next.variants[0].ml) + '</span>' : '') + '</p>' +
        '<button type="button" class="btn btn--ghost btn--sm" data-add="' + next.handle + '" data-variant="' + next.variants[0].id + '">' + I.plus + 'Ajouter<span class="sr-only"> ' + O.esc(next.name) + '</span></button></div>' +
      '</div></div></section>' : '') +
        '<section class="section more" aria-labelledby="more-title"><div class="container">' +
      '<div class="sec-head" data-reveal><h2 id="more-title" class="h2">Vous aimerez <em>aussi</em></h2><a class="link-wave" href="collection.html">Tous les soins' + O.waveSvg() + '</a></div>' +
      '<div class="grid grid--3">' + others.map(function (x, i) { return O.card(x, { delay: i * 80, suffix: '-more' }); }).join('') + '</div>' +
    '</div></section>' +
    '<div class="sticky-atc" data-sticky aria-hidden="true"><div class="sticky-atc__in"><span class="sticky-atc__name">' + O.esc(p.name) + '<small data-sticky-v></small></span><button type="button" class="btn btn--primary" data-sticky-btn tabindex="-1"></button></div></div>';

  function titleHtml(name) {
    var parts = name.split(' ');
    if (parts.length < 2) return O.esc(name);
    var last = parts.pop();
    return O.esc(parts.join(' ')) + ' <em>' + O.esc(last) + '</em>';
  }
  function thumbInner(i) {
    if (!p.image) return '<span class="mini-gift"></span>';
    var name = [p.image, p.image, 'rituel', 'ingredients'][i];
    return O.img(name, { sizes: '72px', alt: '', pos: i === 0 ? p.imagePos : null, cls: i === 1 ? 'is-macro' : '' });
  }
  function returnIco() { return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9h11a5 5 0 0 1 0 10H9"/><path d="M8 5L4 9l4 4"/></svg>'; }
  function deliveryText(dd) {
    var left = dd.minutes, h = Math.floor(left / 60), m = left % 60;
    var tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
    var shipDay = dd.ship.toDateString() === tomorrow.toDateString() ? 'demain' : O.frDate(dd.ship).split(' ')[0];
    var when = dd.before ? 'Commandez avant 14' + NN + 'h' + (left < 600 ? ' (encore ' + (h ? h + NN + 'h' + NN : '') + m + NN + 'min)' : '') : 'Expédié ' + shipDay;
    return when + ' → livré ' + O.frDate(dd.deliver);
  }

  /* ---------- Prix & état ---------- */
  var priceEl = $('[data-price]'), atcLabel = $('[data-atc-label]'), stickyBtn = $('[data-sticky-btn]'), stickyV = $('[data-sticky-v]');
  function unitPrice() { var v = O.variantOf(p, state.variant); return state.sub ? Math.round(v.price * 0.9) : v.price; }
  function update() {
    var v = O.variantOf(p, state.variant), u = unitPrice();
    var compare = p.compareAt ? '<s class="buy__compare">' + O.money(p.compareAt) + '</s><span class="tag">−' + O.money(p.compareAt - v.price) + '</span>' : (state.sub ? '<s class="buy__compare">' + O.money(v.price) + '</s><span class="tag tag--sage">−10' + NN + '%</span>' : '');
    priceEl.innerHTML = '<span class="buy__now">' + O.money(u) + '</span>' + compare + (v.ml ? '<span class="buy__unit">' + O.perLitre(u, v.ml) + ' · ' + v.label + '</span>' : '<span class="buy__unit">TVA incluse</span>');
    var total = O.money(u * state.qty);
    atcLabel.textContent = 'Ajouter · ' + total;
    stickyBtn.textContent = 'Ajouter · ' + total;
    stickyV.textContent = v.label + (state.sub ? ' · tous les 2 mois' : '');
    var vl = $('[data-vlabel]'); if (vl) vl.textContent = v.label;
    var one = $('[data-one]'), sub = $('[data-sub]');
    if (one) one.textContent = O.money(v.price);
    if (sub) sub.textContent = O.money(Math.round(v.price * 0.9));
  }
  var form = $('[data-buy]'), qtyInput = $('[data-qty-input]');
  form.addEventListener('change', function (e) {
    if (e.target.name === 'variant') state.variant = e.target.value;
    if (e.target.name === 'mode') state.sub = e.target.value === 'sub';
    if (e.target === qtyInput) { state.qty = Math.max(1, Math.min(20, parseInt(qtyInput.value, 10) || 1)); qtyInput.value = state.qty; }
    update();
  });
  form.addEventListener('click', function (e) {
    var s = e.target.closest('[data-step]'); if (!s) return;
    state.qty = Math.max(1, Math.min(20, state.qty + parseInt(s.getAttribute('data-step'), 10)));
    qtyInput.value = state.qty; update();
  });
  function addToCart(btn) {
    btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
    O.envol($('.gal__slide img'), function () {
      btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy');
      O.Cart.add(p.handle, state.variant, state.qty, { sub: state.sub });
      O.Drawer.open(btn);
    });
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); addToCart($('[data-atc]')); });
  stickyBtn.addEventListener('click', function () { addToCart(stickyBtn); });
  update();

  /* livraison : rafraîchie chaque minute (heure limite réelle, pas de faux minuteur) */
  var dEl = $('[data-delivery]');
  if (dEl) setInterval(function () { dEl.textContent = deliveryText(O.delivery()); }, 60000);

  /* ---------- Galerie : défilement, miniatures ---------- */
  var track = $('.gal__track'), thumbs = $$('.gal__thumb'), gi = $('[data-gal-i]');
  function setActive(i) {
    thumbs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); });
    if (gi) gi.textContent = i + 1;
  }
  thumbs.forEach(function (t) {
    t.addEventListener('click', function () {
      var i = parseInt(t.getAttribute('data-gal'), 10);
      track.scrollTo({ left: track.clientWidth * i, behavior: O.reduceMotion.matches ? 'auto' : 'smooth' });
      setActive(i);
    });
  });
  var raf;
  track.addEventListener('scroll', function () {
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(function () { setActive(Math.round(track.scrollLeft / track.clientWidth)); });
  }, { passive: true });
  track.addEventListener('keydown', function (e) {
    var i = Math.round(track.scrollLeft / track.clientWidth);
    if (e.key === 'ArrowRight' && i < thumbs.length - 1) { e.preventDefault(); thumbs[i + 1].click(); }
    if (e.key === 'ArrowLeft' && i > 0) { e.preventDefault(); thumbs[i - 1].click(); }
  });

  /* ---------- Accordéons ---------- */
  function setAcc(acc, open) {
    acc.classList.toggle('is-open', open);
    $('.acc__btn', acc).setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  $$('.acc__btn').forEach(function (b) { b.addEventListener('click', function () { var a = b.closest('.acc'); setAcc(a, !a.classList.contains('is-open')); }); });
  document.addEventListener('click', function (e) {
    var l = e.target.closest('[data-open-acc]'); if (!l) return;
    e.preventDefault();
    var acc = document.getElementById('acc-' + l.getAttribute('data-open-acc'));
    setAcc(acc, true);
    acc.scrollIntoView({ behavior: O.reduceMotion.matches ? 'auto' : 'smooth', block: 'center' });
    $('.acc__btn', acc).focus({ preventScroll: true });
  });

  /* ---------- ATC collant (mobile) ---------- */
  var sticky = $('[data-sticky]'), atc = $('[data-atc]');
  var stickyOn = null, stickyRaf = 0;
  function checkSticky() {
    stickyRaf = 0;
    var past = atc.getBoundingClientRect().bottom < 0;
    if (past === stickyOn) return;
    stickyOn = past;
    sticky.classList.toggle('is-on', past);
    sticky.setAttribute('aria-hidden', past ? 'false' : 'true');
    stickyBtn.tabIndex = past ? 0 : -1;
  }
  window.addEventListener('scroll', function () { if (!stickyRaf) stickyRaf = requestAnimationFrame(checkSticky); }, { passive: true });
  window.addEventListener('resize', checkSticky);
  checkSticky();

  O.reveal();
})();
