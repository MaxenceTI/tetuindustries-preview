/* Premier Tirage : les scènes de l'accueil.
   1. Le héros suit légèrement le pointeur : l'affiche flotte devant le mur.
   2. « De votre clavier à notre massicot » : au défilement, une affiche se compose lettre à lettre,
      reçoit son bon à tirer, passe sous la tête d'impression, puis s'accroche, encadrée, dans un salon.
   Tout ce qui bouge passe par transform et opacity. Sans ce fichier, ou si l'on préfère moins
   de mouvement, la section garde ses quatre étapes telles quelles. */
(function () {
  'use strict';
  var PT = window.PT;
  if (!PT || !PT.$) return;
  var $ = PT.$, $$ = PT.$$, doc = document;
  var calme = (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) || !Element.prototype.animate;
  function borne(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- 1. Profondeur du héros ---------- */
  function profondeur() {
    var mur = $('.hero__mur');
    if (!mur || calme || !window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;
    var photo = $('.hero__piece img', mur), aff = $('.hero__f--2 .affiche', mur);
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    function boucle() {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      if (photo) photo.style.transform = 'scale(1.05) translate3d(' + (cx * -7).toFixed(2) + 'px,' + (cy * -5).toFixed(2) + 'px,0)';
      if (aff) aff.style.transform = 'translate3d(' + (cx * 9).toFixed(2) + 'px,' + (cy * 6).toFixed(2) + 'px,0) rotate(' + (cx * .6).toFixed(3) + 'deg)';
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .002 ? requestAnimationFrame(boucle) : 0;
    }
    mur.addEventListener('pointermove', function (e) {
      var r = mur.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1;
      if (!raf) raf = requestAnimationFrame(boucle);
    });
    mur.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(boucle); });
  }

  /* ---------- 2. Du clavier au mur ---------- */
  function tirage() {
    var piste = $('#tirage'), zone = piste && $('.tirage-scene', piste);
    if (!zone || calme || !window.IntersectionObserver) return;
    var colle = $('.tirage-colle', piste), etapes = $$('.etape', piste);
    var V = { prenom: 'Louise', date: '2026-03-14', heure: '06:42', lieu: 'Lyon', poids: '3420', taille: '50' };
    /* la fiche du bon à tirer reprend mot pour mot ce qui sera imprimé */
    var fiche = [['Prénom', V.prenom], ['Date', PT.fr.dateLongue(V.date)], ['Heure', PT.fr.heure(V.heure)], ['Poids', PT.fr.poids(V.poids)], ['Taille', PT.fr.taille(V.taille)], ['Format', '50 × 70\u00a0cm']]
      .map(function (l, i) { return '<div' + (i > 2 && i < 5 ? ' class="tirage__bat-option"' : '') + '><dt>' + l[0] + '</dt><dd>' + PT.util.esc(l[1]) + '</dd></div>'; }).join('');
    zone.innerHTML = '<div class="tirage" aria-hidden="true">'
      + '<div class="tirage__table"></div>'
      + '<picture class="tirage__piece"><source type="image/avif" srcset="assets/img/salon-mur-760.avif"><img src="assets/img/salon-mur-760.webp" alt="" width="760" height="760" loading="lazy" decoding="async"></picture>'
      + '<div class="tirage__feuille">'
      + '<div class="tirage__aff tirage__aff--nu"></div><div class="tirage__aff tirage__aff--cadre"></div>'
      + '<div class="tirage__encre"><div class="tirage__blanc"></div><div class="tirage__tete"></div></div>'
      + '<span class="tirage__repere tirage__repere--1"></span><span class="tirage__repere tirage__repere--2"></span><span class="tirage__repere tirage__repere--3"></span><span class="tirage__repere tirage__repere--4"></span>'
      + '</div>'
      + '<div class="tirage__bat"><p class="tirage__bat-tete"><span>Bon à tirer</span><span>N° 2603-0142</span></p>'
      + '<dl class="tirage__bat-lignes">' + fiche + '</dl>'
      + '<p class="tirage__coche"><span class="tirage__case"><svg viewBox="0 0 16 16"><path d="M3.5 8.5l3 3 6-7"/></svg></span>Orthographe confirmée</p>'
      + '<p class="tirage__horo"><span class="tirage__horo-a">Pas encore signé</span><span class="tirage__horo-b">Signé le 16/03 à 10&nbsp;h&nbsp;12</span></p></div>'
      + '<p class="tirage__saisie"><span>Prénom</span><b></b></p>'
      + '<p class="tirage__legende"></p>'
      + '</div>';
    zone.hidden = false;
    /* les étapes suivent désormais la scène : elles ne dépendent plus de leur propre apparition */
    etapes.forEach(function (li) { li.removeAttribute('data-vu'); li.style.removeProperty('--d'); });
    piste.classList.add('tirage-piste--actif');
    var boite = $('.tirage', zone), nu = $('.tirage__aff--nu', zone), cadre = $('.tirage__aff--cadre', zone);
    var blanc = $('.tirage__blanc', zone), tete = $('.tirage__tete', zone), saisie = $('.tirage__saisie b', zone), legende = $('.tirage__legende', zone);
    var LEG = ['Chaque lettre redessine l’affiche.', 'Relu, signé : imprimé tel quel.', 'Encres pigmentaires, papier mat 230 g.', 'Chêne massif, prête à accrocher.'];
    var dernier = -1, etat = -1, lettres = -1;

    function affiche(n) {
      var v = {}, c;
      for (c in V) v[c] = V[c];
      v.prenom = V.prenom.slice(0, n);
      nu.innerHTML = PT.svg(PT.etat('toise', { v: v, format: '50x70', cadre: 'sans' }), { cadre: false, px: nu.getBoundingClientRect().width }).svg;
    }
    var raf = 0;
    function mesurer() {
      raf = 0;
      var r = piste.getBoundingClientRect(), haut = parseFloat(getComputedStyle(colle).top) || 0;
      var course = piste.offsetHeight - colle.offsetHeight;
      var p = course > 0 ? borne((haut - r.top) / course, 0, 1) : 1;
      var q = borne((p - .03) / .9, 0, 1) * 4, k = q >= 4 ? 3 : Math.floor(q), t = q >= 4 ? 1 : q - k;
      /* 1 : la saisie, lettre à lettre ; la première lettre est déjà tapée quand la scène arrive */
      var n = k === 0 ? Math.max(1, Math.min(V.prenom.length, Math.floor(t * 1.4 * V.prenom.length))) : V.prenom.length;
      if (n !== lettres) { lettres = n; affiche(n); saisie.textContent = V.prenom.slice(0, n); }
      /* 3 : l'impression, une ligne d'encre qui descend */
      var enc = k < 2 ? 0 : k > 2 ? 1 : borne(t / .8, 0, 1);
      blanc.style.transform = 'translateY(' + (enc * 101).toFixed(2) + '%)';
      tete.style.transform = 'translateY(' + (enc * 100).toFixed(2) + '%)';
      boite.classList.toggle('est-imprimee', k === 2 && enc > 0 && enc < 1);
      boite.classList.toggle('est-coupee', (k === 2 && t > .85) || k > 2);
      boite.classList.toggle('est-signature', k === 1 && t > .45);
      if (k !== etat) {
        etat = k;
        boite.setAttribute('data-etape', k);
        etapes.forEach(function (li, i) { li.classList.toggle('est-actif', i === k); li.classList.toggle('est-fait', i < k); });
        if (etapes[0]) etapes[0].parentNode.style.setProperty('--k', k);
      }
      if (k !== dernier) {
        dernier = k; legende.textContent = LEG[k];
        legende.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      }
    }
    function demander() { if (!raf) raf = requestAnimationFrame(mesurer); }
    function partir() {
      cadre.innerHTML = PT.svg(PT.etat('toise', { v: V, format: '50x70', cadre: 'chene' }), { cadre: true, px: cadre.getBoundingClientRect().width }).svg;
      mesurer();
      window.addEventListener('scroll', demander, { passive: true });
      window.addEventListener('resize', demander);
    }
    /* les caractères des affiches doivent être chargés avant le premier tirage */
    if (PT.pret) PT.pret().then(partir); else partir();
  }

  function init() { profondeur(); tirage(); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
