/* =========================================================
   TETU Industries v7a — main.js (cœur commun à toutes les pages)
   - Lenis + GSAP ScrollTrigger synchronisés (gsap.ticker, lagSmoothing(0))
   - split de lignes maison (pas de SplitText)
   - curseur (pointer: fine), boutons magnétiques, tilt, transitions de page
   - header compact, menu mobile, compteurs, FAQ animée, reveals
   Le CSS par défaut est l'état final lisible : ce fichier ne fait que
   poser des états de départ quand le mouvement est autorisé.
   ========================================================= */
(function () {
  'use strict';

  var d = document;
  var h = d.documentElement;
  var w = window;

  var mqReduce = w.matchMedia('(prefers-reduced-motion: reduce)');
  var mqFine = w.matchMedia('(hover: hover) and (pointer: fine)');
  var mqDesktop = w.matchMedia('(min-width: 900px)');

  var gsap = w.gsap;
  var ST = w.ScrollTrigger;
  var hasGsap = typeof gsap !== 'undefined' && !!gsap;
  var hasST = hasGsap && typeof ST !== 'undefined' && !!ST;

  var TI = (w.TI = w.TI || {});
  TI.scenes = TI.scenes || [];
  TI.reduce = mqReduce.matches;
  TI.hasGsap = hasGsap;
  TI.hasST = hasST;
  TI.lenis = null;
  TI.isDesktop = function () { return mqDesktop.matches; };

  function releaseHero() {
    if (w.__tiFallback) clearTimeout(w.__tiFallback);
    h.classList.remove('js-anim');
  }

  /* ---------------------------------------------------------
     Split de lignes maison
     --------------------------------------------------------- */
  function splitLines(el) {
    if (!el || el.__split) return el && el.__split;
    var original = el.innerHTML;
    var words = [];

    (function walk(node, wrappers) {
      Array.prototype.forEach.call(node.childNodes, function (n) {
        if (n.nodeType === 3) {
          // on ne coupe pas sur les espaces insécables ( )
          n.textContent.split(/([ \t\n\r]+)/).forEach(function (part) {
            if (!part) return;
            if (/^[ \t\n\r]+$/.test(part)) words.push({ space: true });
            else words.push({ text: part, wrappers: wrappers });
          });
        } else if (n.nodeName === 'BR') {
          words.push({ br: true });
        } else if (n.nodeType === 1) {
          walk(n, wrappers.concat(n));
        }
      });
    })(el, []);

    var visual = d.createElement('span');
    visual.setAttribute('aria-hidden', 'true');
    visual.className = 'split-v';
    var units = [];
    words.forEach(function (wd) {
      if (wd.space) { visual.appendChild(d.createTextNode(' ')); return; }
      if (wd.br) { var b = d.createElement('br'); visual.appendChild(b); units.push({ br: true }); return; }
      var s = d.createElement('span');
      s.className = 'sw';
      var node = d.createTextNode(wd.text);
      for (var i = wd.wrappers.length - 1; i >= 0; i--) {
        var c = wd.wrappers[i].cloneNode(false);
        c.removeAttribute('id');
        c.appendChild(node);
        node = c;
      }
      s.appendChild(node);
      visual.appendChild(s);
      units.push({ el: s });
    });

    var sr = d.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = el.textContent.replace(/\s+/g, ' ').trim();

    el.innerHTML = '';
    el.appendChild(sr);
    el.appendChild(visual);

    // regroupe par ligne visuelle. Seuil : un tiers du corps du titre. Un mot en italique (autre police,
    // autre hauteur de boîte) commence quelques pixels plus haut que ses voisins sur la même ligne ;
    // avec un seuil fixe de 4 px, « Vos » se retrouvait seul sur une ligne pendant l'entrée.
    var seuil = Math.max(4, (parseFloat(w.getComputedStyle(el).fontSize) || 16) / 3);
    var lines = [];
    var current = null;
    var lastTop = null;
    units.forEach(function (u) {
      if (u.br) { current = null; lastTop = null; return; }
      var top = Math.round(u.el.offsetTop);
      if (current === null || lastTop === null || Math.abs(top - lastTop) > seuil) {
        current = [];
        lines.push(current);
        lastTop = top;
      }
      current.push(u.el);
    });

    visual.innerHTML = '';
    var inners = [];
    lines.forEach(function (ws) {
      var ln = d.createElement('span');
      ln.className = 'ln';
      var inner = d.createElement('span');
      inner.className = 'ln-i';
      ws.forEach(function (sp, i) {
        if (i) inner.appendChild(d.createTextNode(' '));
        inner.appendChild(sp);
      });
      ln.appendChild(inner);
      visual.appendChild(ln);
      inners.push(inner);
    });
    // les lignes posées, le conteneur passe en colonne (main.css) : la hauteur du titre ne bouge plus
    visual.classList.add('en-lignes');

    var api = {
      lines: inners,
      revert: function () {
        if (!el.__split) return;
        el.innerHTML = original;
        el.__split = null;
      }
    };
    el.__split = api;
    return api;
  }
  TI.splitLines = splitLines;

  function splitWords(el) {
    if (!el || el.__words) return el && el.__words;
    var original = el.innerHTML;
    var text = el.textContent;
    var sr = d.createElement('span');
    sr.className = 'sr-only';
    sr.textContent = text.replace(/\s+/g, ' ').trim();
    var vis = d.createElement('span');
    vis.setAttribute('aria-hidden', 'true');
    var out = [];
    text.split(/([ \t\n\r]+)/).forEach(function (part) {
      if (!part) return;
      if (/^[ \t\n\r]+$/.test(part)) { vis.appendChild(d.createTextNode(' ')); return; }
      var s = d.createElement('span');
      s.className = 'w-word';
      s.textContent = part;
      vis.appendChild(s);
      out.push(s);
    });
    el.innerHTML = '';
    el.appendChild(sr);
    el.appendChild(vis);
    var api = { words: out, revert: function () { el.innerHTML = original; el.__words = null; } };
    el.__words = api;
    return api;
  }
  TI.splitWords = splitWords;

  /* ---------------------------------------------------------
     Lenis + ScrollTrigger
     --------------------------------------------------------- */
  var scrollListeners = [];
  TI.onScroll = function (fn) { scrollListeners.push(fn); };
  function emitScroll(y) { for (var i = 0; i < scrollListeners.length; i++) scrollListeners[i](y); }

  function setupLenis() {
    if (TI.reduce || !hasGsap || typeof w.Lenis !== 'function') return;
    var lenis = new w.Lenis({
      duration: 1.15,
      easing: function (t) { return Math.min(1, 1.001 - Math.pow(2, -10 * t)); },
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.3
    });
    TI.lenis = lenis;
    if (hasST) lenis.on('scroll', ST.update);
    lenis.on('scroll', function (e) { emitScroll(e.scroll); });
    gsap.ticker.add(function (time) { if (TI.lenis) TI.lenis.raf(time * 1000); });
    gsap.ticker.lagSmoothing(0);
  }

  function nativeScrollFallback() {
    if (TI.lenis) return;
    var ticking = false;
    w.addEventListener('scroll', function () {
      if (ticking) return;
      ticking = true;
      w.requestAnimationFrame(function () { ticking = false; emitScroll(w.scrollY || w.pageYOffset); });
    }, { passive: true });
  }

  function headerOffset() {
    return mqDesktop.matches ? 90 : 76;
  }

  /* une section compte sur son padding haut pour passer sous l en-tête ; quand ce padding est plus petit
     que l en-tête (composeur de l offre à 390 px), on ajoute la différence */
  function anchorOffset(el) {
    if (el.id === 'main') return 0;
    if (!el.matches('section')) return headerOffset();
    return Math.max(0, headerOffset() - parseFloat(w.getComputedStyle(el).paddingTop) + 8);
  }

  function scrollToEl(el, immediate) {
    if (!el) return;
    if (TI.lenis) {
      TI.lenis.scrollTo(el, { offset: -anchorOffset(el), duration: immediate ? 0 : 1.4, immediate: !!immediate, force: true });
    } else {
      var y = el.getBoundingClientRect().top + (w.scrollY || w.pageYOffset) - anchorOffset(el);
      w.scrollTo({ top: y, behavior: immediate || TI.reduce ? 'auto' : 'smooth' });
    }
    if (!el.hasAttribute('tabindex') && !/^(A|BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(el.tagName)) {
      el.setAttribute('tabindex', '-1');
    }
    try { el.focus({ preventScroll: true }); } catch (e) { /* noop */ }
  }
  TI.scrollToEl = scrollToEl;

  /* ---------------------------------------------------------
     Transitions de page + ancres
     --------------------------------------------------------- */
  function internalUrl(a, e) {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return null;
    if (a.target && a.target !== '_self') return null;
    if (a.hasAttribute('download')) return null;
    var url;
    try { url = new URL(a.href, w.location.href); } catch (err) { return null; }
    if (url.protocol !== w.location.protocol) return null;
    if (/^https?:$/.test(url.protocol) && url.host !== w.location.host) return null;
    var dir = w.location.pathname.replace(/[^\/]*$/, '');
    if (url.pathname.indexOf(dir) !== 0) return null;
    if (!/\.html$/.test(url.pathname) && !/\/$/.test(url.pathname)) return null;
    return url;
  }

  function samePage(url) {
    var here = w.location.pathname.replace(/\/$/, '/index.html');
    var there = url.pathname.replace(/\/$/, '/index.html');
    return here === there;
  }

  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a) return;
    var url = internalUrl(a, e);
    if (!url) return;

    if (samePage(url) && url.hash) {
      var id = decodeURIComponent(url.hash.slice(1));
      var target = d.getElementById(id);
      if (target) {
        e.preventDefault();
        closeMenu(false);
        scrollToEl(target);
        if (w.history && w.history.pushState) w.history.pushState(null, '', url.hash);
      }
      return;
    }
    if (samePage(url) && !url.hash) {
      // lien vers la page courante : remonter en haut
      e.preventDefault();
      closeMenu(false);
      if (TI.lenis) TI.lenis.scrollTo(0, { duration: 1.2 }); else w.scrollTo({ top: 0, behavior: TI.reduce ? 'auto' : 'smooth' });
      return;
    }
    if (TI.reduce) return; // navigation native
    e.preventDefault();
    closeMenu(false);
    try { w.sessionStorage.setItem('ti-pt', '1'); } catch (err) { /* noop */ }
    h.classList.add('is-leaving');
    w.setTimeout(function () { w.location.href = url.href; }, 430);
  });

  w.addEventListener('pageshow', function (e) {
    if (e.persisted) h.classList.remove('is-leaving', 'is-arriving');
  });
  if (h.classList.contains('is-arriving')) {
    w.setTimeout(function () { h.classList.remove('is-arriving'); }, 800);
  }

  /* ---------------------------------------------------------
     Header compact + menu mobile
     --------------------------------------------------------- */
  var hd = d.querySelector('[data-hd]');
  var burger = d.querySelector('.menu-btn') || d.querySelector('.burger');
  var nav = d.getElementById('menu') || d.getElementById('nav');
  var menuOpen = false;

  /* La barre se replie en capsule des qu on descend, et reste a l ecran :
     l anneau, les faits qui alternent et le bouton qui se remplit n ont de sens
     que si on les voit pendant la lecture. */
  function onHeaderScroll(y) {
    if (!hd) return;
    hd.classList.toggle('is-compact', y > 24);
  }
  TI.onScroll(onHeaderScroll);

  function setMenu(open) {
    if (!burger || !nav) return;
    menuOpen = open;
    burger.setAttribute('aria-expanded', open ? 'true' : 'false');
    var label = burger.querySelector('.sr-only');
    if (label) label.textContent = open ? 'Fermer le menu' : 'Ouvrir le menu';
    nav.classList.toggle('is-open', open);
    h.classList.toggle('menu-open', open);
    d.body.style.overflow = open ? 'hidden' : '';
    if (TI.lenis) { if (open) TI.lenis.stop(); else TI.lenis.start(); }
    if (open) {
      if (hasGsap && !TI.reduce) {
        gsap.fromTo(nav.querySelectorAll('li'), { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: .7, ease: 'expo.out', stagger: .05, delay: .15 });
      }
      var first = nav.querySelector('a');
      if (first) w.setTimeout(function () { first.focus(); }, 60);
    }
  }
  function closeMenu(returnFocus) {
    if (!menuOpen) return;
    setMenu(false);
    if (returnFocus && burger) burger.focus();
  }
  if (burger) {
    burger.addEventListener('click', function () { setMenu(!menuOpen); });
  }
  d.addEventListener('keydown', function (e) {
    if (!menuOpen) return;
    if (e.key === 'Escape') { closeMenu(true); return; }
    if (e.key === 'Tab' && nav) {
      var items = [burger].concat(Array.prototype.slice.call(nav.querySelectorAll('a')));
      var i = items.indexOf(d.activeElement);
      if (e.shiftKey && i <= 0) { e.preventDefault(); items[items.length - 1].focus(); }
      else if (!e.shiftKey && i === items.length - 1) { e.preventDefault(); items[0].focus(); }
    }
  });
  var mqMenu = w.matchMedia('(min-width: 1181px)');
  var onDesk = function () { if (mqMenu.matches && !d.getElementById('menu')) closeMenu(false); };
  if (mqMenu.addEventListener) mqMenu.addEventListener('change', onDesk);

  /* ---------------------------------------------------------
     Curseur custom (pointer: fine, hors reduced-motion)
     --------------------------------------------------------- */
  /* Le curseur dessine a ete retire le 14/12 : il decrochait du pointeur et restait
     parfois bloque. Le pointeur du systeme ne rate jamais sa cible.
     Pour le remettre : enlever la ligne return ci-dessous. */
  function setupCursor() {
    return;
    var c = d.querySelector('.cursor');
    if (!c || !mqFine.matches || TI.reduce) return;
    h.classList.add('has-cursor');
    var dot = c.querySelector('.c-dot');
    var ring = c.querySelector('.c-ring');
    var label = c.querySelector('.c-label');
    var mx = -100, my = -100, rx = -100, ry = -100;
    c.classList.add('is-hidden');

    w.addEventListener('pointermove', function (e) {
      if (e.pointerType && e.pointerType !== 'mouse') return;
      mx = e.clientX; my = e.clientY;
      dot.style.transform = 'translate3d(' + mx + 'px,' + my + 'px,0)';
      if (c.classList.contains('is-hidden')) { rx = mx; ry = my; c.classList.remove('is-hidden'); }
    }, { passive: true });
    h.addEventListener('mouseleave', function () { c.classList.add('is-hidden'); });
    d.addEventListener('mousedown', function () { c.classList.add('is-down'); });
    d.addEventListener('mouseup', function () { c.classList.remove('is-down'); });
    d.addEventListener('pointerover', function (e) {
      var t = e.target.closest && e.target.closest('[data-cursor],a,button,summary,label,[role="tab"]');
      if (!t) { c.classList.remove('is-link', 'is-label'); return; }
      var txt = t.getAttribute('data-cursor');
      if (txt) { label.textContent = txt; c.classList.add('is-label'); c.classList.remove('is-link'); }
      else { c.classList.add('is-link'); c.classList.remove('is-label'); }
    });
    d.addEventListener('pointerout', function (e) {
      if (!e.relatedTarget) c.classList.remove('is-link', 'is-label');
    });

    function loop() {
      rx += (mx - rx) * 0.2;
      ry += (my - ry) * 0.2;
      ring.style.transform = 'translate3d(' + rx.toFixed(2) + 'px,' + ry.toFixed(2) + 'px,0)';
    }
    if (hasGsap) gsap.ticker.add(loop);
    else (function raf() { loop(); w.requestAnimationFrame(raf); })();
  }

  /* ---------------------------------------------------------
     Micro-interactions : fill qui suit la souris, magnétique, tilt
     --------------------------------------------------------- */
  function setupPointerFx() {
    // fill radial des boutons depuis le point d'entrée (toutes plateformes à souris)
    d.querySelectorAll('.btn').forEach(function (b) {
      b.addEventListener('pointerenter', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--x', (e.clientX - r.left) + 'px');
        b.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
      b.addEventListener('pointerleave', function (e) {
        var r = b.getBoundingClientRect();
        b.style.setProperty('--x', (e.clientX - r.left) + 'px');
        b.style.setProperty('--y', (e.clientY - r.top) + 'px');
      });
    });

    if (!hasGsap || TI.reduce || !mqFine.matches) return;

    d.querySelectorAll('[data-magnetic]').forEach(function (el) {
      var strength = el.classList.contains('btn-round') ? 0.42 : 0.28;
      var xTo = gsap.quickTo(el, 'x', { duration: 0.7, ease: 'power3.out' });
      var yTo = gsap.quickTo(el, 'y', { duration: 0.7, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * strength);
        yTo((e.clientY - (r.top + r.height / 2)) * strength);
      });
      el.addEventListener('pointerleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.9, ease: 'elastic.out(1, 0.45)', overwrite: 'auto' });
      });
    });

    d.querySelectorAll('[data-tilt]').forEach(function (el) {
      var rxTo = gsap.quickTo(el, 'rotationX', { duration: 0.6, ease: 'power3.out' });
      var ryTo = gsap.quickTo(el, 'rotationY', { duration: 0.6, ease: 'power3.out' });
      gsap.set(el, { transformPerspective: 1000 });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        var px = (e.clientX - r.left) / r.width;
        var py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--mx', (px * 100).toFixed(1) + '%');
        el.style.setProperty('--my', (py * 100).toFixed(1) + '%');
        rxTo((0.5 - py) * 6);
        ryTo((px - 0.5) * 8);
      });
      el.addEventListener('pointerleave', function () { rxTo(0); ryTo(0); });
    });
  }

  /* ---------------------------------------------------------
     FAQ animée (details natifs sans JS)
     --------------------------------------------------------- */
  var refreshTimer = null;
  function softRefresh() {
    if (!hasST) return;
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () { ST.refresh(); }, 120);
  }
  TI.softRefresh = softRefresh;

  function setupFaq() {
    d.querySelectorAll('[data-faq] details').forEach(function (det) {
      var sum = det.querySelector('summary');
      var body = det.querySelector('.faq-a');
      if (!sum || !body) return;
      sum.addEventListener('click', function (e) {
        if (TI.reduce || !hasGsap) return;
        e.preventDefault();
        if (det.open) {
          gsap.to(body, { height: 0, duration: 0.45, ease: 'power3.inOut', onComplete: function () { det.open = false; body.style.height = ''; softRefresh(); } });
        } else {
          det.open = true;
          gsap.fromTo(body, { height: 0 }, { height: 'auto', duration: 0.65, ease: 'expo.out', onComplete: function () { body.style.height = ''; softRefresh(); } });
          var p = body.querySelector('p');
          if (p) gsap.fromTo(p, { y: 12, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'expo.out', delay: 0.08 });
        }
      });
    });
  }

  /* ---------------------------------------------------------
     Intro du h1 (masques de lignes)
     --------------------------------------------------------- */
  function heroIntro() {
    /* LCP : le h1 et les [data-hero-in] (.lead inclus) sont visibles dès le 1er paint,
       sans masque ni fondu. Seul l'indicateur de scroll (non LCP) apparaît en fondu. */
    var wasAnim = h.classList.contains('js-anim');
    releaseHero();
    if (!hasGsap || TI.reduce || !wasAnim) return;
    var hint = d.querySelector('.hero-scroll');
    if (hint) gsap.to(hint, { opacity: 1, duration: 0.8, delay: 1, ease: 'expo.out' });
  }

  /* ---------------------------------------------------------
     Reveals génériques, compteurs, citation mot à mot
     --------------------------------------------------------- */
  function formatNum(n, fmt) {
    var s = String(Math.round(n));
    if (fmt === 'space') s = s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
    return s;
  }

  /* Compteurs (0712) : la valeur finale est écrite dans le HTML et n'est jamais remplacée par « 0 » d'avance.
     - un compteur déjà visible (ou dépassé) quand les scènes démarrent n'est pas animé ;
     - l'animation ne réécrit le texte qu'une fois déclenchée ;
     - filet de sécurité : 3 s après le déclenchement, à l'impression (beforeprint) ou au démontage
       de la scène, la valeur finale est écrite et l'animation arrêtée. */
  var counters = [];
  function finishCounter(c) {
    if (c.done) return;
    c.done = true;
    if (c.timer) clearTimeout(c.timer);
    if (c.tw) { try { c.tw.kill(); } catch (e) { /* noop */ } }
    c.el.textContent = formatNum(c.to, c.fmt);
  }
  function finishAllCounters() { counters.forEach(finishCounter); }
  TI.finishCounters = finishAllCounters;
  w.addEventListener('beforeprint', finishAllCounters);
  if (w.matchMedia) {
    var mqPrint = w.matchMedia('print');
    var onPrint = function (e) { if (e.matches) finishAllCounters(); };
    if (mqPrint.addEventListener) mqPrint.addEventListener('change', onPrint);
    else if (mqPrint.addListener) mqPrint.addListener(onPrint);
  }

  /* LCP / premier écran (G1 03/12) : ce qui est déjà visible au chargement n'a pas d'entrée animée. */
  function inFirstScreen(el) {
    return el.getBoundingClientRect().top < (w.innerHeight || d.documentElement.clientHeight);
  }

  /* Après un saut (ancre, retour arrière, défilement rapide), un bloc déjà dépassé
     n'a pas croisé sa ligne de départ : v12.js (TI.rattrape) le signale, l'entrée est jouée. */
  function rattrape(el, tw) {
    if (TI.rattrape) TI.rattrape(el, function () { joue(el, tw); });
  }
  /* Bloc déjà bien entré (haut au-dessus de la mi-écran) ou dépassé quand son entrée se déclenche :
     c'est un saut, il est montré tout de suite au lieu de partir d'une opacité nulle pendant 1,1 s. */
  function joue(el, tw) {
    if (TI.lache) TI.lache(el);
    if (el.getBoundingClientRect().top < (w.innerHeight || d.documentElement.clientHeight) * 0.5) tw.progress(1);
    else tw.play();
  }

  function setupReveals(mm) {
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      var splits = [];
      d.querySelectorAll('[data-split]:not([data-split="hero"])').forEach(function (el) {
        if (inFirstScreen(el)) return;
        var s = splitLines(el);
        if (!s) return;
        splits.push(s);
        var tw = gsap.fromTo(s.lines, { yPercent: 112, rotate: 2.5 }, {
          yPercent: 0, rotate: 0, duration: 1.15, ease: 'expo.out', stagger: 0.08, paused: true,
          scrollTrigger: { trigger: el, start: 'top 88%', once: true, onEnter: function () { joue(el, tw); } },
          onComplete: function () { s.revert(); }
        });
        rattrape(el, tw);
      });

      // Un enfant direct de [data-stagger] entre déjà par la cascade CSS (v12.js) : une seconde entrée
      // GSAP sur la même opacité relançait la transition CSS à chaque image, et le bloc restait
      // presque invisible plusieurs secondes (« Trois pièces », pièce 03, 390 px).
      d.querySelectorAll('[data-reveal]').forEach(function (el) {
        if (inFirstScreen(el) || el.parentElement.hasAttribute('data-stagger')) return;
        var tw = gsap.fromTo(el, { y: 40, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1.1, ease: 'expo.out', paused: true,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true, onEnter: function () { joue(el, tw); } }
        });
        rattrape(el, tw);
      });

      d.querySelectorAll('[data-count]').forEach(function (el) {
        var to = parseFloat(el.getAttribute('data-count'));
        if (!isFinite(to)) return;
        // déjà à l'écran (ou au-dessus) : on garde la valeur finale du HTML, sans animation
        if (inFirstScreen(el)) return;
        var fmt = el.getAttribute('data-format');
        var c = { el: el, to: to, fmt: fmt, done: false, timer: 0, tw: null };
        var o = { v: 0 };
        c.tw = gsap.to(o, {
          v: to, duration: to > 100 ? 1.8 : 1.1, ease: 'power3.out',
          scrollTrigger: { trigger: el, start: 'top 90%', once: true },
          onStart: function () { c.timer = setTimeout(function () { finishCounter(c); }, 3000); },
          onUpdate: function () { if (!c.done) el.textContent = formatNum(o.v, fmt); },
          onComplete: function () { finishCounter(c); }
        });
        counters.push(c);
      });

      d.querySelectorAll('[data-words]').forEach(function (el) {
        var s = splitWords(el);
        splits.push(s);
        gsap.fromTo(s.words, { opacity: 0.78 }, {
          opacity: 1, ease: 'none', stagger: 0.1,
          scrollTrigger: { trigger: el, start: 'top 82%', end: 'bottom 50%', scrub: true }
        });
      });

      return function () {
        splits.forEach(function (s) { if (s && s.revert) s.revert(); });
        finishAllCounters();
        counters = [];
        d.querySelectorAll('[data-count]').forEach(function (el) {
          el.textContent = formatNum(parseFloat(el.getAttribute('data-count')), el.getAttribute('data-format'));
        });
      };
    });
  }

  /* ---------------------------------------------------------
     Initialisation
     --------------------------------------------------------- */
  function whenFontsReady(cb) {
    var done = false;
    function go() { if (!done) { done = true; cb(); } }
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(go, go);
    setTimeout(go, 900);
  }

  /* Correctif accueil (appel B, 03/12) : sur l'accueil, les scènes ScrollTrigger et les fonds de la scène 1
     démarrent après le premier rendu (inactivité après load) ou à la première interaction, et une scène par
     tâche pour ne pas créer une tâche longue. Les autres pages gardent l'initialisation directe. */
  var isHome = d.body && d.body.classList.contains('page-home');
  function afterFirstRender(cb) {
    var done = false, evs = ['wheel', 'touchstart', 'keydown', 'pointerdown', 'scroll'];
    function go() {
      if (done) return; done = true;
      evs.forEach(function (e) { w.removeEventListener(e, go, true); });
      cb();
    }
    evs.forEach(function (e) { w.addEventListener(e, go, { capture: true, passive: true }); });
    // LCP accueil (03/12) : après load, on attend deux frames peintes (le h1 est à l'écran) avant l'inactivité
    function whenIdle() { if (w.requestIdleCallback) w.requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 300); }
    function idle() {
      if (w.requestAnimationFrame) w.requestAnimationFrame(function () { w.requestAnimationFrame(whenIdle); });
      else whenIdle();
    }
    if (d.readyState === 'complete') idle(); else w.addEventListener('load', idle);
  }
  function nextSlot(fn) { if (w.requestIdleCallback) w.requestIdleCallback(fn, { timeout: 200 }); else setTimeout(fn, 16); }

  function init() {
    setupPointerFx();
    setupFaq();
    if (isHome) afterFirstRender(function () {
      var b = d.querySelector('[data-build]');
      if (b) b.classList.add('is-near');
    });

    if (!hasGsap) {
      releaseHero();
      nativeScrollFallback();
      return;
    }
    if (hasST) gsap.registerPlugin(ST);
    setupLenis();
    nativeScrollFallback();
    setupCursor();

    whenFontsReady(function () {
      heroIntro();
      if (!hasST) return;
      var hasHash = w.location.hash && w.location.hash.length > 1;

      function startScenes() {
        var mm = gsap.matchMedia();
        TI.mm = mm;
        var queue = TI.scenes.slice();
        function runOne(fn) {
          try { fn(mm, TI); } catch (err) { if (w.console) console.warn('[TI] scène ignorée', err); }
        }
        function finish() {
          setupReveals(mm);
          if (typeof ST.sort === 'function') ST.sort();
          ST.refresh();
          // ancre à l'arrivée (ex. index.html#offre depuis une autre page)
          if (hasHash) {
            var t = d.getElementById(decodeURIComponent(w.location.hash.slice(1)));
            if (t) setTimeout(function () { ST.refresh(); scrollToEl(t, true); }, 60);
          }
        }
        if (!isHome || hasHash) {
          // scènes propres à la page (scroll.js), dans l'ordre du document
          queue.forEach(runOne);
          finish();
          return;
        }
        (function step() {
          var fn = queue.shift();
          if (!fn) { finish(); return; }
          runOne(fn);
          nextSlot(step);
        })();
      }

      if (isHome && !hasHash) afterFirstRender(startScenes);
      else startScenes();
    });

    // Accueil : pas de refresh global (mise en page de toute la page) à load tant qu'aucune scène n'existe ;
    // startScenes() fait son propre refresh après le premier rendu.
    w.addEventListener('load', function () { if (hasST && (!isHome || TI.mm)) ST.refresh(); });

    var onReduce = function () {
      TI.reduce = mqReduce.matches;
      if (TI.reduce && TI.lenis) { TI.lenis.destroy(); TI.lenis = null; nativeScrollFallback(); }
    };
    if (mqReduce.addEventListener) mqReduce.addEventListener('change', onReduce);
  }

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init);
  else init();
})();

