/* ==========================================================================
   interne4.js · l'atelier : une fiche par projet, ce qu'il reste a faire,
   ce que j'attends du client, les documents. Les coches tiennent sur le poste.
   ========================================================================== */
(function () {
  'use strict';

  var at = document.querySelector('[data-at]');
  if (!at) { return; }

  var ETAPES = ['Échange', 'Cadrage et devis', 'Design', 'Intégration Shopify', 'Tests ensemble', 'Mise en ligne'];
  var CLE = 'tetu-atelier-v1';

  /* ----------------------------------------------------------------------
     les projets
     ---------------------------------------------------------------------- */
  var PROJETS = [
    {
      id: 'faufil', nom: 'Faufil', metier: 'Mercerie, Lyon',
      offre: 'Signature', prix: 2900, etape: 3,
      devis: '28/11', livraison: '19/12',
      taches: [
        { t: 'Régler les livraisons et les transporteurs', h: '1 h 30', fait: false },
        { t: 'Rédiger les pages légales', h: '1 h', fait: false },
        { t: 'Écrire les vingt fiches produits', h: '4 h', fait: false, gros: true },
        { t: 'Mettre en place les moyens de paiement', h: '30 min', fait: true },
        { t: 'Relier le nom de domaine', h: '20 min', fait: true },
        { t: 'Bandeau cookies', h: '1 h', fait: true }
      ],
      attentes: [
        { q: 'Les photos des produits', etat: 'relance', jours: 6 },
        { q: 'Le texte de la page Atelier', etat: 'attendu', jours: 2 },
        { q: 'Le logo en vectoriel', etat: 'recu', le: '09/12' },
        { q: 'Accès collaborateur Shopify', etat: 'recu', le: '02/12' }
      ],
      docs: [
        { d: 'Devis signé', etat: 'ok', le: '28/11' },
        { d: 'Acompte 50 %', etat: 'ok', le: '29/11' },
        { d: 'Guide de prise en main', etat: 'afaire' },
        { d: 'Facture de solde', etat: 'afaire' }
      ],
      argent: { acompte: 1450, reste: 1450, quand: 'au transfert' },
      note: 'Sans les photos je ne peux pas finir les fiches. C’est le seul blocage.'
    },
    {
      id: 'ondee', nom: 'Ondée', metier: 'Savons, Nantes',
      offre: 'Signature+', prix: 3500, etape: 1,
      devis: '12/12', livraison: '16/01',
      taches: [
        { t: 'Dessiner la page d’accueil', h: '5 h', fait: false, gros: true },
        { t: 'Choisir les trois polices', h: '1 h', fait: false },
        { t: 'Préparer la boutique Shopify vide', h: '30 min', fait: true }
      ],
      attentes: [
        { q: 'Le devis signé', etat: 'relance', jours: 3 },
        { q: 'L’acompte', etat: 'attendu', jours: 3 },
        { q: 'La liste des produits', etat: 'recu', le: '11/12' }
      ],
      docs: [
        { d: 'Devis envoyé', etat: 'ok', le: '12/12' },
        { d: 'Devis signé', etat: 'afaire' },
        { d: 'Acompte 50 %', etat: 'afaire' }
      ],
      argent: { acompte: 0, reste: 3500, quand: 'acompte non reçu' },
      note: 'Rien ne commence tant que le devis n’est pas signé. Relancer vendredi.'
    },
    {
      id: 'brulerie', nom: 'Brûlerie Nord', metier: 'Café, Lille',
      offre: 'Signature', prix: 2900, etape: 4,
      devis: '04/11', livraison: '18/12',
      taches: [
        { t: 'Tests sur iPhone et Android', h: '1 h', fait: false },
        { t: 'Titres et descriptions des pages', h: '1 h 30', fait: false },
        { t: 'Brancher la mesure d’audience', h: '30 min', fait: true },
        { t: 'Application d’avis clients', h: '1 h', fait: true },
        { t: 'Les vingt fiches produits', h: '4 h', fait: true, gros: true },
        { t: 'Pages légales', h: '1 h', fait: true },
        { t: 'Livraisons et transporteurs', h: '1 h 30', fait: true }
      ],
      attentes: [
        { q: 'Validation de la page d’accueil', etat: 'attendu', jours: 1 },
        { q: 'Les photos des sacs', etat: 'recu', le: '01/12' },
        { q: 'Les textes', etat: 'recu', le: '27/11' }
      ],
      docs: [
        { d: 'Devis signé', etat: 'ok', le: '04/11' },
        { d: 'Acompte 50 %', etat: 'ok', le: '05/11' },
        { d: 'Guide de prise en main', etat: 'ok', le: '14/12' },
        { d: 'Facture de solde', etat: 'afaire' }
      ],
      argent: { acompte: 1450, reste: 1450, quand: 'au transfert, le 18/12' },
      note: 'Il valide l’accueil et on met en ligne. Le plus avancé des trois.'
    },
    {
      id: 'gazouille', nom: 'Gazouille', metier: 'Jouets en bois, Rennes',
      offre: 'Accompagnement', prix: 190, etape: 5, abo: true,
      devis: 'depuis le 03/09', livraison: 'mensuel',
      taches: [
        { t: 'Vérification mensuelle de décembre', h: '45 min', fait: false },
        { t: 'Ajouter les six nouveautés de Noël', h: '1 h 30', fait: false },
        { t: 'Vérification mensuelle de novembre', h: '45 min', fait: true }
      ],
      attentes: [
        { q: 'Les photos des nouveautés', etat: 'recu', le: '13/12' }
      ],
      docs: [
        { d: 'Contrat d’accompagnement', etat: 'ok', le: '03/09' },
        { d: 'Facture de décembre', etat: 'afaire' }
      ],
      argent: { acompte: 0, reste: 190, quand: 'le 1er de chaque mois' },
      note: 'Quatrième mois. Engagement de trois mois dépassé, il reste.'
    },
    {
      id: 'pignon', nom: 'Pignon', metier: 'Vélos, Bordeaux',
      offre: 'Audit', prix: 390, etape: 0,
      devis: '15/12', livraison: '22/12',
      taches: [
        { t: 'Relever les points bloquants de sa boutique', h: '2 h', fait: false },
        { t: 'Écrire le document d’audit', h: '2 h', fait: false },
        { t: 'Appel de restitution de trente minutes', h: '30 min', fait: false }
      ],
      attentes: [
        { q: 'Accès en lecture à sa boutique', etat: 'attendu', jours: 1 }
      ],
      docs: [
        { d: 'Audit payé d’avance', etat: 'ok', le: '15/12' },
        { d: 'Document d’audit', etat: 'afaire' }
      ],
      argent: { acompte: 390, reste: 0, quand: 'payé' },
      note: 'Payé d’avance. S’il part sur Signature, les 390 € se déduisent.'
    },
    {
      id: 'neve', nom: 'Névé', metier: 'Montagne, Annecy',
      offre: 'Signature', prix: 2900, etape: 6, fini: true,
      devis: '18/09', livraison: 'livré le 10/10',
      taches: [],
      attentes: [],
      docs: [
        { d: 'Devis signé', etat: 'ok', le: '18/09' },
        { d: 'Facture de solde', etat: 'ok', le: '10/10' },
        { d: 'Guide de prise en main', etat: 'ok', le: '10/10' }
      ],
      argent: { acompte: 1450, reste: 0, quand: 'soldé' },
      note: 'Livré. Lui proposer l’accompagnement, ça fait deux mois.'
    }
  ];

  /* ----------------------------------------------------------------------
     ce qui est garde sur le poste
     ---------------------------------------------------------------------- */
  function lire() {
    try { return JSON.parse(localStorage.getItem(CLE) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function ecrire(o) {
    try { localStorage.setItem(CLE, JSON.stringify(o)); } catch (e) { /* tant pis */ }
  }
  var garde = lire();

  function etatTache(p, i) {
    var k = p.id + ':t' + i;
    return Object.prototype.hasOwnProperty.call(garde, k) ? !!garde[k] : !!p.taches[i].fait;
  }
  function basculerTache(p, i) {
    garde[p.id + ':t' + i] = !etatTache(p, i);
    ecrire(garde);
  }
  function etatDoc(p, i) {
    var k = p.id + ':d' + i;
    return Object.prototype.hasOwnProperty.call(garde, k) ? garde[k] : p.docs[i].etat;
  }

  /* ----------------------------------------------------------------------
     petits calculs
     ---------------------------------------------------------------------- */
  function resteTaches(p) {
    var n = 0;
    p.taches.forEach(function (t, i) { if (!etatTache(p, i)) { n += 1; } });
    return n;
  }
  function estBloque(p) {
    if (p.fini) { return false; }
    return p.attentes.some(function (a) { return a.etat === 'relance'; });
  }
  function euro(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  }

  /* ----------------------------------------------------------------------
     la colonne de gauche
     ---------------------------------------------------------------------- */
  var ulActifs = at.querySelector('[data-at-cl]');
  var ulFinis  = at.querySelector('[data-at-cl-fin]');
  var fiche    = at.querySelector('[data-at-fiche]');
  var courant  = PROJETS[0].id;

  function ligneClient(p) {
    var li = document.createElement('li');
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'at-c' + (p.id === courant ? ' est-ouvert' : '') + (p.fini ? ' est-fini' : '');
    if (estBloque(p)) { b.classList.add('est-bloque'); }

    var n = resteTaches(p);
    b.innerHTML =
      '<span class="at-c-pt" aria-hidden="true"></span>' +
      '<span class="at-c-txt"><b>' + p.nom + '</b><i>' + (p.fini ? p.livraison : ETAPES[p.etape] || 'Livré') + '</i></span>' +
      (p.fini ? '' : '<span class="at-c-n">' + n + '</span>');

    b.addEventListener('click', function () { courant = p.id; rendre(); });
    li.appendChild(b);
    return li;
  }

  /* ----------------------------------------------------------------------
     la fiche
     ---------------------------------------------------------------------- */
  function barreEtapes(p) {
    var h = '<ol class="at-st">';
    ETAPES.forEach(function (e, i) {
      var cl = i < p.etape ? 'est-faite' : (i === p.etape ? 'est-la' : '');
      h += '<li class="at-st-i ' + cl + '"><span class="at-st-p" aria-hidden="true"></span>' + e + '</li>';
    });
    return h + '</ol>';
  }

  function blocTaches(p) {
    if (!p.taches.length) { return ''; }
    var n = resteTaches(p);
    var h = '<section class="at-bl">' +
      '<h2 class="at-bl-t">Ce qu’il me reste à faire <span>' + n + '</span></h2>' +
      '<ul class="at-l">';
    p.taches.forEach(function (t, i) {
      var f = etatTache(p, i);
      h += '<li class="at-t' + (f ? ' est-faite' : '') + (t.gros ? ' est-grosse' : '') + '">' +
        '<button type="button" class="at-t-b" data-at-t="' + i + '" aria-pressed="' + f + '">' +
        '<span class="at-t-case" aria-hidden="true"></span>' +
        '<span class="at-t-n">' + t.t + '</span>' +
        '<span class="at-t-h">' + t.h + '</span>' +
        '</button></li>';
    });
    return h + '</ul></section>';
  }

  function blocAttentes(p) {
    if (!p.attentes.length) { return ''; }
    var n = p.attentes.filter(function (a) { return a.etat !== 'recu'; }).length;
    var h = '<section class="at-bl">' +
      '<h2 class="at-bl-t">Ce que j’attends de lui' + (n ? ' <span class="est-chaud">' + n + '</span>' : '') + '</h2>' +
      '<ul class="at-l">';
    p.attentes.forEach(function (a) {
      var etat, mot;
      if (a.etat === 'recu')         { etat = 'ok';    mot = 'reçu le ' + a.le; }
      else if (a.etat === 'relance') { etat = 'chaud'; mot = 'relancé, ' + a.jours + ' jours sans réponse'; }
      else                           { etat = 'tiede'; mot = 'demandé il y a ' + a.jours + (a.jours > 1 ? ' jours' : ' jour'); }
      h += '<li class="at-a at-a-' + etat + '">' +
        '<span class="at-a-p" aria-hidden="true"></span>' +
        '<span class="at-a-n">' + a.q + '</span>' +
        '<span class="at-a-e">' + mot + '</span>' +
        '</li>';
    });
    return h + '</ul></section>';
  }

  function blocDocs(p) {
    var h = '<section class="at-bl">' +
      '<h2 class="at-bl-t">Les documents</h2><ul class="at-l at-l-doc">';
    p.docs.forEach(function (d, i) {
      var e = etatDoc(p, i);
      h += '<li class="at-d at-d-' + e + '">' +
        '<span class="at-d-p" aria-hidden="true"></span>' +
        '<span class="at-d-n">' + d.d + '</span>' +
        '<span class="at-d-e">' + (e === 'ok' ? d.le : 'à faire') + '</span>' +
        '</li>';
    });
    return h + '</ul></section>';
  }

  function blocCote(p) {
    var liens = [
      { t: 'Sa boutique', u: '../boutiques/' + p.id + '/index.html' },
      { t: 'Son admin Shopify', u: null },
      { t: 'Son espace client', u: null },
      { t: 'Son dossier de fichiers', u: null }
    ];
    var h = '<aside class="at-cote">';

    h += '<div class="at-k"><p class="at-k-t">L’argent</p>' +
      '<p class="at-k-g">' + euro(p.prix) + (p.abo ? ' <i>par mois</i>' : '') + '</p>' +
      '<p class="at-k-l"><span>Encaissé</span><b>' + euro(p.argent.acompte) + '</b></p>' +
      '<p class="at-k-l"><span>Reste</span><b class="' + (p.argent.reste ? 'est-du' : '') + '">' + euro(p.argent.reste) + '</b></p>' +
      '<p class="at-k-q">' + p.argent.quand + '</p>' +
      '<p class="at-k-f">TVA non applicable, art. 293 B du CGI.</p></div>';

    h += '<div class="at-k"><p class="at-k-t">Les dates</p>' +
      '<p class="at-k-l"><span>Devis</span><b>' + p.devis + '</b></p>' +
      '<p class="at-k-l"><span>Livraison</span><b>' + p.livraison + '</b></p></div>';

    h += '<div class="at-k"><p class="at-k-t">Les liens</p><ul class="at-k-u">';
    liens.forEach(function (l) {
      h += '<li>' + (l.u ? '<a href="' + l.u + '">' + l.t + '</a>' : '<span>' + l.t + '</span>') + '</li>';
    });
    h += '</ul></div>';

    return h + '</aside>';
  }

  function rendre() {
    /* colonne */
    ulActifs.innerHTML = '';
    ulFinis.innerHTML = '';
    PROJETS.forEach(function (p) {
      (p.fini ? ulFinis : ulActifs).appendChild(ligneClient(p));
    });

    /* fiche */
    var p = PROJETS.filter(function (x) { return x.id === courant; })[0] || PROJETS[0];
    var bloque = estBloque(p);

    fiche.innerHTML =
      '<header class="at-f-tete">' +
        '<div><h1 class="at-f-n">' + p.nom + '</h1><p class="at-f-m">' + p.metier + '</p></div>' +
        '<span class="at-f-o">' + p.offre + '</span>' +
      '</header>' +
      barreEtapes(p) +
      (bloque ? '<p class="at-f-bl">Bloqué : ' + p.note + '</p>' : '<p class="at-f-no">' + p.note + '</p>') +
      '<div class="at-f-g"><div class="at-f-col">' +
        blocTaches(p) + blocAttentes(p) + blocDocs(p) +
      '</div>' + blocCote(p) + '</div>';

    /* les coches */
    Array.prototype.forEach.call(fiche.querySelectorAll('[data-at-t]'), function (b) {
      b.addEventListener('click', function () {
        basculerTache(p, +b.getAttribute('data-at-t'));
        rendre();
      });
    });

    jauges();
  }

  /* ----------------------------------------------------------------------
     la barre du haut
     ---------------------------------------------------------------------- */
  function jauges() {
    var actifs = 0, bloques = 0, taches = 0, du = 0, urgence = null;
    PROJETS.forEach(function (p) {
      if (p.fini) { du += 0; return; }
      actifs += 1;
      taches += resteTaches(p);
      du += p.argent.reste;
      if (estBloque(p) && !urgence) {
        var a = p.attentes.filter(function (x) { return x.etat === 'relance'; })[0];
        urgence = { p: p, texte: 'Relancer ' + p.nom + ' : ' + a.q.charAt(0).toLowerCase() + a.q.slice(1) + ', ' + a.jours + ' jours sans réponse.' };
      }
      if (estBloque(p)) { bloques += 1; }
    });

    at.querySelector('[data-at-actifs]').textContent = actifs;
    at.querySelector('[data-at-bloques]').textContent = bloques;
    at.querySelector('[data-at-taches]').textContent = taches;
    at.querySelector('[data-at-du]').textContent = euro(du);

    var urg = at.querySelector('[data-at-urg]');
    if (urgence) {
      urg.hidden = false;
      at.querySelector('[data-at-urg-t]').textContent = urgence.texte;
      var b = at.querySelector('[data-at-urg-b]');
      b.onclick = function () { courant = urgence.p.id; rendre(); };
    } else {
      urg.hidden = true;
    }
  }

  /* la date du jour, en clair */
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var d = new Date();
  at.querySelector('[data-at-date]').textContent = JOURS[d.getDay()] + ' ' + d.getDate() + ' ' + MOIS[d.getMonth()];

  rendre();

  /* marqueur de lecture pour les captures */
  window.__at = function () {
    var p = PROJETS.filter(function (x) { return x.id === courant; })[0];
    return {
      ouvert: courant,
      etape: ETAPES[p.etape] || 'livré',
      reste: resteTaches(p),
      bloque: estBloque(p),
      actifs: at.querySelector('[data-at-actifs]').textContent,
      du: at.querySelector('[data-at-du]').textContent,
      urg: !at.querySelector('[data-at-urg]').hidden
    };
  };

})();
