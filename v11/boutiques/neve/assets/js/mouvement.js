/* =========================================================================
   Névé : mouvement. La scène « la semaine, jour par jour » : au défilement,
   un skieur descend la courbe du prix par jour, du premier au septième jour,
   et les chiffres du pack suivent. Lit le même barème que la page Réserver.
   Transform et opacity seulement ; sans script ou en mouvement réduit,
   la scène s'affiche au septième jour, immobile.
   ========================================================================= */
(function () {
  'use strict';
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NS = 'http://www.w3.org/2000/svg';
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function borne(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function r1(n) { return Math.round(n * 10) / 10; }

  function semaine(sec) {
    var NV = window.NV;
    if (!NV || !NV.art || !NV.prixArt) return;
    var PACK = ['arolle', 'aplomb', 'aiguille', 'dome'];
    function prixPack(n) { var t = 0; PACK.forEach(function (id) { t += NV.prixArt(NV.art(id), n); }); return Math.round(t * 100) / 100; }
    var journee = prixPack(1), tot = [], pj = [], i;
    for (i = 1; i <= 7; i++) { tot.push(prixPack(i)); pj.push(tot[i - 1] / i); }

    /* la courbe : le prix par jour, du 1er au 7e jour */
    var W = 1000, H = 360, gx = 46, haut = 44, bas = 268, max = pj[0], min = pj[6], pts = [];
    for (i = 0; i < 7; i++) pts.push([gx + i * (W - 2 * gx) / 6, haut + (max - pj[i]) / (max - min) * (bas - haut)]);
    var trace = pts.map(function (p, k) { return (k ? 'L' : 'M') + r1(p[0]) + ' ' + r1(p[1]); }).join('');
    var bandes = '', paliers = NV.PALIERS || [];
    paliers.forEach(function (pa, k) {
      var a = pa.de - 1, b = pa.a ? pa.a - 1 : 6, x0 = (a ? (pts[a - 1][0] + pts[a][0]) / 2 : gx - 30), x1 = (b < 6 ? (pts[b][0] + pts[b + 1][0]) / 2 : W - gx + 30);
      bandes += '<g class="sem__bande" data-p="' + k + '"><rect x="' + r1(x0) + '" y="300" width="' + r1(x1 - x0 - 4) + '" height="4"/><text x="' + r1((x0 + x1 - 4) / 2) + '" y="332">' + pa.court + '</text></g>';
    });
    var jours = pts.map(function (p, k) {
      return '<g class="sem__j" data-j="' + (k + 1) + '"><line x1="' + r1(p[0]) + '" y1="' + r1(p[1] + 10) + '" x2="' + r1(p[0]) + '" y2="290"/><circle cx="' + r1(p[0]) + '" cy="' + r1(p[1]) + '" r="6"/><text x="' + r1(p[0]) + '" y="' + r1(p[1] + 34) + '">' + NV.euros(Math.round(pj[k] * 100) / 100) + '</text></g>';
    }).join('');
    var skieur = '<g class="sem__skieur"><g class="sem__skieur-in">' +
      '<path class="sem__ski" d="M-24 6 L22 6 Q28 6 30 1"/>' +
      '<path class="sem__corps" d="M-4 4 L2 -10 L-6 -22 M2 -10 L12 -2 M-6 -22 L6 -30 M-6 -22 L-16 -12"/>' +
      '<circle class="sem__tete" cx="9" cy="-36" r="5.5"/>' +
      '<path class="sem__baton" d="M-16 -12 L-28 4 M12 -2 L20 6"/></g></g>';
    var svg = '<svg class="sem__svg" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true" focusable="false">' +
      '<path class="sem__neige" d="' + trace + 'L' + (W - gx) + ' 290L' + gx + ' 290Z"/>' +
      '<path class="sem__l" d="' + trace + '"/>' + jours + bandes + skieur + '</svg>';
    var scene = $('.sem__courbe', sec);
    scene.innerHTML = svg;

    var vJ = $('[data-sem="j"]', sec), vT = $('[data-sem="t"]', sec), vP = $('[data-sem="p"]', sec), vPal = $('[data-sem="pal"]', sec), vE = $('[data-sem="e"]', sec);
    var sk = $('.sem__skieur', sec), skIn = $('.sem__skieur-in', sec), gj = $$('.sem__j', sec), gb = $$('.sem__bande', sec);
    var actuel = 0, piste = $('.sem__piste', sec);
    function chiffres(n) {
      if (n === actuel) return;
      actuel = n;
      vJ.textContent = n + (n > 1 ? ' jours' : ' jour');
      vT.textContent = NV.euros(tot[n - 1]);
      vP.textContent = NV.euros(Math.round(pj[n - 1] * 100) / 100);
      vPal.textContent = NV.palier(n).nom;
      var eco = Math.round((journee * n - tot[n - 1]) * 100) / 100;
      vE.textContent = eco > 0 ? NV.euros(eco) : '0 €';
      gj.forEach(function (g, k) { g.classList.toggle('est-passe', k < n); g.classList.toggle('est-la', k === n - 1); });
      var pal = paliers.indexOf(NV.palier(n));
      gb.forEach(function (g, k) { g.classList.toggle('est-la', k === pal); g.classList.toggle('est-passe', k <= pal); });
      $$('.sem__chiffres dd', sec).forEach(function (d) { d.classList.remove('a-change'); void d.offsetWidth; d.classList.add('a-change'); });
    }
    function rendre(p) {
      var d = 1 + 6 * p, k = Math.min(5, Math.floor(d - 1)), f = d - 1 - k, a = pts[k], b = pts[k + 1];
      var x = a[0] + (b[0] - a[0]) * f, y = a[1] + (b[1] - a[1]) * f, ang = Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
      sk.setAttribute('transform', 'translate(' + r1(x) + ' ' + r1(y - 7) + ')');
      skIn.setAttribute('transform', 'rotate(' + r1(ang) + ') scale(' + (window.innerWidth < 700 ? 2.3 : 1.6) + ')');
      chiffres(Math.min(7, Math.round(d)));
    }
    sec.classList.add('sem-pret');
    if (calme) { sec.classList.add('sem-fixe'); rendre(1); return; }
    var att = false;
    function lire() {
      att = false;
      var r = piste.getBoundingClientRect(), course = piste.offsetHeight - window.innerHeight;
      rendre(course > 0 ? borne((-r.top) / course * 1.08) : 1);
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(lire); } }, { passive: true });
    window.addEventListener('resize', lire);
    lire();
  }

  /* ---------- Relief : parallaxe de l’ancien héros (sans effet si l’élément est absent) ---------- */
  function relief() {
    var c = $('.hero__carte');
    if (!c || calme) return;
    var att = false;
    function maj() { att = false; var y = window.scrollY; if (y < 1000) c.style.transform = 'translate3d(0,' + (y * .18).toFixed(1) + 'px,0)'; }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(maj); } }, { passive: true });
  }

  function init() {
    relief();
    var sec = $('[data-semaine]');
    if (sec) { try { semaine(sec); } catch (e) { sec.classList.remove('sem-pret'); } }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
