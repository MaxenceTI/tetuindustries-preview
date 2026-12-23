/* ==========================================================================
   YSAURE · scripts communs (vanilla, sans dépendance)
   Panier · tiroirs · méga-menu · menu mobile · pop-up newsletter · toasts ·
   révélations · curseur · livraison estimée · rendu des cartes produit
   ========================================================================== */
(function () {
  'use strict';
  var D = window.YSAURE_DATA;
  var doc = document, root = doc.documentElement;
  var SLUG = 'ysaure';
  var KEY_CART = 'tetu:cart:' + SLUG, KEY_NL = 'tetu:nl:' + SLUG, KEY_PV = 'tetu:pv:' + SLUG;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
  var finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- utilitaires ---------- */
  function $(s, c) { return (c || doc).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); }
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  };
  var nf = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  function money(cents) { return nf.format(cents / 100).replace(/[\u202f\u00a0]/g, '\u00a0'); }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function metalClass(v) { return 'dot--' + v.toLowerCase().replace('or ', '').normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  var ICON = {
    arrow: '<svg class="arrow" viewBox="0 0 22 10" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 5h21M16.5.5 21 5l-4.5 4.5"/></svg>',
    plus: '<svg class="plus" viewBox="0 0 12 12" fill="none" stroke="currentColor" aria-hidden="true"><path d="M6 0v12M0 6h12"/></svg>',
    minus: '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden="true"><path d="M0 5h10"/></svg>',
    plusS: '<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" aria-hidden="true"><path d="M5 0v10M0 5h10"/></svg>',
    x: '<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true"><path d="M1 1l14 14M15 1 1 15"/></svg>',
    xs: '<svg viewBox="0 0 9 9" fill="none" stroke="currentColor" aria-hidden="true"><path d="M.5.5l8 8M8.5.5l-8 8"/></svg>'
  };

  /* ---------- images ---------- */
  function srcset(base, widths) { return widths.map(function (w) { return D.imgPath + base + '-' + w + '.webp ' + w + 'w'; }).join(', '); }
  function imgTag(o) {
    var w = o.widths, last = w[w.length - 1];
    return '<img src="' + D.imgPath + o.base + '-' + (w.length > 1 ? w[0] : last) + '.webp" srcset="' + srcset(o.base, w) + '" sizes="' + (o.sizes || '50vw') + '"' +
      ' width="' + o.ratio[0] + '" height="' + o.ratio[1] + '" alt="' + (o.alt || '') + '"' +
      (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' +
      (o.style ? ' style="' + o.style + '"' : '') + (o.cls ? ' class="' + o.cls + '"' : '') + '>';
  }
  function caseTag(color, open) {
    return '<div class="case' + (open ? ' case--open' : '') + '" data-c="' + (color || 'Sable') + '" role="img" aria-label="Écrin voyage en cuir coloris ' + (color || 'Sable') + (open ? ', ouvert' : '') + '"><div class="case__box"><span class="case__strap"></span></div></div>';
  }
  function productImg(p, o) {
    o = o || {};
    if (p.css) return caseTag(o.color, false);
    return imgTag({ base: p.img.base, widths: p.img.w, ratio: p.img.ratio, alt: o.alt === undefined ? p.img.alt : o.alt, sizes: o.sizes, eager: o.eager, style: o.style });
  }

  /* ---------- prix ---------- */
  function minPrice(p) {
    var m = p.price;
    p.options.forEach(function (o) { if (o.prices) Object.keys(o.prices).forEach(function (k) { m = Math.min(m, o.prices[k]); }); });
    return m;
  }
  function hasVarPrice(p) { return p.options.some(function (o) { return !!o.prices; }); }
  function priceFor(p, opts) {
    var price = p.price;
    p.options.forEach(function (o) { if (o.prices && opts[o.key] && o.prices[opts[o.key]]) price = o.prices[opts[o.key]]; });
    return price;
  }
  function primaryOpt(p) { for (var i = 0; i < p.options.length; i++) if (p.options[i].type !== 'metal') return p.options[i]; return p.options[0]; }
  function optLabel(key, v) { return key === 'taille' ? 'T. ' + v : v; }
  function chooseWord(o) {
    return { taille: 'choisir une taille', diametre: 'choisir un diamètre', longueur: 'choisir une longueur', coloris: 'choisir un coloris' }[o.key] || 'choisir';
  }

  /* ---------- livraison estimée (jours ouvrés, fériés FR) ---------- */
  function easter(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3),
      h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month - 1, day);
  }
  var holidayCache = {};
  function holidays(y) {
    if (holidayCache[y]) return holidayCache[y];
    var e = easter(y), list = ['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'];
    [1, 39, 50].forEach(function (n) { var d = new Date(e); d.setDate(d.getDate() + n); list.push((d.getMonth() + 1) + '-' + d.getDate()); });
    return (holidayCache[y] = list);
  }
  function isBusiness(d) { var w = d.getDay(); return w !== 0 && w !== 6 && holidays(d.getFullYear()).indexOf((d.getMonth() + 1) + '-' + d.getDate()) === -1; }
  function addBusiness(d, n) { var r = new Date(d); while (n > 0) { r.setDate(r.getDate() + 1); if (isBusiness(r)) n--; } return r; }
  function estimate(lead, now) {
    now = now || new Date();
    var cutoff = 14, before = isBusiness(now) && now.getHours() < cutoff;
    var start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    var dispatch = before ? start : addBusiness(start, 1);
    if (lead === 'made') dispatch = addBusiness(dispatch, 15);
    var from = addBusiness(dispatch, 2), to = addBusiness(dispatch, 3); /* 2 à 3 jours ouvrés après expédition */
    return { before: before, from: from, to: to };
  }
  var fDay = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric' });
  var fFull = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  function dayTxt(d, full) { return (full ? fFull : fDay).format(d).replace(/^(\S+) 1$/, '$1 1er').replace(/^(\S+) 1 /, '$1 1er '); }
  function estimateText(lead) {
    var e = estimate(lead), sameMonth = e.from.getMonth() === e.to.getMonth();
    var range = 'entre le ' + (sameMonth ? dayTxt(e.from) : dayTxt(e.from, true)) + ' et le ' + dayTxt(e.to, true);
    return { lead: e.before ? 'Commandez avant 14 h' : 'Commandez aujourd’hui', range: range };
  }

  /* en stock ou fabriquée à la commande, selon la pièce et l'option choisie */
  function leadOf(p, opts) {
    if (p.lead === 'stock') return 'stock';
    if (p.instock) { var k = Object.keys(p.instock)[0]; if (opts[k] === p.instock[k]) return 'stock'; }
    return 'made';
  }

  /* ---------- panier ---------- */
  var cart = store.get(KEY_CART, null);
  if (!cart || !Array.isArray(cart.lines)) cart = { lines: [], gift: { on: false, msg: '' } };
  cart.lines = cart.lines.filter(function (l) { return D.get(l.handle); });
  function saveCart() { store.set(KEY_CART, cart); }
  function lineKey(h, opts, engr) { return h + '|' + Object.keys(opts).sort().map(function (k) { return k + '=' + opts[k]; }).join('&') + '|' + (engr || ''); }
  function cartCount() { return cart.lines.reduce(function (s, l) { return s + l.qty; }, 0); }
  function cartTotal() { return cart.lines.reduce(function (s, l) { return s + priceFor(D.get(l.handle), l.opts) * l.qty; }, 0); }
  function defaultOpts(p) { var o = {}; p.options.forEach(function (op) { if (op.type === 'metal' || op.type === 'leather' || op.values.length === 1) o[op.key] = op.values[0]; }); return o; }
  function addToCart(handle, opts, qty, engraving, silent) {
    var p = D.get(handle); if (!p) return;
    opts = Object.assign(defaultOpts(p), opts || {});
    qty = Math.max(1, Math.min(10, qty || 1));
    var key = lineKey(handle, opts, engraving), line = null;
    cart.lines.forEach(function (l) { if (l.key === key) line = l; });
    if (line) line.qty = Math.min(10, line.qty + qty); else cart.lines.push({ key: key, handle: handle, opts: opts, qty: qty, engraving: engraving || '' });
    saveCart(); renderCart(); bumpCount();
    if (!silent) openDrawer('cart-drawer', $('.cart-btn'));
  }
  function setQty(key, q) {
    cart.lines.forEach(function (l) { if (l.key === key) l.qty = Math.max(1, Math.min(10, q)); });
    saveCart(); renderCart(); bumpCount();
  }
  function removeLine(key) {
    var el = $('.line[data-key="' + CSS.escape(key) + '"]');
    var go = function () { cart.lines = cart.lines.filter(function (l) { return l.key !== key; }); saveCart(); renderCart(); bumpCount(); var f = $('#cart-drawer .drawer__body'); if (f) f.focus(); };
    if (el && !reduce.matches) { el.classList.add('is-leaving'); setTimeout(go, 380); } else go();
  }
  function bumpCount() {
    $$('.cart-count').forEach(function (c) {
      var n = cartCount();
      c.innerHTML = '<span>' + n + '</span>';
      c.classList.remove('is-bump'); void c.offsetWidth; c.classList.add('is-bump');
    });
    $$('[data-cart-label]').forEach(function (b) { b.setAttribute('aria-label', 'Panier, ' + cartCount() + (cartCount() > 1 ? ' pièces' : ' pièce')); });
  }
  function optsText(l) {
    var p = D.get(l.handle);
    return p.options.map(function (o) { return l.opts[o.key] ? optLabel(o.key, l.opts[o.key]) : ''; }).filter(Boolean).join(' · ');
  }
  function lineThumb(p, l) {
    if (p.css) return caseTag(l && l.opts.coloris, false);
    return imgTag({ base: p.img.base, widths: [p.img.w[0]], ratio: p.img.ratio, alt: '', sizes: '88px' });
  }
  /* La photo file vers le panier avant l'ouverture du tiroir (rien ne bouge en mouvement réduit). */
  function envol(source, fin) {
    var cible = $$('.cart-btn').filter(function (b) { return b.offsetParent !== null; })[0];
    if (reduce.matches || !source || !cible || !source.animate) { fin(); return; }
    var a = source.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) { fin(); return; }
    var v = source.cloneNode(true);
    v.removeAttribute('loading'); v.removeAttribute('id'); v.setAttribute('alt', ''); v.setAttribute('aria-hidden', 'true'); v.className = 'envol';
    v.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    doc.body.appendChild(v);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(.3, 56 / a.width) + ')', opacity: .4 }],
      { duration: 460, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () { doc.body.removeChild(v); fin(); };
  }
  function renderCart() {
    var body = $('#cart-body'), foot = $('#cart-foot'); if (!body) return;
    var n = cartCount(), total = cartTotal();
    $$('[data-cart-n]').forEach(function (e) { e.textContent = n ? '(' + n + ')' : ''; });
    if (!n) {
      body.innerHTML =
        '<div class="cart-empty">' +
        '<svg viewBox="0 0 96 96" aria-hidden="true"><ellipse cx="48" cy="52" rx="30" ry="30"/><ellipse cx="48" cy="52" rx="24" ry="24"/><path d="M40 20h16l-3 6H43z"/></svg>' +
        '<h3 class="h3">Votre écrin est vide</h3>' +
        '<p>Rien n’est encore réservé à l’atelier. Commencez par une pièce que vous porterez tous les jours.</p>' +
        '<a class="btn" href="collection.html">Voir la collection ' + ICON.arrow + '</a>' +
        '<nav class="cart-empty__links" aria-label="Raccourcis">' +
        '<a href="collection.html?type=bague">Bagues ' + ICON.arrow + '</a>' +
        '<a href="collection.html?type=oreilles">Boucles d’oreilles ' + ICON.arrow + '</a>' +
        '<a href="collection.html?type=cou">Colliers ' + ICON.arrow + '</a>' +
        '</nav></div>';
      foot.hidden = true;
      return;
    }
    foot.hidden = false;
    var gap = D.freeExpress - total, pct = Math.min(1, total / D.freeExpress);
    var html = '<div class="ship-bar" role="status">' +
      '<p>' + (gap > 0 ? 'Livraison express assurée offerte dès ' + money(D.freeExpress) + ', plus que <strong>' + money(gap) + '</strong>' : 'La livraison express assurée vous est offerte.') + '</p>' +
      '<div class="ship-bar__track" aria-hidden="true"><span class="ship-bar__fill" style="--p:' + pct.toFixed(3) + '"></span></div>' +
      '<div class="ship-bar__marks" aria-hidden="true"><span>Livraison assurée offerte</span><span>Express · ' + money(D.freeExpress) + '</span></div></div>';
    html += '<ul class="lines" aria-label="Pièces du panier">';
    cart.lines.forEach(function (l) {
      var p = D.get(l.handle), unit = priceFor(p, l.opts);
      html += '<li class="line" data-key="' + esc(l.key) + '">' +
        '<a class="line__img" href="produit.html?p=' + p.handle + '" tabindex="-1" aria-hidden="true">' + lineThumb(p, l) + '</a>' +
        '<div><div class="line__top"><a class="line__name" href="produit.html?p=' + p.handle + '">' + p.name + '</a><span class="price">' + money(unit * l.qty) + '</span></div>' +
        '<p class="line__opts">' + optsText(l) + (l.engraving ? '<br>Gravure&#8239;: <em>' + esc(l.engraving) + '</em>' : '') + '</p>' +
        '<div class="line__bottom"><div class="qty" role="group" aria-label="Quantité pour ' + p.name + '">' +
        '<button type="button" data-q="-1" aria-label="Retirer un exemplaire"' + '>' + ICON.minus + '</button>' +
        '<output aria-live="polite">' + l.qty + '</output>' +
        '<button type="button" data-q="1" aria-label="Ajouter un exemplaire">' + ICON.plusS + '</button></div>' +
        '<button type="button" class="text-btn" data-remove>Retirer<span class="sr-only"> ' + p.name + '</span></button></div></div></li>';
    });
    html += '</ul>';
    var eta = estimateText(cart.lines.some(function (l) { return leadOf(D.get(l.handle), l.opts) === 'made'; }) ? 'made' : 'stock');
    html += '<p class="cart-eta"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h13v10H2zM15 9h4l3 3v4h-7"/><circle cx="6" cy="17.5" r="1.8"/><circle cx="18" cy="17.5" r="1.8"/></svg><span>Livraison estimée <strong>' + eta.range + '</strong>.</span></p>';
    // upsell: écrin (si absent) + 1 pièce « se porte avec »
    var inCart = cart.lines.map(function (l) { return l.handle; }), ups = [];
    if (inCart.indexOf(D.upsellHandle) === -1) ups.push(D.get(D.upsellHandle));
    for (var i = 0; i < cart.lines.length && ups.length < 2; i++) {
      var w = D.get(cart.lines[i].handle).with || [];
      for (var j = 0; j < w.length; j++) { if (inCart.indexOf(w[j]) === -1 && ups.indexOf(D.get(w[j])) === -1) { ups.push(D.get(w[j])); break; } }
    }
    if (ups.length) {
      html += '<section class="upsell" aria-labelledby="ups-t"><h3 class="label upsell__title" id="ups-t">Pour l’accompagner</h3>';
      ups.forEach(function (p) {
        var po = primaryOpt(p), needs = !p.css && (po.type === 'size' || po.values.length > 1);
        html += '<div class="upsell__item"><div class="upsell__img">' + (p.css ? caseTag('Sable') : imgTag({ base: p.img.base, widths: [p.img.w[0]], ratio: p.img.ratio, alt: '', sizes: '64px' })) + '</div>' +
          '<div><p class="upsell__name">' + p.name + '</p><p class="upsell__meta">' + (p.css ? 'Cuir tanné végétal · Sable' : p.typeLabel) + ' · <span class="price">' + money(minPrice(p)) + '</span></p></div>' +
          (needs ? '<a class="upsell__add" href="produit.html?p=' + p.handle + '" style="display:inline-grid;place-items:center">Choisir<span class="sr-only"> ' + p.name + '</span></a>'
            : '<button type="button" class="upsell__add" data-up="' + p.handle + '">Ajouter<span class="sr-only"> ' + p.name + '</span></button>') + '</div>';
      });
      html += '</section>';
    }
    html += '<div class="gift"><label class="check"><input type="checkbox" id="gift-on"' + (cart.gift.on ? ' checked' : '') + '> Ajouter un mot cadeau, écrit à la main</label>' +
      '<div class="gift__field' + (cart.gift.on ? ' is-open' : '') + '"><div><label class="sr-only" for="gift-msg">Votre message</label><textarea id="gift-msg" maxlength="200" placeholder="Votre message, recopié à la plume sur une carte en coton"' + (cart.gift.on ? '' : ' tabindex="-1"') + '>' + esc(cart.gift.msg || '') + '</textarea><small><span id="gift-c">' + (cart.gift.msg || '').length + '</span>/200</small></div></div></div>';
    body.innerHTML = html;
    var fill = $('.ship-bar__fill', body);
    if (fill && !reduce.matches) { fill.style.setProperty('--p', renderCart.lastP || 0); requestAnimationFrame(function () { requestAnimationFrame(function () { fill.style.setProperty('--p', pct.toFixed(3)); }); }); }
    renderCart.lastP = pct.toFixed(3);
    $('#cart-sub').textContent = money(total);
    $('#cart-ship').textContent = total >= D.freeExpress ? 'Express offerte' : 'Offerte';
    $('#cart-total').textContent = money(total);
  }
  doc.addEventListener('click', function (e) {
    var t = e.target.closest('#cart-body [data-q], #cart-body [data-remove], #cart-body [data-up]');
    if (!t) return;
    var line = t.closest('.line');
    if (t.hasAttribute('data-q')) { var l = cart.lines.filter(function (x) { return x.key === line.dataset.key; })[0]; var nq = l.qty + (+t.dataset.q); if (nq < 1) removeLine(l.key); else { setQty(l.key, nq); var b = $('.line[data-key="' + CSS.escape(l.key) + '"] [data-q="' + t.dataset.q + '"]'); if (b) b.focus(); } }
    else if (t.hasAttribute('data-remove')) removeLine(line.dataset.key);
    else if (t.hasAttribute('data-up')) { addToCart(t.dataset.up, {}, 1, '', true); toastPlain('Ajouté à votre panier.'); }
  });
  doc.addEventListener('change', function (e) {
    if (e.target.id === 'gift-on') {
      cart.gift.on = e.target.checked; saveCart();
      var f = $('.gift__field'); f.classList.toggle('is-open', cart.gift.on);
      var ta = $('#gift-msg'); ta.tabIndex = cart.gift.on ? 0 : -1; if (cart.gift.on) setTimeout(function () { ta.focus(); }, 300);
    }
  });
  doc.addEventListener('input', function (e) {
    if (e.target.id === 'gift-msg') { cart.gift.msg = e.target.value; saveCart(); var c = $('#gift-c'); if (c) c.textContent = e.target.value.length; }
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY_CART) { cart = store.get(KEY_CART, cart); renderCart(); bumpCount(); } });

  /* ---------- focus trap & couches (tiroirs, modales) ---------- */
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  var layers = [];
  function trap(e, el) {
    if (e.key !== 'Tab') return;
    var f = $$(FOCUSABLE, el).filter(function (n) { return n.offsetParent !== null || n === doc.activeElement; });
    if (!f.length) { e.preventDefault(); return; }
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && (doc.activeElement === first || !el.contains(doc.activeElement))) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && (doc.activeElement === last || !el.contains(doc.activeElement))) { e.preventDefault(); first.focus(); }
  }
  function lockScroll(on) {
    if (on) { var sw = window.innerWidth - root.clientWidth; root.style.overflow = 'hidden'; if (sw) root.style.paddingRight = sw + 'px'; }
    else if (!layers.length) { root.style.overflow = ''; root.style.paddingRight = ''; }
  }
  function openLayer(el, opts) {
    opts = opts || {};
    if (layers.some(function (l) { return l.el === el; })) return;
    var layer = { el: el, return: opts.returnTo || doc.activeElement, onClose: opts.onClose, scrim: opts.scrim, lock: opts.lock !== false };
    layers.push(layer);
    el.hidden = false;
    requestAnimationFrame(function () { requestAnimationFrame(function () {
      el.classList.add('is-open'); if (layer.scrim) layer.scrim.classList.add('is-on');
    }); });
    if (layer.lock) lockScroll(true);
    el.setAttribute('aria-hidden', 'false');
    setTimeout(function () { var f = opts.focus ? (el.matches(opts.focus) ? el : $(opts.focus, el)) : $(FOCUSABLE, el); if (f) f.focus({ preventScroll: true }); }, 60);
  }
  function closeLayer(el) {
    var idx = -1; layers.forEach(function (l, i) { if (l.el === el) idx = i; });
    if (idx === -1) return;
    var layer = layers.splice(idx, 1)[0];
    el.classList.remove('is-open'); if (layer.scrim) layer.scrim.classList.remove('is-on');
    el.setAttribute('aria-hidden', 'true');
    lockScroll(false);
    if (layer.return && layer.return.focus) layer.return.focus({ preventScroll: true });
    if (layer.onClose) layer.onClose();
  }
  doc.addEventListener('keydown', function (e) {
    if (!layers.length) return;
    var top = layers[layers.length - 1].el;
    if (e.key === 'Escape') { e.preventDefault(); closeLayer(top); }
    else trap(e, top);
  });

  /* tiroirs génériques : [data-open-drawer="id"] */
  var scrim = $('#scrim');
  function openDrawer(id, trigger) { var d = doc.getElementById(id); if (!d) return; closeAllMenus(); openLayer(d, { scrim: scrim, returnTo: trigger, focus: '.close-x' }); }
  function closeDrawer(d) { closeLayer(d); }
  doc.addEventListener('click', function (e) {
    var o = e.target.closest('[data-open-drawer]');
    if (o) { e.preventDefault(); openDrawer(o.dataset.openDrawer, o); return; }
    var c = e.target.closest('[data-close]');
    if (c) { var l = c.closest('.drawer, .modal, .nl, .lightbox, .mobile-nav'); if (l) closeLayer(l); }
  });
  if (scrim) scrim.addEventListener('click', function () { var top = layers[layers.length - 1]; if (top && top.scrim) closeLayer(top.el); });

  /* ---------- modale démo (paiement, rendez-vous) ---------- */
  function demoModal(title, text, trigger) {
    var m = $('#demo-modal'); if (!m) return;
    $('#demo-title', m).innerHTML = title; $('#demo-text', m).innerHTML = text;
    openLayer(m, { returnTo: trigger, focus: '.btn' });
  }
  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-checkout]');
    if (t) { e.preventDefault(); demoModal('Le paiement s’ouvre ici', 'Sur la vraie boutique, cette fenêtre laisse place au paiement sécurisé&#8239;: carte bancaire ou paiement en 3 fois sans frais dès 300&nbsp;€. Rien n’est débité depuis cette page, et votre sélection reste dans l’écrin.', t); }
    var r = e.target.closest('[data-rdv]');
    if (r) { e.preventDefault(); demoModal('Prise de rendez-vous', 'Sur la vraie boutique, ce bouton ouvre l’agenda de l’atelier pour choisir votre créneau. Depuis cette page, aucun créneau n’est réservé.', r); }
    var d = e.target.closest('[data-demo]');
    if (d) { e.preventDefault(); demoModal('Page à venir', '«&#8239;' + d.textContent.trim() + '&#8239;» aura sa propre page sur la vraie boutique. Elle n’est pas encore ouverte ici.', d); }
  });


  /* ---------- toasts ---------- */
  var toastsEl = $('#toasts');
  function pushToast(html, cls) {
    if (!toastsEl) return;
    var t = doc.createElement('div'); t.className = 'toast ' + (cls || ''); t.innerHTML = html;
    toastsEl.appendChild(t);
    requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('is-in'); }); });
    var kill = function () { t.classList.remove('is-in'); setTimeout(function () { t.remove(); }, 800); };
    var timer = setTimeout(kill, 5200);
    t.addEventListener('mouseenter', function () { clearTimeout(timer); });
    t.addEventListener('mouseleave', function () { timer = setTimeout(kill, 2400); });
    var b = $('button', t); if (b) b.addEventListener('click', function () { kill(); if (b.hasAttribute('data-view-cart')) openDrawer('cart-drawer', $('.cart-btn')); });
    while (toastsEl.children.length > 2) toastsEl.firstChild.remove();
  }

  function toastPlain(msg, noCart) { pushToast('<p class="toast__t">' + msg + '</p>' + (noCart ? '<button type="button">OK</button>' : '<button type="button" data-view-cart>Panier</button>'), 'toast--plain'); }

  /* ---------- header : état au scroll, méga-menu, menu mobile ---------- */
  var header = $('.site-header');
  var isHome = doc.body.classList.contains('page-home');
  function onScrollHeader() {
    var y = window.scrollY;
    header.classList.toggle('is-scrolled', y > 10);
    if (isHome) header.classList.toggle('is-over', y <= 10);
  }
  if (header) { onScrollHeader(); window.addEventListener('scroll', onScrollHeader, { passive: true }); }

  var megaBtn = $('[data-mega]'), mega = $('#mega'), megaTimer;
  function openMega() { if (!mega) return; clearTimeout(megaTimer); mega.classList.add('is-open'); megaBtn.setAttribute('aria-expanded', 'true'); header.classList.add('is-scrolled'); }
  function closeMega() { if (!mega) return; megaTimer = setTimeout(function () { mega.classList.remove('is-open'); megaBtn.setAttribute('aria-expanded', 'false'); onScrollHeader(); }, 120); }
  function closeAllMenus() { if (mega && mega.classList.contains('is-open')) { mega.classList.remove('is-open'); megaBtn.setAttribute('aria-expanded', 'false'); } }
  if (megaBtn && mega) {
    megaBtn.addEventListener('click', function () { if (mega.classList.contains('is-open')) { clearTimeout(megaTimer); mega.classList.remove('is-open'); megaBtn.setAttribute('aria-expanded', 'false'); onScrollHeader(); } else { openMega(); var f = $('a', mega); if (f && e_isKeyboard) f.focus(); } });
    var hoverWrap = megaBtn.closest('li');
    [hoverWrap, mega].forEach(function (el) {
      el.addEventListener('mouseenter', function () { if (finePointer.matches) openMega(); });
      el.addEventListener('mouseleave', function () { if (finePointer.matches) closeMega(); });
    });
    mega.addEventListener('keydown', function (e) { if (e.key === 'Escape') { mega.classList.remove('is-open'); megaBtn.setAttribute('aria-expanded', 'false'); megaBtn.focus(); } });
    megaBtn.addEventListener('keydown', function (e) { if (e.key === 'Escape') closeAllMenus(); });
    mega.addEventListener('focusout', function (e) { if (!mega.contains(e.relatedTarget) && e.relatedTarget !== megaBtn) closeAllMenus(); });
    $$('[data-mega-img]', mega).forEach(function (a) {
      var swap = function () {
        $$('.mega__list a', mega).forEach(function (x) { x.classList.toggle('is-active', x === a); });
        $$('.mega__media img', mega).forEach(function (im) { im.classList.toggle('is-on', im.dataset.k === a.dataset.megaImg); });
      };
      a.addEventListener('mouseenter', swap); a.addEventListener('focus', swap);
    });
  }
  var e_isKeyboard = false;
  doc.addEventListener('keydown', function (e) { if (e.key === 'Tab' || e.key === 'Enter' || e.key === ' ') e_isKeyboard = true; });
  doc.addEventListener('pointerdown', function () { e_isKeyboard = false; });

  var burger = $('.burger'), mnav = $('#mobile-nav');
  if (burger && mnav) {
    burger.addEventListener('click', function () { burger.setAttribute('aria-expanded', 'true'); openLayer(mnav, { returnTo: burger, onClose: function () { burger.setAttribute('aria-expanded', 'false'); } }); });
    $$('a', mnav).forEach(function (a) { a.addEventListener('click', function () { if (a.getAttribute('href').charAt(0) === '#' || a.getAttribute('href').indexOf('index.html#') === 0) closeLayer(mnav); }); });
  }

  /* ---------- barre d'annonce ---------- */
  var ann = $('.announce');
  if (ann) {
    var msgs = $$('.announce__msg', ann), ai = 0, paused = false;
    if (msgs.length > 1) {
      setInterval(function () {
        if (paused || doc.hidden) return;
        msgs[ai].classList.remove('is-on'); msgs[ai].setAttribute('aria-hidden', 'true'); $$('a,button', msgs[ai]).forEach(function (x) { x.tabIndex = -1; });
        ai = (ai + 1) % msgs.length;
        msgs[ai].classList.add('is-on'); msgs[ai].removeAttribute('aria-hidden'); $$('a,button', msgs[ai]).forEach(function (x) { x.tabIndex = 0; });
      }, 6000);
      msgs.forEach(function (m, i) { if (i) { m.setAttribute('aria-hidden', 'true'); $$('a,button', m).forEach(function (x) { x.tabIndex = -1; }); } });
      ann.addEventListener('mouseenter', function () { paused = true; });
      ann.addEventListener('mouseleave', function () { paused = false; });
      ann.addEventListener('focusin', function () { paused = true; });
      ann.addEventListener('focusout', function () { paused = false; });
    }
  }

  /* ---------- formulaires e-mail (soulignés) ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function bindEmailForm(form, onDone) {
    if (!form) return;
    var input = $('input[type="email"]', form), msg = $('.form-msg', form);
    form.setAttribute('novalidate', '');
    input.addEventListener('input', function () { if (msg.classList.contains('is-error')) { msg.textContent = ''; msg.classList.remove('is-error'); input.removeAttribute('aria-invalid'); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = input.value.trim();
      if (!v) { msg.textContent = 'Indiquez votre adresse e-mail.'; msg.classList.add('is-error'); input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
      if (!EMAIL.test(v)) { msg.textContent = 'Cette adresse semble incomplète (ex. : prenom@domaine.fr).'; msg.classList.add('is-error'); input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
      msg.classList.remove('is-error'); input.removeAttribute('aria-invalid');
      form.classList.add('is-done');
      msg.textContent = form.dataset.success || 'Merci, c’est noté. ';
      input.value = ''; input.blur();
      if (onDone) onDone();
    });
  }
  $$('form[data-email]').forEach(function (f) { if (!f.closest('.nl')) bindEmailForm(f, function () { store.set(KEY_NL, Date.now()); }); });

  /* ---------- pop-up newsletter ---------- */
  var nl = $('#nl');
  if (nl) {
    var pv = (store.get(KEY_PV, 0) || 0) + 1; store.set(KEY_PV, pv);
    var force = /[?&]nl=1/.test(location.search);
    var seen = store.get(KEY_NL, null), recent = seen && (Date.now() - seen < 30 * 864e5);
    var mobile = window.matchMedia('(max-width: 760px), (pointer: coarse)').matches;
    var t0 = Date.now(), shown = false, nlTimer;
    var openNl = function (manual, trigger) {
      if (shown && !manual) return;
      if (!manual && layers.length) { setTimeout(function () { openNl(false); }, 4000); return; }
      shown = true; clearTimeout(nlTimer);
      window.removeEventListener('scroll', nlScroll); doc.removeEventListener('mouseout', nlExit);
      openLayer(nl, { returnTo: trigger || doc.activeElement, lock: false, focus: '.nl__card', onClose: function () { store.set(KEY_NL, Date.now()); } });
    };
    var nlScroll = function () {
      var max = doc.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max >= 0.6 && Date.now() - t0 > 12000) openNl(false);
    };
    var nlExit = function (e) { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - t0 > 12000) openNl(false); };
    /* La page a déjà son bloc d'inscription (accueil) : pas de fenêtre automatique,
       et les liens « Lettre de saison » mènent au bloc au lieu d'ouvrir un doublon. */
    var inlineForm = $$('form[data-email]').filter(function (f) { return !f.closest('.nl'); })[0];
    if (force) setTimeout(function () { openNl(false); }, 400);
    else if (!recent && !inlineForm && !(mobile && pv <= 2)) {
      nlTimer = setTimeout(function () { openNl(false); }, 45000);
      window.addEventListener('scroll', nlScroll, { passive: true });
      if (!mobile) doc.addEventListener('mouseout', nlExit);
    }
    $('.nl__scrim', nl).addEventListener('click', function () { closeLayer(nl); });
    $$('[data-open-nl]').forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.preventDefault();
        if (!inlineForm || force) { openNl(true, b); return; }
        var box = inlineForm.closest('.rdv__card') || inlineForm;
        box.scrollIntoView({ behavior: reduce.matches ? 'auto' : 'smooth', block: 'center' });
        var field = $('input[type="email"]', inlineForm);
        if (field) field.focus({ preventScroll: true });
      });
    });
    bindEmailForm($('form', nl), function () {
      store.set(KEY_NL, Date.now());
      setTimeout(function () {
        $('.nl__form-wrap', nl).hidden = true; var s = $('.nl__success', nl); s.hidden = false; $('.nl__title', s).focus();
      }, reduce.matches ? 0 : 900);
    });
  }

  /* ---------- révélations au scroll (robustes) ----------
     1. Sans JS, rien n'est masqué (l'état initial n'existe que sous html.js).
     2. IntersectionObserver, threshold 0 et rootMargin positif (+15 % sous l'écran).
     3. Filet de sécurité : les blocs ne sont masqués que sous html.io (observateur en marche) ;
        tout est révélé à l'impression (beforeprint) et si un défilement rapide l'a « sauté ». */
  var REVEAL = '.reveal-img, .lines, .fade, [data-inview]';
  function reveal(el) { if (el.classList.contains('is-in')) return; el.classList.add('is-in'); el.dispatchEvent(new CustomEvent('inview')); if (observeReveals.io) observeReveals.io.unobserve(el); }
  function revealAll(scope) { $$(REVEAL, scope || doc).forEach(reveal); }
  function revealPassed() { var lim = window.innerHeight * 1.15; $$(REVEAL, doc).forEach(function (el) { if (!el.classList.contains('is-in') && el.getBoundingClientRect().top < lim) reveal(el); }); }
  function observeReveals(scope) {
    var els = $$(REVEAL, scope).filter(function (e) { return !e.classList.contains('is-in'); });
    if (!('IntersectionObserver' in window)) { els.forEach(reveal); return; }
    var io = observeReveals.io || (observeReveals.io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) reveal(en.target); });
    }, { rootMargin: '0px 0px 15% 0px', threshold: 0 }));
    /* les blocs ne se cachent qu'une fois l'observateur en marche (html.io) : si le script échoue, tout reste visible */
    doc.documentElement.classList.add('io');
    els.forEach(function (e) { io.observe(e); });
  }
  window.addEventListener('beforeprint', function () { revealAll(); });
  var rvTick = false;
  window.addEventListener('scroll', function () { if (!rvTick) { rvTick = true; requestAnimationFrame(function () { rvTick = false; revealPassed(); }); } }, { passive: true });

  /* ---------- curseur ---------- */
  function initCursor() {
    if (!finePointer.matches) return;
    var c = doc.createElement('div'); c.className = 'cursor'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<span>Voir</span>'; doc.body.appendChild(c);
    var x = -100, y = -100, cx = x, cy = y, raf;
    var loop = function () { cx += (x - cx) * (reduce.matches ? 1 : 0.22); cy += (y - cy) * (reduce.matches ? 1 : 0.22); c.style.transform = 'translate3d(' + cx + 'px,' + cy + 'px,0)'; raf = requestAnimationFrame(loop); };
    doc.addEventListener('mousemove', function (e) { x = e.clientX; y = e.clientY; c.classList.add('is-visible'); var v = e.target.closest && e.target.closest('[data-cursor]'); c.classList.toggle('is-view', !!v); if (v) $('span', c).textContent = v.dataset.cursor || 'Voir'; });
    doc.addEventListener('mouseleave', function () { c.classList.remove('is-visible'); });
    loop();
  }

  /* ---------- carte produit (partagée) ---------- */
  var BADGES = {
    'jonc-sillon': ['Signature', 'gold'], 'bague-ecume': ['Nouveau', 'emerald'], 'creoles-lune': ['14 mm en stock', 'ivory'],
    'collier-fil-d-or': ['En stock', 'ivory'], 'chevaliere-heritage': ['Gravure offerte', 'oxblood'], 'ecrin-voyage': ['Cuir tanné végétal', 'ivory']
  };
  function cardHTML(p, o) {
    o = o || {};
    var metals = (p.options.filter(function (x) { return x.type === 'metal' || x.type === 'leather'; })[0] || { values: [] }).values;
    var po = primaryOpt(p);
    var quick = '';
    if (o.quick !== false) {
      var qid = 'q-' + p.handle + '-' + (o.uid || '0');
      quick = '<div class="quick"><button type="button" class="quick__toggle" aria-expanded="false" aria-label="Ajouter ' + p.name + ' · ' + chooseWord(po) + '" aria-controls="' + qid + '"><span>Ajouter<span class="quick__more"> · ' + chooseWord(po) + '</span></span>' + ICON.plus + '</button>' +
        '<div class="quick__panel" id="' + qid + '"><div><div class="quick__inner" role="group" aria-label="' + po.name + ' pour ' + p.name + '"><span class="label quick__label">' + po.name + (p.options.length > 1 ? ' · ' + (p.options.filter(function (x) { return x !== po; })[0].values[0]) : '') + '</span><div class="quick__opts">' +
        po.values.map(function (v) {
          var so = po.soldout && po.soldout.indexOf(v) > -1;
          return '<button type="button" data-quick="' + p.handle + '" data-k="' + po.key + '" data-v="' + v + '"' + (so ? ' aria-disabled="true" aria-label="' + optLabel(po.key, v) + ', indisponible"' : ' aria-label="Ajouter ' + p.name + ', ' + optLabel(po.key, v) + '"') + '>' + v + '</button>';
        }).join('') + '</div></div></div></div></div>';
    }
    return '<article class="card' + (o.cls ? ' ' + o.cls : '') + '">' + (o.num ? '<span class="label card__num">' + o.num + '</span>' : '') +
      '<a class="card__media' + (o.reveal === false ? '' : ' reveal-img') + '" href="produit.html?p=' + p.handle + '" tabindex="-1" aria-hidden="true" data-cursor="Voir" style="--hover-pos:' + (p.hover || '50% 50%') + '">' +
      productImg(p, { sizes: o.sizes || '(max-width: 640px) 50vw, 33vw', alt: '' }) + (BADGES[p.handle] ? '<span class="card__badge label badge--' + BADGES[p.handle][1] + '">' + BADGES[p.handle][0] + '</span>' : '') + '</a>' +
      '<div class="card__body"><h3 class="card__name"><a href="produit.html?p=' + p.handle + '">' + p.name + '</a></h3>' +
      '<div class="card__metals" aria-label="' + metals.length + ' coloris">' + metals.map(function (m) { return '<span class="dot ' + metalClass(m) + '" title="' + m + '"></span>'; }).join('') + '</div>' +
      '<p class="card__meta">' + (o.meta || p.typeLabel + ' · or 18&nbsp;k recyclé') + '</p>' +
      '<p class="card__price price">' + (hasVarPrice(p) ? 'Dès ' : '') + money(minPrice(p)) + '</p></div>' + quick + '</article>';
  }
  // ajout rapide (délégué)
  doc.addEventListener('click', function (e) {
    var tg = e.target.closest('.quick__toggle');
    if (tg) {
      var open = tg.getAttribute('aria-expanded') !== 'true';
      tg.setAttribute('aria-expanded', open); var panel = doc.getElementById(tg.getAttribute('aria-controls'));
      panel.classList.toggle('is-open', open); tg.closest('.quick').classList.toggle('is-sticky', open);
      $$('button', panel).forEach(function (b) { b.tabIndex = open ? 0 : -1; });
      if (open && e_isKeyboard) { var f = $('button:not([aria-disabled])', panel); if (f) setTimeout(function () { f.focus(); }, 100); }
      return;
    }
    var q = e.target.closest('[data-quick]');
    if (q) {
      var p = D.get(q.dataset.quick);
      if (q.getAttribute('aria-disabled') === 'true') { toastPlain(p.name + ' en ' + optLabel(q.dataset.k, q.dataset.v) + ' est à l’établi&#8239;: indisponible pour le moment.', true); return; }
      q.classList.add('is-busy'); q.setAttribute('aria-busy', 'true');
      setTimeout(function () {
        var opts = {}; opts[q.dataset.k] = q.dataset.v;
        addToCart(p.handle, opts, 1);
        q.classList.remove('is-busy'); q.removeAttribute('aria-busy');
        var wrap = q.closest('.quick'); if (wrap) { var t = $('.quick__toggle', wrap); if (t && t.getAttribute('aria-expanded') === 'true') t.click(); }
        var pop = q.closest('.pop'); if (pop && window.YS_closePop) window.YS_closePop();
      }, reduce.matches ? 0 : 420);
    }
  });
  function initQuick(scope) { $$('.quick__panel button', scope).forEach(function (b) { b.tabIndex = -1; }); }

  /* ---------- chargement ---------- */
  root.classList.add('js');
  function initDemoForms() {
    $$('form[data-demo-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = $('.form-msg', f);
        if (msg) msg.textContent = 'C’est noté, merci.';
        f.reset();
      });
    });
  }

  /* Pied : colonnes ouvertes sur ordinateur, repliées sur téléphone (nuit du 23/12) */
  function initPied() {
    var cols = $$('.ecrin__col');
    if (!cols.length) return;
    var large = window.matchMedia('(min-width: 768px)');
    var regle = function () { cols.forEach(function (c) { c.open = large.matches; }); };
    regle();
    if (large.addEventListener) large.addEventListener('change', regle);
    cols.forEach(function (c) { var s = c.querySelector('summary'); if (s) s.addEventListener('click', function (e) { if (large.matches) e.preventDefault(); }); });
  }
  function boot() {
    initPied();
    renderCart(); bumpCount();
    $$('.cart-count').forEach(function (c) { c.classList.remove('is-bump'); });
    observeReveals(doc); initCursor(); initQuick(doc); initDemoForms();
    requestAnimationFrame(function () { doc.body.classList.add('is-loaded'); });
  }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();

  window.YS = {
    $: $, $$: $$, D: D, money: money, esc: esc, ICON: ICON, imgTag: imgTag, caseTag: caseTag, productImg: productImg, srcset: srcset,
    cardHTML: cardHTML, initQuick: initQuick, observeReveals: observeReveals, revealAll: revealAll, addToCart: addToCart, openDrawer: openDrawer, closeLayer: closeLayer, openLayer: openLayer,
    priceFor: priceFor, minPrice: minPrice, hasVarPrice: hasVarPrice, primaryOpt: primaryOpt, optLabel: optLabel, metalClass: metalClass,
    estimateText: estimateText, estimate: estimate, leadOf: leadOf, envol: envol, reduce: reduce, finePointer: finePointer, toastPlain: toastPlain, store: store, isKeyboard: function () { return e_isKeyboard; }
  };
})();

