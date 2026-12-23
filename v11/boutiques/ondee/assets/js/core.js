/* Ondée, socle JS : formatage, panier, tiroir, modales, toasts, newsletter, menu, révélations.
   Vanilla, sans dépendance. Fonctionne en file:// comme en http. */
(function () {
  'use strict';

  var SLUG = 'ondee';
  var KEY_CART = 'tetu:cart:' + SLUG;
  var KEY_SAMPLE = 'tetu:sample:' + SLUG;
  var KEY_NL = 'tetu:nl:' + SLUG;
  var KEY_VIEWS = 'tetu:views:' + SLUG;
  var FREE_SHIP = 6000;
  var GIFT_TIER = 9000;
  var SHIPPING = 490;

  var PRODUCTS = window.ONDEE_PRODUCTS || [];
  var RITUALS = window.ONDEE_RITUALS || {};
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Utilitaires ---------- */
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  var NNBSP = ' ';

  var euroInt = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', maximumFractionDigits: 0, minimumFractionDigits: 0 });
  var euroDec = new Intl.NumberFormat('fr-FR', { style: 'currency', currency: 'EUR', minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function money(cents) {
    return (cents % 100 === 0 ? euroInt : euroDec).format(cents / 100);
  }
  function perLitre(cents, ml) {
    if (!ml) return '';
    return euroInt.format(Math.round((cents / 100) / ml * 1000)) + '/L';
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }
  function store(key, val) {
    try {
      if (val === undefined) { var v = localStorage.getItem(key); return v ? JSON.parse(v) : null; }
      localStorage.setItem(key, JSON.stringify(val));
    } catch (e) { return null; }
  }
  function byHandle(h) { for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].handle === h) return PRODUCTS[i]; return null; }
  function variantOf(p, id) { for (var i = 0; i < p.variants.length; i++) if (p.variants[i].id === id) return p.variants[i]; return p.variants[0]; }

  /* ---------- Images ---------- */
  var IMG = {
    hero: { w: 1280, h: 720, sizes: [480, 800, 1280] },
    ingredients: { w: 1024, h: 1024, sizes: [480, 800, 1024] },
    rituel: { w: 1152, h: 864, sizes: [480, 800, 1152] },
    'p-baume': { w: 864, h: 1152, sizes: [480, 800, 864] },
    'p-brume': { w: 864, h: 1152, sizes: [480, 800, 864] },
    'p-huile': { w: 864, h: 1152, sizes: [480, 800, 864] },
    'p-serum': { w: 864, h: 1152, sizes: [480, 800, 864] }
  };
  function img(name, o) {
    o = o || {};
    var m = IMG[name];
    if (!m) return '';
    var srcset = m.sizes.map(function (s) { return 'assets/img/' + name + '-' + s + '.webp ' + s + 'w'; }).join(', ');
    return '<img src="assets/img/' + name + '-800.webp" srcset="' + srcset + '" sizes="' + (o.sizes || '(min-width: 900px) 33vw, 50vw') + '"' +
      ' width="' + m.w + '" height="' + m.h + '" alt="' + esc(o.alt || '') + '"' +
      (o.eager ? ' fetchpriority="high"' : ' loading="lazy"') + ' decoding="async"' +
      (o.cls ? ' class="' + o.cls + '"' : '') + (o.pos ? ' style="object-position:' + o.pos + '"' : '') + '>';
  }

  /* ---------- Icônes (SVG maison, trait arrondi 1,5) ---------- */
  function ico(paths, extra) {
    return '<svg class="ico" viewBox="0 0 24 24" aria-hidden="true" focusable="false"' + (extra || '') + '>' + paths + '</svg>';
  }
  var I = {
    bag: ico('<path d="M5.5 8.5h13l-1 11a1.5 1.5 0 0 1-1.5 1.4H8a1.5 1.5 0 0 1-1.5-1.4z"/><path d="M9 10V7a3 3 0 0 1 6 0v3"/>'),
    close: ico('<path d="M6 6l12 12M18 6L6 18"/>'),
    plus: ico('<path d="M12 5v14M5 12h14"/>'),
    minus: ico('<path d="M5 12h14"/>'),
    arrow: ico('<path d="M4 12h15M13 6l6 6-6 6"/>'),
    check: ico('<path d="M5 12.5l4.5 4.5L19 7.5"/>'),
    truck: ico('<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7"/><circle cx="7" cy="17.5" r="1.8"/><circle cx="17.5" cy="17.5" r="1.8"/>'),
    gift: ico('<path d="M4 10h16v10H4zM3 7h18v3H3zM12 7v13"/><path d="M12 7c-1.5-3-5-3.5-5-1.2C7 7 9.5 7 12 7zM12 7c1.5-3 5-3.5 5-1.2C17 7 14.5 7 12 7z"/>'),
    drop: ico('<path d="M12 3.5c3 4 6 7.2 6 10.5a6 6 0 0 1-12 0c0-3.3 3-6.5 6-10.5z"/>'),
    leaf: ico('<path d="M5 19c0-8 5-13 14-14-1 9-6 14-14 14z"/><path d="M5 19l7-7"/>'),
    trash: ico('<path d="M5 7h14M10 7V5h4v2M7 7l1 12.5h8L17 7"/>')
  };
  var LEAF = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2.5 13.5C2.5 7 6.5 3 13.5 2.5 13 9.5 9 13.5 2.5 13.5z"/></svg>';
  function leaves(n) {
    var s = '<span class="leaves" role="img" aria-label="Note\u00a0: ' + n + ' sur 5">';
    for (var i = 1; i <= 5; i++) s += '<span class="' + (i <= n ? 'on' : '') + '">' + LEAF + '</span>';
    return s + '</span>';
  }

  /* ---------- Carte cadeau en CSS ---------- */
  function giftcard(amount, big) {
    return '<div class="giftcard' + (big ? ' giftcard--big' : '') + '" role="img" aria-label="Carte rituel Ondée' + (amount ? ' de ' + amount : '') + '">' +
      '<svg class="giftcard__wave" viewBox="0 0 400 120" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 C 50 20, 100 20, 150 60 S 250 100, 300 60 S 380 20, 400 40"/><path d="M0 84 C 50 44, 100 44, 150 84 S 250 124, 300 84 S 380 44, 400 64"/></svg>' +
      '<span class="giftcard__logo">ondée</span><span class="giftcard__label">Carte rituel</span>' +
      (amount ? '<span class="giftcard__amount">' + amount + '</span>' : '') + '</div>';
  }

  /* ---------- Prix ---------- */
  function linePrice(item) {
    var p = byHandle(item.handle); if (!p) return 0;
    var v = variantOf(p, item.variant);
    return (item.sub || item.bundle) ? Math.round(v.price * 0.9) : v.price;
  }

  /* ---------- Panier ---------- */
  var Cart = {
    items: [],
    load: function () {
      var raw = store(KEY_CART);
      this.items = Array.isArray(raw) ? raw.filter(function (i) { return byHandle(i.handle); }) : [];
    },
    save: function () { store(KEY_CART, this.items); renderCart(); updateCount(true); },
    key: function (h, v, sub, bundle) { return [h, v, sub ? 'sub' : 'one', bundle || ''].join('|'); },
    add: function (h, v, qty, opts) {
      opts = opts || {};
      var k = this.key(h, v, opts.sub, opts.bundle);
      var found = this.items.filter(function (i) { return i.key === k; })[0];
      if (found) found.qty = Math.min(found.qty + (qty || 1), 20);
      else this.items.push({ key: k, handle: h, variant: v, qty: qty || 1, sub: !!opts.sub, bundle: opts.bundle || null });
      this.save();
    },
    setQty: function (k, q) {
      this.items = this.items.map(function (i) { if (i.key === k) i.qty = Math.max(0, Math.min(20, q)); return i; }).filter(function (i) { return i.qty > 0; });
      this.save();
    },
    remove: function (k) { this.items = this.items.filter(function (i) { return i.key !== k; }); this.save(); },
    count: function () { return this.items.reduce(function (a, i) { return a + i.qty; }, 0); },
    subtotal: function () { return this.items.reduce(function (a, i) { return a + linePrice(i) * i.qty; }, 0); },
    has: function (h) { return this.items.some(function (i) { return i.handle === h; }); }
  };

  function addRitual(id) {
    var r = RITUALS[id]; if (!r) return;
    r.steps.forEach(function (s) { Cart.add(s.handle, s.variant, 1, { bundle: id }); });
    Drawer.open();
  }

  /* ---------- Compteur ---------- */
  function updateCount(animate) {
    var n = Cart.count();
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = n;
      el.classList.toggle('is-empty', n === 0);
      if (animate && !reduceMotion.matches) {
        el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump');
      }
    });
    $$('[data-cart-label]').forEach(function (el) { el.setAttribute('aria-label', 'Panier, ' + n + ' article' + (n > 1 ? 's' : '')); });
  }

  /* ---------- Overlays (tiroirs, modales) : focus piégé, Échap, scrim ---------- */
  var stack = [];
  var FOCUSABLE = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select, textarea, [tabindex]:not([tabindex="-1"])';
  function lockScroll(on) {
    var de = document.documentElement;
    if (on) {
      var sw = window.innerWidth - de.clientWidth;
      de.style.setProperty('--sbw', sw + 'px');
      de.classList.add('is-locked');
    } else {
      de.classList.remove('is-locked');
      de.style.removeProperty('--sbw');
    }
  }
  var Overlay = {
    open: function (el, opts) {
      opts = opts || {};
      if (stack.some(function (s) { return s.el === el; })) return;
      var entry = { el: el, ret: opts.returnFocus || document.activeElement, onClose: opts.onClose };
      stack.push(entry);
      el.hidden = false;
      var scrim = el.previousElementSibling && el.previousElementSibling.classList.contains('scrim') ? el.previousElementSibling : null;
      if (scrim) scrim.hidden = false;
      lockScroll(true);
      requestAnimationFrame(function () { requestAnimationFrame(function () {
        el.classList.add('is-open'); if (scrim) scrim.classList.add('is-open');
      }); });
      var target = $(opts.focus || '[data-autofocus]', el) || $(FOCUSABLE, el) || el;
      setTimeout(function () { target.focus({ preventScroll: true }); }, 60);
    },
    close: function (el) {
      var idx = -1;
      stack.forEach(function (s, i) { if (s.el === el) idx = i; });
      if (idx < 0) return;
      var entry = stack.splice(idx, 1)[0];
      el.classList.remove('is-open');
      var scrim = el.previousElementSibling && el.previousElementSibling.classList.contains('scrim') ? el.previousElementSibling : null;
      if (scrim) scrim.classList.remove('is-open');
      var done = function () { if (!el.classList.contains('is-open')) { el.hidden = true; if (scrim) scrim.hidden = true; } };
      setTimeout(done, reduceMotion.matches ? 0 : 700);
      if (!stack.length) lockScroll(false);
      if (entry.onClose) entry.onClose();
      if (entry.ret && entry.ret.focus && document.contains(entry.ret)) entry.ret.focus({ preventScroll: true });
    },
    top: function () { return stack.length ? stack[stack.length - 1].el : null; }
  };
  document.addEventListener('keydown', function (e) {
    var top = Overlay.top();
    if (!top) return;
    if (e.key === 'Escape') { e.preventDefault(); Overlay.close(top); return; }
    if (e.key === 'Tab') {
      var f = $$(FOCUSABLE, top).filter(function (n) { return n.offsetParent !== null || n === document.activeElement; });
      if (!f.length) { e.preventDefault(); return; }
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === top)) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  document.addEventListener('click', function (e) {
    var scrim = e.target.closest('.scrim');
    if (scrim && scrim.nextElementSibling) { Overlay.close(scrim.nextElementSibling); return; }
    var closer = e.target.closest('[data-close]');
    if (closer) { var host = closer.closest('[data-overlay]'); if (host) Overlay.close(host); }
  });

  /* ---------- Toasts ---------- */
  var toastRegion;
  function toast(html, opts) {
    opts = opts || {};
    if (!toastRegion) return;
    var t = document.createElement('div');
    t.className = 'toast';
    t.innerHTML = '<span class="toast__ico">' + (opts.icon || I.check) + '</span><p>' + html + '</p>' +
      (opts.action ? '<button type="button" class="toast__action">' + opts.action + '</button>' : '');
    toastRegion.appendChild(t);
    requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('is-in'); }); });
    if (opts.onAction) $('.toast__action', t).addEventListener('click', function () { opts.onAction(); kill(); });
    var timer = setTimeout(kill, 4200);
    function kill() { clearTimeout(timer); t.classList.remove('is-in'); setTimeout(function () { t.remove(); }, 600); }
  }

  /* ---------- Tiroir panier ---------- */
  var drawerEl;
  var Drawer = {
    open: function (ret) { if (toastRegion) toastRegion.innerHTML = ''; renderCart(); Overlay.open(drawerEl, { returnFocus: ret, focus: '.drawer__close' }); },
    close: function () { Overlay.close(drawerEl); }
  };

  function buildShell() {
    var html =
      '<div class="scrim" hidden></div>' +
      '<aside class="drawer" id="cart-drawer" data-overlay role="dialog" aria-modal="true" aria-labelledby="cart-title" tabindex="-1" hidden>' +
        '<header class="drawer__head"><h2 id="cart-title" class="drawer__title">Votre panier <span class="drawer__n" data-cart-count>0</span></h2>' +
        '<button type="button" class="icon-btn drawer__close" data-close aria-label="Fermer le panier">' + I.close + '</button></header>' +
        '<div class="drawer__body" data-cart-body></div>' +
        '<footer class="drawer__foot" data-cart-foot></footer>' +
      '</aside>' +
      '<div class="scrim scrim--modal" hidden></div>' +
      '<div class="modal modal--demo" id="demo-modal" data-overlay role="dialog" aria-modal="true" aria-labelledby="demo-title" aria-describedby="demo-desc" tabindex="-1" hidden>' +
        '<button type="button" class="icon-btn modal__close" data-close aria-label="Fermer">' + I.close + '</button>' +
        '<div class="modal__drop" aria-hidden="true">' + I.drop + '</div>' +
        '<h2 id="demo-title" class="modal__title">Le paiement s’ouvre ici</h2>' +
        '<p id="demo-desc">Sur la vraie boutique, cette fenêtre laisse place au paiement sécurisé\u202f: carte bancaire ou paiement mobile. Rien n’est débité depuis cette page, et votre panier reste intact.</p>' +
        '<p class="modal__small">Site réalisé par TETU Industries.</p>' +
        '<button type="button" class="btn btn--primary" data-close data-autofocus>Continuer la visite</button>' +
      '</div>' +
      '<div class="toasts" aria-live="polite" aria-atomic="false"></div>';
    var wrap = document.createElement('div');
    wrap.className = 'overlays';
    wrap.innerHTML = html;
    document.body.appendChild(wrap);
    drawerEl = $('#cart-drawer');
    toastRegion = $('.toasts');
  }

  var SAMPLES = [
    { id: 'serum', label: 'Sérum Rosée', color: '#EBC3BA' },
    { id: 'baume', label: 'Baume Nuit', color: '#EFE2CC' },
    { id: 'huile', label: 'Huile Lactée', color: '#E7CF9C' }
  ];

  function gauge(sub) {
    var pct = Math.min(100, sub / GIFT_TIER * 100);
    var msg;
    if (sub >= GIFT_TIER) msg = '<strong>Tout est offert</strong>\u00a0: la livraison et une Brume Ondée format voyage (30 ml).';
    else if (sub >= FREE_SHIP) msg = '<strong>Livraison offerte.</strong> Plus que ' + money(GIFT_TIER - sub) + ' pour une brume format voyage.';
    else msg = 'Livraison offerte dès 60' + NNBSP + '€ · plus que <strong>' + money(FREE_SHIP - sub) + '</strong>.';
    return '<div class="gauge" data-reached="' + (sub >= FREE_SHIP ? (sub >= GIFT_TIER ? 2 : 1) : 0) + '">' +
      '<p class="gauge__msg" aria-live="polite">' + msg + '</p>' +
      '<div class="gauge__track" role="progressbar" aria-label="Progression vers la livraison offerte" aria-valuemin="0" aria-valuemax="90" aria-valuenow="' + Math.round(Math.min(sub, GIFT_TIER) / 100) + '" aria-valuetext="' + money(Math.min(sub, GIFT_TIER)) + ' sur 90'+NNBSP+'€">' +
        '<div class="gauge__fill" style="width:' + pct + '%">' +
          '<svg class="gauge__wave" viewBox="0 0 120 12" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6 Q 7.5 0 15 6 T 30 6 T 45 6 T 60 6 T 75 6 T 90 6 T 105 6 T 120 6 V12 H0z"/></svg>' +
        '</div>' +
        '<span class="gauge__mark' + (sub >= FREE_SHIP ? ' is-on' : '') + '" style="left:66.66%" aria-hidden="true">' + I.truck + '</span>' +
        '<span class="gauge__mark gauge__mark--end' + (sub >= GIFT_TIER ? ' is-on' : '') + '" aria-hidden="true">' + I.gift + '</span>' +
      '</div>' +
      '<div class="gauge__legend" aria-hidden="true"><span>' + I.truck + '60' + NNBSP + '€ livraison offerte</span><span>' + I.gift + '90' + NNBSP + '€ format voyage</span></div>' +
    '</div>';
  }

  function thumb(p, size) {
    if (!p.image) return '<span class="thumb thumb--gift">' + giftcard('', false) + '</span>';
    return '<span class="thumb">' + img(p.image, { sizes: size || '96px', pos: p.imagePos }) + '</span>';
  }

  function renderCart() {
    if (!drawerEl) return;
    var body = $('[data-cart-body]', drawerEl), foot = $('[data-cart-foot]', drawerEl);
    var sub = Cart.subtotal();
    foot.hidden = false;
    if (!Cart.items.length) {
      var picks = ['serum-rosee', 'coffret-matin'].map(byHandle);
      body.innerHTML =
        '<div class="cart-empty">' +
          '<div class="cart-empty__art" aria-hidden="true"><svg viewBox="0 0 200 160"><path class="blob-a" d="M42 92c-8-34 22-64 58-66s70 18 66 54-36 58-70 56-46-10-54-44z"/><path class="drop-a" d="M100 40c12 16 24 29 24 42a24 24 0 0 1-48 0c0-13 12-26 24-42z"/><path class="ripple" d="M60 132c16-6 64-6 80 0"/><path class="ripple" d="M78 144c10-3 34-3 44 0"/></svg></div>' +
          '<h3 class="cart-empty__title">Votre panier est léger<br><em>comme une brume.</em></h3>' +
          '<p>Commencez par un geste\u202f: le diagnostic vous oriente en trois questions.</p>' +
          '<div class="cart-empty__ctas"><a class="btn btn--primary" href="index.html#diagnostic">Trouver mon rituel</a><a class="link-wave" href="collection.html">Voir tous les soins' + waveSvg() + '</a></div>' +
          '<p class="cart-empty__eyebrow">On les aime en ce moment</p>' +
          '<ul class="mini-list">' + picks.map(function (p) {
            var v = p.variants[0];
            return '<li class="mini">' + thumb(p) + '<div class="mini__txt"><a href="produit.html?p=' + p.handle + '">' + esc(p.name) + '</a><span>' + money(v.price) + (v.ml ? ' · ' + v.label : '') + '</span></div>' +
              '<button type="button" class="icon-btn icon-btn--soft" data-add="' + p.handle + '" data-variant="' + v.id + '" aria-label="Ajouter ' + esc(p.name) + ' au panier">' + I.plus + '</button></li>';
          }).join('') + '</ul>' +
        '</div>';
      foot.innerHTML = ''; foot.hidden = true;
      return;
    }
    var lines = Cart.items.map(function (i) {
      var p = byHandle(i.handle), v = variantOf(p, i.variant), unit = linePrice(i);
      var tag = i.bundle ? '<span class="tag">Rituel ' + esc((RITUALS[i.bundle] || {}).of || '') + ' · −10' + NNBSP + '%</span>' : (i.sub ? '<span class="tag">Tous les 2 mois · −10' + NNBSP + '%</span>' : '');
      return '<li class="line">' +
        '<a class="line__img" href="produit.html?p=' + p.handle + '" tabindex="-1" aria-hidden="true">' + thumb(p) + '</a>' +
        '<div class="line__main">' +
          '<div class="line__top"><a class="line__name" href="produit.html?p=' + p.handle + '">' + esc(p.name) + '</a><span class="line__total">' + money(unit * i.qty) + '</span></div>' +
          '<p class="line__meta">' + esc(v.label) + (v.ml ? ' · ' + perLitre(unit, v.ml) : '') + '</p>' + tag +
          '<div class="line__ctrl">' +
            '<div class="qty qty--sm" role="group" aria-label="Quantité de ' + esc(p.name) + '">' +
              '<button type="button" data-qty="-1" data-key="' + esc(i.key) + '" aria-label="Retirer un">' + I.minus + '</button>' +
              '<output aria-live="polite">' + i.qty + '</output>' +
              '<button type="button" data-qty="1" data-key="' + esc(i.key) + '" aria-label="Ajouter un">' + I.plus + '</button>' +
            '</div>' +
            '<button type="button" class="line__remove" data-remove="' + esc(i.key) + '">Retirer<span class="sr-only"> ' + esc(p.name) + '</span></button>' +
          '</div>' +
        '</div></li>';
    }).join('');

    var sample = store(KEY_SAMPLE) || 'serum';
    var samples = '<fieldset class="samples"><legend>Votre échantillon offert</legend><div class="samples__row">' +
      SAMPLES.map(function (s) {
        return '<label class="sample"><input type="radio" name="sample" value="' + s.id + '"' + (s.id === sample ? ' checked' : '') + '><span class="sample__dot" style="--c:' + s.color + '"></span><span>' + s.label + '</span></label>';
      }).join('') + '</div></fieldset>';

    var upHandle = ['brume-ondee', 'baume-nuit', 'serum-rosee', 'huile-lactee'].filter(function (h) { return !Cart.has(h); })[0];
    var up = '';
    if (upHandle) {
      var up_p = byHandle(upHandle), uv = up_p.variants[0];
      up = '<div class="upsell"><p class="upsell__eyebrow">Pour prolonger le geste</p><div class="mini">' + thumb(up_p) +
        '<div class="mini__txt"><a href="produit.html?p=' + up_p.handle + '">' + esc(up_p.name) + '</a><span>' + esc(up_p.tagline) + '</span><span class="mini__price">' + money(uv.price) + ' · ' + uv.label + '</span></div>' +
        '<button type="button" class="btn btn--sm btn--ghost" data-add="' + up_p.handle + '" data-variant="' + uv.id + '">Ajouter<span class="sr-only"> ' + esc(up_p.name) + '</span></button></div></div>';
    }

    var dl = delivery();
    var quand = '<p class="cart-when">' + I.truck + '<span>' + (dl.before ? 'Commandé avant 14' + NNBSP + 'h, livré ' : 'Expédié ' + frDate(dl.ship).split(' ')[0] + ', livré ') + '<strong>' + frDate(dl.deliver) + '</strong>.</span></p>';
    body.innerHTML = gauge(sub) + '<ul class="lines">' + lines + '</ul>' + quand + samples + up;
    foot.innerHTML =
      '<div class="foot__row"><span>Sous-total</span><strong>' + money(sub) + '</strong></div>' +
      '<div class="foot__row foot__row--muted"><span>Livraison</span><span>' + (sub >= FREE_SHIP ? 'Offerte' : money(SHIPPING) + ' · offerte dès 60' + NNBSP + '€') + '</span></div>' +
      '<button type="button" class="btn btn--primary btn--block" data-checkout>Commander · ' + money(sub + (sub >= FREE_SHIP ? 0 : SHIPPING)) + '</button>';
  }

  function waveSvg() {
    return '<svg class="wave-u" viewBox="0 0 100 8" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 4 Q 6.25 0 12.5 4 T 25 4 T 37.5 4 T 50 4 T 62.5 4 T 75 4 T 87.5 4 T 100 4"/></svg>';
  }

  /* délégation : ajouts, quantités, retrait, checkout */
  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-add]'))) {
      var h = t.getAttribute('data-add'), v = t.getAttribute('data-variant'), p = byHandle(h);
      if (!p) return;
      var vv = variantOf(p, v);
      Cart.add(h, vv.id, 1);
      if (drawerEl.classList.contains('is-open')) return;
      toast('<strong>' + esc(p.name) + '</strong> ' + esc(vv.label) + ' a rejoint votre panier.', { action: 'Voir le panier', onAction: function () { Drawer.open(); } });
      return;
    }
    if ((t = e.target.closest('[data-qty]'))) {
      var key = t.getAttribute('data-key'), item = Cart.items.filter(function (i) { return i.key === key; })[0];
      if (item) {
        var nq = item.qty + parseInt(t.getAttribute('data-qty'), 10);
        var focusSel = '[data-qty="' + t.getAttribute('data-qty') + '"][data-key="' + key + '"]';
        Cart.setQty(key, nq);
        var again = drawerEl.querySelector(focusSel);
        (again || drawerEl.querySelector('.drawer__close')).focus();
      }
      return;
    }
    if ((t = e.target.closest('[data-remove]'))) {
      Cart.remove(t.getAttribute('data-remove'));
      var next = drawerEl.querySelector('.line__remove') || drawerEl.querySelector('.drawer__close');
      next.focus();
      return;
    }
    if ((t = e.target.closest('[data-checkout]'))) { Overlay.open($('#demo-modal'), { returnFocus: t }); return; }
    if ((t = e.target.closest('[data-open-cart]'))) { e.preventDefault(); Drawer.open(t); return; }
    if ((t = e.target.closest('[data-add-ritual]'))) { addRitual(t.getAttribute('data-add-ritual')); }
  });
  document.addEventListener('change', function (e) {
    if (e.target.name === 'sample' && e.target.closest('.drawer')) store(KEY_SAMPLE, e.target.value);
  });
  window.addEventListener('storage', function (e) { if (e.key === KEY_CART) { Cart.load(); renderCart(); updateCount(false); } });

  /* ---------- Header : panneau Rituels, menu mobile, état au scroll ---------- */
  function initHeader() {
    var header = $('.site-header');
    if (header) {
      var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
      window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    }
    var trigger = $('[data-mega-trigger]'), panel = $('#mega-rituels');
    if (trigger && panel) {
      var hideT;
      var setOpen = function (on) {
        trigger.setAttribute('aria-expanded', on ? 'true' : 'false');
        panel.classList.toggle('is-open', on);
        if (on) panel.hidden = false; else setTimeout(function () { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 500);
      };
      trigger.addEventListener('click', function () { setOpen(trigger.getAttribute('aria-expanded') !== 'true'); });
      var hoverable = window.matchMedia('(hover: hover)');
      [trigger.parentNode, panel].forEach(function (el) {
        el.addEventListener('mouseenter', function () { if (hoverable.matches) { clearTimeout(hideT); setOpen(true); } });
        el.addEventListener('mouseleave', function () { if (hoverable.matches) hideT = setTimeout(function () { setOpen(false); }, 220); });
      });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && trigger.getAttribute('aria-expanded') === 'true') { setOpen(false); trigger.focus(); } });
      document.addEventListener('click', function (e) { if (!e.target.closest('#mega-rituels') && !e.target.closest('[data-mega-trigger]')) { if (trigger.getAttribute('aria-expanded') === 'true') setOpen(false); } });
      panel.addEventListener('focusout', function (e) { if (!panel.contains(e.relatedTarget) && e.relatedTarget !== trigger) setOpen(false); });
    }
    var burger = $('[data-menu-open]'), menu = $('#mobile-menu');
    if (burger && menu) {
      burger.addEventListener('click', function () {
        burger.setAttribute('aria-expanded', 'true');
        Overlay.open(menu, { returnFocus: burger, onClose: function () { burger.setAttribute('aria-expanded', 'false'); } });
      });
      $$('a', menu).forEach(function (a) { a.addEventListener('click', function () { Overlay.close(menu); }); });
    }
  }

  /* ---------- Révélations au scroll (robustes) ----------
     - sans JS : tout est visible (l'état initial n'existe que sous html.js) ;
     - IntersectionObserver threshold 0 + rootMargin positif (on révèle un peu avant l'entrée) ;
     - les blocs ne se cachent que sous html.io, posée quand l'observateur tourne ;
     - filet de sécurité : tout est révélé avant impression. */
  var revealIO = null;
  function revealAll() {
    $$('[data-reveal]:not(.is-in)').forEach(function (el) { el.classList.add('is-in'); });
    document.documentElement.classList.add('reveal-done');
  }
  function initReveal() {
    var els = $$('[data-reveal]:not(.is-in)');
    if (reduceMotion.matches || !('IntersectionObserver' in window) || document.documentElement.classList.contains('reveal-done')) { els.forEach(function (el) { el.classList.add('is-in'); }); return; }
    if (!revealIO) {
      revealIO = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          if (!en.isIntersecting) return;
          en.target.classList.add('is-in'); revealIO.unobserve(en.target);
          /* rangée qui défile à l'horizontale (cartes sur téléphone) : les voisines hors champ apparaissent avec elle */
          var rang = en.target.parentElement;
          if (rang && rang.scrollWidth > rang.clientWidth + 4) Array.prototype.forEach.call(rang.children, function (v) { if (v.hasAttribute('data-reveal') && !v.classList.contains('is-in')) { v.classList.add('is-in'); revealIO.unobserve(v); } });
        });
      }, { rootMargin: '0px 0px 20% 0px', threshold: 0 });
      /* les blocs ne sont cachés qu'une fois l'observateur en marche : si le script échoue, tout reste visible */
      document.documentElement.classList.add('io');
    }
    els.forEach(function (el) { revealIO.observe(el); });
  }
  window.addEventListener('beforeprint', revealAll);

  /* défilement doux pour les ancres internes uniquement (pas de scroll-behavior global) */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href*="#"]');
    if (!a || a.target || e.defaultPrevented) return;
    var url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || !url.hash || url.hash.length < 2) return;
    var t = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!t) return;
    e.preventDefault();
    t.scrollIntoView({ behavior: reduceMotion.matches ? 'auto' : 'smooth', block: 'start' });
    history.replaceState(null, '', url.hash);
  });

  /* ---------- Livraison estimée (jours ouvrés, heure limite 14 h) ---------- */
  var HOLIDAYS = ['2026-12-25', '2027-01-01', '2027-03-29', '2027-05-01', '2027-05-06', '2027-05-08', '2027-05-17', '2027-07-14', '2027-08-15', '2027-11-01', '2027-11-11', '2027-12-25'];
  function ymd(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function isBusiness(d) { var w = d.getDay(); return w !== 0 && w !== 6 && HOLIDAYS.indexOf(ymd(d)) < 0; }
  function addBusiness(d, n) { var x = new Date(d); while (n > 0) { x.setDate(x.getDate() + 1); if (isBusiness(x)) n--; } return x; }
  var dayFmt = new Intl.DateTimeFormat('fr-FR', { weekday: 'long' });
  var monthFmt = new Intl.DateTimeFormat('fr-FR', { month: 'long' });
  function frDate(d) { var n = d.getDate(); return dayFmt.format(d) + ' ' + (n === 1 ? '1er' : n) + ' ' + monthFmt.format(d); }
  function delivery(now) {
    now = now || new Date();
    var cutoff = new Date(now); cutoff.setHours(14, 0, 0, 0);
    var ship = new Date(now), before = isBusiness(now) && now < cutoff;
    if (!before) { ship = addBusiness(now, 1); cutoff = new Date(ship); cutoff.setHours(14, 0, 0, 0); }
    var deliver = addBusiness(ship, 2);
    var mins = Math.max(0, Math.round((cutoff - now) / 60000));
    return { before: before, ship: ship, deliver: deliver, deliverMax: addBusiness(deliver, 1), minutes: mins, cutoff: cutoff };
  }

  /* ---------- Ajout : la photo file vers le panier (rien ne bouge en mouvement réduit) ---------- */
  function envol(source, fin) {
    var cible = $$('[data-open-cart]').filter(function (b) { return b.offsetParent !== null; })[0];
    if (reduceMotion.matches || !source || !cible || !source.animate) { fin(); return; }
    var a = source.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) { fin(); return; }
    var v = source.cloneNode(true);
    v.removeAttribute('loading'); v.setAttribute('alt', ''); v.setAttribute('aria-hidden', 'true'); v.className = 'envol';
    v.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    document.body.appendChild(v);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(.3, 56 / a.width) + ')', opacity: .4 }],
      { duration: 460, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () { document.body.removeChild(v); fin(); };
  }

  /* ---------- Pop-up newsletter ---------- */
  var nlEl;
  function buildNewsletter() {
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="scrim scrim--modal" hidden></div>' +
      '<div class="modal modal--nl" id="nl-modal" data-overlay role="dialog" aria-modal="true" aria-labelledby="nl-title" aria-describedby="nl-desc" tabindex="-1" hidden>' +
        '<button type="button" class="icon-btn modal__close" data-close aria-label="Fermer la fenêtre">' + I.close + '</button>' +
        '<div class="nl__art" aria-hidden="true"><svg viewBox="0 0 560 170" preserveAspectRatio="xMidYMid slice"><path class="nl__blob" d="M150 110c-10-60 50-100 130-100s150 30 150 90-70 90-150 90-120-20-130-80z"/><path class="nl__drop" d="M280 26c18 24 36 42 36 62a36 36 0 0 1-72 0c0-20 18-38 36-62z"/><path class="nl__ring" d="M224 150c36-9 76-9 112 0"/></svg>' +
        '<span class="nl__badge">−10' + NNBSP + '%</span></div>' +
        '<div class="nl__body" data-nl-body>' +
          '<p class="eyebrow"><span class="eyebrow__dot"></span>Guide de saison</p>' +
          '<h2 id="nl-title" class="modal__title">Les rituels <em>de l’hiver</em>, dans votre boîte</h2>' +
          '<p id="nl-desc">Recevez notre guide des rituels de saison et −10' + NNBSP + '% sur une première commande. Une lettre par saison, pas plus.</p>' +
          '<form class="nl-form" novalidate data-nl-form>' +
            '<label class="sr-only" for="nl-email">Adresse e-mail</label>' +
            '<div class="field"><input id="nl-email" name="email" type="email" inputmode="email" autocomplete="email" placeholder="votre@email.fr" required aria-describedby="nl-hint nl-err" data-autofocus>' +
            '<button type="submit" class="btn btn--primary">Recevoir le guide</button></div>' +
            '<p class="field__err" id="nl-err" role="alert"></p>' +
            '<p class="modal__small" id="nl-hint"></p>' +
          '</form>' +
        '</div>' +
      '</div>';
    while (wrap.firstChild) $('.overlays').appendChild(wrap.firstChild);
    nlEl = $('#nl-modal');
  }

  var EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  function bindNewsletterForms() {
    document.addEventListener('submit', function (e) {
      var form = e.target.closest('[data-nl-form]');
      if (!form) return;
      e.preventDefault();
      var input = $('input[type="email"]', form), err = $('.field__err', form), val = input.value.trim();
      if (!val) { err.textContent = 'Indiquez votre adresse e-mail pour recevoir le guide.'; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
      if (!EMAIL_RE.test(val)) { err.textContent = 'Cette adresse semble incomplète\u00a0: vérifiez le «\u00a0@\u00a0» et le domaine (ex.\u00a0: prenom@domaine.fr).'; input.setAttribute('aria-invalid', 'true'); input.focus(); return; }
      input.removeAttribute('aria-invalid'); err.textContent = '';
      store(KEY_NL, { at: Date.now(), status: 'subscribed' });
      var success = '<div class="nl-success" tabindex="-1">' +
        '<span class="nl-success__ico" aria-hidden="true">' + I.check + '</span>' +
        '<p class="nl-success__title">C’est noté, merci.</p>' +
        '<p>Votre code de bienvenue\u202f: <span class="code">ONDEE10</span>, à saisir au moment du paiement. Le guide arrive dans votre boîte d’ici quelques minutes.</p>' +
        '</div>';
      var host = form.closest('[data-nl-body]') || form;
      host.innerHTML = success + (host.closest('.modal') ? '<button type="button" class="btn btn--ghost" data-close>Reprendre la visite</button>' : '');
      var s = $('.nl-success', host); if (s) s.focus();
    });
  }

  function initNewsletterTrigger() {
    var seen = store(KEY_NL);
    if (seen && Date.now() - seen.at < 30 * 864e5) return;
    var views = (store(KEY_VIEWS) || 0) + 1; store(KEY_VIEWS, views);
    var mobile = window.matchMedia('(max-width: 768px)').matches;
    if (mobile && views <= 2) return;
    var start = Date.now(), fired = false, scrolledEnough = false;
    /* jamais au milieu d'une scène (la consigne, l'étiquette, le diagnostic) : on attend qu'elle soit passée */
    function enScene() {
      return $$('.est-scene, #etiquette, #diagnostic').some(function (s) {
        var r = s.getBoundingClientRect();
        return r.top < window.innerHeight * 0.85 && r.bottom > window.innerHeight * 0.15;
      });
    }
    function fire() {
      if (fired || Overlay.top() || enScene()) return;
      fired = true; cleanup();
      openNewsletter();
    }
    function check() {
      var h = document.documentElement.scrollHeight - window.innerHeight;
      if (h > 0 && window.scrollY / h >= 0.4) scrolledEnough = true;
      if (scrolledEnough && Date.now() - start >= 12000) fire();
    }
    function exitIntent(e) { if (e.clientY <= 0 && !e.relatedTarget && Date.now() - start > 4000) fire(); }
    var timer = setInterval(check, 1000);
    var hardTimer = setInterval(function () { if (scrolledEnough && Date.now() - start >= 20000) fire(); }, 2000);
    window.addEventListener('scroll', check, { passive: true });
    if (!mobile) document.addEventListener('mouseout', exitIntent);
    function cleanup() { clearInterval(timer); clearInterval(hardTimer); window.removeEventListener('scroll', check); document.removeEventListener('mouseout', exitIntent); }
  }
  function openNewsletter() {
    if (!nlEl) return;
    Overlay.open(nlEl, {
      onClose: function () {
        var s = store(KEY_NL);
        if (!s) store(KEY_NL, { at: Date.now(), status: 'dismissed' });
      }
    });
  }

  /* ---------- Pied : colonnes ouvertes sur ordinateur, repliées sur téléphone ---------- */
  function initFootCols() {
    var cols = $$('.dos__col');
    if (!cols.length) return;
    var large = window.matchMedia('(min-width: 768px)');
    var regler = function () { cols.forEach(function (d) { d.open = large.matches; }); };
    regler();
    if (large.addEventListener) large.addEventListener('change', regler);
    cols.forEach(function (d) { var s = $('summary', d); if (s) s.addEventListener('click', function (e) { if (large.matches) e.preventDefault(); }); });
  }

  /* ---------- Boot ---------- */
  function initDemoForms() {
    $$('form[data-demo-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var msg = $('.form-msg', f) || $('.field__err', f);
        if (msg) msg.textContent = 'C’est noté, merci.';
        f.reset();
      });
    });
  }

  function boot() {
    Cart.load();
    buildShell();
    buildNewsletter();
    bindNewsletterForms();
    renderCart();
    updateCount(false);
    initHeader();
    initReveal();
    initNewsletterTrigger();
    initDemoForms();
    initFootCols();
    var y = $('[data-year]'); if (y) y.textContent = new Date().getFullYear();
  }

  window.Ondee = {
    $: $, $$: $$, money: money, perLitre: perLitre, esc: esc, img: img, I: I, leaves: leaves, giftcard: giftcard,
    byHandle: byHandle, variantOf: variantOf, Cart: Cart, Drawer: Drawer, toast: toast, Overlay: Overlay,
    delivery: delivery, frDate: frDate, envol: envol, reveal: initReveal, addRitual: addRitual, waveSvg: waveSvg,
    openNewsletter: openNewsletter, PRODUCTS: PRODUCTS, RITUALS: RITUALS, reduceMotion: reduceMotion, NNBSP: NNBSP
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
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
