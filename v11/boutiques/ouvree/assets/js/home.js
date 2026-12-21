/* Ouvrée, accueil : set builder */
(function (w, d) {
  'use strict';
  var O = w.Ouvree;
  var root = d.getElementById('set-root');
  if (!root) return;
  var picks = O.DATA.PRODUCTS.filter(function (p) {
    return ['assiette-lisiere', 'bols-ligne-claire', 'tasse-bolee', 'serviettes-jour'].indexOf(p.handle) >= 0;
  });
  root.innerHTML = picks.map(function (p) {
    return '<li><label><input type="checkbox" data-set="' + p.handle + '">' +
      O.picture(p.img, { w: 480, sizes: '(min-width:900px) 20vw, 45vw', alt: p.name }) +
      '<span>' + O.esc(p.name) + ' · ' + O.money(p.price) + '</span></label></li>';
  }).join('');
  var btn = d.getElementById('set-add');
  var live = d.getElementById('set-live');
  if (btn) btn.addEventListener('click', function () {
    var boxes = root.querySelectorAll('input[data-set]:checked');
    if (!boxes.length) { if (live) live.textContent = 'Choisissez au moins une pièce.'; return; }
    Array.prototype.forEach.call(boxes, function (b, i) { O.addToCart(b.getAttribute('data-set'), {}, 1, i ? null : b.parentNode); });
    if (live) live.textContent = boxes.length + ' pièce' + (boxes.length > 1 ? 's' : '') + ' ajoutée' + (boxes.length > 1 ? 's' : '') + ' au panier.';
  });
})(window, document);
