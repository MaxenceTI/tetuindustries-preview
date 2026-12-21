/* Gazouille, collection : filtres en chips, tri, synchronisation d'URL, tuile éditoriale */
(function () {
  'use strict';
  var GZ = window.GZ, A = window.GZapp, $ = A.$, $$ = A.$$, esc = A.esc;
  var grid = $('#grid'); if (!grid) return;

  var FORMAT = { pack: 'Pack de canettes', decouverte: 'Pack découverte', box: 'Box à composer', abonnement: 'Dispo en abonnement' };
  var PRICE = { lt20: 'Moins de 20 €', '20-30': '20 à 30 €', gt30: 'Plus de 30 €' };
  var state = { gout: [], format: [], cafeine: '', prix: '', tri: 'aimes' };

  // lecture de l'URL (?gout=framboise,yuzu&format=pack&cafeine=non&prix=lt20&tri=prix)
  var q = new URLSearchParams(location.search);
  ['gout', 'format'].forEach(function (k) { if (q.get(k)) state[k] = q.get(k).split(',').filter(Boolean); });
  ['cafeine', 'prix', 'tri'].forEach(function (k) { if (q.get(k)) state[k] = q.get(k); });

  function priceFrom(p) { return Math.min.apply(null, p.packs.map(function (x) { return x.price; })); }
  function perCan(p) { return Math.min.apply(null, p.packs.map(function (x) { return x.price / x.cans; })); }
  function formatOf(p) { return p.type === 'flavor' ? 'pack' : p.type === 'bundle' ? 'decouverte' : 'box'; }

  function matches(p) {
    if (state.gout.length) {
      if (p.type === 'flavor' && state.gout.indexOf(p.handle) < 0) return false;
    }
    if (state.format.length) {
      var ok = state.format.some(function (f) { return f === 'abonnement' ? p.subscription : formatOf(p) === f; });
      if (!ok) return false;
    }
    if (state.cafeine === 'oui' && !p.caffeine) return false;
    if (state.cafeine === 'non' && (p.caffeine && p.type === 'flavor')) return false;
    if (state.cafeine === 'non' && p.type === 'bundle') return false;
    var pr = priceFrom(p);
    if (state.prix === 'lt20' && pr >= 2000) return false;
    if (state.prix === '20-30' && (pr < 2000 || pr > 3000)) return false;
    if (state.prix === 'gt30' && pr <= 3000 && !p.packs.some(function (x) { return x.price > 3000; })) return false;
    return true;
  }
  function sorted(list) {
    var l = list.slice();
    if (state.tri === 'prix') l.sort(function (a, b) { return perCan(a) - perCan(b); });
    else if (state.tri === 'new') l.sort(function (a, b) { return b.added.localeCompare(a.added); });
    else l.sort(function (a, b) { return b.popularity - a.popularity; });
    return l;
  }

  /* --- construction des filtres --- */
  var filters = $('#filters');
  function chip(group, value, label, type, extra) {
    var id = 'f-' + group + '-' + value;
    var checked = Array.isArray(state[group]) ? state[group].indexOf(value) >= 0 : state[group] === value;
    return '<input class="sr-only" type="' + type + '" name="' + group + '" id="' + id + '" value="' + value + '"' + (checked ? ' checked' : '') + '>' +
      '<label class="chip' + (extra ? ' ' + extra.cls : '') + '" for="' + id + '"' + (extra && extra.style ? ' style="' + extra.style + '"' : '') + '>' +
      (extra && extra.dot ? '<span class="dot" aria-hidden="true"></span>' : '') + esc(label) + '</label>';
  }
  filters.innerHTML =
    '<fieldset class="fgroup"><legend>Goût</legend><div class="fgroup__chips">' +
      GZ.flavors.map(function (f) { return chip('gout', f.handle, f.short, 'checkbox', { cls: 'chip--flavor', style: '--c:' + f.color, dot: true }); }).join('') + '</div></fieldset>' +
    '<fieldset class="fgroup"><legend>Format</legend><div class="fgroup__chips">' +
      Object.keys(FORMAT).map(function (k) { return chip('format', k, FORMAT[k], 'checkbox'); }).join('') + '</div></fieldset>' +
    '<fieldset class="fgroup"><legend>Caféine</legend><div class="fgroup__chips">' +
      chip('cafeine', '', 'Peu importe', 'radio') + chip('cafeine', 'non', 'Sans', 'radio') + chip('cafeine', 'oui', 'Avec', 'radio') + '</div></fieldset>' +
    '<fieldset class="fgroup"><legend>Prix</legend><div class="fgroup__chips">' +
      chip('prix', '', 'Tous', 'radio') + Object.keys(PRICE).map(function (k) { return chip('prix', k, PRICE[k], 'radio'); }).join('') + '</div></fieldset>';

  var sortSel = $('#sort'); sortSel.value = state.tri;

  filters.addEventListener('change', function (e) {
    var t = e.target, g = t.name;
    if (Array.isArray(state[g])) state[g] = $$('input[name="' + g + '"]:checked', filters).map(function (x) { return x.value; });
    else state[g] = t.value;
    render(true);
  });
  sortSel.addEventListener('change', function () { state.tri = sortSel.value; render(true); });
  $('#filters-toggle').addEventListener('click', function () {
    var b = this, open = b.getAttribute('aria-expanded') !== 'true';
    b.setAttribute('aria-expanded', String(open)); filters.classList.toggle('is-open', open);
  });
  document.addEventListener('click', function (e) {
    var rm = e.target.closest('[data-rm]');
    if (rm) {
      var g = rm.dataset.rm, v = rm.dataset.v;
      if (g === 'all') state = { gout: [], format: [], cafeine: '', prix: '', tri: state.tri };
      else if (Array.isArray(state[g])) state[g] = state[g].filter(function (x) { return x !== v; });
      else state[g] = '';
      syncInputs(); render(true);
      var first = $('#filters input'); if (g === 'all' && first) first.focus();
    }
  });
  function syncInputs() {
    $$('input', filters).forEach(function (i) {
      var s = state[i.name]; i.checked = Array.isArray(s) ? s.indexOf(i.value) >= 0 : s === i.value;
    });
  }
  function activeCount() { return state.gout.length + state.format.length + (state.cafeine ? 1 : 0) + (state.prix ? 1 : 0); }

  /* --- rendu --- */
  var header = $('.coll-hero'), title = $('#coll-title'), sub = $('#coll-sub'), live = $('#coll-live'), actives = $('#actives');
  function promoTile() {
    var d = GZ.get('decouverte');
    return '<article class="promo" data-reveal style="--pb:' + d.photoBg + '">' +
      '<div class="promo__media">' + A.picture(d.image, { sizes: '(min-width: 1024px) 30vw, 90vw', alt: 'Le pack découverte\u00a0: une box en carton et quatre canettes colorées' }) + '</div>' +
      '<div class="promo__body"><p class="eyebrow">Pour commencer</p><h3 class="promo__title">Pas sûr\u202f? Le pack découverte.</h3>' +
      '<p>2 canettes de chaque goût, 8 au total. Le meilleur moyen de trouver ta préférée.</p>' +
      '<p class="promo__price">19 € <span class="muted">· 2,38 €/canette</span></p>' +
      '<div class="promo__cta"><button type="button" class="btn btn--sm btn--ink" data-add data-handle="decouverte">' + A.icon('plus') + 'Ajouter</button><a class="link" href="produit.html?p=decouverte">Voir le détail</a></div></div></article>';
  }
  function render(push) {
    var list = sorted(GZ.products.filter(matches));
    // en-tête coloré selon le filtre actif
    var one = state.gout.length === 1 ? GZ.get(state.gout[0]) : null;
    header.style.setProperty('--bg', one ? one.color : '#FFD23F');
    title.textContent = one ? one.name : state.gout.length > 1 ? state.gout.map(function (h) { return GZ.get(h).short; }).join(' + ') : 'Tous nos goûts';
    sub.textContent = one ? one.tagline : 'Quatre goûts, 4 g de sucre max par canette, zéro édulcorant. En pack, en box ou en abonnement.';
    var promo = list.length >= 3 && !state.format.length && !state.cafeine && !state.prix && list.some(function (p) { return p.handle === 'decouverte'; });
    // la tuile éditoriale remplace la carte « Pack découverte » pour éviter le doublon
    var html = list.filter(function (p) { return !promo || p.handle !== 'decouverte'; }).map(function (p) { return A.cardHTML(p, { sizes: '(min-width: 1024px) 30vw, 50vw' }); });
    if (promo) html.splice(2, 0, promoTile());
    if (!list.length) {
      grid.innerHTML = '<div class="no-results"><p class="no-results__title">Pschhh… rien ne coche toutes ces cases.</p><p>Essaie d’enlever un filtre, ou laisse-toi tenter par le pack découverte.</p><button type="button" class="btn" data-rm="all">Tout effacer</button></div>';
    } else grid.innerHTML = html.join('');
    $$('.card', grid).forEach(function (c, i) { c.setAttribute('data-reveal', ''); c.style.setProperty('--i', i % 3); });
    live.textContent = list.length + ' produit' + (list.length > 1 ? 's' : '');
    $('#filters-count').textContent = activeCount() ? '(' + activeCount() + ')' : '';
    // chips actives
    var a = [];
    state.gout.forEach(function (h) { a.push(['gout', h, GZ.get(h).short]); });
    state.format.forEach(function (f) { a.push(['format', f, FORMAT[f]]); });
    if (state.cafeine) a.push(['cafeine', state.cafeine, state.cafeine === 'oui' ? 'Avec caféine' : 'Sans caféine']);
    if (state.prix) a.push(['prix', state.prix, PRICE[state.prix]]);
    actives.innerHTML = a.length ? a.map(function (x) { return '<button type="button" class="chip chip--active" data-rm="' + x[0] + '" data-v="' + x[1] + '">' + esc(x[2]) + A.icon('close') + '<span class="sr-only">Retirer le filtre</span></button>'; }).join('') + '<button type="button" class="link-btn" data-rm="all">Tout effacer</button>' : '';
    if (push && history.replaceState) {
      var u = new URLSearchParams();
      if (state.gout.length) u.set('gout', state.gout.join(','));
      if (state.format.length) u.set('format', state.format.join(','));
      if (state.cafeine) u.set('cafeine', state.cafeine);
      if (state.prix) u.set('prix', state.prix);
      if (state.tri !== 'aimes') u.set('tri', state.tri);
      try { history.replaceState(null, '', location.pathname + (u.toString() ? '?' + u : '')); } catch (e) { /* file:// strict */ }
    }
    A.typo(document.querySelector('main'));
    A.reveal(grid);
  }
  render(false);
})();