/* ====== Typographie française à l'exécution (nuit du 22/12) ======
   Espaces insécables entre un nombre et son unité, dans les milliers, avant : ; ! ? » et après «.
   S'applique au texte, aux alt, aria-label et title, et à ce que les scripts écrivent ensuite. */
(function () {
  'use strict';
  var FINE = ' ';
  var UNITE = /(\d) (?=(?:%|€|°C|(?:ml|cl|cm|mm|m|g|kg|km|min|h|j|jours?|mois|ans?|carats?)(?![A-Za-zÀ-ÿ0-9])))/g;
  var MILLE = /(\d) (?=\d{3}(?!\d))/g;
  var AVANT = / ([;:!?»])/g, APRES = /« /g;
  function fixe(s) {
    return s.replace(MILLE, '$1' + FINE).replace(UNITE, '$1' + FINE).replace(AVANT, FINE + '$1').replace(APRES, '«' + FINE);
  }
  var ATTR = ['alt', 'aria-label', 'title', 'placeholder'];
  function exclu(el) { return !el || el.closest('script, style, textarea, input, [contenteditable], code, pre'); }
  function traite(racine) {
    if (!racine) return;
    if (racine.nodeType === 3) {
      if (exclu(racine.parentElement)) return;
      var v = racine.nodeValue, f = fixe(v);
      if (f !== v) racine.nodeValue = f;
      return;
    }
    if (racine.nodeType !== 1 || exclu(racine)) return;
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) { if (!exclu(n.parentElement)) { var a = n.nodeValue, b = fixe(a); if (a !== b) n.nodeValue = b; } }
    var els = [racine].concat(Array.prototype.slice.call(racine.querySelectorAll('[alt],[aria-label],[title],[placeholder]')));
    els.forEach(function (el) {
      ATTR.forEach(function (at) {
        var val = el.getAttribute && el.getAttribute(at);
        if (val && /\s/.test(val) && at !== 'placeholder') { var g = fixe(val); if (g !== val) el.setAttribute(at, g); }
      });
    });
  }
  function lance() {
    traite(document.body);
    document.title = fixe(document.title);
    if (!window.MutationObserver) return;
    new MutationObserver(function (liste) {
      liste.forEach(function (m) {
        if (m.type === 'characterData') traite(m.target);
        else if (m.type === 'attributes') { var el = m.target, val = el.getAttribute(m.attributeName); if (val && !exclu(el)) { var g = fixe(val); if (g !== val) el.setAttribute(m.attributeName, g); } }
        else m.addedNodes.forEach(traite);
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['alt', 'aria-label', 'title'] });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lance); else lance();
})();
