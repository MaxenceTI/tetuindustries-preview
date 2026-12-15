/* accompagnement2.js - le compteur des trois heures, et le depli du compte rendu.
   Les textes francais sont ecrits en \uXXXX pour ne dependre d'aucun encodage. */
(function () {
  'use strict';

  var SEUIL = 180; /* trois heures, en minutes */

  function tous(sel, hote) { return Array.prototype.slice.call((hote || document).querySelectorAll(sel)); }

  function duree(m) {
    if (m < 60) { return m + ' min'; }
    var h = Math.floor(m / 60), r = m % 60;
    if (!r) { return h + ' h'; }
    return h + ' h ' + (r < 10 ? '0' + r : r);
  }

  var zone = document.querySelector('[data-tp-z]');
  if (!zone) { return; }

  var boutons = tous('[data-tp]', zone);
  var barre = zone.querySelector('[data-tp-barre]');
  var cpt = zone.querySelector('[data-tp-n]');
  var verdict = zone.querySelector('[data-tp-v]');

  function compte() {
    var choisis = boutons.filter(function (b) { return b.getAttribute('aria-pressed') === 'true'; });
    var m = choisis.reduce(function (s, b) { return s + (+b.getAttribute('data-min')); }, 0);
    var n = choisis.length;

    if (cpt) { cpt.textContent = duree(m); }
    if (barre) { barre.style.width = Math.min(100, (m / SEUIL) * 100) + '%'; }
    zone.classList.toggle('est-trop', m > SEUIL);

    if (!verdict) { return; }

    if (!n) {
      verdict.innerHTML = 'Cochez une ligne pour commencer.';
      return;
    }

    var mot = n > 1 ? (n + ' demandes') : 'Une demande';

    if (m <= SEUIL * 0.5) {
      verdict.innerHTML = '<b>' + mot + ', ' + duree(m) + '.</b> Il vous resterait ' +
        duree(SEUIL - m) + ' dans le mois, soit de quoi ajouter une page entière ou préparer une opération. ' +
        '<b>À ce rythme, l’Accompagnement est confortable</b>, mais regardez aussi le tarif à la demande : ' +
        'si vous ne demandez ça qu’une fois par trimestre, il vous coûtera moins cher.';
    } else if (m <= SEUIL) {
      verdict.innerHTML = '<b>' + mot + ', ' + duree(m) + '.</b> Ça tient dans le mois, avec ' +
        duree(SEUIL - m) + ' de marge. <b>C’est exactement le profil de l’Accompagnement :</b> ' +
        'les trois heures sont utilisées sans être dépassées, et vous ne payez rien en plus.';
    } else {
      var sup = m - SEUIL;
      verdict.innerHTML = '<b>' + mot + ', ' + duree(m) + ' : il manque ' + duree(sup) + '.</b> ' +
        'Les trois heures comprises couvrent le début, le dépassement est facturé à l’heure et ' +
        'annoncé avant d’être fait, jamais découvert sur la facture. ' +
        '<b>Si ce mois ressemble à tous vos mois</b>, dites-le au premier appel : ' +
        'un forfait plus large coûte moins cher que trois heures plus des dépassements.';
    }
  }

  boutons.forEach(function (b) {
    b.addEventListener('click', function () {
      b.setAttribute('aria-pressed', b.getAttribute('aria-pressed') === 'true' ? 'false' : 'true');
      compte();
    });
  });

  /* un exemple deja coche : une page vide ne se comprend pas */
  ['prix', 'bandeau', 'photos'].forEach(function (c) {
    var b = zone.querySelector('[data-tp="' + c + '"]');
    if (b) { b.setAttribute('aria-pressed', 'true'); }
  });
  compte();

}());
