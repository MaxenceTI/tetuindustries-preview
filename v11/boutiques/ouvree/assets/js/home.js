/* Ouvrée, accueil.
   Nuit du 23/12 : le composeur de service et la table à l'échelle ne font plus qu'un.
   On choisit le nombre de couverts et les pièces ; elles se posent sur la nappe à leurs vraies cotes (données du catalogue).
   Animations : transform et opacity seulement ; l'état final de chaque animation est l'état de base. */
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

  /* ---------- Votre table, à l'échelle ---------- */
  var fig = $('[data-plan]'), svg = fig && $('[data-plan-svg]', fig), racine = d.getElementById('set-root');
  if (fig && svg && racine) {
    var P = function (h) { return O.byHandle(h); };
    var num = function (n) { return String(n).replace('.', ','); };
    var cm = function (n) { return num(n) + NB + 'cm'; };
    var f = function (n) { return (Math.round(n * 10) / 10).toString(); };
    var nappe = P('nappe-toile-brute');
    var NW = nappe ? nappe.dims.h : 250, NH = nappe ? nappe.dims.w : 170; /* posée en long */
    /* les pièces du service : par couvert (quantité = couverts), ou une seule pour la table */
    var PIECES = [
      { h: 'assiette-lisiere', par: 'couvert' },
      { h: 'tasse-bolee', par: 'couvert' },
      { h: 'serviettes-jour', par: 'lot4' },
      { h: 'plat-courbe', par: 'table' },
      { h: 'bols-ligne-claire', par: 'table' },
      { h: 'vase-galet', par: 'table' },
      { h: 'nappe-toile-brute', par: 'table' }
    ].filter(function (o) { return P(o.h); });
    var DEFAUT = { 'assiette-lisiere': 1, 'serviettes-jour': 1, 'plat-courbe': 1, 'nappe-toile-brute': 1 };
    var COUL = {
      'serviettes-jour': ['#7A4B5A', '#5A3441'], 'assiette-lisiere': ['#DED4C6', '#B9AC9A'], 'bols-ligne-claire': ['#5F7B64', '#3B5442'],
      'tasse-bolee': ['#EEE7DC', '#7A5B47'], 'plat-courbe': ['#4A403B', '#2B2522'], 'vase-galet': ['#F4F0E8', '#CFC6B8']
    };
    var qte = function (o, n) { return o.par === 'couvert' ? n : o.par === 'lot4' ? Math.ceil(n / 4) : 1; };
    var detail = function (o, n) {
      var q = qte(o, n);
      if (o.par === 'couvert') return q + NB + '×' + NB + O.money(P(o.h).price);
      if (o.par === 'lot4') return q + NB + 'lot' + (q > 1 ? 's' : '') + ' de quatre';
      return 'une pour la table';
    };

    racine.innerHTML = PIECES.map(function (o) {
      var p = P(o.h);
      return '<li><label><input type="checkbox" data-set="' + p.handle + '"' + (DEFAUT[p.handle] ? ' checked' : '') + '>' +
        '<span class="set-vign"><img src="assets/img/dessins/' + p.img + '.svg" width="800" height="1000" alt="" loading="lazy" decoding="async"></span>' +
        '<span class="set-nom">' + O.esc(p.name) + '</span><span class="set-qte" data-qte="' + p.handle + '"></span></label></li>';
    }).join('');

    var couverts = function () { var r = $('input[name="couverts"]:checked', fig.parentNode); return r ? +r.value : 4; };
    var coches = function () { var o = {}; $$('input[data-set]:checked', racine).forEach(function (b) { o[b.getAttribute('data-set')] = 1; }); return o; };

    /* emplacements des couverts : la moitié de chaque côté de la longueur */
    var places = function (n) {
      var cote = Math.ceil(n / 2), l = [];
      for (var k = 0; k < cote; k++) l.push({ x: NW * (k + 0.5) / cote, y: 30, haut: true });
      for (k = 0; k < n - cote; k++) l.push({ x: NW * (k + 0.5) / (n - cote), y: NH - 30, haut: false });
      return l;
    };
    var cote = function (x1, x2, y, txt) {
      return '<g class="plan__cote"><path d="M' + f(x1) + ' ' + f(y) + 'H' + f(x2) + 'M' + f(x1) + ' ' + f(y - 2.2) + 'v4.4M' + f(x2) + ' ' + f(y - 2.2) + 'v4.4"/>' +
        '<text x="' + f((x1 + x2) / 2) + '" y="' + f(y - 3.6) + '">' + txt + '</text></g>';
    };
    var rond = function (h, x, y, extra) {
      var p = P(h), r = p.dims.d / 2, c = COUL[h] || ['#ccc', '#999'];
      var g = '<circle class="plan__piece" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r) + '" style="fill:' + c[0] + ';stroke:' + c[1] + '"/>';
      if (h === 'bols-ligne-claire') g += '<circle class="plan__creux" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.74) + '"/><circle class="plan__creux" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.48) + '"/>';
      else if (p.dims.kind === 'plate') g += '<circle class="plan__creux" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.62) + '"/>';
      else if (p.dims.kind === 'cup') g = '<path class="plan__anse" d="M' + f(x + r - 0.6) + ' ' + f(y - 2.4) + 'h3.6a2.4 2.4 0 0 1 0 4.8h-3.6" style="stroke:' + c[1] + '"/>' + g + '<circle class="plan__creux" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.72) + '" style="fill:' + c[1] + '"/>';
      else if (p.dims.kind === 'vase') g += '<circle class="plan__creux" cx="' + f(x) + '" cy="' + f(y) + '" r="' + f(r * 0.3) + '"/><path class="plan__tige" d="M' + f(x) + ' ' + f(y) + 'q8 -10 20 -12"/>';
      return g + (extra || '');
    };
    var serviette = function (x, y, rot) {
      var s = 22.5, c = COUL['serviettes-jour'];
      return '<g transform="translate(' + f(x) + ' ' + f(y) + ') rotate(' + rot + ')"><rect class="plan__piece" x="' + f(-s / 2) + '" y="' + f(-s / 2) + '" width="' + s + '" height="' + s + '" style="fill:' + c[0] + ';stroke:' + c[1] + '"/>' +
        '<rect class="plan__couture" x="' + f(-s / 2 + 2) + '" y="' + f(-s / 2 + 2) + '" width="' + f(s - 4) + '" height="' + f(s - 4) + '"/></g>';
    };

    var avant = {};
    var dessiner = function (anime) {
      var n = couverts(), on = coches(), html = '', k = 0, cle;
      var poser = function (id, g) { var neuf = anime && !avant[id]; html += '<g class="plan__pose' + (neuf ? ' est-neuf' : '') + '" data-id="' + id + '" style="--i:' + (neuf ? k++ : 0) + '">' + g + '</g>'; vus[id] = 1; };
      var vus = {};
      html += '<defs><pattern id="plan-carreau" width="10" height="10" patternUnits="userSpaceOnUse"><path class="plan__grille" d="M10 0H0V10"/></pattern></defs>';
      /* la table (bois clair) toujours là ; la nappe si elle est choisie */
      html += '<rect class="plan__table" x="-4" y="-4" width="' + (NW + 8) + '" height="' + (NH + 8) + '" rx="2"/>';
      if (on['nappe-toile-brute']) poser('nappe', '<rect class="plan__nappe" x="0" y="0" width="' + NW + '" height="' + NH + '"/><rect class="plan__carreaux" x="0" y="0" width="' + NW + '" height="' + NH + '" fill="url(#plan-carreau)"/><rect class="plan__ourlet" x="3" y="3" width="' + (NW - 6) + '" height="' + (NH - 6) + '"/>');
      html += cote(0, NW, -8, cm(NW)) + '<g class="plan__cote"><path d="M-9 0V' + NH + 'M-11.2 0h4.4M-11.2 ' + NH + 'h4.4"/><text transform="translate(-12.4 ' + (NH / 2) + ') rotate(-90)">' + cm(NH) + '</text></g>';
      /* couverts */
      places(n).forEach(function (pl, i) {
        var dy = pl.haut ? 1 : -1;
        if (on['serviettes-jour']) poser('serv' + i, serviette(pl.x - 26, pl.y, pl.haut ? -4 : 4));
        if (on['assiette-lisiere']) poser('ass' + i, rond('assiette-lisiere', pl.x, pl.y));
        if (on['tasse-bolee']) poser('tas' + i, rond('tasse-bolee', pl.x + 19, pl.y + dy * 13));
      });
      /* milieu de table */
      if (on['plat-courbe']) poser('plat', rond('plat-courbe', NW / 2, NH / 2, cote(NW / 2 - 16, NW / 2 + 16, NH / 2 - 19, 'Ø' + NB + cm(32))));
      if (on['bols-ligne-claire']) poser('bols', rond('bols-ligne-claire', NW / 2 + (on['plat-courbe'] ? 32 : 0), NH / 2 + (on['plat-courbe'] ? 6 : 0)));
      if (on['vase-galet']) poser('vase', rond('vase-galet', NW / 2 - (on['plat-courbe'] ? 30 : 0), NH / 2 - (on['plat-courbe'] ? 6 : 0)));
      svg.innerHTML = html;
      avant = vus;
      ecrire(n, on);
    };

    var total = $('[data-plan-total]'), bouton = d.getElementById('set-add'), libelle = bouton ? bouton.textContent : '';
    var somme = function (n, on) {
      var t = 0, nb = 0;
      PIECES.forEach(function (o) { if (on[o.h]) { t += P(o.h).price * qte(o, n); nb += qte(o, n); } });
      return { t: t, nb: nb };
    };
    var ecrire = function (n, on) {
      PIECES.forEach(function (o) { var s = $('[data-qte="' + o.h + '"]', racine); if (s) s.textContent = detail(o, n); });
      var s = somme(n, on);
      total.innerHTML = s.nb ? 'Pour ' + n + ' couverts' + NN + ': <strong>' + s.nb + ' pièce' + (s.nb > 1 ? 's' : '') + ', ' + O.money(s.t) + '</strong>' : 'Cochez au moins une pièce.';
      if (bouton) bouton.textContent = s.nb ? libelle + ' · ' + O.money(s.t) : libelle;
    };

    fig.parentNode.addEventListener('change', function (e) {
      if (!e.target.matches('input[data-set], input[name="couverts"]')) return;
      dessiner(!calme.matches);
      var li = e.target.closest && e.target.closest('li');
      if (li && li.animate && !calme.matches) li.animate([{ transform: 'scale(.97)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.22, 1, .36, 1)' });
    });
    var live = d.getElementById('set-live');
    if (bouton) bouton.addEventListener('click', function () {
      var n = couverts(), on = coches(), premier = true, nb = 0;
      PIECES.forEach(function (o) {
        if (!on[o.h]) return;
        var p = P(o.h), q = qte(o, n), opts = {};
        if (p.variants) p.variants.forEach(function (v) { opts[v.k] = v.opts[0]; });
        O.addToCart(o.h, opts, q, premier ? $('input[data-set="' + o.h + '"]', racine).parentNode : null);
        premier = false; nb += q;
      });
      if (live) live.textContent = nb ? nb + ' pièce' + (nb > 1 ? 's' : '') + ' ajoutée' + (nb > 1 ? 's' : '') + ' au panier.' : 'Choisissez au moins une pièce.';
    });

    /* première pose : les pièces arrivent une à une quand la table entre à l'écran */
    if (calme.matches || !('IntersectionObserver' in w) || location.hash === '#table') dessiner(false);
    else {
      dessiner(false);
      fig.classList.add('plan--attente');
      var vu = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        vu.disconnect();
        avant = {};
        fig.classList.remove('plan--attente');
        dessiner(true);
      }, { threshold: 0.35 });
      vu.observe(svg);
    }
  }

  /* ---------- La courbe de cuisson se trace quand elle arrive à l'écran ---------- */
  var cuisson = $('[data-cuisson]');
  if (cuisson && !calme.matches && 'IntersectionObserver' in w) {
    cuisson.classList.add('cuisson--attente');
    var io = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return;
      io.disconnect();
      cuisson.classList.remove('cuisson--attente');
      cuisson.classList.add('cuisson--trace');
    }, { threshold: 0.45 });
    io.observe(cuisson);
  }
})(window, document);
