/* ============================================================
   choix3.js · la barre P4 et les engagements en pleine largeur
   Meme mecanique que choix2.js : chaque cadre defile pour lui-meme.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- P4 : la pastille, le bouton qui se remplit, les liens gardes ---------- */
  (function pastille() {
    var cle = 'b4';
    var barre = document.querySelector('[data-nav-' + cle + ']');
    var cadre = document.querySelector('[data-mq="' + cle + '"] .mq-scroll');
    if (!barre || !cadre) { return; }

    var ou = barre.querySelector('[data-nav-' + cle + '-ou]'),
        jus = barre.querySelector('[data-nav-' + cle + '-jus]'),
        cta = barre.querySelector('[data-nav-' + cle + '-cta]'),
        txt = barre.querySelector('[data-nav-' + cle + '-t]'),
        secs = Array.prototype.slice.call(
          document.querySelectorAll('[data-mq="' + cle + '"] .mq-faux-i section')
        ),
        dernier = '', etaitPlein = false;

    cadre.addEventListener('scroll', function () {
      barre.classList.toggle('est-reduite', cadre.scrollTop > 40);

      var course = cadre.scrollHeight - cadre.clientHeight;
      var part = course > 0 ? Math.min(1, cadre.scrollTop / course) : 0;

      barre.style.setProperty('--p', (part * 100).toFixed(1));
      if (jus) { jus.style.width = (part * 100).toFixed(1) + '%'; }

      var fini = part > 0.985;
      if (fini !== etaitPlein) {
        etaitPlein = fini;
        if (cta) { cta.classList.toggle('est-plein', fini); }
        if (txt && cta) { txt.innerHTML = cta.getAttribute(fini ? 'data-t2' : 'data-t1'); }
        /* la difference avec la P3 : est-lue elargit le bouton et ferme la
           pastille, mais ne touche plus a l'affichage des liens. */
        barre.classList.toggle('est-lue', fini);
      }

      if (!secs.length) { return; }
      var haut = cadre.getBoundingClientRect().top + 78, vu = secs[0];
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= haut) { vu = s; } });
      var titre = vu.getAttribute('data-sec');
      if (titre === dernier) { return; }
      dernier = titre;
      barre.style.setProperty('--c', vu.getAttribute('data-ton'));
      if (ou) { ou.textContent = titre; }
    }, { passive: true });
  }());

  /* ---------- T4 : l'engagement qui montre sa contrepartie ---------- */
  var eng = document.querySelector('[data-eng]');
  if (eng) {
    Array.prototype.forEach.call(eng.querySelectorAll('.eng-c'), function (c) {
      c.addEventListener('click', function () {
        var ouvert = c.classList.toggle('est-ouvert');
        c.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      });
    });
  }

  /* ---------- T2 : le rail des categories, pour la demonstration ---------- */
  var rail = document.querySelector('.nv4-rail');
  if (rail) {
    Array.prototype.forEach.call(rail.querySelectorAll('a'), function (a) {
      a.addEventListener('click', function (e) {
        e.preventDefault();
        Array.prototype.forEach.call(rail.querySelectorAll('a'), function (x) {
          x.classList.remove('est-ici');
        });
        a.classList.add('est-ici');
      });
    });
  }

}());