/* Barre d'appel mobile : elle apparaît après le premier écran et s'efface dès qu'un autre bouton
   « Réserver un appel » est à l'écran (elle le recouvrirait, et il dit déjà la même chose), ainsi
   qu'au pied de page, qui porte le bandeau final. Le bouton de l'en-tête et celui du menu ne comptent pas. */
(function () {
  var b = document.querySelector('[data-mbar]');
  if (!b) return;
  var past = false, vus = [];
  function upd() { b.classList.toggle('is-on', past && !vus.length); }
  window.addEventListener('scroll', function () {
    var p = window.scrollY > window.innerHeight * 0.8;
    if (p !== past) { past = p; upd(); }
  }, { passive: true });
  if (!('IntersectionObserver' in window)) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var k = vus.indexOf(e.target);
      if (e.isIntersecting && k < 0) vus.push(e.target);
      else if (!e.isIntersecting && k >= 0) vus.splice(k, 1);
    });
    upd();
  });
  Array.prototype.forEach.call(document.querySelectorAll('a.btn[href^="rendez-vous.html"], .foot, .ft'), function (el) {
    if (!el.closest('[data-hd], .menu, [data-mbar]')) io.observe(el);
  });
})();

/* « Voir la boutique » : liens en dur vers les copies locales boutiques/{slug}/index.html (v11, 12/12). */

