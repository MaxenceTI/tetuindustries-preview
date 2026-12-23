/* Accueil court (essai) : « Et vous, comment vendez-vous ? »
   Sur ordinateur, la liste des façons de vendre devient un index : on passe ou on clique sur une ligne,
   sa boutique s'affiche à droite. Sans ce script, ou sur téléphone, les six boutiques restent affichées.
   Aucune écoute du défilement ici. */
(function () {
  'use strict';
  var d = document, w = window, liste = d.querySelector('[data-fv]');
  if (!liste || !w.matchMedia) return;
  var lignes = Array.prototype.slice.call(liste.children);
  var large = w.matchMedia('(min-width: 900px)'), actif = 0, attente = null, boutons = [];

  function choisir(i) {
    actif = i;
    lignes.forEach(function (l, k) { l.classList.toggle('is-on', k === i); });
    boutons.forEach(function (b, k) { b.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
  }
  function monter() {
    if (boutons.length) return;
    lignes.forEach(function (l, i) {
      var t = l.querySelector('.fv-t'), b = d.createElement('button');
      b.type = 'button';
      while (t.firstChild) b.appendChild(t.firstChild);
      t.appendChild(b);
      b.addEventListener('click', function () { clearTimeout(attente); choisir(i); });
      /* la souris qui traverse la liste ne fait pas clignoter les images : 90 ms d'arrêt suffisent */
      b.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        clearTimeout(attente);
        attente = setTimeout(function () { choisir(i); }, 90);
      });
      b.addEventListener('pointerleave', function () { clearTimeout(attente); });
      b.addEventListener('keydown', function (e) {
        var pas = e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0;
        if (!pas) return;
        e.preventDefault();
        var n = (i + pas + boutons.length) % boutons.length;
        boutons[n].focus(); choisir(n);
      });
      boutons.push(b);
    });
    liste.classList.add('is-index');
    choisir(actif);
  }
  function demonter() {
    if (!boutons.length) return;
    clearTimeout(attente);
    boutons.forEach(function (b) { var t = b.parentNode; while (b.firstChild) t.insertBefore(b.firstChild, b); t.removeChild(b); });
    boutons = [];
    liste.classList.remove('is-index');
  }
  function regler() { if (large.matches) monter(); else demonter(); }
  regler();
  if (large.addEventListener) large.addEventListener('change', regler);
})();

/* Construction, ordinateur : la maquette est ici plus grande que sur l'accueil actuel, et sur un écran peu
   haut (1366 x 700) le départ prévu par js/scroll.js (centre de la maquette à 62 % de l'écran) arrivait trop
   tard : on pouvait s'arrêter devant un cadre vide. Le montage part donc dès que la maquette est aux deux
   tiers visible, par le bouton « Revoir le montage » que scroll.js a déjà posé. S'il est parti, rien. */
(function () {
  'use strict';
  var d = document, w = window, sec = d.querySelector('[data-build]'), fig = sec && sec.querySelector('[data-browser]');
  if (!fig || !('IntersectionObserver' in w) || !w.matchMedia('(min-width: 900px) and (prefers-reduced-motion: no-preference)').matches) return;
  var essais = 0;
  function lancer() {
    var b = sec.querySelector('.build-revoir');
    if (!b) { if (++essais < 25) setTimeout(lancer, 200); return; }
    if (!sec.querySelector('[data-step].is-on')) b.click();
  }
  new IntersectionObserver(function (es, o) {
    if (!es.some(function (e) { return e.intersectionRatio >= 0.66; })) return;
    o.disconnect(); lancer();
  }, { threshold: [0.66, 0.8] }).observe(fig);
})();
