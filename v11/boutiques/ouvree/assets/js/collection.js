/* Ouvrée, collection : filtres, cartes, état vide */
(function (w, d) {
  'use strict';
  var O = w.Ouvree;
  var grid = d.getElementById('coll-grid');
  var countEl = d.getElementById('coll-count');
  if (!grid) return;
  var params = new URLSearchParams(w.location.search);
  var state = { room: params.get('piece') || params.get('room') || 'all', matter: params.get('matiere') || 'all', sort: params.get('tri') || 'featured' };

  function card(p) {
    var hover = null; /* les dessins se suffisent : pas de seconde image au survol */
    var badge = p.unique ? '<span class="badge">Pièce unique</span>' : '';
    return '<article class="card"><a href="produit.html?p=' + p.handle + '">' +
      '<div class="card__media">' + badge +
      O.picture(p.img, { w: 800, sizes: '(min-width:900px) 30vw, 50vw', alt: p.name, cls: 'img-a' }) +
      (hover ? O.picture(hover, { w: 800, sizes: '(min-width:900px) 30vw, 50vw', alt: '', cls: 'img-b' }) : '') +
      '</div><p class="card__name">' + O.esc(p.name) + '</p><p>' + O.esc(p.tagline) + '</p><p class="price">' + O.money(p.price) + '</p></a></article>';
  }

  function render() {
    var list = O.DATA.PRODUCTS.filter(function (p) {
      return (state.room === 'all' || p.room === state.room) && (state.matter === 'all' || p.matter === state.matter);
    }).slice();
    if (state.sort === 'price-asc') list.sort(function (a, b) { return a.price - b.price; });
    else if (state.sort === 'price-desc') list.sort(function (a, b) { return b.price - a.price; });
    else if (state.sort === 'name') list.sort(function (a, b) { return a.name.localeCompare(b.name, 'fr'); });
    if (countEl) countEl.textContent = list.length + ' pièce' + (list.length > 1 ? 's' : '');
    if (!list.length) {
      grid.innerHTML = '<div class="card-empty"><p>Aucune pièce pour ce filtre.</p><p><button type="button" class="btn btn--ghost" data-reset>Réinitialiser</button></p></div>';
    } else grid.innerHTML = list.map(card).join('');
    d.querySelectorAll('[data-filter]').forEach(function (b) {
      var k = b.getAttribute('data-filter'), v = b.getAttribute('data-value');
      b.classList.toggle('is-on', state[k] === v);
      b.setAttribute('aria-pressed', state[k] === v ? 'true' : 'false');
    });
  }
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-filter]');
    var r = e.target.closest('[data-reset]');
    if (b) { state[b.getAttribute('data-filter')] = b.getAttribute('data-value'); render(); }
    if (r) { state.room = 'all'; state.matter = 'all'; render(); }
  });
  var sortEl = d.getElementById('coll-sort');
  if (sortEl) {
    sortEl.value = state.sort;
    sortEl.addEventListener('change', function () { state.sort = sortEl.value; render(); });
  }
  render();
})(window, document);
