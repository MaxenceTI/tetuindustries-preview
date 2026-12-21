/* Gazouille · « Composer ma box » : composant réutilisé sur l'accueil et sur produit.html?p=box */
(function () {
  'use strict';
  var GZ = window.GZ, A = window.GZapp;
  var SIZES = { 12: { id: 'b12', cols: 4, rows: 3 }, 24: { id: 'b24', cols: 6, rows: 4 } };
  var n = 0;

  function mount(el, opts) {
    if (!el) return;
    opts = opts || {}; n++;
    var id = 'cmp' + n;
    var state = { size: opts.size || 12, mode: 'once', mix: {} };
    GZ.flavors.forEach(function (f) { state.mix[f.handle] = 0; });
    var order = []; // ordre de remplissage des cases
    var stampShown = false;

    el.innerHTML =
      '<div class="composer" data-card="box">' +
      '<div class="composer__panel composer__controls">' +
        '<fieldset class="seg" aria-label="Taille de la box"><legend class="sr-only">Taille de la box</legend>' +
          '<input class="sr-only" type="radio" name="' + id + '-size" id="' + id + '-s12" value="12" checked><label for="' + id + '-s12">12 canettes</label>' +
          '<input class="sr-only" type="radio" name="' + id + '-size" id="' + id + '-s24" value="24"><label for="' + id + '-s24">24 canettes <span class="seg__tag">le + malin</span></label>' +
          '<span class="seg__thumb" aria-hidden="true"></span></fieldset>' +
        '<ul class="composer__rows">' + GZ.flavors.map(function (f) {
          return '<li class="crow" style="--c:' + f.color + '" data-h="' + f.handle + '">' +
            '<span class="crow__can" aria-hidden="true">' + A.canSVG(f.color, 'crow__svg') + '</span>' +
            '<span class="crow__txt"><span class="crow__name">' + A.esc(f.name) + '</span><span class="crow__notes">' + A.esc(f.notes[0] + ' · ' + f.notes[1]) + '</span></span>' +
            '<span class="stepper" role="group" aria-label="' + A.esc(f.name) + '">' +
              '<button type="button" data-d="-1" aria-label="Retirer une ' + A.esc(f.name) + '">' + A.icon('minus') + '</button>' +
              '<output data-count aria-live="polite">0</output>' +
              '<button type="button" data-d="1" aria-label="Ajouter une ' + A.esc(f.name) + '">' + A.icon('plus') + '</button></span></li>';
        }).join('') + '</ul>' +
        '<div class="composer__tools"><button type="button" class="link-btn" data-random>' + A.icon('shuffle') + 'Remplir au hasard</button>' +
        '<button type="button" class="link-btn" data-clear>' + A.icon('reset') + 'Vider la box</button></div>' +
      '</div>' +
      '<div class="composer__visual">' +
        '<div class="composer__boxwrap"><div class="composer__box" aria-hidden="true"></div>' +
        '<div class="stamp" aria-hidden="true"><span class="stamp__a">Box pleine</span><span class="stamp__b" data-stamp-save></span></div></div>' +
        '<p class="gauge" aria-live="polite"><span class="gauge__n"><b data-filled>0</b>/<span data-size>12</span></span><span class="gauge__label" data-gauge-label></span></p>' +
      '</div>' +
      '<div class="composer__panel composer__summary">' +
        '<div class="toggle" role="radiogroup" aria-label="Mode d’achat">' +
          '<input class="sr-only" type="radio" data-mode-input name="' + id + '-mode" id="' + id + '-once" value="once" checked><label for="' + id + '-once">Achat unique</label>' +
          '<input class="sr-only" type="radio" data-mode-input name="' + id + '-mode" id="' + id + '-sub" value="sub"><label for="' + id + '-sub">Abonnement <b>-15\u00a0%</b></label>' +
          '<span class="toggle__thumb" aria-hidden="true"></span></div>' +
        '<p class="composer__sub-note" data-sub-note hidden>Livrée toutes les 4 semaines. Tu changes le mix ou tu annules quand tu veux.</p>' +
        '<div class="composer__price"><p class="composer__total"><s data-full hidden></s><span data-total></span></p>' +
        '<p class="composer__unit"><span data-unit></span> <span class="muted">au lieu de 2,48 € la canette en pack de 6</span></p></div>' +
        '<button type="button" class="btn btn--lg btn--block btn--ink" data-box-add disabled><span data-btn-label>Ajouter la box</span></button>' +
        '<p class="composer__hint" data-hint></p>' +
        '<ul class="composer__perks"><li>' + A.icon('truck') + 'Livrée après-demain, offerte dès 39 €</li><li>' + A.icon('repeat') + 'Abonnement sans engagement, pause en 2 clics</li><li>' + A.icon('return') + 'Premier pack remboursé s’il ne te plaît pas</li></ul>' +
      '</div></div>';

    var $ = function (s) { return el.querySelector(s); };
    var $$ = function (s) { return Array.prototype.slice.call(el.querySelectorAll(s)); };
    var boxEl = $('.composer__box'), stamp = $('.stamp');

    function filled() { return order.length; }
    function drawBox(popIndex) {
      var s = SIZES[state.size], W = s.cols * 40 + 28, H = s.rows * 40 + 28;
      var svg = '<svg viewBox="0 0 ' + W + ' ' + H + '" class="box-svg box-svg--' + state.size + '">' +
        '<rect x="3" y="3" width="' + (W - 6) + '" height="' + (H - 6) + '" rx="14" fill="#D9A86C" stroke="#1B1446" stroke-width="3"/>' +
        '<rect x="11" y="11" width="' + (W - 22) + '" height="' + (H - 22) + '" rx="9" fill="#C48F52" stroke="#1B1446" stroke-width="2" stroke-opacity=".35"/>';
      for (var i = 0; i < s.cols * s.rows; i++) {
        var cx = 14 + 20 + (i % s.cols) * 40, cy = 14 + 20 + Math.floor(i / s.cols) * 40, h = order[i];
        svg += '<g class="slot" transform="translate(' + cx + ' ' + cy + ')"><circle r="15" fill="#B07A40" stroke="#1B1446" stroke-width="2" stroke-dasharray="4 4" stroke-opacity=".45"/>';
        if (h) {
          var c = GZ.get(h).color;
          svg += '<g class="cantop' + (i === popIndex ? ' is-pop' : '') + '"><circle r="16" fill="' + c + '" stroke="#1B1446" stroke-width="2.5"/>' +
            '<circle r="11" fill="#E9E4F5" stroke="#1B1446" stroke-width="2"/><rect x="-5" y="-8" width="10" height="7" rx="3" fill="none" stroke="#1B1446" stroke-width="2"/><circle cx="0" cy="3" r="1.8" fill="#1B1446"/></g>';
        }
        svg += '</g>';
      }
      boxEl.innerHTML = svg + '</svg>';
    }
    function update(popIndex) {
      var size = state.size, f = filled();
      var p = GZ.get('box'), u = A.unitPrice(p, SIZES[size].id, state.mode);
      $$('.crow').forEach(function (row) {
        var c = state.mix[row.dataset.h];
        row.querySelector('[data-count]').textContent = c;
        row.querySelector('[data-d="-1"]').disabled = c === 0;
        row.querySelector('[data-d="1"]').disabled = f >= size;
        row.classList.toggle('has', c > 0);
      });
      $('[data-filled]').textContent = f; $('[data-size]').textContent = size;
      var left = size - f;
      $('[data-gauge-label]').textContent = f === 0 ? 'Ajoute tes premières canettes' : left ? 'Encore ' + left + ' canette' + (left > 1 ? 's' : '') + ' pour fermer la box' : 'Prête à partir\u202f!';
      $('[data-total]').textContent = A.moneyFixed(u.price);
      var full = $('[data-full]'); full.hidden = state.mode !== 'sub'; full.textContent = A.moneyFixed(u.full);
      $('[data-unit]').textContent = A.perCanLabel(u.perCan);
      $('[data-sub-note]').hidden = state.mode !== 'sub';
      var save = GZ.canPrice * size - u.price;
      $('[data-stamp-save]').textContent = '-' + A.moneyFixed(save);
      var btn = $('[data-box-add]');
      btn.disabled = f < size;
      $('[data-btn-label]').textContent = f < size ? 'Ajouter la box' : 'Ajouter la box · ' + A.moneyFixed(u.price);
      $('[data-hint]').textContent = f < size ? 'La box s’ajoute au panier quand elle est pleine.' : 'Tu économises ' + A.moneyFixed(save) + ' par rapport au même nombre de canettes en pack de 6.';
      el.querySelector('.composer').style.setProperty('--fillpct', (f / size * 100) + '%');
      var isFull = f === size;
      if (isFull && !stampShown) { stampShown = true; stamp.classList.remove('is-on'); void stamp.offsetWidth; stamp.classList.add('is-on'); }
      if (!isFull) { stampShown = false; stamp.classList.remove('is-on'); }
      drawBox(popIndex);
      A.typo(el);
    }
    function add(h) {
      if (filled() >= state.size) return;
      state.mix[h]++; order.push(h); update(order.length - 1);
    }
    function remove(h) {
      if (!state.mix[h]) return;
      state.mix[h]--; var i = order.lastIndexOf(h); order.splice(i, 1); update();
    }
    el.addEventListener('click', function (e) {
      var d = e.target.closest('[data-d]');
      if (d) { var h = d.closest('.crow').dataset.h; if (d.dataset.d === '1') add(h); else remove(h); return; }
      if (e.target.closest('[data-random]')) {
        GZ.flavors.forEach(function (f) { state.mix[f.handle] = 0; }); order = [];
        for (var i = 0; i < state.size; i++) { var f = GZ.flavors[Math.floor(Math.random() * 4)].handle; state.mix[f]++; order.push(f); }
        stampShown = false; update(); boxEl.classList.remove('is-shake'); void boxEl.offsetWidth; boxEl.classList.add('is-shake'); return;
      }
      if (e.target.closest('[data-clear]')) { GZ.flavors.forEach(function (f) { state.mix[f.handle] = 0; }); order = []; update(); return; }
      var b = e.target.closest('[data-box-add]');
      if (b && !b.disabled) {
        var mix = {}; Object.keys(state.mix).forEach(function (k) { if (state.mix[k]) mix[k] = state.mix[k]; });
        A.addToCart({ handle: 'box', pack: SIZES[state.size].id, mode: state.mode, mix: mix, openDrawer: true }, boxEl);
      }
    });
    el.addEventListener('change', function (e) {
      var t = e.target;
      if (t.name === id + '-size') {
        var ns = Number(t.value);
        if (ns < state.size && order.length > ns) { order = order.slice(0, ns); GZ.flavors.forEach(function (f) { state.mix[f.handle] = order.filter(function (x) { return x === f.handle; }).length; }); }
        state.size = ns; el.querySelector('.composer').classList.toggle('is-24', ns === 24); update();
      }
      if (t.name === id + '-mode') { state.mode = t.value; el.querySelector('.composer').classList.toggle('is-sub', t.value === 'sub'); update(); }
    });
    // un mix de départ pour montrer la mécanique
    (opts.preset || ['framboise', 'framboise', 'yuzu', 'concombre', 'myrtille', 'framboise', 'yuzu']).forEach(function (h) { state.mix[h]++; order.push(h); });
    update();
  }
  window.GZcomposer = { mount: mount };
})();
