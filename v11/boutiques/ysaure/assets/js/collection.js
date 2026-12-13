/* YSAURE · collection : filtres, tri, grille 2/3 colonnes, ajout rapide */
(function () {
  'use strict';
  var Y = window.YS, $ = Y.$, $$ = Y.$$, D = Y.D;
  var ALL = D.products;
  var TYPES = [['bague', 'Bagues'], ['oreilles', 'Boucles d’oreilles'], ['cou', 'Colliers'], ['poignet', 'Bracelets'], ['ecrin', 'Écrins']];
  var METALS = ['Or jaune', 'Or rose', 'Or blanc'];
  var STONES = [['sans', 'Sans pierre'], ['perle', 'Perle de Tahiti']];
  var prices = ALL.map(Y.minPrice), PMIN = Math.floor(Math.min.apply(null, prices) / 1000) * 10, PMAX = Math.ceil(Math.max.apply(null, prices) / 1000) * 10; // en euros

  var params = new URLSearchParams(location.search);
  var state = {
    types: params.get('type') ? params.get('type').split(',') : [],
    metals: params.get('metal') ? params.get('metal').split(',') : [],
    stones: params.get('pierre') ? params.get('pierre').split(',') : [],
    pmin: +params.get('min') || PMIN, pmax: +params.get('max') || PMAX,
    sort: params.get('tri') || 'rank',
    cols: +(Y.store.get('tetu:cols:ysaure', 3)) === 2 ? 2 : 3
  };

  function metalsOf(p) { var o = p.options.filter(function (x) { return x.type === 'metal'; })[0]; return o ? o.values : []; }
  function match(p, s, skip) {
    s = s || state;
    if (skip !== 'types' && s.types.length && s.types.indexOf(p.type) === -1) return false;
    if (skip !== 'metals' && s.metals.length && !metalsOf(p).some(function (m) { return s.metals.indexOf(m) > -1; })) return false;
    if (skip !== 'stones' && s.stones.length && s.stones.indexOf(p.stone) === -1) return false;
    var pr = Y.minPrice(p) / 100;
    if (skip !== 'price' && (pr < s.pmin || pr > s.pmax)) return false;
    return true;
  }
  function results() {
    var r = ALL.filter(function (p) { return match(p); });
    var by = {
      rank: function (a, b) { return a.rank - b.rank; },
      asc: function (a, b) { return Y.minPrice(a) - Y.minPrice(b); },
      desc: function (a, b) { return Y.minPrice(b) - Y.minPrice(a); },
      'new': function (a, b) { return b.added < a.added ? -1 : 1; }
    }[state.sort] || function () { return 0; };
    return r.sort(by);
  }
  function plural(n) { return n + (n > 1 ? ' pièces' : ' pièce'); }

  /* ---------- panneau de filtres ---------- */
  function buildFilters() {
    $('#f-type').innerHTML = TYPES.map(function (t) {
      return '<label class="f-opt"><span><input type="checkbox" name="type" value="' + t[0] + '"' + (state.types.indexOf(t[0]) > -1 ? ' checked' : '') + '> ' + t[1] + '</span><small data-count-type="' + t[0] + '"></small></label>';
    }).join('');
    $('#f-metal').innerHTML = METALS.map(function (m) {
      return '<button type="button" class="swatch" data-metal="' + m + '" aria-pressed="' + (state.metals.indexOf(m) > -1) + '"><span class="dot ' + Y.metalClass(m) + '" aria-hidden="true"></span>' + m + '</button>';
    }).join('');
    $('#f-stone').innerHTML = STONES.map(function (t) {
      return '<label class="f-opt"><span><input type="checkbox" name="stone" value="' + t[0] + '"' + (state.stones.indexOf(t[0]) > -1 ? ' checked' : '') + '> ' + t[1] + '</span><small data-count-stone="' + t[0] + '"></small></label>';
    }).join('');
    ['#f-pmin', '#f-pmax'].forEach(function (s) { var i = $(s); i.min = PMIN; i.max = PMAX; i.step = 10; });
    $('#f-pmin').value = state.pmin; $('#f-pmax').value = state.pmax;
    $('#sort').value = state.sort;
  }
  function syncFilterUI() {
    // compteurs à facettes (en tenant compte des autres filtres)
    TYPES.forEach(function (t) { var n = ALL.filter(function (p) { return p.type === t[0] && match(p, state, 'types'); }).length; var el = $('[data-count-type="' + t[0] + '"]'); el.textContent = n; el.parentElement.classList.toggle('is-off', !n); });
    STONES.forEach(function (t) { var n = ALL.filter(function (p) { return p.stone === t[0] && match(p, state, 'stones'); }).length; var el = $('[data-count-stone="' + t[0] + '"]'); el.textContent = n; el.parentElement.classList.toggle('is-off', !n); });
    $$('#f-metal .swatch').forEach(function (b) { b.setAttribute('aria-pressed', state.metals.indexOf(b.dataset.metal) > -1); });
    var a = state.pmin, b = state.pmax;
    $('#f-pmin-v').textContent = Y.money(a * 100); $('#f-pmax-v').textContent = Y.money(b * 100);
    $('#f-pmin').setAttribute('aria-valuetext', Y.money(a * 100)); $('#f-pmax').setAttribute('aria-valuetext', Y.money(b * 100));
    var f = $('#f-fill'); f.style.left = ((a - PMIN) / (PMAX - PMIN) * 100) + '%'; f.style.right = (100 - (b - PMIN) / (PMAX - PMIN) * 100) + '%';
    var n = results().length;
    $('#f-apply').textContent = n ? 'Voir ' + plural(n) : 'Aucune pièce';
  }
  function activeChips() {
    var c = [];
    state.types.forEach(function (t) { c.push({ k: 'types', v: t, l: TYPES.filter(function (x) { return x[0] === t; })[0][1] }); });
    state.metals.forEach(function (m) { c.push({ k: 'metals', v: m, l: m }); });
    state.stones.forEach(function (s) { c.push({ k: 'stones', v: s, l: STONES.filter(function (x) { return x[0] === s; })[0][1] }); });
    if (state.pmin !== PMIN || state.pmax !== PMAX) c.push({ k: 'price', v: '', l: Y.money(state.pmin * 100) + ' – ' + Y.money(state.pmax * 100) });
    return c;
  }
  function renderChips() {
    var c = activeChips(), el = $('#chips'), badge = $('#f-badge');
    el.innerHTML = c.map(function (x) { return '<button type="button" class="chip" data-k="' + x.k + '" data-v="' + x.v + '">' + x.l + Y.ICON.xs + '<span class="sr-only"> · retirer ce filtre</span></button>'; }).join('') +
      (c.length > 1 ? '<button type="button" class="text-btn" data-clear>Tout effacer</button>' : '');
    badge.hidden = !c.length; badge.textContent = c.length;
  }

  /* ---------- grille ---------- */
  var grid = $('#plp-grid'), firstRender = true;
  function colsNow() { return getComputedStyle(grid).gridTemplateColumns.split(' ').length; }
  function editorial() {
    return '<aside class="editorial on-oxblood" aria-label="L’atelier">' +
      '<div class="editorial__media reveal-img">' + Y.imgTag({ base: 'atelier-crop', widths: [800, 1152], ratio: [1152, 560], alt: 'Chevalière en cours de limage sur l’établi de l’atelier', sizes: '(max-width: 960px) 100vw, 50vw' }) + '</div>' +
      '<blockquote><p class="lines"><span class="ln"><span>«&#8239;On ne polit pas</span></span><span class="ln"><span>les traces du marteau&#8239;:</span></span><span class="ln"><span>ce sont <em>elles</em> qu’on achète.&#8239;»</span></span></p>' +
      '<footer class="label">Mathilde, orfèvre à l’atelier</footer></blockquote></aside>';
  }
  function filler(span) {
    return '<aside class="card filler on-emerald" style="grid-column: span ' + span + '"><div class="card__media" style="display:grid;place-items:center;padding:12%;text-align:center">' +
      '<div style="display:grid;gap:18px;justify-items:center;max-width:22em"><p class="label muted">Sur mesure</p><p class="h3">Une taille hors gamme, une <em>gravure</em> longue&#8239;?</p>' +
      '<p class="muted" style="font-size:15px">L’atelier reçoit sur rendez-vous, du mardi au samedi.</p><a class="link" href="index.html#rdv">Prendre rendez-vous ' + Y.ICON.arrow + '</a></div></div></aside>';
  }
  function render() {
    var r = results(), cols = colsNow(); render.cols = cols;
    var html = '', n = r.length;
    r.forEach(function (p, i) {
      html += Y.cardHTML(p, { uid: 'c', sizes: state.cols === 3 ? '(max-width: 960px) 50vw, 30vw' : '(max-width: 960px) 50vw, 45vw', meta: p.typeLabel + (p.css ? ' · cuir tanné végétal' : ' · or 18&nbsp;k recyclé') });
      if (i === 5 && n > 6) html += editorial();
    });
    var trailing = n > 6 ? (n - 6) % cols : n % cols;
    if (n && trailing) html += filler(cols - trailing);
    if (!n) html = '<div class="empty-state"><p class="h3">Aucune pièce ne correspond.</p><p>Élargissez la fourchette de prix ou retirez un filtre&#8239;: la collection ne compte que sept pièces, toutes fabriquées à la demande.</p><button type="button" class="btn btn--ghost" data-clear>Effacer les filtres</button></div>';
    grid.innerHTML = html;
    grid.setAttribute('aria-busy', 'false');
    Y.initQuick(grid); Y.observeReveals(grid);
    $('#plp-count').textContent = n === ALL.length ? plural(n) : plural(n) + ' sur ' + ALL.length;
    renderChips(); syncFilterUI(); writeURL(); setTitle();
  }
  function rerender() {
    if (Y.reduce.matches) { render(); return; }
    grid.classList.add('is-busy');
    clearTimeout(rerender.t); rerender.t = setTimeout(function () { render(); grid.classList.remove('is-busy'); }, 260);
  }
  function syncPills() {
    Y.$$('.cat-pills a').forEach(function (a) { var on = state.types.length === 1 && state.types[0] === a.dataset.type; a.classList.toggle('is-on', on); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  }
  function setTitle() {
    syncPills();
    var t = { bague: ['Les <em>bagues</em>', 'Bagues'], oreilles: ['Les <em>oreilles</em>', 'Boucles d’oreilles'], cou: ['Les <em>colliers</em>', 'Colliers'], poignet: ['Les <em>bracelets</em>', 'Bracelets'], ecrin: ['Les <em>écrins</em>', 'Écrins'] };
    var h = $('#plp-title .ln > span'), cur = $('#crumb-cur');
    if (state.types.length === 1 && t[state.types[0]]) { h.innerHTML = t[state.types[0]][0]; cur.textContent = t[state.types[0]][1]; document.title = t[state.types[0]][1] + ' · Ysaure, joaillerie fine'; }
    else { h.innerHTML = 'La <em>collection</em>'; cur.textContent = 'Collection'; document.title = 'La collection · Ysaure, joaillerie fine'; }
  }
  function writeURL() {
    var p = new URLSearchParams();
    if (state.types.length) p.set('type', state.types.join(','));
    if (state.metals.length) p.set('metal', state.metals.join(','));
    if (state.stones.length) p.set('pierre', state.stones.join(','));
    if (state.pmin !== PMIN) p.set('min', state.pmin);
    if (state.pmax !== PMAX) p.set('max', state.pmax);
    if (state.sort !== 'rank') p.set('tri', state.sort);
    var q = p.toString();
    try { history.replaceState(null, '', location.pathname + (q ? '?' + q : '')); } catch (e) {}
  }
  function setCols(n) {
    state.cols = n; Y.store.set('tetu:cols:ysaure', n);
    grid.classList.toggle('is-3', n === 3);
    $$('.view-toggle button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.cols === n); });
    render();
  }
  function clearAll() { state.types = []; state.metals = []; state.stones = []; state.pmin = PMIN; state.pmax = PMAX; buildFilters(); rerender(); }

  /* ---------- évènements ---------- */
  $('#filters').addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'type' || t.name === 'stone') {
      var key = t.name === 'type' ? 'types' : 'stones';
      state[key] = $$('#filters input[name="' + t.name + '"]:checked').map(function (i) { return i.value; });
      rerender();
    }
  });
  $('#f-metal').addEventListener('click', function (e) {
    var b = e.target.closest('.swatch'); if (!b) return;
    var m = b.dataset.metal, i = state.metals.indexOf(m);
    if (i > -1) state.metals.splice(i, 1); else state.metals.push(m);
    rerender();
  });
  ['#f-pmin', '#f-pmax'].forEach(function (s) {
    $(s).addEventListener('input', function () {
      var a = +$('#f-pmin').value, b = +$('#f-pmax').value;
      if (a > b - 50) { if (s === '#f-pmin') { a = b - 50; $('#f-pmin').value = a; } else { b = a + 50; $('#f-pmax').value = b; } }
      state.pmin = a; state.pmax = b; syncFilterUI();
    });
    $(s).addEventListener('change', rerender);
  });
  $('#sort').addEventListener('change', function () { state.sort = this.value; rerender(); });
  $$('.view-toggle button').forEach(function (b) { b.addEventListener('click', function () { setCols(+b.dataset.cols); }); });
  $('#f-clear').addEventListener('click', clearAll);
  document.addEventListener('click', function (e) {
    var c = e.target.closest('.chip');
    if (c) {
      var k = c.dataset.k;
      if (k === 'price') { state.pmin = PMIN; state.pmax = PMAX; } else state[k] = state[k].filter(function (v) { return v !== c.dataset.v; });
      buildFilters(); rerender();
      setTimeout(function () { var f = $('#chips .chip') || $('.toolbar__filter'); f.focus(); }, 300);
      return;
    }
    if (e.target.closest('[data-clear]')) { clearAll(); setTimeout(function () { $('.toolbar__filter').focus(); }, 300); }
  });
  var mq = window.matchMedia('(max-width: 960px)'), mq2 = window.matchMedia('(max-width: 640px)');
  var onMq = function () { if (colsNow() !== render.cols) render(); };
  if (mq.addEventListener) { mq.addEventListener('change', onMq); mq2.addEventListener('change', onMq); }

  /* ---------- premier rendu : squelettes, puis cartes ---------- */
  buildFilters();
  grid.classList.toggle('is-3', state.cols === 3);
  $$('.view-toggle button').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.cols === state.cols); });
  var sk = ''; for (var i = 0; i < 4; i++) sk += '<div class="card sk-card" aria-hidden="true"><div class="card__media skeleton"></div><div class="skeleton sk-line"></div><div class="skeleton sk-line"></div></div>';
  grid.innerHTML = sk;
  setTimeout(render, Y.reduce.matches ? 0 : 380);
})();
