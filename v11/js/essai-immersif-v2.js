/* TETU Industries : essai immersif A, v2 (22/12/2026). « Le trajet d’une commande » en vidéo plein écran.
   La vidéo (muette, 22 s) n’est demandée qu’à l’approche de la section, se lance quand la section occupe
   l’écran, se met en pause dès qu’elle le quitte et s’arrête sur la fin : « Réserver un appel ».
   Pendant la lecture, l’en-tête et la barre d’appel du téléphone s’effacent (html.imv-plein).
   Les légendes sont du texte de la page, calées sur le temps de la vidéo.
   Sans ce script, en mouvement réduit ou en économie de données : image fixe, titre, texte et bouton. */
(function () {
  'use strict';
  var d = document, w = window, html = d.documentElement;
  var sec = d.querySelector('[data-imv="video"]');
  if (!sec || !('IntersectionObserver' in w)) return;
  var reduit = w.matchMedia('(prefers-reduced-motion: reduce)');
  if (reduit.matches) return;
  var cx = navigator.connection;
  if (cx && cx.saveData) return;
  var v = sec.querySelector('.imv-video');
  if (!v || !v.canPlayType || !(v.canPlayType('video/mp4') || v.canPlayType('video/webm'))) return;

  var ecran = sec.querySelector('[data-imv-ecran]');
  var caps = [].slice.call(sec.querySelectorAll('.imv-caps li')).map(function (li) {
    return { el: li, a: parseFloat(li.getAttribute('data-a')), b: parseFloat(li.getAttribute('data-b')) };
  });
  var barre = sec.querySelector('.imv-barre');
  var bPause = sec.querySelector('.imv-pause'), bPauseT = bPause && bPause.querySelector('span');
  var bLancer = sec.querySelector('.imv-lancer'), bRevoir = sec.querySelector('.imv-revoir');
  var passer = sec.querySelector('.imv-passer'), fin = sec.querySelector('.imv-fin');
  var T_FIN = parseFloat(sec.getAttribute('data-fin')) || 21.4, T_OUV = 1.5;

  var charge = false, vu = 0, finie = false, arret = false, boucle = 0, capOn = -2;

  function cls(c, on) { sec.classList.toggle(c, on); }
  function plein() {
    var on = vu >= .8 && !finie && !sec.classList.contains('is-repli');
    html.classList.toggle('imv-plein', on);
  }
  function source() {
    var por = w.innerHeight > w.innerWidth * 1.05;
    var base = v.getAttribute(por ? 'data-p' : 'data-l');
    v.setAttribute('poster', base + '.webp');
    [['webm', 'video/webm; codecs="vp9"'], ['mp4', 'video/mp4; codecs="avc1.4D401F"']].forEach(function (f) {
      var so = d.createElement('source');
      so.src = base + '.' + f[0];
      so.type = f[1];
      v.appendChild(so);
    });
    var der = v.querySelector('source:last-child');
    if (der) der.addEventListener('error', repli);
    v.preload = 'auto';
    v.load();
    charge = true;
  }
  /* la vidéo ne vient pas : la planche fixe reprend sa place */
  function repli() {
    cancelAnimationFrame(boucle);
    sec.classList.add('is-repli');
    sec.classList.remove('is-js', 'is-ouv', 'is-fin');
    html.classList.remove('imv-plein');
  }

  function legende(t) {
    var k = -1;
    for (var i = 0; i < caps.length; i++) if (t >= caps[i].a && t < caps[i].b) { k = i; break; }
    if (k === capOn) return;
    capOn = k;
    caps.forEach(function (c, i) { c.el.classList.toggle('is-on', i === k); });
  }
  function image() {
    var t = v.currentTime || 0, du = v.duration || 22;
    barre.style.transform = 'scaleX(' + Math.min(1, t / du).toFixed(4) + ')';
    cls('is-ouv', t < T_OUV && !finie);
    legende(finie ? -1 : t);
    if (t >= T_FIN && !finie) termine();
    if (!v.paused && !v.ended) boucle = requestAnimationFrame(image);
  }
  function termine() {
    finie = true;
    cls('is-fin', true);
    cls('is-ouv', false);
    legende(-1);
    if (bRevoir) bRevoir.hidden = false;
    plein();
  }
  function lire() {
    if (finie || arret) return;
    var p = v.play();
    if (p && p.then) p.then(function () { if (bLancer) bLancer.hidden = true; }, function () {
      /* lecture automatique refusée (économie d’énergie, réglage du navigateur) : un bouton la propose */
      if (bLancer && !finie) bLancer.hidden = false;
    });
  }
  function etat() {
    if (bPause) {
      bPause.setAttribute('aria-pressed', arret ? 'true' : 'false');
      if (bPauseT) bPauseT.textContent = arret ? 'Lecture' : 'Pause';
    }
  }

  sec.classList.add('is-js', 'is-ouv');
  if (bPause) bPause.hidden = false;
  v.addEventListener('play', function () { cancelAnimationFrame(boucle); boucle = requestAnimationFrame(image); });
  v.addEventListener('pause', image);
  v.addEventListener('ended', function () { if (!finie) termine(); });
  v.addEventListener('error', repli);

  if (bPause) bPause.addEventListener('click', function () {
    arret = !arret;
    etat();
    if (arret) v.pause(); else lire();
  });
  if (bLancer) bLancer.addEventListener('click', function () { arret = false; etat(); bLancer.hidden = true; lire(); });
  if (bRevoir) bRevoir.addEventListener('click', function () {
    finie = false; arret = false; etat();
    bRevoir.hidden = true;
    cls('is-fin', false);
    try { v.currentTime = 0; } catch (e) {}
    capOn = -2; image(); lire(); plein();
  });
  if (passer) passer.addEventListener('click', function (e) {
    e.preventDefault();
    v.pause();
    /* la fin se pose sur la dernière image du film */
    if (v.duration) { try { v.currentTime = v.duration - .05; } catch (er) {} }
    if (!finie) termine();
    if (fin && fin.focus) fin.focus({ preventScroll: true });
  });

  /* à l’approche (une hauteur et demie d’écran avant) : affiche et vidéo demandées */
  new IntersectionObserver(function (es, o) {
    if (es[0].isIntersecting) { o.disconnect(); if (!charge) source(); }
  }, { rootMargin: '150% 0px 150% 0px' }).observe(ecran);

  /* à l’écran : lecture au-delà de 60 %, pause sous 30 %, en-tête effacé au-delà de 80 % */
  new IntersectionObserver(function (es) {
    var e = es[0];
    vu = e.isIntersecting ? e.intersectionRatio : 0;
    if (vu >= .6) { if (!charge) source(); lire(); }
    else if (vu < .3 && !v.paused) v.pause();
    plein();
  }, { threshold: [0, .3, .6, .8, 1] }).observe(ecran);

  d.addEventListener('visibilitychange', function () { if (d.hidden && !v.paused) v.pause(); else if (!d.hidden && vu >= .6) lire(); });
  if (reduit.addEventListener) reduit.addEventListener('change', function (e) { if (e.matches) { v.pause(); repli(); } });
})();
