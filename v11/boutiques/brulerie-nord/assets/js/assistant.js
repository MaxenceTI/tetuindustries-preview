/* =========================================================================
   Brûlerie Nord : l'assistant « combien de tasses par jour ? »
   Propose une quantité et un rythme. Utilisé sur l'accueil et le composeur.
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN, D = BN.dessin;
  var MAX = 8;

  /* options : tasses (départ), mouture() -> id, cafe() -> café, action(conseil, tasses) -> html du bas,
     surChange(conseil, tasses) */
  BN.assistant = function (el, options) {
    var o = options || {};
    var tasses = Math.max(1, Math.min(MAX, +o.tasses || 2));
    var idT = 'assist-' + (el.getAttribute('data-assistant') || 't');

    var tassettes = '';
    for (var i = 0; i < MAX; i++) tassettes += D.tasse();

    el.setAttribute('role', 'group');
    el.setAttribute('aria-labelledby', idT);
    el.innerHTML =
      '<p class="assistant__sur">L’assistant</p>' +
      '<h3 class="assistant__t" id="' + idT + '">Combien de tasses par jour, à la maison\u00a0?</h3>' +
      '<div class="assistant__ligne">' +
        '<div class="pas" role="group" aria-label="Tasses par jour">' +
          '<button type="button" data-pas="-1" aria-label="Une tasse de moins">' + BN.ico('moins') + '</button>' +
          '<output aria-live="polite"></output>' +
          '<button type="button" data-pas="1" aria-label="Une tasse de plus">' + BN.ico('plus') + '</button>' +
        '</div>' +
        '<div class="tassettes" aria-hidden="true">' + tassettes + '</div>' +
      '</div>' +
      '<div class="assistant__res" aria-live="polite"></div>';

    var sortie = el.querySelector('output');
    var res = el.querySelector('.assistant__res');
    var boutons = el.querySelectorAll('[data-pas]');
    var dessins = el.querySelectorAll('.tassette');

    function rendre() {
      var mout = o.mouture ? o.mouture() : 'grains';
      var c = BN.conseil(tasses, mout);
      var cafe = o.cafe ? o.cafe() : BN.cafe('estaminet');
      sortie.textContent = tasses;
      boutons[0].disabled = tasses <= 1;
      boutons[1].disabled = tasses >= MAX;
      for (var i = 0; i < dessins.length; i++) dessins[i].classList.toggle('on', i < tasses);

      var poids = c.parSemaine >= 1000 ? (c.parSemaine / 1000).toFixed(1).replace('.', ',') + ' kg' : c.parSemaine + ' g';
      var h = '<p>' + BN.pluriel(tasses, 'tasse', 'tasses') + ' par jour, c’est environ <strong>' + poids + ' de café par semaine</strong>, à ' + c.dose + ' g la tasse.</p>';
      h += '<p class="assistant__prop"><span>' + BN.taille(c.taille).nom + ', ' + BN.rythmeTexte(c.rythme) + '</span><small>' + BN.euro(BN.prixAbo(cafe, c.taille)) + ' par envoi avec ' + (cafe.nomLong ? 'la sélection' : cafe.nom) + '</small></p>';
      h += '<div class="assistant__bas">' + (o.action ? o.action(c, tasses) : '') + '</div>';
      res.innerHTML = h;
      if (o.surChange) o.surChange(c, tasses);
    }

    el.addEventListener('click', function (e) {
      var b = e.target.closest('[data-pas]');
      if (!b) return;
      tasses = Math.max(1, Math.min(MAX, tasses + (+b.getAttribute('data-pas'))));
      rendre();
    });

    rendre();
    return { rendre: rendre, tasses: function () { return tasses; } };
  };
})();
