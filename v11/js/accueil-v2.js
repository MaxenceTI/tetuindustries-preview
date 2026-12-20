/* =========================================================
   TETU Industries — accueil-v2.js
   Chargé seulement par accueil-v2.html et accueil-v2-sobre.html (fabriquées par
   outils-site/v12/accueil-v2.js). La variante est écrite sur <body data-v2="spectacle|sobre">.
   1. Premier écran : la maquette se redresse pendant qu'on quitte l'écran (inclinaison légère).
   2. Variante spectacle : sous 1024 px ou en mouvement réduit, les rails épinglés deviennent
      la galerie et la grille de la variante sobre (les scènes de scroll.js ne s'y accrochent pas,
      elles démarrent plus tard, une fois les polices prêtes).
   3. Portfolio en galerie (.prl) : le visiteur la fait glisser (doigt, souris, trackpad, flèches).
   4. Méthode en grille (.mrl) : les étapes apparaissent une fois, à l'entrée dans l'écran.
   5. Arrivée par un saut (ancre, retour arrière, défilement très rapide) : ce qui est déjà à l'écran
      ou au-dessus apparaît tout de suite, sans attendre son entrée animée (sinon un écran blanc).
   Aucun script inline (CSP). Rien ne bouge si l'utilisateur demande moins de mouvement.
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window;
  var mq = function (q) { return w.matchMedia && w.matchMedia(q).matches; };
  var reduce = mq('(prefers-reduced-motion: reduce)');
  var hasIO = 'IntersectionObserver' in w;
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };
  var variante = d.body.getAttribute('data-v2');

  /* 1. premier écran ------------------------------------------------------------------- */
  (function () {
    var hero = $('[data-hero]'), hb = $('[data-v2-browser]'), ph = $('[data-v2-phone]');
    if (!hero || !hb || reduce) return;
    var desk = w.matchMedia('(min-width: 900px)'), q = false;
    function upd() {
      q = false;
      var p = clamp(w.scrollY / (hero.offsetHeight * 0.7), 0, 1), r = 1 - p;
      if (desk.matches) {
        hb.style.transform = 'rotateY(' + (-8 * r).toFixed(2) + 'deg) rotateX(' + (4 * r).toFixed(2) + 'deg) scale(' + (1 + 0.03 * p).toFixed(3) + ')';
        if (ph) ph.style.transform = 'translateY(' + (-70 * p).toFixed(1) + 'px)';
      } else {
        hb.style.transform = 'rotateX(' + (5 * r).toFixed(2) + 'deg)';
        if (ph) ph.style.transform = 'translateY(' + (-28 * p).toFixed(1) + 'px)';
      }
    }
    function tick() { if (!q) { q = true; w.requestAnimationFrame(upd); } }
    w.addEventListener('scroll', tick, { passive: true });
    w.addEventListener('resize', tick);
    upd();
  })();

  /* 2. variante spectacle : pas de rail épinglé sous 1024 px ni en mouvement réduit ----- */
  if (variante === 'spectacle' && (reduce || mq('(max-width: 1023px)'))) {
    var pr = $('section.pr[data-work]'), mr = $('section.mr[data-method]');
    if (pr) { pr.removeAttribute('data-work'); pr.classList.remove('pr'); pr.classList.add('prl'); }
    if (mr) { mr.removeAttribute('data-method'); mr.classList.remove('mr'); mr.classList.add('mrl'); }
  }

  /* 3. portfolio en galerie ------------------------------------------------------------ */
  (function () {
    var sec = $('section.prl');
    if (!sec) return;
    var vp = $('[data-work-vp]', sec), track = $('[data-work-track]', sec);
    if (!vp || !track) return;
    var docks = $$('.pr-dock', sec), items = $$('.pr-dock, .pr-end', track);
    var counter = $('[data-work-n]', sec), bar = $('[data-work-bar]', sec);
    var pv = $('[data-work-prev]', sec), nx = $('[data-work-next]', sec);
    var active = -1, q = false;
    vp.tabIndex = 0;

    function centre(el) { return el.offsetLeft + el.offsetWidth / 2; }
    function etat() {
      q = false;
      var mid = vp.scrollLeft + vp.clientWidth / 2, best = 0, bd = Infinity;
      items.forEach(function (it, i) { var dd = Math.abs(centre(it) - mid); if (dd < bd) { bd = dd; best = i; } });
      var max = vp.scrollWidth - vp.clientWidth;
      if (pv) pv.disabled = vp.scrollLeft <= 2;
      if (nx) nx.disabled = vp.scrollLeft >= max - 2;
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? vp.scrollLeft / max : 1).toFixed(3) + ')';
      if (best === active) return;
      active = best;
      var n = Math.min(best, docks.length - 1);
      if (counter) counter.textContent = (n < 9 ? '0' : '') + (n + 1);
      docks.forEach(function (dk, k) { dk.classList.toggle('is-on', k === best); });
    }
    function tick() { if (!q) { q = true; w.requestAnimationFrame(etat); } }
    function aller(i) {
      var it = items[clamp(i, 0, items.length - 1)];
      vp.scrollTo({ left: centre(it) - vp.clientWidth / 2, behavior: reduce ? 'auto' : 'smooth' });
    }
    if (pv) pv.addEventListener('click', function () { aller(active - 1); });
    if (nx) nx.addEventListener('click', function () { aller(active + 1); });
    vp.addEventListener('keydown', function (e) {
      if (e.target !== vp) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); aller(active + 1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); aller(active - 1); }
    });
    vp.addEventListener('scroll', tick, { passive: true });
    w.addEventListener('resize', tick);

    /* glisser à la souris (le doigt et le trackpad font défiler nativement) */
    var x0 = 0, s0 = 0, tire = false, bouge = false;
    vp.addEventListener('pointerdown', function (e) {
      if (e.pointerType !== 'mouse' || e.button !== 0 || e.target.closest('a, button, video')) return;
      tire = true; bouge = false; x0 = e.clientX; s0 = vp.scrollLeft;
    });
    w.addEventListener('pointermove', function (e) {
      if (!tire) return;
      var dx = e.clientX - x0;
      if (!bouge && Math.abs(dx) > 6) { bouge = true; vp.classList.add('is-drag'); }
      if (bouge) { vp.scrollLeft = s0 - dx; e.preventDefault(); }
    });
    w.addEventListener('pointerup', function () {
      if (!tire) return;
      tire = false;
      if (!bouge) return;
      vp.classList.remove('is-drag');
      etat(); aller(active);
    });
    vp.addEventListener('dragstart', function (e) { e.preventDefault(); });

    /* les appareils se redressent la première fois qu'on les voit */
    if (hasIO && !reduce) {
      sec.setAttribute('data-v2-anim', '');
      var io = new IntersectionObserver(function (en) {
        en.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-vu'); io.unobserve(e.target); } });
      }, { threshold: 0.35 });
      docks.forEach(function (dk) { io.observe(dk); });
    }
    etat();
  })();

  /* 4. méthode en grille --------------------------------------------------------------- */
  (function () {
    var sec = $('section.mrl');
    if (!sec || !hasIO || reduce) return;
    var steps = $$('.mr-step', sec);
    steps.forEach(function (s, i) { s.style.setProperty('--k', i); });
    sec.setAttribute('data-v2-anim', '');
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      sec.classList.add('is-vu'); io.disconnect();
    }, { threshold: 0.15 });
    io.observe($('.mr-track', sec) || sec);
  })();

  /* 5. arrivée par un saut --------------------------------------------------------------
     Les entrées (data-reveal, data-split : main.js ; data-stagger : v12.js) partent quand l'élément
     entre dans l'écran. Après un saut de plus de 60 % de la hauteur d'écran en une image, celles qui
     sont déjà à l'écran ou au-dessus sont menées à leur fin d'un coup. */
  (function () {
    if (reduce) return;
    var last = w.scrollY, q = false;
    function fin(el) { if (w.gsap) w.gsap.getTweensOf(el).forEach(function (t) { t.progress(1); }); }
    function net() {
      q = false;
      var y = w.scrollY, h = w.innerHeight, saut = Math.abs(y - last) > h * 0.6;
      last = y;
      if (!saut) return;
      $$('[data-reveal], [data-split]').forEach(function (el) {
        if (el.getBoundingClientRect().top > h) return;
        fin(el);
        $$('*', el).forEach(fin);
      });
      $$('[data-stagger].has-stagger:not(.is-in)').forEach(function (el) {
        if (el.getBoundingClientRect().top < h) el.classList.add('v2-net', 'is-in');
      });
    }
    w.addEventListener('scroll', function () { if (!q) { q = true; w.requestAnimationFrame(net); } }, { passive: true });
  })();
})();
