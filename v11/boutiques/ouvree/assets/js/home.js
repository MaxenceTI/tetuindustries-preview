/* Ouvrée, accueil : set builder */
(function (w, d) {
  'use strict';
  var O = w.Ouvree;
  var root = d.getElementById('set-root');
  if (!root) return;
  var picks = O.DATA.PRODUCTS.filter(function (p) {
    return ['assiette-lisiere', 'bols-ligne-claire', 'tasse-bolee', 'serviettes-jour'].indexOf(p.handle) >= 0;
  });
  root.innerHTML = picks.map(function (p) {
    return '<li><label><input type="checkbox" data-set="' + p.handle + '">' +
      O.picture(p.img, { w: 480, sizes: '(min-width:900px) 20vw, 45vw', alt: p.name }) +
      '<span>' + O.esc(p.name) + ' · ' + O.money(p.price) + '</span></label></li>';
  }).join('');
  var btn = d.getElementById('set-add');
  var live = d.getElementById('set-live');
  if (btn) btn.addEventListener('click', function () {
    var boxes = root.querySelectorAll('input[data-set]:checked');
    if (!boxes.length) { if (live) live.textContent = 'Choisissez au moins une pièce.'; return; }
    Array.prototype.forEach.call(boxes, function (b, i) { O.addToCart(b.getAttribute('data-set'), {}, 1, i ? null : b.parentNode); });
    if (live) live.textContent = boxes.length + ' pièce' + (boxes.length > 1 ? 's' : '') + ' ajoutée' + (boxes.length > 1 ? 's' : '') + ' au panier.';
  });
})(window, document);

/* ====== Nuit du 22/12 : ouverture, la table dressée à l'échelle ======
   transform et opacity seulement ; l'état final de chaque animation est l'état de base. */