/* Ton de page (v11b, 12/12) : chaque section porte data-tone="dark|light". Le ton actif est celui de la dernière
   section dont le haut a passé 55 % de la hauteur d'écran ; il est posé sur <html data-theme>, et les jetons de
   couleur (typés par @property) passent de l'un à l'autre en fondu. Le pied de page est toujours sombre :
   dès qu'il entre à l'écran, la page le rejoint. Sans JS, la page garde le ton écrit dans le HTML. */
(function () {
  var d = document, h = d.documentElement, w = window;
  var els = Array.prototype.slice.call(d.querySelectorAll('[data-tone]'));
  var ft = d.querySelector('.foot, .ft');
  var meta = d.querySelector('meta[name="theme-color"]');
  if (!els.length && !ft) return;
  var base = h.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  var cur = null, queued = false;
  function calc() {
    queued = false;
    var vh = w.innerHeight || h.clientHeight, probe = vh * 0.55, t = base;
    for (var i = 0; i < els.length; i++) {
      if (els[i].getBoundingClientRect().top <= probe) t = els[i].getAttribute('data-tone');
      else break;
    }
    if (t === cur) return;
    cur = t;
    if (t === 'dark') h.setAttribute('data-theme', 'dark'); else h.removeAttribute('data-theme');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0A0A0B' : '#FFFFFF');
  }
  function ask() { if (!queued) { queued = true; (w.requestAnimationFrame || setTimeout)(calc); } }
  calc();
  (w.requestAnimationFrame || setTimeout)(function () { h.classList.add('tone-ready'); });
  w.addEventListener('scroll', ask, { passive: true });
  w.addEventListener('resize', ask);
  w.addEventListener('load', ask);
})();

