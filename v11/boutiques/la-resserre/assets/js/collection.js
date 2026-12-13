/* La Resserre : l'inventaire. Quatre filtres, un compteur honnête,
   et les pièces parties qui restent visibles, barrées. */
(function () {
  'use strict';
  var LR = window.LR, $ = LR.$, $$ = LR.$$;

  document.addEventListener('DOMContentLoaded', function () {
    var grille = $('#cat-grille'), nombre = $('#cat-nombre'), vide = $('#cat-vide'), eff = $('#effacer');
    var etat = { piece: '', epoque: '', budget: '', etat: '' };
    var q = LR.params();
    if (q.piece && LR.de(LR.PIECES, q.piece)) etat.piece = q.piece;
    if (q.epoque && LR.de(LR.EPOQUES, q.epoque)) etat.epoque = q.epoque;
    if (q.budget && LR.de(LR.BUDGETS, q.budget)) etat.budget = q.budget;
    if (q.etat && LR.de(LR.ETATS, q.etat)) etat.etat = q.etat;

    var zones = {
      piece: $('[data-filtre="piece"]'), epoque: $('[data-filtre="epoque"]'),
      budget: $('[data-filtre="budget"]'), etat: $('[data-filtre="etat"]')
    };
    LR.PIECES.forEach(function (x) {
      zones.piece.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + x.id + '" aria-pressed="false">' + LR.picto(x.id === 'table' ? 'table' : x.id) + x.nom + '</button>');
    });
    LR.EPOQUES.forEach(function (x) { zones.epoque.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + x.id + '" aria-pressed="false">' + x.nom + '</button>'); });
    LR.BUDGETS.forEach(function (x) { zones.budget.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + x.id + '" aria-pressed="false">' + x.nom + '</button>'); });
    LR.ETATS.forEach(function (x) { zones.etat.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + x.id + '" aria-pressed="false">' + x.nom + '</button>'); });

    var cartes = LR.LOTS.map(function (l, i) { var c = LR.carte(l, i); grille.appendChild(c); return { l: l, el: c }; });

    function ecrireAdresse() {
      var p = [];
      Object.keys(etat).forEach(function (k) { if (etat[k]) p.push(k + '=' + etat[k]); });
      try { history.replaceState(null, '', location.pathname + (p.length ? '?' + p.join('&') : '')); } catch (e) { /* ouvert en fichier local */ }
    }
    function peindre() {
      var n = 0, dispo = 0, parties = 0;
      cartes.forEach(function (c) {
        var l = c.l;
        var ok = (!etat.piece || l.piece === etat.piece)
          && (!etat.epoque || l.epoque === etat.epoque)
          && (!etat.budget || LR.budget(l) === etat.budget)
          && (!etat.etat || l.etat === etat.etat);
        c.el.hidden = !ok;
        if (ok) { n++; if (LR.etat(l) === 'vendue') parties++; else dispo++; }
      });
      Object.keys(zones).forEach(function (k) {
        $$('.puce', zones[k]).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === etat[k] ? 'true' : 'false'); });
      });
      var actif = !!(etat.piece || etat.epoque || etat.budget || etat.etat);
      if (n === 0) nombre.textContent = 'Aucun lot';
      else nombre.innerHTML = '<b>' + dispo + (dispo > 1 ? ' pièces' : ' pièce') + '</b> encore en vente'
        + (parties ? ', ' + parties + (parties > 1 ? ' déjà parties' : ' déjà partie') : '')
        + (actif ? ' · ' + n + ' lot' + (n > 1 ? 's' : '') + ' sur ' + LR.LOTS.length : '');
      eff.hidden = !actif; vide.hidden = n > 0; grille.hidden = n === 0;
      ecrireAdresse();
      LR.observer(grille);
    }
    Object.keys(zones).forEach(function (k) {
      zones[k].addEventListener('click', function (e) {
        var b = e.target.closest('.puce'); if (!b) return;
        var v = b.getAttribute('data-v');
        etat[k] = etat[k] === v ? '' : v;
        peindre();
      });
    });
    function effacer() { etat = { piece: '', epoque: '', budget: '', etat: '' }; peindre(); }
    eff.addEventListener('click', function () { effacer(); zones.piece.querySelector('.puce').focus(); });
    $('#effacer-2').addEventListener('click', function () { effacer(); zones.piece.querySelector('.puce').focus(); });

    /* Une pièce qui change d'état pendant la visite : la carte suit. */
    LR.surChangement(function () {
      cartes.forEach(function (c) {
        var e = LR.etat(c.l);
        c.el.className = 'carte est-vu' + (e === 'vendue' ? ' carte--partie' : e === 'autre' ? ' carte--retenue' : '');
        var z = $('.carte__etat', c.el);
        if (z) z.innerHTML = LR.pastille(e, true);
      });
      peindre();
    });
    peindre();
  });
})();
