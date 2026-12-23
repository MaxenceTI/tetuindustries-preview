/* YSAURE · accueil */
(function () {
  'use strict';
  var Y = window.YS, $ = Y.$, $$ = Y.$$, D = Y.D;

  /* Produits phares */
  var feat = $('#featured-grid');
  if (feat) {
    feat.innerHTML = ['jonc-sillon', 'bague-ecume', 'creoles-lune'].map(function (h, i) {
      return Y.cardHTML(D.get(h), { num: '(0' + (i + 1) + ')', uid: 'f', sizes: '(max-width: 640px) 50vw, (max-width: 960px) 50vw, 30vw' });
    }).join('');
    Y.initQuick(feat); Y.observeReveals(feat);
  }

  /* Gravure : l'exemple s'écrit lettre à lettre à l'arrivée, puis l'anneau suit la saisie */
  var bIn = $('#burin-in'), bT = $('#burin-t');
  if (bIn && bT) {
    var EX = bT.textContent, ecrit = null;
    bIn.addEventListener('input', function () { clearInterval(ecrit); bT.textContent = bIn.value || EX; });
    if (!Y.reduce.matches && 'IntersectionObserver' in window) {
      var ioB = new IntersectionObserver(function (es) {
        if (!es[0].isIntersecting) return;
        ioB.disconnect();
        if (bIn.value) return;
        var n = 0; bT.textContent = '';
        ecrit = setInterval(function () { n++; bT.textContent = EX.slice(0, n); if (n >= EX.length) clearInterval(ecrit); }, 80);
      }, { threshold: .6 });
      ioB.observe(bT.closest('svg'));
    }
  }

  /* Shop the look : hotspots */
  var look = $('.look');
  if (look) {
    var media = $('.look__media', look), pop = $('#look-pop'), current = null;
    var spots = $$('.hotspot', look);
    var close = function (focusBack) {
      if (!current) return;
      pop.classList.remove('is-open'); current.setAttribute('aria-expanded', 'false');
      $$('.look__list button').forEach(function (b) { b.classList.remove('is-active'); });
      if (focusBack) current.focus();
      current = null;
    };
    window.YS_closePop = function () { close(false); };
    var open = function (spot) {
      if (current === spot) { close(true); return; }
      close(false);
      var p = D.get(spot.dataset.p), po = Y.primaryOpt(p);
      var vign = p.css ? Y.productImg(p, { alt: '', sizes: '64px' })
        : Y.imgTag({ base: p.img.base, widths: [p.img.w[0]], ratio: p.img.ratio, alt: '', sizes: '64px', cls: 'pop__img' });
      pop.innerHTML = vign +
        '<div><p class="pop__name">' + p.name + '</p><p class="pop__price price">' + (Y.hasVarPrice(p) ? 'Dès ' : '') + Y.money(Y.minPrice(p)) + '</p>' +
        '<div class="pop__actions"><a href="produit.html?p=' + p.handle + '">Voir la pièce</a></div></div>' +
        '<div style="grid-column:1/-1"><span class="label quick__label">Ajouter · ' + po.name.toLowerCase() + '</span><div class="quick__opts">' +
        po.values.map(function (v) {
          var so = po.soldout && po.soldout.indexOf(v) > -1;
          return '<button type="button" data-quick="' + p.handle + '" data-k="' + po.key + '" data-v="' + v + '"' + (so ? ' aria-disabled="true" aria-label="' + Y.optLabel(po.key, v) + ', indisponible"' : ' aria-label="Ajouter ' + p.name + ', ' + Y.optLabel(po.key, v) + '"') + '>' + v + '</button>';
        }).join('') + '</div></div>';
      pop.setAttribute('aria-label', p.name);
      // position
      var x = parseFloat(spot.style.left), y = parseFloat(spot.style.top);
      var mw = media.offsetWidth, mh = media.offsetHeight, pw = pop.offsetWidth || 250;
      var left = x / 100 * mw + 28, top = y / 100 * mh - 40;
      if (left + pw > mw - 8) left = x / 100 * mw - pw - 28;
      if (left < 8) left = Math.max(8, Math.min(mw - pw - 8, x / 100 * mw - pw / 2));
      pop.style.left = left + 'px'; pop.style.top = '0px';
      pop.classList.add('is-open');
      var ph = pop.offsetHeight;
      if (top + ph > mh - 8) top = mh - ph - 8; if (top < 8) top = 8;
      if (left === Math.max(8, Math.min(mw - pw - 8, x / 100 * mw - pw / 2))) top = y / 100 * mh + 30 + ph > mh ? y / 100 * mh - ph - 30 : y / 100 * mh + 30;
      pop.style.top = top + 'px';
      spot.setAttribute('aria-expanded', 'true'); current = spot;
      $$('.look__list button').forEach(function (b) { b.classList.toggle('is-active', b.dataset.p === spot.dataset.p); });
      if (Y.isKeyboard()) { var f = $('a', pop); if (f) f.focus(); }
    };
    spots.forEach(function (s) { s.addEventListener('click', function (e) { e.stopPropagation(); open(s); }); });
    $$('.look__list button').forEach(function (b) {
      var s = spots.filter(function (x) { return x.dataset.p === b.dataset.p; })[0];
      b.addEventListener('click', function (e) { e.stopPropagation(); open(s); });
      b.addEventListener('mouseenter', function () { s.classList.add('is-hl'); });
      b.addEventListener('mouseleave', function () { s.classList.remove('is-hl'); });
    });
    pop.addEventListener('click', function (e) { e.stopPropagation(); });
    document.addEventListener('click', function () { close(false); });
    look.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(true); });
    window.addEventListener('resize', function () { close(false); });
    if (media) media.addEventListener('inview', function () { look.classList.add('is-in'); });
  }

  /* Index par geste : image flottante */
  var idx = $('.index__list');
  if (idx && Y.finePointer.matches) {
    var fl = $('.index__float'), fx = 0, fy = 0, tx = 0, ty = 0, run = false;
    var loop = function () { fx += (tx - fx) * (Y.reduce.matches ? 1 : 0.14); fy += (ty - fy) * (Y.reduce.matches ? 1 : 0.14); fl.style.transform = 'translate3d(' + (fx + 28) + 'px,' + (fy - 140) + 'px,0)'; if (run) requestAnimationFrame(loop); };
    $$('.index__row', idx).forEach(function (row) {
      row.addEventListener('mouseenter', function (e) {
        $$('img', fl).forEach(function (im) { im.hidden = im.dataset.k !== row.dataset.k; });
        tx = fx = e.clientX; ty = fy = e.clientY; fl.classList.add('is-on'); if (!run) { run = true; loop(); }
      });
      row.addEventListener('mousemove', function (e) { tx = e.clientX; ty = e.clientY; });
      row.addEventListener('mouseleave', function () { fl.classList.remove('is-on'); run = false; });
    });
  }
  // compteurs de l'index
  $$('.index__row').forEach(function (row) {
    var n = D.products.filter(function (p) { return p.type === row.dataset.k; }).length;
    var c = $('.c', row); if (c) c.textContent = n + (n > 1 ? ' pièces' : ' pièce');
  });

  /* Atelier : chiffres qui défilent une seule fois */
  $$('[data-count]').forEach(function (el) {
    var target = +el.dataset.count;
    if (Y.reduce.matches || !('IntersectionObserver' in window)) return;
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; io.disconnect();
      var t0 = performance.now(), dur = 1000;
      var step = function (t) { var k = Math.min(1, (t - t0) / dur), e = k === 1 ? 1 : 1 - Math.pow(2, -10 * k); el.textContent = Math.round(target * e); if (k < 1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }, { threshold: 0, rootMargin: "0px 0px -10% 0px" });
    io.observe(el);
  });
})();

