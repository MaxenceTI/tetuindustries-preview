/* =========================================================
   TETU Industries : essai « fluide » (22/12/2026)
   Chargé après scroll.js, sans Lenis : le défilement est celui du navigateur.
   Les scènes sont inscrites dans TI.scenes par v12.js et scroll.js, puis lancées
   par main.js après le premier rendu. Ce fichier en remplace deux avant le lancement :
   - premier écran (v12.js) : épinglage ramené de 125 à 100 % d'écran, curseur déplacé
     en transform (et non plus par left/top, qui recalculaient la mise en page à chaque
     image), page produits qui monte en translation (et non plus en clip-path repeint) ;
   - « la boutique se monte » (scroll.js) : plus d'épinglage de 170 % d'écran sur
     ordinateur. Comme sur téléphone, le montage se joue seul quand la maquette est
     à l'écran, et « Revoir le montage » le rejoue.
   Rien d'autre ne change : les autres scènes, apparitions et cascades restent celles du site.
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window;
  var TI = (w.TI = w.TI || {});
  TI.scenes = TI.scenes || [];
  TI.fluide = true;

  /* la barre d'adresse du téléphone qui se replie ne relance plus tous les calculs */
  if (w.ScrollTrigger && w.ScrollTrigger.config) w.ScrollTrigger.config({ ignoreMobileResize: true });

  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  /* ---------- Rattrapage des apparitions, sans mesure au défilement ----------
     v12.js relisait la position de chaque bloc en attente toutes les 120 ms pendant le défilement
     (getBoundingClientRect après les écritures de GSAP) : sur téléphone, 2,2 s de calcul forcé
     de la mise en page sur les 9 000 premiers pixels de l'accueil. Même règle ici (le bloc est
     montré dès que son haut passe 94 % de l'écran, ou s'il a été sauté), mais c'est un
     IntersectionObserver qui la vérifie, hors du fil du défilement. */
  if ('IntersectionObserver' in w && TI.rattrape && TI.lache) {
    var ancienLache = TI.lache, suivis = [], fns = [];
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var k = suivis.indexOf(e.target);
        if (k < 0) return;
        var bas = e.rootBounds ? e.rootBounds.bottom : w.innerHeight * 0.94;
        if (!e.isIntersecting && e.boundingClientRect.top >= bas) return;
        var fn = fns[k];
        suivis.splice(k, 1); fns.splice(k, 1); io.unobserve(e.target);
        fn(e.target);
      });
    }, { rootMargin: '0px 0px -6% 0px' });
    TI.rattrape = function (el, fn) { if (suivis.indexOf(el) > -1) return; suivis.push(el); fns.push(fn); io.observe(el); };
    TI.lache = function (el) { var k = suivis.indexOf(el); if (k > -1) { suivis.splice(k, 1); fns.splice(k, 1); io.unobserve(el); } };
    /* les cascades déjà inscrites par v12.js passent sur le nouvel observateur */
    $$('.has-stagger').forEach(function (el) {
      if (el.classList.contains('is-in')) return;
      ancienLache(el);
      TI.rattrape(el, function () { el.classList.add('is-in'); });
    });
  }
  function remplace(marque, fn) {
    for (var i = 0; i < TI.scenes.length; i++) {
      if (String(TI.scenes[i]).indexOf(marque) > -1) { TI.scenes[i] = fn; return true; }
    }
    if (w.console) console.warn('[essai-fluide] scène introuvable : ' + marque);
    return false;
  }

  var DESK = '(min-width: 900px) and (prefers-reduced-motion: no-preference)';
  var MOB = '(max-width: 899px) and (prefers-reduced-motion: no-preference)';
  var HERO_PIN = 1; /* en écrans ; 1,25 sur le site actuel. Copie de la hauteur dans essai-fluide.css */

  /* ---------- Premier écran ---------- */
  remplace("'[data-hero2]'", function (mm) {
    var sec = $('[data-hero2]');
    if (!sec || !w.gsap) return;
    var gsap = w.gsap;
    var pin = $('.hero2-pin', sec), copy = $('.hero2-copy', sec);
    var c = $('[data-hs-c]', sec), l = $('[data-hs-l]', sec), r = $('[data-hs-r]', sec);
    var next = $('[data-hs-next]', sec), cursor = $('[data-hs-cursor]', sec);
    if (!pin || !copy || !c) return;

    mm.add(MOB, function () {
      var st = { trigger: sec, start: 'top top', end: 'bottom top', scrub: true };
      if (l) gsap.fromTo(l, { xPercent: 0, rotation: -6 }, { xPercent: -42, rotation: -13, ease: 'none', scrollTrigger: st });
      if (r) gsap.fromTo(r, { xPercent: 0, rotation: 6 }, { xPercent: 42, rotation: 13, ease: 'none', scrollTrigger: st });
      gsap.fromTo(c, { y: 0 }, { y: -28, ease: 'none', scrollTrigger: st });
      return function () { gsap.set([l, r, c], { clearProps: 'all' }); };
    });

    mm.add(DESK, function () {
      sec.classList.add('is-live');
      /* la page produits attend sous le cadre (translation, plus de clip-path) : un chargement différé
         ne la verrait jamais entrer à l'écran, on la charge donc quand la scène démarre */
      if (next && next.loading === 'lazy') next.loading = 'eager';
      function y0() { return copy.offsetHeight - c.offsetTop; }
      /* positions du curseur en pixels de son cadre (mêmes repères en % que la scène d'origine) */
      function cx(f) { return function () { var o = cursor && cursor.offsetParent; return (o ? o.clientWidth : 0) * f; }; }
      function cy(f) { return function () { var o = cursor && cursor.offsetParent; return (o ? o.clientHeight : 0) * f; }; }
      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: TI.stick(pin, HERO_PIN), start: 'top top', end: '+=' + Math.round(HERO_PIN * 100) + '%', scrub: 0.6, invalidateOnRefresh: true }
      });
      tl.to(copy, { autoAlpha: 0, y: -70, duration: 0.2, ease: 'power1.in' }, 0)
        .fromTo(l, { xPercent: 0, rotation: -5, autoAlpha: 1 }, { xPercent: -135, rotation: -16, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, 0)
        .fromTo(r, { xPercent: 0, rotation: 5, autoAlpha: 1 }, { xPercent: 135, rotation: 16, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, 0)
        .fromTo(c, { y: y0, scale: 0.44 }, { y: 0, scale: 1, duration: 0.36, ease: 'power2.inOut' }, 0);
      if (cursor) {
        tl.fromTo(cursor, { autoAlpha: 0, x: cx(0.64), y: cy(0.36) }, { autoAlpha: 1, x: cx(0.136), y: cy(0.886), duration: 0.17, ease: 'power2.inOut' }, 0.38)
          .fromTo(cursor, { '--rip-o': 0, '--rip-s': 0.4, scale: 1 }, { '--rip-o': 1, '--rip-s': 1, scale: 0.86, duration: 0.03 }, 0.56)
          .to(cursor, { '--rip-o': 0, '--rip-s': 1.7, scale: 1, duration: 0.05 }, 0.59)
          .to(cursor, { x: cx(0.58), y: cy(0.66), duration: 0.14, ease: 'power2.inOut' }, 0.77);
      }
      if (next) tl.fromTo(next, { y: 0, yPercent: 101 }, { y: 0, yPercent: 0, duration: 0.17, ease: 'power3.inOut' }, 0.59);
      tl.to({}, { duration: 0.08 }, 0.92);
      return function () {
        sec.classList.remove('is-live');
        TI.unstick(pin);
        gsap.set([copy, l, r, c, next, cursor], { clearProps: 'all' });
      };
    });
  });

  /* ---------- La boutique se monte : jouée une fois à l'écran, sur tous les écrans ---------- */
  var JEU = { desk: 4.2, mob: 3.5 }; /* durée du montage, en secondes */
  remplace('BUILD_PIN', function (mm) {
    var build = $('[data-build]');
    if (!build || !w.gsap) return;
    var gsap = w.gsap;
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
    if (!urlTxt) return;
    var full = urlTxt.getAttribute('data-url') || urlTxt.textContent;
    var cotes = $$('[data-cote]', build);
    var labels = ['Barre d’adresse', 'En-tête', 'Titres', 'Photos', 'Grille de produits', 'Panier : prête à vendre'];

    mm.add({ desk: DESK, mob: MOB }, function (ctx) {
      var desk = ctx.conditions.desk;
      build.classList.add('is-scrubbed');
      var current = -1;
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
        steps.forEach(function (s, k) { s.classList.toggle('is-on', k <= i); s.classList.toggle('is-cur', k === i); });
        if (tag && labels[i]) tag.textContent = labels[i];
        cotes.forEach(function (c) { c.classList.toggle('is-on', +c.getAttribute('data-cote') === i - 1 || (i === 1 && c.getAttribute('data-cote') === '0')); });
      }

      var tl = gsap.timeline({ defaults: { ease: 'power3.out' }, onUpdate: sync });
      var typing = { n: 0 };
      urlTxt.textContent = '';
      tl.fromTo(blue, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'none' }, 0);
      tl.fromTo(tag, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, 0.1);

      pre = gsap.timeline({ defaults: { ease: 'power3.out' }, onUpdate: sync });
      pre.fromTo(L('top'), { yPercent: -8, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.7 }, 0.2);
      pre.fromTo(L('head'), { yPercent: -14, opacity: 0, scale: 1.04 }, { yPercent: 0, opacity: 1, scale: 1, duration: 0.8 }, 0.4);
      pre.fromTo(L('tag'), { y: -16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7 }, 0.7);
      pre.fromTo(typing, { n: 0 }, { n: full.length, duration: 0.6, ease: 'none', onUpdate: function () { urlTxt.textContent = full.slice(0, Math.round(typing.n)); } }, 0);

      tl.fromTo(L('title1'), { yPercent: 14, opacity: 0, rotation: -2 }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9 }, 0.8);
      tl.fromTo(L('title2'), { yPercent: 16, opacity: 0, rotation: 2 }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9 }, 1.05);
      tl.fromTo(L('photo1'), { scale: 0.55, opacity: 0, rotation: -3 }, { scale: 1, opacity: 1, rotation: 0, duration: 1.1, ease: 'expo.out' }, 2.2);
      tl.fromTo(L('photo2'), { scale: 0.55, opacity: 0, rotation: 3 }, { scale: 1, opacity: 1, rotation: 0, duration: 1.1, ease: 'expo.out' }, 2.45);
      tl.to(blue, { opacity: 0, duration: 0.6, ease: 'none' }, 3.1);
      tl.fromTo(page, { yPercent: 0 }, { yPercent: -50, duration: 1.6, ease: 'power2.inOut' }, 4.9);
      tl.fromTo(L('ctop'), { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8 }, 5.6);
      ['card1', 'card2', 'card3'].forEach(function (n, i) {
        tl.fromTo(L(n), { yPercent: 18, opacity: 0, rotation: i === 1 ? 0 : (i ? 3 : -3) }, { yPercent: 0, opacity: 1, rotation: 0, duration: 0.9, ease: 'back.out(1.4)' }, 6 + i * 0.18);
      });
      tl.fromTo(pointer, { opacity: 0, x: function () { return view.clientWidth * 0.72; }, y: function () { return view.clientHeight * 0.96; } }, { opacity: 1, duration: 0.3, ease: 'none' }, 6.9);
      tl.to(pointer, { x: function () { return view.clientWidth * 0.2; }, y: function () { return view.clientHeight * 0.72; }, duration: 0.8, ease: 'power2.inOut' }, 7);
      tl.to(pointer, { scale: 0.78, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 7.85);
      tl.fromTo(cart, { xPercent: 105, x: 0 }, { xPercent: 0, x: 0, duration: 0.9, ease: 'expo.out' }, 8.05);
      tl.to(pointer, { x: function () { return view.clientWidth * 0.8; }, y: function () { return view.clientHeight * 0.66; }, duration: 0.8, ease: 'power2.inOut' }, 8.4);
      tl.to(pointer, { opacity: 0, duration: 0.3 }, 9.3);
      tl.to({}, { duration: 0.5 }, 9.6);

      preMarks = [debut(pre, typing) + pre.getTweensOf(typing)[0].duration() * 0.5 / full.length, debut(pre, L('head'))];
      marks = [debut(tl, L('title1')), debut(tl, L('photo1')), debut(tl, L('ctop')), debut(tl, cart)];

      /* les deux timelines bout à bout, jouées une fois quand la maquette est à l'écran */
      var revoir = d.createElement('button');
      var jeu = gsap.timeline({ paused: true, onComplete: function () { revoir.classList.add('is-on'); } });
      jeu.add(pre, 0).add(tl, pre.duration() - 0.2);
      jeu.timeScale(jeu.duration() / (desk ? JEU.desk : JEU.mob));
      jeu.progress(0);
      sync();
      revoir.type = 'button';
      revoir.className = 'build-revoir';
      revoir.innerHTML = '<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>Revoir le montage';
      revoir.addEventListener('click', function () { revoir.classList.remove('is-on'); jeu.restart(); });
      var stage = $('.build-stage', build);
      if (stage) stage.appendChild(revoir);
      var fig = $('[data-browser]', build) || stage || build;
      var st = w.ScrollTrigger.create({
        trigger: fig, start: desk ? 'center 62%' : 'bottom 86%', end: 'max', once: true,
        onEnter: function () { if (fig.getBoundingClientRect().bottom < 0) jeu.progress(1); else jeu.play(); }
      });

      return function () {
        st.kill(); jeu.kill();
        if (revoir.parentNode) revoir.parentNode.removeChild(revoir);
        build.classList.remove('is-scrubbed');
        urlTxt.textContent = full;
        steps.forEach(function (s) { s.classList.remove('is-on', 'is-cur'); });
        cotes.forEach(function (c) { c.classList.remove('is-on'); });
        if (bar) bar.style.transform = '';
        if (tag) tag.textContent = full;
      };
    });
  });
})();
