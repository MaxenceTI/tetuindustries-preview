/* Gazouille, accueil : hero interactif, sélecteur de goûts, bento, box, comparateur, avis */
(function () {
  'use strict';
  var GZ = window.GZ, A = window.GZapp, $ = A.$, $$ = A.$$, esc = A.esc;

  /* ---------- hero : parallaxe 2 couches + inclinaison vers le curseur ---------- */
  var hero = $('.hero');
  if (hero && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var img = $('.hero__art', hero), stickers = $('.hero__stickers', hero);
    var tx = 0, ty = 0, cx = 0, cy = 0, raf = null;
    var loop = function () {
      cx += (tx - cx) * 0.08; cy += (ty - cy) * 0.08;
      if (img) img.style.transform = 'translate3d(' + (cx * 14) + 'px,' + (cy * 10) + 'px,0) rotate(' + (cx * 3) + 'deg)';
      if (stickers) stickers.style.transform = 'translate3d(' + (cx * -26) + 'px,' + (cy * -18) + 'px,0)';
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > 0.001 ? requestAnimationFrame(loop) : null;
    };
    hero.addEventListener('pointermove', function (e) {
      if (A.isReduced()) return;
      var r = hero.getBoundingClientRect();
      tx = (e.clientX - r.left) / r.width * 2 - 1; ty = (e.clientY - r.top) / r.height * 2 - 1;
      if (!raf) raf = requestAnimationFrame(loop);
    });
    hero.addEventListener('pointerleave', function () { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(loop); });
  }

  /* ---------- sélecteur de goûts (onglets) ---------- */
  var tastes = $('#gouts');
  if (tastes) {
    var tabs = $('.tastes__tabs', tastes), stage = $('.tastes__stage', tastes);
    tabs.innerHTML = GZ.flavors.map(function (f, i) {
      return '<button type="button" role="tab" class="swatch" id="tab-' + f.handle + '" aria-controls="taste-panel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '" style="--c:' + f.color + '" data-h="' + f.handle + '">' +
        '<span class="swatch__dot" aria-hidden="true"></span><span class="swatch__name">' + esc(f.short) + '</span></button>';
    }).join('');
    var current = null;
    var counter = function (el, to, suffix) {
      if (A.isReduced()) { el.textContent = String(to).replace('.', ',') + suffix; return; }
      var t0 = performance.now(), dur = 700;
      (function step(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(to * e) + suffix; if (k < 1) requestAnimationFrame(step);
      })(t0);
    };
    var select = function (h, focus) {
      if (h === current) return; current = h;
      var f = GZ.get(h);
      tastes.style.setProperty('--bg', f.color);
      $$('[role="tab"]', tabs).forEach(function (t) { var on = t.dataset.h === h; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; if (on && focus) t.focus(); });
      stage.setAttribute('aria-labelledby', 'tab-' + h);
      stage.innerHTML =
        '<div class="tastes__can">' + '<div class="tastes__frame" style="--pb:' + f.photoBg + '">' + A.picture(f.image, { sizes: '(min-width: 900px) 34vw, 80vw', alt: 'Canette ' + f.name + ' entourée de ses ingrédients' }) + '</div>' +
        '<span class="sticker sticker--star tastes__badge" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="M50 2l9 19 20-8-3 21 21 6-15 15 15 15-21 6 3 21-20-8-9 19-9-19-20 8 3-21-21-6 15-15L3 40l21-6-3-21 20 8z" fill="#FFF6E9" stroke="#1B1446" stroke-width="3"/></svg><span>' + esc(f.highlight) + '</span></span></div>' +
        '<div class="tastes__info"><p class="eyebrow">Goût n°' + (GZ.flavors.indexOf(f) + 1) + ' sur 4</p><h3 class="tastes__name">' + esc(f.name) + '</h3>' +
        '<p class="tastes__tag">' + esc(f.tagline) + '</p><p class="tastes__mood">' + esc(f.mood) + '</p>' +
        '<dl class="stats"><div><dt>Sucre</dt><dd><span data-c="' + f.sugar + '" data-s=" g">0 g</span></dd></div><div><dt>Calories</dt><dd><span data-c="' + f.kcal + '" data-s=" kcal">0 kcal</span></dd></div><div><dt>Caféine</dt><dd><span data-c="' + f.caffeine + '" data-s=" mg">0 mg</span></dd></div></dl>' +
        '<p class="stats__note">Par canette de 33 cl.</p>' +
        '<div class="tastes__cta"><a class="btn" href="produit.html?p=' + f.handle + '">Découvrir ' + esc(f.short) + A.icon('arrow') + '</a>' +
        '<button type="button" class="btn btn--ghost" data-add data-handle="' + f.handle + '" data-pack="p12">Pack 12 · ' + A.moneyFixed(2790) + '</button></div></div>';
      $$('[data-c]', stage).forEach(function (s) { counter(s, Number(s.dataset.c), s.dataset.s); });
      stage.classList.remove('is-enter'); void stage.offsetWidth; stage.classList.add('is-enter');
      A.typo(stage);
    };
    tabs.addEventListener('click', function (e) { var t = e.target.closest('[role="tab"]'); if (t) select(t.dataset.h); });
    tabs.addEventListener('keydown', function (e) {
      var list = $$('[role="tab"]', tabs), i = list.indexOf(doc.activeElement);
      if (i < 0) return;
      var k = e.key, j = k === 'ArrowRight' || k === 'ArrowDown' ? (i + 1) % 4 : k === 'ArrowLeft' || k === 'ArrowUp' ? (i + 3) % 4 : k === 'Home' ? 0 : k === 'End' ? 3 : -1;
      if (j >= 0) { e.preventDefault(); select(list[j].dataset.h, true); }
    });
    var doc = document;
    select('framboise');
  }

  /* ---------- produits phares (bento) ---------- */
  var bento = $('#bento');
  if (bento) {
    var shapes = ['wide', 'tall', 'sq', 'sq'];
    bento.innerHTML = GZ.flavors.map(function (f, i) {
      return '<article class="bcard bcard--' + shapes[i] + '" data-card="' + f.handle + '" data-reveal style="--c:' + f.color + ';--pb:' + f.photoBg + ';--i:' + i + ';--rot:' + [-1, 1.2, -1.4, 1][i] + 'deg">' +
        '<a class="bcard__media card__media" href="produit.html?p=' + f.handle + '" tabindex="-1" aria-hidden="true">' + A.picture(f.image, { sizes: i < 2 ? '(min-width: 1024px) 30vw, 90vw' : '(min-width: 1024px) 15vw, 45vw', alt: '' }) + '</a>' +
        '<div class="bcard__body">' + (f.isNew ? '<span class="badge badge--new">Nouveau</span>' : f.caffeine ? '<span class="badge badge--caf">Avec caféine</span>' : '<span class="badge">' + esc(f.highlight) + '</span>') +
        '<h3 class="bcard__title"><a href="produit.html?p=' + f.handle + '">' + esc(f.name) + '</a></h3>' +
        '<p class="bcard__tag">' + esc(f.tagline) + '</p>' +
        '<ul class="bcard__notes">' + f.notes.map(function (n) { return '<li>' + esc(n) + '</li>'; }).join('') + '</ul>' +
        (i === 0 ? '<p class="bcard__mood">' + esc(f.mood) + '</p>' : '') +
        '<div class="bcard__buy"><p class="bcard__price"><span data-card-price>' + A.moneyFixed(2790) + '</span></p>' + A.packPicker(f) +
        '<button type="button" class="btn btn--sm btn--ink" data-add data-handle="' + f.handle + '" aria-label="Ajouter ' + esc(f.name) + ', Pack 12, ' + A.moneyFixed(2790) + '">' + A.icon('plus') + '<span>Ajouter</span></button></div></div></article>';
    }).join('');
  }

  /* ---------- box à composer ---------- */
  if (window.GZcomposer) window.GZcomposer.mount($('#composer'));

  /* ---------- comparateur : morceaux de sucre qui tombent (une fois) ---------- */
  var cmp = $('#compare');
  if (cmp) {
    var cube = '<svg viewBox="0 0 48 46" aria-hidden="true"><path d="M24 3 44 13v20L24 43 4 33V13z" fill="#fff" stroke="#1B1446" stroke-width="3" stroke-linejoin="round"/><path d="M4 13l20 10 20-10M24 23v20" fill="none" stroke="#1B1446" stroke-width="3" stroke-linejoin="round"/><path d="M24 23 44 13v20L24 43z" fill="#E9E4F5"/><path d="M4 13l20 10v20L4 33z" fill="#F5F1FF"/><path d="M4 13l20 10 20-10M24 23v20M24 3 44 13v20L24 43 4 33V13z" fill="none" stroke="#1B1446" stroke-width="3" stroke-linejoin="round"/></svg>';
    var piles = { gz: [[0, 0]], soda: [[-1.5, 0], [-0.5, 0], [0.5, 0], [1.5, 0], [-1, 1], [0, 1], [1, 1]] };
    $$('[data-jar]', cmp).forEach(function (jar) {
      var pile = piles[jar.dataset.jar];
      jar.innerHTML = pile.map(function (p, i) {
        var rot = ((i * 37) % 17) - 8;
        return '<span class="cube" style="--x:' + p[0] + ';--y:' + p[1] + ';--r:' + rot + 'deg;--i:' + i + '">' + cube + '</span>';
      }).join('');
    });
    var dropped = false;
    var drop = function () {
      if (dropped) return; dropped = true;
      $$('.cube', cmp).forEach(function (c, i) {
        if (A.isReduced() || !c.animate) return;
        var r = getComputedStyle(c).getPropertyValue('--r');
        var h = 260 + Math.random() * 60;
        c.animate([
          { transform: 'translateY(-' + h + 'px) rotate(' + (parseFloat(r) + 90) + 'deg)', easing: 'cubic-bezier(.5,0,1,.6)' },
          { transform: 'translateY(0) rotate(' + r + ')', offset: .62, easing: 'cubic-bezier(0,.4,.5,1)' },
          { transform: 'translateY(-22px) rotate(' + r + ')', offset: .76, easing: 'cubic-bezier(.5,0,1,.6)' },
          { transform: 'translateY(0) rotate(' + r + ')', offset: .88, easing: 'cubic-bezier(0,.4,.5,1)' },
          { transform: 'translateY(-6px) rotate(' + r + ')', offset: .94 },
          { transform: 'translateY(0) rotate(' + r + ')' }
        ], { duration: 1100, delay: (c.closest('[data-jar="gz"]') ? 0 : 160) + i * 110, fill: 'backwards' });
      });
    };
    if ('IntersectionObserver' in window) {
      var o = new IntersectionObserver(function (en) { if (en[0].isIntersecting) { drop(); o.disconnect(); } }, { threshold: 0.3 });
      o.observe(cmp.querySelector('.compare__grid'));
    } else drop();
  }

  /* ---------- avis (exemples fictifs) en marquee lent ---------- */
  var rv = $('#reviews-track');
  if (rv) {
    var cards = GZ.reviews.map(function (r, i) {
      var f = GZ.get(r.flavor);
      return '<figure class="review" style="--rot:' + [-2.5, 1.8, -1.2, 2.6, -1.8, 1.2, -2.2, 2][i] + 'deg;--c:' + f.color + '">' +
        '<div class="review__stars" aria-label="Note d’exemple : 5 sur 5">' + '★★★★★' + '</div>' +
        '<blockquote>« ' + esc(r.text) + ' »</blockquote>' +
        '<figcaption><span class="review__name">' + esc(r.name) + '</span><span class="review__fav"><span class="dot" aria-hidden="true"></span>Fan de ' + esc(f.short) + '</span></figcaption></figure>';
    }).join('');
    rv.innerHTML = '<div class="marquee__group">' + cards + '</div><div class="marquee__group" aria-hidden="true">' + cards + '</div>';
    $$('.marquee__group[aria-hidden] a, .marquee__group[aria-hidden] button', rv).forEach(function (x) { x.tabIndex = -1; });
  }
})();