/* Défilé du hero (v11b, 12/12) : les six boutiques passent l'une après l'autre dans le navigateur du premier écran.
   La première image (Perché) est celle du HTML : rien ne change avant 2,6 s, donc pas d'effet sur le premier rendu.
   Arrêté si l'utilisateur demande moins de mouvement, si le hero sort de l'écran ou si l'onglet est masqué. */
(function () {
  var d = document, w = window;
  var fig = d.querySelector('[data-hero-cycle]');
  if (!fig || (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var view = fig.querySelector('.hb-view'), url = fig.querySelector('.hb-url'), cap = fig.querySelector('.hb-cote');
  if (!view || !url || !cap) return;
  var hi = w.innerWidth >= 900 && (w.devicePixelRatio || 1) > 1.4 ? '1440' : '720';
  function pf(n) { return 'assets/portfolio/' + n + '-accueil-desktop-' + hi + '.webp'; }
  var first = view.querySelector('img');
  var items = [
    { src: first.currentSrc || first.src, url: 'perché.fr', cap: 'Perché · en ligne', alt: first.alt },
    { src: pf('cran'), url: 'cran/', cap: 'CRAN/ · concept', alt: 'Accueil de CRAN/, exemple de boutique de streetwear.' },
    { src: pf('gazouille'), url: 'gazouille', cap: 'Gazouille · concept', alt: 'Accueil de Gazouille, exemple de boutique de boissons pétillantes.' },
    { src: pf('ysaure'), url: 'ysaure', cap: 'Ysaure · concept', alt: 'Accueil d’Ysaure, exemple de boutique de joaillerie.' },
    { src: pf('ouvree'), url: 'ouvrée', cap: 'Ouvrée · concept', alt: 'Accueil d’Ouvrée, exemple de boutique de céramique et de lin.' },
    { src: pf('ondee'), url: 'ondée', cap: 'Ondée · concept', alt: 'Accueil d’Ondée, exemple de boutique de soins.' }
  ];
  function wrap(el) { var s = d.createElement('span'); s.textContent = el.textContent; el.textContent = ''; el.appendChild(s); return s; }
  var urlS = wrap(url), capS = wrap(cap);
  var dots = d.createElement('span'); dots.className = 'hb-dots'; dots.setAttribute('aria-hidden', 'true');
  items.forEach(function (_, k) { var i = d.createElement('i'); if (!k) i.className = 'is-on'; dots.appendChild(i); });
  var meta = d.createElement('p'); meta.className = 'hb-meta'; meta.setAttribute('aria-hidden', 'true');
  meta.appendChild(capS); meta.appendChild(dots); fig.parentNode.insertBefore(meta, fig.nextSibling);
  if (cap.closest('figcaption')) cap.closest('figcaption').classList.add('is-moved');
  var i = 0, timer = 0, visible = true, busy = false;
  function swapText(el, txt) { el.classList.add('is-out'); setTimeout(function () { el.textContent = txt; el.classList.remove('is-out'); }, 360); }
  function show(n) {
    if (busy) return; busy = true;
    var it = items[n], img = new Image();
    img.decoding = 'async'; img.alt = it.alt; img.width = 800; img.height = 500; img.className = 'hb-next';
    img.onload = function () {
      view.appendChild(img);
      w.requestAnimationFrame(function () { w.requestAnimationFrame(function () { img.classList.add('is-in'); }); });
      swapText(urlS, it.url); swapText(capS, it.cap);
      [].forEach.call(dots.children, function (c, k) { c.classList.toggle('is-on', k === n); });
      setTimeout(function () {
        var old = view.querySelectorAll('img');
        for (var k = 0; k < old.length - 1; k++) view.removeChild(old[k]);
        img.classList.remove('hb-next', 'is-in'); i = n; busy = false;
      }, 1100);
    };
    img.onerror = function () { busy = false; };
    img.src = it.src;
  }
  function tick() { if (visible && !d.hidden) show((i + 1) % items.length); }
  function start() { if (!timer) timer = setInterval(tick, 3400); }
  if ('IntersectionObserver' in w) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.25 }).observe(fig);
  setTimeout(start, 2600);
})();

