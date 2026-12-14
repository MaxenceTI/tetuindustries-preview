/* Fait vivre les trois barres dans leur cadre.
   Chaque cadre defile pour lui-meme : la barre reagit au defilement du cadre,
   jamais a celui de la page. */
(function () {
  'use strict';

  /* A : elle se replie des qu'on descend */
  var cadreA = document.querySelector('[data-mq="a"] .mq-scroll');
  var barreA = document.querySelector('[data-nav-a]');
  if (cadreA && barreA) {
    cadreA.addEventListener('scroll', function () {
      barreA.classList.toggle('est-reduite', cadreA.scrollTop > 40);
    }, { passive: true });
  }

  /* B : le repere glisse sous le lien survole, et revient a la page en cours */
  var liensB = document.querySelector('[data-nav-b] .nvB-liens');
  var jauge = document.querySelector('[data-nav-b-jauge]');
  if (liensB && jauge) {
    var place = function (a) {
      if (!a) return;
      jauge.style.width = a.offsetWidth + 'px';
      jauge.style.transform = 'translateX(' + a.offsetLeft + 'px)';
    };
    var courant = function () { return liensB.querySelector('a[aria-current]') || liensB.querySelector('a'); };
    [].forEach.call(liensB.querySelectorAll('a'), function (a) {
      a.addEventListener('mouseenter', function () { place(a); });
      a.addEventListener('focus', function () { place(a); });
    });
    liensB.addEventListener('mouseleave', function () { place(courant()); });
    liensB.addEventListener('click', function (e) {
      var a = e.target.closest('a');
      if (!a) return;
      e.preventDefault();
      [].forEach.call(liensB.querySelectorAll('a'), function (x) { x.removeAttribute('aria-current'); });
      a.setAttribute('aria-current', 'true');
      place(a);
    });
    if (document.readyState === 'complete') place(courant());
    else window.addEventListener('load', function () { place(courant()); });
    window.addEventListener('resize', function () { place(courant()); });
  }

  /* on ne quitte pas la page depuis un exemple */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[href="#x"]');
    if (a) e.preventDefault();
  });
})();
