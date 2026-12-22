/* =========================================================================
   Faufil : mouvement. Un fil de bâti qui se tire au défilement dans
   « Comment ça marche », le métrage qui défile quand on change une réponse,
   et un léger relief sur la bande photo. Transform et opacity seulement ;
   sans script ou en mouvement réduit, tout reste lisible et immobile.
   ========================================================================= */
(function () {
  'use strict';
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function borne(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ---------- Le fil de bâti ---------- */
  function fil() {
    var liste = $('.trois');
    if (!liste) return;
    var etapes = $$('li', liste);
    var boite = document.createElement('div');
    boite.className = 'fil-bati';
    boite.setAttribute('aria-hidden', 'true');
    boite.innerHTML = '<span class="fil-bati__piste"><span class="fil-bati__fil"></span></span><svg class="fil-bati__aiguille" viewBox="0 0 64 16" focusable="false"><path d="M2 8h46"/><path class="fil-bati__chas" d="M48 5.5h8a2.5 2.5 0 0 1 0 5h-8z"/><path d="M58 8h4"/></svg>';
    liste.insertBefore(boite, liste.firstChild);
    liste.classList.add('a-fil');
    if (calme) { boite.classList.add('est-fini'); etapes.forEach(function (li) { li.classList.add('est-cousu'); }); return; }
    var filEl = $('.fil-bati__fil', boite), aig = $('.fil-bati__aiguille', boite), att = false;
    function maj() {
      att = false;
      var r = liste.getBoundingClientRect(), vh = window.innerHeight;
      var p = borne((vh * .82 - r.top) / (r.height + vh * .25));
      var vert = boite.offsetHeight > boite.offsetWidth, lg = vert ? boite.offsetHeight : boite.offsetWidth;
      filEl.style.transform = vert ? 'translate3d(0,' + ((p - 1) * 100).toFixed(2) + '%,0)' : 'translate3d(' + ((p - 1) * 100).toFixed(2) + '%,0,0)';
      aig.style.transform = vert ? 'translate3d(0,' + (p * lg).toFixed(1) + 'px,0) rotate(90deg)' : 'translate3d(' + (p * lg).toFixed(1) + 'px,0,0)';
      aig.style.opacity = p > 0 && p < 1 ? 1 : 0;
      etapes.forEach(function (li, i) {
        var seuil = vert ? (li.offsetTop + 30) / lg : (i * 2 + 1) / (etapes.length * 2);
        li.classList.toggle('est-cousu', p >= seuil * .96);
      });
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(maj); } }, { passive: true });
    window.addEventListener('resize', maj);
    maj();
  }

  /* ---------- Le métrage défile quand une réponse change ---------- */
  function metrage() {
    var nb = $('#essai-nb');
    if (!nb || calme || !('MutationObserver' in window)) return;
    var avant = nb.textContent, enCours = false;
    function nombre(t) { var m = /(\d+(?:,\d+)?)/.exec(t); return m ? parseFloat(m[1].replace(',', '.')) : NaN; }
    new MutationObserver(function () {
      if (enCours) return;
      var cible = nb.textContent, a = nombre(avant), b = nombre(cible);
      if (cible === avant || isNaN(a) || isNaN(b)) { avant = cible; return; }
      var t0 = null, gabarit = cible.replace(/\d+(?:,\d+)?/, '#');
      avant = cible;
      nb.classList.remove('a-change'); void nb.offsetWidth; nb.classList.add('a-change');
      function pas(ts) {
        if (t0 === null) t0 = ts;
        var k = borne((ts - t0) / 520), v = a + (b - a) * (1 - Math.pow(1 - k, 3));
        enCours = true;
        nb.textContent = k < 1 ? gabarit.replace('#', v.toFixed(2).replace('.', ',')) : cible;
        enCours = false;
        if (k < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
    }).observe(nb, { childList: true, characterData: true, subtree: true });
  }

  /* ---------- Relief de la bande photo ---------- */
  function relief() {
    var img = $('.bande-photo img');
    if (!img || calme) return;
    var att = false;
    function maj() {
      att = false;
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var k = (r.top + r.height / 2) / window.innerHeight - .5;
      img.style.transform = 'translate3d(0,' + (k * -16).toFixed(2) + '%,0) scale(1.22)';
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(maj); } }, { passive: true });
    maj();
  }

  function init() { fil(); metrage(); relief(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
