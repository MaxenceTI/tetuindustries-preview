/* Névé, accueil : le simulateur de durée et le tableau du barème.
   Les deux lisent le même barème que la page Réserver. */
(function () {
  'use strict';
  var NV = window.NV, $ = NV.$;

  /* Le pack de référence : skis toutes pistes, chaussures, bâtons, casque. */
  var PACK = ['arolle', 'aplomb', 'aiguille', 'dome'];
  function prixPack(n) {
    var t = 0;
    PACK.forEach(function (id) { t += NV.prixArt(NV.art(id), n); });
    return Math.round(t * 100) / 100;
  }
  function parJourPack() { var t = 0; PACK.forEach(function (id) { t += NV.art(id).prixJ; }); return t; }

  /* ---------- Le simulateur ---------- */
  var zone = $('#amorce-jours'), total = $('#amorce-total'), parJour = $('#amorce-jour'), note = $('#amorce-note');
  if (zone) {
    var choix = [1, 3, 6, 7], actuel = 7;
    choix.forEach(function (j) {
      zone.insertAdjacentHTML('beforeend', '<button type="button" data-j="' + j + '" aria-pressed="false">' + j + '<span>' + (j === 1 ? 'jour' : 'jours') + '</span></button>');
    });
    function peindre() {
      var p = prixPack(actuel), pj = p / actuel, plein = parJourPack();
      total.innerHTML = NV.euros(p);
      parJour.innerHTML = 'soit ' + NV.euros(Math.round(pj * 100) / 100) + ' par jour, pour ' + NV.jours(actuel);
      var txt;
      if (actuel === 1) txt = 'Plein tarif : ' + NV.euros(plein) + ' la journée. Dès deux jours, la remise s’applique toute seule.';
      else if (actuel === 3) txt = 'Palier <b>remise court séjour</b> : chaque journée revient à 85 % du tarif, soit ' + NV.euros(plein * 3 - p) + ' économisés.';
      else if (actuel === 6) {
        var d = Math.round((p - prixPack(7)) * 100) / 100;
        txt = '6 jours au lieu de 7 : <b>' + NV.euros(d) + ' de plus pour une journée de moins.</b> Le tarif semaine est un palier, pas une addition.';
      } else txt = 'Palier <b>tarif semaine</b> : la journée revient à ' + NV.euros(Math.round(pj * 100) / 100) + ' au lieu de ' + NV.euros(plein) + '.';
      note.innerHTML = txt;
      NV.$$('button', zone).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-j') === actuel ? 'true' : 'false'); });
      peindreTable();
    }
    zone.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      actuel = +b.getAttribute('data-j');
      peindre();
    });
  }

  /* ---------- Le tableau du barème ---------- */
  var corps = $('#bareme-t') ? $('#bareme-t').querySelector('tbody') : null;
  function peindreTable() {
    if (!corps) return;
    var plein = parJourPack(), h = '', maxEco = 0, i, p, eco;
    for (i = 1; i <= 7; i++) { eco = plein * i - prixPack(i); if (eco > maxEco) maxEco = eco; }
    for (i = 1; i <= 7; i++) {
      p = prixPack(i); eco = Math.round((plein * i - p) * 100) / 100;
      h += '<tr' + ((zone && i === actuelLu()) ? ' class="est-la"' : '') + '>'
        + '<th scope="row">' + NV.jours(i) + '<span class="etq" style="display:block;margin-top:3px">' + NV.palier(i).nom + '</span></th>'
        + '<td class="n">' + NV.euros(p) + '</td>'
        + '<td class="n">' + NV.euros(Math.round(p / i * 100) / 100)
        + '<span class="bareme__jauge" aria-hidden="true"><span style="width:' + Math.round(p / i / plein * 100) + '%"></span></span></td>'
        + '<td class="n">' + (eco > 0 ? NV.euros(eco) : 'Référence') + '</td></tr>';
    }
    corps.innerHTML = h;
  }
  function actuelLu() { var b = zone ? zone.querySelector('[aria-pressed="true"]') : null; return b ? +b.getAttribute('data-j') : 0; }

  /* premier rendu */
  (function () {
    if (!zone) { peindreTable(); return; }
    var b = zone.querySelector('[data-j="7"]');
    if (b) b.click();
  })();
})();
