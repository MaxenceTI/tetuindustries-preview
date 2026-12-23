/* Gazouille · « Combien de canettes pour ta fête ? » : invités, durée, chaleur, alcool à côté
   → nombre de canettes, mix conseillé par goût, et les box à ajouter au panier. */
(function () {
  'use strict';
  var GZ = window.GZ, A = window.GZapp, doc = document;
  var root = doc.getElementById('fete-app'); if (!root || !GZ || !A) return;

  var DUREES = {
    apero: { label: 'Apéro', sub: '2 h', parTete: 2, mix: { framboise: 4, yuzu: 2, concombre: 2, myrtille: 2 }, mot: 'Pour un apéro, Framboise-Hibiscus mène la danse.' },
    soiree: { label: 'Soirée', sub: '4 h', parTete: 3, mix: { framboise: 3, yuzu: 1, concombre: 2, myrtille: 4 }, mot: 'Le soir, peu de Yuzu-Gingembre : c’est le seul goût avec de la caféine.' },
    journee: { label: 'Journée', sub: '6 h et plus', parTete: 4, mix: { framboise: 3, yuzu: 2, concombre: 4, myrtille: 1 }, mot: 'Sur une journée, Concombre-Menthe désaltère le mieux.' }
  };
  var st = { invites: 12, duree: 'apero', chaud: false, alcool: false };
  var MIN = 2, MAX = 80;

  root.innerHTML =
    '<div class="party__panel party__controls">' +
      '<div class="party__row"><span class="party__lbl" id="fete-inv-l">Invités, toi compris</span>' +
        '<span class="stepper" role="group" aria-labelledby="fete-inv-l">' +
          '<button type="button" data-inv="-1" aria-label="Un invité de moins">' + A.icon('minus') + '</button>' +
          '<output class="party__inv" data-inv-out aria-live="polite">12</output>' +
          '<button type="button" data-inv="1" aria-label="Un invité de plus">' + A.icon('plus') + '</button></span></div>' +
      '<fieldset class="party__dur"><legend class="party__lbl">Combien de temps&nbsp;?</legend><div class="party__chips">' +
        Object.keys(DUREES).map(function (k) {
          var d = DUREES[k];
          return '<input class="sr-only" type="radio" name="fete-duree" id="fete-' + k + '" value="' + k + '"' + (k === st.duree ? ' checked' : '') + '>' +
            '<label for="fete-' + k + '"><b>' + d.label + '</b><span>' + d.sub + '</span></label>';
        }).join('') + '</div></fieldset>' +
      '<div class="party__opts">' +
        '<label class="party__opt"><input type="checkbox" data-opt="chaud"><span class="party__box" aria-hidden="true"></span><span>Il fera chaud<small>On prévoit un quart de plus.</small></span></label>' +
        '<label class="party__opt"><input type="checkbox" data-opt="alcool"><span class="party__box" aria-hidden="true"></span><span>Il y aura aussi de l’alcool<small>On en prévoit un peu moins.</small></span></label>' +
      '</div>' +
    '</div>' +
    '<div class="party__panel party__result" aria-live="polite">' +
      '<p class="party__k">Il te faut</p>' +
      '<p class="party__n"><b data-n>24</b> <span>canettes</span></p>' +
      '<div class="party__cans" data-cans aria-hidden="true"></div><p class="party__unit" data-unit aria-hidden="true"></p>' +
      '<ul class="party__mix" data-mix></ul>' +
      '<p class="party__mot" data-mot></p>' +
      '<div class="party__buy"><p class="party__plan" data-plan></p>' +
      '<button type="button" class="btn btn--lg btn--block btn--ink" data-fete-add><span data-fete-btn>Ajouter au panier</span></button>' +
      '<p class="party__how">Notre repère&nbsp;: 2 canettes par personne pour 2&nbsp;h, une de plus par tranche de 2&nbsp;h.</p></div>' +
    '</div>';

  var $ = function (s) { return root.querySelector(s); };
  var lastPlan = [];

  function besoin() {
    var n = st.invites * DUREES[st.duree].parTete;
    if (st.chaud) n *= 1.25;
    if (st.alcool) n *= 0.7;
    return Math.max(6, Math.ceil(n));
  }
  // box de 24 tant qu'il en faut, puis une box de 12 si le reste tient dedans
  function plan(n) {
    var b24 = Math.floor(n / 24), rest = n - b24 * 24, out = [];
    if (rest > 12) b24++; else if (rest > 0) out.push(12);
    for (var i = 0; i < b24; i++) out.unshift(24);
    return out;
  }
  // répartit une box selon les poids du moment, au plus près, total exact
  function mixFor(size, poids) {
    var keys = Object.keys(poids), tot = keys.reduce(function (s, k) { return s + poids[k]; }, 0), m = {}, reste = size;
    var fr = keys.map(function (k) { var v = size * poids[k] / tot; m[k] = Math.floor(v); reste -= m[k]; return { k: k, f: v - m[k] }; });
    fr.sort(function (a, b) { return b.f - a.f; });
    for (var i = 0; i < reste; i++) m[fr[i % fr.length].k]++;
    return m;
  }

  function render(pop) {
    var n = besoin(), p = plan(n), d = DUREES[st.duree];
    var total = p.reduce(function (s, x) { return s + x; }, 0);
    $('[data-inv-out]').textContent = st.invites;
    root.querySelector('[data-inv="-1"]').disabled = st.invites <= MIN;
    root.querySelector('[data-inv="1"]').disabled = st.invites >= MAX;
    $('[data-n]').textContent = n;
    // mix global sur toutes les box
    var tout = {}; lastPlan = p.map(function (size) { var m = mixFor(size, d.mix); Object.keys(m).forEach(function (k) { tout[k] = (tout[k] || 0) + m[k]; }); return { size: size, mix: m }; });
    $('[data-mix]').innerHTML = GZ.flavors.map(function (f) {
      var c = tout[f.handle] || 0;
      return '<li style="--c:' + f.color + '"><span class="party__dot" aria-hidden="true"></span><span>' + A.esc(f.name) + '</span><b>' + c + '</b></li>';
    }).join('');
    // canettes dessinées : une par canette jusqu'à 24, sinon une pour 6 (ou 12), réparties au plus juste
    var unit = total <= 24 ? 1 : total <= 120 ? 6 : 12, icons = Math.ceil(total / unit);
    var poidsIcones = {}; GZ.flavors.forEach(function (f) { poidsIcones[f.handle] = tout[f.handle] || 0; });
    var parGout = mixFor(icons, poidsIcones), order = [];
    GZ.flavors.forEach(function (f) { for (var i = 0; i < (parGout[f.handle] || 0); i++) order.push(f.color); });
    $('[data-cans]').innerHTML = order.map(function (c, i) { return '<span class="party__can' + (pop ? ' is-pop' : '') + '" style="--i:' + i + '">' + A.canSVG(c) + '</span>'; }).join('');
    $('[data-unit]').textContent = unit > 1 ? 'Un dessin pour ' + unit + ' canettes' : '';
    var box = GZ.get('box'), prix = p.reduce(function (s, size) { return s + A.unitPrice(box, size === 24 ? 'b24' : 'b12', 'once').price; }, 0);
    var n24 = p.filter(function (x) { return x === 24; }).length, n12 = p.length - n24;
    var parts = []; if (n24) parts.push(n24 + ' box de 24'); if (n12) parts.push(n12 + ' box de 12');
    $('[data-plan]').innerHTML = 'Soit <b>' + parts.join(' et ') + '</b>, ' + total + ' canettes' + (total > n ? ' (' + (total - n) + ' de marge pour le frigo)' : '') + '.';
    $('[data-fete-btn]').textContent = 'Ajouter ' + (p.length > 1 ? 'ces box' : 'cette box') + ' · ' + A.moneyFixed(prix);
    $('[data-mot]').textContent = d.mot;
    A.typo(root);
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-inv]');
    if (b) { st.invites = Math.max(MIN, Math.min(MAX, st.invites + Number(b.dataset.inv))); render(true); return; }
    if (e.target.closest('[data-fete-add]')) {
      var src = $('.party__cans');
      var groupes = [];
      lastPlan.forEach(function (x) { var g = groupes.filter(function (y) { return y.size === x.size; })[0]; if (g) g.qty++; else groupes.push({ size: x.size, mix: x.mix, qty: 1 }); });
      groupes.forEach(function (g, i) { A.addToCart({ handle: 'box', pack: g.size === 24 ? 'b24' : 'b12', mode: 'once', mix: g.mix, qty: g.qty, openDrawer: i === groupes.length - 1 }, src); });
    }
  });
  root.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'fete-duree') { st.duree = t.value; render(true); }
    if (t.dataset.opt) { st[t.dataset.opt] = t.checked; render(true); }
  });
  render(false);
})();
