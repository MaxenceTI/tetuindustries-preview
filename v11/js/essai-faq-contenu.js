/* Essais FAQ (point 16) et « Ce que contient une boutique » (point 18).
   Charge seulement par essai-faq-a/b.html et essai-contenu-a/b.html.
   FAQ : une seule reponse ouverte a la fois, aria-expanded tenu a jour, familles en filtres.
   Contenu B : cinq etapes en onglets (fleches, Debut, Fin). Sans JS, tout reste ouvert. */
(function (d, w) {
  'use strict';
  var reduce = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };
  var refreshTimer = null;
  function refresh(delay) {
    clearTimeout(refreshTimer);
    refreshTimer = setTimeout(function () {
      if (w.TI && typeof w.TI.softRefresh === 'function') w.TI.softRefresh();
    }, delay || 0);
  }

  /* ---------- FAQ ---------- */
  each(d.querySelectorAll('[data-ef]'), function (zone) {
    var items = Array.prototype.slice.call(zone.querySelectorAll('[data-ef-it]'));
    if (!items.length) return;

    function poser(it, ouvert) {
      var b = it.querySelector('.ef-q');
      it.classList.toggle('is-open', ouvert);
      if (b) b.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
    }

    items.forEach(function (it) {
      poser(it, false);
      var b = it.querySelector('.ef-q');
      if (!b) return;
      b.addEventListener('click', function () {
        var ouvrir = !it.classList.contains('is-open');
        items.forEach(function (autre) {
          if (autre !== it && autre.classList.contains('is-open')) poser(autre, false);
        });
        poser(it, ouvrir);
        refresh(reduce ? 0 : 600);
      });
    });
    zone.classList.add('ef-js');

    var filtres = Array.prototype.slice.call(zone.querySelectorAll('[data-ef-f]'));
    var groupes = Array.prototype.slice.call(zone.querySelectorAll('[data-ef-grp]'));
    var annonce = zone.querySelector('[data-ef-live]');
    filtres.forEach(function (f) {
      f.addEventListener('click', function () {
        var v = f.getAttribute('data-ef-f');
        var n = 0;
        filtres.forEach(function (o) { o.setAttribute('aria-pressed', o === f ? 'true' : 'false'); });
        groupes.forEach(function (g) {
          var ok = v === '*' || g.getAttribute('data-ef-grp') === v;
          g.hidden = !ok;
          if (ok) n += g.querySelectorAll('[data-ef-it]').length;
          else each(g.querySelectorAll('[data-ef-it].is-open'), function (it) { poser(it, false); });
        });
        if (annonce) annonce.textContent = n + (n > 1 ? ' questions affichées' : ' question affichée');
        refresh(0);
      });
    });
  });

  /* ---------- Contenu B : les etapes en onglets ---------- */
  each(d.querySelectorAll('[data-ec-b]'), function (zone) {
    var barre = zone.querySelector('[data-ec-tabs]');
    if (!barre) return;
    var onglets = Array.prototype.slice.call(barre.querySelectorAll('[role="tab"]'));
    var panneaux = onglets.map(function (t) { return d.getElementById(t.getAttribute('aria-controls')); });
    if (!onglets.length || panneaux.some(function (p) { return !p; })) return;
    var actuel = -1;

    function montrer(i, focus) {
      if (i === actuel) { if (focus) onglets[i].focus(); return; }
      onglets.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panneaux[j].hidden = !on;
        if (on && actuel >= 0 && !reduce) {
          panneaux[j].classList.remove('is-in');
          void panneaux[j].offsetWidth;
          panneaux[j].classList.add('is-in');
        }
      });
      actuel = i;
      /* sur telephone la barre defile : l onglet choisi reste visible */
      if (barre.scrollWidth > barre.clientWidth) {
        var t = onglets[i], g = t.offsetLeft - barre.offsetLeft;
        if (g < barre.scrollLeft || g + t.offsetWidth > barre.scrollLeft + barre.clientWidth * .8) barre.scrollLeft = Math.max(0, g - 8);
      }
      if (focus) onglets[i].focus();
      refresh(0);
    }

    panneaux.forEach(function (p) { p.tabIndex = 0; });
    zone.querySelector('.ec-b-panels').classList.add('est-onglets');
    barre.hidden = false;
    onglets.forEach(function (t, i) {
      t.addEventListener('click', function () { montrer(i, false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, n = null, last = onglets.length - 1;
        if (k === 'ArrowRight') n = i === last ? 0 : i + 1;
        else if (k === 'ArrowLeft') n = i === 0 ? last : i - 1;
        else if (k === 'Home') n = 0;
        else if (k === 'End') n = last;
        if (n !== null) { e.preventDefault(); montrer(n, true); }
      });
    });
    montrer(0, false);
  });
})(document, window);
