/* CRAN/ · collection : filtres (catégorie, taille, en stock), tri cyclique, vue grille/liste */
(function () {
  'use strict';
  var C = window.CRAN, $ = C.$, $$ = C.$$, S = C.settings;
  var root = $('#coll'); if (!root) return;

  var params = new URLSearchParams(location.search);
  var state = {
    cat: (params.get('cat') || 'TOUT').toUpperCase(),
    size: params.get('taille') || null,
    stock: params.get('stock') === '1',
    sort: 0,
    view: params.get('vue') === 'liste' ? 'liste' : 'grille'
  };
  var SORTS = [
    { k: 'ORDRE DU DROP', fn: function (a, b) { return a._i - b._i; } },
    { k: 'PRIX ↑', fn: function (a, b) { return a.price - b.price; } },
    { k: 'PRIX ↓', fn: function (a, b) { return b.price - a.price; } },
    { k: 'STOCK ↓', fn: function (a, b) { return stockOf(b) - stockOf(a); } }
  ];
  var all = C.products.map(function (p, i) { p._i = i; return p; });
  var arch = C.archive.map(function (p, i) { p._i = 100 + i; return p; });

  function stockOf(p) { return p.drop ? 0 : C.stockTotal(p); }
  function inStockForSize(p, s) { return !p.drop && p.sizes.indexOf(s) > -1 && C.stockLeft(p.handle, s) > 0; }

  /* Boutons de taille : seulement celles que le drop sert encore. Le filtre teste le stock,
     une taille déjà écoulée ne mènerait qu'à une liste vide. */
  var ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL', '28', '30', '32', '34', '36', 'TU', '39-42', '43-46'].filter(function (s) {
    return C.products.some(function (p) { return (p.stock[s] || 0) > 0; });
  });
  var sizeWrap = $('#f-sizes');
  sizeWrap.innerHTML = ORDER.map(function (s) {
    return '<button type="button" class="tb-btn" data-fsize="' + s + '" aria-pressed="false">' + s + '</button>';
  }).join('');

  function filter(list) {
    return list.filter(function (p) {
      if (state.cat !== 'TOUT' && p.cat !== state.cat) return false;
      if (state.size && p.drop) return false;            // le filtre taille vérifie le stock : l'archive n'en a plus
      if (state.size && !inStockForSize(p, state.size)) return false;
      if (state.stock && stockOf(p) <= 0) return false;
      return true;
    }).sort(SORTS[state.sort].fn);
  }

  function rowHTML(p) {
    var gone = !!p.drop, st = stockOf(p);
    var href = gone ? null : 'produit.html?p=' + p.handle;
    var cell = function (inner, cls) { return href ? '<a href="' + href + '" tabindex="-1" class="' + (cls || '') + '">' + inner + '</a>' : '<span class="' + (cls || '') + '">' + inner + '</span>'; };
    return '<tr class="' + (gone ? 'is-gone' : '') + '" data-img="' + (p.img || '') + '" data-pos="' + (p.handle === 'veste-nuit' ? '50% 40%' : '') + '">' +
      '<td class="m-col">' + cell('<span class="meta">' + (gone ? 'D' + p.drop : p.n) + '</span>') + '</td>' +
      '<td>' + (href ? '<a href="' + href + '"><span class="lt-name">' + C.esc(p.name) + '</span></a>' : '<span><span class="lt-name">' + C.esc(p.name) + '</span></span>') + '</td>' +
      '<td class="m-col">' + cell(p.material) + '</td>' +
      '<td>' + cell(C.price(p.price), 'num tnum') + '</td>' +
      '<td>' + cell(gone ? 'ÉPUISÉ' : C.pad(st, 3) + '/' + S.dropSize, 'num tnum') + '</td></tr>';
  }

  /* Cellule de complément : la grille visible ne laisse jamais de trou */
  var desk = window.matchMedia('(min-width: 1024px)');
  function filler(n) {
    var per = desk.matches ? 4 : 2, rest = (per - n % per) % per;
    if (!rest) return '';
    return '<a class="filler" href="index.html#acces" style="grid-column: span ' + rest * 2 + '"><span class="meta">PROCHAIN · SAM. 19 H, HEURE DE PARIS</span><span class="typo-art">DROP 05<br><em>BIENTÔT.</em></span><span class="meta">ACCÈS ANTICIPÉ · LE LIEN 1 H AVANT →</span></a>';
  }
  var lastDesk = desk.matches;
  window.addEventListener('resize', function () { if (desk.matches !== lastDesk) { lastDesk = desk.matches; render(); } });
  var firstRender = true;
  function render() {
    var drop = filter(all), old = filter(arch);
    var n = drop.length + old.length;
    $('#f-count').textContent = C.pad(n) + ' RÉSULTAT' + (n > 1 ? 'S' : '');
    $('#f-sort').textContent = 'TRI' + C.NNBSP + ': ' + SORTS[state.sort].k;
    $$('[data-fcat]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.fcat === state.cat)); });
    $$('[data-fsize]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.fsize === state.size)); });
    $('#f-stock').checked = state.stock;
    $$('[data-view]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.view === state.view)); });

    var out = '';
    if (!n) {
      out = '<div class="no-results"><p class="wide">RIEN<span class="signal-txt">.</span></p><p class="up">Aucune pièce ne correspond. Essaie une autre taille ou retire un filtre.</p><button type="button" class="btn" data-reset>TOUT RÉINITIALISER</button></div>';
    } else if (state.view === 'grille') {
      if (drop.length) out += '<div class="group-head"><h2 class="wide">EN LIGNE</h2><span class="meta">' + C.pad(drop.length) + ' PIÈCE' + (drop.length > 1 ? 'S' : '') + ' · DROP 04</span></div><div class="g cards">' + drop.map(function (p) { return C.cardHTML(p, { cls: 'span-2 d-2' }); }).join('') + filler(drop.length) + '</div>';
      if (old.length) out += '<div class="group-head" id="archive"><h2 class="wide">ARCHIVE</h2><span class="meta">DROPS 01-03 · ' + C.pad(old.length) + ' PIÈCE' + (old.length > 1 ? 'S' : '') + ' ARCHIVÉE' + (old.length > 1 ? 'S' : '') + ' · PAS DE RÉASSORT</span></div><div class="g cards">' + old.map(function (p) { return C.cardHTML(p, { cls: 'span-2 d-2' }); }).join('') + '</div>';
    } else {
      out = '<div class="table-scroll"><table class="list-table"><caption class="sr-only">Pièces du drop 04 et archive</caption><thead><tr><th class="m-col" scope="col">N°</th><th scope="col">Nom</th><th class="m-col" scope="col">Matière</th><th scope="col" style="text-align:right">Prix</th><th scope="col" style="text-align:right">Stock</th></tr></thead><tbody>' +
        drop.concat(old).map(rowHTML).join('') + '</tbody></table></div>';
    }
    $('#coll-out').innerHTML = out;
    if (firstRender) { firstRender = false; if (location.hash === '#archive') { var a = $('#archive'); if (a) a.scrollIntoView(); } }
    var q = new URLSearchParams();
    if (state.cat !== 'TOUT') q.set('cat', state.cat.toLowerCase());
    if (state.size) q.set('taille', state.size);
    if (state.stock) q.set('stock', '1');
    if (state.view === 'liste') q.set('vue', 'liste');
    var qs = q.toString();
    try { history.replaceState(null, '', location.pathname + (qs ? '?' + qs : '') + location.hash); } catch (e) {}
  }

  root.addEventListener('click', function (e) {
    var t = e.target;
    var b;
    if ((b = t.closest('[data-fcat]'))) { state.cat = b.dataset.fcat; render(); }
    else if ((b = t.closest('[data-fsize]'))) { state.size = state.size === b.dataset.fsize ? null : b.dataset.fsize; render(); }
    else if (t.closest('#f-sort')) { state.sort = (state.sort + 1) % SORTS.length; render(); }
    else if ((b = t.closest('[data-view]'))) { state.view = b.dataset.view; render(); }
    else if (t.closest('[data-reset]')) { state = { cat: 'TOUT', size: null, stock: false, sort: 0, view: state.view }; render(); var f = $('[data-fcat="TOUT"]'); if (f) f.focus(); }
  });
  $('#f-stock').addEventListener('change', function (e) { state.stock = e.target.checked; render(); });
  document.addEventListener('cart:change', function () {
    // le stock affiché suit le panier ; on évite de re-rendre pendant le retour « ✓ » des boutons
    setTimeout(function () { if (!$('.size.is-done')) render(); }, 1300);
  });

  /* Vignette qui suit le curseur en vue liste (desktop uniquement) */
  var thumb = $('#cursor-thumb');
  if (window.matchMedia('(pointer: fine)').matches && thumb) {
    var img = $('img', thumb), cur = '';
    root.addEventListener('mousemove', function (e) {
      var tr = e.target.closest('.list-table tbody tr');
      if (!tr || !tr.dataset.img) { thumb.hidden = true; return; }
      if (cur !== tr.dataset.img) {
        cur = tr.dataset.img;
        img.src = 'assets/img/' + cur + '-480.webp';
        img.style.objectPosition = tr.dataset.pos || '';
      }
      thumb.hidden = false;
      var x = Math.min(e.clientX + 24, innerWidth - 200), y = Math.min(e.clientY - 60, innerHeight - 260);
      thumb.style.transform = 'translate(' + x + 'px,' + Math.max(8, y) + 'px)';
    });
    root.addEventListener('mouseleave', function () { thumb.hidden = true; });
  }

  // Skeleton bref au premier rendu (imite le chargement de products.json)
  setTimeout(render, 180);
})();
