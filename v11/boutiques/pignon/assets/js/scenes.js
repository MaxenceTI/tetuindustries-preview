/* Pignon : les scènes de l'accueil.
   1. L'ouverture : le vélo du hero arrive en roulant, son prix se compte.
   2. L'atelier : au défilement, un vélo se monte pièce par pièce (cadre, couleur,
      transmission, guidon, options) et son prix, son poids, son délai suivent.
   3. Les apparitions, les trois vélos du comparateur qui arrivent, la foire aux questions.
   Tout ce qui bouge passe par transform et opacity. Sans ce fichier, ou si l'on préfère
   moins de mouvement, la page reste celle d'avant : tout est visible, rien n'est caché. */
(function () {
  'use strict';
  var P = window.Pignon;
  if (!P || !P.$) return;
  var $ = P.$, $$ = P.$$, doc = document;
  var calme = P.calme || !Element.prototype.animate;
  var scene = $('.hero .scene');
  /* Posé tout de suite, avant le premier dessin : le guidon et la transmission attendent que le vélo soit arrêté. */
  if (scene && !calme) scene.classList.add('est-intro');

  function borne(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- 1. Ouverture ---------- */
  function ouverture() {
    if (!scene) return;
    var svg = $('#hero-velo'), prix = $('#hero-prix');
    if (calme || !svg) { scene.classList.remove('est-intro'); return; }
    var D = 1500, T0 = 380, courbe = 'cubic-bezier(.16, .74, .24, 1)', touche = false;
    svg.animate([{ transform: 'translateX(-115%)' }, { transform: 'translateX(1.2%)', offset: .88 }, { transform: 'none' }],
      { duration: D, delay: T0, easing: courbe, fill: 'backwards' });
    $$('.v-tourne', svg).forEach(function (g) {
      g.animate([{ transform: 'rotate(-420deg)' }, { transform: g.style.transform || 'rotate(0deg)' }], { duration: D, delay: T0, easing: courbe, fill: 'backwards' });
    });
    var reglages = $('.scene__reglages', scene);
    if (reglages) reglages.addEventListener('change', function () { touche = true; }, { once: true });
    if (prix) {
      var cible = prix.textContent, n = parseInt(cible.replace(/\D/g, ''), 10) || 0;
      prix.removeAttribute('aria-live');
      prix.textContent = P.euros(0);
      setTimeout(function () {
        var t0 = 0;
        (function pas(t) {
          if (touche) { prix.setAttribute('aria-live', 'polite'); return; }
          t0 = t0 || t;
          var k = Math.min(1, (t - t0) / 900), e = 1 - Math.pow(1 - k, 3);
          prix.textContent = k < 1 ? P.euros(Math.round(n * e / 10) * 10) : cible;
          if (k < 1) requestAnimationFrame(pas); else prix.setAttribute('aria-live', 'polite');
        })(performance.now());
      }, T0 + 700);
    }
    setTimeout(function () { scene.classList.remove('est-intro'); }, T0 + D + 900);
  }

  /* ---------- 2. L'atelier ---------- */
  function atelier() {
    var piste = $('#atelier'), zone = piste && $('.atelier__scene', piste);
    if (!zone || calme || !window.IntersectionObserver) return;
    var colle = $('.atelier__colle', piste), etapes = $$('.pas__un', piste);
    var COULEURS = ['minium', 'ocre', 'creme', 'graphite', 'nuit', 'bouteille'];
    var TAILLES = ['S', 'M', 'L', 'XL', 'M'];
    var TR = ['mono', 'moyeu', 'derailleur'], GU = ['droit', 'releve', 'course'];
    var OPT = [[], ['gb'], ['gb', 'pb'], ['gb', 'pb', 'dy'], ['gb', 'pb', 'dy', 'bq']];
    var POSES = { 2: ['.v-loin', '.v-pedalier', '.v-transmission'], 3: ['.v-selle-g', '.v-direction'] };

    zone.innerHTML = '<div class="atelier__plateau"><p class="puce puce--minium atelier__piece" aria-hidden="true"></p>'
      + '<svg class="atelier__velo" role="img"></svg></div>'
      + '<dl class="atelier__releve" aria-hidden="true"><div><dt>Prix</dt><dd data-r="prix"></dd></div>'
      + '<div><dt>Poids</dt><dd data-r="poids"></dd></div><div><dt>Assemblage</dt><dd data-r="jours"></dd></div></dl>'
      + '<div class="atelier__jauge" aria-hidden="true"><i></i></div>';
    zone.hidden = false;
    piste.classList.add('atelier--actif');
    var svg = $('svg', zone), piece = $('.atelier__piece', zone), jauge = $('.atelier__jauge i', zone);
    var releve = { prix: $('[data-r="prix"]', zone), poids: $('[data-r="poids"]', zone), jours: $('[data-r="jours"]', zone) };
    var etat = null, cle = '', entre = false;

    function config(q) {
      var k = q >= 5 ? 4 : Math.floor(q), t = q >= 5 ? .999 : q - k;
      var c = { t: 'M', c: 'minium', tr: 'mono', g: 'droit', o: [] }, nom;
      if (k === 0) { c.t = TAILLES[Math.floor(t * 5)]; nom = 'Cadre acier, taille ' + c.t; }
      if (k >= 1) c.c = k === 1 ? COULEURS[Math.floor(t * 6)] : COULEURS[5];
      if (k === 1) nom = P.couleur(c.c).nom;
      if (k >= 2) c.tr = k === 2 ? TR[Math.floor(t * 3)] : 'derailleur';
      if (k === 2) nom = P.transmission(c.tr).nom;
      if (k >= 3) c.g = k === 3 ? GU[Math.floor(t * 3)] : 'course';
      if (k === 3) nom = 'Guidon ' + P.guidon(c.g).nom.toLowerCase();
      if (k === 4) { c.o = OPT[Math.floor(t * 5)]; nom = c.o.length ? '+ ' + P.option(c.o[c.o.length - 1]).nom : 'Sans option'; }
      return { k: k, c: P.composition('faubourg', c), nom: nom };
    }
    function bouger(els, de, duree, decale) {
      els.forEach(function (el, i) { el.animate([de, { transform: 'none', opacity: 1 }], { duration: duree, delay: (decale || 0) * i, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' }); });
    }
    function ecrire(el, txt) {
      if (el.textContent === txt) return;
      el.textContent = txt;
      el.animate([{ transform: 'translateY(45%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 280, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    }
    function rendre(e) {
      var c = e.c, structure = [c.t, c.tr, c.g, c.o.join('.')].join('|');
      if (structure !== cle) {
        var nouveau = [];
        if (etat) {
          if (etat.c.tr !== c.tr) nouveau.push('tr');
          if (etat.c.g !== c.g) nouveau.push('g');
          c.o.forEach(function (o) { if (etat.c.o.indexOf(o) < 0) nouveau.push(o); });
        }
        var tailleChange = etat && etat.c.t !== c.t;
        P.dessiner(svg, c, { nouveau: nouveau });
        svg.setAttribute('aria-label', P.decrire(c));
        if (tailleChange) bouger($$('.v-cadre', svg), { transform: 'translateY(-14px)', opacity: .5 }, 320);
        cle = structure;
      }
      svg.style.setProperty('--v-cadre', P.couleur(c.c).hex);
      if (!etat || e.k !== etat.k) {
        zone.setAttribute('data-etape', e.k);
        etapes.forEach(function (li, i) { li.classList.toggle('est-actif', i === e.k); li.classList.toggle('est-fait', i < e.k); });
        if (etapes[0]) etapes[0].parentNode.style.setProperty('--k', e.k);
        if (etat && e.k > etat.k) for (var k = etat.k + 1; k <= e.k; k++) if (POSES[k]) bouger($$(POSES[k].join(','), svg), { transform: 'translateY(-110px)', opacity: 0 }, 620, 90);
      }
      if (!etat || etat.c.c !== c.c) bouger($$('.v-cadre', svg), { transform: 'scale(.985)', opacity: .65 }, 300);
      if (piece.textContent !== e.nom) ecrire(piece, e.nom);
      var ch = P.chiffrer(c);
      ecrire(releve.prix, P.euros(ch.prix));
      ecrire(releve.poids, P.kg(ch.poids));
      ecrire(releve.jours, P.jours(ch.jours));
      etat = e;
    }
    function entree() {
      if (entre) return; entre = true;
      bouger($$('.v-cadre', svg), { transform: 'translateY(-260px) rotate(-4deg)', opacity: 0 }, 900);
      var roues = $$('.v-roue', svg);
      if (roues[0]) bouger([roues[0]], { transform: 'translateX(-900px)', opacity: 0 }, 1000);
      if (roues[1]) bouger([roues[1]], { transform: 'translateX(900px)', opacity: 0 }, 1000);
      $$('.v-tourne', svg).forEach(function (g, i) {
        g.animate([{ transform: 'rotate(' + (i ? 520 : -520) + 'deg)' }, { transform: g.style.transform || 'rotate(0deg)' }], { duration: 1000, easing: 'cubic-bezier(.2, .8, .2, 1)', fill: 'backwards' });
      });
    }
    var raf = 0;
    function mesurer() {
      raf = 0;
      var r = piste.getBoundingClientRect(), haut = parseFloat(getComputedStyle(colle).top) || 0;
      var course = piste.offsetHeight - colle.offsetHeight;
      var p = course > 0 ? borne((haut - r.top) / course, 0, 1) : 1;
      var q = borne((p - .03) / .9, 0, 1) * 5;
      jauge.style.transform = 'scaleX(' + (q / 5).toFixed(4) + ')';
      var e = config(q);
      if (!etat || e.nom !== etat.nom || e.k !== etat.k || e.c.c !== etat.c.c) rendre(e);
    }
    function demander() { if (!raf) raf = requestAnimationFrame(mesurer); }
    mesurer();
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
    new IntersectionObserver(function (en, o) {
      if (en[0].isIntersecting) { entree(); o.disconnect(); }
    }, { threshold: .35 }).observe($('.atelier__plateau', zone));
  }

  /* ---------- 3. Apparitions ---------- */
  function apparitions() {
    if (calme || !window.IntersectionObserver) return;
    var groupes = [
      ['.bloc .tete', 0], ['.faits li', 70], ['#gamme .carte', 80], ['.suite', 0], ['.bande__txt > *', 70],
      ['.duo__txt > *', 60], ['#simu', 0], ['.essai', 0], ['.etape', 90], ['.question', 50], ['#guide > *', 0]
    ];
    var els = [];
    groupes.forEach(function (g) {
      $$(g[0]).forEach(function (el, i) {
        if (el.closest('.hero, .atelier--actif')) return;
        el.setAttribute('data-pg', '');
        el.style.setProperty('--pg-d', (g[1] * (i % 4)) + 'ms');
        els.push(el);
      });
    });
    var bas = window.innerHeight;
    els.forEach(function (el) { if (el.getBoundingClientRect().top < bas) el.classList.add('pg-vu'); });
    doc.documentElement.classList.add('pg-arme');
    var reste = els.filter(function (el) { return !el.classList.contains('pg-vu'); }), raf = 0;
    function montrer(el) {
      io.unobserve(el);
      reste.splice(reste.indexOf(el), 1);
      el.classList.add('pg-vu');
      /* une fois arrivé, l'élément rend ses propres transitions (survol des cartes) */
      setTimeout(function () { el.removeAttribute('data-pg'); el.style.removeProperty('--pg-d'); }, 1400);
    }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (x) { if (x.isIntersecting && reste.indexOf(x.target) > -1) montrer(x.target); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: .12 });
    reste.forEach(function (el) { io.observe(el); });
    /* un défilement très rapide (ou un saut d'ancre) peut passer par-dessus un élément sans qu'il croise l'écran : on le montre quand même */
    function rattraper() {
      raf = 0;
      reste.slice().forEach(function (el) { if (el.getBoundingClientRect().bottom < 0) montrer(el); });
      if (!reste.length) window.removeEventListener('scroll', demander);
    }
    function demander() { if (!raf) raf = requestAnimationFrame(rattraper); }
    window.addEventListener('scroll', demander, { passive: true });
  }

  /* Les trois vélos du comparateur arrivent l'un après l'autre */
  function trio() {
    var figs = $$('.bande__trio figure');
    if (calme || !figs.length || !window.IntersectionObserver) return;
    new IntersectionObserver(function (en, o) {
      if (!en[0].isIntersecting) return;
      o.disconnect();
      figs.forEach(function (f, i) {
        var s = $('svg', f); if (!s) return;
        var opt = { duration: 1100, delay: 120 + i * 160, easing: 'cubic-bezier(.16, .74, .24, 1)', fill: 'backwards' };
        s.animate([{ transform: 'translateX(-70vw)' }, { transform: 'none' }], opt);
        $$('.v-tourne', s).forEach(function (g) { g.animate([{ transform: 'rotate(-540deg)' }, { transform: g.style.transform || 'rotate(0deg)' }], opt); });
      });
    }, { threshold: .4 }).observe($('.bande__trio'));
  }

  /* Foire aux questions : la réponse se pose au lieu d'apparaître d'un coup */
  function questions() {
    if (calme) return;
    $$('.question').forEach(function (d) {
      d.addEventListener('toggle', function () {
        var p = d.open && $('p', d);
        if (p) p.animate([{ opacity: 0, transform: 'translateY(-10px)' }, { opacity: 1, transform: 'none' }], { duration: 360, easing: 'cubic-bezier(.2, .8, .2, 1)' });
      });
    });
    var form = $('#essai-form'), boite = $('#essai-confirmation');
    if (form && boite) form.addEventListener('submit', function () {
      if (boite.hidden) return;
      var rond = $('svg', boite);
      if (rond) rond.animate([{ transform: 'scale(.2) rotate(-90deg)', opacity: 0 }, { transform: 'scale(1.12)', opacity: 1, offset: .7 }, { transform: 'none' }], { duration: 620, easing: 'cubic-bezier(.2, .8, .2, 1)' });
    });
  }

  function init() { ouverture(); atelier(); apparitions(); trio(); questions(); }
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
