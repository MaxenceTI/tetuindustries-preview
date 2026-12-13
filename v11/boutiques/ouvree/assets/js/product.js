/* Ouvrée, fiche produit : galerie, variantes, cotes SVG, ATC sticky */
(function (w, d) {
  'use strict';
  var O = w.Ouvree;
  var params = new URLSearchParams(w.location.search);
  var p = O.byHandle(params.get('p') || 'saladier-ligne-claire');
  var root = d.getElementById('pdp');
  if (!root) return;
  if (!p) {
    root.innerHTML = '<div class="notfound"><h1>Cette pièce n’est plus là.</h1><p><a class="btn" href="collection.html">Voir la collection</a></p></div>';
    return;
  }
  d.title = p.name + ' · Ouvrée';
  var desc = d.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', p.tagline + ' Maquette, projet conceptuel.');

  var state = { img: p.img, format: (p.variants && p.variants[0] && p.variants[0].opts[0]) || null, qty: 1 };
  var artisan = O.DATA.ARTISANS[p.artisan];
  var S = O.DATA.SHIP;

  function dimSVG(dim) {
    if (!dim) return '';
    var label = '';
    if (dim.kind === 'cloth') label = '<text x="20" y="20">Format ' + dim.w + ' × ' + dim.h + ' cm (schéma, à confirmer)</text>';
    else if (dim.vol) label = '<text x="20" y="20">Ø ' + dim.d + ' cm · h ' + dim.h + ' cm · ' + dim.vol + ' cl (schéma)</text>';
    else label = '<text x="20" y="20">Ø ' + (dim.d || dim.w) + ' cm · h ' + dim.h + ' cm (schéma, à confirmer)</text>';
    var r = Math.min(40, (dim.d || 20) * 1.6);
    return '<div class="dims" aria-hidden="false"><h2 class="eyebrow">Cotes</h2>' +
      '<svg viewBox="0 0 360 200" role="img" aria-label="Schéma des cotes">' +
      '<rect x="1" y="1" width="358" height="198" fill="none" stroke="currentColor" stroke-width="1" opacity=".25"/>' +
      '<ellipse cx="130" cy="110" rx="' + r + '" ry="' + (r * 0.38) + '" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M' + (130 - r) + ' 110 v' + Math.max(24, (dim.h || 10) * 3) + ' q 0 16 ' + r + ' 16 q ' + r + ' 0 ' + r + ' -16 v-' + Math.max(24, (dim.h || 10) * 3) + '" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<line x1="' + (130 - r - 14) + '" y1="110" x2="' + (130 + r + 14) + '" y2="110" stroke="currentColor" stroke-dasharray="3 4" opacity=".6"/>' +
      '<text x="130" y="100" text-anchor="middle" font-size="11" fill="currentColor">Ø ' + (dim.d || dim.w) + '</text>' +
      '<text x="' + (130 + r + 20) + '" y="' + (110 + Math.max(24, (dim.h || 10) * 1.5)) + '" font-size="11" fill="currentColor">h ' + dim.h + '</text>' +
      label + '</svg><p class="note">Schéma indicatif, mesures à confirmer. Les pièces tournées varient légèrement.</p></div>';
  }

  function gallery() {
    var main = state.img;
    return '<div class="gallery"><div class="gallery__main" id="gal-main">' + O.picture(main, { w: 1280, sizes: '(min-width:900px) 50vw, 100vw', alt: O.DATA.IMAGES[main].alt, eager: true }) + '</div>' +
      '<div class="gallery__thumbs">' + p.gallery.map(function (g, i) {
        return '<button type="button" data-g="' + g + '" aria-current="' + (g === main) + '" aria-label="Image ' + (i + 1) + '">' + O.picture(g, { w: 480, sizes: '80px', alt: '' }) + '</button>';
      }).join('') + '</div></div>';
  }

  function variant() {
    if (!p.variants) return '';
    return p.variants.map(function (v) {
      return '<div class="opts"><p id="lbl-' + v.k + '">' + (v.k === 'format' ? 'Format' : v.k) + '</p><div class="row" role="radiogroup" aria-labelledby="lbl-' + v.k + '">' +
        v.opts.map(function (o) {
          return '<button type="button" class="size-btn" role="radio" data-k="' + v.k + '" data-v="' + O.esc(o) + '" aria-checked="' + (state[v.k] === o) + '">' + O.esc(o) + '</button>';
        }).join('') + '</div></div>';
    }).join('');
  }

  function setHTML() {
    if (!p.set || !p.set.length) return '';
    return '<div class="acc-body"><p>Pour assortir le service, dans le récit de la marque :</p><ul>' + p.set.map(function (h) {
      var x = O.byHandle(h); if (!x) return '';
      return '<li><a href="produit.html?p=' + h + '">' + O.esc(x.name) + '</a> · ' + O.money(x.price) + ' <button type="button" class="btn btn--ghost" data-add-set="' + h + '">Ajouter</button></li>';
    }).join('') + '</ul></div>';
  }

  root.innerHTML =
    '<div class="pdp">' + gallery() +
    '<div class="buy" id="buy">' +
    '<p class="eyebrow">Ouvrée · ' + (p.matter === 'lin' ? 'Lin' : 'Grès') + '</p>' +
    '<h1>' + O.esc(p.name) + '</h1>' +
    '<p>' + O.esc(p.tagline) + '</p>' +
    '<p class="price-line"><span class="price">' + O.money(p.price) + '</span> TTC · prix de démonstration</p>' +
    (p.unique ? '<p class="note-unique">Pièce unique : l’émail et le geste varient un peu d’une fournée à l’autre. Ce que vous recevriez, dans une vraie boutique, ne serait pas une copie exacte de la photo.</p>' : '') +
    variant() +
    '<div class="buy__actions"><div class="qty" role="group" aria-label="Quantité"><button type="button" data-qty="-1" aria-label="Diminuer">−</button><output id="b-qty">1</output><button type="button" data-qty="1" aria-label="Augmenter">+</button></div>' +
    '<button type="button" class="btn" id="atc">Ajouter au panier · ' + O.money(p.price) + '</button></div>' +
    '<p class="ship-near">Livraison 6,90' + O.DATA.NB + '€, offerte dès 120' + O.DATA.NB + '€. Retours 30 jours. <a href="livraison-retours.html">Détail</a>. Aucun colis ne part : c’est une maquette.</p>' +
    dimSVG(p.dims) +
    (artisan ? '<aside class="artisan-card"><p class="eyebrow">L’artisan, dans le récit</p><h2>' + O.esc(artisan.name) + '</h2><p>' + O.esc(artisan.role) + ' · ' + O.esc(artisan.place) + '</p><p>' + O.esc(artisan.text) + '</p></aside>' : '') +
    '<div class="acc"><details><summary>Matière et composition</summary><div class="acc-body"><p>' + O.esc(p.desc) + '</p><p>' + O.esc(p.composition) + '</p></div></details>' +
    '<details><summary>Livraison et retours</summary><div class="acc-body"><p>Livraison 6,90' + O.DATA.NB + '€, offerte dès 120' + O.DATA.NB + '€. Retours sous 30 jours, pièce intacte. Dans cette maquette, aucun colis n’est expédié.</p></div></details>' +
    (p.set && p.set.length ? '<details open><summary>Assortir le service</summary>' + setHTML() + '</details>' : '') +
    '</div></div></div>';

  var sticky = d.getElementById('sticky-atc');
  if (sticky) {
    sticky.innerHTML = '<div><p>' + O.esc(p.name) + '</p><p class="price">' + O.money(p.price) + '</p></div><button type="button" class="btn" id="sticky-btn">Ajouter</button>';
  }

  function paintGal() {
    var main = d.getElementById('gal-main');
    if (main) main.innerHTML = O.picture(state.img, { w: 1280, sizes: '(min-width:900px) 50vw, 100vw', alt: O.DATA.IMAGES[state.img].alt, eager: true });
    d.querySelectorAll('[data-g]').forEach(function (b) { b.setAttribute('aria-current', b.getAttribute('data-g') === state.img ? 'true' : 'false'); });
  }

  root.addEventListener('click', function (e) {
    var g = e.target.closest('[data-g]');
    var v = e.target.closest('[data-k]');
    var q = e.target.closest('[data-qty]');
    var set = e.target.closest('[data-add-set]');
    if (g) { state.img = g.getAttribute('data-g'); paintGal(); }
    if (v) { state[v.getAttribute('data-k')] = v.getAttribute('data-v'); v.parentNode.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-checked', b === v ? 'true' : 'false'); }); }
    if (q) {
      state.qty = Math.max(1, state.qty + parseInt(q.getAttribute('data-qty'), 10));
      var out = d.getElementById('b-qty'); if (out) out.textContent = state.qty;
      var atc = d.getElementById('atc'); if (atc) atc.textContent = 'Ajouter au panier · ' + O.money(p.price * state.qty);
    }
    if (set) O.addToCart(set.getAttribute('data-add-set'), {}, 1);
    if (e.target.id === 'atc') {
      var opts = {}; if (state.format) opts.format = state.format;
      O.addToCart(p.handle, opts, state.qty);
    }
  });
  if (sticky) sticky.addEventListener('click', function (e) {
    if (e.target.id === 'sticky-btn') {
      var opts = {}; if (state.format) opts.format = state.format;
      O.addToCart(p.handle, opts, state.qty);
    }
  });

  /* sticky after native ATC leaves the viewport, mobile */
  var atc = d.getElementById('atc');
  if (atc && sticky && 'IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (entries) {
      var hide = !entries[0].isIntersecting && w.matchMedia('(max-width: 899.98px)').matches;
      sticky.classList.toggle('is-on', hide);
    }, { threshold: 0 });
    io.observe(atc);
  }

  /* cross-sell */
  var cross = d.getElementById('cross-grid');
  if (cross) {
    var others = (p.set && p.set.length ? p.set : O.DATA.PRODUCTS.map(function (x) { return x.handle; }))
      .map(O.byHandle).filter(Boolean).filter(function (x) { return x.handle !== p.handle; }).slice(0, 3);
    cross.innerHTML = others.map(function (x) {
      return '<a class="feature-card" href="produit.html?p=' + x.handle + '"><div class="feature-card__media">' +
        O.picture(x.img, { w: 800, sizes: '(min-width:900px) 30vw, 80vw', alt: x.name }) +
        '</div><h3>' + O.esc(x.name) + '</h3><p class="price">' + O.money(x.price) + '</p></a>';
    }).join('');
  }
})(window, document);
