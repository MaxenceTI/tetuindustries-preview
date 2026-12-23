/* =========================================================
   TETU Industries : « La fiche produit disséquée » (essai du 23/12/2026)
   Va avec assets/essai-fiche-dissequee/fiche.css. Aucune dépendance.
   Sans ce script : repères numérotés sur la fiche et liste des raisons à côté.
   Avec : chaque repère devient un bouton (aria-expanded, aria-controls) ; sa raison, prise dans la liste,
   s'ouvre dans une bulle placée juste après lui dans le document (ordre de tabulation logique).
   Échap ferme et rend le focus au repère ; un clic ailleurs ferme ; « Suivant » et « Précédent » parcourent.
   Sur téléphone, la bulle est un panneau bas : l'élément expliqué est ramené juste sous l'en-tête.
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window;
  var sec = d.querySelector('[data-fd]');
  if (!sec) return;
  var liste = sec.querySelector('[data-fd-liste]');
  var cibles = Array.prototype.slice.call(sec.querySelectorAll('[data-cible]'));
  if (!liste || cibles.length !== 6) return;
  var html = d.documentElement;
  var reduit = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var etroit = w.matchMedia ? w.matchMedia('(max-width: 899px)') : { matches: false };
  var X = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>';
  var items = [], ouvert = -1;

  cibles.forEach(function (c, i) {
    var n = i + 1;
    var src = d.getElementById('fd-n' + n);
    var marque = c.querySelector('.fd-num');
    if (!src || !marque) return;
    var titre = src.querySelector('h3');
    /* le repère devient un bouton */
    var bt = d.createElement('button');
    bt.type = 'button';
    bt.className = 'fd-pt';
    bt.id = 'fd-pt' + n;
    bt.setAttribute('aria-expanded', 'false');
    bt.setAttribute('aria-controls', 'fd-b' + n);
    bt.setAttribute('aria-label', 'Point ' + n + ' sur 6 : ' + (titre ? titre.textContent : ''));
    bt.innerHTML = '<span aria-hidden="true">' + n + '</span>';
    /* la bulle reprend le contenu de la liste (une seule source de texte) */
    var b = d.createElement('div');
    b.className = 'fd-bulle';
    b.id = 'fd-b' + n;
    b.setAttribute('role', 'group');
    b.setAttribute('aria-labelledby', 'fd-bt' + n);
    while (src.firstChild) b.appendChild(src.firstChild);
    if (titre) titre.id = 'fd-bt' + n;
    var pied = d.createElement('div');
    pied.className = 'fd-b-pied';
    pied.innerHTML = '<span class="fd-b-n">' + n + ' sur 6</span>' +
      '<button type="button" data-fd-prec>Précédent</button><button type="button" data-fd-suiv>Suivant</button>';
    b.appendChild(pied);
    var x = d.createElement('button');
    x.type = 'button';
    x.className = 'fd-b-x';
    x.setAttribute('aria-label', 'Fermer');
    x.innerHTML = X;
    b.appendChild(x);
    marque.parentNode.replaceChild(bt, marque);
    bt.parentNode.insertBefore(b, bt.nextSibling);
    items.push({ c: c, bt: bt, b: b });

    bt.addEventListener('click', function () { if (ouvert === i) ferme(true); else ouvre(i, false); });
    x.addEventListener('click', function () { ferme(true); });
    pied.querySelector('[data-fd-prec]').addEventListener('click', function () { ouvre((i + 5) % 6, '[data-fd-prec]'); });
    pied.querySelector('[data-fd-suiv]').addEventListener('click', function () { ouvre((i + 1) % 6, '[data-fd-suiv]'); });
  });
  if (items.length !== 6) return;
  liste.parentNode.removeChild(liste);
  sec.classList.add('is-pret');

  function ouvre(i, garde) {
    if (ouvert > -1 && ouvert !== i) ferme(false, true);
    var it = items[i];
    ouvert = i;
    sec.classList.add('is-ouvert', 'fd-vu');
    it.c.classList.add('is-actif');
    it.bt.setAttribute('aria-expanded', 'true');
    it.b.classList.add('is-on');
    if (etroit.matches) {
      html.classList.add('fd-panneau');
      montre(it.c);
    } else {
      cadre(it.b);
    }
    /* « Suivant » et « Précédent » gardent le focus sur le même bouton, dans la nouvelle bulle */
    if (garde) { var f = it.b.querySelector(garde); if (f) f.focus({ preventScroll: true }); }
  }
  function ferme(rendFocus, sansFocus) {
    if (ouvert < 0) return;
    var it = items[ouvert];
    var avaitFocus = it.b.contains(d.activeElement);
    ouvert = -1;
    sec.classList.remove('is-ouvert');
    it.c.classList.remove('is-actif');
    it.bt.setAttribute('aria-expanded', 'false');
    it.b.classList.remove('is-on');
    html.classList.remove('fd-panneau');
    if (!sansFocus && (rendFocus || avaitFocus)) it.bt.focus({ preventScroll: true });
  }
  /* téléphone : l'élément expliqué remonte sous l'en-tête, au-dessus du panneau */
  function montre(el) {
    var r = el.getBoundingClientRect();
    var hd = d.querySelector('.hd-fixe .hd-in, .hd-fixe');
    var haut = (hd ? hd.getBoundingClientRect().bottom : 70) + 18;
    var b = items[ouvert].b.getBoundingClientRect();
    var bas = w.innerHeight - (b.height || w.innerHeight * 0.4) - 18;
    if (r.top >= haut && r.bottom <= bas) return;
    w.scrollTo({ top: Math.round(w.pageYOffset + r.top - haut), behavior: reduit ? 'auto' : 'smooth' });
  }

  /* ordinateur : si la bulle dépasse de l'écran, on défile juste ce qu'il faut */
  function cadre(b) {
    var r = b.getBoundingClientRect();
    var hd = d.querySelector('.hd-fixe .hd-in, .hd-fixe');
    var haut = (hd ? hd.getBoundingClientRect().bottom : 70) + 16;
    var dy = 0;
    if (r.bottom > w.innerHeight - 16) dy = r.bottom - (w.innerHeight - 16);
    if (r.top - dy < haut) dy = r.top - haut;
    if (Math.abs(dy) > 2) w.scrollBy({ top: Math.round(dy), behavior: reduit ? 'auto' : 'smooth' });
  }

  d.addEventListener('keydown', function (e) {
    if ((e.key === 'Escape' || e.key === 'Esc') && ouvert > -1) { e.preventDefault(); ferme(true); }
  });
  d.addEventListener('click', function (e) {
    if (ouvert < 0) return;
    if (e.target.closest && e.target.closest('.fd-bulle, .fd-pt')) return;
    ferme(false);
  });
  /* le focus quitte la bulle et son repère (tabulation) : on ferme, sans reprendre le focus */
  sec.addEventListener('focusout', function (e) {
    if (ouvert < 0) return;
    var it = items[ouvert], vers = e.relatedTarget;
    if (!vers) return;
    if (it.b.contains(vers) || it.bt === vers) return;
    if (vers.classList && vers.classList.contains('fd-pt')) return;
    ferme(false);
  });
})();
