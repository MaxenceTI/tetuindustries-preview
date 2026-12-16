/* ==========================================================================
   registre2.js — la demonstration du point d'appui
   Les disques ne sont pas une mesure d'oculometrie : ils representent le poids
   visuel de chaque tache sombre, qui est ce qui decide de l'ordre de lecture.
   Je le dis sur la page, je ne fais pas passer un dessin pour une etude.
   ========================================================================== */
(function () {
  'use strict';

  var racine = document.querySelector('[data-rg2]');
  if (!racine) { return; }

  var bloc   = racine.querySelector('[data-rg2-bloc]');
  var ecran  = racine.querySelector('[data-rg2-ecran]');
  var oeil   = racine.querySelector('[data-rg2-oeil]');
  var segs   = Array.prototype.slice.call(racine.querySelectorAll('[data-rg2-pts]'));
  var bVue   = racine.querySelector('[data-rg2-vue]');
  var oNom   = racine.querySelector('[data-rg2-nom]');
  var oDesc  = racine.querySelector('[data-rg2-desc]');
  var oB     = racine.querySelector('[data-rg2-m-b]');
  var oO     = racine.querySelector('[data-rg2-m-o]');
  var oC     = racine.querySelector('[data-rg2-m-c]');

  if (!ecran || !oeil) { return; }

  var pts = 1;

  var TEXTES = {
    0: {
      nom: 'Aucun point',
      conseil: false,
      desc: 'C’est la version que tu trouves la plus belle, et elle l’est. Seulement, rien n’y est plus lourd que le reste, donc l’œil se pose partout, donc il ne se pose nulle part.',
      b: 'Haute',
      o: 'Partout à la fois',
      c: 'Ce qui passe sous la souris'
    },
    1: {
      nom: 'Un seul point',
      conseil: true,
      desc: 'Regarde bien l’écran&nbsp;: rien n’a changé sauf le remplissage d’un bouton. Même trait, même air, même typographie. Et il n’y a plus qu’un seul endroit où aller.',
      b: 'Haute, exactement la même',
      o: 'Sur le bouton',
      c: 'Le bouton'
    },
    2: {
      nom: 'Deux points',
      conseil: false,
      desc: 'Le chiffre tire maintenant l’œil vers une preuve au lieu d’une action. Ça se défend sur une page de réalisations. Sur un premier écran, c’est une concurrence qu’on s’inflige.',
      b: 'Haute encore',
      o: 'Partagé entre deux',
      c: 'Le bouton, moins souvent'
    },
    3: {
      nom: 'Trois points',
      conseil: false,
      desc: 'Là, on a perdu les deux à la fois&nbsp;: ce n’est plus fin, et l’œil hésite entre trois taches. C’est le défaut de tous les sites qui veulent tout montrer en même temps.',
      b: 'En baisse, et ça se voit',
      o: 'Nulle part, à nouveau',
      c: 'Au hasard'
    }
  };

  /* les cibles : quel element porte un disque, de quelle taille, avec quel mot */
  var CIBLES = {
    0: [
      { s: '.rg2-marque', t: 52 }, { s: '[data-rg2-el="cta2"]', t: 52 },
      { s: '.rg2-h', t: 58 }, { s: '.rg2-p', t: 52 },
      { s: '[data-rg2-el="cta1"]', t: 54 }, { s: '.rg2-b2', t: 52 },
      { s: '[data-rg2-el="chiffre"]', t: 52 },
      { s: '.rg2-v:nth-child(1)', t: 52 }, { s: '.rg2-v:nth-child(2)', t: 52 }, { s: '.rg2-v:nth-child(3)', t: 52 }
    ],
    1: [ { s: '[data-rg2-el="cta1"]', t: 168, m: 'ici' } ],
    2: [ { s: '[data-rg2-el="cta1"]', t: 146, m: 'ici' }, { s: '[data-rg2-el="chiffre"]', t: 112, m: 'ou ici' } ],
    3: [ { s: '.rg2-v:nth-child(1)', t: 152, m: 'ici' }, { s: '[data-rg2-el="cta1"]', t: 136, m: 'ou ici' }, { s: '[data-rg2-el="chiffre"]', t: 110, m: 'ou ici' } ]
  };

  function poser() {
    var liste = CIBLES[pts] || [];
    var base = ecran.getBoundingClientRect();
    oeil.innerHTML = '';

    liste.forEach(function (c) {
      var el = ecran.querySelector(c.s);
      if (!el) { return; }
      var r = el.getBoundingClientRect();
      if (!r.width && !r.height) { return; }

      var d = document.createElement('span');
      d.className = 'rg2-pt' + (pts === 0 ? ' rg2-pt-plat' : '');
      d.style.width = c.t + 'px';
      d.style.height = c.t + 'px';
      d.style.left = (r.left - base.left + r.width / 2) + 'px';
      d.style.top = (r.top - base.top + r.height / 2) + 'px';
      if (c.m) {
        var s = document.createElement('span');
        s.textContent = c.m;
        d.appendChild(s);
      }
      oeil.appendChild(d);
    });
  }

  function rendre() {
    ecran.setAttribute('data-pts', String(pts));
    segs.forEach(function (b) {
      b.classList.toggle('est-on', +b.getAttribute('data-rg2-pts') === pts);
    });

    var t = TEXTES[pts];
    if (oNom) { oNom.innerHTML = t.nom + (t.conseil ? ' <em class="rg2-cons">ce que je conseille</em>' : ''); }
    if (oDesc) { oDesc.innerHTML = t.desc; }
    if (oB) { oB.textContent = t.b; }
    if (oO) { oO.textContent = t.o; }
    if (oC) { oC.textContent = t.c; }

    /* on laisse la transition de poids se jouer avant de replacer les disques */
    poser();
    setTimeout(poser, 340);
  }

  segs.forEach(function (b) {
    b.addEventListener('click', function () {
      pts = +b.getAttribute('data-rg2-pts') || 0;
      rendre();
    });
  });

  if (bVue && bloc) {
    bVue.addEventListener('click', function () {
      var on = bVue.getAttribute('aria-pressed') === 'true';
      bVue.setAttribute('aria-pressed', on ? 'false' : 'true');
      bVue.textContent = on ? 'Montrer où tombe l’œil' : 'Masquer où tombe l’œil';
      bloc.classList.toggle('est-vu', !on);
      if (!on) { poser(); }
    });
  }

  var attente = null;
  window.addEventListener('resize', function () {
    clearTimeout(attente);
    attente = setTimeout(poser, 160);
  });

  rendre();
})();