(function (w, d) {
  'use strict';
  var O = w.Ouvree;
  if (!O || !O.DATA) return;
  var calme = w.matchMedia('(prefers-reduced-motion: reduce)');
  var NB = O.DATA.NB, NN = O.DATA.NN;
  var $ = function (s, r) { return (r || d).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); };

  /* ---------- Ouverture : le titre monte mot à mot, le trait suit, le numéro se glisse ---------- */
  var hero = $('.hero');
  if (hero && !calme.matches) {
    var h1 = $('h1', hero), m = 0;
    if (h1) {
      var morceaux = [];
      Array.prototype.slice.call(h1.childNodes).forEach(function (n) {
        if (n.nodeType === 3) {
          n.textContent.split(/(\s+)/).forEach(function (bout) {
            if (!bout) return;
            if (/^\s+$/.test(bout)) { morceaux.push(d.createTextNode(bout)); return; }
            var s = d.createElement('span'); s.className = 'mot'; s.textContent = bout; s.style.setProperty('--m', m++);
            morceaux.push(s);
          });
        } else { if (n.classList) { n.classList.add('mot'); n.style.setProperty('--m', m++); } morceaux.push(n); }
      });
      h1.textContent = '';
      morceaux.forEach(function (x) { h1.appendChild(x); });
      h1.style.setProperty('--n', m);
      hero.classList.add('hero--ouvre');
    }
  }

  /* ---------- La table, à l'échelle ----------
     Les pièces se posent sur la nappe à leurs vraies cotes (données du catalogue).
     Grand écran : la section se fixe et le défilement pose les pièces une à une.
     Ailleurs : elles se posent seules quand le plan arrive à l'écran. */
  var section = $('[data-plan]'), svg = section && $('[data-plan-svg]', section);
  if (section && svg) {
    var P = function (h) { return O.byHandle(h); };
    var num = function (n) { return String(n).replace('.', ','); };
    var cm = function (n) { return num(n) + NB + 'cm'; };
    var nappe = P('nappe-toile-brute');
    var NW = nappe ? nappe.dims.h : 250, NH = nappe ? nappe.dims.w : 170; /* posée en long */
    /* emplacements sur la nappe, en centimètres ; tailles lues dans les données */
    var POSE = [
      { h: 'nappe-toile-brute' },
      { h: 'serviettes-jour', x: 40, y: 118, r: -4 },
      { h: 'assiette-lisiere', x: 92, y: 124 },
      { h: 'bols-ligne-claire', x: 124, y: 98 },
      { h: 'tasse-bolee', x: 126, y: 142 },
      { h: 'plat-courbe', x: 178, y: 96 },
      { h: 'vase-galet', x: 206, y: 44 }
    ].filter(function (o) { return P(o.h); });
    var COUL = {
      'serviettes-jour': ['#6E4250', '#5A3441'], 'assiette-lisiere': ['#D8CDBE', '#B9AC9A'], 'bols-ligne-claire': ['#4F6B55', '#3B5442'],
      'tasse-bolee': ['#E8E0D4', '#7A5B47'], 'plat-courbe': ['#3E3632', '#2B2522'], 'vase-galet': ['#F4F0E8', '#CFC6B8']
    };
    var f = function (n) { return (Math.round(n * 10) / 10).toString(); };
    var cote = function (x1, x2, y, txt) {
      return '<g class="plan__cote"><path d="M' + f(x1) + ' ' + f(y) + 'H' + f(x2) + 'M' + f(x1) + ' ' + f(y - 2.2) + 'v4.4M' + f(x2) + ' ' + f(y - 2.2) + 'v4.4"/>' +
        '<text x="' + f((x1 + x2) / 2) + '" y="' + f(y - 3.6) + '">' + txt + '</text></g>';
    };
    var html = '<defs><pattern id="plan-carreau" width="10" height="10" patternUnits="userSpaceOnUse"><path class="plan__grille" d="M10 0H0V10"/></pattern></defs>';
    POSE.forEach(function (o, i) {
      var p = P(o.h), dm = p.dims, c = COUL[o.h] || ['#ccc', '#999'], g = '';
      if (o.h === 'nappe-toile-brute') {
        g = '<rect class="plan__nappe" x="0" y="0" width="' + NW + '" height="' + NH + '"/>' +
          '<rect class="plan__carreaux" x="0" y="0" width="' + NW + '" height="' + NH + '" fill="url(#plan-carreau)"/>' +
          '<rect class="plan__ourlet" x="3" y="3" width="' + (NW - 6) + '" height="' + (NH - 6) + '"/>' +
          cote(0, NW, -9, cm(NW)) +
          '<g class="plan__cote"><path d="M-9 0V' + NH + 'M-11.2 0h4.4M-11.2 ' + NH + 'h4.4"/><text transform="translate(-12.6 ' + (NH / 2) + ') rotate(-90)">' + cm(NH) + '</text></g>';
      } else if (dm.kind === 'cloth') {
        var s = dm.w;
        g = '<g transform="translate(' + o.x + ' ' + o.y + ') rotate(' + (o.r || 0) + ')"><rect class="plan__piece" x="' + (-s / 2) + '" y="' + (-s / 2) + '" width="' + s + '" height="' + s + '" style="fill:' + c[0] + ';stroke:' + c[1] + '"/>' +
          '<rect x="' + (-s / 2 + 2.5) + '" y="' + (-s / 2 + 2.5) + '" width="' + (s - 5) + '" height="' + (s - 5) + '" class="plan__couture"/></g>' +
          cote(o.x - s / 2, o.x + s / 2, o.y - s / 2 - 5, num(dm.w) + NB + '×' + NB + cm(dm.h));
      } else {
        var r = dm.d / 2;
        g = '<circle class="plan__piece" cx="' + o.x + '" cy="' + o.y + '" r="' + r + '" style="fill:' + c[0] + ';stroke:' + c[1] + '"/>';
        if (o.h === 'bols-ligne-claire') g += '<circle class="plan__creux" cx="' + o.x + '" cy="' + o.y + '" r="' + f(r * 0.74) + '"/><circle class="plan__creux" cx="' + o.x + '" cy="' + o.y + '" r="' + f(r * 0.48) + '"/>';
        else if (dm.kind === 'plate') g += '<circle class="plan__creux" cx="' + o.x + '" cy="' + o.y + '" r="' + f(r * 0.66) + '"/>';
        else if (dm.kind === 'cup') g = '<path class="plan__anse" d="M' + f(o.x + r - 0.6) + ' ' + f(o.y - 2.4) + 'h3.6a2.4 2.4 0 0 1 0 4.8h-3.6" style="stroke:' + c[1] + '"/>' + g + '<circle class="plan__creux" cx="' + o.x + '" cy="' + o.y + '" r="' + f(r * 0.72) + '" style="fill:' + c[1] + '"/>';
        else if (dm.kind === 'vase') g += '<circle class="plan__creux" cx="' + o.x + '" cy="' + o.y + '" r="' + f(r * 0.3) + '"/><path class="plan__tige" d="M' + o.x + ' ' + o.y + 'q8 -10 20 -12"/>';
        g += cote(o.x - r, o.x + r, o.y - r - 4, 'Ø' + NB + cm(dm.d));
      }
      html += '<g class="plan__pose" style="--i:' + i + '">' + g + '</g>';
    });
    svg.innerHTML = html;
    var poses = $$('.plan__pose', svg);

    var liste = $('[data-plan-liste]', section), total = $('[data-plan-total]', section);
    liste.innerHTML = POSE.map(function (o) {
      var p = P(o.h), dm = p.dims;
      var dims = dm.kind === 'cloth' ? num(dm.w) + NB + '×' + NB + cm(dm.h) : 'Ø' + NB + cm(dm.d);
      return '<li><a href="produit.html?p=' + p.handle + '">' + O.esc(p.name) + '</a><span class="plan__dim">' + dims + '</span><span class="plan__prix">' + O.money(p.price) + '</span></li>';
    }).join('');
    var lis = $$('li', liste);
    var somme = function (n) { var t = 0; for (var i = 0; i < n; i++) t += P(POSE[i].h).price; return t; };
    var ecrireTotal = function (n) {
      total.innerHTML = n ? 'Sur la table' + NN + ': <strong>' + n + ' pièce' + (n > 1 ? 's' : '') + ', ' + O.money(somme(n)) + '</strong>' : '&nbsp;';
    };
    section.hidden = false;

    var deja = -1;
    var poser = function (n) {
      n = Math.max(0, Math.min(POSE.length, n));
      if (n === deja) return;
      var monte = n > deja;
      deja = n;
      poses.forEach(function (g, i) { g.classList.toggle('est-pose', i < n); });
      lis.forEach(function (li, i) { li.classList.toggle('est-pose', i < n); li.classList.toggle('est-actif', i === n - 1); });
      ecrireTotal(n);
      if (monte && n && total.animate && !calme.matches) total.lastChild && total.lastChild.animate && total.lastChild.animate([{ transform: 'translateY(.4em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 420, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    };

    if (calme.matches || !('IntersectionObserver' in w)) {
      section.classList.add('plan--fixe');
      poser(POSE.length);
    } else {
      section.classList.add('plan--vivant');
      poser(0);
      var grand = w.matchMedia('(min-width: 1024px) and (min-height: 720px) and (hover: hover)');
      var scene = false, prevu = 0, haut = 64, course = 1, entete = $('.site-header');
      var mesures = function () { haut = entete ? entete.offsetHeight : 64; course = Math.max(1, section.offsetHeight - (w.innerHeight - haut)); };
      var lire = function () {
        prevu = 0;
        var p = (haut - section.getBoundingClientRect().top) / course;
        poser(Math.floor(p * (POSE.length + 0.6) + 0.35));
      };
      var auDefilement = function () { if (!prevu) prevu = requestAnimationFrame(lire); };
      var auRedim = function () { mesures(); auDefilement(); };
      var minuterie = 0, joue = false;
      var jouer = function () {
        if (joue || scene) return;
        joue = true;
        var k = 0;
        (function suivant() { if (scene) return; poser(++k); if (k < POSE.length) minuterie = setTimeout(suivant, k === 1 ? 650 : 420); })();
      };
      var regler = function () {
        var oui = grand.matches;
        if (oui === scene) return;
        scene = oui;
        section.classList.toggle('est-scene', oui);
        section.style.setProperty('--entete', (entete ? entete.offsetHeight : 64) + 'px');
        if (oui) {
          clearTimeout(minuterie);
          mesures(); lire();
          w.addEventListener('scroll', auDefilement, { passive: true });
          w.addEventListener('resize', auRedim);
        } else {
          w.removeEventListener('scroll', auDefilement);
          w.removeEventListener('resize', auRedim);
          poser(joue ? POSE.length : 0);
        }
      };
      regler();
      if (grand.addEventListener) grand.addEventListener('change', regler);
      var vu = new IntersectionObserver(function (en) {
        if (en[0].isIntersecting && !scene) { vu.disconnect(); jouer(); }
      }, { threshold: 0.4 });
      vu.observe(svg);
      /* arrivée par l'ancre #table sur petit écran : tout est déjà posé */
      if (location.hash === '#table' && !scene) poser(POSE.length);
    }
  }

  /* ---------- Composer votre table : le bouton dit ce qu'il va ajouter ---------- */
  var racine = d.getElementById('set-root'), bouton = d.getElementById('set-add');
  if (racine && bouton) {
    var libelle = bouton.textContent;
    var maj = function (e) {
      var coches = $$('input[data-set]:checked', racine), t = 0;
      coches.forEach(function (b) { var p = O.byHandle(b.getAttribute('data-set')); if (p) t += p.price; });
      bouton.textContent = coches.length ? libelle + ' · ' + O.money(t) : libelle;
      if (e && e.target && e.target.closest) {
        var li = e.target.closest('li');
        if (li && !calme.matches && li.animate) li.animate([{ transform: 'scale(.97)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)' });
      }
      if (!calme.matches && bouton.animate && coches.length) bouton.animate([{ transform: 'translateY(2px)' }, { transform: 'none' }], { duration: 300, easing: 'ease-out' });
    };
    racine.addEventListener('change', maj);
  }
})(window, document);