/* ====== Nuit du 22/12 : ouverture orchestrée, vingt-et-un jours au défilement ======
   transform et opacity seulement ; l'état final de chaque animation est l'état de base. */
(function () {
  'use strict';
  var Y = window.YS;
  if (!Y) return;
  var $ = Y.$, $$ = Y.$$, D = Y.D, calme = Y.reduce;
  var NB = ' ', NN = ' ';
  var souris = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- Ouverture ---------- */
  var hero = $('.hero2');
  if (hero && !calme.matches) {
    hero.classList.add('hero2--ouvre');
    /* un éclat d'or se pose sur « main » une fois le titre monté */
    var main = $('.hero2__title em', hero);
    if (main) {
      var eclat = document.createElement('span');
      eclat.className = 'eclat'; eclat.setAttribute('aria-hidden', 'true');
      eclat.innerHTML = '<svg viewBox="0 0 24 24"><path d="M12 0c.6 6.2 5.8 11.4 12 12-6.2.6-11.4 5.8-12 12-.6-6.2-5.8-11.4-12-12C6.2 11.4 11.4 6.2 12 0z"/></svg>';
      main.appendChild(eclat);
    }
    /* le 18 k se compte */
    var dixHuit = $('.hero2__badges li:first-child strong', hero), lu = dixHuit && /^(\d+)(.*)$/.exec(dixHuit.textContent);
    if (lu) {
      var cible = +lu[1], reste = lu[2], t0 = null;
      dixHuit.textContent = '0' + reste;
      var compter = function (t) {
        if (t0 === null) t0 = t;
        var k = Math.min(1, Math.max(0, (t - t0 - 900) / 1000)), e = 1 - Math.pow(1 - k, 3);
        dixHuit.textContent = Math.round(cible * e) + reste;
        if (k < 1) requestAnimationFrame(compter);
      };
      requestAnimationFrame(compter);
    }
    /* sur souris, la photo et la carte suivent un peu le pointeur, en sens contraires */
    var media = $('.hero2__media', hero), photo = media && $('img', media), carte = $('.hero2__card', hero);
    if (souris.matches && media && photo) {
      var vx = 0, vy = 0, cx = 0, cy = 0, raf = 0;
      var suivre = function () {
        cx += (vx - cx) * 0.1; cy += (vy - cy) * 0.1;
        photo.style.translate = (cx * -10).toFixed(2) + 'px ' + (cy * -7).toFixed(2) + 'px';
        if (carte) carte.style.translate = (cx * 8).toFixed(2) + 'px ' + (cy * 6).toFixed(2) + 'px';
        raf = (Math.abs(vx - cx) > 0.002 || Math.abs(vy - cy) > 0.002) ? requestAnimationFrame(suivre) : 0;
      };
      media.addEventListener('pointermove', function (e) {
        var r = media.getBoundingClientRect();
        vx = Math.max(-1, Math.min(1, (e.clientX - r.left) / r.width * 2 - 1));
        vy = Math.max(-1, Math.min(1, (e.clientY - r.top) / r.height * 2 - 1));
        if (!raf) raf = requestAnimationFrame(suivre);
      });
      media.addEventListener('pointerleave', function () { vx = 0; vy = 0; if (!raf) raf = requestAnimationFrame(suivre); });
    }
  }

  /* ---------- Vingt-et-un jours : du lingot à l'écrin ----------
     Les trois temps et leurs jours viennent du catalogue (D.fabrication), la pièce aussi.
     Grand écran : la section se fixe et le défilement fait avancer les jours.
     Ailleurs : les vingt et un jours passent seuls quand la scène arrive à l'écran. */
  var forge = $('[data-forge]'), svg = forge && $('[data-forge-svg]', forge);
  var etapes = D && D.fabrication, piece = D && D.get('jonc-sillon');
  if (forge && svg && etapes && etapes.length === 3 && piece) {
    var FIN = etapes[2].a, DEBUT = etapes[0].de;
    var NS = 9; /* nombre de sillons frappés */
    var f = function (n) { return (Math.round(n * 100) / 100).toString(); };
    var sillons = '';
    for (var i = 0; i < NS; i++) {
      var th = (25 + i * 130 / (NS - 1)) * Math.PI / 180, x = 92 * Math.cos(th), y = 30 * Math.sin(th);
      sillons += '<path class="fg-sillon" d="M' + f(x) + ' ' + f(y - 6.5) + 'L' + f(x * 1.02) + ' ' + f(y + 6.5) + '"/>';
    }
    svg.innerHTML =
      '<defs><radialGradient id="fg-lueur-g"><stop offset="0" stop-color="#FFB15A" stop-opacity=".9"/><stop offset=".45" stop-color="#E9692E" stop-opacity=".35"/><stop offset="1" stop-color="#E9692E" stop-opacity="0"/></radialGradient>' +
      '<linearGradient id="fg-or-g" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#F1D58E"/><stop offset=".55" stop-color="#C9A24A"/><stop offset="1" stop-color="#8C6A22"/></linearGradient></defs>' +
      '<ellipse class="fg-peau" cx="300" cy="302" rx="236" ry="36"/>' +
      '<circle class="fg-lueur" cx="300" cy="262" r="180" fill="url(#fg-lueur-g)"/>' +
      '<g class="fg-ecrin-fond"><path d="M-118 -8L-104 -96H104L118 -8z"/><path class="fg-ecrin-filet" d="M-96 -20L-86 -84H86L96 -20z"/></g>' +
      '<g class="fg-lingot"><path d="M-96 0H96L80 -40H-80z" fill="url(#fg-or-g)"/><path d="M-80 -40H80L66 -58H-66z" fill="#E9CF86"/>' +
        '<g class="fg-chaud"><path d="M-96 0H96L80 -40H-80z"/><path d="M-80 -40H80L66 -58H-66z"/></g>' +
        '<text class="fg-titre" x="0" y="-44">750</text></g>' +
      '<g class="fg-anneau"><ellipse class="fg-dos" rx="92" ry="30"/><path class="fg-face" d="M-92 0A92 30 0 0 0 92 0"/>' +
        '<path class="fg-brille" d="M-72 15A92 30 0 0 0 34 28"/>' + sillons +
        '<g class="fg-marque"><path d="M0 -36L7 -30L0 -24L-7 -30z"/><circle cx="0" cy="-30" r="1.4"/></g></g>' +
      '<g class="fg-ecrin-avant"><path d="M-120 -8H120V34Q120 42 112 42H-112Q-120 42 -120 34z"/><path class="fg-ecrin-filet" d="M-104 6H104"/></g>' +
      '<g class="fg-marteau"><g class="fg-marteau-bras"><rect x="-170" y="-5" width="172" height="10" rx="4" class="fg-manche"/><rect x="-192" y="-26" width="34" height="50" rx="3" class="fg-tete"/><rect x="-192" y="-26" width="34" height="9" rx="2" class="fg-tete-haut"/></g></g>' +
      '<g class="fg-poincon"><path d="M-7 -112H7V-30L0 -16L-7 -30z"/><rect x="-11" y="-126" width="22" height="16" rx="2"/></g>' +
      '<circle class="fg-eclair" cx="0" cy="0" r="22"/>';
    var q = function (s) { return $(s, svg); };
    var lueur = q('.fg-lueur'), lingot = q('.fg-lingot'), chaud = q('.fg-chaud'), anneau = q('.fg-anneau');
    var marque = q('.fg-marque'), marteau = q('.fg-marteau'), bras = q('.fg-marteau-bras'), poincon = q('.fg-poincon'), eclair = q('.fg-eclair');
    var fond = q('.fg-ecrin-fond'), avant = q('.fg-ecrin-avant'), lignes = $$('.fg-sillon', svg);
    var tr = function (el, t) { el.setAttribute('transform', t); };
    var op = function (el, o) { el.style.opacity = o <= 0.001 ? 0 : o >= 0.999 ? 1 : o.toFixed(3); };
    var lisse = function (x) { return x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x); };
    var entre = function (x, a, b) { return lisse((x - a) / (b - a)); };
    var vise = function (k) { var th = (25 + k * 130 / (NS - 1)) * Math.PI / 180; return [300 + 92 * Math.cos(th), 262 + 30 * Math.sin(th) - 8]; };

    /* texte : les étapes, la pièce */
    var liste = $('[data-forge-etapes]', forge);
    liste.innerHTML = etapes.map(function (e) {
      return '<li><span class="forge__n">Jours ' + e.de + ' à ' + e.a + '</span><strong>' + e.nom + '</strong><span class="forge__t">' + e.texte + '</span></li>';
    }).join('');
    var lis = $$('li', liste);
    var mm = (piece.gallery.filter(function (g) { return g.kind === 'scale'; })[0] || {}).mm;
    $('[data-forge-piece]', forge).innerHTML = '<a href="produit.html?p=' + piece.handle + '">' + piece.name + '</a>' +
      '<span>' + (mm ? 'largeur ' + mm + NB + 'mm, ' : '') + 'or 18' + NB + 'k recyclé · ' + Y.money(piece.price) + '</span>';
    var jours = $('[data-forge-jours]', forge);
    jours.innerHTML = '<span class="forge__jour">Jour <b>' + DEBUT + '</b> sur ' + FIN + '</span><span class="forge__regle"><i></i></span>';
    var chiffre = $('b', jours), regle = $('i', jours);
    forge.hidden = false;

    var dernierJour = -1, derniereEtape = -1;
    var poser = function (p) {
      p = Math.min(1, Math.max(0, p));
      var d = DEBUT + (FIN - DEBUT) * p;
      var e0 = etapes[0], e1 = etapes[1], e2 = etapes[2];
      /* 1. Fonte : le lingot se coule, brûlant, puis refroidit */
      var u0 = (d - e0.de) / (e1.de - e0.de);
      var chaleur = d < e1.de ? 1 - entre(u0, 0.45, 1) : 0;
      op(chaud, chaleur);
      op(lueur, d < e1.de ? 0.95 * chaleur + 0.05 : 0);
      /* 2. Façonnage : le lingot devient anneau, le marteau frappe les sillons */
      var u1 = Math.max(0, Math.min(1, (d - e1.de) / (e2.de - e1.de)));
      var morph = entre(u1, 0, 0.22);
      op(lingot, 1 - morph);
      tr(lingot, 'translate(300 ' + f(300 - morph * 18) + ') scale(' + f(1 - morph * 0.35) + ' ' + f(1 - morph * 0.5) + ')');
      /* 3. Poinçon et écrin */
      var u2 = Math.max(0, Math.min(1, (d - e2.de) / (FIN - e2.de)));
      var descend = entre(u2, 0.55, 0.95);
      op(anneau, morph);
      tr(anneau, 'translate(300 ' + f(262 + descend * 50) + ') scale(' + f((0.72 + morph * 0.28) * (1 - descend * 0.16)) + ')');
      var debut = 0.22, pas = (1 - debut - 0.06) / NS, s = (u1 - debut) / pas, k = Math.floor(s), fr = s - k;
      lignes.forEach(function (l, i) { op(l, d >= e2.de ? 1 : entre(s, i + 0.5, i + 0.62)); });
      var visible = d >= e1.de && d < e2.de && u1 > 0.14 && u1 < 0.97;
      op(marteau, visible ? Math.min(entre(u1, 0.14, 0.22), 1 - entre(u1, 0.92, 0.97)) : 0);
      if (visible) {
        var kk = Math.max(0, Math.min(NS - 1, k)), a = vise(Math.max(0, kk - 1)), b = vise(kk);
        var g = k < 0 ? 0 : lisse(fr / 0.45), cible = k < 0 ? vise(0) : [a[0] + (b[0] - a[0]) * g, a[1] + (b[1] - a[1]) * g];
        var angle = k < 0 ? 26 : 26 * Math.min(1, Math.abs(fr - 0.5) / 0.5);
        tr(marteau, 'translate(' + f(cible[0] + 175) + ' ' + f(cible[1] - 24) + ')');
        tr(bras, 'rotate(' + f(angle) + ')');
      }
      var presse = entre(u2, 0, 0.28) * (1 - entre(u2, 0.36, 0.5));
      op(poincon, d >= e2.de ? Math.min(entre(u2, 0, 0.08), 1 - entre(u2, 0.4, 0.5)) : 0);
      tr(poincon, 'translate(300 ' + f(244 - 70 * (1 - presse)) + ')');
      op(marque, entre(u2, 0.27, 0.3));
      var fl = d >= e2.de ? Math.max(0, 1 - Math.abs(u2 - 0.31) / 0.07) : 0;
      op(eclair, fl * 0.9);
      tr(eclair, 'translate(300 232) scale(' + f(0.4 + fl * 0.8) + ')');
      var ecrin = entre(u2, 0.4, 0.62);
      op(fond, ecrin); op(avant, ecrin);
      tr(fond, 'translate(300 ' + f(318 + (1 - ecrin) * 22) + ')');
      tr(avant, 'translate(300 ' + f(318 + (1 - ecrin) * 22) + ')');
      /* repères */
      var j = Math.max(DEBUT, Math.min(FIN, Math.floor(d + 0.0001)));
      if (j !== dernierJour) { dernierJour = j; chiffre.textContent = j; }
      regle.style.transform = 'scaleX(' + f((d - DEBUT) / (FIN - DEBUT)) + ')';
      var et = d >= e2.de ? 2 : d >= e1.de ? 1 : 0;
      if (et !== derniereEtape) { derniereEtape = et; lis.forEach(function (li, i) { li.classList.toggle('est-actif', i === et); li.classList.toggle('est-fait', i < et); }); }
    };

    if (calme.matches || !('IntersectionObserver' in window)) {
      forge.classList.add('forge--fixe');
      poser(1);
    } else {
      forge.classList.add('forge--vivant');
      poser(0);
      var grand = window.matchMedia('(min-width: 1024px) and (min-height: 720px) and (hover: hover)');
      var scene = false, prevu = 0, haut = 76, course = 1, entete = $('.site-header');
      var mesures = function () { haut = entete ? entete.offsetHeight : 76; course = Math.max(1, forge.offsetHeight - (window.innerHeight - haut)); };
      var lire = function () { prevu = 0; poser(((haut - forge.getBoundingClientRect().top) / course - 0.05) / 0.88); };
      var auDefilement = function () { if (!prevu) prevu = requestAnimationFrame(lire); };
      var auRedim = function () { mesures(); auDefilement(); };
      var joue = false;
      var jouer = function () {
        if (joue || scene) return;
        joue = true;
        var t0 = null;
        (function pasDeTemps(t) {
          if (scene) return;
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / 9000);
          poser(k);
          if (k < 1) requestAnimationFrame(pasDeTemps);
        })(performance.now());
      };
      var regler = function () {
        var oui = grand.matches;
        if (oui === scene) return;
        scene = oui;
        forge.classList.toggle('est-scene', oui);
        forge.style.setProperty('--entete', (entete ? entete.offsetHeight : 76) + 'px');
        if (oui) {
          mesures(); lire();
          window.addEventListener('scroll', auDefilement, { passive: true });
          window.addEventListener('resize', auRedim);
        } else {
          window.removeEventListener('scroll', auDefilement);
          window.removeEventListener('resize', auRedim);
          poser(joue ? 1 : 0);
        }
      };
      regler();
      if (grand.addEventListener) grand.addEventListener('change', regler);
      var vu = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && !scene) { vu.disconnect(); jouer(); }
      }, { threshold: 0.7 });
      vu.observe(svg);
    }
  }
})();

