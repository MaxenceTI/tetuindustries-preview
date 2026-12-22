/* TETU Industries : essai immersif A, v2 (22/12/2026). « Le trajet d’une commande », version défilement.
   La même scène que la vidéo, jouée en direct : le défilement fait avancer le temps du film (0 à 22 s),
   lissé pour garder l’inertie d’un film. Scène épinglée plein écran, en-tête et barre d’appel effacés
   pendant la piste, fin sur « Réserver un appel ». Une lecture de position par image, puis transform et
   opacity seulement. Sans ce script ou en mouvement réduit : image fixe, titre, texte et bouton.
   La scène est aussi celle qu’on filme pour fabriquer la vidéo (TIImv2.rendu(t), appelé image par image). */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var sec = d.querySelector('[data-imv="defil"]');
  if (!sec) return;
  var reduit = w.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduit.matches) return;
  if (!(w.CSS && CSS.supports && CSS.supports('container-type', 'size'))) return;

  function c01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function eio(t) { t = c01(t); return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function eo(t) { t = c01(t); return 1 - Math.pow(1 - t, 3); }
  function seg(t, a, b) { return c01((t - a) / (b - a)); }
  function r3(v) { return Math.round(v * 1000) / 1000; }
  function put(el, prop, val) {
    if (!el) return;
    var c = el.__v || (el.__v = {});
    if (c[prop] === val) return;
    c[prop] = val;
    el.style[prop] = val;
  }
  function fade(el, o) { put(el, 'opacity', String(o)); put(el, 'visibility', o > .001 ? 'visible' : 'hidden'); }
  function q(r, s) { return r.querySelector(s); }
  function qa(r, s) { return [].slice.call(r.querySelectorAll(s)); }

  var scene = q(sec, '[data-imv-scene]'), piste = q(sec, '[data-imv-piste]'), ecran = q(sec, '[data-imv-ecran]');
  if (!scene || !piste) return;
  var plans = qa(scene, '[data-plan]');
  plans.forEach(function (p) { p.art = q(p, '.imv-art'); });
  var P = [[0, 3.6], [3.6, 7], [7, 10], [10, 13.2], [13.2, 15.8], [15.8, 19.2], [19.2, 22]], X = .5, T = 22;
  var e = {
    hayon: q(plans[0], '.va-hayon'), dehors: q(plans[0], '.va-dehors'), lum: q(plans[0], '.va-lumiere'), fente: q(plans[0], '.va-fente'), nuit: q(plans[0], '.va-nuit'),
    ecran: q(plans[1], '.vp-ecran'), halo: q(plans[1], '.va-halo'), cam1: q(plans[1], '.vp-cam'), notif1: q(plans[1], '.vp-notif'),
    torref: q(plans[2], '.va-photo'), bon: q(plans[2], '.va-bon'),
    video: q(plans[3], 'video'), mail: q(plans[3], '.va-mail'),
    rabats: qa(plans[5], '.vb-r'), sachet: q(plans[5], '.vb-sachet'), mot: q(plans[5], '.vb-mot'),
    cam6: q(plans[6], '.vp-cam'), notif6: q(plans[6], '.vp-notif')
  };

  var F = [
    function (s, D, pl) { /* le coffre : la fente s’allume, le hayon se lève, la lumière entre */
      var o = eio(seg(s, .9, 2.5));
      put(e.hayon, 'transform', 'translate3d(0,' + r3(-88 * o) + '%,0)');
      put(e.dehors, 'transform', 'scale(' + r3(1.18 - .14 * o) + ')');
      put(e.lum, 'opacity', String(r3(o * .9)));
      put(e.nuit, 'opacity', String(r3(.96 - .62 * o)));
      put(e.fente, 'opacity', String(r3(seg(s, .1, .6) * (1 - seg(s, 1, 1.5)))));
      put(pl.art, 'transform', 'scale(' + r3(1 + .12 * eio(c01((s - .6) / (D - .3)))) + ')');
    },
    function (s, D) { /* la nuit : l’écran s’allume, la notification tombe, le téléphone vibre */
      var a = seg(s, .3, .6), k = eo(c01(s / (D + .3))), n = eo(seg(s, .85, 1.25));
      var bz = s > .85 && s < 1.35 ? .16 * Math.sin((s - .85) * 113) * (1 - seg(s, .85, 1.35)) : 0;
      put(e.ecran, 'opacity', String(r3(.1 + .9 * a)));
      put(e.halo, 'opacity', String(r3(a)));
      put(e.cam1, 'transform', 'translate3d(' + r3(bz) + 'em,' + r3(1.6 - 1.6 * k) + 'em,0) scale(' + r3(1.08 - .08 * k) + ')');
      put(e.notif1, 'opacity', String(r3(n)));
      put(e.notif1, 'transform', 'translate3d(0,' + r3(-1.2 * (1 - n)) + 'em,0) scale(' + r3(.96 + .04 * n) + ')');
    },
    function (s, D) { /* la torréfaction : poussée lente, le bon du lot arrive */
      var k = c01(s / (D + .3)), n = eo(seg(s, .45, 1.05));
      put(e.torref, 'transform', 'scale(' + r3(1.16 - .12 * k) + ') translate3d(' + r3(-1.5 * k) + '%,0,0)');
      put(e.bon, 'opacity', String(r3(n)));
      put(e.bon, 'transform', 'translate3d(0,' + r3(1.5 * (1 - n)) + 'em,0) rotate(2.5deg)');
    },
    function (s, D) { /* la rue : l’e-mail de suivi */
      var k = c01(s / (D + .3)), n = eo(seg(s, .6, 1));
      put(e.video, 'transform', 'scale(' + r3(1.1 - .07 * k) + ')');
      if (e.frame) put(e.frame, 'transform', 'scale(' + r3(1.1 - .07 * k) + ')');
      put(e.mail, 'opacity', String(r3(n)));
      put(e.mail, 'transform', 'translate3d(0,' + r3(-1 * (1 - n)) + 'em,0)');
    },
    function (s, D, pl) { /* la porte : on s’approche du colis */
      put(pl.art, 'transform', 'scale(' + r3(1 + .16 * eio(c01(s / (D + .3)))) + ')');
    },
    function (s, D, pl) { /* le carton : les rabats, le sachet, le mot */
      var f1 = eio(seg(s, .1, .8)), f2 = eio(seg(s, .35, 1.05)), mo = eo(seg(s, 1, 1.9)), mt = eo(seg(s, 1.5, 2.4));
      put(e.rabats[0], 'transform', 'translateZ(calc(var(--h) - .06em)) rotateY(' + r3(-196 * f2) + 'deg)');
      put(e.rabats[1], 'transform', 'translateZ(calc(var(--h) - .06em)) rotateY(' + r3(196 * f2) + 'deg)');
      put(e.rabats[2], 'transform', 'translateZ(var(--h)) rotateX(' + r3(200 * f1) + 'deg)');
      put(e.rabats[3], 'transform', 'translateZ(var(--h)) rotateX(' + r3(-200 * f1) + 'deg)');
      put(e.sachet, 'transform', 'translate3d(0,' + r3(-.5 * mo) + 'em,' + r3(1.5 + 9.5 * mo) + 'em) rotateZ(24deg) rotateX(-62deg) rotate(' + r3(-6 + 6 * mo) + 'deg)');
      put(e.mot, 'transform', 'translate3d(' + r3(-12.5 * mt) + 'em,' + r3(4.5 * mt) + 'em,' + r3(1 + 9 * mt) + 'em) rotateZ(24deg) rotateX(-62deg) rotateZ(' + r3(-4 * mt) + 'deg)');
      fade(e.sachet, r3(seg(s, .95, 1.15)));
      fade(e.mot, r3(seg(s, 1.45, 1.7)));
      put(pl.art, 'transform', 'scale(' + r3(1.06 - .06 * eo(c01(s / (D + .3)))) + ')');
    },
    function (s) { /* l’abonnement */
      var n = eo(seg(s, .5, .9));
      put(e.cam6, 'transform', 'translate3d(0,' + r3(2 - 2 * eo(s / 1.6)) + 'em,0)');
      put(e.notif6, 'opacity', String(r3(n)));
      put(e.notif6, 'transform', 'translate3d(0,' + r3(-1.2 * (1 - n)) + 'em,0) scale(' + r3(.96 + .04 * n) + ')');
    }
  ];

  /* rendu de la scène au temps t (secondes) */
  function rendu(t) {
    for (var i = 0; i < plans.length; i++) {
      var a = P[i][0], b = P[i][1], pl = plans[i];
      var debut = i ? a - X / 2 : -1, finP = i < plans.length - 1 ? P[i + 1][0] + X / 2 : T + 1;
      var vis = t >= debut && t <= finP;
      put(pl, 'visibility', vis ? 'visible' : 'hidden');
      if (!vis) continue;
      put(pl, 'opacity', String(i ? r3(eio((t - debut) / X)) : 1));
      F[i](t - a, b - a, pl);
    }
  }
  w.TIImv2 = { rendu: rendu, T: T, plans: P, el: e };

  /* ---------- la page : la piste pilote le temps ---------- */
  var caps = qa(sec, '.imv-caps li').map(function (li) { return { el: li, a: parseFloat(li.getAttribute('data-a')), b: parseFloat(li.getAttribute('data-b')) }; });
  var barre = q(sec, '.imv-barre'), passer = q(sec, '.imv-passer'), fin = q(sec, '.imv-fin');
  var T_FIN = parseFloat(sec.getAttribute('data-fin')) || 21.4;
  var P_FIN = .9; /* les 10 derniers % de la piste tiennent la fin à l’écran */
  var vu = false, cible = 0, cour = 0, raf = 0, capOn = -2, hEcran = 0, videoOn = null, chargee = false;

  function cls(c, on) { sec.classList.toggle(c, on); }
  function legende(t) {
    var k = -1;
    for (var i = 0; i < caps.length; i++) if (t >= caps[i].a && t < caps[i].b) { k = i; break; }
    if (k === capOn) return;
    capOn = k;
    caps.forEach(function (c, i) { c.el.classList.toggle('is-on', i === k); });
  }
  function chargeVideo() {
    if (chargee || !e.video) return;
    chargee = true;
    var base = e.video.getAttribute(w.innerWidth < 701 ? 'data-src-s' : 'data-src-l');
    [['webm', 'video/webm'], ['mp4', 'video/mp4']].forEach(function (f) {
      var so = d.createElement('source'); so.src = base + '.' + f[0]; so.type = f[1]; e.video.appendChild(so);
    });
    e.video.load();
  }
  function lit() {
    var r = piste.getBoundingClientRect(), course = r.height - hEcran;
    if (course <= 0) return 0;
    var p = c01(-r.top / course);
    html.classList.toggle('imv-plein', r.top <= 1 && r.bottom >= hEcran - 1 && p < P_FIN);
    return p;
  }
  function image() {
    raf = 0;
    if (w.TIImv2.fige) return; /* l’outil de tournage pose lui-même le temps, image par image */
    var p = lit();
    cible = Math.min(T, p / P_FIN * T);
    var dt = cible - cour;
    cour = Math.abs(dt) < .004 ? cible : cour + dt * .22;
    rendu(cour);
    barre.style.transform = 'scaleX(' + c01(cour / T).toFixed(4) + ')';
    cls('is-ouv', cour < 1.5);
    var f = p >= P_FIN - .005 || cour >= T_FIN;
    cls('is-fin', f);
    legende(f ? -1 : cour);
    /* l’extrait de rue joue tant que son plan est à l’écran */
    var rue = cour > P[3][0] - .6 && cour < P[3][1] + .4;
    if (rue && !chargee) chargeVideo();
    if (rue !== videoOn && e.video) {
      videoOn = rue;
      if (rue) { var pr = e.video.play(); if (pr && pr.catch) pr.catch(function () {}); } else e.video.pause();
    }
    if (cour !== cible && vu) raf = requestAnimationFrame(image);
  }
  function planifie() { if (!raf && vu) raf = requestAnimationFrame(image); }
  function mesure() { hEcran = ecran.offsetHeight || w.innerHeight; planifie(); }

  sec.classList.add('is-js');
  mesure();
  rendu(0);
  new IntersectionObserver(function (es) {
    vu = es[0].isIntersecting;
    if (vu) {
      planifie();
      qa(scene, 'img').forEach(function (im) { if (im.loading === 'lazy') im.loading = 'eager'; if (im.decode) im.decode().catch(function () {}); });
      if (e.video && !e.video.poster && e.video.getAttribute('data-poster')) e.video.poster = e.video.getAttribute('data-poster');
    } else {
      html.classList.remove('imv-plein');
      if (e.video && !e.video.paused) e.video.pause();
      videoOn = false;
    }
  }, { rootMargin: '30% 0px 30% 0px' }).observe(piste);
  w.addEventListener('scroll', planifie, { passive: true });
  var tr; w.addEventListener('resize', function () { clearTimeout(tr); tr = setTimeout(mesure, 120); });
  w.addEventListener('load', mesure);
  if (passer) passer.addEventListener('click', function (ev) {
    ev.preventDefault();
    var r = piste.getBoundingClientRect(), y = w.scrollY + r.top + (r.height - hEcran) * P_FIN + 2;
    var TI = w.TI || {};
    if (TI.lenis) TI.lenis.scrollTo(y, { immediate: true }); else w.scrollTo(0, y);
    if (fin && fin.focus) fin.focus({ preventScroll: true });
  });
  if (reduit.addEventListener) reduit.addEventListener('change', function (ev) {
    if (!ev.matches) return;
    sec.classList.remove('is-js', 'is-ouv', 'is-fin');
    html.classList.remove('imv-plein');
    if (e.video) e.video.pause();
  });
})();
