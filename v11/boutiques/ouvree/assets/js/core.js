/* Ouvrée, noyau : panier, navigation, motion, formulaires, vidéo */
(function (w, d) {
  'use strict';
  var KEY = 'tetu:cart:ouvree';
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)');
  var lastFocus = null;
  var O = w.Ouvree;

  function storeGet() {
    try { return JSON.parse(localStorage.getItem(KEY) || '[]'); } catch (e) { return []; }
  }
  function storeSet(items) {
    try { localStorage.setItem(KEY, JSON.stringify(items)); } catch (e) {}
  }
  var cart = storeGet();

  function count() { return cart.reduce(function (n, i) { return n + i.qty; }, 0); }
  function subtotal() { return cart.reduce(function (n, i) { var p = O.byHandle(i.handle); return n + (p ? p.price * i.qty : 0); }, 0); }

  function bump() {
    $$('[data-cart-count]').forEach(function (el) { el.textContent = String(count()); });
    $$('[data-cart-label]').forEach(function (el) {
      var n = count();
      el.setAttribute('aria-label', 'Panier, ' + n + ' article' + (n > 1 ? 's' : ''));
    });
  }

  function add(handle, opts, qty) {
    opts = opts || {};
    qty = qty || 1;
    var key = handle + '|' + JSON.stringify(opts);
    var found = cart.filter(function (i) { return i.key === key; })[0];
    if (found) found.qty += qty;
    else cart.push({ key: key, handle: handle, opts: opts, qty: qty });
    storeSet(cart);
    bump();
    renderCart();
    toast(O.byHandle(handle).name + ' a rejoint votre panier.');
  }
  function setQty(key, qty) {
    if (qty <= 0) cart = cart.filter(function (i) { return i.key !== key; });
    else cart.forEach(function (i) { if (i.key === key) i.qty = qty; });
    storeSet(cart); bump(); renderCart();
  }

  function toast(msg) {
    var wrap = $('.toast-wrap');
    if (!wrap) { wrap = d.createElement('div'); wrap.className = 'toast-wrap'; wrap.setAttribute('role', 'status'); wrap.setAttribute('aria-live', 'polite'); d.body.appendChild(wrap); }
    var t = d.createElement('div'); t.className = 'toast'; t.textContent = msg;
    wrap.appendChild(t);
    setTimeout(function () { t.remove(); }, 3500);
  }

  function lineHTML(i) {
    var p = O.byHandle(i.handle); if (!p) return '';
    var opt = i.opts && i.opts.format ? '<p class="muted">' + O.esc(i.opts.format) + '</p>' : '';
    return '<article class="cart-line" data-key="' + O.esc(i.key) + '">' +
      O.picture(p.img, { w: 480, sizes: '72px', alt: p.name, cls: '' }) +
      '<div><p><a href="produit.html?p=' + p.handle + '">' + O.esc(p.name) + '</a></p>' + opt +
      '<div class="cart-line__ctl"><div class="qty" role="group" aria-label="Quantité"><button type="button" data-q="-1" aria-label="Diminuer">−</button><output>' + i.qty + '</output><button type="button" data-q="1" aria-label="Augmenter">+</button></div>' +
      '<button type="button" class="link" data-remove>Retirer</button></div></div>' +
      '<p class="price">' + O.money(p.price * i.qty) + '</p></article>';
  }

  function shipMsg(sub) {
    var S = O.DATA.SHIP;
    if (sub >= S.freeFrom) return 'Livraison offerte.';
    return 'Livraison 6,90' + O.DATA.NB + '€ · plus que <strong>' + O.money(S.freeFrom - sub) + '</strong> pour l’offre.';
  }

  function renderCart() {
    var sub = subtotal();
    var S = O.DATA.SHIP;
    var ship = sub === 0 ? 0 : (sub >= S.freeFrom ? 0 : S.fee);
    $$('[data-cart-body]').forEach(function (el) {
      if (!cart.length) el.innerHTML = '<p>Votre panier est vide.</p><p><a class="btn" href="collection.html">Voir la collection</a></p>';
      else el.innerHTML = cart.map(lineHTML).join('');
    });
    $$('[data-cart-ship]').forEach(function (el) { el.innerHTML = cart.length ? shipMsg(sub) : ''; });
    $$('[data-cart-sub]').forEach(function (el) { el.textContent = O.money(sub); });
    $$('[data-cart-fee]').forEach(function (el) { el.textContent = !cart.length ? 'à calculer' : (ship ? O.money(ship) : 'offerte'); });
    $$('[data-cart-total]').forEach(function (el) { el.textContent = O.money(sub + ship); });
    $$('[data-checkout]').forEach(function (el) { el.disabled = !cart.length; el.setAttribute('aria-disabled', cart.length ? 'false' : 'true'); });
  }

  d.addEventListener('click', function (e) {
    var q = e.target.closest('[data-q]');
    var rem = e.target.closest('[data-remove]');
    var line = e.target.closest('.cart-line');
    if (q && line) {
      var item = cart.filter(function (i) { return i.key === line.getAttribute('data-key'); })[0];
      if (item) setQty(item.key, item.qty + parseInt(q.getAttribute('data-q'), 10));
    }
    if (rem && line) setQty(line.getAttribute('data-key'), 0);
  });

  /* Overlays */
  function focusables(root) {
    return $$('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])', root).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  function openOverlay(el) {
    lastFocus = d.activeElement;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    d.body.style.overflow = 'hidden';
    var f = focusables(el)[0]; if (f) setTimeout(function () { f.focus(); }, 20);
  }
  function closeOverlay(el) {
    if (!el) { $$('.overlay.is-open, .modal.is-open').forEach(closeOverlay); return; }
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    if (!$('.overlay.is-open, .modal.is-open')) d.body.style.overflow = '';
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  d.addEventListener('click', function (e) {
    if (e.target.closest('[data-open-cart]')) { e.preventDefault(); openOverlay($('#cart-drawer')); }
    if (e.target.closest('[data-open-menu]')) { e.preventDefault(); openOverlay($('#mobile-menu')); }
    if (e.target.closest('[data-open-search]')) { e.preventDefault(); openOverlay($('#search-overlay')); }
    if (e.target.closest('[data-checkout]')) { e.preventDefault(); if (cart.length) openOverlay($('#demo-modal')); }
    if (e.target.closest('[data-close]') || e.target.classList.contains('overlay__scrim') || e.target.classList.contains('modal__scrim')) {
      closeOverlay(e.target.closest('.overlay, .modal'));
    }
  });
  d.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeOverlay();
    var open = $('.overlay.is-open, .modal.is-open');
    if (e.key !== 'Tab' || !open) return;
    var list = focusables(open);
    if (!list.length) return;
    var first = list[0], last = list[list.length - 1];
    if (e.shiftKey && d.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && d.activeElement === last) { e.preventDefault(); first.focus(); }
  });

  /* Mega menu (desktop) */
  function initMega() {
    $$('[data-mega]').forEach(function (btn) {
      var id = btn.getAttribute('aria-controls');
      var panel = id && d.getElementById(id);
      if (!panel) return;
      btn.addEventListener('click', function () {
        var open = btn.getAttribute('aria-expanded') === 'true';
        $$('[data-mega]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
        $$('.mega').forEach(function (m) { m.classList.remove('is-open'); });
        if (!open) { btn.setAttribute('aria-expanded', 'true'); panel.classList.add('is-open'); }
      });
    });
    d.addEventListener('click', function (e) {
      if (!e.target.closest('.nav-primary, .mega')) {
        $$('[data-mega]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
        $$('.mega').forEach(function (m) { m.classList.remove('is-open'); });
      }
    });
  }

  /* Reveals + optional parallax ≤ 8% */
  function initMotion() {
    var els = $$('.reveal-media');
    if (!els.length) return;
    if (reduce.matches || !('IntersectionObserver' in w)) {
      els.forEach(function (el) { el.classList.add('is-in'); });
      return;
    }
    /* Chrome applique le clip-path de la cible elle-même au calcul d'intersection :
       un élément masqué par inset(0 0 100% 0) a une surface visible nulle et ne
       déclenche jamais. On observe donc son parent (non masqué), et un rattrapage
       révèle tout ce qui est déjà visible ou dépassé (ancre, retour arrière, saut). */
    var pending = els.slice();
    function show(el) {
      el.classList.add('is-in');
      pending = pending.filter(function (x) { return x !== el; });
    }
    function catchUp() {
      var limit = w.innerHeight * 0.92;
      pending.slice().forEach(function (el) {
        var box = (el.parentElement || el).getBoundingClientRect();
        if (box.top < limit) show(el);
      });
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        pending.slice().forEach(function (el) {
          if ((el.parentElement || el) === en.target) show(el);
        });
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    els.forEach(function (el) { io.observe(el.parentElement || el); });
    catchUp();
    var catching = false;
    w.addEventListener('scroll', function () {
      if (catching || !pending.length) return;
      catching = true;
      requestAnimationFrame(function () { catching = false; catchUp(); });
    }, { passive: true });
    w.addEventListener('pageshow', catchUp);
    var pars = $$('[data-parallax]');
    if (!pars.length) return;
    var ticking = false;
    function tick() {
      ticking = false;
      pars.forEach(function (el) {
        var r = el.getBoundingClientRect();
        var mid = r.top + r.height / 2 - w.innerHeight / 2;
        var y = Math.max(-0.08, Math.min(0.08, mid / w.innerHeight)) * r.height;
        el.style.transform = 'translateY(' + y.toFixed(1) + 'px)';
      });
    }
    w.addEventListener('scroll', function () {
      if (!ticking) { ticking = true; requestAnimationFrame(tick); }
    }, { passive: true });
  }

  /* Video in view, never LCP, pause off-view, reduced-motion = poster only */
  function initVideo() {
    var wrap = $('.atelier-video');
    if (!wrap) return;
    var vid = $('video', wrap);
    var btn = $('.vid-toggle', wrap);
    if (!vid || !btn) return;
    function setLabel() { btn.textContent = vid.paused ? 'Lecture' : 'Pause'; btn.setAttribute('aria-pressed', vid.paused ? 'false' : 'true'); }
    btn.addEventListener('click', function () { if (vid.paused) vid.play(); else vid.pause(); setLabel(); });
    vid.addEventListener('play', setLabel); vid.addEventListener('pause', setLabel);
    setLabel();
    if (reduce.matches) { vid.pause(); vid.removeAttribute('autoplay'); return; }
    if (!('IntersectionObserver' in w)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) vid.play().catch(function () {}); else vid.pause(); });
    }, { threshold: 0.4 });
    io.observe(vid);
  }

  /* Forms: demo only */
  function initForms() {
    $$('form[data-demo-form]').forEach(function (f) {
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var consent = $('input[name="consent"]', f);
        var msg = $('[role="status"], .form-msg', f);
        if (consent && !consent.checked) {
          if (msg) msg.textContent = 'Cochez la case de consentement pour continuer.';
          return;
        }
        if (msg) msg.textContent = 'C’est noté, merci.';
        f.reset();
      });
    });
  }

  /* Search (client-side) */
  function initSearch() {
    var input = $('#search-input');
    var out = $('#search-results');
    if (!input || !out) return;
    function run() {
      var q = input.value.trim().toLowerCase();
      if (!q) { out.innerHTML = ''; return; }
      var hits = O.DATA.PRODUCTS.filter(function (p) {
        return (p.name + ' ' + p.tagline + ' ' + p.matter).toLowerCase().indexOf(q) >= 0;
      });
      if (!hits.length) { out.innerHTML = '<p>Aucun résultat pour « ' + O.esc(input.value) + ' ».</p>'; return; }
      out.innerHTML = '<ul>' + hits.map(function (p) {
        return '<li><a href="produit.html?p=' + p.handle + '">' + O.esc(p.name) + ' · ' + O.money(p.price) + '</a></li>';
      }).join('') + '</ul>';
    }
    input.addEventListener('input', run);
  }

  function boot() {
    bump(); renderCart(); initMega(); initMotion(); initVideo(); initForms(); initSearch();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();

  O.addToCart = add;
  O.cart = function () { return cart; };
  O.renderCart = renderCart;
  O.openOverlay = openOverlay;
  O.closeOverlay = closeOverlay;
  O.toast = toast;
  O.reduceMotion = reduce;
})(window, document);
