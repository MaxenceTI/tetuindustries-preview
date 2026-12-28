/* TETU Industries, socle simple (essai du 23/12) : menu du téléphone, barre d'appel, apparition discrète.
   Seul, sans bibliothèque. Aucune écoute du défilement : des IntersectionObserver.
   Sans ce script, la page se lit en entier et les trois liens restent dans l'en-tête. */
(function () {
  'use strict';
  var d = document, w = window, h = d.documentElement;
  h.classList.add('js');

  /* ---------- Menu du téléphone ---------- */
  var b = d.querySelector('.menu-bouton'), m = d.querySelector('.menu'), main = d.querySelector('main'), pied = d.querySelector('footer');
  function menu(ouvert, rendre) {
    h.classList.toggle('menu-ouvert', ouvert);
    b.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    b.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
    if (main) main.inert = ouvert;
    if (pied) pied.inert = ouvert;
    if (rendre) b.focus();
  }
  if (b && m) {
    b.addEventListener('click', function () { menu(b.getAttribute('aria-expanded') !== 'true'); });
    m.addEventListener('click', function (e) { if (e.target.closest('a')) menu(false); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && h.classList.contains('menu-ouvert')) menu(false, true); });
    w.matchMedia('(min-width: 1024px)').addEventListener('change', function (e) { if (e.matches) menu(false); });
  }

  if (!('IntersectionObserver' in w)) return;

  /* ---------- En-tête : un fond dès qu'on quitte le haut de la page ---------- */
  var haut = d.createElement('div');
  haut.style.cssText = 'position:absolute;top:0;left:0;width:1px;height:24px';
  haut.setAttribute('aria-hidden', 'true');
  d.body.appendChild(haut);
  new IntersectionObserver(function (e) { h.classList.toggle('est-descendu', !e[0].isIntersecting); }).observe(haut);

  /* ---------- Barre du téléphone : là quand aucun grand bouton d'appel n'est à l'écran ---------- */
  var barre = d.querySelector('.barre'), vus = [];
  if (barre) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        var k = vus.indexOf(e.target);
        if (e.isIntersecting && k < 0) vus.push(e.target);
        if (!e.isIntersecting && k > -1) vus.splice(k, 1);
      });
      barre.classList.toggle('est-la', !vus.length);
    });
    d.querySelectorAll('main a.bouton[href*="rendez-vous"],footer').forEach(function (e) { io.observe(e); });
  }

  /* ---------- Apparition discrète des blocs [data-app] encore sous l'écran ---------- */
  /* les titres de section et le nom gravé entrent partout ; [data-app="monte"] pour un bloc ; [data-fixe] pour s'en passer */
  d.querySelectorAll('main .zone:not(.zone-tete) .t2:not([data-fixe])').forEach(function (e) { e.setAttribute('data-app', ''); e.classList.add('titre-sort'); });
  d.querySelectorAll('.foot-gravure svg').forEach(function (e) { e.setAttribute('data-app', ''); e.classList.add('nom-monte'); });
  d.querySelectorAll('[data-app="monte"]').forEach(function (e) { e.classList.add('monte'); });
  var app = [].slice.call(d.querySelectorAll('[data-app]'));
  if (app.length && !w.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var vu = new IntersectionObserver(function (es, o) {
      es.forEach(function (e) {
        var el = e.target;
        if (e.isIntersecting || e.boundingClientRect.top < 0) { el.classList.add('apparait'); el.classList.remove('attend'); o.unobserve(el); }
        else if (!el.classList.contains('apparait')) el.classList.add('attend');
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    app.forEach(function (el) { vu.observe(el); });
  }
})();
