/* =========================================================================
   Faufil : mouvement. Un fil de bâti qui se tire au défilement dans
   « Comment ça marche », la scène « Du fichier au vêtement » sur le tissu,
   le métrage qui défile quand on change une réponse, et un léger relief
   sur la bande photo. Transform et opacity seulement ;
   sans script ou en mouvement réduit, tout reste lisible et immobile.
   ========================================================================= */
(function () {
  'use strict';
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function borne(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  /* ---------- Le fil de bâti ---------- */
  function fil() {
    var liste = $('.trois');
    if (!liste) return;
    var etapes = $$('li', liste);
    var boite = document.createElement('div');
    boite.className = 'fil-bati';
    boite.setAttribute('aria-hidden', 'true');
    boite.innerHTML = '<span class="fil-bati__piste"><span class="fil-bati__fil"></span></span><svg class="fil-bati__aiguille" viewBox="0 0 64 16" focusable="false"><path d="M2 8h46"/><path class="fil-bati__chas" d="M48 5.5h8a2.5 2.5 0 0 1 0 5h-8z"/><path d="M58 8h4"/></svg>';
    liste.insertBefore(boite, liste.firstChild);
    liste.classList.add('a-fil');
    if (calme) { boite.classList.add('est-fini'); etapes.forEach(function (li) { li.classList.add('est-cousu'); }); return; }
    var filEl = $('.fil-bati__fil', boite), aig = $('.fil-bati__aiguille', boite), att = false;
    function maj() {
      att = false;
      var r = liste.getBoundingClientRect(), vh = window.innerHeight;
      var p = borne((vh * .82 - r.top) / (r.height + vh * .25));
      var vert = boite.offsetHeight > boite.offsetWidth, lg = vert ? boite.offsetHeight : boite.offsetWidth;
      filEl.style.transform = vert ? 'translate3d(0,' + ((p - 1) * 100).toFixed(2) + '%,0)' : 'translate3d(' + ((p - 1) * 100).toFixed(2) + '%,0,0)';
      aig.style.transform = vert ? 'translate3d(0,' + (p * lg).toFixed(1) + 'px,0) rotate(90deg)' : 'translate3d(' + (p * lg).toFixed(1) + 'px,0,0)';
      aig.style.opacity = p > 0 && p < 1 ? 1 : 0;
      etapes.forEach(function (li, i) {
        var seuil = vert ? (li.offsetTop + 30) / lg : (i * 2 + 1) / (etapes.length * 2);
        li.classList.toggle('est-cousu', p >= seuil * .96);
      });
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(maj); } }, { passive: true });
    window.addEventListener('resize', maj);
    maj();
  }

  /* ---------- Le métrage défile quand une réponse change ---------- */
  function metrage() {
    var nb = $('#essai-nb');
    if (!nb || calme || !('MutationObserver' in window)) return;
    var avant = nb.textContent, enCours = false;
    function nombre(t) { var m = /(\d+(?:,\d+)?)/.exec(t); return m ? parseFloat(m[1].replace(',', '.')) : NaN; }
    new MutationObserver(function () {
      if (enCours) return;
      var cible = nb.textContent, a = nombre(avant), b = nombre(cible);
      if (cible === avant || isNaN(a) || isNaN(b)) { avant = cible; return; }
      var t0 = null, gabarit = cible.replace(/\d+(?:,\d+)?/, '#');
      avant = cible;
      nb.classList.remove('a-change'); void nb.offsetWidth; nb.classList.add('a-change');
      function pas(ts) {
        if (t0 === null) t0 = ts;
        var k = borne((ts - t0) / 520), v = a + (b - a) * (1 - Math.pow(1 - k, 3));
        enCours = true;
        nb.textContent = k < 1 ? gabarit.replace('#', v.toFixed(2).replace('.', ',')) : cible;
        enCours = false;
        if (k < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
    }).observe(nb, { childList: true, characterData: true, subtree: true });
  }

  /* ---------- Relief de la bande photo ---------- */
  function relief() {
    var img = $('.bande-photo img');
    if (!img || calme) return;
    var att = false;
    function maj() {
      att = false;
      var r = img.parentNode.getBoundingClientRect();
      if (r.bottom < 0 || r.top > window.innerHeight) return;
      var k = (r.top + r.height / 2) / window.innerHeight - .5;
      img.style.transform = 'translate3d(0,' + (k * -16).toFixed(2) + '%,0) scale(1.22)';
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(maj); } }, { passive: true });
    maj();
  }

  /* ---------- Scène « Du fichier au vêtement » ----------
     La chemise Canut en 38, laize 140 : les pièces, leur plan de coupe et le
     métrage viennent du calcul de la boutique (FF.calcul), comme sur la fiche.
     Le patron s'imprime, se découpe, se pose sur le tissu plié selon le droit-fil,
     reçoit marges, crans et épingles, le mètre ruban mesure, la chemise apparaît.
     Attributs transform et opacity seulement, écrits quand ils changent. */
  function atelier(sec) {
    var FF = window.FF;
    var stage = $('.at-stage', sec), piste = $('.at-piste', sec), rail = $('.at-etapes', sec);
    var etapes = $$('.at-etapes > li', sec), points = $$('.at-points i', sec), num = $('[data-at-n]', sec), lecture = $('[data-at-lecture]', sec);
    if (!FF || !FF.calcul || !FF.forme || !FF.plat || !stage || !piste || etapes.length !== 6) return;
    var c = FF.calcul('canut', { taille: 38, long: false, manches: true, laize: 140 });
    if (!c || !c.plan || !c.plan.poses.length) return;
    var P = c.patron, poses = c.plan.poses, L = c.cm, W = c.laize / 2;
    function r1(n) { return Math.round(n * 10) / 10; }
    function r3(n) { return Math.round(n * 1000) / 1000; }
    function seg(p, a, b) { return borne((p - a) / (b - a)); }
    function doux(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function rebond(t) { var k = 1.70158; return t <= 0 ? 0 : 1 + (k + 1) * Math.pow(t - 1, 3) + k * Math.pow(t - 1, 2); }
    function ins(t) { return String(t).replace(/ /g, '\u00a0'); }
    function mettre(el, k, v) { if (el['_' + k] !== v) { el['_' + k] = v; el.setAttribute(k, v); } }
    /* opacité : rien d'écrit à 1, et un élément à 0 n'est plus peint du tout */
    function voir(el, v) {
      v = r3(v);
      var o = v >= 1 ? '' : String(Math.max(0, v)), vis = v <= 0 ? 'hidden' : '';
      if (el._o !== o) { el._o = o; if (o) el.setAttribute('opacity', o); else el.removeAttribute('opacity'); }
      if (el._v !== vis) { el._v = vis; if (vis) el.setAttribute('visibility', 'hidden'); else el.removeAttribute('visibility'); }
    }
    function enM(v) { return v.toFixed(2).replace('.', ',') + '\u00a0m'; }
    function virgule(v) { return String(r1(v)).replace('.', ','); }

    /* les chiffres du texte viennent du même calcul que la fiche */
    var metres = enM(c.metres), heures = ins(FF.heures(c.difficulte.heures));
    var valeurs = { taille: String(c.taille.t), laize: c.laize + '\u00a0cm', planches: String(P.planches), metres: metres, etapes: String(P.etapes.length), heures: heures };
    $$('[data-at]', sec).forEach(function (s) { var v = valeurs[s.getAttribute('data-at')]; if (v) s.textContent = v; });
    var LECT = [
      P.nom + ' v' + P.version + ' · A4, A0 ou projecteur',
      c.pieces.length + ' pièces · trait du ' + c.taille.t,
      'Tissu plié · laize ' + c.laize + '\u00a0cm · demi-laize ' + virgule(W) + '\u00a0cm',
      'Marges de 1\u00a0cm comprises · crans de 3\u00a0mm',
      metres + ' · arrondi aux 5\u00a0cm, retrait compris',
      P.genre + ' ' + P.nom + ' · ' + P.axes.manches[0].toLowerCase() + ' · environ ' + heures
    ];

    /* le sommaire : six boutons qui mènent à chaque étape */
    var som = document.createElement('div'), boutons = [];
    som.className = 'at-sommaire';
    etapes.forEach(function (li, i) {
      var b = document.createElement('button'), t = li.querySelector('h3').textContent;
      b.type = 'button';
      b.innerHTML = '<span aria-hidden="true">0' + (i + 1) + '</span>' + t;
      b.setAttribute('aria-label', 'Étape ' + (i + 1) + '\u00a0: ' + t);
      b.addEventListener('click', function () {
        var r = piste.getBoundingClientRect(), course = piste.offsetHeight - window.innerHeight;
        window.scrollTo({ top: window.pageYOffset + r.top + course * (i + .9) / 6, behavior: calme ? 'auto' : 'smooth' });
      });
      boutons.push(b); som.appendChild(b);
    });
    $('.at-txt', sec).appendChild(som);
    sec.classList.add('at-pret');

    /* ---------- Le patron sur le papier : pièces debout, droit-fil vertical ---------- */
    function papier(maxW) {
      var gap = 2.5, m = 3, pos = [], sh = null, largeur = 0;
      c.pieces.map(function (pc, k) { return { k: k, w: pc.w, h: pc.h }; })
        .sort(function (a, b) { return (b.h - a.h) || (b.w - a.w); })
        .forEach(function (it) {
          var j, col, x;
          if (sh) for (j = 0; j < sh.cols.length; j++) {
            col = sh.cols[j];
            if (it.w <= col.w + .01 && col.bas + gap + it.h <= sh.h + .01) { pos[it.k] = [col.x, sh.y + col.bas + gap]; col.bas += gap + it.h; return; }
          }
          if (!sh || sh.x + gap + it.w > maxW) sh = { y: sh ? sh.y + sh.h + gap * 2 : 0, h: it.h, x: -gap, cols: [] };
          x = sh.x + gap; sh.cols.push({ x: x, w: it.w, bas: it.h }); pos[it.k] = [x, sh.y]; sh.x = x + it.w; largeur = Math.max(largeur, sh.x);
        });
      var haut = sh.y + sh.h, cols = Math.ceil((largeur + 2 * m) / 21), rangs = Math.ceil((haut + 2 * m) / 29.7);
      var ox = (cols * 21 - largeur) / 2, oy = (rangs * 29.7 - haut) / 2;
      return { pos: pos.map(function (q) { return [q[0] + ox, q[1] + oy]; }), cols: cols, rangs: rangs, TW: cols * 21, TH: rangs * 29.7 };
    }

    var V = null, vw = 0, vh = 0, actif = -1;

    function construire() {
      var R = stage.getBoundingClientRect();
      vw = Math.round(R.width); vh = Math.round(R.height);
      if (vw < 120 || vh < 120) return false;
      var portrait = vh > vw * 1.2, mob = vw < 560, RT = portrait ? 22 : 18;
      var x0 = mob ? 16 : 28, x1 = vw - x0, y0 = mob ? 52 : 62, y1 = vh - (mob ? 50 : 60), aw = x1 - x0, ah = y1 - y0;
      /* une seule échelle (px par cm) pour le papier et le tissu : les pièces gardent leur taille en volant */
      var kF = portrait ? Math.min((aw - 40) / W, (ah - 100) / L) : Math.min((aw - 36) / L, (ah - 122) / W);
      var best = null, mw, pp, kp;
      /* parmi les assemblages de pages qui tiennent à cette échelle, le plus compact */
      for (mw = 40; mw <= 320; mw += 5) {
        pp = papier(mw); kp = Math.min(aw / pp.TW, ah / pp.TH);
        if (!best || (kp >= kF ? (best.k < kF || pp.cols * pp.rangs < best.pp.cols * best.pp.rangs) : (best.k < kF && kp > best.k + 1e-6))) best = { k: kp, pp: pp };
      }
      var k = Math.min(kF, best.k), pa = best.pp;
      var TWk = pa.TW * k, THk = pa.TH * k, px0 = x0 + (aw - TWk) / 2, py0 = y0 + (ah - THk) / 2;
      var Lk = L * k, Wk = W * k, fx0, fy0, ruX, ruY;
      if (portrait) { fx0 = x0 + (aw - (Wk + 40)) / 2; fy0 = y0 + (ah - (Lk + 100)) / 2 + 34; ruX = fx0 + Wk + 12; ruY = fy0; }
      else { fx0 = x0 + (aw - (Lk + 36)) / 2 + 36; fy0 = y0 + (ah - (Wk + 122)) / 2 + 18; ruX = fx0; ruY = fy0 + Wk + 26; }
      var s = '', i, j, x, y;

      /* défs : armure du tissu, découpes */
      s += '<defs><pattern id="at-armure" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect class="at-armure-f" width="6" height="6"/><path class="at-armure-l" d="M0 0V6"/></pattern>';
      s += '<clipPath id="at-cl-tissu"><rect class="at-cl-tissu" x="' + r1(fx0 - 1) + '" y="' + r1(fy0 - 1) + '" width="' + r1((portrait ? Wk : Lk) + 2) + '" height="' + r1((portrait ? Lk : Wk) + 2) + '"/></clipPath>';
      s += '<clipPath id="at-cl-ruban"><rect class="at-cl-ruban" x="' + r1(ruX - 1) + '" y="' + r1(ruY - 1) + '" width="' + r1((portrait ? RT : Lk) + 2) + '" height="' + r1((portrait ? Lk : RT) + 2) + '"/></clipPath>';
      var formes = c.pieces.map(function (pc) { var w = pc.w * k, h = pc.h * k; return { w: w, h: h, d: FF.forme(pc.f, function (u, v) { return [u * w, v * h]; }) }; });
      formes.forEach(function (f, n) { s += '<clipPath id="at-cl-' + n + '"><path d="' + f.d + '"/></clipPath>'; });
      s += '</defs>';

      /* le tapis de coupe : un trait tous les 10 cm, plus marqué tous les 50 */
      var g = 10 * k, gr = '', grf = '';
      for (x = fx0 - Math.ceil(fx0 / g) * g; x < vw; x += g) { if (Math.round((x - fx0) / g) % 5) gr += 'M' + r1(x) + ' 0V' + vh; else grf += 'M' + r1(x) + ' 0V' + vh; }
      for (y = fy0 - Math.ceil(fy0 / g) * g; y < vh; y += g) { if (Math.round((y - fy0) / g) % 5) gr += 'M0 ' + r1(y) + 'H' + vw; else grf += 'M0 ' + r1(y) + 'H' + vw; }
      s += '<path class="at-grille" d="' + gr + '"/><path class="at-grille at-grille--f" d="' + grf + '"/>';
      s += '<path class="at-diag" d="M0 ' + vh + 'L' + vh + ' 0M' + (vw - vh) + ' ' + vh + 'L' + vw + ' 0"/>';

      /* le patron imprimé : pages A4 bord à bord, losanges d'assemblage */
      var tw = 21 * k, th = 29.7 * k, tuiles = '', los = '', LET = 'ABCDEFGHIJKLMNOP';
      for (j = 0; j < pa.rangs; j++) for (i = 0; i < pa.cols; i++) {
        tuiles += '<g class="at-tuile" opacity="0"><rect class="at-a4" x="' + r1(px0 + i * tw) + '" y="' + r1(py0 + j * th) + '" width="' + r1(tw) + '" height="' + r1(th) + '"/>' +
          (tw > 34 ? '<text class="at-a4n" x="' + r1(px0 + i * tw + 4) + '" y="' + r1(py0 + j * th + 10) + '">' + LET.charAt(i) + (j + 1) + '</text>' : '') + '</g>';
      }
      function losange(cx, cy) { return 'M' + r1(cx) + ' ' + r1(cy - 4) + 'l4 4l-4 4l-4-4z'; }
      for (j = 0; j < pa.rangs; j++) for (i = 1; i < pa.cols; i++) los += losange(px0 + i * tw, py0 + (j + .5) * th);
      for (j = 1; j < pa.rangs; j++) for (i = 0; i < pa.cols; i++) los += losange(px0 + (i + .5) * tw, py0 + j * th);
      s += '<g class="at-papier">' + tuiles + '<path class="at-los" opacity="0" d="' + los + '"/></g>';

      /* le tissu, plié en deux : pliure, lisières, rouleau */
      var tis = '<g class="at-tissu-g" opacity="0"><g clip-path="url(#at-cl-tissu)">';
      if (portrait) {
        tis += '<rect class="at-tissu" fill="url(#at-armure)" x="' + r1(fx0) + '" y="' + r1(fy0) + '" width="' + r1(Wk) + '" height="' + r1(Lk) + '"/>';
        tis += '<path class="at-lis" d="M' + r1(fx0 + Wk - 4) + ' ' + r1(fy0 + 3) + 'V' + r1(fy0 + Lk - 3) + '"/>';
        tis += '<path class="at-bord" d="M' + r1(fx0) + ' ' + r1(fy0) + 'H' + r1(fx0 + Wk) + 'V' + r1(fy0 + Lk) + 'H' + r1(fx0) + '"/><path class="at-pli" d="M' + r1(fx0) + ' ' + r1(fy0) + 'V' + r1(fy0 + Lk) + '"/></g>';
        tis += '<rect class="at-rouleau" x="' + r1(fx0 - 6) + '" y="-7" width="' + r1(Wk + 12) + '" height="14" rx="6"/>';
        tis += '<g class="at-lbls" opacity="0"><text class="at-lbl at-lbl--j" x="' + r1(fx0) + '" y="' + r1(fy0 - 9) + '">PLIURE</text>' + (Wk >= 120 ? '<text class="at-lbl" x="' + r1(fx0 + Wk) + '" y="' + r1(fy0 - 9) + '" text-anchor="end">LISIÈRES</text>' : '') + '</g>';
      } else {
        tis += '<rect class="at-tissu" fill="url(#at-armure)" x="' + r1(fx0) + '" y="' + r1(fy0) + '" width="' + r1(Lk) + '" height="' + r1(Wk) + '"/>';
        tis += '<path class="at-lis" d="M' + r1(fx0 + 3) + ' ' + r1(fy0 + 4) + 'H' + r1(fx0 + Lk - 3) + '"/>';
        tis += '<path class="at-bord" d="M' + r1(fx0) + ' ' + r1(fy0 + Wk) + 'V' + r1(fy0) + 'H' + r1(fx0 + Lk) + 'V' + r1(fy0 + Wk) + '"/><path class="at-pli" d="M' + r1(fx0) + ' ' + r1(fy0 + Wk) + 'H' + r1(fx0 + Lk) + '"/></g>';
        tis += '<rect class="at-rouleau" x="-7" y="' + r1(fy0 - 6) + '" width="14" height="' + r1(Wk + 12) + '" rx="6"/>';
        tis += '<g class="at-lbls" opacity="0"><text class="at-lbl" x="' + r1(fx0) + '" y="' + r1(fy0 - 9) + '">LISIÈRES</text><text class="at-lbl" x="' + r1(fx0 + Lk) + '" y="' + r1(fy0 - 9) + '" text-anchor="end">DEMI-LAIZE ' + virgule(W) + '\u00a0CM</text>' +
          '<text class="at-lbl at-lbl--j" x="' + r1(fx0) + '" y="' + r1(fy0 + Wk + 16) + '">PLIURE</text></g>';
      }
      s += tis + '</g>';

      /* les pièces : une par pose sur le tissu (l'empiècement est posé deux fois) */
      var pieces = '', vus = {}, doubles = [], nbEp = 0;
      poses.forEach(function (q, n) {
        var f = formes[q.k], w = f.w, h = f.h, pc = c.pieces[q.k], z = '', a, ty;
        z += '<path class="at-om" opacity="0" d="' + f.d + '"/>';
        z += '<path class="at-pc" d="' + f.d + '"/>';
        z += '<g class="at-mg" opacity="0"><path class="at-mg1" clip-path="url(#at-cl-' + q.k + ')" stroke-width="' + r1(2 * k + 1.2) + '" d="' + f.d + '"/><path class="at-mg2" clip-path="url(#at-cl-' + q.k + ')" stroke-width="' + r1(2 * k - 1.2) + '" d="' + f.d + '"/></g>';
        a = '<g class="at-autres" opacity="0"><path class="at-autre" transform="translate(' + r1(-w * .045) + ' ' + r1(-h * .03) + ') scale(1.09 1.06)" d="' + f.d + '"/>';
        if (w > 30) a += '<path class="at-autre at-autre--b" transform="translate(' + r1(w * .04) + ' ' + r1(h * .03) + ') scale(.92 .94)" d="' + f.d + '"/>';
        if (pc.pli) a += '<path class="at-plim" d="M0 ' + r1(h * .14) + 'H-7V' + r1(h * .9) + 'H0"/>';
        z += a + '</g>';
        if (h > 54) z += '<path class="at-df" d="M' + r1(w / 2) + ' ' + r1(h * .2) + 'V' + r1(h * .84) + 'm-3.5 -6l3.5 6l3.5 -6M' + r1(w / 2 - 3.5) + ' ' + r1(h * .2 + 6) + 'l3.5 -6l3.5 6"/>';
        z += '<g class="at-crans"></g>';
        /* épingles : tête rouge, tige en biais */
        var ep = h > 110 && w > 60 ? [[.27, .3], [.73, .7]] : h > 36 ? [[.5, .26]] : [];
        ep.forEach(function (e) {
          z += '<g class="at-ep" data-n="' + (nbEp++) + '" transform="translate(' + r1(e[0] * w) + ' ' + r1(e[1] * h) + ') scale(0)"><path class="at-ep-t" d="M0 0l15 10"/><circle class="at-ep-h" r="3.2"/></g>';
        });
        z += '<g class="at-nb"><circle r="8.5"/><text y="3.2">' + (q.k + 1) + '</text></g>';
        ty = h / 2 + 22;
        var nom = pc.nom.toUpperCase(), cons = pc.q.toUpperCase(), lmax = Math.max(nom.length, cons.length) * 4.7;
        if (!vus[q.k] && lmax < w - 10 && ty + 12 < h - 6) z += '<g class="at-nomg" opacity="0"><text class="at-nom" x="' + r1(w / 2) + '" y="' + r1(ty) + '">' + nom + '</text><text class="at-nom" x="' + r1(w / 2) + '" y="' + r1(ty + 11) + '">' + cons + '</text></g>';
        pieces += '<g class="at-p" opacity="0">' + z + '</g>';
        doubles[n] = !!vus[q.k]; vus[q.k] = true;
      });
      s += '<g class="at-pieces">' + pieces + '</g>';

      /* les ciseaux, qui suivent le trait du devant */
      s += '<g class="at-cis" opacity="0"><g class="at-cis-a"><path class="at-lame" d="M-2-1.6Q13-5.5 31 0Q13-.8-2 1.6Z"/><path d="M-2 0L-9-5"/><circle cx="-14" cy="-8.5" r="6"/></g>' +
        '<g class="at-cis-b"><path class="at-lame" d="M-2 1.6Q13 5.5 31 0Q13 .8-2-1.6Z"/><path d="M-2 0L-9 5"/><circle cx="-14" cy="8.5" r="6"/></g><circle class="at-cis-v" r="1.7"/></g>';

      /* le mètre ruban et le métrage */
      var me = '<g class="at-mesure" opacity="0">', tk = '', nums = '', pasN = k * 10 >= 34 ? 10 : 20;
      for (i = 0; i <= L; i += 5) {
        var lg = portrait ? (i % 10 ? 3 : 5) : (i % 10 ? 4 : 7), pos = (portrait ? ruY : ruX) + i * k;
        tk += portrait ? 'M' + r1(ruX) + ' ' + r1(pos) + 'h' + lg : 'M' + r1(pos) + ' ' + r1(ruY) + 'v' + (lg + 2);
        if (i && i % pasN === 0 && i < L - 4) nums += portrait ? '<text class="at-ru-n at-ru-n--v" x="' + r1(ruX + RT - 1.5) + '" y="' + r1(pos + 2.6) + '">' + i + '</text>' : '<text class="at-ru-n" x="' + r1(pos) + '" y="' + r1(ruY + 15) + '">' + i + '</text>';
      }
      me += '<g clip-path="url(#at-cl-ruban)"><rect class="at-ru" x="' + r1(ruX) + '" y="' + r1(ruY) + '" width="' + r1(portrait ? RT : Lk) + '" height="' + r1(portrait ? Lk : RT) + '"/><path class="at-ru-t" d="' + tk + '"/>' + nums + '</g>';
      if (portrait) me += '<rect class="at-boitier" x="' + r1(ruX - 4) + '" y="' + r1(ruY - 32) + '" width="30" height="28" rx="7"/><circle class="at-boitier-c" cx="' + r1(ruX + 11) + '" cy="' + r1(ruY - 18) + '" r="6"/>';
      else me += '<rect class="at-boitier" x="' + r1(ruX - 32) + '" y="' + r1(ruY - 6) + '" width="28" height="30" rx="7"/><circle class="at-boitier-c" cx="' + r1(ruX - 18) + '" cy="' + r1(ruY + 9) + '" r="6"/>';
      me += portrait ? '<rect class="at-crochet" x="-2" y="-3" width="' + (RT + 4) + '" height="6" rx="1"/>' : '<rect class="at-crochet" x="-3" y="-2" width="6" height="' + (RT + 4) + '" rx="1"/>';
      var mx = portrait ? fx0 + Wk / 2 : fx0 + Lk / 2, my = portrait ? fy0 + Lk + 50 : ruY + 80;
      if (!portrait) me += '<path class="at-cote" d="M' + r1(fx0) + ' ' + r1(ruY + 28) + 'H' + r1(fx0 + Lk) + 'M' + r1(fx0) + ' ' + r1(ruY + 23) + 'v10M' + r1(fx0 + Lk) + ' ' + r1(ruY + 23) + 'v10"/>';
      me += '<text class="at-m-l" x="' + r1(mx) + '" y="' + r1(my - 34) + '">IL VOUS FAUT</text><g class="at-m-g" transform="translate(' + r1(mx) + ' ' + r1(my) + ')"><text class="at-m" x="0" y="0">' + metres + '</text></g></g>';
      s += me;

      /* la chemise, sur son cintre, avec son étiquette */
      var plat = FF.plat(P, c.o), vb = /viewBox="([\d.\s-]+)"/.exec(plat), dims = vb ? vb[1].trim().split(/\s+/).map(Number) : [14, 14, 372, 480];
      var gh = Math.min(ah * (portrait ? .74 : .88), (portrait ? aw * .92 : aw * .62) * dims[3] / dims[2]), gw = gh * dims[2] / dims[3];
      var gx = portrait ? x0 + (aw - gw) / 2 : x0 + aw * .42 - gw / 2, gy = y0 + (ah - gh) / 2 + (portrait ? -ah * .04 : ah * .03), sx = gw / dims[2];
      var hx = gx + (200 - dims[0]) * sx, hy = gy + (12 - dims[1]) * sx;
      var cintre = '<path class="at-cintre" d="M104 70L200 40L296 70"/><path class="at-crochet-c" d="M200 40V27C200 15 216 13 216 23"/>';
      plat = plat.replace(/<svg class="plat"/, '<svg class="at-vet" overflow="visible" x="' + r1(gx) + '" y="' + r1(gy) + '" width="' + r1(gw) + '" height="' + r1(gh) + '"').replace(/(<svg[^>]*>)/, '$1' + cintre);
      var tgw = 152, tgh = 70, tgx = portrait ? x1 - tgw - 4 : Math.min(x1 - tgw - 6, gx + gw + 26), tgy = portrait ? y1 - tgh - 8 : gy + gh * .42;
      var ax = portrait ? gx + gw * .78 : gx + gw * .8, ay = portrait ? gy + gh * .8 : gy + gh * .4;
      s += '<g class="at-vet-g" opacity="0"><g class="at-vet-in">' + plat + '</g>' +
        '<g class="at-tag-g"><path class="at-fil-t" d="M' + r1(ax) + ' ' + r1(ay) + 'Q' + r1((ax + tgx + 14) / 2) + ' ' + r1(Math.max(ay, tgy) + 18) + ' ' + r1(tgx + 14) + ' ' + r1(tgy + tgh / 2) + '"/>' +
        '<path class="at-tag" d="M' + r1(tgx) + ' ' + r1(tgy + 14) + 'L' + r1(tgx + 14) + ' ' + r1(tgy) + 'H' + r1(tgx + tgw) + 'V' + r1(tgy + tgh) + 'H' + r1(tgx + 14) + 'L' + r1(tgx) + ' ' + r1(tgy + tgh - 14) + 'Z"/>' +
        '<circle class="at-tag-o" cx="' + r1(tgx + 14) + '" cy="' + r1(tgy + tgh / 2) + '" r="3.4"/>' +
        '<text class="at-tag-t" x="' + r1(tgx + 28) + '" y="' + r1(tgy + 27) + '">' + P.nom + '</text>' +
        '<text class="at-tag-l" x="' + r1(tgx + 28) + '" y="' + r1(tgy + 44) + '">Taille ' + c.taille.t + ' · ' + metres + '</text>' +
        '<text class="at-tag-p" x="' + r1(tgx + 28) + '" y="' + r1(tgy + 59) + '">Patron PDF · ' + ins(FF.euros(P.prix)) + '</text></g></g>';

      var ancien = $('.at-svg', stage);
      if (ancien) ancien.parentNode.removeChild(ancien);
      stage.insertAdjacentHTML('afterbegin', '<svg class="at-svg" viewBox="0 0 ' + vw + ' ' + vh + '" aria-hidden="true" focusable="false">' + s + '</svg>');
      var svg = $('.at-svg', stage);

      /* chaque pièce : sa place sur le papier (a), sa place sur le tissu (b) */
      var gP = $$('.at-p', svg), items = poses.map(function (q, n) {
        var f = formes[q.k], el = gP[n], p0 = pa.pos[q.k];
        var a = { x: px0 + p0[0] * k + f.w / 2, y: py0 + p0[1] * k + f.h / 2 };
        var b = portrait ? { x: fx0 + (q.y + q.w / 2) * k, y: fy0 + (q.x + q.h / 2) * k, t: 0 }
          : { x: fx0 + (q.x + q.h / 2) * k, y: fy0 + Wk - (q.y + q.w / 2) * k, t: -90 };
        return { q: q, f: f, el: el, a: a, b: b, double: doubles[n], om: $('.at-om', el), mg: $('.at-mg', el), autres: $('.at-autres', el), nomg: $('.at-nomg', el), nb: $('.at-nb', el), crans: [], eps: $$('.at-ep', el), corps: $('.at-pc', el) };
      });
      /* crans : posés sur le contour, à des repères de la pièce, pointe vers l'intérieur */
      var REP = { manche: [[.5, 0], [.28, .1], [.72, .1]], col: [[1, .5]], rect: [[1, .5]], poche: [], defaut: [[1, .62], [.5, 1]] };
      var echant = {};
      items.forEach(function (it) {
        var kk = it.q.k, f = it.f, pts = echant[kk];
        if (!pts) {
          pts = []; var lg = it.corps.getTotalLength(), N = 160, m2, pt;
          for (m2 = 0; m2 <= N; m2++) { pt = it.corps.getPointAtLength(lg * m2 / N); pts.push([pt.x, pt.y]); }
          echant[kk] = pts;
        }
        it.eps.forEach(function (ep) { ep._base = ep.getAttribute('transform').replace(/ scale\(0\)$/, ''); ep._n = +ep.getAttribute('data-n'); });
        if (f.h < 30) return;
        var rep = REP[it.q.p.f] || REP.defaut, gc = $('.at-crans', it.el), z = '';
        rep.forEach(function (rp) {
          var tx = rp[0] * f.w, tyy = rp[1] * f.h, bi = 0, bd = 1e9;
          pts.forEach(function (pt, m3) { var d = (pt[0] - tx) * (pt[0] - tx) + (pt[1] - tyy) * (pt[1] - tyy); if (d < bd) { bd = d; bi = m3; } });
          var a0 = pts[Math.max(0, bi - 2)], a1 = pts[Math.min(pts.length - 1, bi + 2)], dx = a1[0] - a0[0], dy = a1[1] - a0[1], ll = Math.sqrt(dx * dx + dy * dy) || 1;
          dx /= ll; dy /= ll;
          var nx = -dy, ny = dx, P0 = pts[bi];
          if (nx * (f.w / 2 - P0[0]) + ny * (f.h / 2 - P0[1]) < 0) { nx = -nx; ny = -ny; }
          z += '<path class="at-cran" transform="translate(' + r1(P0[0]) + ' ' + r1(P0[1]) + ') rotate(' + r1(Math.atan2(ny, nx) * 180 / Math.PI) + ') scale(0)" d="M-1 -4L7 0L-1 4Z"/>';
        });
        gc.innerHTML = z;
        it.crans = $$('.at-cran', gc).map(function (el) { return { el: el, base: el.getAttribute('transform').replace(/ scale\(0\)$/, '') }; });
      });
      /* le trajet des ciseaux : le contour du devant, en coordonnées de la scène */
      var dev = items[0];
      items.forEach(function (it) { if (it.f.w * it.f.h > dev.f.w * dev.f.h) dev = it; });
      var chemin = echant[dev.q.k].map(function (pt) { return [dev.a.x - dev.f.w / 2 + pt[0], dev.a.y - dev.f.h / 2 + pt[1]]; });

      V = {
        portrait: portrait, mob: mob, items: items, dev: dev, chemin: chemin,
        tuiles: $$('.at-tuile', svg), los: $('.at-los', svg), cols: pa.cols,
        tissu: $('.at-tissu-g', svg), clT: $('.at-cl-tissu', svg), rouleau: $('.at-rouleau', svg), lbls: $('.at-lbls', svg),
        mesure: $('.at-mesure', svg), clR: $('.at-cl-ruban', svg), crochet: $('.at-crochet', svg), mval: $('.at-m', svg), mg: $('.at-m-g', svg), mx: mx, my: my,
        cis: $('.at-cis', svg), cisA: $('.at-cis-a', svg), cisB: $('.at-cis-b', svg),
        vet: $('.at-vet-g', svg), vetIn: $('.at-vet-in', svg), tag: $('.at-tag-g', svg), hx: hx, hy: hy, tgx: tgx + 14, tgy: tgy + tgh / 2,
        gcx: gx + gw / 2, gcy: gy + gh * .45, Lk: Lk, fx0: fx0, fy0: fy0, ruX: ruX, ruY: ruY, valeur: metres
      };
      return true;
    }

    function rendre(p) {
      if (!V) return;
      var n = V.tuiles.length;
      /* 1. les pages tombent bord à bord, puis le patron se trace */
      V.tuiles.forEach(function (tu, i) {
        var a = doux(seg(p, -.2 + i * .14 / n, -.12 + i * .14 / n)), z = 1 - seg(p, .27 + (i % V.cols) * .006, .31 + (i % V.cols) * .006);
        voir(tu, a * z);
        mettre(tu, 'transform', a < 1 ? 'translate(0 ' + r1(-18 * (1 - a)) + ')' : 'translate(0 0)');
      });
      voir(V.los, seg(p, -.02, .02) * (1 - seg(p, .27, .31)));
      V.items.forEach(function (it, i) {
        var app = doux(seg(p, i * .009, .06 + i * .009));
        /* 2. découpe : le devant après le passage des ciseaux, les autres pièces une à une */
        var coupe = it === V.dev ? doux(seg(p, .29, .315)) : doux(seg(p, .2 + i * .01, .235 + i * .01));
        /* 3. le vol vers le tissu, en arc ; 6. le rassemblement vers la chemise */
        var vol = doux(seg(p, .385 + i * .009, .435 + i * .009));
        var rass = doux(seg(p, .845 + i * .005, .9 + i * .005));
        var arc = Math.sin(Math.PI * vol);
        var x = it.a.x + (it.b.x - it.a.x) * vol, y = it.a.y + (it.b.y - it.a.y) * vol - (V.portrait ? 20 : 46) * arc;
        var t = it.b.t * vol + (V.portrait ? (i % 2 ? 7 : -7) * arc : 0), sc = 1 + .07 * arc;
        if (rass > 0) { x += (V.gcx - x) * rass; y += (V.gcy - y) * rass; sc *= 1 - .65 * rass; t += (i % 2 ? 24 : -24) * rass; }
        var leve = coupe * (1 - vol) + vol, op = it.double ? (vol > 0 ? 1 : 0) : app;
        voir(it.el, op * (1 - rass));
        mettre(it.el, 'transform', 'translate(' + r1(x - 2 * leve) + ' ' + r1(y - 3 * leve) + ') rotate(' + r1(t) + ') scale(' + r3(sc) + ') translate(' + r1(-it.f.w / 2) + ' ' + r1(-it.f.h / 2) + ')');
        var omb = 2 + 3 * leve + 12 * arc;
        voir(it.om, Math.max(coupe, vol) * (1 - .4 * arc));
        mettre(it.om, 'transform', 'translate(' + r1(omb) + ' ' + r1(omb * 1.2) + ')');
        voir(it.autres, app * (1 - seg(p, .17, .21)));
        if (it.nomg) voir(it.nomg, app * (1 - seg(p, .335, .37)));
        mettre(it.nb, 'transform', 'translate(' + r1(it.f.w / 2) + ' ' + r1(it.f.h / 2) + ') rotate(' + r1(-t) + ')');
        /* 4. marges, crans, épingles */
        voir(it.mg, seg(p, .51 + i * .007, .55 + i * .007));
        it.crans.forEach(function (cr, m) {
          var s2 = rebond(seg(p, .55 + i * .006 + m * .004, .575 + i * .006 + m * .004));
          mettre(cr.el, 'transform', cr.base + ' scale(' + r3(Math.max(0, s2)) + ')');
        });
        it.eps.forEach(function (ep) {
          var s3 = rebond(seg(p, .59 + ep._n * .004, .615 + ep._n * .004));
          mettre(ep, 'transform', ep._base + ' scale(' + r3(Math.max(0, s3)) + ')');
        });
      });
      /* 2. les ciseaux font le tour du devant */
      var ct = seg(p, .19, .29), ch = V.chemin, cv = ct > 0 && ct < 1;
      voir(V.cis, cv ? 1 : 0);
      if (cv) {
        var f = ct * (ch.length - 1), ia = Math.floor(f), ib = Math.min(ch.length - 1, ia + 1), fr = f - ia;
        var cx = ch[ia][0] + (ch[ib][0] - ch[ia][0]) * fr, cy = ch[ia][1] + (ch[ib][1] - ch[ia][1]) * fr;
        var av = ch[Math.min(ch.length - 1, ia + 3)], ar = ch[Math.max(0, ia - 3)], ang = Math.atan2(av[1] - ar[1], av[0] - ar[0]) * 180 / Math.PI;
        mettre(V.cis, 'transform', 'translate(' + r1(cx) + ' ' + r1(cy) + ') rotate(' + r1(ang) + ') scale(' + (V.mob ? '.95' : '1.2') + ')');
        var ouv = 4 + 13 * Math.abs(Math.sin(ct * Math.PI * 14));
        mettre(V.cisA, 'transform', 'rotate(' + r1(-ouv) + ')');
        mettre(V.cisB, 'transform', 'rotate(' + r1(ouv) + ')');
      }
      /* 3. le tissu se déroule */
      var u = doux(seg(p, .335, .39)), fade6 = 1 - seg(p, .86, .91);
      voir(V.tissu, (u > 0 ? 1 : 0) * fade6);
      mettre(V.clT, 'transform', V.portrait ? 'translate(0 ' + r1(-(1 - u) * V.Lk) + ')' : 'translate(' + r1(-(1 - u) * V.Lk) + ' 0)');
      voir(V.rouleau, seg(p, .335, .34) * (1 - seg(p, .39, .41)));
      mettre(V.rouleau, 'transform', V.portrait ? 'translate(0 ' + r1(V.fy0 + u * V.Lk) + ')' : 'translate(' + r1(V.fx0 + u * V.Lk) + ' 0)');
      voir(V.lbls, seg(p, .38, .42) * fade6);
      /* 5. le mètre ruban mesure, le métrage compte */
      var m = doux(seg(p, .675, .78));
      voir(V.mesure, seg(p, .665, .68) * (1 - seg(p, .845, .88)));
      mettre(V.clR, 'transform', V.portrait ? 'translate(0 ' + r1(-(1 - m) * V.Lk) + ')' : 'translate(' + r1(-(1 - m) * V.Lk) + ' 0)');
      mettre(V.crochet, 'transform', V.portrait ? 'translate(' + r1(V.ruX) + ' ' + r1(V.ruY + m * V.Lk) + ')' : 'translate(' + r1(V.ruX + m * V.Lk) + ' ' + r1(V.ruY) + ')');
      var val = m >= 1 ? metres : enM(m * L / 100);
      if (val !== V.valeur) { V.valeur = val; V.mval.textContent = val; }
      mettre(V.mg, 'transform', 'translate(' + r1(V.mx) + ' ' + r1(V.my) + ') scale(' + r3(.9 + .1 * rebond(seg(p, .78, .805))) + ')');
      /* 6. la chemise arrive sur son cintre, l'étiquette se balance */
      var vt = seg(p, .875, .95), sw = 8 * Math.pow(1 - vt, 1.5) * Math.cos(vt * Math.PI * 3);
      voir(V.vet, doux(seg(p, .875, .91)));
      mettre(V.vetIn, 'transform', 'translate(0 ' + r1(-26 * (1 - doux(vt))) + ') rotate(' + r1(sw) + ' ' + r1(V.hx) + ' ' + r1(V.hy) + ')');
      var tt = seg(p, .925, .985), tsw = -16 * (1 - tt) * Math.cos(tt * Math.PI * 2.5);
      voir(V.tag, doux(seg(p, .925, .95)));
      mettre(V.tag, 'transform', 'rotate(' + r1(tsw) + ' ' + r1(V.tgx) + ' ' + r1(V.tgy) + ')');
      marquer(Math.max(0, Math.min(5, Math.floor(p * 6 + 1e-4))));
      sec.classList.toggle('est-pret', p >= .95);
    }

    function marquer(i) {
      if (i === actif) return;
      actif = i;
      etapes.forEach(function (li, k) { li.classList.toggle('est-actif', k === i); });
      boutons.forEach(function (b, k) { b.classList.toggle('est-actif', k === i); b.classList.toggle('est-fait', k < i); });
      points.forEach(function (pt, k) { pt.classList.toggle('est-actif', k <= i); });
      if (num) num.textContent = '0' + (i + 1);
      if (rail) rail.style.setProperty('--i', String(i));
      if (lecture) {
        lecture.textContent = LECT[i];
        if (!calme) { lecture.classList.remove('a-change'); void lecture.offsetWidth; lecture.classList.add('a-change'); }
      }
    }

    /* mouvement réduit : le plan de coupe mesuré, immobile */
    var FIXE = .82;
    if (calme) sec.classList.add('at-fixe');
    if (!construire()) { sec.classList.remove('at-pret', 'at-fixe'); som.parentNode.removeChild(som); return; }
    if (calme) {
      rendre(FIXE);
      window.addEventListener('resize', function () { var R = stage.getBoundingClientRect(); if (Math.abs(R.width - vw) > 2 || Math.abs(R.height - vh) > 2) { construire(); rendre(FIXE); } });
      return;
    }
    var att = false, minuterie = null;
    function lire() {
      att = false;
      var r = piste.getBoundingClientRect(), course = piste.offsetHeight - window.innerHeight;
      rendre(course > 0 ? Math.max(-.3, Math.min(1, -r.top / course)) : 1);
    }
    window.addEventListener('scroll', function () { if (!att) { att = true; requestAnimationFrame(lire); } }, { passive: true });
    window.addEventListener('resize', function () {
      clearTimeout(minuterie);
      minuterie = setTimeout(function () {
        var R = stage.getBoundingClientRect();
        if (Math.abs(R.width - vw) > 2 || Math.abs(R.height - vh) > 60) construire();
        lire();
      }, 120);
    });
    lire();
  }

  function init() {
    fil(); metrage(); relief();
    var sa = $('[data-atelier]');
    if (sa) {
      try { atelier(sa); }
      catch (e) {
        /* en cas d'échec, la section retombe sur ses six étapes lisibles */
        sa.classList.remove('at-pret', 'at-fixe');
        $$('.at-sommaire, .at-svg', sa).forEach(function (n) { n.parentNode.removeChild(n); });
      }
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
