/* =========================================================
   Tetu Industries, refonte v12 (12/12/2026, soir)
   Progression de lecture, menu plein écran, hero en scène (on entre dans Perché),
   méthode à compteur, portfolio filtrable, pied de page.
   Chargé avant main.js : les scènes sont seulement inscrites ici, main.js les lance.
   Sans JS ou en mouvement réduit, tout reste lisible et statique.
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window, h = d.documentElement;
  var TI = (w.TI = w.TI || {});
  TI.scenes = TI.scenes || [];
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in w;
  function raf(fn) { var q = false; return function () { if (!q) { q = true; w.requestAnimationFrame(function () { q = false; fn(); }); } }; }

  function start() {
    /* ---------- Progression de lecture ---------- */
    var prog = $('.read-prog');
    if (prog) {
      var updProg = raf(function () {
        var max = h.scrollHeight - w.innerHeight;
        prog.style.setProperty('--read', max > 0 ? Math.min(1, w.scrollY / max).toFixed(4) : '0');
      });
      w.addEventListener('scroll', updProg, { passive: true });
      w.addEventListener('resize', updProg);
      updProg();
    }

    /* ---------- Menu : les vignettes ne se chargent qu'à la première ouverture ---------- */
    var mb = $('.menu-btn'), menu = $('#menu');
    if (mb && menu) mb.addEventListener('click', function () {
      $$('img[data-src]', menu).forEach(function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); });
    });

    /* ---------- Lien actif de la barre selon la section lue (accueil) ---------- */
    if (hasIO && d.body.classList.contains('page-home')) {
      var links = {};
      $$('.hd-links a').forEach(function (a) { var m = (a.getAttribute('href') || '').match(/#([\w-]+)$/); if (m) links[m[1]] = a; });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var a = links[e.target.id]; if (a) a.classList.toggle('is-here', e.isIntersecting); });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(links).forEach(function (id) { var s = d.getElementById(id); if (s) io.observe(s); });
    }

    /* ---------- Méthode : étape active, compteur, icônes qui se dessinent ---------- */
    (function () {
      var sec = $('[data-meth]'); if (!sec) return;
      var steps = $$('[data-mstep]', sec), strip = $('[data-meth-n]', sec), name = $('[data-meth-name]', sec), bar = $('[data-meth-bar]', sec);
      if (!steps.length) return;
      sec.classList.add('is-live');
      var cur = -1, near = !hasIO;
      function set(i) {
        if (i === cur) return; cur = i;
        steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
        if (strip) strip.style.transform = 'translateY(' + (-i * 100 / steps.length).toFixed(3) + '%)';
        if (name) name.textContent = steps[i].getAttribute('data-name');
        if (bar) bar.style.setProperty('--p', ((i + 1) / steps.length).toFixed(4));
      }
      var calc = raf(function () {
        if (!near) return;
        var mid = w.innerHeight * 0.5, best = 0, bd = 1e9;
        steps.forEach(function (s, k) { var r = s.getBoundingClientRect(), dist = Math.abs((r.top + r.bottom) / 2 - mid); if (dist < bd) { bd = dist; best = k; } });
        set(best);
      });
      set(0);
      w.addEventListener('scroll', calc, { passive: true });
      if (hasIO) {
        new IntersectionObserver(function (e) { near = e[0].isIntersecting; if (near) calc(); }, { rootMargin: '20% 0px' }).observe(sec);
        var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-seen'); seen.unobserve(e.target); } }); }, { threshold: 0.45 });
        steps.forEach(function (s) { seen.observe(s); });
      } else steps.forEach(function (s) { s.classList.add('is-seen'); });
    })();

    /* ---------- Portfolio : filtres par type de boutique, page qui défile dans la carte ---------- */
    $$('[data-pf]').forEach(function (sec) {
      var btns = $$('[data-pf-f]', sec), cards = $$('[data-pf-card]', sec), grid = $('[data-pf-grid]', sec);
      function apply(t) {
        var n = 0;
        cards.forEach(function (c) {
          var ok = t === '*' || (' ' + c.getAttribute('data-types') + ' ').indexOf(' ' + t + ' ') > -1;
          c.hidden = !ok; if (ok) n++;
        });
        if (grid) { if (t === '*') grid.removeAttribute('data-n'); else grid.setAttribute('data-n', n); }
      }
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          var t = b.getAttribute('data-pf-f');
          btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          if (d.startViewTransition && !reduce) d.startViewTransition(function () { apply(t); }); else apply(t);
          w.setTimeout(function () { if (w.ScrollTrigger) w.ScrollTrigger.refresh(); }, 700);
        });
      });
      /* Écrans tactiles : la page défile dans la carte quand elle est bien visible */
      if (hasIO && !reduce && w.matchMedia('(hover: none)').matches) {
        var auto = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('is-auto', e.isIntersecting); }); }, { threshold: 0.85 });
        cards.forEach(function (c) { auto.observe(c); });
      }
    });

    /* ---------- Pied de page : le nom monte en entier quand il arrive ---------- */
    var word = $('[data-foot-word]');
    if (word && hasIO && !reduce) {
      word.classList.add('is-wait');
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { word.classList.remove('is-wait'); o.disconnect(); } }, { threshold: 0.35 }).observe(word);
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();

  /* ---------------------------------------------------------
     ACCUEIL : hero en scène. Les trois boutiques arrivent en éventail ; au défilement,
     celle du centre (Perché, en ligne) grandit jusqu'à remplir l'écran, un curseur
     clique sur « Entrer côté chat » et la page produits arrive. Ordinateur seulement.
     --------------------------------------------------------- */
  TI.scenes.push(function (mm) {
    var sec = $('[data-hero2]');
    if (!sec || !w.gsap) return;
    var gsap = w.gsap;
    var pin = $('.hero2-pin', sec), copy = $('.hero2-copy', sec);
    var c = $('[data-hs-c]', sec), l = $('[data-hs-l]', sec), r = $('[data-hs-r]', sec);
    var next = $('[data-hs-next]', sec), cursor = $('[data-hs-cursor]', sec), tag = $('[data-hs-tag]', sec);
    if (!pin || !copy || !c) return;

    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
      sec.classList.add('is-live');
      function y0() { return copy.offsetHeight - c.offsetTop; }
      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: TI.stick(pin, 1.9), start: 'top top', end: '+=190%', scrub: 0.5, invalidateOnRefresh: true }
      });
      tl.to(copy, { autoAlpha: 0, y: -70, duration: 0.2, ease: 'power1.in' }, 0)
        .fromTo(l, { xPercent: 0, rotation: -5, autoAlpha: 1 }, { xPercent: -135, rotation: -16, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, 0)
        .fromTo(r, { xPercent: 0, rotation: 5, autoAlpha: 1 }, { xPercent: 135, rotation: 16, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, 0)
        .fromTo(c, { y: y0, scale: 0.44 }, { y: 0, scale: 1, duration: 0.36, ease: 'power2.inOut' }, 0)
        .fromTo(tag, { autoAlpha: 0, yPercent: 60 }, { autoAlpha: 1, yPercent: 0, duration: 0.06, ease: 'power2.out' }, 0.36)
        .fromTo(cursor, { autoAlpha: 0, left: '64%', top: '36%' }, { autoAlpha: 1, left: '13.6%', top: '88.6%', duration: 0.17, ease: 'power2.inOut' }, 0.38)
        .fromTo(cursor, { '--rip-o': 0, '--rip-s': 0.4, scale: 1 }, { '--rip-o': 1, '--rip-s': 1, scale: 0.86, duration: 0.03 }, 0.56)
        .to(cursor, { '--rip-o': 0, '--rip-s': 1.7, scale: 1, duration: 0.05 }, 0.59)
        .fromTo(next, { clipPath: 'inset(100% 0% 0% 0%)' }, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.17, ease: 'power3.inOut' }, 0.59)
        .to(cursor, { left: '58%', top: '66%', duration: 0.14, ease: 'power2.inOut' }, 0.77)
        .to({}, { duration: 0.08 }, 0.92);
      return function () {
        sec.classList.remove('is-live');
        TI.unstick(pin);
        gsap.set([copy, l, r, c, next, cursor, tag], { clearProps: 'all' });
      };
    });
  });
})();
