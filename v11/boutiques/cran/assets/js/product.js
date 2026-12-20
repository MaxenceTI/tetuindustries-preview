/* CRAN/ · fiche produit : un seul gabarit rendu depuis le catalogue (?p=handle) */
(function () {
  'use strict';
  var C = window.CRAN, $ = C.$, $$ = C.$$, S = C.settings;
  var root = $('#pdp'); if (!root) return;

  var handle = new URLSearchParams(location.search).get('p') || 'hoodie-lourd-480';
  var p = C.byHandle(handle);
  if (!p) {
    root.innerHTML = '<div class="e404"><p class="wide">404</p><p class="up">Cette pièce n’existe pas (ou plus). Les drops ne reviennent jamais.</p><p><a class="btn btn--signal" href="collection.html">VOIR LE DROP 04 →</a></p></div>';
    document.title = 'Pièce introuvable · CRAN/04';
    return;
  }
  document.title = p.name + ' · ' + C.price(p.price) + ' · CRAN/04';
  var md = $('meta[name="description"]'); if (md) md.setAttribute('content', p.short);

  var state = { size: p.sizes.length === 1 ? p.sizes[0] : null, color: p.colors[0], qty: 1 };

  /* ---------- Fiches de mesures SVG (vêtement à plat, coté) ---------- */
  function measureSVG(kind) {
    var g = C.sizeGuides[kind] || C.sizeGuides.top;
    var ref = g.rows[Math.min(2, g.rows.length - 1)];
    var L = 'stroke="#F2F2EE" stroke-width="2" fill="none"', D = 'stroke="#FF4D00" stroke-width="2"', T = 'fill="#F2F2EE" font-family="Plex Mono, monospace" font-size="15" letter-spacing="1"';
    var tk = function (x1, y1, x2, y2) { return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" ' + D + '/>'; };
    var dim = function (x1, y1, x2, y2, label, lx, ly, anchor) {
      var vertical = x1 === x2;
      var ends = vertical ? tk(x1 - 8, y1, x1 + 8, y1) + tk(x2 - 8, y2, x2 + 8, y2) : tk(x1, y1 - 8, x1, y1 + 8) + tk(x2, y2 - 8, x2, y2 + 8);
      return tk(x1, y1, x2, y2) + ends + '<text x="' + lx + '" y="' + ly + '" ' + T + ' text-anchor="' + (anchor || 'middle') + '" fill="#FF4D00">' + label + '</text>';
    };
    var shape = '', dims = '';
    if (kind === 'hood' || kind === 'top' || kind === 'jacket') {
      var hood = kind === 'hood' ? '<path d="M250 110 C250 40 350 40 350 110" ' + L + '/>' : '';
      var collar = kind === 'jacket' ? '<path d="M262 110 L300 150 L338 110" ' + L + '/><line x1="300" y1="150" x2="300" y2="450" stroke="#F2F2EE" stroke-width="2" stroke-dasharray="6 6"/>' : '<path d="M262 110 Q300 140 338 110" ' + L + '/>';
      var sleeveLong = kind !== 'top';
      shape = hood + collar +
        '<path d="M262 110 L190 130 L' + (sleeveLong ? '90 370 L140 390 L200 230' : '120 230 L170 262 L200 220') + ' L200 450 L400 450 L400 ' + (sleeveLong ? '230 L460 390 L510 370' : '220 L430 262 L480 230') + ' L410 130 L338 110" ' + L + '/>';
      dims = dim(200, 490, 400, 490, g.cols[1] + ' ' + ref[1] + ' CM', 300, 520) +
        dim(600, 110, 600, 450, ref[2] + ' CM', 612, 285, 'start') +
        '<text x="612" y="305" ' + T + ' fill="#8E8E88">' + g.cols[2] + '</text>' +
        (sleeveLong ? tk(428, 116, 530, 356) + '<text x="470" y="96" ' + T + ' fill="#FF4D00">' + g.cols[3] + ' ' + ref[3] + ' CM</text>' : dim(190, 80, 410, 80, g.cols[3] + ' ' + ref[3] + ' CM', 300, 66));
    } else if (kind === 'pants') {
      shape = '<path d="M220 70 L380 70 L400 470 L320 470 L300 190 L280 470 L200 470 Z" ' + L + '/><line x1="220" y1="96" x2="380" y2="96" ' + L + '/>' +
        '<rect x="196" y="200" width="30" height="50" ' + L + '/><rect x="374" y="200" width="30" height="50" ' + L + '/>';
      dims = dim(220, 40, 380, 40, g.cols[1] + ' ' + ref[1] + ' CM', 300, 26) +
        dim(450, 190, 450, 470, ref[2] + ' CM', 462, 330, 'start') + '<text x="462" y="350" ' + T + ' fill="#8E8E88">' + g.cols[2] + '</text>' +
        dim(320, 500, 400, 500, g.cols[3] + ' ' + ref[3] + ' CM', 360, 530);
    } else if (kind === 'beanie') {
      shape = '<path d="M200 380 L200 220 C200 110 400 110 400 220 L400 380 Z" ' + L + '/><line x1="200" y1="300" x2="400" y2="300" ' + L + '/>' +
        [230, 260, 290, 320, 350, 380].map(function (x) { return '<line x1="' + x + '" y1="300" x2="' + x + '" y2="380" stroke="#8E8E88" stroke-width="1"/>'; }).join('');
      dims = dim(450, 140, 450, 380, ref[2] + ' CM', 462, 260, 'start') + '<text x="462" y="280" ' + T + ' fill="#8E8E88">HAUTEUR</text>' +
        dim(150, 300, 150, 380, ref[3] + ' CM', 138, 345, 'end') + dim(200, 420, 400, 420, 'TOUR ' + ref[1] + ' CM', 300, 450);
    } else {
      shape = '<path d="M260 60 L340 60 L340 330 L420 400 C440 420 420 460 390 460 L290 460 C265 460 260 440 260 420 Z" ' + L + '/><line x1="260" y1="100" x2="340" y2="100" ' + L + '/>';
      dims = dim(220, 60, 220, 330, '22 CM', 208, 200, 'end') + '<text x="208" y="220" ' + T + ' text-anchor="end" fill="#8E8E88">TIGE</text>' +
        dim(260, 500, 440, 500, 'PIED ' + g.rows[0][2] + ' CM', 350, 530);
    }
    return '<svg viewBox="0 0 720 600" role="img" aria-label="' + C.esc(p.gallery.find(function (x) { return x.svg; }).alt) + '">' +
      '<defs><pattern id="gr" width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="rgba(242,242,238,.07)" stroke-width="1"/></pattern></defs>' +
      '<rect width="720" height="600" fill="url(#gr)"/><g transform="translate(40 0)">' + shape + dims + '</g>' +
      '<text x="16" y="588" ' + T + ' fill="#8E8E88">FICHE DE MESURES · TAILLE ' + ref[0] + ' · CM · ±1 CM</text></svg>';
  }

  /* ---------- Galerie ---------- */
  var total = p.gallery.length;
  var gal = p.gallery.map(function (g, i) {
    var n = '<span class="gal-item__n">' + C.pad(i + 1) + '/' + C.pad(total) + '</span>';
    if (g.svg) return '<figure class="gal-item gal-item--wide measure">' + n + measureSVG(g.svg) + '</figure>';
    if (g.type === 'typo') return '<figure class="gal-item gal-item--typo gal-item--wide" role="img" aria-label="' + C.esc(g.alt) + '">' + n + '<span class="meta">LOT DE 3 PAIRES · 39-42 / 43-46</span><span class="typo-art">CHAUS&shy;SETTES<br><em>×3</em></span><span class="meta">COTON PEIGNÉ 80 % · CÔTES HAUTES 22 CM · BARCELOS (PT)</span></figure>';
    return '<figure class="gal-item">' + n + C.imgTag(g.img, g.alt, { pos: g.pos, zoom: g.zoom, eager: i === 0, sizes: '(min-width:1024px) 31vw, 100vw' }) + '</figure>';
  }).join('');

  /* ---------- Bloc achat ---------- */
  var sh = C.shipping();
  var stockTot = C.stockTotal(p);
  var unit = p.units ? ' <span class="meta">· soit ' + C.price(Math.round(p.price / p.units)) + ' ' + p.unitLabel + '</span>' : '';
  var colors = p.colors.length > 1
    ? '<div><p class="opt-head"><span>COULEUR' + C.NNBSP + ': <b id="color-val">' + state.color + '</b></span><span class="meta">PHOTO' + C.NNBSP + ': ' + (p.photoColor || '-') + '</span></p><div class="colors" role="radiogroup" aria-label="Couleur">' +
      p.colors.map(function (c, i) { return '<button type="button" class="size" role="radio" aria-checked="' + (i === 0) + '" data-color="' + c + '"' + (i ? ' tabindex="-1"' : '') + '>' + c + '</button>'; }).join('') + '</div>' +
      '<p class="meta" style="margin-top:8px">La couleur ne change pas la photo, toutes les vues montrent le coloris ' + (p.photoColor || '').toLowerCase() + '.</p></div>'
    : '<div><p class="opt-head"><span>COULEUR' + C.NNBSP + ': <b>' + p.colors[0] + '</b></span><span class="meta">COLORIS UNIQUE</span></p></div>';
  var sizesHTML = p.sizes.length === 1 && p.sizes[0] === 'TU'
    ? '<div><p class="opt-head"><span>TAILLE' + C.NNBSP + ': <b>UNIQUE</b></span><button type="button" class="link-u meta" data-guide>GUIDE DES TAILLES</button></p><p class="stock-line" id="stock-line"></p></div>'
    : '<div id="size-block"><p class="opt-head"><span id="size-lbl">TAILLE' + C.NNBSP + ': <b id="size-val">CHOISIS</b></span><button type="button" class="link-u meta" data-guide>GUIDE DES TAILLES</button></p>' +
      '<div class="sizes sizes--pdp" role="radiogroup" aria-labelledby="size-lbl">' + p.sizes.map(function (s, i) {
        var left = C.stockLeft(p.handle, s);
        return '<button type="button" class="size" role="radio" aria-checked="false" data-size="' + C.esc(s) + '"' + (left <= 0 ? ' aria-disabled="true" aria-label="' + s + ', épuisé"' : '') + (i ? ' tabindex="-1"' : '') + '>' + s + '</button>';
      }).join('') + '</div><p class="err" id="size-err" role="alert" hidden>CHOISIS UNE TAILLE D’ABORD.</p>' +
      '<p class="stock-line" id="stock-line"></p><p class="meta" style="margin-top:6px">' + C.esc(p.model) + '</p></div>';

  var html =
    '<div class="gal-wrap span-all d-5"><div class="gallery" id="gallery" tabindex="0" aria-label="Galerie, ' + total + ' vues">' + gal + '</div><span class="gal-counter" id="gal-counter" aria-hidden="true">01/' + C.pad(total) + '</span></div>' +
    '<div class="buy-col span-all d-3"><aside class="buy" aria-label="Achat"><div class="buy__inner">' +
    '<nav class="buy__crumb" aria-label="Fil d’Ariane"><a href="index.html">CRAN/</a><span aria-hidden="true">/</span><a href="collection.html">DROP 04</a><span aria-hidden="true">/</span><a href="collection.html?cat=' + p.cat.toLowerCase() + '">' + p.cat + '</a><span aria-hidden="true">/</span><span aria-current="page">' + p.n + '</span></nav>' +
    '<div><h1>' + C.esc(p.name).replace('LOURD', 'LOURD<br>').replace('PÉRIPH', '<br>PÉRIPH').replace('CRAN/04', '<br>CRAN/04').replace('NUIT', '<br>NUIT').replace('CHANTIER', '<br>CHAN&shy;TIER').replace('×3', '<br>×3') + '</h1>' +
    '<div class="buy__price" style="margin-top:18px"><p><span class="p tnum">' + C.price(p.price) + '</span>' + unit + '</p><p class="meta">TVA INCLUSE</p></div>' +
    '<p class="card__stock" style="margin-top:10px"><span>LOT 04 · <span id="stock-tot" class="tnum">' + C.pad(stockTot, 3) + '</span>/' + S.dropSize + ' RESTANTS</span>' + '<span id="stock-bar">' + C.ascii(stockTot / S.dropSize, 10) + '</span></p></div>' +
    '<div class="desc"><p>' + C.esc(p.short) + '</p></div>' +
    colors + sizesHTML +
    '<div><div class="buy-row"><div class="qty" role="group" aria-label="Quantité"><button type="button" data-pq="-1" aria-label="Diminuer la quantité">−</button><input id="qty" type="number" inputmode="numeric" min="1" max="10" value="1" aria-label="Quantité"><button type="button" data-pq="1" aria-label="Augmenter la quantité">+</button></div>' +
    '<button type="button" class="btn btn--signal" id="atc">AJOUTER · ' + C.price(p.price) + '</button></div>' +
    '<p class="meta" style="margin-top:10px">CB · APPLE PAY · PAYPAL · PAIEMENT SÉCURISÉ</p></div>' +
    '<div class="ship">' +
    '<p class="ship__row"><span class="ico" aria-hidden="true">→</span><span>' + (sh.sameDay ? 'COMMANDE AVANT 14:00 → EXPÉDIÉ AUJOURD’HUI' : 'EXPÉDIÉ ' + sh.shipLabel + ' (' + sh.shipFull + ')') + '<br><b class="strong">CHEZ TOI ' + sh.deliveryFull + '</b> <span class="meta">· COLISSIMO 48 H</span></span></p>' +
    '<p class="ship__row"><span class="ico" aria-hidden="true">€</span><span>LIVRAISON ' + C.price(S.shipping) + ' · <b class="strong">OFFERTE DÈS ' + C.price(S.freeShipping) + '</b></span></p>' +
    '<p class="ship__row"><span class="ico" aria-hidden="true">↺</span><span><a href="#acc-livraison" data-open-acc="livraison">RETOURS 14 J, ÉCHANGE DE TAILLE GRATUIT</a></span></p>' +
    '</div>' +
    '<div class="acc" id="acc">' +
    acc('details', 'DÉTAILS', p.acc.details) +
    acc('matiere', 'MATIÈRE & FABRICATION', p.acc.matiere) +
    acc('taille', 'TAILLE & COUPE', p.acc.taille + '<p><button type="button" class="link-u" data-guide>Ouvrir le guide des tailles (cm)</button></p>') +
    acc('livraison', 'LIVRAISON & RETOURS', RETOURS_HTML()) +
    '</div></div></aside>' +
    '<div class="buy-col__fill" aria-hidden="true"><span class="meta">' + p.ref + ' · LOT 04</span><span class="wide">300<br>PIÈCES</span><span class="buy-col__stamp">FABRIQUÉ AU PORTUGAL · PAS DE RÉASSORT</span></div></div>';

  function RETOURS_HTML() {
    return '<p>Expédition depuis Montreuil sous 24 h ouvrées (commande avant 14:00, du lundi au vendredi). Colissimo suivi 48 h' + C.NNBSP + ': ' + C.price(S.shipping) + ', offerte dès ' + C.price(S.freeShipping) + '. Express 24 h offerte dès ' + C.price(S.expressTier) + '.</p>' +
      '<p>Retours sous 14 jours, pièce non portée, étiquette en place. <strong>Échange de taille gratuit</strong>' + C.NNBSP + ': on t’envoie l’étiquette retour par e-mail, tu déposes en point relais. Remboursement sous 5 jours ouvrés après réception.</p>';
  }
  function acc(id, title, body) {
    return '<div class="acc__item"><h2 class="mono" style="font:inherit;text-transform:none;letter-spacing:0;line-height:inherit;font-stretch:100%"><button type="button" class="acc__btn" id="acc-' + id + '" aria-expanded="false" aria-controls="accp-' + id + '"><span>' + title + '</span><span aria-hidden="true">[+]</span></button></h2>' +
      '<div class="acc__panel" id="accp-' + id + '" role="region" aria-labelledby="acc-' + id + '" hidden>' + body + '</div></div>';
  }

  root.innerHTML = html;

  /* ---------- Cross-sell + avis ---------- */
  var cs = $('#cross');
  if (cs) cs.innerHTML = p.cross.map(C.byHandle).map(function (x) { return C.cardHTML(x, { cls: 'span-2 d-2' }); }).join('');
  var rv = $('#pdp-reviews');
  if (rv) {
    var list = C.reviews.filter(function (r) { return r.p === p.handle; });
    list = list.concat(C.reviews.filter(function (r) { return r.p !== p.handle; })).slice(0, 2);
    rv.innerHTML = list.map(ticketHTML).join('');
  }
  function ticketHTML(r) {
    var rp = C.byHandle(r.p);
    return '<article class="ticket span-4 d-4"><p class="ticket__head"><span>TICKET ' + r.t + '</span><span>' + r.d + ' · ' + r.h + '</span></p>' +
      '<p class="ticket__txt">' + C.esc(r.txt) + '</p><p class="ticket__foot"><span>' + r.who + '<br><span class="meta">' + C.esc(rp.name) + ' · ' + r.v + '</span></span><span class="fit">FIT' + C.NNBSP + ': ' + r.fit + '</span></p></article>';
  }

  /* ---------- Stock par taille ---------- */
  function renderStock() {
    var line = $('#stock-line');
    var tot = C.stockTotal(p);
    $('#stock-tot').textContent = C.pad(tot, 3);
    $('#stock-bar').innerHTML = C.ascii(tot / S.dropSize, 10);
    $$('[data-size]', root).forEach(function (b) {
      var left = C.stockLeft(p.handle, b.dataset.size);
      if (left <= 0) { b.setAttribute('aria-disabled', 'true'); b.setAttribute('aria-label', b.dataset.size + ', épuisé'); }
      else { b.removeAttribute('aria-disabled'); b.removeAttribute('aria-label'); }
    });
    if (!line) return;
    if (!state.size) { line.innerHTML = '<span class="meta">STOCK AFFICHÉ PAR TAILLE · FIXE, PAS DE RÉASSORT</span>'; return; }
    var left = C.stockLeft(p.handle, state.size);
    var label = state.size === 'TU' ? '' : ' EN ' + state.size;
    line.innerHTML = left > 0
      ? '<span><b class="tnum">' + C.pad(left) + '</b> RESTANTS' + label + '</span><span class="meta">SUR ' + p.stock[state.size] + ' AU LANCEMENT</span>'
      : '<span class="signal-txt strong">ÉPUISÉ' + label + '</span><span class="meta">PAS DE RÉASSORT</span>';
  }

  /* ---------- Groupes radio (tailles, couleurs) avec flèches clavier ---------- */
  function radio(group, attr, onPick) {
    if (!group) return;
    var btns = $$('[' + attr + ']', group);
    function pick(b, focus) {
      btns.forEach(function (x) { x.setAttribute('aria-checked', String(x === b)); x.tabIndex = x === b ? 0 : -1; });
      if (focus) b.focus();
      onPick(b);
    }
    group.addEventListener('click', function (e) {
      var b = e.target.closest('[' + attr + ']'); if (!b) return;
      if (b.getAttribute('aria-disabled') === 'true') return;
      pick(b);
    });
    group.addEventListener('keydown', function (e) {
      var i = btns.indexOf(document.activeElement); if (i < 0) return;
      var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0;
      if (!d) return;
      e.preventDefault();
      var j = i;
      do { j = (j + d + btns.length) % btns.length; } while (btns[j].getAttribute('aria-disabled') === 'true' && j !== i);
      pick(btns[j], true);
    });
  }
  radio($('.sizes--pdp', root), 'data-size', function (b) {
    state.size = b.dataset.size;
    $('#size-val').textContent = state.size;
    $('#size-err').hidden = true;
    syncSticky(); renderStock(); highlightGuide();
  });
  radio($('.colors', root), 'data-color', function (b) {
    state.color = b.dataset.color; $('#color-val').textContent = state.color;
  });

  /* ---------- Quantité ---------- */
  var qty = $('#qty');
  function setQty(n) {
    var max = state.size ? Math.max(1, Math.min(10, C.stockLeft(p.handle, state.size))) : 10;
    state.qty = Math.max(1, Math.min(max, n || 1));
    qty.value = state.qty;
    $('#atc').textContent = 'AJOUTER · ' + C.price(p.price * state.qty);
    $('[data-pq="-1"]', root).disabled = state.qty <= 1;
    $('[data-pq="1"]', root).disabled = state.qty >= max;
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pq]'); if (b) setQty(state.qty + +b.dataset.pq);
  });
  qty.addEventListener('change', function () { setQty(parseInt(qty.value, 10)); });
  setQty(1);

  /* ---------- Ajouter au panier ---------- */
  function add(from) {
    if (!state.size) {
      var err = $('#size-err'); err.hidden = false;
      var first = $('.sizes--pdp [data-size]:not([aria-disabled="true"])', root);
      if (from === 'sticky') { $('#sticky-size').focus(); C.toast('TAILLE', 'CHOISIS UNE TAILLE'); }
      else if (first) first.focus();
      return;
    }
    var ok = C.addToCart(p.handle, state.size, state.color, state.qty, from === 'sticky' ? $('#sticky-atc button') : $('#atc'));
    if (ok) {
      var b = $('#atc'); b.textContent = 'AJOUTÉ ✓';
      setTimeout(function () { setQty(1); renderStock(); }, 1200);
      renderStock();
    }
  }
  $('#atc').addEventListener('click', function () { add('main'); });

  /* ---------- Accordéons (ouverture instantanée) ---------- */
  function toggleAcc(btn, force) {
    var open = force != null ? force : btn.getAttribute('aria-expanded') !== 'true';
    btn.setAttribute('aria-expanded', String(open));
    btn.lastElementChild.textContent = open ? '[−]' : '[+]';
    document.getElementById(btn.getAttribute('aria-controls')).hidden = !open;
  }
  root.addEventListener('click', function (e) {
    var b = e.target.closest('.acc__btn'); if (b) toggleAcc(b);
    var o = e.target.closest('[data-open-acc]');
    if (o) { e.preventDefault(); var t = $('#acc-' + o.dataset.openAcc); toggleAcc(t, true); t.focus(); t.scrollIntoView({ block: 'center' }); }
  });

  /* ---------- Guide des tailles ---------- */
  var guide = $('#guide');
  function highlightGuide() {
    $$('#guide tbody tr').forEach(function (tr) { tr.classList.toggle('is-sel', tr.dataset.s === state.size); });
  }
  if (guide) {
    var g = C.sizeGuides[p.kind];
    $('#guide-body').innerHTML = '<p class="up">' + C.esc(p.name) + ', mesures à plat, en cm (±1 cm).</p>' +
      '<div class="table-scroll"><table class="size-table"><thead><tr>' + g.cols.map(function (c) { return '<th scope="col">' + c + '</th>'; }).join('') + '</tr></thead><tbody>' +
      g.rows.map(function (r) { return '<tr data-s="' + r[0] + '">' + r.map(function (v, i) { return i ? '<td class="tnum">' + v + '</td>' : '<th scope="row" style="color:inherit;font-weight:600;font-size:13px">' + v + '</th>'; }).join('') + '</tr>'; }).join('') +
      '</tbody></table></div><p class="meta">' + C.esc(p.model) + '. ' + (p.fit === 'ample' ? 'Coupe ample : taille normalement pour le tombé voulu, une en dessous pour un fit classique.' : 'Coupe normale : prends ta taille habituelle.') + '</p>';
    highlightGuide();
    root.addEventListener('click', function (e) { var b = e.target.closest('[data-guide]'); if (b) C.openOverlay(guide, { returnTo: b, focus: '.close-x' }); });
  }

  /* ---------- Galerie mobile : compteur 01/05 ---------- */
  var galEl = $('#gallery'), counter = $('#gal-counter');
  galEl.addEventListener('scroll', function () {
    var i = Math.round(galEl.scrollLeft / galEl.clientWidth);
    counter.textContent = C.pad(Math.min(total, i + 1)) + '/' + C.pad(total);
  }, { passive: true });

  /* ---------- ATC collant mobile ---------- */
  var sticky = $('#sticky-atc');
  var sel = $('#sticky-size');
  function syncSticky() {
    if (!sticky) return;
    sel.value = state.size || '';
    $('#sticky-btn').textContent = 'AJOUTER · ' + C.price(p.price * state.qty);
  }
  if (sticky) {
    sel.innerHTML = (p.sizes.length > 1 ? '<option value="">TAILLE</option>' : '') + p.sizes.map(function (s) {
      var left = C.stockLeft(p.handle, s);
      return '<option value="' + C.esc(s) + '"' + (left <= 0 ? ' disabled' : '') + '>' + (s === 'TU' ? 'TAILLE UNIQUE' : s) + (left <= 0 ? ' · ÉPUISÉ' : '') + '</option>';
    }).join('');
    sel.addEventListener('change', function () {
      var b = $('.sizes--pdp [data-size="' + sel.value + '"]', root);
      if (b) b.click(); else { state.size = sel.value || null; renderStock(); }
    });
    $('#sticky-btn').addEventListener('click', function () { add('sticky'); });
    syncSticky();
    var atc = $('#atc');
    // Visible dès que le bouton principal est passé au-dessus de l'écran (vérifié au scroll :
    // un IntersectionObserver rate les sauts d'ancre qui « enjambent » le bouton)
    var ticking = false;
    // Masqué dès que le pied de page entre à l'écran : la barre ne couvre jamais les liens légaux
    var foot = $('.site-footer');
    var check = function () {
      ticking = false;
      var show = atc.getBoundingClientRect().bottom < 0 && !(foot && foot.getBoundingClientRect().top < window.innerHeight);
      if (sticky.hidden === show) { sticky.hidden = !show; document.body.classList.toggle('has-sticky', show); }
    };
    window.addEventListener('scroll', function () { if (!ticking) { ticking = true; requestAnimationFrame(check); } }, { passive: true });
    window.addEventListener('resize', check);
    check();
  }

  renderStock();
  document.addEventListener('cart:change', function () { renderStock(); setQty(state.qty); });
  C.initCuts();
})();
