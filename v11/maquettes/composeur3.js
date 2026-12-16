/* ==========================================================================
   composeur3.js — la boutique se monte seule, puis se laisse demonter
   Pas de script en ligne : la page du site porte une CSP stricte, et je garde
   la meme discipline sur les maquettes.
   ========================================================================== */
(function () {
  'use strict';

  var racine = document.querySelector('[data-cp3]');
  if (!racine) { return; }

  var bq       = racine.querySelector('[data-bq]');
  var pan      = racine.querySelector('[data-cp-pan]');
  var etapes   = Array.prototype.slice.call(racine.querySelectorAll('[data-cp-etape]'));
  var fin      = racine.querySelector('[data-cp-fin]');
  var rejouer  = racine.querySelector('[data-cp-rejouer]');
  var oTot     = racine.querySelector('[data-cp-tot]');
  var oSup     = racine.querySelector('[data-cp-sup]');
  var oBarre   = racine.querySelector('[data-cp-barre]');
  var oAvert   = racine.querySelector('[data-cp-avert]');
  var boutons  = Array.prototype.slice.call(racine.querySelectorAll('[data-cp-opt]'));

  if (!bq || !pan || !oTot) { return; }

  var BASE = 2900;
  var DOUX = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* l'etat conseille : ce que je mets par defaut, et ce sur quoi « remettre » revient */
  var CONSEIL = { fiches: true, logo: true, textes: true, avis: true, blog: false, anglais: false };

  /* chaque option dit a la boutique quelle classe porter.
     « sans- » : coche = rien, decoche = la classe s'ajoute.
     « avec- » : coche = la classe s'ajoute, decoche = rien. */
  var CLASSES = {
    fiches:  { sens: 'sans', nom: 'sans-fiches' },
    logo:    { sens: 'sans', nom: 'sans-logo' },
    textes:  { sens: 'sans', nom: 'sans-textes' },
    avis:    { sens: 'sans', nom: 'sans-avis' },
    blog:    { sens: 'avec', nom: 'avec-blog' },
    anglais: { sens: 'avec', nom: 'avec-anglais' }
  };

  /* ce que je dis au visiteur quand il retire quelque chose.
     Aucun chiffre de conversion : je n'en ai pas qui soit verifiable. */
  var AVERTS = {
    avis:   'Sans les avis, votre page commence par un inconnu qui demande de payer. <b>C’est la seule ligne que je vous déconseille vraiment d’enlever.</b>',
    fiches: 'Six fiches sur une grille faite pour vingt, ça se voit&nbsp;: il reste du blanc autour, et une boutique qui a l’air vide a l’air fermée.',
    logo:   'Votre nom s’affichera dans la police que tout le monde a déjà. Ça marche, mais ça ne vous appartient pas.',
    textes: 'Je reprends vos textes tels quels, majuscules comprises. Regardez les descriptions dans la boutique.'
  };

  function euros(n) {
    return Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ') + ' €';
  }

  /* ---------------------------------------------------------------
     LE MONTAGE
     --------------------------------------------------------------- */

  var minuteries = [];
  var monte = false;

  function nettoyer() {
    while (minuteries.length) { clearTimeout(minuteries.pop()); }
  }

  function monter() {
    nettoyer();
    for (var i = 1; i <= 6; i++) { bq.classList.remove('m' + i); }
    etapes.forEach(function (e) { e.classList.remove('est-la', 'est-fait'); });
    pan.classList.remove('est-prete');
    if (fin) { fin.hidden = true; }
    if (rejouer) { rejouer.hidden = true; }

    /* en mouvement reduit, on pose tout d'un coup : l'animation n'est pas l'information */
    if (DOUX) {
      for (var k = 1; k <= 6; k++) { bq.classList.add('m' + k); }
      etapes.forEach(function (e) { e.classList.add('est-fait'); });
      finir();
      return;
    }

    var pas = 620;
    etapes.forEach(function (li, idx) {
      minuteries.push(setTimeout(function () {
        bq.classList.add('m' + (idx + 1));
        etapes.forEach(function (autre, j) {
          autre.classList.toggle('est-la', j === idx);
          autre.classList.toggle('est-fait', j < idx);
        });
      }, 260 + idx * pas));
    });

    minuteries.push(setTimeout(function () {
      etapes.forEach(function (e) { e.classList.remove('est-la'); e.classList.add('est-fait'); });
      finir();
    }, 260 + 6 * pas));
  }

  function finir() {
    pan.classList.add('est-prete');
    if (fin) { fin.hidden = false; }
    if (rejouer) { rejouer.hidden = false; }
  }

  /* on ne monte qu'une fois, et seulement quand la boutique est a l'ecran */
  if ('IntersectionObserver' in window) {
    var oeil = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) {
        if (e.isIntersecting && !monte) {
          monte = true;
          monter();
          oeil.disconnect();
        }
      });
    }, { threshold: 0.3 });
    oeil.observe(bq);
  } else {
    monte = true;
    monter();
  }

  if (rejouer) {
    rejouer.addEventListener('click', function () { monter(); });
  }

  /* ---------------------------------------------------------------
     LES OPTIONS
     --------------------------------------------------------------- */

  function etat() {
    var o = {};
    boutons.forEach(function (b) {
      o[b.getAttribute('data-cp-opt')] = b.getAttribute('aria-pressed') === 'true';
    });
    return o;
  }

  function maxi() {
    var m = BASE;
    boutons.forEach(function (b) { m += +b.getAttribute('data-cp-p') || 0; });
    return m;
  }

  var MAX = maxi();

  function rendre() {
    var e = etat();
    var sup = 0;

    boutons.forEach(function (b) {
      var cle = b.getAttribute('data-cp-opt');
      var on = e[cle];
      b.classList.toggle('est-on', on);
      if (on) { sup += +b.getAttribute('data-cp-p') || 0; }

      var c = CLASSES[cle];
      if (!c) { return; }
      if (c.sens === 'sans') {
        bq.classList.toggle(c.nom, !on);
      } else {
        bq.classList.toggle(c.nom, on);
      }
    });

    var total = BASE + sup;
    oTot.textContent = euros(total);
    if (oSup) {
      oSup.textContent = sup > 0
        ? 'et ' + euros(sup).replace(' €', ' €') + ' d’options'
        : 'aucune option';
    }
    if (oBarre) { oBarre.style.width = (total / MAX * 100).toFixed(1) + '%'; }

    /* l'avertissement : la ligne retiree la plus grave, et une seule a la fois */
    if (oAvert) {
      var ordre = ['avis', 'fiches', 'logo', 'textes'];
      var dit = null;
      for (var i = 0; i < ordre.length; i++) {
        if (!e[ordre[i]]) { dit = AVERTS[ordre[i]]; break; }
      }
      if (!e.avis && !e.fiches && !e.logo && !e.textes) {
        dit = 'C’est la boutique à 2&nbsp;900&nbsp;€, toute nue. <b>Elle vend.</b> Elle ne donne simplement pas envie d’acheter deux fois.';
      }
      if (dit) {
        oAvert.innerHTML = dit;
        oAvert.hidden = false;
      } else {
        oAvert.hidden = true;
        oAvert.textContent = '';
      }
    }
  }

  function toucher() {
    if (DOUX) { return; }
    bq.classList.remove('est-touche');
    /* on force un reflux pour que l'animation reparte meme sur deux clics de suite */
    void bq.offsetWidth;
    bq.classList.add('est-touche');
  }

  boutons.forEach(function (b) {
    b.addEventListener('click', function () {
      var on = b.getAttribute('aria-pressed') === 'true';
      b.setAttribute('aria-pressed', on ? 'false' : 'true');
      rendre();
      toucher();
    });
  });

  var bConseil = racine.querySelector('[data-cp-conseil]');
  var bNu = racine.querySelector('[data-cp-nu]');

  if (bConseil) {
    bConseil.addEventListener('click', function () {
      boutons.forEach(function (b) {
        var cle = b.getAttribute('data-cp-opt');
        b.setAttribute('aria-pressed', CONSEIL[cle] ? 'true' : 'false');
      });
      rendre();
      toucher();
    });
  }

  if (bNu) {
    bNu.addEventListener('click', function () {
      boutons.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      rendre();
      toucher();
    });
  }

  rendre();
})();
