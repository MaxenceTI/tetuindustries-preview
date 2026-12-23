/* Essai du bouton de l'en-tête : sélecteur Actuel / A / B et avancement de la lecture (--lu, lu en transform). */
(function () {
  'use strict';
  var d = document, w = window, h = d.documentElement;
  var DESC = {
    actuel: 'Le bouton se remplit de rouge au fil de la lecture.',
    a: 'Le bouton reste clair. Un filet rouge se trace sous son texte, le bouton se remplit à la fin de la page.',
    b: 'Le bouton est rouge dès le départ. La lecture se trace sur le bas de l’en-tête.'
  };
  var btns = d.querySelectorAll('[data-eb]'), desc = d.querySelector('[data-eb-d]');
  var suivent = d.querySelectorAll('.eb-filet, .eb-lecture');
  function choisir(v) {
    h.setAttribute('data-bouton', v);
    for (var i = 0; i < btns.length; i++) btns[i].setAttribute('aria-pressed', btns[i].getAttribute('data-eb') === v ? 'true' : 'false');
    if (desc) desc.textContent = DESC[v];
  }
  for (var i = 0; i < btns.length; i++) btns[i].addEventListener('click', function () { choisir(this.getAttribute('data-eb')); });
  var prevu = false;
  function lire() {
    prevu = false;
    var max = Math.max(1, h.scrollHeight - w.innerHeight);
    var lu = Math.min(1, Math.max(0, (w.scrollY || 0) / max)).toFixed(4);
    for (var k = 0; k < suivent.length; k++) suivent[k].style.setProperty('--lu', lu);
  }
  w.addEventListener('scroll', function () { if (!prevu) { prevu = true; w.requestAnimationFrame(lire); } }, { passive: true });
  w.addEventListener('resize', lire);
  lire();
})();
