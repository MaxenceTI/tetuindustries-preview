/* ==========================================================================
   interne3.js — le tableau de bord reuni
   Meme arithmetique que la version en six sections, un seul ecran.
   Le taux est fixe a 25,6 % : Max a tranche, il n'y a plus de bouton.
   ========================================================================== */
(function () {
  'use strict';

  var tb = document.querySelector('[data-tb]');
  if (!tb) { return; }

  /* --- les constantes verifiees, millesime 2026 --- */
  var ECHELLE    = 83600;   /* plafond micro, prestations de services */
  var SEUIL_BASE = 37500;   /* franchise en base : TVA au 1er janvier suivant */
  var SEUIL_MAJ  = 41250;   /* seuil majore : TVA le jour du depassement */
  var HEURES_JOUR = 7;

  var CA   = +tb.getAttribute('data-ca') || 0;
  var TAUX = (+tb.getAttribute('data-taux') || 25.6) / 100;

  function euros(n) {
    return Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ') + ' €';
  }
  function pct(n) { return Math.max(0, Math.min(100, n / ECHELLE * 100)); }
  function vg(n, d) { return n.toFixed(d === undefined ? 1 : d).replace('.', ','); }

  /* ======================= LA REGLE DE TVA ======================= */

  var barre = tb.querySelector('.tb-r-barre');
  var plein = tb.querySelector('[data-tb-plein]');
  var s1    = tb.querySelector('[data-tb-s1]');
  var s2    = tb.querySelector('[data-tb-s2]');
  var ou    = tb.querySelector('[data-tb-ou]');
  var ouN   = tb.querySelector('[data-tb-ou-n]');
  var tvaF  = tb.querySelector('[data-tb-tva-f]');
  var etat  = tb.querySelector('[data-tb-etat]');

  if (s1) { s1.style.left = pct(SEUIL_BASE) + '%'; }
  if (s2) { s2.style.left = pct(SEUIL_MAJ) + '%'; }
  if (plein) { plein.style.width = pct(CA) + '%'; }
  if (ou) { ou.style.left = pct(CA) + '%'; }
  if (ouN) { ouN.textContent = euros(CA); }

  var chaud = CA > SEUIL_BASE;
  if (barre) { barre.classList.toggle('est-chaud', chaud); }
  if (etat) {
    etat.classList.toggle('est-chaud', chaud);
    etat.textContent = chaud ? 'Seuil de TVA franchi' : 'Sous le seuil de TVA';
  }
  if (tvaF) {
    if (CA > SEUIL_MAJ) {
      tvaF.innerHTML = 'Tu as dépassé le seuil majoré&nbsp;: <b>la TVA s’applique depuis le jour du dépassement</b>, pas l’an prochain.';
    } else if (chaud) {
      tvaF.innerHTML = 'Tu es au-dessus de 37&nbsp;500&nbsp;€&nbsp;: <b>tu factureras la TVA à partir du 1er janvier prochain</b>. Il te reste ' +
        euros(SEUIL_MAJ - CA) + ' avant le seuil majoré, qui lui s’applique le jour même.';
    } else {
      tvaF.innerHTML = 'Encore <b>' + euros(SEUIL_BASE - CA) + '</b> et tu factures la TVA. ' +
        'Soit <b>' + Math.floor((SEUIL_BASE - CA) / 2900) + ' Signature</b> à 2&nbsp;900&nbsp;€. ' +
        'Le jour où ça arrive, ta Signature devient 3&nbsp;480&nbsp;€ pour le client, ou tu perds 20&nbsp;% de marge.';
    }
  }

  /* ======================= L'ARGENT ======================= */

  var kCa  = tb.querySelector('[data-tb-ca]');
  var kCot = tb.querySelector('[data-tb-cot]');
  var kNet = tb.querySelector('[data-tb-net]');
  var cot = CA * TAUX;
  if (kCa)  { kCa.textContent  = euros(CA); }
  if (kCot) { kCot.textContent = euros(cot); }
  if (kNet) { kNet.textContent = euros(CA - cot); }

  /* ======================= LE TARIF ======================= */

  var iNet   = tb.querySelector('[data-tb-net-i]');
  var iJours = tb.querySelector('[data-tb-jours]');
  var iPart  = tb.querySelector('[data-tb-part]');
  var oNet   = tb.querySelector('[data-tb-net-v]');
  var oJours = tb.querySelector('[data-tb-jours-v]');
  var oPart  = tb.querySelector('[data-tb-part-v]');
  var oTarif = tb.querySelector('[data-tb-tarif]');
  var oMois  = tb.querySelector('[data-tb-camois]');
  var oAn    = tb.querySelector('[data-tb-caan]');
  var oHf    = tb.querySelector('[data-tb-hf]');
  var oVerd  = tb.querySelector('[data-tb-verdict]');

  function calculer() {
    if (!iNet || !iJours || !iPart) { return; }
    var net   = +iNet.value;
    var jours = +iJours.value;
    var part  = +iPart.value;

    var caMois = net / (1 - TAUX);
    var caAn   = caMois * 12;
    var hf     = jours * HEURES_JOUR * (part / 100);
    var tarif  = hf > 0 ? caMois / hf : 0;

    if (oNet)   { oNet.textContent   = euros(net); }
    if (oJours) { oJours.textContent = jours + ' jours'; }
    if (oPart)  { oPart.textContent  = part + ' %'; }
    if (oTarif) { oTarif.textContent = euros(tarif); }
    if (oMois)  { oMois.textContent  = euros(caMois); }
    if (oAn)    { oAn.textContent    = euros(caAn); }
    if (oHf)    { oHf.textContent    = Math.round(hf) + ' h'; }

    if (oVerd) {
      var dur = caAn > SEUIL_BASE;
      oVerd.classList.toggle('est-chaud', dur);
      if (caAn > SEUIL_MAJ) {
        oVerd.innerHTML = 'À ce rythme tu passes <b>au-dessus du seuil majoré</b>. La TVA s’appliquerait en cours d’année, du jour au lendemain.';
      } else if (dur) {
        oVerd.innerHTML = 'Attention&nbsp;: vouloir ' + euros(net) + ' net par mois te fait <b>franchir le seuil de TVA</b> sur l’année. Ce n’est pas interdit, mais il faut l’avoir décidé.';
      } else {
        oVerd.innerHTML = 'Tu restes <b>sous le seuil de TVA</b> sur l’année. Il te reste ' + euros(SEUIL_BASE - caAn) + ' de marge avant d’avoir à la facturer.';
      }
    }
  }

  [iNet, iJours, iPart].forEach(function (i) {
    if (i) { i.addEventListener('input', calculer); }
  });

  /* ======================= LES PROJETS ======================= */

  var liste = tb.querySelector('[data-tb-l]');
  var tris  = Array.prototype.slice.call(tb.querySelectorAll('[data-tb-tri]'));
  var moy   = tb.querySelector('[data-tb-moy]');
  var projF = tb.querySelector('[data-tb-proj-f]');

  if (liste) {
    var lignes = Array.prototype.slice.call(liste.querySelectorAll('.tb-p'));

    /* on remplit les cellules a partir des attributs : une seule source */
    var sommePrix = 0, sommeH = 0, tauxMin = Infinity, tauxMax = -Infinity;
    lignes.forEach(function (li) {
      var prix = +li.getAttribute('data-prix') || 0;
      var h    = +li.getAttribute('data-heures') || 0;
      var t    = h > 0 ? prix / h : 0;
      sommePrix += prix;
      sommeH += h;
      if (t < tauxMin) { tauxMin = t; }
      if (t > tauxMax) { tauxMax = t; }
      li.innerHTML =
        '<span class="tb-p-n">' + li.getAttribute('data-nom') + '</span>' +
        '<span class="tb-p-o">' + li.getAttribute('data-offre') + '</span>' +
        '<span class="tb-p-h">' + h + ' h</span>' +
        '<span class="tb-p-tx">' + Math.round(t) + ' €/h</span>';
      li.setAttribute('data-taux', String(t));
    });

    /* les deux extremes se reperent d'un coup d'oeil, c'est tout l'interet */
    lignes.forEach(function (li) {
      var t = +li.getAttribute('data-taux');
      li.classList.toggle('est-haut', t === tauxMax);
      li.classList.toggle('est-bas', t === tauxMin);
    });

    if (moy && sommeH > 0) {
      moy.textContent = euros(sommePrix / sommeH) + ' de l’heure en moyenne, sur douze projets';
    }

    function valeur(li, col) {
      if (col === 'taux')   { return +li.getAttribute('data-taux'); }
      if (col === 'prix' || col === 'heures') { return +li.getAttribute('data-' + col); }
      return li.getAttribute('data-nom') || '';
    }

    function ranger(col) {
      var copie = lignes.slice();
      copie.sort(function (a, b) {
        var x = valeur(a, col), y = valeur(b, col);
        if (col === 'nom') { return String(x).localeCompare(String(y), 'fr'); }
        return y - x;   /* du plus grand au plus petit : on cherche les extremes */
      });
      copie.forEach(function (li) { liste.appendChild(li); });
      tris.forEach(function (b) { b.classList.toggle('est-on', b.getAttribute('data-tb-tri') === col); });

      if (projF) {
        if (col === 'taux') {
          var premier = copie[0], dernier = copie[copie.length - 1];
          projF.innerHTML = 'En tête, <b>' + premier.getAttribute('data-nom') + '</b> à ' +
            euros(valeur(premier, 'taux')) + ' de l’heure. En bas, <b>' + dernier.getAttribute('data-nom') +
            '</b> à ' + euros(valeur(dernier, 'taux')) + '. Le prix affiché ne dit rien&nbsp;: c’est le dépassement en heures qui décide.';
        } else {
          projF.innerHTML = 'Reviens au tri «&nbsp;à l’heure&nbsp;»&nbsp;: c’est le seul des quatre qui t’apprend quelque chose.';
        }
      }
    }

    tris.forEach(function (b) {
      b.addEventListener('click', function () { ranger(b.getAttribute('data-tb-tri')); });
    });

    ranger('taux');   /* l'ordre du fichier n'est pas un ordre utile */
  }

  calculer();
})();
