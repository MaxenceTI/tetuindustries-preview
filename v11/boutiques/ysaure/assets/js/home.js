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
