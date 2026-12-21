/* Ondée, collection : filtres à facettes, tri, chips de besoins, tiroir de filtres. */
(function () {
  'use strict';
  var O = window.Ondee, $ = O.$, $$ = O.$$, NN = O.NNBSP;

  var PRICE = [
    { id: 'lt30', label: 'Moins de 30' + NN + '€', test: function (c) { return c < 3000; } },
    { id: '30-50', label: '30 à 50' + NN + '€', test: function (c) { return c >= 3000 && c <= 5000; } },
    { id: 'gt50', label: 'Plus de 50' + NN + '€', test: function (c) { return c > 5000; } }
  ];
  var GROUPS = [
    { key: 'besoin', label: 'Besoin', opts: ['Apaiser', 'Hydrater', 'Éclat', 'Nuit', 'Corps'], get: function (p) { return p.needs; } },
    { key: 'peau', label: 'Type de peau', opts: ['Sensible', 'Sèche', 'Mixte'], get: function (p) { return p.skin; } },
    { key: 'moment', label: 'Moment', opts: ['Matin', 'Soir', 'Après-bain'], get: function (p) { return p.moments; } },
    { key: 'format', label: 'Format', opts: ['Soin', 'Coffret', 'Carte cadeau'], get: function (p) { return [p.format]; } },
    { key: 'prix', label: 'Prix', opts: PRICE.map(function (x) { return x.id; }), labels: PRICE.reduce(function (a, x) { a[x.id] = x.label; return a; }, {}),
      get: function (p) { var min = Math.min.apply(null, p.variants.map(function (v) { return v.price; })); return PRICE.filter(function (x) { return x.test(min); }).map(function (x) { return x.id; }); } }
  ];
  var state = {}; GROUPS.forEach(function (g) { state[g.key] = []; });
  var sort = 'pref';
  var mq = window.matchMedia('(max-width: 700px)');

  // pré-filtre depuis l'URL (?besoin=Nuit&moment=Matin)
  try {
    var qs = new URLSearchParams(location.search);
    GROUPS.forEach(function (g) { var v = qs.get(g.key); if (v && g.opts.indexOf(v) >= 0) state[g.key] = [v]; });
  } catch (e) { /* file:// sans URLSearchParams : ignoré */ }

  function matches(p, except) {
    return GROUPS.every(function (g) {
      if (g.key === except || !state[g.key].length) return true;
      var vals = g.get(p);
      return state[g.key].some(function (s) { return vals.indexOf(s) >= 0; });
    });
  }
  function countFor(g, opt) {
    return O.PRODUCTS.filter(function (p) { return matches(p, g.key) && g.get(p).indexOf(opt) >= 0; }).length;
  }
  function activeCount() { return GROUPS.reduce(function (a, g) { return a + state[g.key].length; }, 0); }
  function minPrice(p) { return Math.min.apply(null, p.variants.map(function (v) { return v.price; })); }

  var grid = $('[data-grid]'), countEl = $('[data-count]'), chipsEl = $('[data-need-chips]'), activeEl = $('[data-active]');
  var drawer = $('#filter-drawer'), groupsEl = $('[data-filter-groups]'), applyBtn = $('[data-filter-apply]'), badge = $('[data-filter-badge]');

  function promoCard() {
    return '<article class="card card--promo" data-reveal>' +
      '<svg class="promo__blob" viewBox="0 0 200 200" aria-hidden="true"><path d="M44 104c-10-40 18-74 58-76s72 22 70 60-30 70-70 70-48-14-58-54z"/></svg>' +
      '<div class="promo__vis" aria-hidden="true">' + ['p-huile', 'p-serum', 'p-brume'].map(function (n) { return '<span>' + O.img(n, { sizes: '120px' }) + '</span>'; }).join('') + '</div>' +
      '<div class="promo__in">' +
        '<p class="eyebrow"><span class="eyebrow__dot"></span>À offrir</p>' +
        '<h3 class="promo__title">Composer <em>mon coffret</em></h3>' +
        '<p>Choisissez un rituel\u202f: on réunit les trois soins dans une trousse de lin lavé, avec une carte illustrée.</p>' +
        '<a class="btn btn--light" href="index.html#rituels">Choisir mon rituel</a>' +
        '<p class="promo__small">−10' + NN + '% sur chaque rituel complet</p>' +
      '</div></article>';
  }

  function render() {
    var list = O.PRODUCTS.filter(function (p) { return matches(p); });
    list.sort(function (a, b) {
      if (sort === 'asc') return minPrice(a) - minPrice(b);
      if (sort === 'desc') return minPrice(b) - minPrice(a);
      if (sort === 'new') return a.added < b.added ? 1 : -1;
      return a.popularity - b.popularity;
    });
    var html = list.map(function (p, i) { return O.card(p, { delay: Math.min(i, 6) * 70 }); });
    var narrow = mq.matches, at = narrow ? 4 : 3;
    if (list.length >= at) html.splice(at, 0, promoCard());
    if (list.length) {
      var rem = narrow ? 0 : html.length % 3;
      html.push('<aside class="card card--help" data-reveal style="--span:' + (rem ? 3 - rem : 3) + '">' +
        '<p class="eyebrow"><span class="eyebrow__dot"></span>Diagnostic</p>' +
        '<p class="help__title">Vous hésitez entre <em>deux soins</em>' + NN + '?</p>' +
        '<p>Trois questions, et nous vous proposons un rituel complet, avec −10' + NN + '% sur les trois soins.</p>' +
        '<ul class="help__rituals" aria-label="Ou choisir par moment">' +
        '<li><a class="need need--rose" href="collection.html?moment=Matin"><span class="need__dot"></span>Matin<small>4' + NN + 'min</small></a></li>' +
        '<li><a class="need need--sand" href="collection.html?moment=Soir"><span class="need__dot"></span>Soir<small>6' + NN + 'min</small></a></li>' +
        '<li><a class="need need--water" href="collection.html?moment=Apr%C3%A8s-bain"><span class="need__dot"></span>Après-bain<small>3' + NN + 'min</small></a></li></ul>' +
        '<a class="btn btn--primary" href="index.html#diagnostic">Faire le diagnostic</a></aside>');
    }
    if (!list.length) {
      html = ['<div class="empty-grid"><svg viewBox="0 0 120 90" aria-hidden="true"><path d="M60 14c10 13 20 24 20 35a20 20 0 0 1-40 0c0-11 10-22 20-35z"/><path d="M28 80c12-4 52-4 64 0"/></svg>' +
        '<h2>Aucun soin ne coche toutes ces cases.</h2><p>Retirez un filtre, ou laissez le diagnostic choisir pour vous.</p>' +
        '<div class="empty-grid__ctas"><button type="button" class="btn btn--primary" data-clear>Effacer les filtres</button><a class="link-wave" href="index.html#diagnostic">Faire le diagnostic' + O.waveSvg() + '</a></div></div>'];
    }
    grid.innerHTML = html.join('');
    var n = list.length;
    countEl.textContent = n + ' ' + (n > 1 ? 'références' : 'référence');
    applyBtn.textContent = n ? 'Voir ' + n + ' ' + (n > 1 ? 'résultats' : 'résultat') : 'Aucun résultat';
    var ac = activeCount();
    badge.textContent = ac; badge.hidden = !ac;
    renderChips(); renderActive(); renderGroups();
    O.reveal();
  }

  function renderChips() {
    var g = GROUPS[0];
    chipsEl.innerHTML = '<li><button type="button" class="chip" aria-pressed="' + (!state.besoin.length) + '" data-need="">Tout voir</button></li>' +
      g.opts.map(function (o) {
        var on = state.besoin.indexOf(o) >= 0;
        return '<li><button type="button" class="chip" aria-pressed="' + on + '" data-need="' + o + '">' + o + ' <span class="chip__n">' + countFor(g, o) + '</span></button></li>';
      }).join('');
  }
  function renderActive() {
    var items = [];
    GROUPS.forEach(function (g) { state[g.key].forEach(function (v) { items.push({ g: g.key, v: v, label: g.labels ? g.labels[v] : v }); }); });
    activeEl.hidden = !items.length;
    activeEl.innerHTML = items.map(function (it) {
      return '<button type="button" class="active-chip" data-unset="' + it.g + '" data-val="' + it.v + '">' + it.label + O.I.close + '<span class="sr-only"> · retirer ce filtre</span></button>';
    }).join('') + (items.length ? '<button type="button" class="link-plain" data-clear>Tout effacer</button>' : '');
  }
  function renderGroups() {
    var focusedId = document.activeElement && document.activeElement.id;
    groupsEl.innerHTML = GROUPS.map(function (g) {
      return '<fieldset class="fgroup"><legend>' + g.label + '</legend><div class="fgroup__opts">' +
        g.opts.map(function (o) {
          var id = 'f-' + g.key + '-' + o.replace(/[^a-z0-9]/gi, '');
          var c = countFor(g, o), on = state[g.key].indexOf(o) >= 0;
          return '<label class="pill-opt pill-opt--check' + (!c && !on ? ' is-disabled' : '') + '" for="' + id + '"><input type="checkbox" id="' + id + '" data-group="' + g.key + '" value="' + o + '"' + (on ? ' checked' : '') + (!c && !on ? ' disabled' : '') + '>' +
            '<span>' + (g.labels ? g.labels[o] : o) + ' <span class="chip__n">' + c + '</span></span></label>';
        }).join('') + '</div></fieldset>';
    }).join('');
    if (focusedId) { var f = document.getElementById(focusedId); if (f) f.focus(); }
  }

  function toggle(group, val, force) {
    var arr = state[group], i = arr.indexOf(val);
    var on = force !== undefined ? force : i < 0;
    if (on && i < 0) arr.push(val);
    if (!on && i >= 0) arr.splice(i, 1);
    render();
  }

  document.addEventListener('click', function (e) {
    var t;
    if ((t = e.target.closest('[data-need]'))) {
      var v = t.getAttribute('data-need');
      if (!v) state.besoin = []; else if (state.besoin.indexOf(v) >= 0) state.besoin = state.besoin.filter(function (x) { return x !== v; }); else state.besoin.push(v);
      render();
      var again = chipsEl.querySelector('[data-need="' + v + '"]'); if (again) again.focus();
      return;
    }
    if ((t = e.target.closest('[data-unset]'))) {
      toggle(t.getAttribute('data-unset'), t.getAttribute('data-val'), false);
      var nx = activeEl.querySelector('.active-chip') || $('[data-filter-open]'); nx.focus();
      return;
    }
    if (e.target.closest('[data-clear]')) {
      GROUPS.forEach(function (g) { state[g.key] = []; }); render();
      if (!drawer.classList.contains('is-open')) $('[data-filter-open]').focus();
      return;
    }
    if ((t = e.target.closest('[data-filter-open]'))) { O.Overlay.open(drawer, { returnFocus: t }); return; }
    if (e.target.closest('[data-filter-apply]')) { O.Overlay.close(drawer); }
  });
  groupsEl.addEventListener('change', function (e) {
    var cb = e.target; if (!cb.matches('input[type="checkbox"]')) return;
    toggle(cb.getAttribute('data-group'), cb.value, cb.checked);
  });
  $('[data-sort]').addEventListener('change', function (e) { sort = e.target.value; render(); });

  if (mq.addEventListener) mq.addEventListener('change', render);
  render();
})();
