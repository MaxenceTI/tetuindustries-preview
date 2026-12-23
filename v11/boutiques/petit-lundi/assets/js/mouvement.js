/* =========================================================================
   Petit Lundi : mouvement. La scène « il grandit » : au défilement, l'enfant
   passe de ses premiers pas à ses dix ans, la toise le mesure, et la boutique
   change de taille quand sa stature le demande, pas à son anniversaire.
   Lit le même conseil de taille que le reste du site (PL.conseil).
   Transform et opacity seulement ; sans script ou en mouvement réduit,
   la scène s'affiche à quatre ans, immobile.
   ========================================================================= */
(function () {
  'use strict';
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function borne(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function r1(n) { return Math.round(n * 100) / 100; }

  var SOL = 540, PX = 3.6, CX = 244;   /* sol, pixels par centimètre, axe de l'enfant */
  var COULEURS = ['var(--tomate)', 'var(--moutarde)', 'var(--sapin)', 'var(--bleu)'];

  function grandir(sec) {
    var PL = window.PL;
    if (!PL || !PL.conseil || !PL.AGES || !PL.GAMME) return;
    var AGES = PL.AGES.filter(function (a) { return a.mois >= 15; });  /* des premiers pas à dix ans */
    var etapes = AGES.map(function (a) { return { a: a, r: PL.conseil(PL.GAMME, a.id, a.stature) }; });

    /* la toise : un trait tous les 5 cm, un nombre tous les 10 */
    var regle = '', cm;
    for (cm = 50; cm <= 140; cm += 5) {
      var y = SOL - cm * PX;
      regle += '<path class="gr-t' + (cm % 10 ? '' : ' gr-t--l') + '" d="M60 ' + r1(y) + 'h' + (cm % 10 ? 12 : 22) + '"/>' + (cm % 10 ? '' : '<text class="gr-n" x="52" y="' + r1(y + 5) + '">' + cm + '</text>');
    }
    /* l'enfant, dessiné à 100 cm, grandit depuis ses pieds */
    var H = 100 * PX, top = SOL - H;
    var enfant =
      '<g class="gr-enfant">' +
      '<rect class="gr-jambe" x="' + (CX - 30) + '" y="' + (SOL - 156) + '" width="27" height="150" rx="12"/>' +
      '<rect class="gr-jambe" x="' + (CX + 3) + '" y="' + (SOL - 156) + '" width="27" height="150" rx="12"/>' +
      '<path class="gr-pied" d="M' + (CX - 36) + ' ' + SOL + 'q0-14 16-14h12q6 0 6 14z"/><path class="gr-pied" d="M' + (CX + 2) + ' ' + SOL + 'q0-14 6-14h12q16 0 16 14z"/>' +
      '<rect class="gr-bras" x="' + (CX - 64) + '" y="' + (top + 112) + '" width="24" height="112" rx="12" transform="rotate(8 ' + (CX - 52) + ' ' + (top + 118) + ')"/>' +
      '<rect class="gr-bras" x="' + (CX + 40) + '" y="' + (top + 112) + '" width="24" height="112" rx="12" transform="rotate(-8 ' + (CX + 52) + ' ' + (top + 118) + ')"/>' +
      '<path class="gr-tee" d="M' + (CX - 50) + ' ' + (top + 108) + 'q50-16 100 0l8 104q-58 10-116 0z"/>' +
      '<path class="gr-col" d="M' + (CX - 16) + ' ' + (top + 103) + 'q16 12 32 0"/>' +
      '<circle class="gr-tete" cx="' + CX + '" cy="' + (top + 62) + '" r="40"/>' +
      '<circle class="gr-oeil" cx="' + (CX - 13) + '" cy="' + (top + 64) + '" r="3.6"/><circle class="gr-oeil" cx="' + (CX + 13) + '" cy="' + (top + 64) + '" r="3.6"/>' +
      '<path class="gr-bouche" d="M' + (CX - 10) + ' ' + (top + 80) + 'q10 9 20 0"/>' +
      '<path class="gr-bonnet" d="M' + (CX - 41) + ' ' + (top + 54) + 'q0-46 41-46q41 0 41 46z"/>' +
      '<rect class="gr-revers" x="' + (CX - 44) + '" y="' + (top + 44) + '" width="88" height="16" rx="8"/>' +
      '<circle class="gr-pompon" cx="' + CX + '" cy="' + (top + 4) + '" r="12"/>' +
      '</g>';
    var svg = '<svg class="gr-svg" viewBox="0 0 400 560" aria-hidden="true" focusable="false">' +
      '<path class="gr-sol" d="M24 ' + SOL + 'H384"/>' +
      '<g class="gr-regle"><path class="gr-mat" d="M60 ' + r1(SOL - 140 * PX - 10) + 'V' + SOL + '"/>' + regle + '</g>' +
      '<g class="gr-ombre-g"><ellipse class="gr-ombre" cx="' + CX + '" cy="' + (SOL + 2) + '" rx="62" ry="7"/></g>' + enfant +
      '<g class="gr-rep"><path class="gr-rep-l" d="M64 0H' + (CX + 60) + '"/><g class="gr-pas" transform="translate(' + (CX + 56) + ' 0)"><rect x="0" y="-15" width="74" height="30" rx="15"/><text x="37" y="5"></text></g></g>' +
      '</svg>';
    var stage = $('.gr-stage', sec);
    stage.insertAdjacentHTML('afterbegin', svg);

    var gE = $('.gr-enfant', stage), gO = $('.gr-ombre-g', stage), gR = $('.gr-rep', stage), tPas = $('.gr-pas text', stage), tee = $('.gr-tee', stage);
    var vA = $('[data-gr="age"]', sec), vS = $('[data-gr="s"]', sec), vT = $('[data-gr="t"]', sec), vD = $('[data-gr="d"]', sec), pts = $$('.gr-points i', sec);
    var piste = $('.gr-piste', sec), actuel = -1, tailleAvant = null;

    function etat(i) {
      if (i === actuel) return;
      actuel = i;
      var e = etapes[i], r = e.r;
      vA.textContent = e.a.nom;
      vS.textContent = e.a.stature + ' cm';
      vT.textContent = r ? r.taille.nom : '';
      vD.textContent = r ? PL.direDuree(r.duree) : '';
      var idx = r ? PL.TAILLES.indexOf(r.taille) : 0;
      tee.style.fill = COULEURS[(idx % 4 + 4) % 4];
      if (tailleAvant !== null && r && r.taille !== tailleAvant) {
        vT.classList.remove('a-change'); void vT.offsetWidth; vT.classList.add('a-change');
        sec.classList.remove('a-change'); void sec.offsetWidth; sec.classList.add('a-change');
      }
      tailleAvant = r ? r.taille : null;
      pts.forEach(function (p, k) { p.classList.toggle('est-actif', k <= i); });
    }
    function rendre(p) {
      var f = p * (etapes.length - 1), k = Math.min(etapes.length - 2, Math.floor(f)), t = f - k;
      var s = etapes[k].a.stature + (etapes[k + 1].a.stature - etapes[k].a.stature) * t;
      var sy = s / 100, sx = Math.pow(s / 100, .72);
      gE.setAttribute('transform', 'translate(' + CX + ' ' + SOL + ') scale(' + r1(sx) + ' ' + r1(sy) + ') translate(' + (-CX) + ' ' + (-SOL) + ')');
      gO.setAttribute('transform', 'translate(' + CX + ' ' + SOL + ') scale(' + r1(sx) + ' 1) translate(' + (-CX) + ' ' + (-SOL) + ')');
      gR.setAttribute('transform', 'translate(0 ' + r1(SOL - s * PX) + ')');
      var n = Math.min(etapes.length - 1, Math.round(f));
      tPas.textContent = etapes[n].a.stature + '\u00a0cm';
      etat(n);
    }
    sec.classList.add('gr-pret');
    if (calme) { sec.classList.add('gr-fixe'); rendre(4 / (etapes.length - 1)); return; }
    var att = false;
    function lire() {
      att = false;
      var r = piste.getBoundingClientRect(), course = piste.offsetHeight - window.innerHeight;
      rendre(course > 0 ? borne(-r.top / course * 1.06) : 1);
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(lire); } }, { passive: true });
    window.addEventListener('resize', lire);
    lire();
  }

  function init() {
    var sec = $('[data-grandir]');
    if (sec) { try { grandir(sec); } catch (e) { sec.classList.remove('gr-pret'); } }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
