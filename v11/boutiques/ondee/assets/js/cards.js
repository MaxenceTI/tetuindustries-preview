/* Ondée, carte produit partagée (accueil, collection, cross-sell) + ajout rapide. */
(function () {
  'use strict';
  var O = window.Ondee;
  var NN = O.NNBSP;

  function fromPrice(p) {
    if (p.format === 'Coffret') return O.money(p.variants[0].price);
    var min = Math.min.apply(null, p.variants.map(function (v) { return v.price; }));
    return (p.variants.length > 1 && p.format !== 'Coffret' ? 'dès ' : '') + O.money(min);
  }
  function unitLine(p) {
    var v = p.variants[0];
    if (v.ml) return O.perLitre(v.price, v.ml) + ' · ' + v.label;
    if (p.compareAt) return '<s>' + O.money(p.compareAt) + '</s> · 3 soins';
    if (p.digital) return 'Envoi par e-mail';
    return '';
  }

  function card(p, o) {
    o = o || {};
    var multi = p.variants.length > 1;
    var qid = 'qa-' + p.handle + (o.suffix || '');
    var media = p.image
      ? O.img(p.image, { alt: p.alt, sizes: o.sizes || '(min-width: 1100px) 30vw, (min-width: 700px) 45vw, 50vw', pos: p.imagePos })
      : '<div class="card__gift">' + O.giftcard('30 · 50 · 80' + NN + '€') + '</div>';
    var badge = p.compareAt ? '<span class="badge">−' + O.money(p.compareAt - p.variants[0].price) + '</span>' :
      (p.added > '2026-09-01' && p.format === 'Soin' ? '<span class="badge badge--soft">Nouveau</span>' : '');
    var quick = multi
      ? '<button type="button" class="card__quick" aria-expanded="false" aria-controls="' + qid + '" aria-label="Ajout rapide\u202f: ' + O.esc(p.name) + ', choisir le format">' + O.I.plus + '</button>' +
        '<div class="quick" id="' + qid + '" hidden><p class="quick__title">' + (p.digital ? 'Montant' : p.format === 'Coffret' ? 'Version' : 'Format') + '</p><div class="quick__opts" role="radiogroup" aria-label="Choisir">' +
          p.variants.map(function (v, i) {
            return '<label class="pill-opt"><input type="radio" name="' + qid + '" value="' + v.id + '"' + (i === 0 ? ' checked' : '') + '><span>' + O.esc(v.label) + (v.ml || p.format === 'Coffret' ? ' · ' + O.money(v.price) : '') + '</span></label>';
          }).join('') +
        '</div><button type="button" class="btn btn--primary btn--sm btn--block" data-quick-add="' + p.handle + '">Ajouter au panier</button></div>'
      : '<button type="button" class="card__quick" data-quick-single="' + p.handle + '" aria-label="Ajouter ' + O.esc(p.name) + ' ' + O.esc(p.variants[0].label) + ' au panier">' + O.I.plus + '</button>';

    return '<article class="card' + (o.cls ? ' ' + o.cls : '') + '"' + (o.reveal !== false ? ' data-reveal' : '') + (o.delay ? ' style="--d:' + o.delay + 'ms"' : '') + '>' +
      '<div class="card__media">' +
        '<a class="card__img" href="produit.html?p=' + p.handle + '" tabindex="-1" aria-hidden="true">' + media +
          (p.image ? '<span class="card__texture" style="--c:' + p.color + '"><span class="card__texture-label">Texture · ' + O.esc(p.texture) + '</span></span>' : '') +
        '</a>' + badge + quick +
      '</div>' +
      '<div class="card__info">' +
        '<h3 class="card__name"><a href="produit.html?p=' + p.handle + '">' + O.esc(p.name) + '</a></h3>' +
        '<p class="card__kind">' + O.esc(p.kind) + (p.forSkin && p.format === 'Soin' ? ' · ' + O.esc(p.forSkin.split(',')[0]) : '') + '</p>' +
        '<p class="card__price"><span>' + fromPrice(p) + '</span><span class="card__unit">' + unitLine(p) + '</span></p>' +
      '</div>' +
    '</article>';
  }

  function closeAllQuick(except) {
    O.$$('.card__quick[aria-expanded="true"]').forEach(function (b) {
      if (b === except) return;
      b.setAttribute('aria-expanded', 'false');
      var panel = document.getElementById(b.getAttribute('aria-controls'));
      if (panel) { panel.classList.remove('is-open'); setTimeout(function () { if (!panel.classList.contains('is-open')) panel.hidden = true; }, 400); }
      b.closest('.card').classList.remove('has-quick');
    });
  }

  function pending(btn, fn) {
    btn.classList.add('is-loading'); btn.setAttribute('aria-busy', 'true');
    setTimeout(function () { btn.classList.remove('is-loading'); btn.removeAttribute('aria-busy'); fn(); }, O.reduceMotion.matches ? 0 : 380);
  }

  document.addEventListener('click', function (e) {
    var b = e.target.closest('.card__quick');
    if (b && b.hasAttribute('aria-controls')) {
      var open = b.getAttribute('aria-expanded') === 'true';
      closeAllQuick(b);
      var panel = document.getElementById(b.getAttribute('aria-controls'));
      b.setAttribute('aria-expanded', open ? 'false' : 'true');
      b.closest('.card').classList.toggle('has-quick', !open);
      if (!open) { panel.hidden = false; requestAnimationFrame(function () { panel.classList.add('is-open'); var r = panel.querySelector('input:checked'); if (r) r.focus(); }); }
      else { panel.classList.remove('is-open'); setTimeout(function () { panel.hidden = true; }, 400); }
      return;
    }
    if (b && b.hasAttribute('data-quick-single')) {
      var h = b.getAttribute('data-quick-single'), p = O.byHandle(h);
      pending(b, function () {
        O.Cart.add(h, p.variants[0].id, 1);
        O.toast('<strong>' + O.esc(p.name) + '</strong> ' + O.esc(p.variants[0].label) + ' a rejoint votre panier.', { action: 'Voir le panier', onAction: function () { O.Drawer.open(); } });
      });
      return;
    }
    var add = e.target.closest('[data-quick-add]');
    if (add) {
      var hh = add.getAttribute('data-quick-add'), pp = O.byHandle(hh);
      var sel = add.closest('.quick').querySelector('input:checked');
      var v = O.variantOf(pp, sel ? sel.value : null);
      pending(add, function () {
        O.Cart.add(hh, v.id, 1);
        var trig = add.closest('.card').querySelector('.card__quick');
        closeAllQuick(); if (trig) trig.focus();
        O.toast('<strong>' + O.esc(pp.name) + '</strong> ' + O.esc(v.label) + ' a rejoint votre panier.', { action: 'Voir le panier', onAction: function () { O.Drawer.open(); } });
      });
      return;
    }
    if (!e.target.closest('.quick')) closeAllQuick();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var openBtn = document.querySelector('.card__quick[aria-expanded="true"]');
    if (openBtn && !O.Overlay.top()) { closeAllQuick(); openBtn.focus(); }
  });

  O.card = card;
  O.fromPrice = fromPrice;
})();
