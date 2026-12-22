/* TETU Industries : essais immersifs (22/12/2026)
   Récits pilotés par le défilement. Sans ce script, ou avec « réduire les animations »,
   chaque récit reste une planche de plans fixes (voir essai-immersif.css).
   Une seule lecture de position par image, puis transform et opacity seulement. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var secs = [].slice.call(d.querySelectorAll('[data-im]'));
  if (!secs.length) return;
  var reduit = w.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduit.matches) return;
  if (!(w.CSS && CSS.supports && CSS.supports('container-type', 'size'))) return;

  function cl(v, a, b) { return v < a ? a : v > b ? b : v; }
  function c01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eio(t) { t = c01(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eo(t) { t = c01(t); return 1 - Math.pow(1 - t, 3); }
  function seg(t, a, b) { return c01((t - a) / (b - a)); }
  function r2(v) { return Math.round(v * 1000) / 1000; }

  /* écrit une propriété seulement si elle change */
  function put(el, prop, val) {
    if (!el) return;
    var c = el.__im || (el.__im = {});
    if (c[prop] === val) return;
    c[prop] = val;
    el.style[prop] = val;
  }
  /* opacité, et hors du rendu quand elle tombe à zéro */
  function fade(el, o) {
    put(el, 'opacity', String(o));
    put(el, 'visibility', o > .001 ? 'visible' : 'hidden');
  }
  function flag(el, cls, on) {
    if (!el) return;
    var c = el.__imf || (el.__imf = {});
    if (c[cls] === on) return;
    c[cls] = on;
    el.classList.toggle(cls, on);
  }
  function q(root, s) { return root.querySelector(s); }
  function qa(root, s) { return [].slice.call(root.querySelectorAll(s)); }

  var R = {}; /* rendus propres à chaque récit : R[clé] = { prep(scene), plans: [fn(t, plan, scene)] } */

  /* ================= A : le trajet d’une commande ================= */
  R.a = {
    prep: function (s) {
      var p = s.plans;
      s.el = {
        hayon: q(p[0], '.ima-hayon'), dehors: q(p[0], '.ima-dehors'), lum: q(p[0], '.ima-lumiere'), nuit: q(p[0], '.ima-nuit'),
        ecran: q(p[1], '.ph-ecran'), halo: q(p[1], '.ima-halo'), phcam: q(p[1], '.ph-cam'),
        torref: q(p[2], '.ima-photo'),
        video: q(p[3], 'video'),
        rabats: qa(p[5], '.bx-r'), sachet: q(p[5], '.bx-sachet'), mot: q(p[5], '.bx-mot'),
        phjour: q(p[6], '.ph-cam')
      };
      s.video = s.el.video;
    },
    plans: [
      function (t, pl, s) { /* le coffre */
        var e = s.el, o = eio(seg(t, .1, .62));
        put(e.hayon, 'transform', 'translate3d(0,' + r2(-88 * o) + '%,0)');
        put(e.dehors, 'transform', 'scale(' + r2(1.18 - .14 * o) + ')');
        put(e.lum, 'opacity', r2(o * .9));
        put(e.nuit, 'opacity', r2(.96 - .62 * o));
        put(pl.art, 'transform', 'scale(' + r2(1 + .05 * c01(t)) + ')');
      },
      function (t, pl, s) { /* la nuit */
        var e = s.el, a = seg(t, .02, .2);
        put(e.ecran, 'opacity', r2(.12 + .88 * a));
        put(e.halo, 'opacity', r2(a));
        put(e.phcam, 'transform', 'translate3d(0,' + r2(1.5 - 1.5 * eo(c01(t))) + 'em,0) scale(' + r2(1.08 - .08 * eo(c01(t))) + ')');
        flag(pl, 'is-notif', t > .28);
      },
      function (t, pl, s) { /* la torréfaction */
        put(s.el.torref, 'transform', 'scale(' + r2(1.16 - .12 * c01(t)) + ') translate3d(' + r2(-1.5 * c01(t)) + '%,0,0)');
        flag(pl, 'is-bon', t > .22);
      },
      function (t, pl, s) { /* la rue */
        put(s.el.video, 'transform', 'scale(' + r2(1.1 - .07 * c01(t)) + ')');
        flag(pl, 'is-mail', t > .3);
      },
      function (t, pl) { /* la porte */
        put(pl.art, 'transform', 'scale(' + r2(1 + .16 * eio(c01(t))) + ')');
      },
      function (t, pl, s) { /* le carton */
        var e = s.el, f1 = eio(seg(t, .04, .3)), f2 = eio(seg(t, .16, .4)), mo = eo(seg(t, .38, .72)), mt = eo(seg(t, .56, .86));
        /* ordre dans le HTML : gauche, droite, arrière, avant */
        put(e.rabats[0], 'transform', 'translateZ(calc(var(--h) - .06em)) rotateY(' + r2(-196 * f2) + 'deg)');
        put(e.rabats[1], 'transform', 'translateZ(calc(var(--h) - .06em)) rotateY(' + r2(196 * f2) + 'deg)');
        put(e.rabats[2], 'transform', 'translateZ(var(--h)) rotateX(' + r2(200 * f1) + 'deg)');
        put(e.rabats[3], 'transform', 'translateZ(var(--h)) rotateX(' + r2(-200 * f1) + 'deg)');
        put(e.sachet, 'transform', 'translate3d(0,' + r2(-.5 * mo) + 'em,' + r2(1.5 + 9.5 * mo) + 'em) rotateZ(24deg) rotateX(-62deg) rotate(' + r2(-6 + 6 * mo) + 'deg)');
        put(e.mot, 'transform', 'translate3d(' + r2(-12.5 * mt) + 'em,' + r2(4.5 * mt) + 'em,' + r2(1 + 9 * mt) + 'em) rotateZ(24deg) rotateX(-62deg) rotateZ(' + r2(-4 * mt) + 'deg)');
        fade(e.mot, r2(seg(t, .5, .62)));
        fade(e.sachet, r2(seg(t, .34, .42)));
        put(pl.art, 'transform', 'scale(' + r2(1.06 - .06 * eo(c01(t))) + ')');
      },
      function (t, pl, s) { /* l’abonnement */
        put(s.el.phjour, 'transform', 'translate3d(0,' + r2(2 - 2 * eo(c01(t * 1.4))) + 'em,0)');
        flag(pl, 'is-notif', t > .22);
      }
    ]
  };


  /* ================= B : une journée avec votre boutique ================= */
  R.b = {
    prep: function (s) {
      var f = s.film;
      s.el = {
        ciels: qa(f, '.imb-monde .imb-ciel'), etoiles: q(f, '.imb-etoiles'),
        soleil: q(f, '.imb-pivot'), lune: q(f, '.imb-pivot-l'), nuages: qa(f, '.imb-nuage'),
        appuiN: q(f, '.imb-appui-n'), chif: qa(f, '.imb-chif b')
      };
      s.heures = s.plans.map(function (p) { return parseFloat(p.getAttribute('data-h')); });
      s.monde = function (u) {
        var e = s.el, N = s.plans.length, x = cl(u - .5, 0, N - 1), i0 = Math.floor(x), fr = eio(x - i0);
        if (i0 >= N - 1) { i0 = N - 1; fr = 0; }
        for (var k = 0; k < e.ciels.length; k++) {
          fade(e.ciels[k], k === i0 ? 1 : k === i0 + 1 ? r2(fr) : 0);
        }
        var H = s.heures[i0] + ((s.heures[i0 + 1] || s.heures[i0]) - s.heures[i0]) * fr;
        var nf = c01((H - 18) / 3.5);
        put(e.soleil, 'transform', 'rotate(' + r2((H - 13) * 11.5) + 'deg)');
        put(e.lune, 'transform', 'rotate(' + r2((H - 21) * 11.5) + 'deg)');
        fade(e.lune, r2(nf));
        fade(e.etoiles, r2(nf));
        fade(e.appuiN, r2(nf * .85));
        for (var n = 0; n < e.nuages.length; n++) {
          put(e.nuages[n], 'transform', 'translate3d(' + r2(-u * (2 + n * 1.5)) + 'cqw,0,0)');
          put(e.nuages[n], 'opacity', r2((n ? .65 : 1) * (1 - .6 * nf)));
        }
        flag(s.film, 'is-nuit', H > 20.4);
      };
      s.horloge = function (a) {
        var p = s.plans[Math.max(a, 0)], hm = (p.getAttribute('data-hm') || '00:00').replace(':', '');
        for (var k = 0; k < 4; k++) put(s.el.chif[k], 'transform', 'translate3d(0,' + (-parseInt(hm.charAt(k), 10)) + 'em,0)');
      };
      s.horloge(0);
    },
    plans: [0, 1, 2, 3, 4, 5].map(function () {
      return function (t, pl) { flag(pl, 'is-go', t > .16); };
    })
  };


  /* ================= C : le jour de la remise ================= */
  R.c = {
    prep: function (s) {
      var f = s.film;
      s.el = { cam: q(f, '.imc-cam'), rabats: qa(f, '.imc-cam .bx-r'), objets: s.plans.map(function (p) { return q(p, '.imc-o'); }) };
      s.pile = true;
    },
    /* positions en unités de conteneur, depuis le centre du cadre */
    plan: function (s) {
      var f = s.film, W = f.clientWidth, H = f.clientHeight, por = H > W * 1.1;
      if (por) return { por: true, boite: [0, 10], pres: [0, -2], k: .34, rot: [-6, 4, -3, 5, -4, 3],
        cases: [[-31, -35], [0, -35], [31, -35], [-31, -23], [0, -23], [31, -23]] };
      return { por: false, boite: [14, 20], pres: [12, -5], k: .37, rot: [-6, 4, -3, 5, -4, 3],
        cases: [[-36, -31], [-21.6, -31], [-7.2, -31], [7.2, -31], [21.6, -31], [36, -31]] };
    },
    plans: [
      function (t, pl, s) { /* le carton s’ouvre */
        var e = s.el, L = s.lay || (s.lay = R.c.plan(s)), f1 = eio(seg(t, .15, .55)), f2 = eio(seg(t, .3, .7));
        var a = eo(seg(t, -.45, .12));
        put(e.cam, 'transform', 'translate3d(' + L.boite[0] + 'cqw,' + r2(L.boite[1] + 6 * (1 - a)) + 'cqh,0)');
                put(e.rabats[0], 'transform', 'translateZ(calc(var(--h) - .06em)) rotateY(' + r2(-196 * f2) + 'deg)');
        put(e.rabats[1], 'transform', 'translateZ(calc(var(--h) - .06em)) rotateY(' + r2(196 * f2) + 'deg)');
        put(e.rabats[2], 'transform', 'translateZ(var(--h)) rotateX(' + r2(200 * f1) + 'deg)');
        put(e.rabats[3], 'transform', 'translateZ(var(--h)) rotateX(' + r2(-200 * f1) + 'deg)');
      }
    ].concat([1, 2, 3, 4, 5, 6].map(function (n) {
      return function (t, pl, s) {
        var L = s.lay || (s.lay = R.c.plan(s)), o = s.el.objets[n], c = L.cases[n - 1];
        var a = eo(seg(t, -.08, .42)), b = eio(seg(t, .66, 1.02));
        var x = L.boite[0] + (L.pres[0] - L.boite[0]) * a, y = L.boite[1] + (L.pres[1] - L.boite[1]) * a;
        x += (c[0] - x) * b; y += (c[1] - y) * b;
        var k = (.3 + .7 * a) * (1 - b) + L.k * b, r = -10 * (1 - a) * (1 - b) + L.rot[n - 1] * b;
        put(o, 'transform', 'translate3d(' + r2(x) + 'cqw,' + r2(y) + 'cqh,0) rotate(' + r2(r) + 'deg) scale(' + r2(k) + ')');
        fade(o, r2(seg(t, -.08, .06)));
        flag(pl, 'is-go', t > .2);
      };
    }))
  };

  /* ================= moteur commun ================= */
  function Scene(sec) {
    var s = this;
    s.sec = sec;
    s.key = sec.getAttribute('data-im');
    s.r = R[s.key];
    s.track = q(sec, '[data-im-track]');
    s.stage = q(sec, '.im-stage');
    s.film = q(sec, '[data-im-film]');
    s.plans = qa(sec, '[data-plan]');
    s.plans.forEach(function (p) { p.art = q(p, '.im-art'); });
    s.titre = q(sec, '.im-titre');
    s.barres = qa(sec, '.im-barres i');
    s.num = q(sec, '[data-im-n]');
    s.actif = -1; s.dernier = -2; s.vu = false; s.pret = false;
    s.imgs = qa(sec, '.im-film img');
    s.r.prep(s);
  }
  Scene.prototype.mesure = function () { this.hStage = this.stage.offsetHeight || w.innerHeight; this.lay = null; };
  Scene.prototype.rendu = function () {
    var s = this, rect = s.track.getBoundingClientRect();
    var course = rect.height - s.hStage;
    if (course <= 0) return;
    var p = c01(-rect.top / course);
    if (p === s.dernier) return;
    s.dernier = p;
    var N = s.plans.length, P0 = .045, P1 = .955, W = .14;
    var u = (p - P0) / (P1 - P0) * N;
    /* le cadre s’agrandit à l’entrée, se resserre à la sortie */
    var k = p < P0 ? .9 + .1 * eo(p / P0) : p > P1 ? 1 - .1 * eio((p - P1) / (1 - P1)) : 1;
    put(s.film, 'transform', 'scale(' + r2(k) + ')');
    if (s.titre) fade(s.titre, r2(1 - seg(u, .02, .2)));
    if (s.monde) s.monde(u);
    for (var i = 0; i < N; i++) {
      var pl = s.plans[i], t = u - i, vis, op;
      if (s.pile) { vis = true; op = 1; s.r.plans[i](cl(t, -1, 2), pl, s); continue; }
      if (i === 0) { vis = t <= 1 + W; op = 1; }
      else if (i === N - 1) { vis = t >= -W; op = eio((t + W) / W); }
      else { vis = t >= -W && t <= 1 + W; op = eio((t + W) / W); }
      put(pl, 'visibility', vis ? 'visible' : 'hidden');
      if (!vis) continue;
      put(pl, 'opacity', r2(op));
      s.r.plans[i] && s.r.plans[i](cl(t, -W, 1 + W), pl, s);
    }
    var a = cl(Math.floor(u), 0, N - 1);
    if (a === 0 && u < .2 && s.titre) a = -1; /* le titre d’ouverture passe d’abord */
    if (a !== s.actif) s.change(a);
    for (var j = 0; j < s.barres.length; j++) put(s.barres[j], 'transform', 'scaleX(' + r2(c01(u - j)) + ')');
  };
  Scene.prototype.change = function (a) {
    var s = this, avant = s.actif;
    s.plans.forEach(function (p, i) { flag(p, 'is-on', i === a); });
    s.actif = a;
    if (s.num) s.num.textContent = String(Math.max(a, 0) + 1);
    if (s.horloge) s.horloge(a);
    var v = s.video;
    if (v) {
      var iv = s.plans.indexOf(v.closest('[data-plan]'));
      if (a >= iv - 1 && !v.__charge) charge(v);
      if (a === iv) {
        if (avant < iv || v.ended) { try { v.currentTime = 0; } catch (e) {} }
        var pr = v.play(); if (pr && pr.catch) pr.catch(function () {});
      } else if (!v.paused) v.pause();
    }
  };
  function charge(v) {
    v.__charge = true;
    var base = w.matchMedia('(max-width:700px)').matches ? v.getAttribute('data-src-s') : v.getAttribute('data-src-l');
    if (!base) return;
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (f) {
      var so = d.createElement('source'); so.src = base + '.' + f[0]; so.type = f[1]; v.appendChild(so);
    });
    v.load();
  }

  /* images décodées avant d’apparaître : pas d’à-coup quand un plan entre */
  function prepare(s) {
    s.pret = true;
    s.imgs.forEach(function (im) {
      if (im.loading === 'lazy') im.loading = 'eager';
      if (im.decode) im.decode().catch(function () {});
    });
  }

  var scenes = [];
  secs.forEach(function (sec) {
    if (!R[sec.getAttribute('data-im')]) return;
    try { scenes.push(new Scene(sec)); } catch (e) { /* le récit reste en planche */ }
  });
  if (!scenes.length) return;

  html.classList.add('im-on');
  var demande = false;
  function tout() {
    demande = false;
    for (var i = 0; i < scenes.length; i++) {
      var s = scenes[i];
      if (!s.vu) continue;
      try { s.rendu(); } catch (e) { html.classList.remove('im-on'); w.removeEventListener('scroll', planifie); return; }
    }
  }
  function planifie() { if (!demande) { demande = true; w.requestAnimationFrame(tout); } }
  function mesure() { scenes.forEach(function (s) { s.mesure(); s.dernier = -2; }); planifie(); }
  mesure();
  if ('IntersectionObserver' in w) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var s = scenes.filter(function (x) { return x.track === e.target; })[0];
        if (!s) return;
        s.vu = e.isIntersecting;
        s.sec.classList.toggle('is-actif', e.isIntersecting);
        if (!s.vu && s.video && !s.video.paused) s.video.pause();
        if (s.vu) { s.dernier = -2; planifie(); if (!s.pret) prepare(s); }
      });
    }, { rootMargin: '25% 0px 25% 0px' });
    scenes.forEach(function (s) { io.observe(s.track); });
  } else scenes.forEach(function (s) { s.vu = true; });
  w.addEventListener('scroll', planifie, { passive: true });
  var tr; w.addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(mesure, 120); });
  w.addEventListener('load', mesure);
  /* si l’utilisateur demande moins d’animations en cours de route : retour à la planche */
  if (reduit.addEventListener) reduit.addEventListener('change', function (e) { if (e.matches) { html.classList.remove('im-on'); scenes.forEach(function (s) { if (s.video) s.video.pause(); qa(s.sec, '[style]').forEach(function (x) { x.removeAttribute('style'); x.__im = null; }); }); } });
})();
