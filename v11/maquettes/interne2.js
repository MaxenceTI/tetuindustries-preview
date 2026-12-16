/* ============================================================
   interne2.js · l'espace interne, deuxieme version
   Aucun script en ligne : tout se lit depuis les attributs data-.
   ============================================================ */
(function () {
  'use strict';

  var racine = document.querySelector('[data-in2]');
  if (!racine) { return; }

  var ECHELLE = 83600;          /* plafond micro, prestations de services, 2026 */
  var SEUIL_BASE = 37500;       /* franchise en base de TVA, seuil de base */
  var SEUIL_MAJ = 41250;        /* seuil majore : TVA due le jour meme */
  var PRIX_SIGNATURE = 2900;
  var H_SIGNATURE = 37.8;       /* moyenne des cinq Signature du tableau J3 */

  var CA = +racine.getAttribute('data-ca') || 0;

  var MOTS = ['Aucune', 'Une', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six', 'Sept', 'Huit', 'Neuf', 'Dix'];

  /* ---------- outils ---------- */
  function euros(n) {
    return Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ') + ' €';
  }
  function pct(n) { return (n / ECHELLE * 100); }

  /* ============================================================
     J1 · la regle et les trois lignes rouges
     ============================================================ */
  (function regle() {
    var plein = racine.querySelector('[data-in2-plein]');
    var ou = racine.querySelector('[data-in2-ou]');

    Array.prototype.forEach.call(racine.querySelectorAll('[data-in2-mk]'), function (mk) {
      var v = +mk.getAttribute('data-in2-mk');
      if (v >= ECHELLE) { return; }              /* le dernier est cale a droite en CSS */
      mk.style.left = pct(v).toFixed(2) + '%';
    });

    var p = pct(CA);
    if (plein) { plein.style.width = p.toFixed(2) + '%'; }
    if (ou) { ou.style.marginLeft = p.toFixed(2) + '%'; }

    var caTxt = racine.querySelector('[data-in2-ca]');
    if (caTxt) { caTxt.textContent = euros(CA); }

    var reste = Math.max(0, SEUIL_BASE - CA);
    var resteTxt = racine.querySelector('[data-in2-reste]');
    if (resteTxt) { resteTxt.textContent = euros(reste); }

    var combien = racine.querySelector('[data-in2-combien]');
    if (combien) {
      var n = Math.floor(reste / PRIX_SIGNATURE);
      combien.textContent = n <= 0
        ? 'Le seuil est déjà franchi'
        : (MOTS[Math.min(n, 10)] || n) + ' Signature' + (n > 1 ? '' : '');
    }
  }());

  /* ============================================================
     J2 · le calculateur de tarif, et J4 qui en decoule
     ============================================================ */
  (function calcul() {
    var zone = racine.querySelector('[data-in2-calc]');
    if (!zone) { return; }

    var iNet = zone.querySelector('[data-in2-net]');
    var iJours = zone.querySelector('[data-in2-jours]');
    var iPart = zone.querySelector('[data-in2-part]');
    var boutons = zone.querySelectorAll('[data-in2-taux]');

    var oNet = zone.querySelector('[data-in2-net-v]');
    var oJours = zone.querySelector('[data-in2-jours-v]');
    var oPart = zone.querySelector('[data-in2-part-v]');
    var oCa = zone.querySelector('[data-in2-caneed]');
    var oCaAn = zone.querySelector('[data-in2-caan]');
    var oTarif = zone.querySelector('[data-in2-tarif]');
    var oHf = zone.querySelector('[data-in2-hf]');
    var oSigna = zone.querySelector('[data-in2-signa]');
    var oVerdict = zone.querySelector('[data-in2-verdict]');

    /* les trois lignes de l'ecran J4 */
    var kCa = racine.querySelector('[data-in2-k-ca]');
    var kCot = racine.querySelector('[data-in2-k-cot]');
    var kNet = racine.querySelector('[data-in2-k-net]');

    var HEURES_JOUR = 7;
    var taux = 25.6;   /* confirme par Max : prestations de services */

    function rendre() {
      var net = +iNet.value;
      var jours = +iJours.value;
      var part = +iPart.value;
      var t = taux / 100;

      var caMois = net / (1 - t);
      var caAn = caMois * 12;
      var hf = jours * HEURES_JOUR * (part / 100);
      var tarif = hf > 0 ? caMois / hf : 0;

      oNet.textContent = euros(net);
      oJours.textContent = jours + ' jours';
      oPart.textContent = part + ' %';

      oCa.textContent = euros(caMois) + ' / mois';
      oCaAn.textContent = euros(caAn) + ' sur l’année';
      oTarif.textContent = euros(tarif) + ' / heure';
      oHf.textContent = Math.round(hf) + ' h / mois';

      /* capacite reelle contre besoin reel : une Signature coute 37,8 h en moyenne
         sur les cinq Signature du tableau du dessous. */
      var capacite = hf / H_SIGNATURE;
      var besoin = caMois / PRIX_SIGNATURE;
      oSigna.innerHTML = 'Tu peux en tenir <b>' + capacite.toFixed(1).replace('.', ',')
        + '</b>, il t’en faut <b>' + besoin.toFixed(1).replace('.', ',') + '</b>.';

      /* le verdict : est-ce que ce niveau de vie franchit le seuil de TVA */
      var chaud = caAn > SEUIL_BASE;
      oVerdict.classList.toggle('est-chaud', chaud);
      if (caAn > SEUIL_MAJ) {
        oVerdict.innerHTML = 'À ce niveau, tu dépasses <b>le seuil majoré de 41 250 €</b> : '
          + 'la TVA devient due le jour même du dépassement, en cours d’année. '
          + 'Il faut que tes prix l’anticipent avant, pas après.';
      } else if (chaud) {
        oVerdict.innerHTML = 'À ce niveau, tu passes au-dessus de <b>37 500 €</b> dans l’année : '
          + 'tu factureras la TVA à partir du 1<sup>er</sup> janvier suivant. '
          + 'C’est tenable, à condition de le décider maintenant.';
      } else {
        oVerdict.innerHTML = 'À ce niveau, tu restes <b>sous le seuil de TVA</b>. '
          + 'Tes prix affichés restent les prix payés, et c’est un argument de vente réel face à une agence.';
      }

      /* J4 · ce que tu peux reellement depenser */
      var cot = CA * t;
      if (kCa) { kCa.textContent = euros(CA); }
      if (kCot) { kCot.textContent = euros(cot); }
      if (kNet) { kNet.textContent = euros(CA - cot); }
    }

    [iNet, iJours, iPart].forEach(function (el) {
      if (el) { el.addEventListener('input', rendre); }
    });

    Array.prototype.forEach.call(boutons, function (b) {
      b.addEventListener('click', function () {
        taux = +b.getAttribute('data-in2-taux');
        Array.prototype.forEach.call(boutons, function (x) { x.classList.remove('est-on'); });
        b.classList.add('est-on');
        rendre();
      });
    });

    rendre();
  }());

  /* ============================================================
     J3 · le tri par colonne
     ============================================================ */
  (function tri() {
    var zone = racine.querySelector('[data-in2-tri]');
    if (!zone) { return; }

    var liste = zone.querySelector('[data-in2-liste]');
    var lignes = Array.prototype.slice.call(liste.querySelectorAll('.j3-li'));
    var entetes = zone.querySelectorAll('[data-in2-col]');

    function valeur(li, col) {
      if (col === 'taux') {
        return (+li.getAttribute('data-prix')) / (+li.getAttribute('data-heures'));
      }
      if (col === 'prix' || col === 'heures') { return +li.getAttribute('data-' + col); }
      return li.getAttribute('data-' + col) || '';
    }

    function ranger(col) {
      var texte = (col === 'nom' || col === 'offre');

      lignes.sort(function (a, b) {
        var va = valeur(a, col), vb = valeur(b, col);
        if (texte) { return String(va).localeCompare(String(vb), 'fr'); }
        return vb - va;                           /* chiffres : du plus grand au plus petit */
      });

      lignes.forEach(function (li) { liste.appendChild(li); });

      /* la barre de fond montre le rapport a la plus grande valeur de la colonne */
      var barres = lignes.map(function (li) { return li.querySelector('.j3-bar'); });
      if (texte) {
        barres.forEach(function (bar) { if (bar) { bar.style.width = '0'; } });
      } else {
        var max = Math.max.apply(null, lignes.map(function (li) { return valeur(li, col); }));
        lignes.forEach(function (li, i) {
          if (barres[i] && max > 0) { barres[i].style.width = (valeur(li, col) / max * 100).toFixed(1) + '%'; }
        });
      }

      Array.prototype.forEach.call(entetes, function (th) {
        th.classList.toggle('est-tri', th.getAttribute('data-in2-col') === col);
      });
    }

    Array.prototype.forEach.call(entetes, function (th) {
      th.addEventListener('click', function () { ranger(th.getAttribute('data-in2-col')); });
    });

    /* la moyenne reelle, calculee et non ecrite a la main */
    var moy = racine.querySelector('[data-in2-moy]');
    if (moy) {
      var prix = 0, heures = 0;
      lignes.forEach(function (li) {
        prix += +li.getAttribute('data-prix');
        heures += +li.getAttribute('data-heures');
      });
      moy.textContent = euros(prix / heures) + ' de l’heure en moyenne';
    }

    ranger('taux');                               /* l'ordre du fichier n'est pas un ordre utile */
  }());

}());
