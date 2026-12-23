/* CRAN/ · noyau commun : utilitaires, heure de Paris, panier, tiroir, modales,
   pop-up newsletter, toasts, effets (shuffle, coupe). Vanilla, sans dépendance. */
(function () {
  'use strict';
  var C = window.CRAN;
  var S = C.settings;
  var doc = document;
  var REDUCED = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  C.reduced = REDUCED;
  doc.documentElement.classList.add('js');

  /* ---------- Utilitaires ---------- */
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  C.$ = $; C.$$ = $$;
  var NNBSP = ' ', NBSP = ' ', AP = '’';
  C.NNBSP = NNBSP;

  var fmtInt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  var fmtDec = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  C.price = function (cents) {
    var s = (cents % 100 === 0 ? fmtInt : fmtDec).format(cents / 100);
    return s.replace(/\s/g, NBSP).replace(/ /g, NBSP);
  };
  C.esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  C.pad = function (n, l) { n = String(n); while (n.length < (l || 2)) n = '0' + n; return n; };

  C.byHandle = function (h) {
    for (var i = 0; i < C.products.length; i++) if (C.products[i].handle === h) return C.products[i];
    return null;
  };

  /* Images : srcset + width/height pour éviter le CLS */
  C.srcset = function (key) {
    var m = C.imgs[key]; if (!m) return '';
    return m.w.map(function (w) { return 'assets/img/' + key + '-' + w + '.webp ' + w + 'w'; }).join(', ');
  };
  C.imgTag = function (key, alt, opt) {
    opt = opt || {};
    var m = C.imgs[key]; var w = m.w[m.w.length - 1]; var h = Math.round(w * m.r);
    var mid = m.w[Math.min(1, m.w.length - 1)];
    var style = '';
    if (opt.pos) style += 'object-position:' + opt.pos + ';';
    if (opt.zoom && opt.zoom !== 1) style += 'transform:scale(' + opt.zoom + ');transform-origin:' + (opt.pos || '50% 50%') + ';';
    return '<img src="assets/img/' + key + '-' + mid + '.webp" srcset="' + C.srcset(key) + '" sizes="' + (opt.sizes || '(min-width:1024px) 25vw, 50vw') + '" width="' + w + '" height="' + h + '" alt="' + C.esc(alt || '') + '"' +
      (opt.eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"') + (style ? ' style="' + style + '"' : '') + (opt.cls ? ' class="' + opt.cls + '"' : '') + '>';
  };

  /* Barre « ASCII » : n blocs pleins sur total, rendue en blocs CSS */
  C.ascii = function (ratio, n, cls) {
    n = n || 10; var on = Math.max(0, Math.min(n, Math.round(ratio * n)));
    var s = '<span class="ascii-wrap ' + (cls || '') + '" aria-hidden="true"><span class="ascii">';
    for (var i = 0; i < n; i++) s += '<i' + (i < on ? '' : ' class="off"') + '></i>';
    return s + '</span></span>';
  };

  /* ---------- Heure de Paris ---------- */
  var parisFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23', weekday: 'short' });
  function parisParts(d) {
    var o = {};
    parisFmt.formatToParts(d || new Date()).forEach(function (p) { o[p.type] = p.value; });
    var wd = { Sun: 0, Mon: 1, Tue: 2, Wed: 3, Thu: 4, Fri: 5, Sat: 6 }[o.weekday];
    return { y: +o.year, m: +o.month, d: +o.day, h: +o.hour % 24, mi: +o.minute, s: +o.second, wd: wd };
  }
  C.parisParts = parisParts;
  /* Convertit une heure « murale » de Paris en instant UTC */
  function parisWallToDate(y, m, d, h, mi) {
    var guess = Date.UTC(y, m - 1, d, h, mi);
    for (var i = 0; i < 2; i++) {
      var p = parisParts(new Date(guess));
      var asUTC = Date.UTC(p.y, p.m - 1, p.d, p.h, p.mi);
      guess += Date.UTC(y, m - 1, d, h, mi) - asUTC;
    }
    return new Date(guess);
  }
  /* Prochain samedi 19:00 heure de Paris (la démo n'expire jamais) */
  C.nextDrop = function () {
    var now = new Date(); var p = parisParts(now);
    var add = (6 - p.wd + 7) % 7;
    var base = new Date(Date.UTC(p.y, p.m - 1, p.d + add));
    var t = parisWallToDate(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), 19, 0);
    if (t <= now) {
      base = new Date(Date.UTC(p.y, p.m - 1, p.d + add + 7));
      t = parisWallToDate(base.getUTCFullYear(), base.getUTCMonth() + 1, base.getUTCDate(), 19, 0);
    }
    return t;
  };

  /* Jours ouvrés (lun-ven, hors fériés fixes français) */
  var HOLIDAYS = ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'];
  function isBusiness(dt) { // dt = Date UTC représentant une date civile
    var wd = dt.getUTCDay();
    if (wd === 0 || wd === 6) return false;
    var k = C.pad(dt.getUTCMonth() + 1) + '-' + C.pad(dt.getUTCDate());
    return HOLIDAYS.indexOf(k) === -1;
  }
  function nextBusiness(dt) { var d = new Date(dt); do { d.setUTCDate(d.getUTCDate() + 1); } while (!isBusiness(d)); return d; }
  var dayFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', day: 'numeric', month: 'short', timeZone: 'UTC' });
  var wdFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long', timeZone: 'UTC' });
  C.shipping = function () {
    var p = parisParts();
    var today = new Date(Date.UTC(p.y, p.m - 1, p.d));
    var sameDay = isBusiness(today) && p.h < S.cutoffHour;
    var ship = sameDay ? today : nextBusiness(today);
    var del = ship; for (var i = 0; i < S.transitDays; i++) del = nextBusiness(del);
    var tomorrow = new Date(today); tomorrow.setUTCDate(tomorrow.getUTCDate() + 1);
    var shipLabel = sameDay ? 'AUJOURD’HUI' : (+ship === +tomorrow ? 'DEMAIN' : wdFmt.format(ship).toUpperCase());
    return {
      sameDay: sameDay,
      shipLabel: shipLabel,
      shipFull: dayFmt.format(ship).toUpperCase().replace(/\.$/, ''),
      deliveryFull: dayFmt.format(del).toUpperCase(),
      deliveryDay: wdFmt.format(del).toUpperCase()
    };
  };

  /* ---------- Horloges ---------- */
  function tickClocks() {
    var p = parisParts();
    var t = C.pad(p.h) + ':' + C.pad(p.mi) + ':' + C.pad(p.s);
    $$('[data-paris-clock]').forEach(function (el) { el.textContent = t; });
  }

  /* ---------- Panier (localStorage, séparé par slug) ---------- */
  var Cart = {
    items: [],
    load: function () {
      try { this.items = JSON.parse(localStorage.getItem(S.storageKey)) || []; } catch (e) { this.items = []; }
      this.items = this.items.filter(function (it) { return C.byHandle(it.handle) && it.qty > 0; });
    },
    save: function () {
      try { localStorage.setItem(S.storageKey, JSON.stringify(this.items)); } catch (e) {}
      doc.dispatchEvent(new CustomEvent('cart:change'));
    },
    key: function (h, s, c) { return h + '|' + s + '|' + c; },
    qtyFor: function (h, size) {
      return this.items.reduce(function (n, it) { return n + (it.handle === h && (size == null || it.size === size) ? it.qty : 0); }, 0);
    },
    count: function () { return this.items.reduce(function (n, it) { return n + it.qty; }, 0); },
    subtotal: function () { return this.items.reduce(function (n, it) { return n + C.byHandle(it.handle).price * it.qty; }, 0); },
    add: function (h, size, color, qty) {
      qty = qty || 1;
      var left = C.stockLeft(h, size);
      if (left <= 0) return 0;
      qty = Math.min(qty, left);
      var k = this.key(h, size, color);
      var it = this.items.find(function (i) { return i.id === k; });
      if (it) it.qty += qty; else this.items.push({ id: k, handle: h, size: size, color: color, qty: qty });
      this.neuf = k;
      this.save();
      return qty;
    },
    setQty: function (id, q) {
      var it = this.items.find(function (i) { return i.id === id; });
      if (!it) return;
      var max = it.qty + C.stockLeft(it.handle, it.size);
      it.qty = Math.max(0, Math.min(q, max));
      if (!it.qty) this.items = this.items.filter(function (i) { return i !== it; });
      this.save();
    },
    remove: function (id) { this.items = this.items.filter(function (i) { return i.id !== id; }); this.save(); }
  };
  C.cart = Cart;
  /* Stock restant = stock fixe du catalogue − ce que TU as mis au panier. Rien d'autre. */
  C.stockLeft = function (h, size) {
    var p = C.byHandle(h); if (!p) return 0;
    return Math.max(0, (p.stock[size] || 0) - Cart.qtyFor(h, size));
  };
  C.stockTotal = function (p) {
    return p.sizes.reduce(function (n, s) { return n + C.stockLeft(p.handle, s); }, 0);
  };

  /* ---------- Overlays : focus piégé, Échap, clic extérieur, focus rendu ---------- */
  var stack = [];
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea, [tabindex]:not([tabindex="-1"])';
  function bgEls() { return $$('body > *').filter(function (el) { return !el.classList.contains('overlay') && !el.classList.contains('toasts') && el.tagName !== 'SCRIPT'; }); }
  C.openOverlay = function (el, opts) {
    opts = opts || {};
    if (!el || !el.hidden) return;
    var prev = doc.activeElement;
    stack.push({ el: el, prev: opts.returnTo || prev, onClose: opts.onClose });
    el.hidden = false;
    bgEls().forEach(function (b) { b.inert = true; });
    stack.forEach(function (s) { if (s.el !== el) s.el.inert = true; });
    doc.documentElement.style.overflow = 'hidden';
    var target = opts.focus ? $(opts.focus, el) : $('[data-autofocus]', el) || $(FOCUSABLE, el);
    if (target) setTimeout(function () { target.focus(); }, 0);
  };
  C.closeOverlay = function (el) {
    var idx = -1;
    for (var i = stack.length - 1; i >= 0; i--) if (!el || stack[i].el === el) { idx = i; break; }
    if (idx < 0) return;
    var s = stack.splice(idx, 1)[0];
    s.el.hidden = true;
    if (stack.length) { stack[stack.length - 1].el.inert = false; }
    else { bgEls().forEach(function (b) { b.inert = false; }); doc.documentElement.style.overflow = ''; }
    if (s.onClose) s.onClose();
    if (s.prev && s.prev.focus && doc.contains(s.prev)) s.prev.focus();
  };
  doc.addEventListener('keydown', function (e) {
    if (!stack.length) return;
    var top = stack[stack.length - 1].el;
    if (e.key === 'Escape') { e.preventDefault(); C.closeOverlay(top); return; }
    if (e.key === 'Tab') {
      var f = $$(FOCUSABLE, top).filter(function (n) { return n.offsetParent !== null || n === doc.activeElement; });
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (doc.activeElement === first || !top.contains(doc.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (doc.activeElement === last || !top.contains(doc.activeElement))) { e.preventDefault(); first.focus(); }
    }
  });
  doc.addEventListener('click', function (e) {
    var closer = e.target.closest('[data-close]');
    if (closer) { var ov = closer.closest('.overlay'); if (ov) C.closeOverlay(ov); }
  });

  /* ---------- Toasts ---------- */
  C.toast = function (k, msg, action) {
    var wrap = $('#toasts'); if (!wrap) return;
    var t = doc.createElement('div'); t.className = 'toast';
    t.innerHTML = '<span class="toast__k">' + C.esc(k) + '</span><span>' + C.esc(msg) + '</span>' + (action ? '<button type="button">' + C.esc(action.label) + '</button>' : '<span></span>');
    if (action) t.querySelector('button').addEventListener('click', function () { t.remove(); action.fn(); });
    wrap.appendChild(t);
    while (wrap.children.length > 2) wrap.firstChild.remove();
    setTimeout(function () { t.remove(); }, 3600);
  };

  /* ---------- Compteur panier ---------- */
  var lastCount = null;
  function renderCount() {
    var n = Cart.count();
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = '(' + n + ')';
      if (lastCount !== null && n > lastCount && !REDUCED) { el.classList.remove('tick'); void el.offsetWidth; el.classList.add('tick'); }
    });
    $$('[data-cart-label]').forEach(function (el) { el.setAttribute('aria-label', 'Panier, ' + n + ' article' + (n > 1 ? 's' : '')); });
    lastCount = n;
  }

  /* ---------- Tiroir panier ---------- */
  function lineHTML(it) {
    var p = C.byHandle(it.handle);
    var left = C.stockLeft(it.handle, it.size);
    var thumb = p.img ? C.imgTag(p.img, '', { sizes: '84px', cls: 'line__img', pos: p.handle === 'veste-nuit' ? '50% 40%' : null })
      : '<span class="line__typo" aria-hidden="true">×3</span>';
    var variant = (p.sizes.length > 1 || p.sizes[0] !== 'TU' ? 'TAILLE ' + it.size : 'TAILLE UNIQUE') + ' / ' + it.color;
    return '<li class="line" data-id="' + C.esc(it.id) + '">' +
      '<a class="line__vis" href="produit.html?p=' + p.handle + '" tabindex="-1" aria-hidden="true">' + thumb + (it.id === Cart.neuf ? '<span class="stamp stamp--ajoute">AJOUTÉ</span>' : '') + '</a>' +
      '<div><div class="line__top"><div><p class="line__name"><a href="produit.html?p=' + p.handle + '">' + C.esc(p.name) + '</a></p>' +
      '<p class="line__var">' + C.esc(variant) + '</p></div><p class="strong tnum">' + C.price(p.price * it.qty) + '</p></div>' +
      '<div class="line__ctrl"><div class="qty" role="group" aria-label="Quantité ' + C.esc(p.name) + '">' +
      '<button type="button" data-q="-1" aria-label="Retirer un">−</button><output aria-live="polite">' + C.pad(it.qty) + '</output>' +
      '<button type="button" data-q="1" aria-label="Ajouter un"' + (left <= 0 ? ' disabled' : '') + '>+</button></div>' +
      '<button type="button" class="rm" data-rm>Retirer</button></div>' +
      (left <= 0 ? '<p class="meta" style="margin-top:6px">PLUS DE STOCK EN ' + C.esc(it.size) + '</p>' : '') +
      '</div></li>';
  }
  function upsellHTML(sub) {
    var pick = ['bonnet-chantier', 'chaussettes-x3', 'tee-cran-04'].map(C.byHandle).find(function (p) {
      return p && Cart.qtyFor(p.handle) === 0 && C.stockTotal(p) > 0;
    });
    if (!pick) return '';
    var size = pick.sizes.find(function (s) { return C.stockLeft(pick.handle, s) > 0; });
    var unlocks = sub < S.freeShipping && sub + pick.price >= S.freeShipping;
    var k = pick.handle === 'bonnet-chantier'
      ? (unlocks ? 'AJOUTE-LE : LIVRAISON OFFERTE' : (sub >= S.freeShipping ? 'LE BONNET QUI VA AVEC' : 'COMPLÈTE AVEC LE BONNET'))
      : (unlocks ? 'AJOUTE ÇA, LIVRAISON OFFERTE' : 'ÇA MANQUE À LA TENUE');
    var img = pick.img ? C.imgTag(pick.img, '', { sizes: '72px' }) : '<span class="line__typo" style="width:72px" aria-hidden="true">×3</span>';
    return '<div class="upsell">' + img + '<div><p class="upsell__k">' + k + '</p><p class="line__name" style="margin-top:4px">' + C.esc(pick.name) + '</p>' +
      '<div class="upsell__row"><span class="meta">' + (pick.colors[0]) + ' · ' + (size === 'TU' ? 'TAILLE UNIQUE' : size) + '</span>' +
      '<button type="button" class="btn btn--signal" data-upsell="' + pick.handle + '" data-size="' + C.esc(size) + '">+ ' + C.price(pick.price) + '</button></div></div></div>';
  }
  function renderDrawer() {
    var body = $('#cart-body'), foot = $('#cart-foot'), bar = $('#cart-ship');
    if (!body) return;
    var n = Cart.count(), sub = Cart.subtotal();
    $('#cart-title').textContent = 'PANIER (' + C.pad(n) + ')';
    if (!n) {
      bar.hidden = true; foot.hidden = true;
      body.innerHTML = '<div class="empty"><p class="wide empty__big">VIDE<span>.</span></p>' +
        '<p class="up">Rien ici. Le drop 04, si\u00a0: 300 pièces par modèle, pas une de plus.</p>' +
        '<a class="btn btn--signal btn--block" href="collection.html">VOIR LE DROP 04 →</a>' +
        '<ul class="empty__list">' + C.products.slice(0, 4).map(function (p) {
          return '<li><a href="produit.html?p=' + p.handle + '"><span>' + p.n + ' · ' + C.esc(p.name) + '</span><span>' + C.price(p.price) + '</span></a></li>';
        }).join('') + '</ul></div>';
      return;
    }
    bar.hidden = false; foot.hidden = false;
    var free = sub >= S.freeShipping, express = sub >= S.expressTier;
    var ratio = Math.min(1, sub / S.freeShipping);
    var srText;
    if (!free) {
      srText = 'Livraison offerte dès 150 €. Plus que ' + C.price(S.freeShipping - sub) + '.';
      bar.innerHTML = '<p class="ship-bar__line"><span>LIVRAISON OFFERTE DÈS ' + C.price(S.freeShipping) + '</span>' + C.ascii(ratio, 10) + '</p>' +
        '<p class="ship-bar__line"><span>PLUS QUE <b class="signal-txt">' + C.price(S.freeShipping - sub) + '</b></span><span class="meta">' + Math.round(ratio * 100) + '' + NNBSP + '%</span></p>';
    } else if (!express) {
      srText = 'Livraison offerte débloquée. Express 24 h offerte dès 250 €, plus que ' + C.price(S.expressTier - sub) + '.';
      bar.innerHTML = '<p class="ship-bar__line"><span class="ship-bar__ok">LIVRAISON OFFERTE ✓</span>' + C.ascii((sub - S.freeShipping) / (S.expressTier - S.freeShipping), 10, 'ascii--signal') + '</p>' +
        '<p class="ship-bar__line"><span>EXPRESS 24 H OFFERTE DÈS ' + C.price(S.expressTier) + '</span><span>PLUS QUE <b class="signal-txt">' + C.price(S.expressTier - sub) + '</b></span></p>';
    } else {
      srText = 'Livraison express 24 h offerte.';
      bar.innerHTML = '<p class="ship-bar__line"><span class="ship-bar__ok">EXPRESS 24 H OFFERTE ✓</span>' + C.ascii(1, 10, 'ascii--signal') + '</p><p class="meta">TOUT EST DÉBLOQUÉ, MÊME L’EXPRESS.</p>';
    }
    bar.insertAdjacentHTML('beforeend', '<span class="sr-only">' + srText + '</span>');
    body.innerHTML = '<ul>' + Cart.items.map(lineHTML).join('') + '</ul>' + upsellHTML(sub);
    Cart.neuf = null;
    var sh = C.shipping();
    foot.innerHTML =
      '<p class="sum"><span>Sous-total</span><span class="tnum">' + C.price(sub) + '</span></p>' +
      '<p class="sum"><span>Livraison</span><span>' + (express ? 'EXPRESS OFFERTE' : free ? 'OFFERTE' : C.price(S.shipping)) + '</span></p>' +
      '<p class="sum sum--total"><span>Total, TVA incluse</span><span class="tnum">' + C.price(sub + (free ? 0 : S.shipping)) + '</span></p>' +
      '<p class="cutoff">' + (sh.sameDay ? 'COMMANDE AVANT <b>14 H</b> → EXPÉDIÉ AUJOURD’HUI' : 'EXPÉDIÉ ' + sh.shipLabel + ' → CHEZ TOI ' + sh.deliveryFull) + '</p>' +
      '<button type="button" class="btn btn--signal btn--block" data-checkout>COMMANDER · ' + C.price(sub + (free ? 0 : S.shipping)) + '</button>' +
      '<p class="demo-note">Paiement sécurisé' + NNBSP + ': carte bancaire ou paiement mobile. Échange de taille gratuit sous 14 jours.</p>';
  }
  C.openCart = function (returnTo) {
    renderDrawer();
    C.openOverlay($('#cart'), { returnTo: returnTo, focus: '.close-x' });
  };
  doc.addEventListener('click', function (e) {
    var t = e.target;
    if (t.closest('[data-open-cart]')) { e.preventDefault(); C.openCart(t.closest('[data-open-cart]')); return; }
    var line = t.closest('.line');
    if (line && t.closest('[data-q]')) {
      var it = Cart.items.find(function (i) { return i.id === line.dataset.id; });
      if (it) { var d = +t.closest('[data-q]').dataset.q; Cart.setQty(it.id, it.qty + d); refocus(line.dataset.id, d > 0 ? '[data-q="1"]' : '[data-q="-1"]'); }
      return;
    }
    if (line && t.closest('[data-rm]')) {
      var p = C.byHandle(line.dataset.id.split('|')[0]);
      Cart.remove(line.dataset.id); C.toast('RETIRÉ', p.name);
      var first = $('#cart .line [data-q="-1"]') || $('#cart .close-x'); if (first) first.focus();
      return;
    }
    var up = t.closest('[data-upsell]');
    if (up) { var ph = up.dataset.upsell; var pp = C.byHandle(ph); Cart.add(ph, up.dataset.size, pp.colors[0], 1); C.toast('AJOUTÉ', pp.name); var c = $('#cart .close-x'); if (c) c.focus(); return; }
    if (t.closest('[data-checkout]')) { C.openOverlay($('#demo'), { focus: '.close-x' }); return; }
  });
  function refocus(id, sel) {
    var l = $$('#cart .line').find(function (x) { return x.dataset.id === id; });
    var b = l && $(sel, l);
    if (b && !b.disabled) b.focus(); else if (l) { var o = $('[data-q="-1"]', l); if (o) o.focus(); } else { var c = $('#cart .close-x'); if (c) c.focus(); }
  }
  doc.addEventListener('cart:change', function () { renderCount(); if (!$('#cart').hidden) renderDrawer(); });

  /* Ajout centralisé (cartes, fiche produit, sticky) */
  C.addToCart = function (h, size, color, qty, opener) {
    var p = C.byHandle(h);
    var added = Cart.add(h, size, color || p.colors[0], qty || 1);
    if (!added) { C.toast('ÉPUISÉ', p.name + ' · ' + size); return 0; }
    if (added < (qty || 1)) C.toast('STOCK MAX', p.name + ' ×' + added);
    C.openCart(opener);
    return added;
  };

  /* ---------- Carte produit (un seul gabarit, comme un snippet Liquid) ---------- */
  C.cardHTML = function (p, opt) {
    opt = opt || {};
    if (p.drop) { // archive
      return '<article class="card card--archive ' + (opt.cls || '') + '" aria-label="' + C.esc(p.name) + ', drop ' + p.drop + ', épuisé">' +
        '<div class="card__media" aria-hidden="true" style="display:flex;flex-direction:column;justify-content:space-between;padding:16px">' +
        '<span class="meta">DROP ' + p.drop + ' · ' + p.date + '</span><span class="typo-art">' + C.esc(p.name).replace(' ', '<br>') + '</span><span class="stamp" style="align-self:flex-start;color:var(--papier)">ÉPUISÉ</span></div>' +
        '<div class="card__body"><div class="card__row"><h3 class="card__name">' + C.esc(p.name) + '</h3><span class="card__price">' + C.price(p.price) + '</span></div>' +
        '<p class="card__stock"><span>' + p.material + '</span><span>000/300</span></p>' +
        '<p class="meta" style="margin-top:auto">' + p.gone + ' · PAS DE RÉASSORT</p></div></article>';
    }
    var total = C.stockTotal(p);
    var media = p.img
      ? '<a class="card__media" href="produit.html?p=' + p.handle + '" tabindex="-1" aria-hidden="true"><span class="card__num">' + p.n + '/' + C.pad(C.products.length) + '</span>' + (total / S.dropSize < 0.25 ? '<span class="card__tag card__tag--bleu">STOCK BAS</span>' : (p.badge ? '<span class="card__tag">' + p.badge + '</span>' : '')) +
        C.imgTag(p.img, p.alt, { pos: p.handle === 'veste-nuit' ? '50% 40%' : null, sizes: '(min-width:1024px) 25vw, 50vw' }) + '</a>'
      : '<a class="card__media" href="produit.html?p=' + p.handle + '" tabindex="-1" aria-hidden="true"><span class="meta">' + p.n + ' · LOT DE 3</span><span class="typo-art">CHAUS&shy;SETTES <em>×3</em></span><span class="meta">COTON PEIGNÉ · CÔTES HAUTES</span></a>';
    var sizes = p.sizes.map(function (s) {
      var left = C.stockLeft(p.handle, s);
      return '<button type="button" class="size" data-quick="' + p.handle + '" data-size="' + C.esc(s) + '"' + (left <= 0 ? ' disabled aria-label="' + s + ', épuisé"' : ' aria-label="Ajouter ' + C.esc(p.name) + ' taille ' + s + ' au panier"') + '>' + s + '</button>';
    }).join('');
    var unit = p.units ? '<span class="unit">' + C.price(Math.round(p.price / p.units)) + ' ' + p.unitLabel + '</span>' : '';
    return '<article class="card ' + (p.typo ? 'card--typo ' : '') + (opt.cls || '') + '" data-handle="' + p.handle + '">' + media +
      '<div class="card__body"><div class="card__row"><h3 class="card__name"><a href="produit.html?p=' + p.handle + '">' + C.esc(p.name) + '</a></h3>' +
      '<span class="card__price">' + C.price(p.price) + unit + '</span></div>' +
      '<p class="card__stock"><span class="tnum" aria-label="' + total + ' pièces restantes sur ' + S.dropSize + '">' + C.pad(total, 3) + '/' + S.dropSize + '</span>' + C.ascii(total / S.dropSize, 10) + '</p>' +
      '<div class="card__sizes"><span class="meta">AJOUT RAPIDE · 1 CLIC' + (p.colors.length > 1 ? ' · ' + p.colors[0] : '') + '</span><div class="sizes" role="group" aria-label="Tailles ' + C.esc(p.name) + '">' + sizes + '</div></div>' +
      '</div></article>';
  };
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-quick]');
    if (!b || b.disabled) return;
    var h = b.dataset.quick, s = b.dataset.size;
    var ok = C.addToCart(h, s, null, 1, b);
    if (!ok) return;
    var txt = b.textContent;
    b.classList.add('is-done'); b.textContent = '✓'; b.setAttribute('aria-label', 'Ajouté');
    clearTimeout(b._t);
    b._t = setTimeout(function () {
      b.classList.remove('is-done'); b.textContent = txt;
      var card = b.closest('.card');
      if (card) refreshCard(card);
    }, 1200);
    var card = b.closest('.card');
    if (card) { var p = C.byHandle(h); var total = C.stockTotal(p); var st = $('.card__stock', card); if (st) st.innerHTML = '<span class="tnum" aria-label="' + total + ' pièces restantes sur 300">' + C.pad(total, 3) + '/' + S.dropSize + '</span>' + C.ascii(total / S.dropSize, 10); }
  });
  function refreshCard(card) {
    var p = C.byHandle(card.dataset.handle); if (!p) return;
    $$('[data-quick]', card).forEach(function (b) {
      var left = C.stockLeft(p.handle, b.dataset.size);
      b.disabled = left <= 0;
      b.setAttribute('aria-label', left <= 0 ? b.dataset.size + ', épuisé' : 'Ajouter ' + p.name + ' taille ' + b.dataset.size + ' au panier');
    });
  }

  /* ---------- Effet « brouillage » des labels (300 ms) ---------- */
  var GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/#%';
  function shuffle(el) {
    if (REDUCED || el._sh) return;
    var orig = el.dataset.txt || (el.dataset.txt = el.textContent);
    var start = performance.now(), dur = 300;
    el._sh = true;
    (function frame(now) {
      var k = Math.min(1, (now - start) / dur);
      var reveal = Math.floor(k * orig.length);
      var out = '';
      for (var i = 0; i < orig.length; i++) {
        var ch = orig[i];
        out += (i < reveal || ch === ' ' || ch === '(' || ch === ')') ? ch : GLYPHS[(Math.random() * GLYPHS.length) | 0];
      }
      el.textContent = out;
      if (k < 1) requestAnimationFrame(frame); else { el.textContent = orig; el._sh = false; }
    })(start);
  }
  doc.addEventListener('mouseover', function (e) {
    var t = e.target.closest('[data-shuffle]');
    if (t && !t.contains(e.relatedTarget)) {
      var label = t.querySelector('[data-shuffle-txt]') || t;
      if (label.children.length === 0) shuffle(label);
    }
  });

  /* ---------- Révélation par coupe ---------- */
  /* Révélations robustes : le contenu est visible par défaut (sans JS, sans IO, en mouvement réduit).
     L'état masqué n'existe que sous html.cut-armed, retiré au bout de 1,5 s et à l'impression :
     aucun contenu ne dépend d'une animation pour être lisible. */
  var cutIO = null;
  function disarm() { doc.documentElement.classList.remove('cut-armed'); }
  function initCuts() {
    var els = $$('[data-cut]:not(.is-in)');
    if (!els.length) return;
    if (!('IntersectionObserver' in window) || REDUCED) { disarm(); return; }
    if (!cutIO) {
      doc.documentElement.classList.add('cut-armed');
      cutIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); cutIO.unobserve(en.target); } });
      }, { threshold: 0, rootMargin: '200px 0px 200px 0px' });
      setTimeout(disarm, 1500);
      window.addEventListener('beforeprint', disarm);
    }
    els.forEach(function (e) { cutIO.observe(e); });
  }
  C.initCuts = initCuts;

  /* ---------- Ticker : bouton pause (accessibilité) ---------- */
  function initTicker() {
    var tk = $('.ticker'); if (!tk) return;
    var b = $('.ticker__pause', tk);
    if (REDUCED) { tk.classList.add('is-paused'); if (b) b.hidden = true; return; }
    if (b) b.addEventListener('click', function () {
      var p = tk.classList.toggle('is-paused');
      b.textContent = p ? '▶' : 'II';
      b.setAttribute('aria-label', p ? 'Relancer le défilement' : 'Mettre en pause le défilement');
    });
  }

  /* ---------- Menu mobile ---------- */
  doc.addEventListener('click', function (e) {
    var b = e.target.closest('[data-open-menu]');
    if (b) { C.openOverlay($('#menu'), { returnTo: b }); b.setAttribute('aria-expanded', 'true'); }
  });
  var menuEl = $('#menu');
  if (menuEl) {
    new MutationObserver(function () {
      if (menuEl.hidden) $$('[data-open-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    }).observe(menuEl, { attributes: true, attributeFilter: ['hidden'] });
    menuEl.addEventListener('click', function (e) { if (e.target.closest('.menu__nav a')) C.closeOverlay(menuEl); });
  }

  /* ---------- Copier dans le presse-papiers ---------- */
  C.copy = function (text) {
    function fallback() {
      var ta = doc.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      doc.body.appendChild(ta); ta.select(); try { doc.execCommand('copy'); } catch (e) {} ta.remove();
    }
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).catch(fallback); else fallback();
    C.toast('COPIÉ', text);
  };

  /* ---------- Validation ---------- */
  C.isEmail = function (v) { return /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(v.trim()); };
  C.isPhone = function (v) { return /^(?:\+33\s?|0)[67](?:[\s.-]?\d{2}){4}$/.test(v.trim()); };

  /* ---------- Pop-up newsletter ---------- */
  function initPopup() {
    var nl = $('#nl'); if (!nl) return;
    var KEY = S.nlKey;
    var forced = /[?&]nl=1/.test(location.search);
    var seen = null;
    try { seen = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    var recent = seen && (Date.now() - seen.t < 30 * 864e5);
    // Compteurs de pages vues (session) et de fiches produit vues
    var pv = 0, pdp = 0;
    try {
      pv = (+sessionStorage.getItem('tetu:pv:cran') || 0) + 1; sessionStorage.setItem('tetu:pv:cran', pv);
      pdp = +sessionStorage.getItem('tetu:pdp:cran') || 0;
      if (doc.body.dataset.page === 'produit') { pdp++; sessionStorage.setItem('tetu:pdp:cran', pdp); }
    } catch (e) {}
    function remember(state) { try { localStorage.setItem(KEY, JSON.stringify({ t: Date.now(), s: state })); } catch (e) {} }
    var shown = false;
    function show() {
      if (shown || stackHasOther()) return;
      shown = true; remember('vu');
      C.openOverlay(nl, { focus: '#nl-email' });
    }
    function stackHasOther() { return stack.length > 0; }
    var form = $('#nl-form'), msg = $('#nl-msg'), input = $('#nl-email');
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!C.isEmail(input.value)) {
        input.setAttribute('aria-invalid', 'true');
        msg.textContent = 'E-MAIL INVALIDE · EXEMPLE' + NNBSP + ': TOI@MAIL.FR';
        input.focus(); return;
      }
      input.removeAttribute('aria-invalid');
      remember('inscrit');
      $('#nl-step1').hidden = true; $('#nl-step2').hidden = false;
      $('#nl-ok-btn').focus();
    });
    input.addEventListener('input', function () { if (input.getAttribute('aria-invalid')) { input.removeAttribute('aria-invalid'); msg.textContent = ''; } });
    if (forced) { setTimeout(show, 300); return; }
    if (recent) return;
    var mobile = window.matchMedia('(max-width: 1023.98px), (pointer: coarse)').matches;
    if (mobile) {
      // Mobile : jamais pendant les 2 premières pages vues ; après la 2e fiche produit vue,
      // et seulement après 12 s ET 35 % de scroll sur la page.
      if (pv <= 2 || pdp < 2) return;
    } else {
      // Desktop : exit-intent (souris qui sort par le haut)
      doc.addEventListener('mouseout', function (e) { if (!e.relatedTarget && e.clientY <= 0) show(); });
    }
    var t0 = Date.now(), scrolled = false;
    function check() {
      var h = doc.documentElement;
      var pct = (h.scrollTop + innerHeight) / h.scrollHeight;
      if (pct >= .35) scrolled = true;
      if (scrolled && Date.now() - t0 >= 12000) { show(); window.removeEventListener('scroll', check); clearInterval(iv); }
    }
    window.addEventListener('scroll', check, { passive: true });
    var iv = setInterval(check, 2000);
  }

  /* ---------- Formulaire d'accès anticipé / footer ---------- */
  /* Formulaires des pages contact / suivi : simulation uniquement */
  function initDemoForms() {
    $$('form[data-demo-form]').forEach(function (f) {
      var msg = $('.form-msg', f);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        if (msg) {
          msg.classList.remove('is-err');
          msg.classList.add('is-ok');
          msg.textContent = f.dataset.msg || 'C' + AP + 'EST NOTÉ.';
        }
        f.reset();
      });
    });
  }

  function initSignupForms() {
    $$('form[data-signup]').forEach(function (f) {
      var input = $('input', f), msg = $('.form-msg', f), allowPhone = f.dataset.signup === 'both';
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = input.value;
        var ok = C.isEmail(v) || (allowPhone && C.isPhone(v));
        msg.classList.toggle('is-err', !ok); msg.classList.toggle('is-ok', ok);
        if (!ok) {
          input.setAttribute('aria-invalid', 'true');
          msg.textContent = allowPhone ? 'FORMAT NON RECONNU · 06 12 34 56 78 OU TOI@MAIL.FR' : 'E-MAIL INVALIDE · EXEMPLE' + NNBSP + ': TOI@MAIL.FR';
          input.focus(); return;
        }
        input.removeAttribute('aria-invalid');
        msg.textContent = allowPhone ? 'TU ES SUR LA LISTE. LE LIEN DU DROP 05 ARRIVE 1 H AVANT.' : 'C' + AP + 'EST NOTÉ. UN E-MAIL PAR DROP, PAS UN DE PLUS.';
        input.value = ''; input.blur();
        try { localStorage.setItem(S.nlKey, JSON.stringify({ t: Date.now(), s: 'inscrit' })); } catch (e2) {}
      });
      input.addEventListener('input', function () { input.removeAttribute('aria-invalid'); });
    });
  }

  /* ---------- Placeholder machine à écrire ---------- */
  function typewriter(input, words) {
    if (!input) return;
    if (REDUCED) { input.placeholder = words[0]; return; }
    var wi = 0, ci = 0, dir = 1;
    function step() {
      if (doc.activeElement === input || input.value) { input.placeholder = words[wi]; return setTimeout(step, 1200); }
      var w = words[wi];
      ci += dir;
      input.placeholder = w.slice(0, ci) + (ci < w.length || dir < 0 ? '▌' : '');
      if (ci >= w.length) { dir = -1; return setTimeout(step, 1800); }
      if (ci <= 0) { dir = 1; wi = (wi + 1) % words.length; return setTimeout(step, 400); }
      setTimeout(step, dir > 0 ? 70 : 28);
    }
    step();
  }
  C.typewriter = typewriter;

  /* ---------- Pied de page : BOUTIQUE et AIDE repliées sur téléphone, fermées par défaut ----------
     Sans JS ou au-dessus de 700 px, les listes restent ouvertes : le bouton n'existe que sur téléphone. */
  function initFold() {
    var cols = $$('[data-fold]'); if (!cols.length || !window.matchMedia) return;
    var mq = window.matchMedia('(max-width: 699.98px)');
    function build(col) {
      var h = $('h2', col), panel = h && h.nextElementSibling; if (!panel || col._fold) return;
      var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'fold__btn';
      btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', panel.id);
      while (h.firstChild) btn.appendChild(h.firstChild);
      var ico = doc.createElement('span'); ico.className = 'fold__ico'; ico.setAttribute('aria-hidden', 'true'); ico.textContent = '[+]'; btn.appendChild(ico);
      h.appendChild(btn); panel.hidden = true; col.classList.add('is-fold');
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; col.classList.toggle('is-open', open);
        ico.textContent = open ? '[−]' : '[+]';
      });
      col._fold = { h: h, btn: btn, panel: panel, ico: ico };
    }
    function unbuild(col) {
      var f = col._fold; if (!f) return;
      f.btn.removeChild(f.ico); while (f.btn.firstChild) f.h.insertBefore(f.btn.firstChild, f.btn); f.h.removeChild(f.btn);
      f.panel.hidden = false; col.classList.remove('is-fold', 'is-open'); col._fold = null;
    }
    function apply() { cols.forEach(function (c) { if (mq.matches) build(c); else unbuild(c); }); }
    apply();
    if (mq.addEventListener) mq.addEventListener('change', apply); else if (mq.addListener) mq.addListener(apply);
  }

  /* ---------- Init ---------- */
  Cart.load();
  renderCount();
  tickClocks(); setInterval(tickClocks, 1000);
  initTicker();
  initCuts();
  initPopup();
  initSignupForms();
  initDemoForms();
  initFold();
  window.addEventListener('storage', function (e) { if (e.key === S.storageKey) { Cart.load(); doc.dispatchEvent(new CustomEvent('cart:change')); } });
})();
