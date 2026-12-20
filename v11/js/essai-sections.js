/* Essais des sections « avant / après » et « construction » (pages essai-*.html seulement).
   Chaque scène s'inscrit dans TI.scenes (lancées par main.js avec gsap.matchMedia).
   En prefers-reduced-motion ou sans GSAP, rien n'est animé : le CSS montre déjà l'état final.
   Fabriqué avec outils-site/v12/essai-sections.js. */
(function () {
  'use strict';
  var d = document, w = window;
  var TI = (w.TI = w.TI || {});
  TI.scenes = TI.scenes || [];
  /* scènes épinglées (collées 100 vh) : seulement si la fenêtre est assez haute pour en montrer tout le contenu.
     Petite fenêtre, téléphone couché, tablette pour la construction, zoom à 200 % : pas de scène, la section
     reste à plat et lisible. Mêmes seuils dans essai-avap.css et essai-build.css (mesurés le 20 décembre :
     avant/après 670 px sur ordinateur, 650 px sur téléphone ; construction 742 px à 390 de large, 1204 px à 768). */
  var M = '(prefers-reduced-motion: no-preference)';
  var PIN_EA = {
    desk: '(min-width: 900px) and (min-height: 700px) and ' + M,
    mob: '(max-width: 899px) and (min-height: 680px) and (max-aspect-ratio: 4/5) and ' + M
  };
  var PIN_EB = {
    desk: '(min-width: 900px) and (min-height: 700px) and ' + M,
    mob: '(max-width: 899px) and (min-height: 750px) and (max-aspect-ratio: 10/19) and ' + M
  };
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }

  /* la section colle pendant « dist » hauteurs d'écran */
  function pin(sec, dist) {
    sec.classList.add('is-scrub');
    sec.style.height = 'calc(100vh + ' + Math.round(dist * 100) + 'vh)';
    sec.style.height = 'calc(100svh + ' + Math.round(dist * 100) + 'vh)';
  }
  function unpin(sec) { sec.classList.remove('is-scrub'); sec.style.height = ''; }
  function st(sec, onUpdate) {
    return { trigger: sec, start: 'top top', end: 'bottom bottom', scrub: 0.9, invalidateOnRefresh: true, onUpdate: onUpdate };
  }
  /* position d'un élément dans « root » sans tenir compte des transformations */
  function rel(el, root) {
    var x = 0, y = 0, n = el;
    while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; }
    return { x: x, y: y, w: el.offsetWidth, h: el.offsetHeight };
  }

  /* ---------- A avant / après : curseurs libres (aussi sans mouvement) ---------- */
  $$('[data-ea-range]').forEach(function (rg) {
    var pair = rg.closest('[data-ea-pair]');
    var bouge = function () { pair.style.setProperty('--x', rg.value + '%'); };
    rg.addEventListener('input', bouge);
    bouge();
  });

  /* ================= AVANT / APRÈS A : même catalogue, deux boutiques ================= */
  TI.scenes.push(function (mm) {
    var sec = $('[data-ea-w]');
    if (!sec) return;
    var pairs = $$('[data-ea-pair]', sec), stage = $('.ea-stage', sec), steps = $$('[data-ea-step]', sec);
    mm.add(PIN_EA, function (ctx) {
      var desk = ctx.conditions.desk;
      pin(sec, desk ? 2.6 : 2.2);
      var T = 10.2;
      var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: st(sec, function (self) {
        var i = self.progress * T >= 5.6 ? 1 : 0;
        steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
      }) });
      tl.fromTo(pairs[0], { '--x': '84%' }, { '--x': '0%', duration: 3.6, ease: 'power1.inOut' }, 0.5);
      tl.fromTo(pairs[1], { '--x': '84%', y: function () { return w.innerHeight; } }, { y: 0, duration: 1.3, ease: 'power2.inOut' }, 5);
      tl.to(pairs[0], { scale: 0.9, opacity: 0.2, duration: 1.3, ease: 'power2.inOut' }, 5);
      tl.to(pairs[1], { '--x': '0%', duration: 3, ease: 'power1.inOut' }, 6.7);
      var lines = pairs.map(function (p) { return $('.ea-line', p); });
      tl.fromTo(lines[0], { opacity: 1 }, { opacity: 0, duration: 0.4 }, 3.8);
      tl.fromTo(lines[1], { opacity: 1 }, { opacity: 0, duration: 0.4 }, 9.3);
      tl.to({}, { duration: 0.5 }, 9.7);
      gsap.fromTo(stage, { y: desk ? 90 : 40, scale: 0.94 }, { y: 0, scale: 1, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
      return function () {
        unpin(sec);
        gsap.set(pairs, { clearProps: 'transform,opacity' });
        gsap.set(lines, { clearProps: 'opacity' });
        pairs.forEach(function (p) { p.style.setProperty('--x', '50%'); });
        steps.forEach(function (s, k) { s.classList.toggle('is-on', k === 0); });
      };
    });
  });

  /* ================= AVANT / APRÈS C : la ligne fait un aller-retour à l'arrivée ================= */
  TI.scenes.push(function (mm) {
    var sec = $('[data-ea-c]');
    if (!sec) return;
    mm.add('(prefers-reduced-motion: no-preference)', function () {
      $$('[data-ea-pair]', sec).forEach(function (p, i) {
        var rg = $('[data-ea-range]', p), o = { v: 50 }, touched = false;
        var put = function () { if (touched) return; p.style.setProperty('--x', o.v + '%'); rg.value = Math.round(o.v); };
        rg.addEventListener('pointerdown', function () { touched = true; }, { once: true });
        gsap.timeline({ delay: i * 0.25, scrollTrigger: { trigger: p, start: 'top 72%', once: true } })
          .to(o, { v: 82, duration: 0.9, ease: 'power2.inOut', onUpdate: put })
          .to(o, { v: 18, duration: 1.3, ease: 'power2.inOut', onUpdate: put })
          .to(o, { v: 50, duration: 0.9, ease: 'power2.inOut', onUpdate: put });
      });
    });
  });

  /* ================= AVANT / APRÈS B : deux fichiers, une page ================= */
  TI.scenes.push(function (mm) {
    var sec = $('[data-ea-f]');
    if (!sec) return;
    var stage = $('[data-ea-fstage]', sec), frame = $('.ea-frame', sec);
    var fPhoto = $('[data-ea-file="photo"]', sec), fNote = $('[data-ea-file="note"]', sec);
    var tPhoto = $('[data-ea-tgt="photo"]', sec), tNote = $('[data-ea-tgt="note"]', sec);
    var gAll = $('.ea-pg-all', sec), gPhoto = $('.ea-pg-photo', sec), gText = $('.ea-pg-text', sec);
    var outs = $$('[data-ea-out]', sec);
    /* déplacement pour que la partie « part » de la carte vienne couvrir la cible */
    function to(file, part, tgt) {
      var f = rel(file, stage), p = rel(part, stage), t = rel(tgt, stage);
      var s = t.w / p.w;
      var fcx = f.x + f.w / 2, fcy = f.y + f.h / 2;
      var ox = p.x + p.w / 2 - fcx, oy = p.y + p.h / 2 - fcy;
      return { x: t.x + t.w / 2 - (fcx + s * ox), y: t.y + t.h / 2 - (fcy + s * oy), s: s };
    }
    mm.add(PIN_EA, function (ctx) {
      var desk = ctx.conditions.desk;
      pin(sec, desk ? 2.4 : 2.1);
      outs.forEach(function (o, k) { o.classList.toggle('is-cur', k === 0); });
      var T = 10, marks = [3.5, 5.9, 7.3];
      var mp = function () { return to(fPhoto, $('.ea-fim', fPhoto), tPhoto); };
      var mn = function () { return to(fNote, $('.ea-txt', fNote), tNote); };
      var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: st(sec, function (self) {
        var t = self.progress * T;
        var last = 0;
        outs.forEach(function (o, k) { var on = t >= marks[k]; o.classList.toggle('is-on', on); if (on) last = k; });
        outs.forEach(function (o, k) { o.classList.toggle('is-cur', k === last); });
      }) });
      tl.set([gPhoto, gText], { opacity: 0 }, 0);
      tl.fromTo(gAll, { opacity: 0.2, filter: 'blur(7px) grayscale(1)' }, { opacity: 0.2, duration: 0.1 }, 0);
      tl.fromTo(frame, { opacity: 0.45, scale: 0.97 }, { opacity: 1, scale: 1, duration: 1.4, ease: 'power2.out' }, 0.2);
      tl.fromTo(fPhoto, { rotation: -5, scale: 1.12, x: 0, y: 0 }, { rotation: 0, scale: function () { return mp().s; }, x: function () { return mp().x; }, y: function () { return mp().y; }, duration: 2.2, ease: 'power3.inOut' }, 1.3);
      tl.to(fPhoto, { opacity: 0, duration: 0.5 }, 3.2);
      tl.fromTo(gPhoto, { opacity: 0, scale: 1.03 }, { opacity: 1, scale: 1, duration: 0.7, ease: 'power2.out' }, 3.1);
      tl.fromTo(fNote, { rotation: 4, scale: 1.12, x: 0, y: 0 }, { rotation: 0, scale: function () { return mn().s; }, x: function () { return mn().x; }, y: function () { return mn().y; }, duration: 2, ease: 'power3.inOut' }, 3.7);
      tl.to(fNote, { opacity: 0, duration: 0.55 }, 5.25);
      tl.fromTo(gText, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power2.out' }, 5.3);
      tl.to(gAll, { opacity: 1, filter: 'blur(0px) grayscale(0)', duration: 1.1, ease: 'power1.inOut' }, 6.4);
      tl.to({}, { duration: 2.2 }, 7.8);
      return function () {
        unpin(sec);
        gsap.set([frame, fPhoto, fNote, gAll, gPhoto, gText], { clearProps: 'transform,opacity,filter' });
        outs.forEach(function (o) { o.classList.remove('is-on', 'is-cur'); });
      };
    });
  });

  /* ================= CONSTRUCTION A : vue éclatée ================= */
  TI.scenes.push(function (mm) {
    var sec = $('[data-eb-x]');
    if (!sec) return;
    var scene = $('[data-eb-scene]', sec), stage = $('.eb-stage', sec), track = $('[data-eb-track]', sec), cart = $('[data-eb-cart]', sec);
    var chromeEl = $('.eb-chrome', sec), steps = $$('[data-eb-step]', sec), now = $('[data-eb-now]', sec);
    var P = function (c) { return $('.' + c, sec); };
    var hd = P('p-hd'), c1 = P('p-c1'), c2 = P('p-c2');
    var ctop = P('p-ctop'), ks = [P('p-k1'), P('p-k2'), P('p-k3')];
    var labels = steps.map(function (s) { return s.textContent.replace(/^(\d+)/, '$1 · '); });
    mm.add(PIN_EB, function (ctx) {
      var desk = ctx.conditions.desk;
      pin(sec, desk ? 3 : 2.4);
      sec.classList.add('is-x');
      var T = 10, marks = [0, 1.9, 2.9, 5.5, 7.3], cur = -1, flatAt = 5.35;
      var tl = gsap.timeline({ defaults: { ease: 'power3.inOut' }, scrollTrigger: st(sec, function (self) {
        var t = self.progress * T, i = 0;
        for (var k = 0; k < marks.length; k++) if (t >= marks[k]) i = k;
        sec.classList.toggle('is-x', t < flatAt);
        if (i === cur) return; cur = i;
        steps.forEach(function (s, k) { s.classList.toggle('is-on', k <= i); s.classList.toggle('is-cur', k === i); });
        if (now) now.textContent = labels[i];
      }) });
      var Z = desk ? 1 : 0.55;
      var layers = [[hd, 320], [c1, 140], [c2, 230]];
      /* état de départ posé hors de la timeline : il est déjà là quand la section arrive */
      layers.forEach(function (l) { gsap.set(l[0], { z: l[1] * Z, '--sh': 1 }); });
      gsap.set(scene, { rotationX: 34, rotationZ: -13, scale: desk ? 0.68 : 0.74, y: desk ? 50 : 36 });
      gsap.set([ctop].concat(ks), { opacity: 0 });
      gsap.set(cart, { opacity: 0, xPercent: 105, x: 0 });
      tl.to(hd, { z: 0, '--sh': 0, duration: 1.3 }, 0.5);
      tl.to(c1, { z: 0, '--sh': 0, duration: 1.3 }, 1.9);
      tl.to(c2, { z: 0, '--sh': 0, duration: 1.3 }, 2.9);
      tl.to(scene, { rotationX: 0, rotationZ: 0, scale: 1, y: 0, duration: 1.3, ease: 'power2.inOut' }, 4.1);
      tl.set([ctop].concat(ks), { opacity: 1 }, flatAt + 0.05);
      tl.fromTo(track, { yPercent: 0 }, { yPercent: -50, duration: 1.4, ease: 'power2.inOut' }, 5.5);
      ks.forEach(function (k, i) {
        tl.fromTo(k, { yPercent: 16, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.8, ease: 'expo.out', immediateRender: false }, 6.3 + i * 0.16);
      });
      tl.set(cart, { opacity: 1 }, 7.25);
      tl.to(cart, { xPercent: 0, duration: 1, ease: 'expo.out' }, 7.3);
      tl.to({}, { duration: 1.4 }, 8.6);
      gsap.fromTo(stage, { y: desk ? 120 : 50 }, { y: 0, ease: 'none',
        scrollTrigger: { trigger: sec, start: 'top bottom', end: 'top top', scrub: true } });
      return function () {
        unpin(sec);
        sec.classList.remove('is-x');
        gsap.set([scene, track, cart, hd, c1, c2, ctop, stage].concat(ks), { clearProps: 'transform,opacity,--sh' });
        steps.forEach(function (s) { s.classList.remove('is-on', 'is-cur'); });
      };
    });
  });

  /* ================= CONSTRUCTION B : les pièces sur la table ================= */
  TI.scenes.push(function (mm) {
    var sec = $('[data-eb-t]');
    if (!sec) return;
    var view = $('.eb-tview', sec), br = $('[data-eb-tbr]', sec), phone = $('[data-eb-phone]', sec), tstage = $('[data-eb-tstage]', sec);
    var url = $('[data-eb-url]', sec), nEl = $('[data-eb-n]', sec), lbl = $('[data-eb-lbl]', sec);
    var full = url ? url.textContent : '';
    var P = function (c) { return $('.' + c, sec); };
    var names = ['L’en-tête', 'Titres et boutons', 'Les photos', 'Sur téléphone'];
    /* où chaque pièce attend sur la table : centre (fraction de la vue), échelle, rotation */
    var TABLE = {
      desk: { 'p-c1': [-0.24, 0.58, 0.42, -6], 'p-c2': [1.22, 0.46, 0.5, 5],
        'p-s1': [-0.2, 0.1, 0.62, -3], 'p-s2': [-0.1, 0.95, 1.3, 7], 'p-s3': [1.16, 0.97, 1.15, -6],
        'p-s4': [1.2, 0.06, 0.85, 4], 'p-s5': [-0.3, 0.98, 1.1, 5] },
      mob: { 'p-c1': [0.2, -0.5, 0.42, -5], 'p-c2': [0.84, -0.56, 0.48, 6],
        'p-s1': [0.3, -0.08, 0.95, -3], 'p-s2': [0.12, -0.92, 1.5, -8], 'p-s3': [0.5, -0.86, 1.35, 4],
        'p-s4': [0.74, -0.16, 1.05, 5], 'p-s5': [0.62, 1.14, 1.35, -4] }
    };
    mm.add(PIN_EB, function (ctx) {
      var desk = ctx.conditions.desk, tb = TABLE[desk ? 'desk' : 'mob'];
      pin(sec, desk ? 2.6 : 2.2);
      /* le compteur suit l heure de la timeline, pas la progression du défilement : avec le lissage scrub,
         l animation a un temps de retard et le numéro changeait avant que la pièce ne bouge */
      var marks = [0, 1.2, 3.8, 6.4], cur = -1;
      var tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: st(sec), onUpdate: function () {
        var t = tl.time(), i = 0;
        for (var k = 0; k < marks.length; k++) if (t >= marks[k]) i = k;
        if (i === cur) return; cur = i;
        if (nEl) nEl.textContent = '0' + (i + 1);
        if (lbl) lbl.textContent = names[i];
      } });
      var hd = P('p-hd');
      tl.fromTo(hd, { y: function () { return -view.offsetHeight * 0.12; }, opacity: 0 }, { y: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }, 0.3);
      var order = [['p-s1', 1.2], ['p-s4', 1.5], ['p-s2', 1.85], ['p-s5', 2.15], ['p-s3', 2.45], ['p-c1', 3.8], ['p-c2', 4.3]];
      order.forEach(function (o) {
        var el = P(o[0]), c = tb[o[0]];
        var from = function (axis) {
          var W = view.offsetWidth, H = view.offsetHeight;
          if (axis === 'x') return c[0] * W - (el.offsetLeft + el.offsetWidth / 2);
          return c[1] * H - (el.offsetTop + el.offsetHeight / 2);
        };
        tl.fromTo(el, { x: function () { return from('x'); }, y: function () { return from('y'); }, scale: c[2], rotation: c[3], '--sh': 1 },
          { x: 0, y: 0, scale: 1, rotation: 0, '--sh': 0, duration: o[0].indexOf('p-c') === 0 ? 1.5 : 1.2, ease: 'power3.inOut' }, o[1]);
      });
      if (url) {
        var typing = { n: 0 };
        tl.fromTo(typing, { n: 0 }, { n: full.length, duration: 1.2, onUpdate: function () { url.textContent = full.slice(0, Math.round(typing.n)); } }, 0.2);
      }
      if (!desk) tl.fromTo(tstage, { y: 0 }, { y: function () { return -view.offsetHeight * 0.72; }, duration: 1.3, ease: 'power2.inOut' }, 5.6);
      tl.fromTo(br, { x: 0, scale: 1 }, { x: function () { return desk ? -view.offsetWidth * 0.07 : 0; }, scale: desk ? 0.96 : 1, duration: 1.4, ease: 'power2.inOut' }, 6.2);
      tl.fromTo(phone, { y: function () { return w.innerHeight * 0.7; }, rotation: 8, opacity: 0 }, { y: 0, rotation: 0, opacity: 1, duration: 1.6, ease: 'expo.out' }, 6.4);
      tl.to({}, { duration: 1.6 }, 8.4);
      return function () {
        unpin(sec);
        if (url) url.textContent = full;
        gsap.set([br, phone, hd, tstage].concat(order.map(function (o) { return P(o[0]); })), { clearProps: 'transform,opacity,--sh' });
      };
    });
  });
})();
