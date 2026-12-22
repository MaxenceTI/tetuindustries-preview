/* =========================================================================
   Calage : mouvement. Apparitions au défilement, compteurs du héros,
   léger relief de la photo, et la scène « cinq gestes » : un mug mesuré,
   une caisse qui se monte, le calage, les rabats, l'étiquette.
   Tout est en transform et opacity. Sans JavaScript ou en mouvement
   réduit, chaque bloc reste lisible dans son état final.
   ========================================================================= */
(function () {
  'use strict';
  var doc = document.documentElement;
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function borne(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function seg(p, a, b) { return borne((p - a) / (b - a)); }
  function doux(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
  function rebond(t) { var c = 1.70158, d = c + 1; return 1 + d * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2); }

  /* ---------- Apparitions au défilement ---------- */
  function apparitions() {
    if (calme || !('IntersectionObserver' in window)) return;
    var groupes = [
      ['.page-accueil .reperes li', 1], ['.entete-section', 0], ['.familles > .famille', 1], ['.sec-prix__texte > *', 1],
      ['.simu', 0], ['.sec-rapide__texte > *', 1], ['.bon', 0], ['.cartes > *', 1], ['.services > .service', 1],
      ['.colis__fin', 0], ['.pied__in > *', 1]
    ];
    var els = [];
    groupes.forEach(function (g) {
      var l = $$(g[0]);
      l.forEach(function (el, i) {
        if (el.classList.contains('rv')) return;
        el.classList.add('rv');
        if (g[1]) el.style.setProperty('--rv-i', String(i % 6));
        els.push(el);
      });
    });
    if (!els.length) return;
    doc.classList.add('rv-pret');
    function montre(el) {
      if (el.classList.contains('rv-in')) return;
      el.classList.add('rv-in');
      /* une fois arrivé, l'élément rend la main à ses propres survols */
      setTimeout(function () { el.classList.remove('rv', 'rv-in'); el.style.removeProperty('--rv-i'); }, 1400);
    }
    var io = new IntersectionObserver(function (en) {
      en.forEach(function (e) { if (e.isIntersecting) { montre(e.target); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0 });
    els.forEach(function (el) { io.observe(el); });
    document.addEventListener('focusin', function (e) { var el = e.target.closest && e.target.closest('.rv'); if (el) montre(el); });
    window.addEventListener('beforeprint', function () { els.forEach(montre); });
  }

  /* ---------- Compteurs du héros ---------- */
  function compteurs() {
    if (calme) return;
    $$('.page-accueil .hero__faits strong').forEach(function (s, i) {
      var t = s.textContent, m = /^(\d+)(.*)$/.exec(t);
      if (!m) return;
      var fin = +m[1], suite = m[2], d0 = 900 + i * 140, duree = 1100, t0 = null;
      s.textContent = '0' + suite;
      function pas(ts) {
        if (t0 === null) t0 = ts;
        var k = borne((ts - t0 - d0) / duree);
        s.textContent = Math.round(fin * (1 - Math.pow(1 - k, 3))) + suite;
        if (k < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
    });
  }

  /* ---------- Relief : photo du héros et bande de l’entrepôt ---------- */
  function relief() {
    var ph = $('.page-accueil .hero__photo'), bande = $('.bande-photo img');
    if (calme) return;
    if (!window.matchMedia('(min-width: 961px)').matches) ph = null;
    if (!ph && !bande) return;
    var att = false;
    function maj() {
      att = false;
      var y = window.scrollY, r, k;
      if (ph && y < 1000) ph.style.transform = 'translate3d(0,' + (y * 0.12).toFixed(1) + 'px,0) scale(1.06)';
      if (bande) {
        r = bande.parentNode.getBoundingClientRect();
        if (r.bottom > 0 && r.top < window.innerHeight) {
          k = (r.top + r.height / 2) / window.innerHeight - .5;
          bande.style.transform = 'translate3d(0,' + (k * -18).toFixed(2) + '%,0) scale(1.25)';
        }
      }
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(maj); } }, { passive: true });
    maj();
  }

  /* ---------- Scène : le colis en cinq gestes ---------- */
  var CS = 0.866, SN = 0.5, NS = 'http://www.w3.org/2000/svg';
  function pr(x, y, z) { return [(x - y) * CS, (x + y) * SN - z]; }
  function el(nom, at, parent) {
    var n = document.createElementNS(NS, nom), k;
    for (k in at) n.setAttribute(k, at[k]);
    if (parent) parent.appendChild(n);
    return n;
  }
  function r1(n) { return Math.round(n * 100) / 100; }
  /* une face = un carré unité posé par une matrice : origine O, côtés U et V (en mm) */
  function matrice(O, U, V) {
    var o = pr(O[0], O[1], O[2]), a = pr(U[0], U[1], U[2]), b = pr(V[0], V[1], V[2]);
    return 'matrix(' + [a[0], a[1], b[0], b[1], o[0], o[1]].map(r1).join(' ') + ')';
  }
  function face(parent, cls) { return el('polygon', { points: '0,0 1,0 1,1 0,1', 'class': cls }, parent); }
  function poly(parent, pts, cls) { return el('polygon', { points: pts.map(function (p) { var q = pr(p[0], p[1], p[2]); return r1(q[0]) + ',' + r1(q[1]); }).join(' '), 'class': cls }, parent); }
  function ligne(parent, pts, cls) { return el('polyline', { points: pts.map(function (p) { var q = pr(p[0], p[1], p[2]); return r1(q[0]) + ',' + r1(q[1]); }).join(' '), 'class': cls }, parent); }
  function hull(P) {
    P = P.slice().sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
    function cr(o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }
    var lo = [], up = [], i;
    for (i = 0; i < P.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], P[i]) <= 0) lo.pop(); lo.push(P[i]); }
    for (i = P.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], P[i]) <= 0) up.pop(); up.push(P[i]); }
    lo.pop(); up.pop(); return lo.concat(up);
  }
  function cercle(cx, cy, z, rad, n) { var l = [], i, a; for (i = 0; i < n; i++) { a = i / n * Math.PI * 2; l.push([cx + Math.cos(a) * rad, cy + Math.sin(a) * rad, z]); } return l; }
  function chemin2(P) { return P.map(function (q, i) { return (i ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); }).join('') + 'Z'; }

  function scene(sec) {
    var C = window.Calage, D = window.Dessins;
    var L = 250, W = 200, H = 150, F = 100;           /* caisse CS-252015 et ses rabats */
    var MX = 125, MY = 100, MR = 45, MH = 100;         /* le mug : 9 cm de diamètre, 10 cm de haut, 12 cm avec l'anse */
    var HAUT = 205, BAS = 30;                         /* altitude du mug : en attente, puis posé sur le lit de papier */
    var etage = $('.colis__stage', sec), lecture = $('[data-colis-lecture]', sec), num = $('[data-colis-n]', sec);
    var etapes = $$('.colis__etapes > li', sec), piste = $('.colis__piste', sec), rail = $('.colis__etapes', sec);
    var points = $$('.colis__points i', sec);
    if (!etage || !piste || !etapes.length) return;

    var svg = el('svg', { 'class': 'dessin colis__svg', viewBox: '-282 -296 600 556', 'aria-hidden': 'true', focusable: 'false' });
    var g = {};
    ['ombre', 'sol', 'fondG', 'rabatsArriere', 'lit', 'papierA', 'mug', 'papierB', 'avant', 'marques', 'rabatsAvant', 'ruban', 'etiquette', 'cotes'].forEach(function (k) { g[k] = el('g', { 'class': 'co-' + k }, svg); });

    /* ombre et empreinte au sol */
    var ombre = el('path', { d: chemin2(hull([pr(0, 0, 0), pr(L, 0, 0), pr(L, W, 0), pr(0, W, 0), pr(70, -70, 0), pr(L + 70, -70, 0), pr(L + 70, W - 70, 0), pr(70, W - 70, 0)])), 'class': 'd-o' }, g.ombre);
    var empreinte = poly(g.sol, [[0, 0, 0], [L, 0, 0], [L, W, 0], [0, W, 0]], 'co-empreinte');
    var ombreMug = poly(g.sol, cercle(MX + 18, MY - 18, 0, MR * 1.15, 28), 'd-o');
    /* fond et parois intérieures arrière */
    var fond = face(g.fondG, 'd-kt co-fond'), murX0 = face(g.fondG, 'd-kd'), murY0 = face(g.fondG, 'd-kg');
    /* parois avant (vues de l'extérieur) */
    var murY = face(g.avant, 'd-kg'), murX = face(g.avant, 'd-kd');
    /* marquages sur la face avant gauche (plan y = W) */
    var mq = el('g', {}, g.marques);
    var pic = D && D.PICTOS ? D.PICTOS : {};
    mq.innerHTML = '<text class="d-tm" x="16" y="138" font-size="22">CALAGE</text><text class="d-tr" x="104" y="138" font-size="10">CS-252015</text>' +
      '<rect class="d-m" x="176" y="104" width="62" height="34"/>' +
      '<g transform="translate(181 108) scale(1.1)"><path class="d-m" d="' + (pic.haut || '') + '"/></g>' +
      '<g transform="translate(208 108) scale(1.1)"><path class="d-m" d="' + (pic.fragile || '') + '"/></g>';
    /* rabats : courts sur les faces x, longs sur les faces y */
    var rabats = {
      x0: { el: face(g.rabatsArriere, 'd-kd'), O: [0, 0, H], U: [0, W, 0], I: [1, 0, 0] },
      y0: { el: face(g.rabatsArriere, 'd-kg'), O: [0, 0, H], U: [L, 0, 0], I: [0, 1, 0] },
      xL: { el: face(g.rabatsAvant, 'd-kd'), O: [L, 0, H], U: [0, W, 0], I: [-1, 0, 0] },
      yW: { el: face(g.rabatsAvant, 'd-kg'), O: [0, W, H], U: [L, 0, 0], I: [0, -1, 0] }
    };
    /* mug : corps, buvant, anse ; posé à l'origine, déplacé en hauteur par translation */
    var mug = el('g', {}, g.mug), corpsP = hull(cercle(MX, MY, 0, MR, 36).concat(cercle(MX, MY, MH, MR, 36)).map(function (p) { return pr(p[0], p[1], p[2]); }));
    el('path', { d: chemin2(corpsP), 'class': 'd-ag' }, mug);
    poly(mug, cercle(MX, MY, MH, MR, 36), 'd-at');
    poly(mug, cercle(MX, MY, MH, MR - 6, 36), 'd-ad');
    var anse = [], i, a;
    for (i = 0; i <= 16; i++) { a = -Math.PI / 2 + i / 16 * Math.PI; anse.push(pr(MX + MR - 4 + Math.cos(a) * 30, MY, 52 + Math.sin(a) * -28)); }
    el('path', { d: anse.map(function (q, j) { return (j ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); }).join(''), 'class': 'co-anse' }, mug);
    el('path', { d: anse.map(function (q, j) { return (j ? 'L' : 'M') + r1(q[0]) + ' ' + r1(q[1]); }).join(''), 'class': 'co-anse2' }, mug);
    /* cotes de l'objet, portées par le mug */
    var cotes = el('g', { 'class': 'co-cotes-in' }, mug);
    (function () {
      var e = 26, x0 = MX - MR, x1 = MX + MR + 30, y1 = MY + MR, y0 = MY - MR, p, q;
      ligne(cotes, [[x0, y1 + e, 0], [x1, y1 + e, 0]], 'd-ct');
      ligne(cotes, [[x0, y1 + e - 8, 0], [x0, y1 + e + 8, 0]], 'd-ct'); ligne(cotes, [[x1, y1 + e - 8, 0], [x1, y1 + e + 8, 0]], 'd-ct');
      p = pr((x0 + x1) / 2, y1 + e, 0); el('text', { x: r1(p[0] - 10), y: r1(p[1] + 24), 'class': 'co-c', 'text-anchor': 'end' }, cotes).textContent = '12 cm';
      ligne(cotes, [[x1 + e, y0, 0], [x1 + e, y1, 0]], 'd-ct');
      ligne(cotes, [[x1 + e - 8, y0, 0], [x1 + e + 8, y0, 0]], 'd-ct'); ligne(cotes, [[x1 + e - 8, y1, 0], [x1 + e + 8, y1, 0]], 'd-ct');
      p = pr(x1 + e, MY, 0); el('text', { x: r1(p[0] + 12), y: r1(p[1] + 22), 'class': 'co-c' }, cotes).textContent = '9 cm';
      q = [MX - MR - e, MY + MR + e];
      ligne(cotes, [[q[0], q[1], 0], [q[0], q[1], MH]], 'd-ct');
      ligne(cotes, [[q[0] - 6, q[1] + 6, 0], [q[0] + 6, q[1] - 6, 0]], 'd-ct'); ligne(cotes, [[q[0] - 6, q[1] + 6, MH], [q[0] + 6, q[1] - 6, MH]], 'd-ct');
      p = pr(q[0], q[1], MH / 2); el('text', { x: r1(p[0] - 12), y: r1(p[1] + 5), 'class': 'co-c', 'text-anchor': 'end' }, cotes).textContent = '10 cm';
    })();
    /* papier de calage : boules froissées, derrière puis devant le mug */
    var graine = 7;
    function alea() { graine = (graine * 16807) % 2147483647; return graine / 2147483647; }
    function boule(parent, x, y, z, rad) {
      var c = pr(x, y, z), n = 11, pts = [], j, an, rr, gg = el('g', { 'class': 'co-boule' }, parent);
      for (j = 0; j < n; j++) { an = j / n * Math.PI * 2 + alea() * .3; rr = rad * (.78 + alea() * .3); pts.push([Math.cos(an) * rr * 1.08, Math.sin(an) * rr * .78]); }
      el('path', { d: chemin2(pts), 'class': 'd-r' }, gg);
      el('path', { d: 'M' + r1(-rad * .5) + ' ' + r1(-rad * .1) + 'l' + r1(rad * .35) + ' ' + r1(rad * .22) + 'l' + r1(rad * .3) + ' ' + r1(-rad * .3) + 'M' + r1(-rad * .1) + ' ' + r1(rad * .4) + 'l' + r1(rad * .28) + ' ' + r1(-rad * .2), 'class': 'd-z' }, gg);
      return { el: gg, c: c };
    }
    var lit = [boule(g.lit, 45, 40, 18, 34), boule(g.lit, 205, 45, 18, 34), boule(g.lit, 45, 160, 18, 32), boule(g.lit, 125, 100, 14, 40)];
    var papier = [
      boule(g.papierA, 32, 42, 92, 34), boule(g.papierA, 128, 24, 98, 32), boule(g.papierA, 30, 150, 96, 33), boule(g.papierA, 40, 98, 124, 30),
      boule(g.papierB, 215, 52, 92, 33), boule(g.papierB, 222, 160, 96, 34), boule(g.papierB, 125, 178, 104, 32), boule(g.papierB, 208, 108, 128, 26)
    ];
    /* ruban adhésif sur la jointure, puis sur la face avant droite */
    var rubanH = face(g.ruban, 'd-r co-ruban'), rubanV = face(g.ruban, 'd-r2 co-ruban');
    /* étiquette thermique 150 × 100 mm, posée sur la face avant gauche */
    var etq = el('g', { 'class': 'co-etq' }, g.etiquette), etqIn = el('g', {}, etq);
    var bars = '', bx = 14;
    [2, 1, 3, 1, 1, 2, 4, 1, 2, 1, 3, 2, 1, 1, 3, 1, 2, 2, 1, 3, 1, 2].forEach(function (w, j) { if (j % 2 === 0) bars += '<rect class="co-bar" x="' + bx + '" y="58" width="' + w * 1.6 + '" height="30"/>'; bx += w * 1.6 + 1.2; });
    etqIn.innerHTML = '<rect class="d-bt" x="0" y="0" width="150" height="100"/>' +
      '<rect class="co-lig" x="14" y="14" width="56" height="5"/><rect class="co-lig" x="14" y="25" width="84" height="4"/><rect class="co-lig" x="14" y="34" width="70" height="4"/><rect class="co-lig" x="14" y="43" width="44" height="4"/>' +
      '<rect class="co-car" x="110" y="11" width="28" height="28"/><g transform="translate(112 13)"><path class="d-m" d="' + (pic.fragile || '') + '"/></g>' + bars;
    var etqM = 'matrix(' + [CS, SN, 0, 1].map(r1).join(' ') + ' ';
    var etqO = pr(20, W, 132);

    etage.insertBefore(svg, etage.firstChild);

    var actif = -1, reordonne = '';
    var refs = [
      { ref: null, txt: 'Objet 120 × 90 × 100 mm · calage 30 mm par face' },
      { ref: 'CS-252015' }, { ref: 'CK-3520' }, { ref: 'AK-5050' }, { ref: 'ET-1015' }
    ];
    function lectureDe(i) {
      var x = refs[i];
      if (x.txt) return x.txt;
      var f = C && C.format(x.ref), m = f && C.modele(f.modele);
      if (!f) return x.ref;
      return x.ref + ' · ' + m.court + ' · dès ' + C.euro(f.prix[f.prix.length - 1]);
    }
    function marquer(i) {
      if (i === actif) return;
      actif = i;
      etapes.forEach(function (li, k) { li.classList.toggle('est-actif', k === i); li.classList.toggle('est-fait', k < i); });
      points.forEach(function (pt, k) { pt.classList.toggle('est-actif', k <= i); });
      if (num) num.textContent = '0' + (i + 1);
      if (lecture) lecture.textContent = lectureDe(i);
      if (rail) rail.style.setProperty('--i', String(i));
      sec.classList.toggle('est-pret', i === 4);
    }
    function poserRabat(r, t, th) {
      var O = [r.O[0], r.O[1], r.O[2] * t], c = Math.cos(th), s = Math.sin(th);
      var V = [F * t * s * r.I[0], F * t * s * r.I[1], F * t * c];
      r.el.setAttribute('transform', matrice(O, r.U, V));
      /* teinte de la face vue : la normale tournée vers l'observateur */
      var n = [r.U[1] * V[2] - r.U[2] * V[1], r.U[2] * V[0] - r.U[0] * V[2], r.U[0] * V[1] - r.U[1] * V[0]];
      if (n[0] + n[1] + n[2] < 0) n = [-n[0], -n[1], -n[2]];
      var ax = Math.abs(n[0]), ay = Math.abs(n[1]), az = Math.abs(n[2]);
      r.el.setAttribute('class', az >= ax && az >= ay ? 'd-kt' : ax >= ay ? 'd-kd' : 'd-kg');
    }
    function rendre(p) {
      var t = doux(seg(p, .2, .36));                       /* la caisse se monte */
      var lt = seg(p, .4, .47);                            /* le lit de papier */
      var mz = HAUT - (HAUT - BAS) * doux(seg(p, .43, .54)); /* le mug descend */
      var fo = doux(seg(p, .37, .44));                     /* les rabats s'ouvrent vers l'extérieur */
      var fc = doux(seg(p, .6, .68)), fl = doux(seg(p, .67, .75)); /* rabats courts puis longs */
      var rb = doux(seg(p, .745, .8));                     /* ruban */
      var et = seg(p, .82, .9);                            /* étiquette */

      g.ombre.setAttribute('opacity', r1(t));
      ombreMug.setAttribute('opacity', r1(.8 * (1 - t)));
      empreinte.setAttribute('opacity', r1(seg(p, .04, .14) * (1 - t)));
      g.fondG.setAttribute('opacity', t > 0 ? 1 : 0);
      fond.setAttribute('transform', matrice([0, 0, 0], [L, 0, 0], [0, W, 0]));
      murX0.setAttribute('transform', matrice([0, 0, 0], [0, W, 0], [0, 0, H * t]));
      murY0.setAttribute('transform', matrice([0, 0, 0], [L, 0, 0], [0, 0, H * t]));
      murY.setAttribute('transform', matrice([0, W, 0], [L, 0, 0], [0, 0, H * t]));
      murX.setAttribute('transform', matrice([L, 0, 0], [0, W, 0], [0, 0, H * t]));
      g.avant.setAttribute('opacity', t > 0 ? 1 : 0);
      g.marques.setAttribute('opacity', r1(seg(p, .32, .38)));
      var mo = pr(0, W, H);
      mq.setAttribute('transform', 'matrix(' + [CS, SN, 0, 1].map(r1).join(' ') + ' ' + r1(mo[0]) + ' ' + r1(mo[1]) + ')');

      /* rabats : debout pendant le montage, puis rabattus */
      var vis = t > 0 ? 1 : 0;
      g.rabatsArriere.setAttribute('opacity', vis); g.rabatsAvant.setAttribute('opacity', vis);
      var ouvert = -100 * fo * Math.PI / 180, ferme = Math.PI / 2;
      poserRabat(rabats.x0, t, ouvert + (ferme - ouvert) * fc); poserRabat(rabats.xL, t, ouvert + (ferme - ouvert) * fc);
      poserRabat(rabats.y0, t, ouvert + (ferme - ouvert) * fl); poserRabat(rabats.yW, t, ouvert + (ferme - ouvert) * fl);
      /* ordre de tracé des rabats : debout, les arrière restent derrière le mug ; ensuite, ordre de pose */
      var ordre = p < .58 ? 'debout' : p < .67 ? 'courts' : 'longs';
      if (ordre !== reordonne) {
        reordonne = ordre;
        if (ordre === 'debout') { g.rabatsArriere.appendChild(rabats.x0.el); g.rabatsArriere.appendChild(rabats.y0.el); g.rabatsAvant.appendChild(rabats.xL.el); g.rabatsAvant.appendChild(rabats.yW.el); }
        else (ordre === 'courts' ? ['y0', 'x0', 'xL', 'yW'] : ['x0', 'xL', 'y0', 'yW']).forEach(function (k) { g.rabatsAvant.appendChild(rabats[k].el); });
      }

      /* mug */
      mug.setAttribute('transform', 'translate(0 ' + r1(-mz) + ')');
      g.mug.setAttribute('opacity', fl >= 1 ? 0 : 1);
      cotes.setAttribute('opacity', r1(1 - seg(p, .18, .26)));
      /* papier */
      lit.forEach(function (b, k) { var s = rebond(seg(lt, k * .15, k * .15 + .55)); b.el.setAttribute('transform', 'translate(' + r1(b.c[0]) + ' ' + r1(b.c[1]) + ') scale(' + r1(Math.max(0, s)) + ')'); });
      papier.forEach(function (b, k) { var s = rebond(seg(p, .53 + k * .008, .58 + k * .008)); b.el.setAttribute('transform', 'translate(' + r1(b.c[0]) + ' ' + r1(b.c[1]) + ') scale(' + r1(Math.max(0, s)) + ')'); });
      g.lit.setAttribute('opacity', fl >= 1 ? 0 : 1); g.papierA.setAttribute('opacity', fl >= 1 ? 0 : 1); g.papierB.setAttribute('opacity', fl >= 1 ? 0 : 1);
      /* ruban */
      g.ruban.setAttribute('opacity', rb > 0 ? 1 : 0);
      var rh = Math.min(1, rb / .75), rv = seg(rb, .75, 1);
      rubanH.setAttribute('transform', matrice([0, W / 2 - 24, H], [L * rh, 0, 0], [0, 48, 0]));
      rubanV.setAttribute('transform', matrice([L, W / 2 + 24, H], [0, -48, 0], [0, 0, -60 * rv]));
      rubanV.setAttribute('opacity', rv > 0 ? 1 : 0);
      /* étiquette */
      etq.setAttribute('opacity', r1(seg(et, 0, .35)));
      etq.setAttribute('transform', 'translate(0 ' + r1(-46 * (1 - doux(et))) + ')');
      etqIn.setAttribute('transform', etqM + r1(etqO[0]) + ' ' + r1(etqO[1]) + ')');

      marquer(Math.min(4, Math.floor(p * 5)));
    }

    sec.classList.add('co-pret');
    if (calme) { rendre(1); sec.classList.add('co-fixe'); return; }
    var att = false;
    function lire() {
      att = false;
      var r = piste.getBoundingClientRect(), course = piste.offsetHeight - window.innerHeight;
      rendre(course > 0 ? borne(-r.top / course) : 1);
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(lire); } }, { passive: true });
    window.addEventListener('resize', lire);
    lire();
  }

  function init() {
    apparitions();
    compteurs();
    relief();
    var sec = $('[data-colis]');
    if (sec) { try { scene(sec); } catch (e) { sec.classList.remove('co-pret'); } }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
