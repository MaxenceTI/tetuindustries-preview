/* La Resserre : l'accueil. Les arrivages, quatre défauts vus de près,
   une sélection de lots, et la réservation que l'on peut essayer dès le haut de page. */
(function () {
  'use strict';
  var LR = window.LR, $ = LR.$;

  document.addEventListener('DOMContentLoaded', function () {
    /* ---------- Les arrivages de la semaine ---------- */
    var zA = $('#grille-arrivages');
    LR.LOTS.filter(function (l) { return l.neuf; }).slice(0, 4).forEach(function (l, i) { zA.appendChild(LR.carte(l, i)); });

    /* ---------- Quatre défauts, de près ---------- */
    var choix = [
      { id: 'buffet-compas', d: 0, t: 'L’auréole du vase', p: 'Sur le plateau du buffet, à gauche. Le ponçage l’a atténuée sans l’effacer&nbsp;: le placage est trop fin pour insister.' },
      { id: 'fauteuil-cognac', d: 0, t: 'Le vernis usé', p: 'Dix centimètres sur l’accoudoir droit, là où se posait la main. Ciré, pas reverni\u00a0: la patine reste.' },
      { id: 'miroir-pareclose', d: 0, t: 'Le tain piqué', p: 'Une bande de trois centimètres en bas du miroir. C’est ce qui fait qu’il a cent vingt ans.' },
      { id: 'gueridon-marbre', d: 1, t: 'La rouille ancienne', p: 'Sous la cire, au pied du guéridon. Stabilisée, elle ne tache pas le sol et ne progresse plus.' }
    ];
    var h = '';
    choix.forEach(function (c, i) {
      var l = LR.lot(c.id), df = l.defauts[c.d];
      h += '<div class="preuve" data-apparait style="--i:' + i + '">' + LR.defaut(df.d, c.t + ', vue rapprochée du défaut')
        + '<p class="etq etq--vert">Lot ' + l.lot + '</p><h3>' + c.t + '</h3><p>' + c.p + '</p>'
        + '<a class="lien" href="piece.html?p=' + l.id + '">Voir la pièce<span class="sr"> : ' + l.nom + '</span></a></div>';
    });
    $('#preuves').innerHTML = h;

    /* ---------- Une sélection de lots ---------- */
    var zI = $('#grille-accueil');
    ['chaises-bistrot', 'commode-noyer', 'table-ferme', 'lampe-architecte', 'miroir-pareclose', 'service-faience'].forEach(function (id, i) {
      zI.appendChild(LR.carte(LR.lot(id), i));
    });

    /* ---------- Le mur d'inventaire du hero ----------
       Une pièce en vente, et une pièce retenue dans un panier dont le compte à rebours tourne. */
    LR.$$('[data-mur]').forEach(function (el) {
      var l = LR.lot(el.getAttribute('data-mur')), ex = el.classList.contains('mur__exemple');
      var h3 = '<span class="etiquette feuille__num">Lot <b>' + l.lot + '</b></span><span class="mur__vis">' + LR.visuel(l, { sizes: '(max-width: 900px) 36vw, 16vw' }) + '</span>';
      if (ex) {
        el.innerHTML = h3 + '<p class="mur__ex"><span class="etq">Retenue dans un panier</span>'
          + '<span class="compte"><b data-exemple>19 min 42</b></span><span class="jauge" aria-hidden="true"><span data-exemple-j></span></span></p>';
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', 'Pièce retenue dans un panier\u00a0: ' + l.nom + ', lot ' + l.lot + ', avec son compte à rebours de vingt minutes.');
      } else {
        el.href = 'piece.html?p=' + l.id;
        el.innerHTML = h3 + '<span class="mur__leg"><span class="sr">' + l.nom + ', </span>' + LR.euros(l.prix) + '</span>';
      }
    });
    (function () {
      var t = 19 * 60 + 42, b = $('[data-exemple]'), j = $('[data-exemple-j]');
      if (!b) return;
      function tic() {
        t = t > 0 ? t - 1 : LR.RESERVE.minutes * 60;
        b.textContent = LR.texteCompte(t * 1000);
        j.style.transform = 'scaleX(' + (t / (LR.RESERVE.minutes * 60)).toFixed(3) + ')';
      }
      tic();
      setInterval(tic, 1000);
    })();

    /* ---------- L'essai de réservation, dans le hero ---------- */
    var essai = $('#hero-essai'), lot = LR.lot('fauteuil-cognac');
    function peindre() {
      var e = LR.etat(lot), r = LR.reste(lot.id);
      var h2 = '<p class="etq etq--vert">' + (e === 'mienne' ? 'Votre réservation' : e === 'vendue' ? 'Vendu' : 'Réserver une pièce') + '</p>';
      if (e === 'mienne') {
        h2 += '<p class="compte">Réservée pour vous encore <b data-compte="' + lot.id + '">' + LR.texteCompte(r) + '</b></p>'
          + '<span class="jauge" aria-hidden="true"><span data-jauge="' + lot.id + '" style="width:100%"></span></span>'
          + '<p class="cote">Personne d’autre ne peut l’acheter pendant ce temps.</p>'
          + '<button type="button" class="btn btn--trait btn--petit" data-voir>Voir ma liste</button>';
      } else if (e === 'expiree') {
        h2 += '<p class="cote">Le temps est écoulé&nbsp;: le fauteuil est reparti en vente.</p>'
          + '<button type="button" class="btn btn--vert btn--petit" data-reserver>Le réserver à nouveau</button>';
      } else if (e === 'vendue') {
        h2 += '<p class="cote">Ce fauteuil est parti. C’était le seul.</p>'
          + '<a class="btn btn--trait btn--petit" href="piece.html?p=' + lot.id + '">Voir la fiche</a>';
      } else {
        h2 += '<p class="cote">' + lot.nom + ', ' + LR.euros(lot.prix) + '. Un seul exemplaire.</p>'
          + '<button type="button" class="btn btn--vert btn--petit" data-reserver>Réserver ' + LR.RESERVE.minutes + ' minutes</button>';
      }
      essai.innerHTML = h2;
    }
    essai.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-reserver')) {
        if (LR.panier.reserver(lot.id)) {
          LR.dire('Le lot ' + lot.lot + ' est à vous pendant ' + LR.RESERVE.minutes + ' minutes.');
          LR.envol($('.mur__grand img, .mur__grand svg'), LR.panier.ouvrir);
        }
        return;
      }
      if (b.hasAttribute('data-voir')) LR.panier.ouvrir();
    });
    LR.surChangement(function () {
      peindre();
      LR.$$('[data-carte]').forEach(function (el) {
        var l = LR.lot(el.getAttribute('data-carte')), e = LR.etat(l);
        el.className = 'carte est-vu' + (e === 'vendue' ? ' carte--partie' : e === 'autre' ? ' carte--retenue' : '');
        var z = LR.$('.carte__etat', el);
        if (z) z.innerHTML = LR.pastille(e, true);
      });
    });
    peindre();
    LR.observer(document);
  });
})();
