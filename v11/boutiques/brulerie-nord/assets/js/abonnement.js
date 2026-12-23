/* =========================================================================
   Brûlerie Nord : composer son abonnement
   Quatre choix. Prix par envoi, prix par tasse, économie et dates des
   quatre premiers envois recalculés à chaque changement.
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN, D = BN.dessin, $ = BN.$, $$ = BN.$$, esc = D.esc;
  var form = $('[data-compo]'), ticket = $('[data-ticket]'), barre = $('[data-barre]');
  if (!form || !ticket) return;

  var q = new URLSearchParams(location.search);
  function parmi(v, liste, defaut) { return liste.indexOf(v) > -1 ? v : defaut; }
  var etat = {
    cafe: BN.cafe(q.get('cafe')) ? q.get('cafe') : 'selection',
    mouture: parmi(q.get('mouture'), BN.MOUTURES.map(function (m) { return m.id; }), 'grains'),
    taille: parmi(+q.get('taille'), [250, 500, 1000], 250),
    rythme: parmi(+q.get('rythme'), BN.RYTHMES, 3)
  };
  var conseil = null;
  var premier = BN.prochainEnvoi();

  /* ---------- Construction des choix ---------- */
  function construire() {
    var s = BN.SELECTION;
    var h = '<label class="opt opt--cafe opt--sel"><input type="radio" name="cafe" value="selection"><span class="opt__c">' + D.sachet(s, { mini: true, deco: true }) +
      '<span class="opt__t">La sélection du torréfacteur</span><span class="opt__d">Un café différent à chaque envoi, choisi le lundi selon les arrivages.</span><span class="opt__p">' + BN.euro(BN.prixAbo(s, 250)) + '<br>les 250 g</span></span></label>';
    BN.CAFES.forEach(function (c) {
      h += '<label class="opt opt--cafe"><input type="radio" name="cafe" value="' + c.id + '"><span class="opt__c">' + D.sachet(c, { mini: true, deco: true }) +
        '<span class="opt__n">N° ' + c.n + ' · ' + BN.euro(BN.prixAbo(c, 250)) + '</span><span class="opt__t">' + esc(c.nom) + '</span><span class="opt__d">' + esc(c.notes.join(', ')) + '</span></span></label>';
    });
    $('[data-choix="cafe"]').innerHTML = h;

    $('[data-choix="mouture"]').innerHTML = BN.MOUTURES.map(function (m) {
      return '<label class="opt opt--caf"><input type="radio" name="mouture" value="' + m.id + '"><span class="opt__c">' + D.cafetiere(m.id) + '<span class="opt__t">' + m.court + '</span></span></label>';
    }).join('');

    $('[data-choix="taille"]').innerHTML = BN.TAILLES.map(function (t) {
      return '<label class="opt opt--taille" data-opt-taille="' + t.g + '"><input type="radio" name="taille" value="' + t.g + '"><span class="opt__c"><span class="opt__t">' + t.nom + '</span><span class="opt__d" data-tasses="' + t.g + '"></span><span class="opt__p" data-prix="' + t.g + '"></span></span></label>';
    }).join('');

    $('[data-choix="rythme"]').innerHTML = BN.RYTHMES.map(function (r) {
      var pts = '<span class="points" aria-hidden="true"><i></i><b style="width:' + (r * 9) + 'px"></b><i></i><b style="width:' + (r * 9) + 'px"></b><i></i></span>';
      return '<label class="opt opt--rythme" data-opt-rythme="' + r + '"><input type="radio" name="rythme" value="' + r + '"><span class="opt__c"><span class="opt__s">Toutes les</span><span class="opt__t">' + r + ' semaines</span>' + pts + '<span class="opt__d" data-suite="' + r + '"></span></span></label>';
    }).join('');
  }

  function cocher(nom, val) {
    var el = form.querySelector('input[name="' + nom + '"][value="' + val + '"]');
    if (el) el.checked = true;
  }

  function etiquetteConseil() {
    $$('.opt__tag', form).forEach(function (el) { el.remove(); });
    if (!conseil) return;
    [['taille', conseil.taille], ['rythme', conseil.rythme]].forEach(function (p) {
      var el = $('[data-opt-' + p[0] + '="' + p[1] + '"]', form);
      if (el) el.insertAdjacentHTML('beforeend', '<span class="opt__tag">Conseillé</span>');
    });
  }

  /* ---------- Calcul et affichage ---------- */
  function maj(anime) {
    var c = BN.cafe(etat.cafe), m = BN.mouture(etat.mouture), t = BN.taille(etat.taille);
    var pu = BN.prixUnite(c, etat.taille), pa = BN.prixAbo(c, etat.taille);
    var eco = pu - pa, parAn = eco * 52 / etat.rythme;
    var nbT = BN.tasses(etat.taille, etat.mouture), pt = BN.prixTasse(pa, etat.taille, etat.mouture);
    var dates = BN.envois(premier, etat.rythme, 4);
    var nom = c.nomLong || ('N° ' + c.n + ' ' + c.nom);

    cocher('cafe', etat.cafe); cocher('mouture', etat.mouture); cocher('taille', etat.taille); cocher('rythme', etat.rythme);

    $('[data-note-mouture]').innerHTML = '<strong>' + m.nom + '.</strong> ' + m.detail + ' Comptez ' + m.dose + ' g pour ' + m.tasse + '.';
    BN.TAILLES.forEach(function (x) {
      $('[data-tasses="' + x.g + '"]', form).textContent = 'Environ ' + BN.tasses(x.g, etat.mouture) + ' tasses';
      $('[data-prix="' + x.g + '"]', form).textContent = BN.euro(BN.prixAbo(c, x.g)) + ' par envoi';
    });
    BN.RYTHMES.forEach(function (r) {
      $('[data-suite="' + r + '"]', form).textContent = 'Deuxième envoi le ' + BN.dateCourte(BN.envoiDe(BN.plus(premier, r * 7)));
    });
    etiquetteConseil();

    /* ticket */
    var h = '<div class="ticket__tete"><div><p>Votre abonnement</p><strong>' + esc(nom) + '</strong></div>' + D.sachet(c, { mini: true, deco: true }) + '</div>';
    h += '<dl class="ticket__lignes">';
    h += '<div class="ticket__l"><dt>Mouture</dt><dd>' + (m.id === 'grains' ? 'En grains' : 'Pour ' + m.court.toLowerCase()) + '</dd></div>';
    h += '<div class="ticket__l"><dt>Quantité</dt><dd>' + t.nom + ', env. ' + nbT + ' tasses</dd></div>';
    h += '<div class="ticket__l"><dt>Rythme</dt><dd>Toutes les ' + etat.rythme + ' semaines</dd></div>';
    h += '<div class="ticket__l"><dt>Livraison</dt><dd>Offerte</dd></div>';
    h += '</dl>';
    h += '<dl><div class="ticket__prix"><dt>Par envoi</dt><dd' + (anime ? ' class="bouge"' : '') + '>' + BN.euro(pa) + '</dd></div>';
    h += '<div class="ticket__l"><dt>À l’unité</dt><dd><s>' + BN.euro(pu) + '</s></dd></div>';
    h += '<div class="ticket__l"><dt>La tasse</dt><dd>' + BN.euro(pt) + '</dd></div></dl>';
    h += '<p class="ticket__eco">' + BN.ico('coche') + '<span><strong>' + BN.euro(eco) + ' de moins à chaque envoi</strong>, soit environ ' + Math.round(parAn) + ' € sur un an.</span></p>';
    h += '<div class="ticket__dates"><h3>Vos quatre premiers envois</h3><ol>';
    dates.forEach(function (d, i) {
      var quoi = c.id === 'selection' ? BN.cafeSelection(d).nom : (i === 0 ? 'torréfié le ' + BN.dateTampon(BN.torrefDe(d)).replace('.', '/') : '');
      h += '<li><span>' + BN.jour(d).slice(0, 3) + '. ' + BN.dateCourte(d) + '</span><span>' + esc(quoi) + '</span></li>';
    });
    h += '</ol></div>';
    h += '<button type="button" class="btn btn--plein btn--large" data-ajouter>Ajouter au panier' + BN.ico('fleche', 'ico--fl') + '</button>';
    h += '<p class="ticket__note">Sans engagement. Vous décalez, sautez un envoi ou arrêtez en un clic depuis votre espace.</p>';
    ticket.innerHTML = h;
    ticket.classList.toggle('est-maj', !!anime);

    /* barre collante (petits écrans) */
    if (barre) {
      barre.innerHTML = '<a href="#recap" aria-label="Voir le récapitulatif : ' + esc(nom) + ', ' + t.nom + ', toutes les ' + etat.rythme + ' semaines, ' + BN.euro(pa) + ' par envoi">' +
        '<span class="compo-barre__h">' + esc(c.nomLong ? 'Sélection' : c.nom) + ' · ' + t.nom + ' · ' + etat.rythme + ' sem.</span>' +
        '<span class="compo-barre__p' + (anime ? ' bouge' : '') + '">' + BN.euro(pa) + ' <small>par envoi</small></span>' +
        '<span class="compo-barre__s">' + BN.euro(pt) + ' la tasse, ' + BN.euro(eco) + ' de moins</span></a>' +
        '<button type="button" class="btn btn--creme" data-ajouter>Ajouter</button>';
    }
  }

  /* ---------- Assistant ---------- */
  construire();
  var assistant = BN.assistant($('[data-assistant="compo"]'), {
    tasses: +q.get('tasses') || 2,
    mouture: function () { return etat.mouture; },
    cafe: function () { return BN.cafe(etat.cafe); },
    surChange: function (c) { conseil = c; etiquetteConseil(); },
    action: function (c) {
      if (c.taille === etat.taille && c.rythme === etat.rythme) {
        return '<span class="assistant__ok">' + BN.ico('coche') + 'C’est le réglage actuel de votre abonnement.</span>';
      }
      return '<button type="button" class="btn btn--encre btn--petit" data-appliquer>Appliquer ce réglage</button>';
    }
  });
  maj(false);

  /* ---------- Événements ---------- */
  form.addEventListener('change', function (e) {
    var t = e.target;
    if (!t.name || !(t.name in etat)) return;
    etat[t.name] = (t.name === 'taille' || t.name === 'rythme') ? +t.value : t.value;
    maj(true);
    assistant.rendre();
  });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  form.addEventListener('click', function (e) {
    if (!e.target.closest('[data-appliquer]') || !conseil) return;
    etat.taille = conseil.taille; etat.rythme = conseil.rythme;
    maj(true);
    assistant.rendre();
    BN.annonce('Réglage appliqué : ' + BN.taille(etat.taille).nom + ', ' + BN.rythmeTexte(etat.rythme) + '.');
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('[data-ajouter]')) return;
    BN.panier.ajouter({ type: 'abo', cafe: etat.cafe, mouture: etat.mouture, taille: etat.taille, rythme: etat.rythme, qte: 1 });
  });
})();
