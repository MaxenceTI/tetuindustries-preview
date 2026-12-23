/* =========================================================================
   Brûlerie Nord : l'espace abonné
   Décaler, sauter, changer de café, mettre en pause, arrêter. Chaque action
   met à jour le prochain envoi, le calendrier, la liste et le journal.
   L'état est gardé le temps de la visite (sessionStorage).
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN, D = BN.dessin, $ = BN.$, $$ = BN.$$, esc = D.esc;
  var zProchain = $('[data-prochain]');
  if (!zProchain) return;
  var zCal = $('[data-cal]'), zEnvois = $('[data-envois]'), zJournal = $('[data-journal]'), zFormule = $('[data-formule]'), zStatut = $('[data-statut]'), zResume = $('[data-cal-resume]');

  var CLE = 'bn-abo';
  var auj = BN.aujourdhui();
  var SEMAINES = 12;

  /* ---------- État ---------- */
  function heure() { var d = new Date(); return ('0' + d.getHours()).slice(-2) + 'h' + ('0' + d.getMinutes()).slice(-2); }
  function nouveau(l) {
    return {
      cafe: l.cafe, mouture: l.mouture, taille: +l.taille, rythme: +l.rythme, qte: +l.qte || 1,
      statut: 'actif', prochain: BN.iso(BN.prochainEnvoi()), reprise: null, sautes: [], journal: []
    };
  }
  var etat;
  var recu = BN.memoire.lire('bn-abo-nouveau', null);
  if (recu && BN.cafe(recu.cafe)) {
    etat = nouveau(recu);
    etat.journal.push({ h: heure(), t: 'Abonnement créé : ' + nomCafe(BN.cafe(recu.cafe)) + ', ' + BN.taille(recu.taille).nom + ', ' + BN.rythmeTexte(recu.rythme) + '.' });
    BN.memoire.oter('bn-abo-nouveau');
  } else {
    etat = BN.memoire.lire(CLE, null) || nouveau({ cafe: 'estaminet', mouture: 'filtre', taille: 500, rythme: 3, qte: 1 });
  }
  /* un envoi ne peut pas être dans le passé */
  (function () {
    var min = BN.prochainEnvoi(), p = BN.deIso(etat.prochain);
    while (p < min) p = BN.plus(p, etat.rythme * 7);
    etat.prochain = BN.iso(BN.envoiDe(p));
  })();
  function garder() { BN.memoire.ecrire(CLE, etat); }
  garder();

  function nomCafe(c) { return c.nomLong || ('N° ' + c.n + ' ' + c.nom); }
  function cafeEnvoi(d) { var c = BN.cafe(etat.cafe); return c.id === 'selection' ? BN.cafeSelection(d) : c; }
  function prix() { return BN.prixAbo(BN.cafe(etat.cafe), etat.taille) * etat.qte; }
  function moutureTexte() { var m = BN.mouture(etat.mouture); return m.id === 'grains' ? 'En grains' : 'Moulu ' + m.court.toLowerCase(); }
  function prochains(nb) {
    if (etat.statut === 'arrete') return [];
    if (etat.statut === 'pause' && !etat.reprise) return [];
    return BN.envois(BN.deIso(etat.prochain), etat.rythme, nb);
  }
  function noter(texte) { etat.journal.unshift({ h: heure(), t: texte }); etat.journal = etat.journal.slice(0, 12); }

  /* ---------- Rendu : prochain envoi et actions ---------- */
  function bouton(action, ico, texte, classe) {
    return '<button type="button" class="btn ' + (classe || '') + '" data-action="' + action + '">' + BN.ico(ico) + texte + '</button>';
  }

  function rendreProchain(anime) {
    var c = BN.cafe(etat.cafe), d = BN.deIso(etat.prochain), ce = cafeEnvoi(d);
    var h = '', corps = '', actions = '';
    zProchain.setAttribute('data-etat', etat.statut);
    zProchain.style.setProperty('--c', ce.sac);

    h += '<div class="prochain__vis"><span class="mono">' + (etat.statut === 'actif' ? 'Lot ' + BN.lot(ce, BN.torrefDe(d)) : etat.statut === 'pause' ? 'En pause' : 'Arrêté') + '</span>' + D.sachet(ce, { taille: etat.taille, mouture: etat.mouture, torref: BN.torrefDe(d) }) + '</div>';

    if (etat.statut === 'actif') {
      corps += '<p class="prochain__sur">Prochain envoi</p>';
      corps += '<h2 class="prochain__date' + (anime ? ' bouge' : '') + '" id="prochain-t">' + BN.dateLongue(d) + '</h2>';
      corps += '<ul class="prochain__contenu" aria-label="Contenu de l’envoi"><li>' + (c.id === 'selection' ? 'Sélection : ' : '') + 'N° ' + ce.n + ' ' + esc(ce.nom) + '</li><li>' + (etat.qte > 1 ? etat.qte + ' × ' : '') + BN.taille(etat.taille).nom + '</li><li>' + moutureTexte() + '</li><li>' + BN.euro(prix()) + '</li></ul>';
      corps += '<p class="prochain__detail">Torréfié le <strong>' + BN.dateLongue(BN.torrefDe(d)) + '</strong>' + (BN.semaine(d).decale ? ' (le lundi est férié)' : '') + ', notes de ' + esc(ce.notes.join(', ')) + '. Tout reste modifiable jusqu’au ' + BN.dateLongue(BN.clotureDe(d)) + ', minuit.</p>';
      actions = bouton('decaler', 'decaler', 'Décaler d’une semaine') + bouton('sauter', 'sauter', 'Sauter cet envoi') + bouton('changer', 'echanger', 'Changer de café') + bouton('pause', 'pause', 'Mettre en pause') + bouton('arreter', 'arret', 'Arrêter');
    } else if (etat.statut === 'pause') {
      corps += '<p class="prochain__sur">Abonnement en pause</p>';
      corps += '<h2 class="prochain__date' + (anime ? ' bouge' : '') + '" id="prochain-t">' + (etat.reprise ? 'Reprise le ' + BN.dateLongue(d) : 'Sans date de reprise') + '</h2>';
      corps += '<p class="prochain__detail">' + (etat.reprise ? 'D’ici là, rien ne part et rien n’est prélevé. Le premier sachet de la reprise sera torréfié le <strong>' + BN.dateLongue(BN.torrefDe(d)) + '</strong>.' : 'Rien ne part et rien n’est prélevé tant que vous ne reprenez pas. Votre formule est gardée telle quelle.') + '</p>';
      actions = bouton('reprendre', 'lecture', 'Reprendre', 'btn--plein') + bouton('changer', 'echanger', 'Changer de café') + bouton('arreter', 'arret', 'Arrêter');
    } else {
      corps += '<p class="prochain__sur">Abonnement arrêté</p>';
      corps += '<h2 class="prochain__date' + (anime ? ' bouge' : '') + '" id="prochain-t">Aucun envoi prévu</h2>';
      corps += '<p class="prochain__detail">C’est fait, en un clic. Aucun sachet ne partira et rien ne sera prélevé. Si le café vous manque, l’abonnement se relance ici avec la même formule.</p>';
      actions = bouton('relancer', 'lecture', 'Relancer l’abonnement', 'btn--plein') + '<a class="btn" href="collection.html">' + BN.ico('tasse') + 'Acheter à l’unité</a>';
    }
    h += '<div class="prochain__corps">' + corps + '<div class="actions" role="group" aria-label="Gérer l’abonnement">' + actions + '</div>';
    if (etat.statut === 'actif') h += '<p class="actions__note">Sans engagement. «\u00a0Arrêter\u00a0» prend effet tout de suite, sans étape supplémentaire.</p>';
    h += '</div>';
    zProchain.innerHTML = h;
  }

  /* ---------- Rendu : calendrier ---------- */
  function rendreCalendrier(anime) {
    var debut = BN.plus(auj, -((auj.getDay() + 6) % 7));
    var envois = {}, torrefs = {}, sautes = {};
    prochains(8).forEach(function (d) { envois[BN.iso(d)] = 1; torrefs[BN.iso(BN.torrefDe(d))] = 1; });
    etat.sautes.forEach(function (s) { sautes[s] = 1; });
    var pauseFin = etat.statut === 'pause' ? (etat.reprise ? BN.torrefDe(BN.deIso(etat.prochain)) : BN.plus(debut, SEMAINES * 7)) : null;

    var h = ['L', 'M', 'M', 'J', 'V', 'S', 'D'].map(function (j) { return '<span class="cal__j">' + j + '</span>'; }).join('');
    for (var i = 0; i < SEMAINES * 7; i++) {
      var d = BN.plus(debut, i), k = BN.iso(d), cl = 'cal__c';
      if (d < auj) cl += ' passe';
      if (k === BN.iso(auj)) cl += ' auj';
      if (envois[k]) cl += ' envoi';
      else if (sautes[k]) cl += ' saute';
      else if (torrefs[k]) cl += ' torref';
      if (pauseFin && d > auj && d < pauseFin) cl += ' pause';
      h += '<span class="' + cl + '">' + (d.getDate() === 1 || i === 0 ? '<em>' + BN.MOIS_C[d.getMonth()] + '</em>' : '') + '<span>' + d.getDate() + '</span></span>';
    }
    zCal.innerHTML = h;
    zCal.classList.toggle('anime', !!anime);
  }

  /* ---------- Rendu : liste des envois ---------- */
  function rendreEnvois(anime) {
    var c = BN.cafe(etat.cafe), liste = [];
    etat.sautes.forEach(function (s) { var d = BN.deIso(s); if (d >= auj) liste.push({ d: d, saute: true }); });
    prochains(4).forEach(function (d) { liste.push({ d: d }); });
    liste.sort(function (a, b) { return a.d - b.d; });

    if (etat.statut === 'arrete') {
      zEnvois.innerHTML = '<p class="envois__vide">Aucun envoi au calendrier. L’abonnement est arrêté\u00a0: rien ne part, rien n’est prélevé.</p>';
      zResume.textContent = 'Aucun envoi prévu';
      return;
    }
    if (etat.statut === 'pause' && !etat.reprise) {
      zEnvois.innerHTML = '<p class="envois__vide">En pause, sans date de reprise. Les envois reviendront au calendrier dès que vous reprendrez.</p>';
      zResume.textContent = 'En pause';
      return;
    }
    var premierVu = false;
    var h = '<ol class="envois">';
    liste.forEach(function (x) {
      var ce = cafeEnvoi(x.d), tag = '';
      if (x.saute) tag = '<span class="tag">Sauté</span>';
      else if (!premierVu) { premierVu = true; tag = '<span class="tag tag--prochain">' + (etat.statut === 'pause' ? 'Reprise' : 'Prochain') + '</span>'; }
      h += '<li class="' + (x.saute ? 'saute' : '') + (anime ? ' entre' : '') + '">';
      h += '<p class="envois__d"><small>' + BN.jour(x.d) + '</small>' + BN.dateCourte(x.d) + '</p>';
      h += '<p class="envois__c"><strong>' + (c.id === 'selection' ? 'Sélection : ' : 'N° ' + ce.n + ' ') + esc(ce.nom) + '</strong><span>' + BN.taille(etat.taille).nom + ', ' + moutureTexte().toLowerCase() + '</span></p>';
      h += '<p class="envois__p">' + (x.saute ? '' : BN.euro(prix()) + ' ') + tag + '</p></li>';
    });
    h += '</ol>';
    zEnvois.innerHTML = h;
    zResume.textContent = etat.statut === 'pause' ? 'Reprise le ' + BN.dateCourte(BN.deIso(etat.prochain)) : 'Un envoi ' + BN.rythmeTexte(etat.rythme);
  }

  /* ---------- Rendu : journal, formule, statut ---------- */
  function rendreJournal(anime) {
    if (!etat.journal.length) {
      zJournal.innerHTML = '<p class="journal__vide">Rien pour l’instant. Décalez un envoi ou changez de café\u00a0: la trace apparaît ici, avec l’heure.</p>';
      return;
    }
    zJournal.innerHTML = '<ol class="journal">' + etat.journal.map(function (j, i) {
      return '<li' + (anime && i === 0 ? ' class="entre"' : '') + '><time>' + j.h + '</time><span>' + esc(j.t) + '</span></li>';
    }).join('') + '</ol>';
  }

  function rendreFormule() {
    var c = BN.cafe(etat.cafe);
    var h = '<h2>Votre formule</h2><dl>';
    h += '<div><dt>Café</dt><dd>' + esc(nomCafe(c)) + '</dd></div>';
    h += '<div><dt>Mouture</dt><dd>' + moutureTexte() + '</dd></div>';
    h += '<div><dt>Quantité</dt><dd>' + (etat.qte > 1 ? etat.qte + ' × ' : '') + BN.taille(etat.taille).nom + '</dd></div>';
    h += '<div><dt>Rythme</dt><dd>Toutes les ' + etat.rythme + ' semaines</dd></div>';
    h += '<div><dt>Livraison</dt><dd>Offerte</dd></div>';
    h += '<div class="total"><dt>Par envoi</dt><dd>' + BN.euro(prix()) + '</dd></div></dl>';
    h += '<a class="lien-fl" href="abonnement.html?cafe=' + etat.cafe + '&amp;mouture=' + etat.mouture + '&amp;taille=' + etat.taille + '&amp;rythme=' + etat.rythme + '">Recomposer la formule' + BN.ico('fleche', 'ico--fl') + '</a>';
    zFormule.innerHTML = h;
  }

  function rendre(anime, action) {
    rendreProchain(anime); rendreCalendrier(anime); rendreEnvois(anime); rendreJournal(anime); rendreFormule();
    zStatut.setAttribute('data-etat', etat.statut);
    zStatut.textContent = etat.statut === 'actif' ? 'Actif' : etat.statut === 'pause' ? 'En pause' : 'Arrêté';
    if (action) {
      var b = $('[data-action="' + action + '"]', zProchain) || $('[data-action]', zProchain);
      if (b) b.focus({ preventScroll: true });
    }
  }

  function appliquer(texte, action) {
    noter(texte);
    garder();
    rendre(true, action);
    BN.annonce(texte);
  }

  /* ---------- Fenêtres : changer de café, mettre en pause ---------- */
  var dlgCafe, dlgPause;

  function fenetre(id, titre, corps) {
    var d = document.createElement('dialog');
    d.className = 'modale';
    d.setAttribute('aria-labelledby', id + '-t');
    d.innerHTML = '<div class="modale__tete"><h2 id="' + id + '-t">' + titre + '</h2><button type="button" class="ferme" data-fermer aria-label="Fermer">' + BN.ico('croix') + '</button></div><form class="modale__corps" novalidate>' + corps + '</form>';
    document.body.appendChild(d);
    BN.brancherFenetre(d);
    return d;
  }

  function ouvrirCafe() {
    if (!dlgCafe) {
      var s = BN.SELECTION;
      var o = '<label class="opt opt--cafe"><input type="radio" name="cafe" value="selection"><span class="opt__c">' + D.sachet(s, { mini: true, deco: true }) + '<span class="opt__n">' + BN.euro(BN.prixAbo(s, 250)) + ' les 250 g</span><span class="opt__t">La sélection</span><span class="opt__d">un café différent à chaque envoi</span></span></label>';
      BN.CAFES.forEach(function (c) {
        o += '<label class="opt opt--cafe"><input type="radio" name="cafe" value="' + c.id + '"><span class="opt__c">' + D.sachet(c, { mini: true, deco: true }) + '<span class="opt__n">N° ' + c.n + ' · ' + BN.euro(BN.prixAbo(c, 250)) + '</span><span class="opt__t">' + esc(c.nom) + '</span><span class="opt__d">' + esc(c.notes.join(', ')) + '</span></span></label>';
      });
      dlgCafe = fenetre('dlg-cafe', 'Changer de café', '<p>Le changement vaut pour le prochain envoi et les suivants. Mouture, quantité et rythme ne bougent pas.</p><div class="opts opts--cafes" role="radiogroup" aria-labelledby="dlg-cafe-t">' + o + '</div><div class="modale__bas"><button type="button" class="btn" data-fermer>Annuler</button><button type="submit" class="btn btn--plein">Choisir ce café</button></div>');
      $('form', dlgCafe).addEventListener('submit', function (e) {
        e.preventDefault();
        var v = $('input[name="cafe"]:checked', dlgCafe);
        BN.fermer(dlgCafe);
        if (!v || v.value === etat.cafe) return;
        etat.cafe = v.value;
        var c = BN.cafe(etat.cafe);
        appliquer('Café changé : ' + nomCafe(c) + ' dès le prochain envoi, ' + BN.euro(prix()).replace(' ', ' ') + ' par envoi.', 'changer');
      });
    }
    var actuel = $('input[name="cafe"][value="' + etat.cafe + '"]', dlgCafe);
    if (actuel) actuel.checked = true;
    BN.ouvrir(dlgCafe);
    if (actuel) actuel.focus();
  }

  function ouvrirPause() {
    if (dlgPause) dlgPause.remove();
    var p = BN.deIso(etat.prochain);
    var o = [4, 8].map(function (n, i) {
      return '<label class="opt opt--rythme"><input type="radio" name="duree" value="' + n + '"' + (i === 0 ? ' checked' : '') + '><span class="opt__c"><span class="opt__s">Pause de</span><span class="opt__t">' + n + ' semaines</span><span class="opt__d">Reprise le ' + BN.dateCourte(BN.envoiDe(BN.plus(p, n * 7))) + '</span></span></label>';
    }).join('');
    o += '<label class="opt opt--rythme"><input type="radio" name="duree" value="0"><span class="opt__c"><span class="opt__s">Pause</span><span class="opt__t">Sans date</span><span class="opt__d">Vous reprenez quand vous voulez</span></span></label>';
    dlgPause = fenetre('dlg-pause', 'Mettre en pause', '<p>Pendant la pause, rien ne part et rien n’est prélevé. Votre formule est gardée, et vous pouvez reprendre à tout moment.</p><div class="opts opts--3" role="radiogroup" aria-labelledby="dlg-pause-t">' + o + '</div><div class="modale__bas"><button type="button" class="btn" data-fermer>Annuler</button><button type="submit" class="btn btn--plein">Mettre en pause</button></div>');
    $('form', dlgPause).addEventListener('submit', function (e) {
      e.preventDefault();
      var n = +$('input[name="duree"]:checked', dlgPause).value;
      BN.fermer(dlgPause);
      etat.statut = 'pause';
      if (n) {
        etat.prochain = BN.iso(BN.envoiDe(BN.plus(p, n * 7)));
        etat.reprise = etat.prochain;
        appliquer('Abonnement en pause ' + n + ' semaines. Reprise le ' + BN.dateLongue(BN.deIso(etat.prochain)) + '.', 'reprendre');
      } else {
        etat.reprise = null;
        appliquer('Abonnement en pause, sans date de reprise.', 'reprendre');
      }
    });
    BN.ouvrir(dlgPause);
    $('input[name="duree"]:checked', dlgPause).focus();
  }

  /* ---------- Actions ---------- */
  zProchain.addEventListener('click', function (e) {
    var b = e.target.closest('[data-action]');
    if (!b) return;
    var a = b.getAttribute('data-action'), p = BN.deIso(etat.prochain);
    if (a === 'decaler') {
      var decale = BN.envoiDe(BN.plus(p, 7));
      etat.prochain = BN.iso(decale);
      appliquer('Envoi décalé d’une semaine\u00a0: il partira le ' + BN.dateLongue(decale) + '.', a);
    } else if (a === 'sauter') {
      etat.sautes.push(etat.prochain);
      etat.sautes = etat.sautes.slice(-6);
      var suivant = BN.envoiDe(BN.plus(p, etat.rythme * 7));
      etat.prochain = BN.iso(suivant);
      appliquer('Envoi du ' + BN.dateMoyenne(p) + ' sauté. Prochain envoi le ' + BN.dateLongue(suivant) + '.', a);
    } else if (a === 'changer') {
      ouvrirCafe();
    } else if (a === 'pause') {
      ouvrirPause();
    } else if (a === 'arreter') {
      etat.statut = 'arrete'; etat.reprise = null;
      appliquer('Abonnement arrêté. Aucun envoi ne partira, rien ne sera prélevé.', 'relancer');
    } else if (a === 'reprendre' || a === 'relancer') {
      etat.statut = 'actif'; etat.reprise = null;
      etat.prochain = BN.iso(BN.prochainEnvoi());
      appliquer((a === 'relancer' ? 'Abonnement relancé' : 'Abonnement repris') + '. Prochain envoi le ' + BN.dateLongue(BN.prochainEnvoi()) + '.', 'decaler');
    }
  });

  rendre(false);
})();
