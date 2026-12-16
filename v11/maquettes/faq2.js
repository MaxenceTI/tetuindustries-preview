/* ==========================================================================
   faq2.js — le clic repare
   Trois regles : une seule reponse ouverte a la fois, le bouton dit ce qu'il
   ouvre, et la reponse courte reste lisible meme si on ne clique jamais.
   ========================================================================== */
(function () {
  'use strict';

  var racine = document.querySelector('[data-q2]');
  if (!racine) { return; }

  var entrees = Array.prototype.slice.call(racine.querySelectorAll('.q2-i'));
  var filtres = Array.prototype.slice.call(racine.querySelectorAll('[data-q2-f]'));
  var cpt     = racine.querySelector('[data-q2-cpt]');
  var vide    = racine.querySelector('[data-q2-vide]');

  /* --- ouvrir / fermer ---------------------------------------------------- */

  function fermer(i) {
    var b = i.querySelector('[data-q2-b]');
    var a = i.querySelector('[data-q2-a]');
    if (!b || !a) { return; }
    i.classList.remove('est-ouvert');
    b.setAttribute('aria-expanded', 'false');
    /* on remet hidden a la fin de la transition, sinon la fermeture saute */
    setTimeout(function () {
      if (!i.classList.contains('est-ouvert')) { a.hidden = true; }
    }, 420);
  }

  function ouvrir(i) {
    var b = i.querySelector('[data-q2-b]');
    var a = i.querySelector('[data-q2-a]');
    if (!b || !a) { return; }
    a.hidden = false;
    /* un reflux, pour que la transition de grid-template-rows parte de 0fr */
    void a.offsetHeight;
    i.classList.add('est-ouvert');
    b.setAttribute('aria-expanded', 'true');
  }

  entrees.forEach(function (i) {
    var b = i.querySelector('[data-q2-b]');
    if (!b) { return; }
    b.addEventListener('click', function () {
      var ouvert = i.classList.contains('est-ouvert');
      /* une seule a la fois : la page ne s'allonge jamais sous les doigts */
      entrees.forEach(function (autre) {
        if (autre !== i && autre.classList.contains('est-ouvert')) { fermer(autre); }
      });
      if (ouvert) { fermer(i); } else { ouvrir(i); }
    });
  });

  /* --- les filtres -------------------------------------------------------- */

  function filtrer(fam) {
    var n = 0;
    entrees.forEach(function (i) {
      var ok = fam === '*' || i.getAttribute('data-fam') === fam;
      i.hidden = !ok;
      if (ok) { n++; }
      /* une reponse ouverte dans une entree qu'on cache doit se refermer */
      if (!ok && i.classList.contains('est-ouvert')) { fermer(i); }
    });
    if (cpt) { cpt.textContent = n + (n > 1 ? ' questions' : ' question'); }
    if (vide) { vide.hidden = n > 0; }
  }

  filtres.forEach(function (b) {
    b.addEventListener('click', function () {
      filtres.forEach(function (autre) {
        var on = autre === b;
        autre.classList.toggle('est-on', on);
        autre.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      filtrer(b.getAttribute('data-q2-f') || '*');
    });
  });

  filtrer('*');
})();
