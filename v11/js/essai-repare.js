/* =========================================================
   TETU Industries : « La boutique qui se répare » (essai du 23/12/2026)
   Va avec assets/essai-repare/repare.css. Aucune dépendance.
   Le HTML arrive avec la boutique réparée (classes ok1 à ok6 sur .rep-m) : si ce script ne tourne pas, rien ne manque.
   Ici : on remet la boutique « mal faite », on épingle l'écran (.is-pret, en CSS), puis le défilement
   choisit le plan (0 = intro, 1 à 6 = défauts, 7 = résultat). Le script ne pose que des classes, un
   attribut et la transformation de la barre de progression, et seulement quand le plan change.
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window;
  var sec = d.querySelector('[data-rep]');
  if (!sec || !('classList' in sec)) return;
  var piste = sec.querySelector('[data-rep-piste]');
  var caps = Array.prototype.slice.call(sec.querySelectorAll('.rep-c'));
  var nav = sec.querySelector('[data-rep-pas]');
  var boutons = nav ? Array.prototype.slice.call(nav.querySelectorAll('[data-aller]')) : [];
  var barre = sec.querySelector('[data-rep-barre]');
  var maquette = sec.querySelector('.rep-m');
  if (!piste || !maquette || caps.length !== 8) return;
  /* l'épinglage repose sur position:sticky, qui ne marche que si la page coupe ses débordements en
     overflow:clip (styles.css le fait sous @supports). Sinon, on garde la version lisible sans script. */
  if (!(w.CSS && CSS.supports && CSS.supports('overflow', 'clip'))) return;
  var PLANS = 8, html = d.documentElement;
  var reduit = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var etape = -1, dedans = false, rafId = 0;

  function regle(n) {
    if (n === etape) return;
    etape = n;
    /* l'état est posé sur la maquette seule : le navigateur ne recalcule pas toute la section */
    maquette.setAttribute('data-etape', String(n));
    for (var i = 1; i <= 6; i++) maquette.classList.toggle('ok' + i, i <= n);
    for (var k = 0; k < caps.length; k++) caps[k].classList.toggle('is-on', k === n);
    for (var b = 0; b < boutons.length; b++) {
      var m = b + 1;
      boutons[b].classList.toggle('is-on', m === n);
      boutons[b].classList.toggle('is-fait', m < n);
      if (m === n) boutons[b].setAttribute('aria-current', 'step'); else boutons[b].removeAttribute('aria-current');
    }
    if (barre) barre.style.transform = 'scaleX(' + Math.min(1, n / 6).toFixed(4) + ')';
  }
  /* avancement dans la piste, de 0 (début de l'épinglage) à 1 (fin) */
  function avance() {
    var r = piste.getBoundingClientRect();
    var course = r.height - w.innerHeight;
    if (course <= 0) return 1;
    return Math.min(1, Math.max(0, -r.top / course));
  }
  /* à chaque image : une lecture de position, aucune écriture tant que le plan ne change pas
     (la barre de progression avance par plan, en transition CSS) */
  function maj() {
    rafId = 0;
    regle(Math.min(PLANS - 1, Math.floor(avance() * PLANS)));
  }
  function demande() { if (!rafId) rafId = w.requestAnimationFrame(maj); }

  /* mise en route : boutique remise « mal faite » sans transition, puis plan selon la position actuelle */
  sec.classList.add('rep-init', 'is-pret');
  if (nav) nav.hidden = false;
  maj();
  w.requestAnimationFrame(function () { w.requestAnimationFrame(function () { sec.classList.remove('rep-init'); }); });

  /* on n'écoute le défilement que lorsque la scène est proche de l'écran */
  function ecoute(on) {
    if (on === dedans) return;
    dedans = on;
    if (on) { w.addEventListener('scroll', demande, { passive: true }); demande(); }
    else w.removeEventListener('scroll', demande);
  }
  if ('IntersectionObserver' in w) {
    new IntersectionObserver(function (es) { ecoute(es[0].isIntersecting); }, { rootMargin: '25% 0px 25% 0px' }).observe(piste);
    /* la barre d'appel du téléphone s'efface tant que l'écran épinglé occupe la vue */
    new IntersectionObserver(function (es) {
      html.classList.toggle('rep-dedans', es[0].isIntersecting);
    }, { rootMargin: '-45% 0px -45% 0px' }).observe(piste);
  } else {
    ecoute(true);
  }
  w.addEventListener('resize', demande, { passive: true });

  /* repères 1 à 6 : mènent au milieu du plan choisi */
  boutons.forEach(function (bt) {
    bt.addEventListener('click', function () {
      var n = parseInt(bt.getAttribute('data-aller'), 10);
      var r = piste.getBoundingClientRect();
      var haut = r.top + w.pageYOffset;
      var course = r.height - w.innerHeight;
      var cible = haut + course * (n + 0.5) / PLANS;
      w.scrollTo({ top: Math.round(cible), behavior: reduit ? 'auto' : 'smooth' });
    });
  });
})();
