/* À propos simple : la boutique se dessine, se code, se termine. Une fois, quand on la voit ; ensuite, trois choix.
   Tout l'habillage est en CSS (:has) : ce script ne fait que cocher les choix à l'heure dite. */
(function () {
  'use strict';
  var d = document, w = window, a = d.querySelector('[data-atelier]');
  if (!a) return;
  var choix = {}, minuteurs = [];
  a.querySelectorAll('input').forEach(function (i) { choix[i.value] = i; });
  function finir() { choix.remets.checked = true; a.classList.add('pret', 'trace'); }
  if (w.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in w)) { finir(); return; }
  choix.dessine.checked = true;
  a.classList.add('pret');
  function stop() { minuteurs.forEach(w.clearTimeout); minuteurs = []; vu.disconnect(); a.classList.add('trace'); }
  function dans(ms, f) { minuteurs.push(w.setTimeout(f, ms)); }
  /* le croquis se trace dès qu'on voit la feuille ; le code et la couleur attendent que le vélo soit à l'écran */
  var debut = 0, vu = new IntersectionObserver(function (es) {
    es.forEach(function (e) {
      if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
      vu.unobserve(e.target);
      if (!debut) { debut = Date.now(); a.classList.add('trace'); }
      if (e.target.className !== 'repere') return;
      var attente = Math.max(0, 2400 - (Date.now() - debut));
      dans(attente, function () { choix.code.checked = true; });
      dans(attente + 2700, function () { choix.remets.checked = true; });
    });
  }, { rootMargin: '0px 0px -10% 0px' });
  /* le visiteur choisit : l'enchaînement s'arrête et ne reprend pas */
  a.addEventListener('change', stop);
  a.querySelector('.gestes').addEventListener('pointerdown', stop);
  vu.observe(a.querySelector('.table'));
  vu.observe(a.querySelector('.repere'));
})();
