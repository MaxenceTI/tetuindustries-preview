/* Serre Lente : les scènes de l'accueil.
   1. Le héros : survoler une lumière éclaire ou assombrit la planche, et dit combien de plantes s'y plaisent.
   2. Le diagnostic au défilement : une pièce se décrit, la serre se trie, trois plantes restent.
   3. Les chiffres de la serre se comptent quand on arrive dessus.
   Tout ce qui bouge passe par transform et opacity. Sans ce fichier, ou si l'on préfère moins
   de mouvement, la page reste telle quelle. */
(function () {
  'use strict';
  var SL = window.SL;
  if (!SL || !SL.$) return;
  var $ = SL.$, $$ = SL.$$;
  var calme = SL.calme || !Element.prototype.animate;
  function borne(v, a, b) { return Math.max(a, Math.min(b, v)); }

  /* ---------- 1. La lumière du héros ---------- */
  function lumiere() {
    var planche = $('.hero__planche'), fen = planche && $('.hero__fen', planche);
    if (!fen) return;
    fen.insertAdjacentHTML('beforeend', '<span class="hero__ciel" aria-hidden="true"><i class="hero__ombre"></i><i class="hero__soleil"></i></span><span class="hero__verdict" aria-hidden="true"></span>');
    var verdict = $('.hero__verdict', fen);
    $$('.amorce__choix a').forEach(function (a) {
      var id = (a.getAttribute('href').match(/l=([a-z]+)/) || [])[1], L = id && SL.de(SL.LUMIERES, id);
      if (!L) return;
      var n = SL.PLANTES.filter(function (p) { return SL.convient(p, { l: id, f: [] }); }).length;
      function allumer() {
        planche.setAttribute('data-lum', L.n);
        verdict.innerHTML = '<b>' + L.nom + '</b>' + n + (n > 1 ? ' plantes sur 12 s’y plaisent' : ' plante sur 12 s’y plaît');
      }
      function eteindre() { planche.removeAttribute('data-lum'); }
      a.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') allumer(); });
      a.addEventListener('pointerleave', eteindre);
      a.addEventListener('focus', allumer);
      a.addEventListener('blur', eteindre);
    });
  }

  /* ---------- 2. La serre se trie au défilement ---------- */
  var EXEMPLE = [['l', 'mi'], ['e', 'souvent'], ['f', ['chat']], ['p', 'meuble'], ['n', 'moyen']];
  function tri() {
    var piste = $('.tri-piste'), zone = piste && $('.tri-scene', piste);
    if (!zone || calme || !window.IntersectionObserver || !SL.conseiller) return;
    var colle = $('.tri-colle', piste), etapes = $$('.pas li', piste);
    /* les réponses de la pièce d'exemple, et ce qu'elles laissent à chaque étape */
    var r = { f: [] }, paliers = [], libelles = [];
    EXEMPLE.forEach(function (x) {
      r[x[0]] = x[1];
      var copie = { l: r.l, e: r.e, f: r.f, p: r.p, n: r.n }, garde = {};
      SL.PLANTES.forEach(function (p) { if (SL.convient(p, copie)) garde[p.id] = true; });
      paliers.push(garde);
      libelles.push(x[0] === 'l' ? SL.de(SL.LUMIERES, x[1]).nom : x[0] === 'e' ? SL.de(SL.EAUX, x[1]).nom : x[0] === 'f' ? SL.de(SL.FOYER, x[1][0]).nom
        : x[0] === 'p' ? SL.de(SL.PLACES, x[1]).nom : SL.de(SL.NIVEAUX, x[1]).nom);
    });
    var conseil = SL.conseiller(r), trois = conseil.trois.map(function (t) { return t.p.id; }), dites = {};
    var raisons = conseil.trois.map(function (t) {
      var choix = t.j.raisons.filter(function (x) { return !dites[x]; })[0] || t.j.raisons[0];
      dites[choix] = true;
      return choix;
    });
    var h = '<div class="tri cadre" aria-hidden="true"><span class="etq cadre__num">Pl. II</span><span class="etq cadre__coin">La serre</span>'
      + '<p class="tri__n"><b>12</b><span>plantes conviennent sur 12</span></p>'
      + '<div class="tri__bas"><ul class="tri__rep">' + libelles.map(function (l) { return '<li>' + l + '</li>'; }).join('') + '</ul>'
      + '<ol class="tri__trio">' + conseil.trois.map(function (t, i) { return '<li><b>' + t.p.nom + '</b><span>' + raisons[i] + '</span></li>'; }).join('') + '</ol></div>'
      + '<ul class="tri__grille">';
    SL.PLANTES.forEach(function (p) {
      var rang = trois.indexOf(p.id);
      h += '<li data-id="' + p.id + '"' + (rang > -1 ? ' data-rang="' + (rang + 1) + '"' : '') + '>' + SL.photo(p.id, { sizes: '120px', titre: '' }) + '<span class="tri__nom">' + p.nom + '</span>' + (rang > -1 ? '<i class="tri__rang">' + (rang + 1) + '</i>' : '') + '</li>';
    });
    zone.innerHTML = h + '</ul></div>';
    zone.hidden = false;
    /* les étapes suivent désormais la scène : elles ne dépendent plus de leur propre apparition */
    etapes.forEach(function (li) { li.removeAttribute('data-apparait'); });
    piste.classList.add('tri-piste--actif');
    var boite = $('.tri', zone), compteur = $('.tri__n b', zone), compteurTxt = $('.tri__n span', zone);
    var reps = $$('.tri__rep li', zone), cases = $$('.tri__grille li', zone);
    var avant = { k: -1, a: -1, fin: null };

    function poser() {
      var rect = piste.getBoundingClientRect(), haut = parseFloat(getComputedStyle(colle).top) || 0;
      var course = piste.offsetHeight - colle.offsetHeight;
      var p = course > 0 ? borne((haut - rect.top) / course, 0, 1) : 1;
      var q = borne((p - .04) / .88, 0, 1);
      var a = q < .08 ? 0 : Math.min(5, 1 + Math.floor((q - .08) / .12)), fin = q >= .7;
      var k = fin ? 2 : a <= 1 ? 0 : 1;
      if (a !== avant.a) {
        var garde = a ? paliers[a - 1] : null, n = 0;
        cases.forEach(function (li) {
          var ok = !garde || !!garde[li.getAttribute('data-id')];
          if (ok) n++;
          li.classList.toggle('est-ecartee', !ok);
        });
        reps.forEach(function (li, i) { li.classList.toggle('est-dite', i < a); });
        if (a > avant.a && avant.a > -1 && reps[a - 1]) reps[a - 1].animate([{ transform: 'translateY(10px) scale(.92)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        compteur.textContent = n;
        compteurTxt.textContent = (n > 1 ? 'plantes conviennent' : 'plante convient') + ' sur 12';
        if (avant.a > -1) compteur.animate([{ transform: 'translateY(-40%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 380, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        avant.a = a;
      }
      if (fin !== avant.fin) {
        boite.classList.toggle('est-choisi', fin);
        if (fin) { compteur.textContent = '3'; compteurTxt.textContent = 'plantes, trois raisons'; }
        else if (avant.fin) { var m = cases.filter(function (li) { return !li.classList.contains('est-ecartee'); }).length; compteur.textContent = m; compteurTxt.textContent = (m > 1 ? 'plantes conviennent' : 'plante convient') + ' sur 12'; }
        avant.fin = fin;
      }
      if (k !== avant.k) {
        etapes.forEach(function (li, i) { li.classList.toggle('est-actif', i === k); li.classList.toggle('est-fait', i < k); });
        if (etapes[0]) etapes[0].parentNode.style.setProperty('--k', k);
        avant.k = k;
      }
    }
    var raf = 0;
    function demander() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; poser(); }); }
    poser();
    window.addEventListener('scroll', demander, { passive: true });
    window.addEventListener('resize', demander);
  }

  /* ---------- 3. Les chiffres de la serre ---------- */
  function chiffres() {
    var dts = $$('.chiffres dt');
    if (!dts.length || calme || !window.IntersectionObserver) return;
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (!en.isIntersecting) return;
        io.unobserve(en.target);
        var el = en.target, cible = parseInt(el.textContent, 10), t0 = 0;
        if (!(cible > 0)) return;
        el.setAttribute('aria-label', String(cible));
        (function pas(t) {
          if (!t0) t0 = t;
          var x = Math.min(1, (t - t0) / 1100), v = Math.round(cible * (1 - Math.pow(1 - x, 3)));
          el.textContent = v;
          if (x < 1) requestAnimationFrame(pas); else el.removeAttribute('aria-label');
        })(performance.now());
      });
    }, { threshold: .6 });
    dts.forEach(function (d) { if (d.getBoundingClientRect().top > window.innerHeight) io.observe(d); });
  }

  function init() { lumiere(); tri(); chiffres(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
