/* Ouvrée, fiche produit : galerie, variantes, cotes SVG, ATC sticky */
(function (w, d) {
  'use strict';
  var O = w.Ouvree;
  var params = new URLSearchParams(w.location.search);
  var p = O.byHandle(params.get('p') || 'bols-ligne-claire');
  var root = d.getElementById('pdp');
  if (!root) return;
  if (!p) {
    root.innerHTML = '<div class="notfound"><h1>Cette pièce n’est plus là.</h1><p><a class="btn" href="collection.html">Voir la collection</a></p></div>';
    return;
  }
  d.title = p.name + ' · Ouvrée';
  var desc = d.querySelector('meta[name="description"]');
  if (desc) desc.setAttribute('content', p.tagline + ' Grès tourné et lin lavé, faits à la main.');

  var state = { view: 0, format: (p.variants && p.variants[0] && p.variants[0].opts[0]) || null, qty: 1 };
  var artisan = O.DATA.ARTISANS[p.artisan];
  var S = O.DATA.SHIP;

  function num(n) { return String(n).replace('.', ','); }
  function dimSVG(dim) {
    if (!dim) return '';
    var NB = O.DATA.NB, cm = function (n) { return num(n) + NB + 'cm'; };
    var T = function (x, y, txt, anchor) { return '<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '"' + (anchor ? ' text-anchor="' + anchor + '"' : '') + ' fill="currentColor">' + txt + '</text>'; };
    var L = function (x1, y1, x2, y2, extra) { return '<line x1="' + x1.toFixed(1) + '" y1="' + y1.toFixed(1) + '" x2="' + x2.toFixed(1) + '" y2="' + y2.toFixed(1) + '" stroke="currentColor"' + (extra || '') + '/>'; };
    /* cote horizontale (au-dessus) et verticale (à droite), avec petits taquets */
    var hDim = function (x1, x2, y, txt) { return L(x1, y, x2, y, ' stroke-width="1"') + L(x1, y - 5, x1, y + 5) + L(x2, y - 5, x2, y + 5) + T((x1 + x2) / 2, y - 8, txt, 'middle'); };
    var vDim = function (x, y1, y2, txt) { return L(x, y1, x, y2, ' stroke-width="1"') + L(x - 5, y1, x + 5, y1) + L(x - 5, y2, x + 5, y2) + T(x + 10, (y1 + y2) / 2 + 4, txt); };
    var art = '', aria, note;
    if (dim.kind === 'cloth') {
      var s = Math.min(200 / dim.w, 140 / dim.h), W = dim.w * s, H = dim.h * s, x = 150 - W / 2, y = 48;
      art = '<rect x="' + x.toFixed(1) + '" y="' + y + '" width="' + W.toFixed(1) + '" height="' + H.toFixed(1) + '" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
        '<rect x="' + (x + 6).toFixed(1) + '" y="' + (y + 6) + '" width="' + (W - 12).toFixed(1) + '" height="' + (H - 12).toFixed(1) + '" fill="none" stroke="currentColor" stroke-dasharray="3 4" opacity=".5"/>' +
        hDim(x, x + W, y - 16, cm(dim.w)) + vDim(x + W + 18, y, y + H, cm(dim.h));
      aria = 'largeur ' + cm(dim.w) + ', longueur ' + cm(dim.h);
      note = 'Format ' + num(dim.w) + NB + '×' + NB + cm(dim.h) + ', mesuré après lavage, ourlets compris.';
    } else {
      var sc = Math.min(200 / dim.d, 110 / dim.h), rx = dim.d * sc / 2, Hh = dim.h * sc, cx = 140, cy = 74;
      var ry = Math.max(4, rx * 0.28);
      var taper = { bowl: 0.62, plate: 0.78, cup: 0.9, pitcher: 0.86, vase: 0.92 }[dim.kind] || 0.85;
      var rb = rx * taper, ryb = ry * taper, yb = cy + Hh;
      art = '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + rx.toFixed(1) + '" ry="' + ry.toFixed(1) + '" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
        '<path d="M' + (cx - rx).toFixed(1) + ' ' + cy + ' L' + (cx - rb).toFixed(1) + ' ' + yb.toFixed(1) + ' A' + rb.toFixed(1) + ' ' + ryb.toFixed(1) + ' 0 0 0 ' + (cx + rb).toFixed(1) + ' ' + yb.toFixed(1) + ' L' + (cx + rx).toFixed(1) + ' ' + cy + '" fill="none" stroke="currentColor" stroke-width="1.5"/>';
      var right = cx + rx;
      if (dim.kind === 'cup' || dim.kind === 'pitcher') {
        var hx = Math.max(16, Hh * 0.38), ya = cy + Hh * 0.22, yz = cy + Hh * 0.68;
        var xa = cx + rx - (rx - rb) * 0.22, xz = cx + rx - (rx - rb) * 0.68;
        art += '<path d="M' + xa.toFixed(1) + ' ' + ya.toFixed(1) + ' C' + (xa + hx).toFixed(1) + ' ' + ya.toFixed(1) + ' ' + (xz + hx).toFixed(1) + ' ' + yz.toFixed(1) + ' ' + xz.toFixed(1) + ' ' + yz.toFixed(1) + '" fill="none" stroke="currentColor" stroke-width="1.5"/>';
        right = xa + hx * 0.8;
      }
      art += hDim(cx - rx, cx + rx, cy - ry - 16, 'Ø' + NB + cm(dim.d)) + vDim(right + 18, cy, yb, cm(dim.h));
      aria = 'diamètre ' + cm(dim.d) + ', hauteur ' + cm(dim.h) + (dim.vol ? ', contenance ' + dim.vol + NB + 'cl' : '');
      note = 'Ø' + NB + cm(dim.d) + ', hauteur ' + cm(dim.h) + (dim.vol ? ', contenance ' + dim.vol + NB + 'cl' : '') + '. Tournée à la main, votre pièce peut varier de quelques millimètres.';
    }
    return '<div class="dims"><h2 class="eyebrow">Cotes</h2>' +
      '<svg viewBox="0 0 360 220" role="img" aria-label="Schéma des cotes\u00a0: ' + aria + '">' +
      '<rect x="1" y="1" width="358" height="218" fill="none" stroke="currentColor" stroke-width="1" opacity=".25"/>' + art +
      '</svg><p class="note">' + note + '</p></div>';
  }
  function clothDims(fmt) {
    var m = /(\d+)\s*×\s*(\d+)/.exec(fmt || '');
    return m ? { kind: 'cloth', w: +m[1], h: +m[2] } : p.dims;
  }

  /* Galerie : les photos de la pièce, puis une vue de détail (recadrage agrandi de la première photo, légendé comme tel) */
  var FOCUS = { bols: '50% 40%', pots: '32% 60%', tasse: '45% 78%', vase: '50% 52%', clay: '52% 66%', hero: '30% 82%', serviettes: '58% 42%', table: '48% 58%', bowls: '52% 30%', mug: '45% 80%', plates: '45% 40%', workshop: '50% 70%' };
  /* Nuit du 23/12 : la pièce est dessinée à ses cotes (demi-vue émaillée, demi-coupe), puis la photo de l'atelier */
  var views = p.gallery.map(function (g, i) { return { g: g, label: O.DATA.IMAGES[g] && O.DATA.IMAGES[g].svg ? 'Dessin à l’échelle' : 'À l’atelier' }; });
  function mainHTML(i) {
    var v = views[i];
    if (v.detail) {
      return '<div class="gal-detail" style="--focus:' + (FOCUS[v.g] || '50% 50%') + '">' + O.picture(v.g, { w: 1280, sizes: '(min-width:900px) 50vw, 100vw', alt: '' }) + '</div>';
    }
    return O.picture(v.g, { w: 1280, sizes: '(min-width:900px) 50vw, 100vw', alt: O.DATA.IMAGES[v.g].alt, eager: i === 0 });
  }
  function legend(i) {
    return views[i].label === 'Dessin à l’échelle' ? 'Dessin à l’échelle&#8239;: à gauche l’émail, à droite la coupe et l’épaisseur de la terre.' : 'À l’atelier&#8239;: chaque pièce est tournée à la main, puis cuite à 1&#8239;280&nbsp;°C.';
  }
  function gallery() {
    return '<div class="gallery"><div class="gallery__main" id="gal-main">' + mainHTML(0) + '</div>' +
      '<p class="gallery__legende" id="gal-leg">' + legend(0) + '</p>' +
      '<div class="gallery__thumbs"' + (views.length < 2 ? ' hidden' : '') + '>' + views.map(function (v, i) {
        return '<button type="button" data-v="' + i + '" aria-current="' + (i === 0) + '" aria-label="' + v.label + '"' + (v.detail ? ' class="is-detail" style="--focus:' + (FOCUS[v.g] || '50% 50%') + '"' : '') + '>' + O.picture(v.g, { w: 480, sizes: '80px', alt: '' }) + (v.detail ? '<span>Détail</span>' : '') + '</button>';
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
    return '<div class="acc-body"><p>Les pièces qui se répondent&#8239;:</p><ul class="pair-list">' + p.set.map(function (h) {
      var x = O.byHandle(h); if (!x) return '';
      return '<li><span><a href="produit.html?p=' + h + '">' + O.esc(x.name) + '</a> · ' + O.money(x.price) + '</span><button type="button" class="btn btn--ghost" data-add-set="' + h + '" aria-label="Ajouter ' + O.esc(x.name) + ' au panier">Ajouter</button></li>';
    }).join('') + '</ul></div>';
  }

  root.innerHTML =
    '<div class="pdp">' + gallery() +
    '<div class="buy" id="buy">' +
    '<p class="eyebrow">Ouvrée · ' + (p.matter === 'lin' ? 'Lin' : 'Grès') + '</p>' +
    '<h1>' + O.esc(p.name) + '</h1>' +
    '<p>' + O.esc(p.tagline) + '</p>' +
    '<p class="price-line"><span class="price">' + O.money(p.price) + '</span></p>' +
    (p.unique ? '<p class="note-unique">Pièce unique&#8239;: l’émail et le geste varient un peu d’une fournée à l’autre. La vôtre ne sera pas une copie exacte de la photo.</p>' : '') +
    variant() +
    '<div class="buy__actions"><div class="qty" role="group" aria-label="Quantité"><button type="button" data-qty="-1" aria-label="Diminuer">−</button><output id="b-qty">1</output><button type="button" data-qty="1" aria-label="Augmenter">+</button></div>' +
    '<button type="button" class="btn" id="atc">Ajouter au panier · ' + O.money(p.price) + '</button></div>' +
    '<p class="ship-near">Livraison 6,90' + O.DATA.NB + '€, offerte dès 120' + O.DATA.NB + '€. Retours 30 jours. <a href="livraison-retours.html">Détail</a>.</p>' +
    dimSVG(p.dims && p.dims.kind === 'cloth' ? clothDims(state.format) : p.dims) +
    (artisan ? '<aside class="artisan-card"><p class="eyebrow">L’atelier</p><h2>' + O.esc(artisan.name) + '</h2><p>' + O.esc(artisan.role) + ' · ' + O.esc(artisan.place) + '</p><p>' + O.esc(artisan.text) + '</p></aside>' : '') +
    '<div class="acc"><details><summary>Matière et composition</summary><div class="acc-body"><p>' + O.esc(p.desc) + '</p><p>' + O.esc(p.composition) + '</p></div></details>' +
    '<details><summary>Livraison et retours</summary><div class="acc-body"><p>Livraison 6,90' + O.DATA.NB + '€, offerte dès 120' + O.DATA.NB + '€. Retours sous 30&nbsp;jours, pièce intacte, dans son emballage d’origine.</p></div></details>' +
    (p.set && p.set.length ? '<details><summary>Assortir le service</summary>' + setHTML() + '</details>' : '') +
    '</div></div></div>';

  var sticky = d.getElementById('sticky-atc');
  if (sticky) {
    sticky.innerHTML = '<div><p>' + O.esc(p.name) + '</p><p class="price">' + O.money(p.price) + '</p></div><button type="button" class="btn" id="sticky-btn">Ajouter</button>';
  }

  function paintGal() {
    var main = d.getElementById('gal-main');
    if (main) main.innerHTML = mainHTML(state.view);
    var leg = d.getElementById('gal-leg'); if (leg) leg.innerHTML = legend(state.view);
    d.querySelectorAll('[data-v]').forEach(function (b) { b.setAttribute('aria-current', +b.getAttribute('data-v') === state.view ? 'true' : 'false'); });
  }
  function srcImg() { return d.querySelector('#gal-main img'); }

  root.addEventListener('click', function (e) {
    var g = e.target.closest('[data-v]');
    var v = e.target.closest('[data-k]');
    var q = e.target.closest('[data-qty]');
    var set = e.target.closest('[data-add-set]');
    if (g) { state.view = +g.getAttribute('data-v'); paintGal(); }
    if (v) {
      state[v.getAttribute('data-k')] = v.getAttribute('data-v');
      v.parentNode.querySelectorAll('[data-k]').forEach(function (b) { b.setAttribute('aria-checked', b === v ? 'true' : 'false'); });
      var dimsEl = root.querySelector('.dims');
      if (dimsEl && p.dims && p.dims.kind === 'cloth') dimsEl.outerHTML = dimSVG(clothDims(state.format));
    }
    if (q) {
      state.qty = Math.max(1, state.qty + parseInt(q.getAttribute('data-qty'), 10));
      var out = d.getElementById('b-qty'); if (out) out.textContent = state.qty;
      var atc = d.getElementById('atc'); if (atc) atc.textContent = 'Ajouter au panier · ' + O.money(p.price * state.qty);
    }
    if (set) O.addToCart(set.getAttribute('data-add-set'), {}, 1, set);
    if (e.target.id === 'atc') {
      var opts = {}; if (state.format) opts.format = state.format;
      O.addToCart(p.handle, opts, state.qty, srcImg());
    }
  });
  if (sticky) sticky.addEventListener('click', function (e) {
    if (e.target.id === 'sticky-btn') {
      var opts = {}; if (state.format) opts.format = state.format;
      O.addToCart(p.handle, opts, state.qty, srcImg());
    }
  });

  /* sticky after native ATC leaves the viewport, mobile */
  /* masquée dès que le pied de page entre à l'écran : elle ne couvre jamais les liens légaux */
  var atc = d.getElementById('atc');
  var foot = d.querySelector('.site-footer');
  if (atc && sticky && 'IntersectionObserver' in w) {
    var atcVisible = true, footVisible = false;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.target === atc) atcVisible = en.isIntersecting;
        else footVisible = en.isIntersecting;
      });
      sticky.classList.toggle('is-on', !atcVisible && !footVisible && w.matchMedia('(max-width: 899.98px)').matches);
    }, { threshold: 0 });
    io.observe(atc);
    if (foot) io.observe(foot);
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
