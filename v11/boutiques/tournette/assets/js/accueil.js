/* =========================================================================
   Tournette : accueil
   Prochaines séances, ateliers phares, phrase de recherche, bon en vitrine.
   ========================================================================= */
(function () {
  'use strict';
  var T = window.TRN, $ = T.$, $$ = T.$$;

  /* ---------- Les trois prochaines séances où il reste de la place ---------- */
  var zone = $('[data-prochaines]');
  if (zone) {
    var suivants = T.ATELIERS.map(function (a) { return { a: a, c: T.prochain(a) }; })
      .filter(function (x) { return x.c; })
      .sort(function (x, y) { return (x.c.date + x.c.h) < (y.c.date + y.c.h) ? -1 : 1; })
      .slice(0, 3);
    zone.innerHTML = suivants.map(function (x, i) {
      var d = T.date(x.c.date), r = T.reste(x.c);
      return '<li class="seance" data-apparait style="--retard:' + (i * 0.08) + 's">' +
        '<div class="seance__date teinte-' + x.a.teinte + '"><span>' + T.JOURS_C[d.getDay()] + '</span><b>' + d.getDate() + '</b><span>' + T.MOIS_C[d.getMonth()] + '</span></div>' +
        '<div><h3><a href="' + T.lienAtelier(x.a, x.c) + '">' + x.a.nom + '</a></h3>' +
        '<p class="seance__h">' + (x.a.jours === 2 ? 'Deux jours, ' : '') + T.horaire(x.a, x.c.h) + '</p>' +
        '<p class="places' + (r <= 3 ? ' places--peu' : '') + '">' + T.jauge(x.c.cap, r) + '<span>' + T.placesTxt(x.a, r) + '</span></p></div></li>';
    }).join('');
    T.observer($$('[data-apparait]', zone));
  }

  /* ---------- Geste d'arrivée : la paroi monte, puis la pastille compte jusqu'à dix ---------- */
  var compteur = $('[data-compteur]');
  if (compteur && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var dix = +compteur.getAttribute('data-compteur'), t0 = 0;
    compteur.textContent = '1';
    var pas = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0 - 500) / 700);
      if (k > 0) compteur.textContent = Math.max(1, Math.round(dix * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }

  /* ---------- Quatre ateliers pour commencer ---------- */
  var phares = $('[data-phares]');
  if (phares) {
    phares.innerHTML = ['initiation-tour', 'modelage', 'atelier-duo', 'stage-week-end'].map(function (id) { return T.carte(T.atelier(id)); }).join('');
  }

  /* ---------- La phrase : compte en direct, puis envoi vers la liste filtrée ---------- */
  var phrase = $('[data-phrase]');
  if (phrase) {
    var n = $('[data-phrase-n]', phrase), bouton = $('button[type="submit"]', phrase);
    var compter = function () {
      var f = {
        niveau: [phrase.niveau.value], duree: [],
        jour: phrase.jour.value === '' ? [] : [+phrase.jour.value],
        budget: phrase.budget.value ? [phrase.budget.value] : []
      };
      var nb = T.ATELIERS.filter(function (a) { return T.correspond(a, f); }).length;
      n.textContent = nb === 0 ? 'Aucun atelier ne coche ces trois cases.' : nb === 1 ? 'Un atelier vous correspond.' : nb + ' ateliers vous correspondent.';
      bouton.firstChild.nodeValue = nb === 0 ? 'Voir tous les ateliers' : nb === 1 ? 'Voir cet atelier' : 'Voir ces ' + nb + ' ateliers';
      return nb;
    };
    /* chaque liste prend la largeur du mot choisi, pour que la phrase reste une phrase */
    var regle = document.createElement('span');
    regle.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0';
    var ajuster = function () {
      $$('select', phrase).forEach(function (s) {
        var cs = getComputedStyle(s);
        regle.style.fontFamily = cs.fontFamily; regle.style.fontSize = cs.fontSize; regle.style.fontWeight = cs.fontWeight;
        regle.style.fontVariationSettings = cs.fontVariationSettings; regle.style.letterSpacing = cs.letterSpacing;
        regle.textContent = s.options[s.selectedIndex].text;
        s.style.width = Math.ceil(regle.getBoundingClientRect().width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 6) + 'px';
      });
    };
    phrase.appendChild(regle);
    ajuster();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuster);
    window.addEventListener('resize', ajuster);
    phrase.addEventListener('change', function () { ajuster(); compter(); });
    phrase.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!compter()) { location.href = 'collection.html'; return; }
      var q = ['niveau=' + phrase.niveau.value];
      if (phrase.jour.value !== '') q.push('jour=' + phrase.jour.value);
      if (phrase.budget.value) q.push('budget=' + phrase.budget.value);
      location.href = 'collection.html?' + q.join('&');
    });
    compter();
  }

  /* ---------- Le bon cadeau en vitrine ---------- */
  var vitrine = $('[data-bon-vitrine]');
  if (vitrine) {
    var fin = new Date(T.AUJ.getFullYear() + 1, T.AUJ.getMonth(), T.AUJ.getDate());
    vitrine.innerHTML = T.bonSVG({
      theme: 'faience', pour: 'Camille', de: 'Léa',
      message: 'Depuis le temps que tu dis «\u00a0un jour, je m’y mets\u00a0». Ce jour est arrivé, et le tablier est fourni.',
      valeur: T.euros(80), sous: 'sur tous les ateliers', code: 'TRN-7KQ2-M4XD',
      validite: 'Valable 12 mois, jusqu’au ' + T.dateSimple(fin, true),
      alt: 'Un bon cadeau Tournette de 80 euros, pour Camille, de la part de Léa.'
    });
  }
})();
