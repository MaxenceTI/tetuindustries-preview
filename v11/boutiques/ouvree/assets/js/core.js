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

  function bump(anim) {
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = String(count());
      if (anim && !reduce.matches) { el.classList.remove('is-bump'); void el.offsetWidth; el.classList.add('is-bump'); }
    });
    $$('[data-cart-label]').forEach(function (el) {
      var n = count();
      el.setAttribute('aria-label', 'Panier, ' + n + ' article' + (n > 1 ? 's' : ''));
    });
  }

  var lastKey = null, flashKey = null, presenting = false;
  function add(handle, opts, qty, src) {
    opts = opts || {};
    qty = qty || 1;
    var key = handle + '|' + JSON.stringify(opts);
    var found = cart.filter(function (i) { return i.key === key; })[0];
    if (found) found.qty += qty;
    else cart.push({ key: key, handle: handle, opts: opts, qty: qty });
    lastKey = flashKey = key;
    storeSet(cart);
    renderCart();
    present(src);
  }
  /* Retour d'ajout : la vignette vole jusqu'au panier, le compteur rebondit, puis le tiroir s'ouvre.
     Sous reduced-motion, ou tiroir déjà ouvert : le tiroir s'ouvre seulement. */
  function present(src) {
    var drawer = $('#cart-drawer');
    if (drawer.classList.contains('is-open')) { bump(); return; }
    if (presenting) return;
    var target = $('.site-header [data-cart-count]');
    var img = src && (src.tagName === 'IMG' ? src : $('img', src));
    var from = img && img.getBoundingClientRect();
    var to = target && target.getBoundingClientRect();
    function done() { presenting = false; bump(true); openOverlay(drawer); }
    if (reduce.matches || !from || !from.width || !to || !to.width || !img.animate || from.bottom < 0 || from.top > w.innerHeight) { bump(true); openOverlay(drawer); return; }
    presenting = true;
    var size = Math.min(from.width, from.height, 120);
    var ghost = d.createElement('img');
    ghost.src = img.currentSrc || img.src; ghost.alt = ''; ghost.className = 'fly-ghost';
    ghost.style.cssText = 'left:' + (from.left + from.width / 2 - size / 2) + 'px;top:' + (from.top + from.height / 2 - size / 2) + 'px;width:' + size + 'px;height:' + size + 'px';
    d.body.appendChild(ghost);
    var dx = to.left + to.width / 2 - (from.left + from.width / 2), dy = to.top + to.height / 2 - (from.top + from.height / 2);
    var anim = ghost.animate([
      { transform: 'translate(0,0) scale(1)', opacity: 1 },
      { transform: 'translate(' + dx * 0.55 + 'px,' + (dy * 0.55 - 40) + 'px) scale(.55)', opacity: 1, offset: .6 },
      { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.16)', opacity: .2 }
    ], { duration: 460, easing: 'cubic-bezier(.5,0,.3,1)' });
    anim.onfinish = function () { ghost.remove(); done(); };
  }
  function setQty(key, qty) {
    if (qty <= 0) cart = cart.filter(function (i) { return i.key !== key; });
    else cart.forEach(function (i) { if (i.key === key) i.qty = qty; });
    storeSet(cart); renderCart();
  }

  function lineHTML(i) {
    var p = O.byHandle(i.handle); if (!p) return '';
    var opt = i.opts && i.opts.format ? '<p class="muted">' + O.esc(i.opts.format) + '</p>' : '';
    return '<article class="cart-line' + (i.key === flashKey ? ' is-new' : '') + '" data-key="' + O.esc(i.key) + '">' +
      O.picture(p.img, { w: 480, sizes: '72px', alt: p.name, cls: '' }) +
      '<div><p><a href="produit.html?p=' + p.handle + '">' + O.esc(p.name) + '</a></p>' + opt +
      '<div class="cart-line__ctl"><div class="qty" role="group" aria-label="Quantité"><button type="button" data-q="-1" aria-label="Diminuer">−</button><output>' + i.qty + '</output><button type="button" data-q="1" aria-label="Augmenter">+</button></div>' +
      '<button type="button" class="link" data-remove>Retirer</button></div></div>' +
      '<p class="price">' + O.money(p.price * i.qty) + '</p></article>';
  }

  /* Barre vers la livraison offerte */
  function shipMsg(sub) {
    var S = O.DATA.SHIP, left = S.freeFrom - sub, pct = Math.min(100, Math.round(sub / S.freeFrom * 100));
    return '<span class="ship-bar__txt">' + (left <= 0 ? 'La livraison vous est offerte.' : 'Plus que <strong>' + O.money(left) + '</strong> pour la livraison offerte.') + '</span>' +
      '<span class="ship-bar__gauge" aria-hidden="true"><i style="transform:scaleX(' + (pct / 100) + ')"></i></span>';
  }

  /* Date d'arrivée estimée : expédition sous 2 jours ouvrés, puis 2 à 3 jours ouvrés de transport. */
  var FERIES = ['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'];
  /* fériés mobiles : lundi de Pâques, Ascension, lundi de Pentecôte */
  function mobiles(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var h = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
    var p = new Date(y, Math.floor((h + l - 7 * m + 114) / 31) - 1, ((h + l - 7 * m + 114) % 31) + 1);
    return [1, 39, 50].map(function (n) { var x = new Date(p.getTime()); x.setDate(x.getDate() + n); return (x.getMonth() + 1) + '-' + x.getDate(); });
  }
  function ferie(x) { var j = (x.getMonth() + 1) + '-' + x.getDate(); return FERIES.indexOf(j) >= 0 || mobiles(x.getFullYear()).indexOf(j) >= 0; }
  function ouvre(dt, n) {
    var x = new Date(dt.getTime());
    while (n > 0) { x.setDate(x.getDate() + 1); if (x.getDay() !== 0 && x.getDay() !== 6 && !ferie(x)) n--; }
    return x;
  }
  function jour(dt, mois) { return dt.toLocaleDateString('fr-FR', mois ? { weekday: 'long', day: 'numeric', month: 'long' } : { weekday: 'long', day: 'numeric' }); }
  function etaHTML() {
    var now = new Date(), a = ouvre(now, 4), b = ouvre(now, 5);
    return '<p class="cart-eta"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 6h10v8H2zM12 9h3.5L18 11.5V14h-6z"/><circle cx="5.5" cy="15" r="1.6"/><circle cx="14.5" cy="15" r="1.6"/></svg><span>Expédiée sous 2 jours ouvrés, chez vous entre le ' + jour(a, a.getMonth() !== b.getMonth()) + ' et le ' + jour(b, true) + '.</span></p>';
  }

  /* Une seule suggestion : une pièce qui répond à la dernière ajoutée, absente du panier */
  function suggestion() {
    var inCart = cart.map(function (i) { return i.handle; });
    var last = cart.filter(function (i) { return i.key === lastKey; })[0] || cart[cart.length - 1];
    var base = last && O.byHandle(last.handle);
    var pool = (base && base.set ? base.set : []).concat(O.DATA.PRODUCTS.map(function (p) { return p.handle; }));
    var h = pool.filter(function (x) { return inCart.indexOf(x) < 0; })[0];
    var p = h && O.byHandle(h);
    if (!p) return '';
    return '<div class="cart-sugg"><p class="eyebrow">Pour l’assortir</p><div class="cart-sugg__row">' +
      '<a href="produit.html?p=' + p.handle + '" class="cart-sugg__img" tabindex="-1" aria-hidden="true">' + O.picture(p.img, { w: 480, sizes: '56px', alt: '' }) + '</a>' +
      '<p><a href="produit.html?p=' + p.handle + '">' + O.esc(p.name) + '</a><span class="price">' + O.money(p.price) + '</span></p>' +
      '<button type="button" class="btn btn--ghost" data-add-sugg="' + p.handle + '" aria-label="Ajouter ' + O.esc(p.name) + ' au panier">Ajouter</button></div></div>';
  }

  function renderCart() {
    bump();
    var sub = subtotal();
    var S = O.DATA.SHIP;
    var ship = sub === 0 ? 0 : (sub >= S.freeFrom ? 0 : S.fee);
    $$('[data-cart-body]').forEach(function (el) {
      if (!cart.length) el.innerHTML = '<p>Votre panier est vide.</p><p><a class="btn" href="collection.html">Voir la collection</a></p>';
      else el.innerHTML = cart.map(lineHTML).join('');
    });
    $$('[data-cart-ship]').forEach(function (el) { el.innerHTML = cart.length ? shipMsg(sub) : ''; el.hidden = !cart.length; });
    $$('[data-cart-extra]').forEach(function (el) { el.innerHTML = cart.length ? etaHTML() + suggestion() : ''; });
    $$('[data-cart-sub]').forEach(function (el) { el.textContent = O.money(sub); });
    $$('[data-cart-fee]').forEach(function (el) { el.textContent = !cart.length ? 'à calculer' : (ship ? O.money(ship) : 'offerte'); });
    $$('[data-cart-total]').forEach(function (el) { el.textContent = O.money(sub + ship); });
    $$('[data-checkout]').forEach(function (el) { el.disabled = !cart.length; el.setAttribute('aria-disabled', cart.length ? 'false' : 'true'); el.textContent = cart.length ? 'Commander · ' + O.money(sub + ship) : 'Commander'; });
    $$('.cart-summary').forEach(function (el) { el.hidden = !cart.length; });
    flashKey = null;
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
    var sg = e.target.closest('[data-add-sugg]');
    if (sg) add(sg.getAttribute('data-add-sugg'), {}, 1);
  });

  /* Overlays */
  function focusables(root) {
    return $$('a, button, input, select, textarea, [tabindex]:not([tabindex="-1"])', root).filter(function (el) { return !el.disabled && el.offsetParent !== null; });
  }
  /* Les boutons qui pilotent un panneau annoncent son état */
  function expanded(el, v) { $$('[aria-controls="' + el.id + '"]').forEach(function (bt) { bt.setAttribute('aria-expanded', v); }); }
  function openOverlay(el) {
    if (el.classList.contains('is-open')) return;
    lastFocus = d.activeElement;
    el.classList.add('is-open');
    el.setAttribute('aria-hidden', 'false');
    expanded(el, 'true');
    d.body.style.overflow = 'hidden';
    var f = focusables(el)[0]; if (f) setTimeout(function () { f.focus(); }, 20);
  }
  function closeOverlay(el) {
    if (!el) { $$('.overlay.is-open, .modal.is-open').forEach(closeOverlay); return; }
    el.classList.remove('is-open');
    el.setAttribute('aria-hidden', 'true');
    expanded(el, 'false');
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

  /* Méga-menu (ordinateur) : au clic, et au survol avec une souris (petit délai pour ne pas clignoter) */
  function initMega() {
    var hover = w.matchMedia('(hover: hover) and (pointer: fine)');
    function closeAll() {
      $$('[data-mega]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      $$('.mega').forEach(function (m) { m.classList.remove('is-open'); });
    }
    $$('[data-mega]').forEach(function (btn) {
      var id = btn.getAttribute('aria-controls');
      var panel = id && d.getElementById(id);
      if (!panel) return;
      function openIt() { closeAll(); btn.setAttribute('aria-expanded', 'true'); panel.classList.add('is-open'); }
      btn.addEventListener('click', function () {
        if (btn.getAttribute('aria-expanded') === 'true') closeAll(); else openIt();
      });
      var t = null;
      var zone = [btn.closest('li') || btn, panel];
      zone.forEach(function (z) {
        z.addEventListener('mouseenter', function () { if (!hover.matches) return; clearTimeout(t); t = setTimeout(openIt, 120); });
        z.addEventListener('mouseleave', function () { if (!hover.matches) return; clearTimeout(t); t = setTimeout(closeAll, 220); });
      });
    });
    d.addEventListener('click', function (e) {
      if (!e.target.closest('.nav-primary, .mega')) closeAll();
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
    /* les photos ne se masquent qu'une fois l'observateur en marche : si le script échoue, tout reste visible */
    d.documentElement.classList.add('io');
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

  /* Vidéo d'atelier : sur ordinateur seulement, chargée à l'approche, en boucle muette tant qu'elle est visible.
     Sur mobile : l'image fixe, aucune vidéo téléchargée. Sous reduced-motion : rien ne démarre seul, le bouton reste. */
  function initVideo() {
    var wrap = $('.atelier-video');
    if (!wrap) return;
    var vid = $('video', wrap);
    var btn = $('.vid-toggle', wrap);
    if (!vid || !btn || !w.matchMedia('(min-width: 900px) and (hover: hover)').matches) return;
    var userPaused = false;
    function setLabel() { btn.textContent = vid.paused ? 'Lecture' : 'Pause'; btn.setAttribute('aria-pressed', vid.paused ? 'false' : 'true'); }
    btn.hidden = false;
    btn.addEventListener('click', function () {
      if (vid.paused) { userPaused = false; vid.preload = 'auto'; vid.play().catch(function () {}); } else { userPaused = true; vid.pause(); }
    });
    vid.addEventListener('play', setLabel); vid.addEventListener('pause', setLabel);
    setLabel();
    if (reduce.matches || !('IntersectionObserver' in w)) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting && !userPaused) vid.play().catch(function () {}); else vid.pause(); });
    }, { threshold: 0.4 });
    var near = new IntersectionObserver(function (entries) {
      if (!entries[0].isIntersecting) return;
      near.disconnect(); vid.preload = 'auto'; io.observe(vid);
    }, { rootMargin: '600px 0px' });
    near.observe(vid);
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
      if (!hits.length) { out.innerHTML = '<p>Aucun résultat pour «\u00a0' + O.esc(input.value) + '\u00a0».</p>'; return; }
      out.innerHTML = '<ul>' + hits.map(function (p) {
        return '<li><a href="produit.html?p=' + p.handle + '">' + O.picture(p.img, { w: 480, sizes: '56px', alt: '' }) + '<span>' + O.esc(p.name) + ' · ' + O.money(p.price) + '</span></a></li>';
      }).join('') + '</ul>';
    }
    input.addEventListener('input', run);
  }

  /* Pied : colonnes ouvertes sur ordinateur, repliées sur téléphone (nuit du 23/12) */
  function initPied() {
    var cols = $$('.tp__col');
    if (!cols.length) return;
    var large = w.matchMedia('(min-width: 768px)');
    var regler = function () { cols.forEach(function (x) { x.open = large.matches; }); };
    regler();
    if (large.addEventListener) large.addEventListener('change', regler);
    cols.forEach(function (x) { var s = x.querySelector('summary'); if (s) s.addEventListener('click', function (e) { if (large.matches) e.preventDefault(); }); });
  }
  function boot() {
    $$('#cart-drawer [data-cart-body]').forEach(function (el) { var x = d.createElement('div'); x.setAttribute('data-cart-extra', ''); el.parentNode.appendChild(x); });
    bump(); renderCart(); initMega(); initMotion(); initVideo(); initForms(); initSearch(); initPied();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', boot); else boot();

  O.addToCart = add;
  O.cart = function () { return cart; };
  O.renderCart = renderCart;
  O.openOverlay = openOverlay;
  O.closeOverlay = closeOverlay;
  O.reduceMotion = reduce;
})(window, document);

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
