/* =========================================================
   TETU Industries v7a — scroll.js : scènes par page
   Chaque scène est enregistrée dans TI.scenes et reçoit gsap.matchMedia().
   Conditions : desk = ≥900px sans reduced-motion, mob = <900px sans reduced-motion.
   En reduced-motion, aucune scène n'est créée : le HTML/CSS est déjà l'état final.
   ========================================================= */
(function () {
  'use strict';
  var d = document;
  var w = window;
  var TI = (w.TI = w.TI || {});
  TI.scenes = TI.scenes || [];

  var MQ = {
    desk: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
    mob: '(max-width: 899px) and (prefers-reduced-motion: no-preference)'
  };
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  function $(sel, root) { return (root || d).querySelector(sel); }
  function $$(sel, root) { return Array.prototype.slice.call((root || d).querySelectorAll(sel)); }

  /* Passe 2 (27/11) : pins en position:sticky au lieu de pin:true (supprime le CLS des pin-spacers).
     La section parente reçoit la hauteur viewport + distance de scrub ; l'enfant colle en haut. */
  TI.stick = function (el, dist) {
    var sec = el.parentElement;
    sec.style.height = 'calc(100vh + ' + Math.round(dist * 100) + 'vh)';
    sec.style.height = 'calc(100svh + ' + Math.round(dist * 100) + 'vh)';
    el.style.position = 'sticky'; el.style.top = '0px';
    return el;
  };
  TI.unstick = function (el) { el.parentElement.style.height = ''; el.style.position = ''; el.style.top = ''; };

  /* ---------------------------------------------------------
     ACCUEIL — Navigateurs qui se redressent au défilement
     - [data-build] [data-browser] : le navigateur de la scène 1 se redresse à son approche ;
     - [data-hero] [data-hero-browser] : la maquette du premier écran (essai-hero.html) se redresse
       pendant qu'on quitte le premier écran, le téléphone [data-hero-phone] remonte plus vite (parallaxe).
     L'inclinaison de départ est aussi écrite dans essai-animations.css : rien ne saute quand la scène démarre.
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var build = $('[data-build]');
    var browser = build ? $('[data-browser]', build) : null;
    var hero = $('[data-hero]');
    var hb = hero ? $('[data-hero-browser]', hero) : null;
    var phone = hero ? $('[data-hero-phone]', hero) : null;
    if (!browser && !hb) return;

    mm.add(MQ, function (ctx) {
      var desk = ctx.conditions.desk;
      if (browser) gsap.fromTo(browser,
        { rotationX: desk ? 28 : 12, y: desk ? 70 : 24, scale: desk ? 0.86 : 0.95 },
        { rotationX: 0, y: 0, scale: 1, ease: 'none',
          scrollTrigger: { trigger: build, start: 'top bottom', end: 'top top', scrub: true } });
      if (!hb) return;
      var st = { trigger: hero, start: 'top top', end: '70% top', scrub: true };
      gsap.fromTo(hb, { rotationY: desk ? -16 : 0, rotationX: desk ? 7 : 10, rotationZ: desk ? 1 : 0, scale: 1 },
        { rotationY: 0, rotationX: 0, rotationZ: 0, scale: desk ? 1.04 : 1, ease: 'none', scrollTrigger: st });
      if (phone) gsap.fromTo(phone, { y: 0 }, { y: desk ? -110 : -36, ease: 'none', scrollTrigger: st });
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — Scène 1 : la boutique s'assemble
     0712 (retour Max, Perché moins dominant) : épinglage réduit d'environ 40 %
     (desktop 280 → 170 vh, mobile 190 → 115 vh). Copie des hauteurs dans #critical-css (index.html).
     --------------------------------------------------------- */
  var BUILD_PIN = { desk: 1.7, mob: 1.15 };
  TI.scenes.push(function (mm) {
    var build = $('[data-build]');
    if (!build) return;
    var pinEl = $('.build-pin', build);
    var view = $('.br-view', build);
    var page = $('[data-page]', build);
    var cart = $('[data-cart]', build);
    var pointer = $('[data-pointer]', build);
    var tag = $('[data-tag]', build);
    var urlTxt = $('.br-url-txt', build);
    var blue = $('.br-blue', build);
    var bar = $('[data-build-bar]', build);
    var steps = $$('[data-step]', build);
    var L = function (n) { return $('[data-l="' + n + '"]', build); };
    var full = urlTxt.getAttribute('data-url') || urlTxt.textContent;
    var cotes = $$('[data-cote]', build);
    var labels = ['Barre d’adresse', 'En-tête', 'Titres', 'Photos', 'Grille de produits', 'Panier : prête à vendre'];

    mm.add(MQ, function (ctx) {
      var desk = ctx.conditions.desk;
      build.classList.add('is-scrubbed');
      var current = -1;

      /* le cadre collant a la hauteur de son contenu (styles.css) : on le centre dans l écran
         en ajoutant la moitié du blanc au-dessus. Une fois lâché, la suite vient juste sous la légende. */
      function centre() {
        pinEl.style.removeProperty('--build-pad');
        var libre = w.innerHeight - pinEl.offsetHeight;
        if (libre > 1) pinEl.style.setProperty('--build-pad', Math.round(libre / 2) + 'px');
      }
      centre();
      if (w.ScrollTrigger) w.ScrollTrigger.addEventListener('refreshInit', centre);

      /* une étape s'allume quand son élément commence à apparaître dans la maquette. On lit l'heure des
         deux timelines (pas la progression du défilement) : avec le lissage scrub, l'animation suit le
         défilement avec un temps de retard, et l'étape s'allumait avant que son élément ne soit là.
         Barre d'adresse et en-tête : timeline d'approche (pre) ; titres, photos, fiche, panier : tl. */
      var pre, preMarks = [], marks = [];
      function sync() {
        if (!pre || !marks.length) return;
        var i = -1, a = pre.time(), b = tl.time();
        for (var k = 0; k < preMarks.length; k++) if (a > preMarks[k]) i = k;
        for (k = 0; k < marks.length; k++) if (b > marks[k]) i = preMarks.length + k;
        setStep(i);
        if (bar) bar.style.transform = 'scaleX(' + tl.progress().toFixed(3) + ')';
      }
      function debut(t, el) { return t.getTweensOf(el)[0].startTime(); }

      function setStep(i) {
        if (i === current) return;
        current = i;
        steps.forEach(function (s, k) {
          s.classList.toggle('is-on', k <= i);
          s.classList.toggle('is-cur', k === i);
        });
        if (tag && labels[i]) tag.textContent = labels[i];
        cotes.forEach(function (c) { c.classList.toggle('is-on', +c.getAttribute('data-cote') === i - 1 || (i === 1 && c.getAttribute('data-cote') === '0')); });
      }

      var tl = gsap.timeline({
        defaults: { ease: 'power3.out' },
        onUpdate: sync,
        scrollTrigger: {
          trigger: TI.stick(pinEl, desk ? BUILD_PIN.desk : BUILD_PIN.mob), pin: false, start: 'top top',
          end: '+=' + Math.round((desk ? BUILD_PIN.desk : BUILD_PIN.mob) * 100) + '%',
          scrub: 1, anticipatePin: 1, invalidateOnRefresh: true
        }
      });

      // 0 — plan + barre d'adresse tapée
      var typing = { n: 0 };
      urlTxt.textContent = '';
      tl.fromTo(blue, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0);
      tl.fromTo(tag, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);

      // 1 — en-tête : joué à l'approche de la scène (le cadre n'est jamais vide quand il colle)
      pre = gsap.timeline({ defaults: { ease: 'power3.out' }, onUpdate: sync, scrollTrigger: { trigger: build, start: 'top 85%', end: 'top 5%', scrub: 1 } });
      pre.fromTo(L('top'), { yPercent: -8, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7 }, 0.2);
      pre.fromTo(L('head'), { yPercent: -14, opacity: 0, scale: 1.04 }, { yPercent: 0, opacity: 1, scale: 1, duration: 0.8 }, 0.4);
      pre.fromTo(L('tag'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.7);

      pre.fromTo(typing, { n: 0 }, {
        n: full.length, duration: 0.6, ease: 'none',
        onUpdate: function () { urlTxt.textContent = full.slice(0, Math.round(typing.n)); }
      }, 0);

      // 2 — titres
      tl.fromTo(L('title1'), { yPercent: 14, opacity: 0, rotation: -2 }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9 }, 0.8);
      tl.fromTo(L('title2'), { yPercent: 16, opacity: 0, rotation: 2 }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9 }, 1.05);

      // 3 — photos qui poussent derrière les titres
      tl.fromTo(L('photo1'), { scale: 0.55, opacity: 0, rotation: -3 }, { scale: 1, opacity: 1, rotation: 0, duration: 1.1, ease: 'expo.out' }, 2.2);
      tl.fromTo(L('photo2'), { scale: 0.55, opacity: 0, rotation: 3 }, { scale: 1, opacity: 1, rotation: 0, duration: 1.1, ease: 'expo.out' }, 2.45);
      tl.to(blue, { opacity: 0, duration: 0.6, ease: 'none' }, 3.1);

      // 4 — la page défile, la grille arrive
      tl.fromTo(page, { yPercent: 0 }, { yPercent: -50, duration: 1.6, ease: 'power2.inOut' }, 4.9);
      tl.fromTo(L('ctop'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8 }, 5.6);
      ['card1', 'card2', 'card3'].forEach(function (n, i) {
        tl.fromTo(L(n), { yPercent: 18, opacity: 0, rotation: i === 1 ? 0 : (i ? 3 : -3) }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.4)' }, 6 + i * 0.18);
      });

      // 5 — pointeur, clic, panier
      tl.fromTo(pointer,
        { opacity: 0, x: function () { return view.clientWidth * 0.72; }, y: function () { return view.clientHeight * 0.96; } },
        { opacity: 1, duration: 0.3, ease: 'none' }, 6.9);
      tl.to(pointer, { x: function () { return view.clientWidth * 0.2; }, y: function () { return view.clientHeight * 0.72; }, duration: 0.8, ease: 'power2.inOut' }, 7);
      tl.to(pointer, { scale: 0.78, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 7.85);
      tl.fromTo(cart, { xPercent: 105, x: 0 }, { xPercent: 0, x: 0, duration: 0.9, ease: 'expo.out' }, 8.05);
      tl.to(pointer, { x: function () { return view.clientWidth * 0.8; }, y: function () { return view.clientHeight * 0.66; }, duration: 0.8, ease: 'power2.inOut' }, 8.4);
      tl.to(pointer, { opacity: 0, duration: 0.3 }, 9.3);
      tl.to({}, { duration: 0.5 }, 9.6);

      // 01 barre d'adresse (frappe), 02 en-tête ; 03 titres, 04 photos, 05 fiche (haut de la page produits), 06 panier
      // (la barre d adresse s allume avec la première lettre frappée, pas au départ de la frappe)
      preMarks = [debut(pre, typing) + pre.getTweensOf(typing)[0].duration() * 0.5 / full.length, debut(pre, L('head'))];
      marks = [debut(tl, L('title1')), debut(tl, L('photo1')), debut(tl, L('ctop')), debut(tl, cart)];
      sync();

      return function () {
        build.classList.remove('is-scrubbed');
        if (w.ScrollTrigger) w.ScrollTrigger.removeEventListener('refreshInit', centre);
        pinEl.style.removeProperty('--build-pad');
        urlTxt.textContent = full;
        steps.forEach(function (s) { s.classList.remove('is-on', 'is-cur'); });
        cotes.forEach(function (c) { c.classList.remove('is-on'); });
        if (bar) bar.style.transform = '';
        if (tag) tag.textContent = full;
      };
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — Couches : qui fait quoi (0712)
     Plus d'épinglage ni de pile de plans 3D. Les intitulés et textes restent à opacité 1
     en permanence : seuls bougent le filet de progression et l'image à l'intérieur de chaque
     vignette (cadre en overflow:hidden, dans sa propre cellule : aucun recouvrement du texte).
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var sec = $('[data-layers]');
    if (!sec) return;
    var list = $('[data-layer-list]', sec);
    var rows = $$('[data-layer]', sec);
    var rail = $('[data-layer-rail]', sec);

    mm.add(MQ, function () {
      sec.classList.add('is-live');
      rows.forEach(function (row) {
        var img = $('.ly-thumb img', row);
        if (img) gsap.fromTo(img, { scale: 1.14, yPercent: 4 }, {
          scale: 1, yPercent: 0, ease: 'none',
          scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom 45%', scrub: true }
        });
        ScrollTrigger.create({ trigger: row, start: 'top 62%', end: 'bottom 38%', toggleClass: { targets: row, className: 'is-on' } });
      });
      if (rail && list) gsap.fromTo(rail, { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: list, start: 'top 62%', end: 'bottom 62%', scrub: true }
      });

      return function () {
        sec.classList.remove('is-live');
        rows.forEach(function (r) { r.classList.remove('is-on'); });
      };
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — Scène 3 : méthode en rail horizontal (essai-methode.html)
     Ordinateur : la section colle 220 vh, les six cartes défilent latéralement, le filet se remplit,
     le point glisse et chaque carte s'allume quand il atteint son bord ; l'étape courante est nommée en tête.
     Le point glisse par transform (et non par left) : aucun recalcul de mise en page à chaque image, aucun
     décalage compté dans le CLS ; les mesures du filet sont prises une fois, puis à chaque rafraîchissement.
     Téléphone : liste verticale, le filet descend le long des cartes et les allume une à une.
     Mouvement réduit ou sans JS : liste lisible, toutes les cartes allumées (état final écrit en CSS).
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var sec = $('[data-method]');
    if (!sec) return;
    var pinEl = $('[data-method-pin]', sec);
    var vp = $('[data-method-vp]', sec);
    var track = $('[data-method-track]', sec);
    var rail = $('[data-method-rail]', sec);
    var dot = $('[data-method-dot]', sec);
    var num = $('[data-method-n]', sec);
    var name = $('[data-method-name]', sec);
    var stepEls = $$('[data-method-step]', sec);
    if (!pinEl || !vp || !track || !stepEls.length) return;

    var cur = -1;
    function setCur(i) {
      if (i === cur) return;
      cur = i;
      stepEls.forEach(function (s, k) { s.classList.toggle('is-cur', k === i); });
      if (num) num.textContent = (i < 9 ? '0' : '') + (i + 1);
      if (name) name.textContent = stepEls[i].getAttribute('data-name') || '';
    }
    function reset() {
      stepEls.forEach(function (s) { s.classList.remove('is-on', 'is-cur'); });
      if (rail) rail.style.transform = '';
      if (dot) { dot.style.opacity = ''; dot.style.transform = ''; }
      cur = -1; setCur(0);
    }

    mm.add({ desk: MQ.desk }, function () {
      sec.classList.add('is-scrubbed');
      /* comme la Construction : le cadre collant a la hauteur de son contenu (essai-animations.css),
         la moitié du blanc de l écran passe au-dessus de l en-tête (--mr-pad). Une fois lâché,
         la suite vient juste sous les cartes au lieu de 100 svh moins le contenu plus bas. */
      function centre() {
        pinEl.style.removeProperty('--mr-pad');
        var libre = w.innerHeight - pinEl.offsetHeight;
        if (libre > 1) pinEl.style.setProperty('--mr-pad', Math.round(libre / 2) + 'px');
      }
      centre();
      if (w.ScrollTrigger) w.ScrollTrigger.addEventListener('refreshInit', centre);
      var lefts = [], railX = 0, railW = 0, span = 0;
      function cache() {
        lefts = stepEls.map(function (s) { return s.offsetLeft; });
        var r = rail ? rail.parentNode : null;
        railX = r ? r.offsetLeft : 0; railW = r ? r.offsetWidth : 0;
        span = dist();
      }
      function dist() { return Math.max(0, track.scrollWidth - vp.clientWidth); }
      cache();

      gsap.fromTo(track, { x: 0 }, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: TI.stick(pinEl, 2.2), pin: false, start: 'top top', end: '+=220%',
          scrub: 0.8, invalidateOnRefresh: true, onRefresh: cache,
          onUpdate: function (self) { if (rail) rail.style.transform = 'scaleX(' + self.progress.toFixed(3) + ')'; }
        },
        onUpdate: function () {
          var x = gsap.getProperty(track, 'x');
          var p = span ? -x / span : 0;
          var dotX = rail ? railX + p * railW : vp.clientWidth * 0.62;
          var last = 0;
          if (dot) { dot.style.opacity = 1; dot.style.transform = 'translateX(' + (p * railW).toFixed(1) + 'px)'; }
          // une carte s'allume quand le point atteint son bord gauche
          stepEls.forEach(function (s, i) {
            var on = lefts[i] + x <= dotX + 1;
            s.classList.toggle('is-on', on);
            if (on) last = i;
          });
          setCur(last);
        }
      });

      return function () {
        sec.classList.remove('is-scrubbed');
        if (w.ScrollTrigger) w.ScrollTrigger.removeEventListener('refreshInit', centre);
        pinEl.style.removeProperty('--mr-pad');
        TI.unstick(pinEl);
        gsap.set(track, { clearProps: 'transform' });
        reset();
      };
    });

    mm.add({ mob: MQ.mob }, function () {
      sec.classList.add('is-live');
      if (rail) gsap.fromTo(rail, { scaleY: 0 }, {
        scaleY: 1, ease: 'none',
        scrollTrigger: { trigger: track, start: 'top 62%', end: 'bottom 62%', scrub: true }
      });
      stepEls.forEach(function (s, i) {
        ScrollTrigger.create({
          trigger: s, start: 'top 62%',
          onEnter: function () { s.classList.add('is-on'); setCur(i); },
          onLeaveBack: function () { s.classList.remove('is-on'); setCur(Math.max(0, i - 1)); }
        });
      });
      return function () {
        sec.classList.remove('is-live');
        if (rail) gsap.set(rail, { clearProps: 'transform' });
        reset();
      };
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — Scène 4 : portfolio en rail de devices 3D (essai-portfolio.html)
     Ordinateur : la section colle (60 vh par projet), les projets défilent latéralement ; chaque
     ordinateur pivote en approchant du centre, son téléphone se soulève, la page de la boutique
     défile dans l'écran et un halo prend la couleur du projet. Compteur, boutons et flèches du
     clavier mènent d'un projet à l'autre ; un lien qui prend le focus amène son projet au centre.
     Téléphone, mouvement réduit ou sans JS : liste verticale (aucun défilement horizontal).
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var sec = $('[data-work]');
    if (!sec) return;
    var pinEl = $('[data-work-pin]', sec);
    var vp = $('[data-work-vp]', sec);
    var track = $('[data-work-track]', sec);
    var docks = $$('[data-dock]', sec);
    var counter = $('[data-work-n]', sec);
    var bar = $('[data-work-bar]', sec);
    var pv = $('[data-work-prev]', sec), nx = $('[data-work-next]', sec);
    if (!pinEl || !vp || !track || !docks.length) return;

    // halos de couleur par projet (décor), couleur lue dans --accent de chaque projet
    var glow = d.createElement('div');
    glow.className = 'pr-glow';
    glow.setAttribute('aria-hidden', 'true');
    docks.forEach(function (dk) {
      var i = d.createElement('i');
      i.style.setProperty('--c', getComputedStyle(dk).getPropertyValue('--accent').trim() || '#DB5540');
      glow.appendChild(i);
    });
    pinEl.insertBefore(glow, pinEl.firstChild);
    var glows = $$('i', glow);

    var go = null, active = -1;
    function setActive(best) {
      active = best;
      if (counter) counter.textContent = (best < 9 ? '0' : '') + (best + 1);
      glows.forEach(function (g, k) { g.classList.toggle('is-on', k === best); });
      docks.forEach(function (dk, k) { dk.classList.toggle('is-on', k === best); });
      if (pv) pv.disabled = best <= 0;
      if (nx) nx.disabled = best >= docks.length - 1;
    }
    function goTo(i) { if (go) go(clamp(i, 0, docks.length - 1)); }
    if (pv) pv.addEventListener('click', function () { goTo(active - 1); });
    if (nx) nx.addEventListener('click', function () { goTo(active + 1); });
    sec.addEventListener('keydown', function (e) {
      if (!go || (e.target !== vp && e.target !== pv && e.target !== nx)) return;
      var k = e.key;
      if (k === 'ArrowRight') { e.preventDefault(); goTo(active + 1); }
      else if (k === 'ArrowLeft') { e.preventDefault(); goTo(active - 1); }
      else if (k === 'Home') { e.preventDefault(); goTo(0); }
      else if (k === 'End') { e.preventDefault(); goTo(docks.length - 1); }
    });
    docks.forEach(function (dk, i) {
      dk.addEventListener('focusin', function () { if (go && i !== active) go(i, true); });
    });
    setActive(0);

    var PIN = Math.max(2.4, docks.length * 0.6);
    mm.add({ desk: MQ.desk }, function () {
      sec.classList.add('is-scrubbed');
      vp.tabIndex = 0;
      var offs = [], wds = [], travel = [];
      var setters = docks.map(function (dk) {
        var st = $('[data-dock-stage]', dk), ph = $('[data-dock-phone]', dk), meta = $('[data-dock-meta]', dk);
        var page = $('[data-dock-scroll]', dk);
        return {
          ry: gsap.quickSetter(st, 'rotationY', 'deg'),
          sc: gsap.quickSetter(st, 'scale'),
          py: ph ? gsap.quickSetter(ph, 'y', 'px') : null,
          mo: gsap.quickSetter(meta, 'opacity'),
          my: gsap.quickSetter(meta, 'y', 'px'),
          page: page,
          pg: page ? gsap.quickSetter(page, 'y', 'px') : null
        };
      });
      function cache() {
        offs = docks.map(function (dk) { return dk.offsetLeft; });
        wds = docks.map(function (dk) { return dk.offsetWidth; });
        // course de la page dans l'écran : au plus deux hauteurs d'écran
        travel = setters.map(function (s) {
          if (!s.page) return 0;
          var box = s.page.parentNode.clientHeight;
          return Math.max(0, Math.min(s.page.offsetHeight - box, box * 2));
        });
      }
      function dist() { return Math.max(0, track.scrollWidth - vp.clientWidth); }
      cache();

      function fx() {
        var x = gsap.getProperty(track, 'x');
        var vw = vp.clientWidth;
        var best = 0, bestD = 9;
        docks.forEach(function (dk, i) {
          var c = offs[i] + wds[i] * 0.42 + x;
          var dd = (c - vw / 2) / vw;
          var a = Math.min(Math.abs(dd), 1);
          var s = setters[i];
          s.ry(clamp(-dd * 48, -34, 34));
          s.sc(1 - a * 0.1);
          if (s.py) s.py(-(1 - a) * 14);
          s.mo(clamp(1.25 - a * 1.6, 0.8, 1));
          s.my(a * 24);
          if (s.pg) s.pg(-travel[i] * clamp((0.55 - dd) / 1.1, 0, 1));
          if (Math.abs(dd) < bestD) { bestD = Math.abs(dd); best = i; }
        });
        if (best !== active) setActive(best);
      }

      var tw = gsap.fromTo(track, { x: 0 }, {
        x: function () { return -dist(); }, ease: 'none',
        scrollTrigger: {
          trigger: TI.stick(pinEl, PIN), pin: false, start: 'top top', end: '+=' + Math.round(PIN * 100) + '%',
          scrub: 1, invalidateOnRefresh: true,
          onRefresh: function () { cache(); fx(); },
          onUpdate: function (self) { if (bar) bar.style.transform = 'scaleX(' + self.progress.toFixed(3) + ')'; }
        },
        onUpdate: fx
      });
      fx();
      go = function (i, instant) {
        var st = tw.scrollTrigger; if (!st) return;
        var p = clamp((offs[i] + wds[i] * 0.42 - vp.clientWidth / 2) / (dist() || 1), 0, 1);
        var y = st.start + p * (st.end - st.start);
        if (TI.lenis) TI.lenis.scrollTo(y, instant ? { immediate: true } : { duration: 0.9 });
        else w.scrollTo({ top: y, behavior: instant ? 'auto' : 'smooth' });
      };

      return function () {
        go = null;
        sec.classList.remove('is-scrubbed');
        vp.removeAttribute('tabindex');
        TI.unstick(pinEl);
        gsap.set(track, { clearProps: 'transform' });
        if (bar) bar.style.transform = '';
        docks.forEach(function (dk) {
          gsap.set($$('[data-dock-stage], [data-dock-phone], [data-dock-meta], [data-dock-scroll]', dk), { clearProps: 'transform,opacity' });
        });
        setActive(0);
      };
    });
  });

  /* ---------------------------------------------------------
     ACCUEIL — petits scrubs : bande de faits, carte Ma boutique
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var facts = $('.facts-grid');
    var mbBar = $('[data-mb-bar]');
    var band = $('.final-band');
    if (!facts && !mbBar && !band) return;
    mm.add(MQ, function () {
      if (facts) {
        gsap.fromTo($$('.fact', facts), { y: 50, opacity: 0 }, {
          y: 0, opacity: 1, duration: 1, ease: 'expo.out', stagger: 0.08,
          scrollTrigger: { trigger: facts, start: 'top 85%', once: true }
        });
      }
      if (mbBar) {
        gsap.fromTo(mbBar, { width: '0%' }, { width: '42%', duration: 1.6, ease: 'expo.out', scrollTrigger: { trigger: mbBar, start: 'top 85%', once: true } });
      }
      if (band) {
        // v11 : bandeau à plat (plus d'inclinaison), léger glissement horizontal seulement
        gsap.fromTo(band, { xPercent: 2.5 }, { xPercent: -2.5, ease: 'none', scrollTrigger: { trigger: band, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
    });
  });

  /* ---------------------------------------------------------
     PORTFOLIO — cas Perché : notes ↔ repères, devices au scroll
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var pins = $$('.annot-pin');
    pins.forEach(function (pin) {
      var id = (pin.getAttribute('href') || '').replace('#', '');
      var note = id && d.getElementById(id);
      if (!note) return;
      function on() { pin.classList.add('is-on'); note.classList.add('is-on'); }
      function off() { pin.classList.remove('is-on'); note.classList.remove('is-on'); }
      pin.addEventListener('pointerenter', on); pin.addEventListener('pointerleave', off);
      pin.addEventListener('focus', on); pin.addEventListener('blur', off);
      note.addEventListener('pointerenter', on); note.addEventListener('pointerleave', off);
    });

    var stage = $('[data-case-stage]');
    var demos = $$('[data-demo]');
    var shots = $$('[data-shot]');
    var planches = $$('[data-planche]');
    if (!stage && !demos.length) return;

    mm.add(MQ, function (ctx) {
      var desk = ctx.conditions.desk;
      if (stage) {
        var desk3d = $('.dev-desk', stage), phone = $('.dev-phone', stage);
        gsap.fromTo(desk3d, { rotationY: desk ? 16 : 6, rotationX: desk ? 8 : 3, transformPerspective: 1600 }, {
          rotationY: desk ? -6 : -2, rotationX: 0, transformPerspective: 1600, ease: 'none',
          scrollTrigger: { trigger: stage, start: 'top 85%', end: 'bottom 20%', scrub: true }
        });
        gsap.fromTo(phone, { y: desk ? 80 : 30 }, { y: desk ? -40 : -10, ease: 'none', scrollTrigger: { trigger: stage, start: 'top bottom', end: 'bottom top', scrub: true } });
      }
      shots.forEach(function (s, i) {
        gsap.fromTo(s, { rotationX: 14, y: 60, opacity: 0, transformPerspective: 1200 }, {
          rotationX: 0, y: 0, opacity: 1, transformPerspective: 1200, duration: 1.1, ease: 'expo.out', delay: i * 0.06,
          scrollTrigger: { trigger: s, start: 'top 90%', once: true }
        });
      });
      demos.forEach(function (dm) {
        var dsk = $('.ds-desk', dm), prd = $('.ds-prod', dm), mob = $('.ds-mob', dm), band = $('.demo-band', dm);
        var tl = gsap.timeline({ scrollTrigger: { trigger: dm, start: 'top bottom', end: 'bottom top', scrub: true } });
        /* 0712 (Gazouille « deux ailes collées ») : chaque figure a sa cellule de grille. Même translation
           verticale pour les trois, sans rotation ni profondeur : les écarts (≥ 24 px) restent constants. */
        var figs = [dsk, prd, mob].filter(Boolean);
        if (figs.length) tl.fromTo(figs, { y: desk ? 50 : 16 }, { y: desk ? -30 : -10, ease: 'none' }, 0);
        if (band) tl.fromTo(band, { xPercent: -6 }, { xPercent: 6, ease: 'none' }, 0);
      });
      planches.forEach(function (p) {
        var img = $('img', p);
        gsap.fromTo(img, { scale: 1.12, xPercent: 3 }, { scale: 1.02, xPercent: -3, ease: 'none', scrollTrigger: { trigger: p, start: 'top bottom', end: 'bottom top', scrub: true } });
      });
    });
  });

  /* ---------------------------------------------------------
     MA BOUTIQUE — onglets, validation (aperçu), scène pinnée
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var app = $('[data-mbp]');
    if (!app) return;
    var tabs = $$('[role="tab"]', app);
    var panels = $$('[role="tabpanel"]', app);
    var callouts = $$('[data-callout]');

    function select(i, focus) {
      tabs.forEach(function (t, k) {
        var on = k === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (panels[k]) panels[k].hidden = !on;
      });
      callouts.forEach(function (c, k) { c.classList.toggle('is-on', k === i); });
      if (focus && tabs[i]) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { select(i); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, j = -1;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') j = (i + 1) % n;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') j = (i - 1 + n) % n;
        else if (e.key === 'Home') j = 0;
        else if (e.key === 'End') j = n - 1;
        if (j > -1) { e.preventDefault(); select(j, true); }
      });
    });

    var vbtn = $('[data-validate]', app);
    var status = $('[data-validate-status]', app);
    if (vbtn && status) {
      vbtn.addEventListener('click', function () {
        var done = vbtn.getAttribute('aria-pressed') === 'true';
        vbtn.setAttribute('aria-pressed', done ? 'false' : 'true');
        status.textContent = done ? 'En attente de votre validation.' : 'Validée. Un e-mail de confirmation part vers vous et vers moi (aperçu de l’espace).';
        status.classList.toggle('ok', !done);
        if (TI.hasGsap && !TI.reduce) gsap.fromTo(status, { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.5, ease: 'expo.out' });
      });
    }

    var sceneEl = $('[data-mbp-scene]');
    if (!sceneEl) return;
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
      var stage = $('.mbp-stage', sceneEl);
      var last = -1;
      gsap.fromTo(stage, { rotationX: 10, scale: 0.94, transformPerspective: 1800 }, {
        rotationX: 0, scale: 1, transformPerspective: 1800, ease: 'none',
        scrollTrigger: { trigger: sceneEl, start: 'top bottom', end: 'top top', scrub: true }
      });
      ScrollTrigger.create({
        trigger: TI.stick(sceneEl, 2.2), pin: false, start: 'top top', end: '+=220%', scrub: true, anticipatePin: 1,
        onUpdate: function (self) {
          // ne jamais masquer un panneau qui contient le focus clavier
          if (app.contains(d.activeElement)) return;
          var i = clamp(Math.floor(self.progress * tabs.length), 0, tabs.length - 1);
          if (i !== last) { last = i; select(i); }
        }
      });
      return function () { select(0); };
    });
  });

  /* ---------------------------------------------------------
     RENDEZ-VOUS — grille de la semaine
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var week = $('[data-week]');
    if (!week) return;
    // desktop seulement : sur mobile, la carte est dans le premier écran (pas d'entrée masquée)
    mm.add(MQ.desk, function () {
      gsap.fromTo($$('.week-d', week), { y: 20, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.06, ease: 'expo.out', delay: 0.5 });
      gsap.fromTo($$('.rdv-item'), { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 1, stagger: 0.08, ease: 'expo.out', delay: 0.4 });
    });
  });

  /* ---------------------------------------------------------
     404 — navigateur qui flotte
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var b = $('[data-float]');
    if (!b) return;
    mm.add(MQ, function () {
      gsap.to(b, { y: -14, rotation: -1.5, duration: 2.6, ease: 'sine.inOut', yoyo: true, repeat: -1 });
    });
  });
})();
