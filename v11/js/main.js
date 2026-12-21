/* =========================================================
   TETU Industries v7a — main.js (cœur commun à toutes les pages)
   - Lenis + GSAP ScrollTrigger synchronisés (gsap.ticker, lagSmoothing(0))
   - split de lignes maison (pas de SplitText)
   - boutons magnétiques (trois), ancres et lien vers la page courante
   - header compact, menu mobile, FAQ animée, apparitions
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

  /* Une cible masquée à cette largeur (cartes de l'offre au bureau) cède la place à la section affichée qui la contient.
     Saut immédiat (arrivée sur une ancre) : le navigateur a souvent déjà sauté seul vers la cible pendant le chargement,
     sans que Lenis le sache ; resize() lui redonne la position et la hauteur réelles avant le calcul (sinon
     offre.html#cc-audit, à 390 et cache vide, remontait en haut de page). */
  function scrollToEl(el, immediate) {
    if (!el) return;
    if (!el.getClientRects().length) {
      while (el.parentElement && !el.getClientRects().length) el = el.parentElement;
      el = el.closest('section') || el;
    }
    if (TI.lenis) {
      if (immediate) TI.lenis.resize();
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
    /* vers une autre page : navigation native, sans délai. Le fondu entre les deux pages est celui
       du navigateur (@view-transition) ; l'ancienne page reste affichée jusqu'à ce que la nouvelle
       soit prête, donc jamais d'écran blanc. */
  });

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
     Micro-interactions : fill qui suit la souris, magnétique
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

    /* trois boutons seulement (premier écran, carte Signature, bande finale) : l'effet signale
       l'appel principal ; partout, il devenait un effet de démonstration. Retour sans rebond. */
    d.querySelectorAll('[data-magnetic]').forEach(function (el) {
      var xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      var yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect();
        xTo((e.clientX - (r.left + r.width / 2)) * 0.28);
        yTo((e.clientY - (r.top + r.height / 2)) * 0.28);
      });
      el.addEventListener('pointerleave', function () {
        gsap.to(el, { x: 0, y: 0, duration: 0.5, ease: 'power3.out', overwrite: 'auto' });
      });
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

  /* FAQ : quand le navigateur sait animer vers height:auto (interpolate-size, ::details-content),
     l'ouverture et la fermeture sont en CSS (main.css) ; GSAP ne sert plus que de repli. */
  var faqNatif = !!(w.CSS && CSS.supports && CSS.supports('interpolate-size: allow-keywords') && CSS.supports('selector(::details-content)'));
  function setupFaq() {
    d.querySelectorAll('[data-faq] details').forEach(function (det) {
      var sum = det.querySelector('summary');
      var body = det.querySelector('.faq-a');
      if (!sum || !body) return;
      if (faqNatif) { det.addEventListener('toggle', function () { setTimeout(softRefresh, 650); }); return; }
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
     Apparitions : titres découpés en lignes et blocs [data-reveal]
     Toutes les positions sont lues d'abord, en une passe, puis les états de départ sont écrits :
     lire puis écrire bloc après bloc forçait une mise en page complète de la page à chaque bloc
     (près de 2 s de blocage au chargement de l'accueil sur téléphone). Un titre n'est découpé
     en lignes qu'au moment où il entre à l'écran. Entrées courtes (0,6 à 0,7 s), sans rotation.
     --------------------------------------------------------- */
  function hautEcran() { return w.innerHeight || d.documentElement.clientHeight; }

  /* Après un saut (ancre, retour arrière, défilement rapide), un bloc déjà dépassé
     n'a pas croisé sa ligne de départ : v12.js (TI.rattrape) le signale, l'entrée est jouée. */
  function rattrape(el, tw) {
    if (TI.rattrape) TI.rattrape(el, function () { joue(el, tw); });
  }
  /* Bloc déjà bien entré (haut au-dessus de la mi-écran) ou dépassé quand son entrée se déclenche :
     c'est un saut, il est montré tout de suite au lieu de partir d'une opacité nulle. */
  function joue(el, tw) {
    if (TI.lache) TI.lache(el);
    if (el.getBoundingClientRect().top < hautEcran() * 0.5) tw.progress(1);
    else tw.play();
  }

  function setupReveals(mm) {
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      var vh = hautEcran(), splits = [];
      var titres = Array.prototype.slice.call(d.querySelectorAll('[data-split]:not([data-split="hero"])'));
      // Un enfant direct de [data-stagger] entre déjà par la cascade CSS (v12.js) : une seconde entrée
      // GSAP sur la même opacité relançait la transition CSS à chaque image, et le bloc restait
      // presque invisible plusieurs secondes (« Trois pièces », pièce 03, 390 px).
      var blocs = Array.prototype.slice.call(d.querySelectorAll('[data-reveal]')).filter(function (el) { return !el.parentElement.hasAttribute('data-stagger'); });

      /* 1. lectures : ce qui est déjà à l'écran (ou au-dessus) n'a pas d'entrée animée */
      var hT = titres.map(function (el) { return el.getBoundingClientRect().top; });
      var hB = TI.natif ? [] : blocs.map(function (el) { return el.getBoundingClientRect().top; });

      /* 2. écritures */
      titres.forEach(function (el, i) {
        if (hT[i] < vh) return;
        var fait = false;
        gsap.set(el, { opacity: 0 });
        function entre() {
          if (fait) return;
          fait = true;
          if (TI.lache) TI.lache(el);
          var saut = el.getBoundingClientRect().top < hautEcran() * 0.5;
          var s = saut ? null : splitLines(el);
          gsap.set(el, { opacity: 1 });
          if (!s) return;
          splits.push(s);
          gsap.fromTo(s.lines, { yPercent: 105 }, { yPercent: 0, duration: 0.7, ease: 'expo.out', stagger: 0.05, onComplete: function () { s.revert(); } });
        }
        ST.create({ trigger: el, start: 'top 88%', once: true, onEnter: entre });
        if (TI.rattrape) TI.rattrape(el, entre);
      });
      /* blocs : apparition native au défilement (main.css) quand le navigateur la connaît ; ici, le repli */
      if (!TI.natif) blocs.forEach(function (el, i) {
        if (hB[i] < vh) return;
        var tw = gsap.fromTo(el, { y: 16, opacity: 0 }, {
          y: 0, opacity: 1, duration: 0.6, ease: 'power3.out', paused: true,
          scrollTrigger: { trigger: el, start: 'top 90%', once: true, onEnter: function () { joue(el, tw); } }
        });
        rattrape(el, tw);
      });

      return function () {
        splits.forEach(function (s) { if (s && s.revert) s.revert(); });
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
  /* main.js est en defer, avant scroll.js : quand il s'exécute, les scènes de scroll.js et TI.stick n'existent pas encore.
     Si les polices sont déjà prêtes, startScenes partait avant eux et sautait des scènes (arrivée sur index.html#… au
     bureau, par intermittence : « TI.stick is not a function », hero non épinglé). Les scènes attendent donc la fin des
     scripts (DOMContentLoaded suit tous les scripts defer). */
  var scriptsPrets = d.readyState === 'complete';
  d.addEventListener('DOMContentLoaded', function () { scriptsPrets = true; });
  function apresScripts(fn) { if (scriptsPrets) fn(); else d.addEventListener('DOMContentLoaded', fn); }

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
      else apresScripts(startScenes);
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
   section dont le haut a passé 55 % de la hauteur d'écran ; il est posé sur <html data-theme>. La bascule est
   instantanée : le fondu des douze jetons de couleur repeignait toute la page à chaque image (5 images par
   seconde sur téléphone), alors que la section sombre a déjà son propre fond et que la barre repliée garde ses
   couleurs claires. Une ligne d'observation fine à 55 % de l'écran signale chaque passage : rien n'est lu au
   défilement. Sans JS, la page garde le ton écrit dans le HTML. */
(function () {
  var d = document, h = d.documentElement, w = window;
  var els = Array.prototype.slice.call(d.querySelectorAll('[data-tone]'));
  var meta = d.querySelector('meta[name="theme-color"]');
  if (!els.length || !('IntersectionObserver' in w)) return;
  var base = h.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  var passe = els.map(function () { return false; }), cur = null;
  function poser() {
    var t = base;
    for (var i = 0; i < els.length && passe[i]; i++) t = els[i].getAttribute('data-tone');
    if (t === cur) return;
    cur = t;
    if (t === 'dark') h.setAttribute('data-theme', 'dark'); else h.removeAttribute('data-theme');
    if (meta) meta.setAttribute('content', t === 'dark' ? '#0A0A0B' : '#FFFFFF');
  }
  /* une section a « passé la ligne » dès que son haut est au-dessus du bas de la ligne : c'est au moment
     où elle commence à la croiser (en descendant) ou cesse de la croiser par le bas (en remontant) que
     l'observateur se réveille */
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var k = els.indexOf(e.target);
      if (k > -1 && e.rootBounds) passe[k] = e.boundingClientRect.top < e.rootBounds.bottom;
    });
    poser();
  }, { rootMargin: '-55% 0px -44% 0px' });
  els.forEach(function (el) { io.observe(el); });
})();

/* Défilement des boutiques d'exemple (v11b, 12/12) : quand l'écran d'une boutique est visible aux trois quarts,
   la capture pleine page (assets/portfolio/<nom>-long-900.webp, chargée à ce moment-là) défile lentement dedans.
   L'image glisse par transform (aucun repeint à chaque image, contrairement à background-position).
   En pause dès que l'écran sort du champ, et une pastille pause permet de l'arrêter (v12.js, TI.pause).
   Rien si l'utilisateur demande moins de mouvement. */
(function () {
  var d = document, w = window, TI = w.TI || {};
  if (!('IntersectionObserver' in w) || (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
  var screens = [];
  [].forEach.call(d.querySelectorAll('.dev-screen img, .demo-scene .ds-desk img'), function (img) {
    var m = /portfolio\/(cran|gazouille|ysaure|ouvree|ondee)-accueil-desktop/.exec(img.getAttribute('src') || '');
    if (!m) return;
    var host = img.closest('.dev-screen, .ds-desk');
    if (host && !host.__long) { host.__long = m[1]; screens.push(host); }
  });
  if (!screens.length) return;
  function vivant(host) { host.__el.classList.toggle('is-on', !!host.__on); host.__el.classList.toggle('is-live', host.__on && !host.__pause); }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      var host = e.target, on = e.intersectionRatio >= 0.75;
      host.__on = on;
      if (on && !host.__el) {
        var el = d.createElement('span'); el.className = 'long'; el.setAttribute('aria-hidden', 'true');
        var im = new Image(); im.alt = ''; im.decoding = 'async';
        host.__el = el;
        im.onload = function () {
          el.appendChild(im); host.appendChild(el); host.__ready = true;
          var sec = host.closest('section'), ti = sec ? sec.querySelector('h2') : null;
          if (TI.pause) TI.pause(host, 'le défilement de la page' + (ti ? ' de ' + ti.textContent.trim() : ''), function (p) { host.__pause = p; vivant(host); });
          w.requestAnimationFrame(function () { vivant(host); });
        };
        im.src = 'assets/portfolio/' + host.__long + '-long-900.webp';
      }
      if (host.__ready) vivant(host);
    });
  }, { threshold: [0, 0.75, 1] });
  screens.forEach(function (s) { io.observe(s); });
})();
