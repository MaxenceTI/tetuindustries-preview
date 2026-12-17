/* ==========================================================================
   probleme.js · la visite qui se joue toute seule, puis les cinq reparations
   ========================================================================== */
(function () {
  'use strict';

  var pb = document.querySelector('[data-pb]');
  if (!pb) { return; }

  var bq     = pb.querySelector('[data-pb-bq]');
  var ecran  = pb.querySelector('[data-pb-ecran]');
  var ring   = pb.querySelector('[data-pb-ring]');
  var marge  = pb.querySelector('[data-pb-marge]');
  var fin    = pb.querySelector('[data-pb-fin]');
  var rejBt  = pb.querySelector('[data-pb-rejouer]');
  if (!bq || !ecran || !ring || !marge) { return; }

  /* --- les cinq arrets : ou tombe l'oeil, et ce qui repare --- */
  var ARRETS = [
    { cle: 'logo',      cible: '[data-bq-nom]',        enlever: 'sans-logo' },
    { cle: 'textes',    cible: '.bq-f:first-child .bq-f-d', enlever: 'sans-textes' },
    { cle: 'avis',      cible: '.bq-f:first-child .bq-f-p', enlever: 'sans-avis' },
    { cle: 'livraison', cible: '.bq-pan',              ajouter: 'avec-liv' },
    { cle: 'legal',     cible: '.bq-pied',             ajouter: 'avec-legal' }
  ];

  var items = {};
  ARRETS.forEach(function (a) {
    items[a.cle] = marge.querySelector('[data-pb-i="' + a.cle + '"]');
  });

  var DOUX = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var minuteries = [];
  var repares = {};
  var visiteFaite = false;

  /* ----------------------------------------------------------------------
     poser l'anneau sur la cible, en mesurant pour de vrai
     ---------------------------------------------------------------------- */
  function poser(selecteur) {
    var cible = bq.querySelector(selecteur);
    if (!cible) { ring.classList.remove('est-la'); return; }
    var rc = cible.getBoundingClientRect();
    var re = ecran.getBoundingClientRect();
    if (!rc.width || !rc.height) { ring.classList.remove('est-la'); return; }
    ring.style.left   = Math.round(rc.left - re.left - 6) + 'px';
    ring.style.top    = Math.round(rc.top  - re.top  - 5) + 'px';
    ring.style.width  = Math.round(rc.width  + 12) + 'px';
    ring.style.height = Math.round(rc.height + 10) + 'px';
    ring.classList.add('est-la');
  }

  /* ----------------------------------------------------------------------
     la visite
     ---------------------------------------------------------------------- */
  function vider() {
    minuteries.forEach(clearTimeout);
    minuteries = [];
  }

  function terminer() {
    visiteFaite = true;
    ring.classList.remove('est-la');
    pb.classList.add('est-partie');
    pb.classList.add('est-finie');
    if (fin) { fin.hidden = false; }
    if (rejBt) { rejBt.hidden = false; }
    minuteries.push(setTimeout(function () {
      pb.classList.remove('est-partie');
      pb.classList.add('est-revenue');
    }, 1500));
  }

  function visiter() {
    vider();
    var pas = 2100;
    ARRETS.forEach(function (a, i) {
      minuteries.push(setTimeout(function () {
        poser(a.cible);
        ARRETS.forEach(function (b, j) {
          var it = items[b.cle];
          if (!it || repares[b.cle]) { return; }
          it.classList.toggle('est-la', j === i);
          it.classList.toggle('est-vue', j < i);
        });
      }, 500 + i * pas));
    });
    minuteries.push(setTimeout(function () {
      ARRETS.forEach(function (b) {
        var it = items[b.cle];
        if (it && !repares[b.cle]) { it.classList.remove('est-la'); it.classList.add('est-vue'); }
      });
      terminer();
    }, 500 + ARRETS.length * pas));
  }

  function toutMontrer() {
    vider();
    ARRETS.forEach(function (b) {
      var it = items[b.cle];
      if (it) { it.classList.remove('est-la'); it.classList.add('est-vue'); }
    });
    terminer();
  }

  /* ----------------------------------------------------------------------
     les cinq reparations
     ---------------------------------------------------------------------- */
  var bloc = null;

  function reparer(a) {
    if (repares[a.cle]) { return; }
    repares[a.cle] = true;
    if (a.enlever) { bq.classList.remove(a.enlever); }
    if (a.ajouter) { bq.classList.add(a.ajouter); }
    var it = items[a.cle];
    if (it) { it.classList.remove('est-la'); it.classList.add('est-repare'); }
    ring.classList.remove('est-la');

    var n = 0;
    ARRETS.forEach(function (b) { if (repares[b.cle]) { n += 1; } });
    if (n === ARRETS.length && !bloc) {
      bloc = document.createElement('p');
      bloc.className = 'pb-m-tout';
      bloc.innerHTML = 'Cinq clics ici. <b>Cinq lignes de la liste, dont quatre comprises dans Signature.</b> ' +
        'La boutique n’a pas changé de thème, pas changé de produits, pas changé de prix. ' +
        'Elle répond, c’est tout.';
      marge.appendChild(bloc);
    }
  }

  ARRETS.forEach(function (a) {
    var it = items[a.cle];
    if (!it) { return; }
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'pb-m-b';
    b.textContent = 'Réparer cette ligne';
    b.addEventListener('click', function () { reparer(a); });
    var r = it.querySelector('.pb-m-r');
    if (r) { it.insertBefore(b, r); } else { it.appendChild(b); }
  });

  /* ----------------------------------------------------------------------
     refaire la visite
     ---------------------------------------------------------------------- */
  if (rejBt) {
    rejBt.addEventListener('click', function () {
      vider();
      repares = {};
      visiteFaite = false;
      bq.className = 'bq m1 m2 m3 m4 m5 m6 sans-fiches sans-logo sans-textes sans-avis';
      pb.classList.remove('est-partie', 'est-revenue', 'est-finie');
      if (fin) { fin.hidden = true; }
      if (bloc) { bloc.remove(); bloc = null; }
      ARRETS.forEach(function (a) {
        var it = items[a.cle];
        if (it) { it.classList.remove('est-la', 'est-vue', 'est-repare'); }
      });
      rejBt.hidden = true;
      if (DOUX) { toutMontrer(); } else { visiter(); }
    });
  }

  /* ----------------------------------------------------------------------
     depart : quand la boutique entre dans l'ecran, une seule fois
     ---------------------------------------------------------------------- */
  if (DOUX) {
    toutMontrer();
  } else if ('IntersectionObserver' in window) {
    var guet = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting) { guet.disconnect(); visiter(); }
      });
    }, { threshold: 0.3 });
    guet.observe(ecran);
  } else {
    visiter();
  }

  /* l'anneau suit si la fenetre bouge */
  var attente = null;
  window.addEventListener('resize', function () {
    if (!ring.classList.contains('est-la')) { return; }
    clearTimeout(attente);
    attente = setTimeout(function () { ring.classList.remove('est-la'); }, 120);
  }, { passive: true });

  /* marqueur de lecture pour les captures */
  window.__pb = function () {
    var n = 0;
    ARRETS.forEach(function (b) { if (repares[b.cle]) { n += 1; } });
    return {
      bq: bq.className,
      vues: marge.querySelectorAll('.est-vue').length,
      reparees: n,
      visite: visiteFaite,
      ring: ring.className,
      tout: !!bloc
    };
  };

})();
