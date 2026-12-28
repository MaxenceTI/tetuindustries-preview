/* Espace client simple : l'écran suit l'étape qu'on lit. Chaque geste se joue une fois, puis reste à son état final.
   Aucune écoute du défilement. Sans ce script, ou avec mouvements réduits, la page montre quatre images. */
(function () {
  'use strict';
  var d = document, w = window, s = d.querySelector('[data-scene]');
  if (!s || !('IntersectionObserver' in w)) return;
  if (!w.matchMedia('(scripting:enabled) and (prefers-reduced-motion:no-preference) and (min-height:600px)').matches) return;
  var pas = [].slice.call(s.querySelectorAll('.pas li')), etroit = w.matchMedia('(max-width: 999px)'), io = null;
  /* les images d'une étape sont demandées à l'étape d'avant : jamais de cadre vide */
  function charger(n) { s.querySelectorAll('.ecr' + n + ' img').forEach(function (i) { i.loading = 'eager'; }); }
  function aller(n) {
    s.setAttribute('data-etape', n);
    charger(n); charger(n + 1);
    if (n > 1) s.classList.add('joue' + n);
  }
  function guetter() {
    if (io) io.disconnect();
    io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) aller(pas.indexOf(e.target) + 1); });
    }, { rootMargin: etroit.matches ? '-74% 0px -25% 0px' : '-55% 0px -44% 0px' });
    pas.forEach(function (p) { io.observe(p); });
  }
  guetter();
  etroit.addEventListener('change', guetter);
  var pret = Promise.all([].map.call(s.querySelectorAll('.ecr1 img'), function (i) {
    i.loading = 'eager';
    return i.decode ? i.decode().catch(function () { }) : null;
  })).then(function () { s.classList.add('pret'); });
  var debut = new IntersectionObserver(function (e) {
    if (!e[0].isIntersecting) return;
    debut.disconnect();
    charger(2);
    pret.then(function () { w.setTimeout(function () { s.classList.add('joue1'); }, 250); });
  }, { threshold: 0.6 });
  debut.observe(s.querySelector('.vitre'));
})();
