/* =========================================================
   TETU Industries — essai-animations.js
   Chargé seulement par essai-hero.html, essai-portfolio.html et essai-methode.html.
   1. Défilé des boutiques dans la maquette du premier écran ([data-cycle]).
   2. Films des concepts dans le rail du portfolio ([data-pr-film]).
   Rien ne bouge si l'utilisateur demande moins de mouvement. Aucun script inline (CSP).
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window;
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in w;

  /* ---------------------------------------------------------
     1. Défilé du premier écran
     La première boutique (Perché) est celle du HTML : rien ne change avant 2,6 s, le premier rendu
     n'est pas touché. Ensuite une boutique toutes les 3,4 s : l'écran se recouvre de bas en haut,
     l'adresse, la légende et l'écran du téléphone suivent. Arrêt si le premier écran sort de la vue,
     si l'onglet est masqué ou si le visiteur appuie sur pause.
     --------------------------------------------------------- */
  (function () {
    var fig = d.querySelector('[data-cycle]');
    if (!fig || reduce) return;
    var items;
    try { items = JSON.parse(fig.getAttribute('data-items') || '[]'); } catch (e) { return; }
    if (!items || items.length < 2) return;
    var host = fig.closest('[data-hero]') || fig.parentNode;
    var view = fig.querySelector('[data-cycle-view]');
    var url = fig.querySelector('[data-cycle-url]');
    var cap = host.querySelector('[data-cycle-cap]');
    var mob = host.querySelector('[data-cycle-mob]');
    var pips = host.querySelector('[data-cycle-pips]');
    var btn = host.querySelector('[data-cycle-pause]');
    if (!view) return;
    host.classList.add('is-cycling');

    var i = 0, timer = 0, visible = true, paused = false, busy = false;

    function preload(n) { var a = new Image(); a.src = items[n].src; if (mob) { var b = new Image(); b.src = items[n].mob; } }
    function swapText(el, txt) {
      if (!el) return;
      el.classList.add('is-out');
      setTimeout(function () { el.textContent = txt; el.classList.remove('is-out'); }, 320);
    }
    function cover(box, src, alt, done) {
      var img = new Image();
      img.decoding = 'async';
      img.alt = alt;
      img.className = 'is-next';
      img.onload = function () {
        box.appendChild(img);
        w.requestAnimationFrame(function () { w.requestAnimationFrame(function () { img.classList.add('is-in'); }); });
        setTimeout(function () {
          var old = box.querySelectorAll('img');
          for (var k = 0; k < old.length - 1; k++) box.removeChild(old[k]);
          img.classList.remove('is-next', 'is-in');
          if (done) done();
        }, 1000);
      };
      img.onerror = function () { if (done) done(); };
      img.src = src;
    }
    function show(n) {
      if (busy) return;
      busy = true;
      var it = items[n];
      cover(view, it.src, it.alt, function () { i = n; busy = false; preload((n + 1) % items.length); });
      if (mob) cover(mob, it.mob, '');
      swapText(url, it.url);
      swapText(cap, it.cap);
      if (pips) [].forEach.call(pips.children, function (c, k) { c.classList.toggle('is-on', k === n); });
    }
    function tick() { if (visible && !paused && !d.hidden) show((i + 1) % items.length); }
    if (btn) {
      var label = btn.querySelector('.sr-only');
      btn.addEventListener('click', function () {
        paused = !paused;
        btn.setAttribute('aria-pressed', paused ? 'true' : 'false');
        if (label) label.textContent = paused ? 'Relancer le défilé des boutiques' : 'Mettre en pause le défilé des boutiques';
      });
    }
    if (hasIO) new IntersectionObserver(function (e) { visible = e[0].isIntersecting; }, { threshold: 0.25 }).observe(fig);
    setTimeout(function () { preload(1); timer = setInterval(tick, 3400); }, 2600);
  })();

  /* ---------------------------------------------------------
     2. Films du rail : un film joue quand son écran est visible aux trois cinquièmes
     (dans le rail, seul le projet au centre l'est), il s'arrête dès qu'il sort.
     --------------------------------------------------------- */
  (function () {
    var films = [].slice.call(d.querySelectorAll('[data-pr-film]'));
    if (!films.length || reduce || !hasIO) return;
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        var v = e.target;
        if (e.intersectionRatio >= 0.6) {
          if (v.preload !== 'auto') v.preload = 'auto';
          var p = v.play();
          if (p && p.catch) p.catch(function () { /* lecture refusée : l'affiche reste */ });
        } else if (!v.paused) v.pause();
      });
    }, { threshold: [0, 0.6, 1] });
    films.forEach(function (v) { io.observe(v); });
  })();
})();