/* ====== La refonte (nuit du 23/12) ======
   Le client indique ses vieux bijoux (poids, titre) ; on calcule l'or fin, l'or 18 k obtenu après fonte
   et les pièces du catalogue qu'il permet de faire (poids des fiches produit), façon seule.
   Sans script : le texte de repli invite au rendez-vous, le bon reste caché. */
(function () {
  'use strict';
  var bon = document.querySelector('[data-refonte]');
  if (!bon) return;
  var D = window.YSAURE_DATA;
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var NB = ' ', FINE = ' ';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var TYPES = ['Alliance', 'Bague', 'Chaîne', 'Boucles d’oreilles', 'Bracelet', 'Médaille', 'Autre bijou'];
  var TITRES = [['750', '18' + NB + 'k'], ['585', '14' + NB + 'k'], ['375', '9' + NB + 'k'], ['916', '22' + NB + 'k'], ['?', 'Inconnu']];
  var PERTE = 0.05, ECHELLE = 10;
  /* poids : ceux des fiches produit ; façon : main-d'œuvre seule */
  var PIECES = [
    { h: 'collier-fil-d-or', g: 2.1, facon: 220, d: '45' + NB + 'cm' },
    { h: 'creoles-lune', g: 3.8, facon: 280, d: '14' + NB + 'mm, la paire' },
    { h: 'jonc-sillon', g: 4.2, facon: 290, d: 'taille 54' },
    { h: 'bracelet-maille-fine', g: 6.4, facon: 380, d: '18' + NB + 'cm' },
    { h: 'chevaliere-heritage', g: 8.5, facon: 540, d: 'taille 56' }
  ].filter(function (p) { return !D || !D.get || D.get(p.h); });
  var nom = function (h) { var p = D && D.get && D.get(h); return p ? p.name : h; };
  var g = function (n) { return n.toFixed(1).replace('.', ',') + NB + 'g'; };
  var eur = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, FINE) + NB + '€'; };

  var lignes = $('[data-refonte-lignes]', bon), n = 0;
  function ligne(type, poids, titre) {
    var id = 'rf' + (++n), li = document.createElement('li');
    li.className = 'bon__ligne';
    li.innerHTML =
      '<label class="bon__champ"><span class="label">Bijou</span><select id="' + id + 't" data-type>' + TYPES.map(function (t) { return '<option' + (t === type ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></label>' +
      '<label class="bon__champ bon__champ--poids"><span class="label">Poids</span><span class="bon__unite"><input id="' + id + 'p" type="number" inputmode="decimal" min="0" max="500" step="0.1" value="' + poids + '" data-poids><span aria-hidden="true">g</span></span></label>' +
      '<label class="bon__champ"><span class="label">Titre</span><select id="' + id + 'k" data-titre>' + TITRES.map(function (t) { return '<option value="' + t[0] + '"' + (t[0] === titre ? ' selected' : '') + '>' + t[1] + '</option>'; }).join('') + '</select></label>' +
      '<button type="button" class="bon__retirer" data-retirer aria-label="Retirer ce bijou"><span aria-hidden="true">×</span></button>';
    lignes.appendChild(li);
    return li;
  }
  ligne('Alliance', '3.2', '750');
  ligne('Chaîne', '2.6', '750');

  var barre = $('[data-refonte-barre]', bon), ddFin = $('[data-refonte-fin]', bon), dd18 = $('[data-refonte-18]', bon), note = $('[data-refonte-note]', bon), liste = $('[data-refonte-pieces]', bon);
  liste.innerHTML = PIECES.map(function (p) {
    return '<li class="bon__piece" data-h="' + p.h + '"><a href="produit.html?p=' + p.h + '"><span class="bon__nom">' + nom(p.h) + '</span><span class="bon__detail">' + g(p.g) + ' · ' + p.d + '</span></a>' +
      '<span class="bon__etat" data-etat></span><span class="bon__facon">Façon ' + eur(p.facon) + '</span></li>';
  }).join('');

  function calcule() {
    var fin = 0, inconnu = false, bas = false, vide = true;
    Array.prototype.forEach.call(lignes.children, function (li) {
      var w = parseFloat(String($('[data-poids]', li).value).replace(',', '.'));
      var t = $('[data-titre]', li).value;
      if (!(w > 0)) return;
      vide = false;
      if (t === '?') { inconnu = true; t = '375'; }
      if (t === '375') bas = true;
      fin += w * (+t) / 1000;
    });
    var or18 = fin / 0.75 * (1 - PERTE);
    ddFin.textContent = g(fin);
    dd18.textContent = g(or18);
    barre.style.transform = 'scaleX(' + Math.min(1, or18 / ECHELLE).toFixed(3) + ')';
    note.textContent = vide ? 'Indiquez le poids d’au moins un bijou, pesé sur une balance de cuisine.'
      : inconnu ? 'Un titre inconnu est compté en 9' + NB + 'k, le plus bas&#8239;: l’atelier le mesure à la pierre de touche.'.replace('&#8239;', FINE)
      : bas ? 'Un bijou en 9' + NB + 'k contient deux fois moins d’or fin qu’un 18' + NB + 'k du même poids.'
      : 'Soudures retirées et 5' + NB + '% de perte à la fonte déjà comptés.';
    Array.prototype.forEach.call(liste.children, function (li) {
      var p = PIECES.filter(function (x) { return x.h === li.getAttribute('data-h'); })[0];
      var ok = or18 >= p.g, etat = $('[data-etat]', li);
      li.classList.toggle('est-possible', ok);
      etat.textContent = ok ? 'Votre or suffit' + (or18 - p.g >= 0.1 ? ', il en reste ' + g(or18 - p.g) : '')
        : 'Il manque ' + g(p.g - or18) + FINE + ': l’atelier complète avec son or recyclé';
    });
  }
  bon.addEventListener('input', calcule);
  bon.addEventListener('change', calcule);
  bon.addEventListener('submit', function (e) { e.preventDefault(); });
  bon.addEventListener('click', function (e) {
    var r = e.target.closest('[data-retirer]');
    if (r) {
      var li = r.closest('li'), suivant = li.nextElementSibling || li.previousElementSibling;
      if (lignes.children.length > 1) li.remove(); else { $('[data-poids]', li).value = ''; }
      calcule();
      var cible = suivant && suivant.parentNode ? $('[data-retirer]', suivant) : $('[data-refonte-ajout]', bon);
      if (cible) cible.focus();
      return;
    }
    if (e.target.closest('[data-refonte-ajout]')) {
      var neuf = ligne('Bague', '', '750');
      if (!calme && neuf.animate) neuf.animate([{ opacity: 0, transform: 'translateY(-6px)' }, { opacity: 1, transform: 'none' }], { duration: 420, easing: 'cubic-bezier(.16, 1, .3, 1)' });
      $('[data-poids]', neuf).focus();
      calcule();
    }
  });
  bon.hidden = false;
  var repli = document.querySelector('.refonte__repli');
  if (repli) repli.hidden = true;
  calcule();
})();
