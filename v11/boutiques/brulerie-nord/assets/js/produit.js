/* =========================================================================
   Brûlerie Nord : fiche café
   Le café vient de l'adresse (?cafe=beffroi). Achat à l'unité ou abonnement
   sur la même fiche, étiquette du sachet mise à jour selon les choix.
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN, D = BN.dessin, $ = BN.$, esc = D.esc;
  var q = new URLSearchParams(location.search);
  var cafe = BN.cafe(q.get('cafe'));
  if (!cafe || cafe.id === 'selection') cafe = BN.cafe('estaminet');

  var moutureDepart = q.get('mouture');
  var etat = {
    mode: q.get('mode') === 'abo' ? 'abo' : 'unite',
    mouture: BN.MOUTURES.some(function (m) { return m.id === moutureDepart; }) ? moutureDepart : 'grains',
    taille: 250,
    rythme: 3,
    qte: 1
  };

  var RECETTES = {
    grains: { t: 'En grains\u00a0: moulez juste avant.', p: 'Un café moulu perd l’essentiel de son parfum en un quart d’heure. Moulez la dose du moment, refermez le sachet, gardez-le à l’abri de la lumière. Pas au réfrigérateur.', c: ['10 g par tasse', 'Mouture à la minute', 'Sachet refermé, au sec'] },
    filtre: { t: 'Au filtre\u00a0: lentement.', p: 'Mouillez le café, attendez trente secondes qu’il gonfle, puis versez le reste en cercles lents. Le café doit couler sans stagner.', c: ['15 g pour 25 cl', 'Eau à 93 °C', '3 minutes en tout'] },
    piston: { t: 'Au piston\u00a0: quatre minutes, pas plus.', p: 'Versez l’eau, remuez une fois, couvrez. Au bout de quatre minutes, appuyez doucement et servez tout de suite\u00a0: le café qui reste sur le marc continue d’infuser.', c: ['30 g pour 50 cl', 'Eau à 94 °C', '4 minutes'] },
    italienne: { t: 'À l’italienne\u00a0: à feu doux.', p: 'Remplissez la base d’eau déjà chaude, le panier sans tasser. Retirez du feu dès que la cafetière commence à chuchoter, avant qu’elle ne crache.', c: ['Panier rempli à ras', 'Eau chaude dans la base', 'Feu doux, couvercle ouvert'] },
    expresso: { t: 'En expresso\u00a0: pesez, c’est tout.', p: 'Le double de café dans la tasse en un peu moins de trente secondes. Si cela coule trop vite, la mouture est trop grosse pour votre machine\u00a0: dites-le-nous, nous la resserrons au prochain envoi.', c: ['18 g dans le panier', '36 g dans la tasse', '25 à 30 secondes'] }
  };

  var torref = BN.prochaineTorref();

  /* ---------- En-tête de fiche ---------- */
  document.title = 'N° ' + cafe.n + ' ' + cafe.nom + ', ' + cafe.pays + ', Brûlerie Nord';
  $('[data-fil]').textContent = 'N° ' + cafe.n + ' ' + cafe.nom;
  $('[data-sur]').innerHTML = '<span class="sur__n">N° ' + cafe.n + '</span>' + esc(cafe.type) + ', ' + esc(cafe.pays);
  $('[data-nom]').textContent = cafe.nom;
  $('[data-notes]').textContent = cafe.notes.join(', ');
  $('[data-texte]').textContent = cafe.texte;
  $('[data-lot-cafe]').textContent = 'Lot ' + BN.lot(cafe, torref);
  var cadre = $('[data-cadre]');
  cadre.style.setProperty('--c', cafe.sac);
  $('[data-fiche]').style.setProperty('--c', cafe.sac);

  /* Trois vues du même dessin : le sachet, l'étiquette de près, les trois formats côte à côte. */
  var vue = 'sachet', vuesZ = document.createElement('div');
  vuesZ.className = 'vues'; vuesZ.setAttribute('role', 'group'); vuesZ.setAttribute('aria-label', 'Vues du sachet');
  cadre.insertAdjacentElement('afterend', vuesZ);
  var VUES = [['sachet', 'Le sachet', 'Le sachet choisi, avec sa pastille datée.'], ['etiquette', 'L’étiquette', 'Vue de détail\u00a0: l’étiquette et la pastille de torréfaction, agrandies.'], ['formats', 'Les formats', 'Les trois formats côte à côte\u00a0: 250\u00a0g, 500\u00a0g, 1\u00a0kg.'], ['situation', 'En situation', 'En situation\u00a0: le sachet posé sur les sacs de café vert.']];
  function dessinerSachet() {
    cadre.setAttribute('data-g', etat.taille);
    cadre.setAttribute('data-vue', vue);
    if (vue === 'formats') {
      cadre.innerHTML = '<div class="pc__formats">' + BN.TAILLES.map(function (t) {
        return '<span data-t="' + t.g + '"' + (t.g === etat.taille ? ' class="est-choisi"' : '') + '>' + D.sachet(cafe, { taille: t.g, mouture: etat.mouture, torref: torref }) + '<small>' + t.nom + '</small></span>';
      }).join('') + '</div>';
    } else {
      cadre.innerHTML = D.sachet(cafe, { taille: etat.taille, mouture: etat.mouture, torref: torref });
      if (vue === 'etiquette') $('svg', cadre).setAttribute('viewBox', '60 90 200 200');
    }
    vuesZ.innerHTML = VUES.map(function (v) { return '<button type="button" data-vue="' + v[0] + '" aria-pressed="' + (v[0] === vue) + '">' + v[1] + '</button>'; }).join('')
      + '<p class="vues__leg">' + VUES.filter(function (v) { return v[0] === vue; })[0][2] + '</p>';
  }
  vuesZ.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vue]');
    if (!b) return;
    vue = b.getAttribute('data-vue'); dessinerSachet();
    $('[data-vue="' + vue + '"]', vuesZ).focus();
  });

  /* ---------- Formulaire d'achat ---------- */
  var form = $('[data-achat]');

  function construire() {
    var h = '';
    h += '<div class="achat__g" role="radiogroup" aria-labelledby="g-mode"><p class="achat__nom" id="g-mode">Formule</p><div class="modes">';
    h += '<label class="opt opt--mode"><input type="radio" name="mode" value="unite"><span class="opt__c"><span class="opt__t">À l’unité</span><span class="opt__d">Un sachet, quand vous voulez.</span><span class="opt__prix" data-p-unite></span></span></label>';
    h += '<label class="opt opt--mode"><input type="radio" name="mode" value="abo"><span class="opt__c"><span class="opt__t">En abonnement</span><span class="opt__d">Livraison offerte, arrêt en un clic.</span><span class="opt__prix" data-p-abo></span><span class="opt__eco" data-p-eco></span></span></label>';
    h += '</div></div>';

    h += '<div class="achat__g" role="radiogroup" aria-labelledby="g-mouture"><p class="achat__nom"><span id="g-mouture">Mouture</span><em data-mouture-detail></em></p><div class="opts opts--5">';
    BN.MOUTURES.forEach(function (m) {
      h += '<label class="opt opt--caf"><input type="radio" name="mouture" value="' + m.id + '"><span class="opt__c">' + D.cafetiere(m.id) + '<span class="opt__t">' + m.court + '</span></span></label>';
    });
    h += '</div></div>';

    h += '<div class="achat__g" role="radiogroup" aria-labelledby="g-taille"><p class="achat__nom"><span id="g-taille">Quantité</span><em data-taille-detail></em></p><div class="opts opts--3">';
    BN.TAILLES.forEach(function (t) {
      h += '<label class="opt opt--taille"><input type="radio" name="taille" value="' + t.g + '"><span class="opt__c"><span class="opt__t">' + t.nom + '</span><span class="opt__p" data-p-taille="' + t.g + '"></span></span></label>';
    });
    h += '</div></div>';

    h += '<div class="achat__g" role="radiogroup" aria-labelledby="g-rythme" data-g-rythme><p class="achat__nom"><span id="g-rythme">Rythme</span><em data-rythme-detail></em></p><div class="opts opts--3">';
    BN.RYTHMES.forEach(function (r) {
      h += '<label class="opt opt--rythme"><input type="radio" name="rythme" value="' + r + '"><span class="opt__c"><span class="opt__s">Toutes les</span><span class="opt__t">' + r + ' semaines</span></span></label>';
    });
    h += '</div></div>';

    h += '<div class="achat__fin"><div class="pas" role="group" aria-label="Nombre de sachets">';
    h += '<button type="button" data-qte="-1" aria-label="Un sachet de moins">' + BN.ico('moins') + '</button><output aria-live="polite">1</output><button type="button" data-qte="1" aria-label="Un sachet de plus">' + BN.ico('plus') + '</button></div>';
    h += '<button type="submit" class="btn btn--plein"><span data-bouton-t></span><span class="mono" data-bouton-p></span></button></div>';
    h += '<div class="fraicheur">' + BN.ico('flamme') + '<p data-fraicheur></p></div>';
    form.innerHTML = h;
  }

  function cocher(nom, val) {
    var el = form.querySelector('input[name="' + nom + '"][value="' + val + '"]');
    if (el) el.checked = true;
  }

  function maj(anime) {
    var abo = etat.mode === 'abo';
    var pu = BN.prixUnite(cafe, etat.taille), pa = BN.prixAbo(cafe, etat.taille);
    var prix = abo ? pa : pu;
    var m = BN.mouture(etat.mouture);

    cocher('mode', etat.mode); cocher('mouture', etat.mouture); cocher('taille', etat.taille); cocher('rythme', etat.rythme);

    $('[data-p-unite]', form).textContent = BN.euro(pu);
    $('[data-p-abo]', form).innerHTML = BN.euro(pa) + '<s>' + BN.euro(pu) + '</s>';
    $('[data-p-eco]', form).textContent = BN.euro(pu - pa) + ' de moins par sachet';
    $('[data-mouture-detail]', form).textContent = m.detail;
    var nbT = BN.tasses(etat.taille, etat.mouture);
    $('[data-taille-detail]', form).textContent = 'Environ ' + nbT + ' tasses, soit ' + BN.euro(BN.prixTasse(prix, etat.taille, etat.mouture)) + ' la tasse';
    BN.TAILLES.forEach(function (t) {
      $('[data-p-taille="' + t.g + '"]', form).textContent = BN.euro(abo ? BN.prixAbo(cafe, t.g) : BN.prixUnite(cafe, t.g));
    });
    $('[data-g-rythme]', form).hidden = !abo;
    var envois = BN.envois(BN.envoiDe(torref), etat.rythme, 2);
    $('[data-rythme-detail]', form).textContent = 'Premier envoi le ' + BN.dateMoyenne(envois[0]) + ', puis le ' + BN.dateMoyenne(envois[1]);

    $('output', form).textContent = etat.qte;
    form.querySelector('[data-qte="-1"]').disabled = etat.qte <= 1;
    form.querySelector('[data-qte="1"]').disabled = etat.qte >= 12;
    $('[data-bouton-t]', form).textContent = abo ? 'M’abonner' : 'Ajouter au panier';
    var bp = $('[data-bouton-p]', form);
    bp.textContent = BN.euro(prix * etat.qte) + (abo ? ' par envoi' : '');
    if (anime) { bp.classList.remove('bouge'); void bp.offsetWidth; bp.classList.add('bouge'); }

    $('[data-fraicheur]', form).innerHTML = '<strong>Torréfié le ' + BN.dateLongue(torref) + ', expédié le ' + BN.dateLongue(BN.envoiDe(torref)) + '.</strong> ' + (BN.semaine(torref).decale ? 'Le lundi est férié cette semaine-là\u00a0: le feu passe au mardi. ' : '') + 'Nous torréfions chaque lundi ce qui a été commandé avant le dimanche minuit. Lot <span class="nb">' + BN.lot(cafe, torref) + '</span>.';

    dessinerSachet();
    majRecette();
  }

  /* ---------- Profil, origine, fraîcheur ---------- */
  function profil() {
    var ech = '';
    for (var i = 1; i <= 5; i++) ech += '<i' + (i <= cafe.torref ? ' class="on"' : '') + '></i>';
    var h = '<div class="profil__roue">' + D.roue(cafe) + '</div>';
    h += '<div class="profil__col"><h3>Origine</h3><dl>';
    h += '<div><dt>Pays</dt><dd>' + esc(cafe.pays) + '</dd></div>';
    h += '<div><dt>Région</dt><dd>' + esc(cafe.region) + '</dd></div>';
    h += '<div><dt>Altitude</dt><dd>' + esc(cafe.altitude) + '</dd></div>';
    h += '<div><dt>Procédé</dt><dd>' + esc(cafe.procede) + '</dd></div>';
    h += '<div><dt>Variétés</dt><dd>' + esc(cafe.variete) + '</dd></div>';
    h += '<div><dt>Torréfaction</dt><dd>' + esc(cafe.torrefNom) + '<span class="torref-ech" aria-hidden="true">' + ech + '</span><span class="sr">Niveau ' + cafe.torref + ' sur 5</span></dd></div>';
    h += '</dl></div>';
    h += '<div class="profil__col"><h3>Fraîcheur, pour une commande aujourd’hui</h3><ol class="frise">';
    h += '<li class="fort"><span class="mono">' + BN.dateLongue(torref) + '</span><strong>Torréfaction</strong><span>Lot <span class="nb">' + BN.lot(cafe, torref) + '</span>, inscrit sur l’étiquette.</span></li>';
    h += '<li><span class="mono">' + BN.dateLongue(BN.envoiDe(torref)) + '</span><strong>Expédition</strong><span>Mouture à la demande, mise en sachet, départ.</span></li>';
    h += '<li><span class="mono">' + BN.dateLongue(BN.semaine(torref).livraison) + '</span><strong>Chez vous</strong><span>Sous 48\u00a0h, en point relais ou à domicile.</span></li>';
    h += '<li><span class="mono">Du ' + BN.dateMoyenne(BN.plus(torref, 7)) + ' au ' + BN.dateMoyenne(BN.plus(torref, 35)) + '</span><strong>Au meilleur</strong><span>Après une semaine de repos, et pendant quatre semaines.</span></li>';
    h += '</ol></div>';
    $('[data-profil]').innerHTML = h;
  }

  function majRecette() {
    var r = RECETTES[etat.mouture];
    $('[data-recette]').innerHTML = '<div class="recette__ico">' + D.cafetiere(etat.mouture) + '</div><div><p class="sur"><span class="sur__n">Préparation</span>Selon la mouture choisie</p><h3>' + r.t + '</h3><p>' + r.p + '</p><ul class="recette__chiffres">' + r.c.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div>';
  }

  function autres() {
    var liste = BN.CAFES.filter(function (c) { return c.id !== cafe.id; }).map(function (c) {
      var s = 0;
      c.profils.forEach(function (p) { if (cafe.profils.indexOf(p) > -1) s += 2; });
      c.cafetieres.forEach(function (p) { if (cafe.cafetieres.indexOf(p) > -1) s += 1; });
      return { c: c, s: s };
    });
    liste.sort(function (a, b) { return b.s - a.s || (+a.c.n) - (+b.c.n); });
    $('[data-autres]').innerHTML = liste.slice(0, 4).map(function (x) { return D.carteCafe(x.c); }).join('');
  }

  /* ---------- Événements ---------- */
  construire();
  profil();
  autres();
  maj(false);

  form.addEventListener('change', function (e) {
    var t = e.target;
    if (t.name === 'mode') etat.mode = t.value;
    else if (t.name === 'mouture') etat.mouture = t.value;
    else if (t.name === 'taille') etat.taille = +t.value;
    else if (t.name === 'rythme') etat.rythme = +t.value;
    maj(true);
  });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-qte]');
    if (!b) return;
    etat.qte = Math.max(1, Math.min(12, etat.qte + (+b.getAttribute('data-qte'))));
    maj(true);
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var l = { type: etat.mode, cafe: cafe.id, mouture: etat.mouture, taille: etat.taille, qte: etat.qte };
    if (etat.mode === 'abo') l.rythme = etat.rythme;
    BN.panier.ajouter(l, { ouvrir: false });
    BN.envol($('.sachet', cadre), function () { BN.ouvrir($('#panier')); });
  });
})();
