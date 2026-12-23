/* Gazouille, socle front : panier, tiroir, toasts, vol de canette, pop-up, menu, accordéons, révélations.
   Vanilla JS, aucune dépendance. Fonctionne en file:// comme en http. */
(function () {
  'use strict';
  var GZ = window.GZ;
  var doc = document, root = doc.documentElement;
  root.classList.add('js');

  /* ---------- utilitaires ---------- */
  var $ = function (s, c) { return (c || doc).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || doc).querySelectorAll(s)); };
  var reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  var isReduced = function () { return reduced.matches; };
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var store = {
    get: function (k, d) { try { var v = localStorage.getItem(k); return v === null ? d : JSON.parse(v); } catch (e) { return d; } },
    set: function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* mode privé */ } }
  };
  var nf2 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2 });
  var nf0 = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 0, maximumFractionDigits: 0 });
  function money(c) { c = Math.round(c); return (c % 100 === 0 ? nf0 : nf2).format(c / 100).replace(/ €/, ' €'); }
  function moneyFixed(c) { return money(c); }
  function money2(c) { return nf2.format(Math.round(c) / 100); }

  /* Typographie française : espaces fines insécables avant ; : ! ? », après «, insécable avant € et unités */
  function typoStr(s) {
    return s
      .replace(/([^\s  (])[  ]([;:!?»])/g, '$1 $2')
      .replace(/«[  ]/g, '« ')
      .replace(/(\d)[ ](€|%|g\b|kcal|kJ|mg|cl|ml|min\b|h\b|°C|canettes?\b|km\b)/g, function (m, a, b) { return a + (b === '%' ? ' ' : ' ') + b; })
      .replace(/(\d) (\d{3})\b/g, '$1 $2');
  }
  function typo(node) {
    node = node || doc.body;
    var w = doc.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
      acceptNode: function (n) {
        var p = n.parentNode && n.parentNode.nodeName;
        return p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA' ? NodeFilter.FILTER_REJECT : NodeFilter.FILTER_ACCEPT;
      }
    });
    var n; while ((n = w.nextNode())) { var t = typoStr(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t; }
    if (node.querySelectorAll) $$('[alt],[aria-label],[placeholder],[title]', node).forEach(function (el) {
      ['alt', 'aria-label', 'placeholder', 'title'].forEach(function (a) { var v = el.getAttribute(a); if (v) el.setAttribute(a, typoStr(v)); });
    });
  }

  /* ---------- images ---------- */
  var IMG = {
    'hero': [1280, 720, [400, 800, 1280]], 'moment': [1152, 864, [400, 800, 1152]], 'bundle': [1024, 1024, [400, 800, 1024]],
    'p-framboise': [864, 1152, [400, 800, 864]], 'p-yuzu': [864, 1152, [400, 800, 864]],
    'p-concombre': [864, 1152, [400, 800, 864]], 'p-myrtille': [864, 1152, [400, 800, 864]]
  };
  function picture(name, o) {
    o = o || {};
    var m = IMG[name], base = 'assets/img/' + name + '-';
    var set = function (ext) { return m[2].map(function (w) { return base + w + '.' + ext + ' ' + w + 'w'; }).join(', '); };
    var style = o.style ? ' style="' + o.style + '"' : '';
    return '<picture' + (o.pcls ? ' class="' + o.pcls + '"' : '') + '>' +
      '<source type="image/avif" srcset="' + set('avif') + '" sizes="' + (o.sizes || '100vw') + '">' +
      '<source type="image/webp" srcset="' + set('webp') + '" sizes="' + (o.sizes || '100vw') + '">' +
      '<img src="' + base + '800.jpg" width="' + m[0] + '" height="' + m[1] + '" alt="' + esc(o.alt || '') + '"' +
      (o.cls ? ' class="' + o.cls + '"' : '') + style +
      (o.priority ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"></picture>';
  }

  /* ---------- icônes (sprite inline dans chaque page) ---------- */
  function icon(id, cls) { return '<svg class="ico ' + (cls || '') + '" aria-hidden="true" focusable="false"><use href="#i-' + id + '"></use></svg>'; }
  function canSVG(color, cls) {
    return '<svg class="' + (cls || 'mini-can') + '" viewBox="0 0 40 72" aria-hidden="true" focusable="false">' +
      '<rect x="3" y="6" width="34" height="62" rx="7" fill="' + color + '" stroke="#1B1446" stroke-width="2.5"/>' +
      '<path d="M3 34c8-6 14 6 22 0s8-4 12-2v12c-6-3-8 2-14 3S10 42 3 46z" fill="#fff" fill-opacity=".35"/>' +
      '<rect x="7" y="2" width="26" height="7" rx="3" fill="#E9E4F5" stroke="#1B1446" stroke-width="2.5"/></svg>';
  }

  /* ---------- prix ---------- */
  function unitPrice(p, packId, mode) {
    var pk = p.packs.filter(function (x) { return x.id === packId; })[0] || p.packs[0];
    var price = mode === 'sub' ? Math.round(pk.price * (1 - GZ.subDiscount)) : pk.price;
    return { pack: pk, price: price, perCan: price / pk.cans, full: pk.price };
  }
  function perCanLabel(c) { return money2(c) + '/canette'; }

  /* ---------- livraison estimée (jours ouvrés, heure limite) ---------- */
  var HOLIDAYS = ['2026-11-11', '2026-12-25', '2027-01-01', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-08', '2027-05-17', '2027-07-14', '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25'];
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function isBiz(d) { var w = d.getDay(); return w !== 0 && w !== 6 && HOLIDAYS.indexOf(iso(d)) < 0; }
  function addBiz(d, n) { var x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (isBiz(x)) n--; } return x; }
  function frDate(d, withWeekday) {
    var day = d.getDate() === 1 ? '1er' : String(d.getDate());
    var wd = d.toLocaleDateString('fr-FR', { weekday: 'long' });
    var mo = d.toLocaleDateString('fr-FR', { month: 'long' });
    return (withWeekday === false ? '' : wd + ' ') + day + ' ' + mo;
  }
  function delivery(now) {
    now = now || new Date();
    var cutoff = new Date(now); cutoff.setHours(GZ.cutoffHour, 0, 0, 0);
    var shipToday = isBiz(now) && now < cutoff;
    var ship = shipToday ? new Date(now) : addBiz(now, 1);
    var arrive = addBiz(ship, 2);
    var left = shipToday ? Math.round((cutoff - now) / 60000) : null;
    return { shipToday: shipToday, ship: ship, arrive: arrive, minutesLeft: left };
  }
  function deliveryHTML() {
    var d = delivery();
    if (d.shipToday) {
      var h = Math.floor(d.minutesLeft / 60), m = d.minutesLeft % 60;
      var left = (h ? h + ' h ' : '') + String(m).padStart(h ? 2 : 1, '0') + ' min';
      return 'Commande avant <strong>13 h</strong> <span class="muted">(encore ' + left + ')</span> → livrée <strong>' + frDate(d.arrive) + '</strong>';
    }
    return 'Commande maintenant → expédiée ' + d.ship.toLocaleDateString('fr-FR', { weekday: 'long' }) + ', livrée <strong>' + frDate(d.arrive) + '</strong>';
  }

  /* ---------- panier ---------- */
  var KEY = 'tetu:cart:gazouille';
  var cart = store.get(KEY, null);
  if (!cart || !Array.isArray(cart.items)) cart = { items: [], tiers: {}, color: '#FF5C8D' };
  function saveCart() { store.set(KEY, cart); }
  function lineKey(handle, pack, mode, mix) { return [handle, pack, mode, mix ? Object.keys(mix).sort().map(function (k) { return k + mix[k]; }).join('') : ''].join('|'); }
  function linePrice(l) { var p = GZ.get(l.handle); return p ? unitPrice(p, l.pack, l.mode).price : 0; }
  function subtotal() { return cart.items.reduce(function (s, l) { return s + linePrice(l) * l.qty; }, 0); }
  function count() { return cart.items.reduce(function (s, l) { return s + l.qty; }, 0); }

  function addToCart(o, srcEl) {
    var p = GZ.get(o.handle); if (!p) return;
    var mode = p.subscription && o.mode === 'sub' ? 'sub' : 'once';
    var pack = o.pack || p.packs[p.packs.length > 1 ? 1 : 0].id;
    var k = lineKey(p.handle, pack, mode, o.mix);
    var line = cart.items.filter(function (l) { return l.key === k; })[0];
    var before = subtotal();
    if (line) line.qty += o.qty || 1;
    else cart.items.push({ key: k, handle: p.handle, pack: pack, mode: mode, qty: o.qty || 1, mix: o.mix || null });
    if (p.type === 'flavor') cart.color = p.color;
    else if (o.mix) cart.color = mixColor(o.mix);
    saveCart();
    var label = unitPrice(p, pack, mode).pack.label + (mode === 'sub' ? ' · abonnement' : '');
    var after = function () { renderCart(before); bumpCount(); };
    flyTo(srcEl, p.type === 'flavor' ? p.color : cart.color, after);
    if (o.openDrawer) setTimeout(function () { openCart(srcEl); }, isReduced() ? 0 : 650);
    else toast('<strong>' + esc(p.name) + '</strong> · ' + esc(label) + ' ajouté au panier', true);
  }
  function mixColor(mix) {
    var best = null, n = -1;
    Object.keys(mix).forEach(function (h) { if (mix[h] > n) { n = mix[h]; best = h; } });
    var p = GZ.get(best); return p ? p.color : '#FF5C8D';
  }
  function setQty(key, q) {
    var before = subtotal();
    cart.items = cart.items.map(function (l) { if (l.key === key) l.qty = Math.max(0, Math.min(99, q)); return l; }).filter(function (l) { return l.qty > 0; });
    saveCart(); renderCart(before); bumpCount();
  }
  function toSub(key) {
    var l = cart.items.filter(function (x) { return x.key === key; })[0]; if (!l) return;
    var before = subtotal();
    var nk = lineKey(l.handle, l.pack, 'sub', l.mix);
    var ex = cart.items.filter(function (x) { return x.key === nk; })[0];
    if (ex) { ex.qty += l.qty; cart.items = cart.items.filter(function (x) { return x !== l; }); }
    else { l.mode = 'sub'; l.key = nk; }
    saveCart(); renderCart(before);
    toast('C’est noté\u00a0: livraison toutes les 4 semaines, <span class="nowrap">-15\u00a0%</span> appliqué.', false);
  }

  /* compteur-bulle */
  function bumpCount() {
    var n = count();
    $$('[data-cart-count]').forEach(function (b) {
      var old = b.textContent;
      b.textContent = n; b.hidden = n === 0;
      b.closest('[data-cart-open]') && b.closest('[data-cart-open]').setAttribute('aria-label', 'Ouvrir le panier (' + n + ' article' + (n > 1 ? 's' : '') + ')');
      if (String(n) !== old && !isReduced()) { b.classList.remove('is-bump'); void b.offsetWidth; b.classList.add('is-bump'); }
    });
  }

  /* la canette tombe dans la box : quelques bulles remontent du bouton panier */
  function fizz(btn) {
    var f = doc.createElement('span'); f.className = 'fizz'; f.setAttribute('aria-hidden', 'true');
    f.innerHTML = '<i></i><i></i><i></i><i></i>';
    btn.appendChild(f);
    setTimeout(function () { f.remove(); }, 900);
  }
  /* vol de canette jusqu'au panier */
  function flyTo(srcEl, color, done) {
    var target = $$('[data-cart-open]').filter(function (b) { return b.offsetParent !== null; })[0];
    if (!srcEl || !target || isReduced() || !srcEl.getBoundingClientRect) { done(); return; }
    var a = srcEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    var el = doc.createElement('div'); el.className = 'fly'; el.innerHTML = canSVG(color);
    doc.body.appendChild(el);
    var x0 = a.left + a.width / 2 - 14, y0 = a.top + a.height / 2 - 25, x1 = b.left + b.width / 2 - 14, y1 = b.top + b.height / 2 - 25;
    /* arc jusqu'au-dessus de la box (75 % du temps), puis chute droite, canette debout */
    var frames = [], N = 14, top = Math.min(y0, y1) - 70, lift = Math.min(220, Math.abs(top - y0) * 0.4 + 120);
    for (var i = 0; i <= N; i++) {
      var t = i / N, k = Math.min(1, t / .75), x = x0 + (x1 - x0) * k, y;
      y = t <= .75 ? y0 + (top - y0) * k - Math.sin(Math.PI * k) * lift * .5 : top + (y1 - top) * ((t - .75) / .25);
      frames.push({ transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + (k * 360) + 'deg) scale(' + (1 - t * 0.55) + ')', opacity: t > 0.95 ? 0 : 1 });
    }
    var anim = el.animate(frames, { duration: 760, easing: 'cubic-bezier(.45,0,.55,1)' });
    anim.onfinish = function () { el.remove(); fizz(target); done(); };
  }

  /* toasts */
  function toast(html, withCartBtn) {
    var box = $('#toasts'); if (!box) return;
    var t = doc.createElement('div'); t.className = 'toast';
    t.innerHTML = '<span class="toast__dot" aria-hidden="true">' + icon('check') + '</span><p>' + html + '</p>' +
      (withCartBtn ? '<button type="button" class="toast__btn" data-cart-open>Voir le panier</button>' : '');
    typo(t);
    box.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('is-in'); });
    var kill = function () { t.classList.remove('is-in'); t.classList.add('is-out'); setTimeout(function () { t.remove(); }, 320); };
    var timer = setTimeout(kill, 4200);
    t.addEventListener('mouseenter', function () { clearTimeout(timer); });
    t.addEventListener('mouseleave', function () { timer = setTimeout(kill, 2000); });
    t.addEventListener('focusin', function () { clearTimeout(timer); });
    while (box.children.length > 3) box.firstChild.remove();
  }

  /* ---------- couches modales (tiroir, menu, pop-up, démo) ---------- */
  var layers = [];
  function focusables(el) {
    return $$('a[href],button:not([disabled]),input:not([disabled]):not([type="hidden"]),select,textarea,[tabindex]:not([tabindex="-1"])', el)
      .filter(function (x) { return x.offsetParent !== null || x === doc.activeElement; });
  }
  function openLayer(el, opts) {
    opts = opts || {};
    if (layers.some(function (l) { return l.el === el; })) return;
    var layer = { el: el, returnTo: opts.returnTo || doc.activeElement, onClose: opts.onClose };
    layers.push(layer);
    el.hidden = false;
    root.classList.add('is-locked');
    requestAnimationFrame(function () { requestAnimationFrame(function () { el.classList.add('is-open'); }); });
    setTimeout(function () {
      var f = opts.focus ? $(opts.focus, el) : focusables(el)[0];
      (f || el).focus({ preventScroll: true });
    }, 60);
  }
  function closeLayer(el) {
    var i = -1; layers.forEach(function (l, j) { if (l.el === el) i = j; }); if (i < 0) return;
    var layer = layers.splice(i, 1)[0];
    el.classList.remove('is-open');
    setTimeout(function () { if (!el.classList.contains('is-open')) el.hidden = true; }, isReduced() ? 0 : 420);
    if (!layers.length) root.classList.remove('is-locked');
    if (layer.onClose) layer.onClose();
    var r = layer.returnTo; if (r && r.focus && doc.contains(r)) r.focus({ preventScroll: true });
  }
  doc.addEventListener('keydown', function (e) {
    var top = layers[layers.length - 1]; if (!top) return;
    if (e.key === 'Escape') { e.preventDefault(); closeLayer(top.el); return; }
    if (e.key === 'Tab') {
      var f = focusables(top.el); if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (doc.activeElement === first || !top.el.contains(doc.activeElement))) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && (doc.activeElement === last || !top.el.contains(doc.activeElement))) { e.preventDefault(); first.focus(); }
    }
  });
  doc.addEventListener('click', function (e) {
    var c = e.target.closest('[data-close]');
    if (c) { var l = c.closest('[data-layer]'); if (l) closeLayer(l); }
  });

  /* ---------- tiroir panier ---------- */
  var drawer = $('#cart'), lastFill = null;
  function openCart(from) { if (!drawer) return; renderCart(); openLayer(drawer, { returnTo: from && from.focus ? from : doc.activeElement, focus: '.drawer__close' }); }
  function tubeHTML(total) {
    var max = GZ.mysteryTier, pct = Math.min(100, total / max * 100), shipPct = GZ.freeShipping / max * 100;
    var msg;
    if (total < GZ.freeShipping) msg = 'Livraison offerte dès 39 € · plus que <strong>' + moneyFixed(GZ.freeShipping - total) + '</strong>';
    else if (total < GZ.mysteryTier) msg = '<strong>Livraison offerte</strong> ✓ Canette mystère offerte dès 55 € · plus que <strong>' + moneyFixed(GZ.mysteryTier - total) + '</strong>';
    else msg = '<strong>Livraison offerte + canette mystère</strong>\u00a0: on s’occupe de la surprise.';
    var bub = ''; for (var i = 0; i < 9; i++) bub += '<i style="--x:' + (6 + i * 11) + '%;--d:' + (1.6 + (i % 4) * 0.45) + 's;--delay:' + (i * 0.37).toFixed(2) + 's;--s:' + (4 + (i % 3) * 2) + 'px"></i>';
    return '<p class="tube__msg" id="tube-msg">' + msg + '</p>' +
      '<div class="tube" role="progressbar" aria-labelledby="tube-msg" aria-valuemin="0" aria-valuemax="' + max / 100 + '" aria-valuenow="' + Math.min(max, total) / 100 + '" style="--fill:' + pct + '%;--liquid:' + (cart.color || '#FF5C8D') + '">' +
      '<div class="tube__liquid"><span class="tube__bubbles">' + bub + '</span></div>' +
      '<span class="tube__mark' + (total >= GZ.freeShipping ? ' is-done' : '') + '" style="left:' + shipPct + '%" aria-hidden="true">' + icon('truck') + '</span>' +
      '<span class="tube__mark tube__mark--end' + (total >= GZ.mysteryTier ? ' is-done' : '') + '" aria-hidden="true">' + icon('gift') + '</span></div>' +
      '<div class="tube__legend" aria-hidden="true"><span style="left:' + shipPct + '%">39 €</span><span style="left:100%">55 €</span></div>';
  }
  function mixLabel(mix) {
    return Object.keys(mix).filter(function (h) { return mix[h] > 0; }).map(function (h) { return mix[h] + ' ' + GZ.get(h).short; }).join(' · ');
  }
  function lineHTML(l) {
    var p = GZ.get(l.handle); if (!p) return '';
    var u = unitPrice(p, l.pack, l.mode);
    var thumb = p.type === 'box'
      ? '<span class="line__thumb line__thumb--box" style="--c:' + (l.mix ? mixColor(l.mix) : p.color) + '">' + boxMiniSVG(l.mix) + '</span>'
      : '<span class="line__thumb" style="--c:' + p.photoBg + '">' + picture(p.image, { sizes: '72px', alt: '' }) + '</span>';
    return '<li class="line" data-key="' + esc(l.key) + '">' +
      '<a href="produit.html?p=' + p.handle + '" class="line__media" tabindex="-1" aria-hidden="true">' + thumb + '</a>' +
      '<div class="line__body"><a class="line__name" href="produit.html?p=' + p.handle + '">' + esc(p.name) + '</a>' +
      '<p class="line__meta">' + esc(u.pack.label) + (l.mode === 'sub' ? ' · <span class="tag-sub">Abonnement -15\u00a0%</span>' : '') + '</p>' +
      (l.mix ? '<p class="line__mix">' + esc(mixLabel(l.mix)) + '</p>' : '') +
      '<p class="line__unit">' + perCanLabel(u.perCan) + '</p>' +
      '<div class="line__row"><div class="stepper stepper--sm" role="group" aria-label="Quantité pour ' + esc(p.name) + '">' +
      '<button type="button" data-q="-1" aria-label="Retirer un">' + icon('minus') + '</button><output aria-live="polite">' + l.qty + '</output>' +
      '<button type="button" data-q="1" aria-label="Ajouter un">' + icon('plus') + '</button></div>' +
      '<button type="button" class="line__remove" data-remove>Retirer</button></div></div>' +
      '<p class="line__price">' + (l.mode === 'sub' ? '<s>' + moneyFixed(u.full * l.qty) + '</s>' : '') + moneyFixed(u.price * l.qty) + '</p></li>';
  }
  function boxMiniSVG(mix) {
    var cols = []; if (mix) Object.keys(mix).forEach(function (h) { for (var i = 0; i < mix[h]; i++) cols.push(GZ.get(h).color); });
    var s = '<svg viewBox="0 0 64 48" aria-hidden="true"><rect x="2" y="2" width="60" height="44" rx="6" fill="#D9A86C" stroke="#1B1446" stroke-width="2.5"/>';
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) { var col = cols[r * 4 + c] || cols[(r * 4 + c) % (cols.length || 1)] || '#FFF6E9'; s += '<circle cx="' + (12 + c * 13.3) + '" cy="' + (11 + r * 13) + '" r="5.4" fill="' + col + '" stroke="#1B1446" stroke-width="1.6"/>'; }
    return s + '</svg>';
  }
  function upsellHTML() {
    if (!cart.items.length) return '';
    var once = cart.items.filter(function (l) { var p = GZ.get(l.handle); return p && p.subscription && l.mode === 'once'; })[0];
    if (once) {
      var p = GZ.get(once.handle), u = unitPrice(p, once.pack, 'once');
      var save = (u.price - Math.round(u.price * (1 - GZ.subDiscount))) * once.qty;
      return '<div class="upsell upsell--sub"><div class="upsell__ico" aria-hidden="true">' + icon('repeat') + '</div><div><p class="upsell__title">Passe en abonnement et économise ' + moneyFixed(save) + '</p>' +
        '<p class="upsell__text">' + esc(p.name) + ' · ' + esc(u.pack.label) + ', livraison toutes les 4 semaines. Sans engagement.</p></div>' +
        '<button type="button" class="btn btn--sm" data-tosub="' + esc(once.key) + '">Je passe</button></div>';
    }
    if (!cart.items.some(function (l) { return l.handle === 'decouverte'; })) {
      var d = GZ.get('decouverte');
      return '<div class="upsell"><span class="upsell__media" style="--c:' + d.photoBg + '">' + picture(d.image, { sizes: '64px', alt: '' }) + '</span><div><p class="upsell__title">Pas sûr de tes goûts\u202f?</p>' +
        '<p class="upsell__text">Le pack découverte\u00a0: 2 canettes de chaque, 19 €.</p></div>' +
        '<button type="button" class="btn btn--sm" data-add data-handle="decouverte">Ajouter</button></div>';
    }
    return '';
  }
  function renderCart(before) {
    if (!drawer) return;
    var n = count(), total = subtotal();
    $('#cart-title-count', drawer).textContent = n ? '(' + n + ')' : '';
    var body = $('.drawer__body', drawer), foot = $('.drawer__foot', drawer);
    $('.drawer__tube', drawer).innerHTML = tubeHTML(total);
    // le liquide monte depuis le niveau précédent
    var liq = $('.tube__liquid', drawer), newFill = Math.min(100, total / GZ.mysteryTier * 100);
    if (liq && lastFill !== null && lastFill !== newFill && !isReduced()) {
      liq.style.transition = 'none'; liq.style.width = 'max(0px, calc(' + lastFill + '% - 6px))';
      void liq.offsetWidth; liq.style.transition = ''; liq.style.width = '';
    }
    lastFill = newFill;
    if (!n) {
      body.innerHTML = '<div class="empty">' +
        '<svg class="empty__can" viewBox="0 0 120 150" aria-hidden="true"><ellipse cx="60" cy="140" rx="40" ry="6" fill="#1B1446" opacity=".12"/>' +
        '<g transform="rotate(-12 60 80)"><rect x="30" y="22" width="60" height="110" rx="12" fill="#FFF6E9" stroke="#1B1446" stroke-width="3"/><rect x="36" y="14" width="48" height="12" rx="5" fill="#E9E4F5" stroke="#1B1446" stroke-width="3"/>' +
        '<path d="M30 92c14-10 24 8 38 0s16-6 22-3v31a12 12 0 0 1-12 12H42a12 12 0 0 1-12-12z" fill="#FF5C8D" opacity=".25"/><circle cx="52" cy="66" r="3" fill="#1B1446"/><circle cx="70" cy="66" r="3" fill="#1B1446"/><path d="M52 82q9-6 18 0" fill="none" stroke="#1B1446" stroke-width="3" stroke-linecap="round"/></g>' +
        '<circle cx="96" cy="30" r="6" fill="none" stroke="#1B1446" stroke-width="2.5"/><circle cx="106" cy="14" r="3.5" fill="none" stroke="#1B1446" stroke-width="2.5"/></svg>' +
        '<p class="empty__title">Ton panier est à sec.</p><p class="empty__text">Pas une bulle à l’horizon. On commence par quel goût\u202f?</p>' +
        '<ul class="empty__chips">' + GZ.flavors.map(function (p) { return '<li><a class="chip chip--flavor" style="--c:' + p.color + '" href="produit.html?p=' + p.handle + '"><span class="dot" aria-hidden="true"></span>' + esc(p.name) + '</a></li>'; }).join('') + '</ul>' +
        '<a class="btn btn--block" href="index.html#box">Composer ma box</a></div>';
      foot.hidden = true;
    } else {
      body.innerHTML = '<ul class="lines">' + cart.items.map(lineHTML).join('') + '</ul>' + upsellHTML();
      foot.hidden = false;
      var free = total >= GZ.freeShipping;
      $('[data-subtotal]', foot).textContent = moneyFixed(total);
      $('[data-shipping]', foot).textContent = free ? 'Offerte' : moneyFixed(GZ.shippingCost);
      $('[data-total]', foot).textContent = moneyFixed(free ? total : total + GZ.shippingCost);
    }
    typo(drawer);
    if (typeof before === 'number') celebrate(before, total);
  }
  function celebrate(before, total) {
    cart.tiers = cart.tiers || {};
    var hit = null;
    if (before < GZ.freeShipping && total >= GZ.freeShipping && !cart.tiers.ship) { cart.tiers.ship = true; hit = 'ship'; }
    if (before < GZ.mysteryTier && total >= GZ.mysteryTier && !cart.tiers.mystery) { cart.tiers.mystery = true; hit = 'mystery'; }
    if (!hit) return;
    saveCart();
    var live = $('#cart-live'); if (live) live.textContent = hit === 'ship' ? 'Livraison offerte débloquée.' : 'Canette mystère débloquée.';
    var go = function () {
      if (isReduced()) return;
      var tube = $('.tube', drawer); if (!tube || !drawer.classList.contains('is-open')) return;
      var r = tube.getBoundingClientRect(), colors = ['#FF5C8D', '#FFD23F', '#3DDC97', '#8A7BFF'];
      for (var i = 0; i < 22; i++) {
        var b = doc.createElement('span'); b.className = 'confetti';
        var s = 6 + Math.random() * 12; b.style.width = b.style.height = s + 'px';
        b.style.left = (r.left + r.width * (hit === 'ship' ? GZ.freeShipping / GZ.mysteryTier : 1) - 10) + 'px'; b.style.top = (r.top + r.height / 2) + 'px';
        b.style.background = Math.random() > .5 ? colors[i % 4] : 'transparent';
        doc.body.appendChild(b);
        var ang = Math.random() * Math.PI * 2, dist = 50 + Math.random() * 110;
        var a = b.animate([{ transform: 'translate(0,0) scale(.2)', opacity: 1 },
          { transform: 'translate(' + Math.cos(ang) * dist + 'px,' + (Math.sin(ang) * dist - 40) + 'px) scale(1)', opacity: 1, offset: .6 },
          { transform: 'translate(' + Math.cos(ang) * dist * 1.1 + 'px,' + (Math.sin(ang) * dist - 110) + 'px) scale(.6)', opacity: 0 }],
          { duration: 900 + Math.random() * 500, easing: 'cubic-bezier(.2,.7,.3,1)' });
        a.onfinish = (function (el) { return function () { el.remove(); }; })(b);
      }
    };
    setTimeout(go, drawer.classList.contains('is-open') ? 120 : 800);
  }
  if (drawer) {
    drawer.addEventListener('click', function (e) {
      var li = e.target.closest('.line');
      var q = e.target.closest('[data-q]');
      if (q && li) { var l = cart.items.filter(function (x) { return x.key === li.dataset.key; })[0]; if (l) setQty(l.key, l.qty + Number(q.dataset.q)); focusAfter(li.dataset.key, q.dataset.q === '1' ? '[data-q="1"]' : '[data-q="-1"]'); return; }
      if (e.target.closest('[data-remove]') && li) { setQty(li.dataset.key, 0); var c = $('.drawer__close', drawer); c && c.focus(); return; }
      var ts = e.target.closest('[data-tosub]'); if (ts) { toSub(ts.dataset.tosub); return; }
    });
  }
  function focusAfter(key, sel) {
    var li = $$('.line', drawer).filter(function (x) { return x.dataset.key === key; })[0];
    var b = li && $(sel, li); (b || $('.drawer__close', drawer)).focus();
  }

  /* délégation globale : ouvrir le panier, ajouts rapides, sélecteurs de packs */
  doc.addEventListener('click', function (e) {
    var o = e.target.closest('[data-cart-open]');
    if (o) { e.preventDefault(); openCart(o); return; }
    var add = e.target.closest('[data-add]');
    if (add) {
      e.preventDefault();
      var card = add.closest('[data-card]');
      var checked = card && $('input[type="radio"][data-pack]:checked', card);
      var modeEl = card && $('[data-mode-input]:checked', card);
      add.classList.add('is-adding');
      setTimeout(function () { add.classList.remove('is-adding'); }, 600);
      addToCart({ handle: add.dataset.handle, pack: add.dataset.pack || (checked && checked.value), mode: add.dataset.mode || (modeEl && modeEl.value) || 'once', qty: 1, openDrawer: add.hasAttribute('data-open') },
        (card && $('.card__media, img', card)) || add);
      return;
    }
    var demo = e.target.closest('[data-checkout]');
    if (demo) { e.preventDefault(); var m = $('#demo-modal'); if (m) openLayer(m, { returnTo: demo }); }
  });
  /* mise à jour du prix d'une carte quand on change de pack */
  doc.addEventListener('change', function (e) {
    var r = e.target.closest('input[data-pack]'); if (!r) return;
    var card = r.closest('[data-card]'); if (!card) return;
    var p = GZ.get(card.dataset.card); var u = unitPrice(p, r.value, 'once');
    var pr = $('[data-card-price]', card); if (pr) pr.textContent = moneyFixed(u.price);
    var btn = $('[data-add]', card); if (btn) btn.setAttribute('aria-label', 'Ajouter ' + p.name + ', ' + u.pack.label + ', ' + moneyFixed(u.price));
    typo(card);
  });

  /* ---------- sélecteur de packs (cartes) ---------- */
  var uid = 0;
  function packPicker(p, opts) {
    opts = opts || {}; uid++;
    var def = opts.def || (p.packs[1] ? p.packs[1].id : p.packs[0].id);
    return '<fieldset class="packs' + (p.packs.length === 1 ? ' packs--single' : '') + '"><legend class="sr-only">Format pour ' + esc(p.name) + '</legend>' +
      p.packs.map(function (pk) {
        var id = 'pk-' + p.handle + '-' + pk.id + '-' + uid;
        return '<input class="sr-only" type="radio" data-pack name="pk-' + p.handle + '-' + uid + '" id="' + id + '" value="' + pk.id + '"' + (pk.id === def ? ' checked' : '') + '>' +
          '<label for="' + id + '"><span class="packs__n">' + (p.type === 'flavor' ? pk.cans : esc(pk.label)) + '</span><span class="packs__u">' + money2(pk.price / pk.cans) + '/u</span></label>';
      }).join('') + '</fieldset>';
  }
  function badge(p) {
    if (p.type === 'bundle') return '<span class="badge">8 canettes · 4 goûts</span>';
    if (p.type === 'box') return '<span class="badge badge--new">-15\u00a0% en abo</span>';
    if (p.isNew) return '<span class="badge badge--new">Nouveau</span>';
    if (p.caffeine) return '<span class="badge badge--caf">Avec caféine</span>';
    return '';
  }
  /* carte produit (collection, cross-sell), un seul template, à la Liquid */
  function cardHTML(p, o) {
    o = o || {};
    var def = p.packs[1] ? p.packs[1] : p.packs[0];
    var url = 'produit.html?p=' + p.handle;
    var isBox = p.type === 'box';
    var media = isBox
      ? '<div class="card__box" aria-hidden="true">' + boxMiniSVG({ framboise: 3, yuzu: 3, concombre: 3, myrtille: 3 }) + '</div>'
      : picture(p.image, { sizes: o.sizes || '(min-width: 1024px) 30vw, 50vw', alt: p.name + ', canette ' + (p.type === 'bundle' ? 'et box en carton' : 'de 33 cl'), cls: 'card__img', style: 'object-position:' + (p.heroPos || '50% 50%') });
    return '<article class="card" data-card="' + p.handle + '" style="--c:' + p.color + ';--ca:' + p.accent + ';--pb:' + p.photoBg + '">' +
      '<a class="card__media" href="' + url + '" tabindex="-1" aria-hidden="true">' + media + badge(p) + '</a>' +
      '<div class="card__body">' +
      '<h3 class="card__title"><a href="' + url + '">' + esc(p.name) + '</a></h3>' +
      '<p class="card__notes">' + esc(p.notes.slice(0, 2).join(' · ')) + '</p>' +
      (isBox
        ? '<p class="card__price"><span class="muted">dès</span> ' + moneyFixed(2790) + '</p><a class="btn btn--sm btn--block" href="' + url + '">Composer</a>'
        : '<p class="card__price"><span data-card-price>' + moneyFixed(def.price) + '</span></p>' + packPicker(p) +
          '<button type="button" class="btn btn--sm btn--block card__add" data-add data-handle="' + p.handle + '" aria-label="Ajouter ' + esc(p.name) + ', ' + esc(def.label) + ', ' + moneyFixed(def.price) + '">' + icon('plus') + '<span>Ajouter</span></button>') +
      '</div></article>';
  }

  /* ---------- en-tête, menu, annonce ---------- */
  var header = $('.site-header');
  var onScroll = function () { if (header) header.classList.toggle('is-scrolled', window.scrollY > 24); };
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  var menu = $('#menu'), burger = $('[data-menu-open]');
  if (menu && burger) {
    burger.addEventListener('click', function () { burger.setAttribute('aria-expanded', 'true'); openLayer(menu, { returnTo: burger, onClose: function () { burger.setAttribute('aria-expanded', 'false'); } }); });
    menu.addEventListener('click', function (e) { if (e.target.closest('a')) closeLayer(menu); });
  }
  $$('[data-marquee-toggle]').forEach(function (b) {
    b.addEventListener('click', function () {
      var m = doc.getElementById(b.getAttribute('aria-controls'));
      var paused = m.classList.toggle('is-paused');
      b.setAttribute('aria-pressed', String(paused));
      b.setAttribute('aria-label', paused ? 'Relancer le défilement' : 'Mettre en pause le défilement');
      b.innerHTML = icon(paused ? 'play' : 'pause');
    });
  });

  /* ---------- accordéons ---------- */
  function initAccordions(scope) {
    $$('[data-acc]', scope).forEach(function (btn) {
      if (btn._acc) return; btn._acc = true;
      var panel = doc.getElementById(btn.getAttribute('aria-controls'));
      btn.addEventListener('click', function () { toggleAcc(btn, panel, btn.getAttribute('aria-expanded') !== 'true'); });
    });
  }
  function toggleAcc(btn, panel, open) {
    btn.setAttribute('aria-expanded', String(open));
    if (panel._anim) panel._anim.cancel();
    if (isReduced() || !panel.animate) { panel.hidden = !open; return; }
    if (open) {
      panel.hidden = false; var h = panel.scrollHeight;
      panel._anim = panel.animate([{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }], { duration: 340, easing: 'cubic-bezier(.34,1.3,.64,1)' });
    } else {
      var h2 = panel.scrollHeight;
      panel._anim = panel.animate([{ height: h2 + 'px', opacity: 1 }, { height: '0px', opacity: 0 }], { duration: 240, easing: 'cubic-bezier(.4,0,.2,1)' });
      panel._anim.onfinish = function () { panel.hidden = true; };
    }
  }

  /* ---------- révélations au scroll (robustes) ----------
     - sans JS : tout est visible (l'état masqué n'existe que sous html.js) ;
     - ce qui est déjà à l'écran est révélé tout de suite ;
     - IntersectionObserver threshold 0 + marge positive ;
     - filet de sécurité : tout est révélé après 1,5 s, et avant impression. */
  var io = 'IntersectionObserver' in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('is-in'); io.unobserve(en.target); } });
  }, { rootMargin: '0px 0px 20% 0px', threshold: 0 }) : null;
  function revealAll() { $$('[data-reveal]:not(.is-in)').forEach(function (el) { el.classList.add('is-in'); if (io) io.unobserve(el); }); }
  function reveal(scope) {
    var vh = window.innerHeight || 800;
    $$('[data-reveal]:not(.is-in)', scope).forEach(function (el) {
      if (!io || isReduced() || el.getBoundingClientRect().top < vh * 1.1) el.classList.add('is-in');
      else io.observe(el);
    });
    setTimeout(revealAll, 1500);
  }
  window.addEventListener('beforeprint', revealAll);

  /* ---------- formulaires newsletter (simulés) ---------- */
  var EMAIL = /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i;
  function initNewsletterForms(scope) {
    $$('[data-nl-form]', scope).forEach(function (f) {
      if (f._nl) return; f._nl = true;
      var input = $('input[type="email"]', f), err = $('.field__error', f);
      f.setAttribute('novalidate', '');
      input.addEventListener('input', function () { if (input.getAttribute('aria-invalid') === 'true' && EMAIL.test(input.value.trim())) { input.removeAttribute('aria-invalid'); err.textContent = ''; } });
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var v = input.value.trim();
        if (!v) { input.setAttribute('aria-invalid', 'true'); err.textContent = 'Il nous faut ton e-mail pour t’envoyer le code.'; input.focus(); typo(err); return; }
        if (!EMAIL.test(v)) { input.setAttribute('aria-invalid', 'true'); err.textContent = 'Hmm, cette adresse ne ressemble pas à un e-mail (ex.\u00a0: prenom@mail.fr).'; input.focus(); typo(err); return; }
        store.set('tetu:nl:gazouille', { at: Date.now(), done: true });
        var ok = f.parentNode.querySelector('[data-nl-success]');
        f.hidden = true; if (ok) { ok.hidden = false; ok.focus(); }
        var nlp = f.closest('.nl-pop'); if (nlp) nlp.classList.add('is-success');
      });
    });
  }

  /* ---------- pop-up newsletter ---------- */
  function initPopup() {
    var pop = $('#nl-pop'); if (!pop) return;
    var NLK = 'tetu:nl:gazouille', PVK = 'tetu:pv:gazouille';
    var pv = store.get(PVK, 0) + 1; store.set(PVK, pv);
    var force = /[?&]nl=1/.test(location.search);
    var seen = store.get(NLK, null);
    if (!force && seen && (seen.done || Date.now() - seen.at < 30 * 864e5)) return;
    var mobile = window.matchMedia('(max-width: 767px), (pointer: coarse)').matches;
    if (!force && mobile && pv <= 2) return;
    var shown = false, timeOk = false, scrollOk = false, started = Date.now();
    function show() {
      if (shown) return;
      if (layers.length) { setTimeout(show, 4000); return; }
      shown = true; store.set(NLK, { at: Date.now(), done: false });
      window.removeEventListener('scroll', onS); doc.removeEventListener('mouseout', onOut);
      openLayer(pop, { focus: 'input[type="email"]' });
    }
    function check() { if (timeOk && scrollOk) show(); }
    function onS() {
      var h = doc.documentElement.scrollHeight - window.innerHeight;
      if (h <= 0 || window.scrollY / h >= 0.3) { scrollOk = true; check(); }
    }
    function onOut(e) { if (!e.relatedTarget && e.clientY <= 0 && Date.now() - started > 4000) show(); }
    if (force) { setTimeout(show, 700); return; }
    setTimeout(function () { timeOk = true; check(); }, 25000);
    window.addEventListener('scroll', onS, { passive: true }); onS();
    if (!mobile) doc.addEventListener('mouseout', onOut);
  }

  /* ---------- pied de page : colonnes repliées sur téléphone (fermées par défaut) ----------
     Sans JS ou sur ordinateur, tout reste ouvert : les boutons n'existent que sur téléphone. */
  function initFold() {
    var cols = $$('[data-fold]'); if (!cols.length || !window.matchMedia) return;
    var mq = window.matchMedia('(max-width: 767px)');
    function build(col) {
      var h = $('h2', col), panel = h && h.nextElementSibling; if (!panel || col._fold) return;
      var btn = doc.createElement('button'); btn.type = 'button'; btn.className = 'fold__btn';
      btn.setAttribute('aria-expanded', 'false'); btn.setAttribute('aria-controls', panel.id);
      while (h.firstChild) btn.appendChild(h.firstChild);
      var ico = doc.createElement('span'); ico.className = 'acc__ico'; ico.setAttribute('aria-hidden', 'true'); btn.appendChild(ico);
      h.appendChild(btn); panel.hidden = true; col.classList.add('is-fold');
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') !== 'true';
        btn.setAttribute('aria-expanded', String(open)); panel.hidden = !open; col.classList.toggle('is-open', open);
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

  /* ---------- lettres qui rebondissent (footer) ---------- */
  function splitBounce() {
    $$('[data-bounce]').forEach(function (el) {
      var txt = el.textContent; el.setAttribute('aria-label', txt); el.textContent = '';
      txt.split('').forEach(function (ch, i) { var s = doc.createElement('span'); s.textContent = ch; s.setAttribute('aria-hidden', 'true'); s.style.setProperty('--i', i); el.appendChild(s); });
    });
  }

  /* ---------- démarrage ---------- */
  function initDemoForms() {
    $$('form[data-demo-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = $('.form-msg', f) || $('.field__error', f);
        if (msg) msg.textContent = f.dataset.msg || 'C' + AP + 'est noté\u202f!';
        f.reset();
      });
    });
  }

  function boot() {
    renderCart(); bumpCount();
    initAccordions(doc); reveal(doc); initNewsletterForms(doc); splitBounce(); initDemoForms(); initFold();
    $$('[data-delivery]').forEach(function (el) { el.innerHTML = deliveryHTML(); });
    typo(doc.body);
    initPopup();
    // préchargement discret : une fois la page chargée, les images lazy partent en tâche de fond
    var warm = function () { $$('img[loading="lazy"]').forEach(function (img) { img.loading = 'eager'; }); };
    var idle = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 300); })(warm); };
    if (doc.readyState === 'complete') idle(); else window.addEventListener('load', idle);
    window.addEventListener('storage', function (e) { if (e.key === KEY) { cart = store.get(KEY, cart); renderCart(); bumpCount(); } });
  }

  window.GZapp = {
    $: $, $$: $$, esc: esc, money: money, moneyFixed: moneyFixed, typo: typo, picture: picture, icon: icon, canSVG: canSVG,
    unitPrice: unitPrice, perCanLabel: perCanLabel, delivery: delivery, deliveryHTML: deliveryHTML, frDate: frDate,
    addToCart: addToCart, openCart: openCart, cardHTML: cardHTML, packPicker: packPicker, badge: badge, boxMiniSVG: boxMiniSVG,
    initAccordions: initAccordions, reveal: reveal, revealAll: revealAll, isReduced: isReduced, store: store, openLayer: openLayer, closeLayer: closeLayer,
    initNewsletterForms: initNewsletterForms
  };
  /* les scripts de page (defer) rendent leur contenu avant DOMContentLoaded */
  if (doc.readyState === 'complete') boot(); else doc.addEventListener('DOMContentLoaded', boot);
})();