/* Défilement des boutiques d'exemple (v11b, 12/12) : quand l'écran d'une boutique est visible aux trois quarts,
   la capture pleine page (assets/portfolio/<nom>-long-900.webp, chargée à ce moment-là) défile lentement dedans.
   En pause dès que l'écran sort du champ. Rien si l'utilisateur demande moins de mouvement. */
(function () {
  var d = document, w = window;
  if (!('IntersectionObserver' in w) || (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var screens = [];
  [].forEach.call(d.querySelectorAll('.dev-screen img, .demo-scene .ds-desk img'), function (img) {
    var m = /portfolio\/(cran|gazouille|ysaure|ouvree|ondee)-accueil-desktop/.exec(img.getAttribute('src') || '');
    if (!m) return;
    var host = img.closest('.dev-screen, .ds-desk');
    if (host && !host.__long) { host.__long = m[1]; screens.push(host); }
  });
  if (!screens.length) return;
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var host = e.target, on = e.intersectionRatio >= 0.75;
      if (on && !host.__el) {
        var el = d.createElement('span'); el.className = 'long'; el.setAttribute('aria-hidden', 'true');
        var pre = new Image();
        pre.onload = function () { el.style.backgroundImage = 'url("' + pre.src + '")'; host.appendChild(el); host.__ready = true; if (host.__on) w.requestAnimationFrame(function () { el.classList.add('is-live'); }); };
        pre.src = 'assets/portfolio/' + host.__long + '-long-900.webp';
        host.__el = el;
      }
      host.__on = on;
      if (host.__ready) host.__el.classList.toggle('is-live', on);
    });
  }, { threshold: [0, 0.75, 1] });
  screens.forEach(function (s) { io.observe(s); });
})();

