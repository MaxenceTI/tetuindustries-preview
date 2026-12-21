/* =========================================================================
   Tournette : bon cadeau
   Montant ou atelier précis, destinataire, message, date d'envoi, motif.
   L'aperçu SVG se redessine à chaque frappe.
   ========================================================================= */
(function () {
  'use strict';
  var T = window.TRN, $ = T.$, $$ = T.$$;
  var form = $('[data-bon]'); if (!form) return;
  var apercu = $('[data-apercu]'), legende = $('[data-legende]');
  var COURTS = { 'perfectionnement': 'Cylindres et anses', 'stage-week-end': 'Stage week-end' };

  /* ---------- Préparation des champs ---------- */
  var choixAtelier = form.atelier;
  choixAtelier.innerHTML = T.ATELIERS.map(function (a) {
    return '<option value="' + a.id + '">' + a.nom + ', ' + T.euros(a.prix) + '</option>';
  }).join('');
  var pre = new URLSearchParams(location.search).get('a');
  if (T.atelier(pre)) { choixAtelier.value = pre; form.mode.value = 'atelier'; }

  var champDate = form.date;
  var finEnvoi = new Date(T.AUJ.getFullYear(), T.AUJ.getMonth() + 6, T.AUJ.getDate());
  champDate.min = T.cle(T.AUJ); champDate.max = T.cle(finEnvoi); champDate.value = T.cle(T.AUJ);

  var places = 1;
  function nouveauCode() {
    var lettres = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', s = 'TRN-';
    for (var i = 0; i < 8; i++) { if (i === 4) s += '-'; s += lettres.charAt(Math.floor(Math.random() * lettres.length)); }
    return s;
  }
  var code = nouveauCode();
  var validite = new Date(T.AUJ.getFullYear() + 1, T.AUJ.getMonth(), T.AUJ.getDate());

  /* ---------- Lecture du formulaire ---------- */
  function montant() {
    var v = form.montant.value;
    if (v !== 'autre') return +v;
    var n = Math.round(parseFloat(form.libre.value));
    return isNaN(n) ? 0 : n;
  }
  function lire() {
    var mode = form.mode.value, a = T.atelier(choixAtelier.value);
    return {
      mode: mode, atelier: a.id, places: places, montant: montant(),
      pour: form.pour.value.trim(), de: form.de.value.trim(), message: form.message.value.trim(),
      canal: form.canal.value, mail: form.mail.value.trim(), envoi: champDate.value,
      theme: form.theme.value, code: code,
      prix: mode === 'atelier' ? a.prix * places : montant()
    };
  }

  /* ---------- Rendu ---------- */
  var dernierTheme = null;
  function rendre() {
    var b = lire(), a = T.atelier(b.atelier);
    $('[data-zone="montant"]').hidden = b.mode !== 'montant';
    $('[data-zone="atelier"]').hidden = b.mode !== 'atelier';
    $('[data-zone="email"]').hidden = b.canal !== 'email';
    $('[data-libre]').hidden = form.montant.value !== 'autre';

    /* places : jusqu'à 4, ou la capacité de l'atelier */
    var maxPlaces = Math.min(4, a.places);
    if (places > maxPlaces) { places = maxPlaces; b.places = places; b.prix = a.prix * places; }
    $('[data-places-n]').textContent = places;
    $('[data-places="-1"]').disabled = places <= 1;
    $('[data-places="1"]').disabled = places >= maxPlaces;
    $('[data-places-aide]').textContent = a.unite === 'personne' ? T.euros(a.prix) + ' la place' : T.euros(a.prix) + ' ' + a.parUnite + ', compté par ' + a.unite;

    /* idée : ce que le montant permet de s'offrir */
    var idee = $('[data-idee]');
    if (b.mode === 'montant') {
      var possibles = T.ATELIERS.filter(function (x) { return x.prix <= b.montant; }).sort(function (x, y) { return y.prix - x.prix; });
      var qui = b.pour || 'la personne';
      if (!b.montant) idee.textContent = 'Indiquez un montant entre 20 et 400 €.';
      else if (!possibles.length) idee.textContent = 'Ce montant se complète au moment de réserver : le premier atelier est à 28 €.';
      else idee.innerHTML = 'Avec ' + T.euros(b.montant) + ', ' + T.propre(qui) + ' peut choisir parmi ' + (possibles.length === 1 ? 'un atelier' : possibles.length + ' ateliers') +
        ', dont <a href="produit.html?a=' + possibles[0].id + '">' + possibles[0].nom + '</a>. Le solde reste utilisable pendant douze mois.';
    }

    /* le bon */
    var valeur, sous;
    if (b.mode === 'atelier') {
      valeur = COURTS[a.id] || a.nom;
      sous = places + ' ' + (a.unite === 'personne' ? (places > 1 ? 'places' : 'place') : (places > 1 ? a.unites : a.unite)) + ', date au choix';
    } else {
      valeur = b.montant ? T.euros(b.montant) : '… €';
      sous = 'sur tous les ateliers';
    }
    apercu.innerHTML = T.bonSVG({
      theme: b.theme, pour: b.pour, de: b.de, message: b.message, valeur: valeur, sous: sous, code: code,
      validite: 'Valable 12 mois, jusqu’au ' + T.dateSimple(validite, true),
      alt: 'Aperçu du bon cadeau : ' + (b.mode === 'atelier' ? a.nom + ', ' + sous : valeur + ' ' + sous) + (b.pour ? ', pour ' + b.pour : '') + (b.de ? ', de la part de ' + b.de : '') + '.'
    });
    if (dernierTheme && dernierTheme !== b.theme) {
      var svg = $('.bon', apercu); svg.classList.add('bouge');
      setTimeout(function () { svg.classList.remove('bouge'); }, 60);
    }
    dernierTheme = b.theme;

    /* légende et total */
    var qui2 = b.pour ? T.propre(b.pour) : 'Le destinataire';
    if (b.canal === 'email') {
      var d = b.envoi ? T.date(b.envoi) : null;
      var quand = !d || isNaN(d) ? 'à la date choisie' : (T.cle(d) === T.cle(T.AUJ) ? 'dès aujourd’hui' : 'le ' + T.dateLongue(d, d.getFullYear() !== T.AUJ.getFullYear()));
      legende.innerHTML = '<strong>' + qui2 + ' recevra ce bon par e-mail ' + quand + '.</strong>Vous en recevez une copie, avec la facture, dès la commande.';
    } else {
      legende.innerHTML = '<strong>Vous recevez ce bon en PDF dès la commande.</strong>À imprimer au format A5, ou à glisser dans une enveloppe à la main.';
    }
    $$('[data-total]').forEach(function (el) { el.textContent = b.prix ? T.euros(b.prix) : '… €'; });
    $$('[data-total-lib]').forEach(function (el) {
      el.textContent = b.mode === 'atelier' ? places + ' × ' + (COURTS[a.id] || a.nom) : 'Bon cadeau';
    });
    $('[data-compteur]').textContent = form.message.value.length + ' / 140';
  }

  form.addEventListener('input', function (e) {
    if (e.target.getAttribute('aria-invalid')) effacerErreur(e.target);
    rendre();
  });
  form.addEventListener('change', function (e) {
    if (e.target.name === 'montant') {
      effacerErreur(form.libre);
      if (e.target.value === 'autre') { rendre(); form.libre.focus(); return; }
    }
    rendre();
  });
  form.addEventListener('click', function (e) {
    var p = e.target.closest('[data-places]'); if (!p) return;
    places += +p.getAttribute('data-places');
    rendre();
    if (p.disabled) { var autre = $('[data-places]:not(:disabled)', form); if (autre) autre.focus(); }
  });

  /* ---------- Validation ---------- */
  function erreur(champ, id, texte) {
    champ.setAttribute('aria-invalid', 'true');
    $('#' + id).textContent = texte;
    return champ;
  }
  function effacerErreur(champ) {
    champ.removeAttribute('aria-invalid');
    var id = (champ.getAttribute('aria-describedby') || '').split(' ').filter(function (x) { return x.indexOf('err-') === 0; })[0];
    if (id) $('#' + id).textContent = '';
  }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var b = lire(), fautes = [];
    [form.libre, form.pour, form.de, form.mail, champDate].forEach(effacerErreur);
    if (b.mode === 'montant' && form.montant.value === 'autre' && (b.montant < 20 || b.montant > 400)) {
      fautes.push(erreur(form.libre, 'err-montant', 'Choisissez un montant entre 20 et 400 €.'));
    }
    if (!b.pour) fautes.push(erreur(form.pour, 'err-pour', 'Indiquez le prénom de la personne qui recevra le bon.'));
    if (!b.de) fautes.push(erreur(form.de, 'err-de', 'Indiquez votre prénom, il figure sur le bon.'));
    if (b.canal === 'email') {
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(b.mail)) {
        fautes.push(erreur(form.mail, 'err-mail', b.mail ? 'Cette adresse semble incomplète : il faut un @ et un point.' : 'Indiquez l’e-mail du destinataire, ou choisissez «\u00a0À imprimer\u00a0».'));
      }
      if (!b.envoi || b.envoi < champDate.min || b.envoi > champDate.max) {
        fautes.push(erreur(champDate, 'err-date', 'Choisissez une date entre aujourd’hui et le ' + T.dateSimple(finEnvoi, true) + '.'));
      }
    }
    if (fautes.length) { fautes[0].focus(); return; }

    T.panier.ajouterBon({
      mode: b.mode, atelier: b.atelier, places: b.places, montant: b.montant,
      pour: b.pour, de: b.de, message: b.message, canal: b.canal, envoi: b.envoi, theme: b.theme, code: b.code
    });
    code = nouveauCode();
    rendre();
    T.ouvrirPanier(e.submitter || $('button[type="submit"]', form));
  });

  rendre();
})();
