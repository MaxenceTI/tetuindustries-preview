/* =========================================================================
   Tournette : comportements communs
   En-tête, menu mobile, panier en tiroir, cartes d'atelier, apparitions.
   ========================================================================= */
(function () {
  'use strict';
  var T = window.TRN;
  var doc = document;
  function $(s, r) { return (r || doc).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); }
  T.$ = $; T.$$ = $$;

  /* ---------- Dessins et pictogrammes posés dans le HTML ---------- */
  $$('[data-dessin]').forEach(function (el) { el.innerHTML = T.dessin(el.getAttribute('data-dessin')); });
  $$('[data-picto]').forEach(function (el) { el.insertAdjacentHTML('beforeend', T.picto(el.getAttribute('data-picto'))); });

  /* ---------- Bandeau, navigation, année ---------- */
  var annonce = $('[data-annonce]');
  if (annonce) annonce.textContent = 'Les créneaux ' + T.deMois(T.FIN.getMonth()) + ' sont ouverts.';
  var page = doc.body.getAttribute('data-page');
  $$('.nav a, .menu__liens a').forEach(function (a) { if (a.getAttribute('data-nav') === page) a.setAttribute('aria-current', 'page'); });
  $$('[data-annee]').forEach(function (el) { el.textContent = new Date().getFullYear(); });

  /* ---------- Jauge de places ---------- */
  T.jauge = function (cap, reste) {
    var s = '<span class="jauge" aria-hidden="true">';
    for (var i = 0; i < cap; i++) s += '<i style="--j:' + i + '"' + (i >= cap - reste ? ' class="libre"' : '') + '></i>';
    return s + '</span>';
  };
  T.placesTxt = function (a, reste) {
    var u = a.unite === 'personne' ? 'place' : a.unite;
    if (reste === 1) return u === 'place' ? 'Dernière place' : 'Dernier ' + u;
    if (reste <= 3) return 'Plus que ' + reste + ' ' + u + 's';
    return reste + ' ' + u + 's libres sur ' + a.places;
  };
  T.lienAtelier = function (a, c) {
    return 'produit.html?a=' + a.id + (c ? '&d=' + c.date + '&h=' + c.h.replace(':', '') : '');
  };

  /* ---------- Photos des séances ----------
     Une photo par atelier, prise à l'atelier (480 et 800 px, 4/3). Sans photo, on garde le dessin. */
  T.PHOTOS = {
    'initiation-tour': ['seance-initiation', 'Deux mains centrent la terre et ouvrent un premier cylindre sur le tour.'],
    'modelage': ['seance-modelage', 'Des mains pétrissent une motte de grès sur la table de modelage.'],
    'stage-week-end': ['seance-stage', 'Une pièce retournée sur le tour, tournassée à la mirette.'],
    'emaillage': ['seance-emaillage', 'Une tasse émaillée au bleu de cobalt, éclaboussée de points orangés.'],
    'perfectionnement': ['seance-perfectionnement', 'Les doigts remontent la paroi d’un cylindre qui tourne.'],
    'petites-mains': ['seance-petites-mains', 'Les mains d’un enfant guidées par celles du potier sur la terre.'],
    'atelier-duo': ['seance-duo', 'Deux mains serrent la motte au centre du tour, les bras d’une seconde personne tout contre.'],
    'tour-libre': ['seance-tour-libre', 'Vue du dessus d’un poste de tour : girelle, éponge et estèques.']
  };
  T.PIECES = ['pieces-four', 'Des pièces en terre, biscuitées, empilées en attendant l’émail.'];
  T.photo = function (a, cls, eager) {
    var p = T.PHOTOS[a.id]; if (!p) return '';
    return '<img class="' + (cls || 'photo') + '" src="assets/img/' + p[0] + '-800.webp" srcset="assets/img/' + p[0] + '-480.webp 480w, assets/img/' + p[0] + '-800.webp 800w" sizes="(max-width: 640px) 92vw, 340px" alt="' + p[1] + '" width="800" height="600"' + (eager ? '' : ' loading="lazy"') + ' decoding="async">';
  };

  /* ---------- Carte d'atelier ---------- */
  T.carte = function (a, options) {
    var c = T.prochain(a, options);
    var bas;
    if (c) {
      var r = T.reste(c);
      var u = a.unite === 'personne' ? 'place' : a.unite;
      bas = '<strong>' + T.quand(a, c.date, c.h, true) + ', ' + T.heure(T.minutes(c.h)) + '</strong>' +
        (r <= 3 ? '<em>' + (r === 1 ? (u === 'place' ? 'Dernière place' : 'Dernier ' + u) : 'Plus que ' + r + ' ' + u + 's') + '</em>' : '<span>' + r + ' ' + u + 's libres sur ' + a.places + '</span>');
    } else {
      bas = '<strong>Complet pour le moment</strong><span>Liste d’attente ouverte</span>';
    }
    return '<article class="carte">' +
      '<div class="carte__image teinte-' + a.teinte + (T.PHOTOS[a.id] ? ' carte__image--photo' : '') + '">' + (T.photo(a) || T.dessin(a.illu)) + '<span class="carte__prix">' + T.euros(a.prix) + '</span></div>' +
      '<div class="carte__corps">' +
        '<p class="etiquettes"><span class="etiquette etiquette--plein">' + T.niveauTxt(a) + '</span><span class="etiquette">' + T.picto('horloge') + T.dureeTxt(a) + '</span></p>' +
        '<h3><a href="' + T.lienAtelier(a, c) + '">' + T.nomHTML(a) + '</a></h3>' +
        '<p class="carte__txt">' + a.accroche + '</p>' +
        '<div class="carte__prochain"><p class="carte__prochain-in">' + T.picto('agenda') + '<span><small>Prochain créneau</small>' + bas + '</span></p></div>' +
      '</div></article>';
  };

  /* ---------- Panneaux (panier, menu) ---------- */
  doc.body.insertAdjacentHTML('beforeend',
    '<div class="voile" data-fermer></div>' +
    '<aside class="tiroir" id="panier" role="dialog" aria-modal="true" aria-labelledby="panier-titre" inert>' +
      '<div class="tiroir__tete"><h2 id="panier-titre">Votre panier</h2><button type="button" class="rond" data-fermer aria-label="Fermer le panier">' + T.picto('croix') + '</button></div>' +
      '<div class="tiroir__corps" data-panier-corps></div>' +
      '<div class="tiroir__pied" data-panier-pied></div>' +
    '</aside>' +
    '<aside class="tiroir" id="menu-mobile" role="dialog" aria-modal="true" aria-labelledby="menu-titre" inert>' +
      '<div class="tiroir__tete"><h2 id="menu-titre">Menu</h2><button type="button" class="rond" data-fermer aria-label="Fermer le menu">' + T.picto('croix') + '</button></div>' +
      '<div class="tiroir__corps"><nav class="menu__liens" aria-label="Navigation mobile">' +
        '<a href="collection.html" data-nav="collection">Les ateliers' + T.picto('fleche') + '</a>' +
        '<a href="bon-cadeau.html" data-nav="bon">Bon cadeau' + T.picto('fleche') + '</a>' +
        '<a href="index.html#atelier">L’atelier' + T.picto('fleche') + '</a>' +
        '<a href="index.html#pratique">Infos pratiques' + T.picto('fleche') + '</a>' +
      '</nav><p class="menu__adresse">Atelier Tournette, Lyon 4e, à la Croix-Rousse.<br>Du mardi au dimanche. Fermé le lundi.</p></div>' +
    '</aside>');
  $$('.menu__liens a').forEach(function (a) { if (a.getAttribute('data-nav') === page) a.setAttribute('aria-current', 'page'); });

  var voile = $('.voile'), ouvert = null, retour = null;
  function focusables(el) {
    return $$('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])', el).filter(function (e) { return e.offsetParent !== null; });
  }
  function ouvrir(id, depuis) {
    if (ouvert) fermer(true);
    var p = doc.getElementById(id); if (!p) return;
    ouvert = p; retour = depuis || doc.activeElement;
    p.removeAttribute('inert'); p.classList.add('est-ouvert'); voile.classList.add('est-ouvert');
    var barre = window.innerWidth - doc.documentElement.clientWidth;
    if (barre > 0) doc.documentElement.style.paddingRight = barre + 'px';
    doc.documentElement.classList.add('est-bloque');
    var b = $('[data-ouvrir-menu]'); if (b && id === 'menu-mobile') b.setAttribute('aria-expanded', 'true');
    setTimeout(function () { var f = $('[data-fermer]', p); if (f) f.focus(); }, 60);
  }
  function fermer(sansFocus) {
    neuf = -1;   /* la ligne ajoutée ne brille qu’à la première ouverture */
    if (!ouvert) return;
    ouvert.classList.remove('est-ouvert'); ouvert.setAttribute('inert', ''); voile.classList.remove('est-ouvert');
    doc.documentElement.classList.remove('est-bloque');
    var b = $('[data-ouvrir-menu]'); if (b) b.setAttribute('aria-expanded', 'false');
    ouvert = null;
    doc.documentElement.style.paddingRight = '';
    if (sansFocus) return;
    if (!retour || !doc.contains(retour)) retour = $('[data-ajouter]') || $('[data-ouvrir-panier]');
    if (retour && retour.focus) retour.focus();
  }
  T.ouvrirPanier = function (depuis) { rendrePanier(); ouvrir('panier', depuis); };

  doc.addEventListener('click', function (e) {
    var t = e.target.closest('[data-ouvrir-panier], [data-ouvrir-menu], [data-fermer]');
    if (!t) return;
    if (t.hasAttribute('data-ouvrir-panier')) T.ouvrirPanier(t);
    else if (t.hasAttribute('data-ouvrir-menu')) ouvrir('menu-mobile', t);
    else fermer();
  });
  doc.addEventListener('keydown', function (e) {
    if (!ouvert) return;
    if (e.key === 'Escape') { fermer(); return; }
    if (e.key !== 'Tab') return;
    var f = focusables(ouvert); if (!f.length) return;
    var premier = f[0], dernier = f[f.length - 1];
    if (e.shiftKey && doc.activeElement === premier) { e.preventDefault(); dernier.focus(); }
    else if (!e.shiftKey && doc.activeElement === dernier) { e.preventDefault(); premier.focus(); }
  });

  /* ---------- Panier ---------- */
  var corps = $('[data-panier-corps]'), pied = $('[data-panier-pied]');
  var THEMES = { cobalt: 'bleu de cobalt', terre: 'terre cuite', faience: 'faïence' };

  function ligneSeance(l, i) {
    var a = T.atelier(l.id);
    var c = T.creneaux(a, l.date).filter(function (x) { return x.cle === l.cle; })[0];
    var max = c ? l.qte + T.reste(c) : l.qte;
    return '<li class="ligne ligne--billet' + (i === neuf ? ' est-neuf' : '') + '">' +
      '<div class="ligne__img teinte-' + a.teinte + (T.PHOTOS[a.id] ? ' ligne__img--photo' : '') + '">' + (T.PHOTOS[a.id] ? T.photo(a).replace(/ alt="[^"]*"/, ' alt=""').replace('sizes="(max-width: 640px) 92vw, 340px"', 'sizes="76px"') : T.dessin(a.illu)) + '</div>' +
      '<div><h3>' + a.nom + '</h3>' +
      '<p class="ligne__quand">' + T.quand(a, l.date, l.h) + '</p>' +
      '<p class="ligne__info">' + (a.jours === 2 ? 'Les deux jours, de ' : 'De ') + T.horaire(a, l.h) + ', avec ' + a.avec + '</p>' +
      '<p class="ligne__fourni">' + T.picto('coche') + (a.cuisson ? 'Terre, outils, tablier et cuissons compris' : 'Grès et outils fournis, cuisson au poids') + '</p>' +
      '<div class="ligne__bas"><span><span class="mini-pas">' +
        '<button type="button" data-qte="' + i + '" data-pas="-1" aria-label="Retirer ' + (a.unite === 'personne' ? 'un participant' : 'un ' + a.unite) + ', ' + a.nom + '"' + (l.qte <= 1 ? ' disabled' : '') + '>' + T.picto('moins') + '</button>' +
        '<output aria-live="polite">' + l.qte + '</output>' +
        '<button type="button" data-qte="' + i + '" data-pas="1" aria-label="Ajouter ' + (a.unite === 'personne' ? 'un participant' : 'un ' + a.unite) + ', ' + a.nom + '"' + (l.qte >= max ? ' disabled' : '') + '>' + T.picto('plus') + '</button>' +
      '</span><span class="mini-pas__u">' + (l.qte > 1 ? a.unites : a.unite) + '</span></span>' +
      '<span class="ligne__prix">' + T.euros(T.panier.prixLigne(l)) + '</span></div>' +
      '<button type="button" class="ligne__retirer" data-retirer="' + i + '" aria-label="Retirer du panier : ' + a.nom + ', ' + T.quand(a, l.date, l.h) + '">Retirer</button>' +
      '</div></li>';
  }
  function ligneBon(l, i) {
    var a = l.mode === 'atelier' ? T.atelier(l.atelier) : null;
    var titre = a ? 'Bon cadeau : ' + a.nom : 'Bon cadeau de ' + T.euros(l.montant);
    var envoi = l.canal === 'email'
      ? 'Envoi par e-mail le ' + T.dateSimple(T.date(l.envoi), true)
      : 'À imprimer chez vous, disponible tout de suite';
    return '<li class="ligne' + (i === neuf ? ' est-neuf' : '') + '">' +
      '<div class="ligne__img ligne__img--bon">' + T.picto('cadeau') + '</div>' +
      '<div><h3>' + titre + '</h3>' +
      '<p class="ligne__quand">Pour ' + T.propre(l.pour) + ', de la part de ' + T.propre(l.de) + '</p>' +
      '<p class="ligne__info">' + (a ? l.places + ' ' + (l.places > 1 ? a.unites : a.unite) + '. ' : '') + envoi + '. Motif ' + THEMES[l.theme] + '.</p>' +
      '<div class="ligne__bas"><span class="ligne__info">Valable 12 mois</span><span class="ligne__prix">' + T.euros(T.panier.prixLigne(l)) + '</span></div>' +
      '<button type="button" class="ligne__retirer" data-retirer="' + i + '" aria-label="Retirer du panier : ' + titre + ' pour ' + T.propre(l.pour) + '">Retirer</button>' +
      '</div></li>';
  }
  /* Ligne tout juste ajoutée (dernière de la liste) : elle entre avec un léger éclat */
  var neuf = -1;
  T.marquerAjout = function () { neuf = T.panier.lignes().length; };   /* appelé juste avant l'ajout */

  /* Retour d'ajout : un billet (html) part du bouton jusqu'au panier. fin() est appelé dans tous les cas. */
  T.voler = function (depuis, html, fin) {
    var cible = $('.panier-btn'), r1 = depuis && depuis.getBoundingClientRect(), r2 = cible && cible.getBoundingClientRect();
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !r1 || !r2 || !r1.width || !doc.body.animate) { fin(); return; }
    var v = doc.createElement('div');
    v.className = 'vol'; v.setAttribute('aria-hidden', 'true'); v.innerHTML = html;
    doc.body.appendChild(v);
    var w = v.offsetWidth, h = v.offsetHeight, x = r1.left + r1.width / 2 - w / 2, y = r1.top + r1.height / 2 - h / 2;
    v.style.left = x + 'px'; v.style.top = y + 'px';
    var dx = r2.left + r2.width / 2 - (x + w / 2), dy = r2.top + r2.height / 2 - (y + h / 2);
    v.animate([{ transform: 'scale(.6) rotate(-8deg)', opacity: 0 }, { transform: 'scale(1) rotate(-8deg)', opacity: 1, offset: .25 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(6deg) scale(.3)', opacity: .5 }],
      { duration: 620, easing: 'cubic-bezier(.5, 0, .75, .3)' }).onfinish = function () { v.remove(); fin(); };
  };

  function rendrePanier() {
    var lignes = T.panier.lignes();
    if (!lignes.length) {
      corps.innerHTML = '<div class="panier-vide">' + T.dessin('bol') + '<p>Votre panier est vide, comme un bol qui sort du four.</p><a class="btn" href="collection.html">Voir les ateliers</a></div>';
      pied.hidden = true;
    } else {
      var seances = lignes.some(function (l) { return l.type === 'seance'; });
      var der = lignes[lignes.length - 1], aOffrir = der.type === 'seance' ? T.atelier(der.id) : null;
      /* Une seule suggestion : offrir la séance qu'on vient de réserver */
      corps.innerHTML = '<ul>' + lignes.map(function (l, i) { return l.type === 'seance' ? ligneSeance(l, i) : ligneBon(l, i); }).join('') + '</ul>'
        + (aOffrir ? '<div class="sugg"><span class="sugg__ico">' + T.picto('cadeau') + '</span><p><b>Quelqu’un que ça tenterait&nbsp;?</b>Offrez-lui la même séance, valable 12 mois.</p>'
          + '<a class="btn btn--petit btn--clair" href="bon-cadeau.html?a=' + aOffrir.id + '">Composer un bon</a></div>' : '');
      pied.hidden = false;
      pied.innerHTML = '<p class="total"><span>Total</span><strong>' + T.euros(T.panier.total()) + '</strong></p>' +
        '<p class="tiroir__note">' + (seances ? 'Report gratuit jusqu’à 48 h avant chaque séance. Terre, outils et cuissons compris.' : 'Bon valable douze mois sur tous les ateliers, utilisable en plusieurs fois.') + '</p>' +
        '<button type="button" class="btn btn--plein" data-valider>' + (seances ? 'Valider ma réservation' : 'Valider ma commande') + ' · ' + T.euros(T.panier.total()) + '</button>' +
        '<p class="tiroir__gages">' + T.picto('cadenas') + 'Paiement sécurisé par carte</p>' +
        '<p class="tiroir__fin" data-fin role="status" hidden></p>';
    }
    var n = T.panier.compte();
    $$('[data-panier-compte]').forEach(function (el) { el.textContent = n; el.classList.toggle('est-vide', !n); });
    $$('[data-ouvrir-panier]').forEach(function (el) { el.setAttribute('aria-label', 'Panier, ' + (n ? n + (n > 1 ? ' articles' : ' article') : 'vide')); });
  }
  corps.addEventListener('click', function (e) {
    var b = e.target.closest('[data-qte], [data-retirer]'); if (!b) return;
    if (b.hasAttribute('data-retirer')) {
      T.panier.retirer(+b.getAttribute('data-retirer'));
      var f = $('[data-retirer]', corps) || $('.btn', corps) || $('[data-fermer]', ouvert || doc); if (f) f.focus();
      return;
    }
    var i = +b.getAttribute('data-qte'), pas = +b.getAttribute('data-pas');
    T.panier.regler(i, T.panier.lignes()[i].qte + pas);
    var again = $('[data-qte="' + i + '"][data-pas="' + pas + '"]', corps);
    if (again && again.disabled) again = $('[data-qte="' + i + '"]:not(:disabled)', corps);
    if (again) again.focus();
  });
  pied.addEventListener('click', function (e) {
    if (!e.target.closest('[data-valider]')) return;
    var fin = $('[data-fin]', pied);
    fin.hidden = false;
    fin.textContent = 'Réservation confirmée. Vous recevez le récapitulatif par e-mail, avec le jour, l’heure et l’adresse de l’atelier.';
  });
  var premierRendu = true;
  doc.addEventListener('trn:panier', function () {
    rendrePanier();
    if (!premierRendu) $$('[data-panier-compte]').forEach(function (el) { el.classList.remove('saute'); void el.offsetWidth; el.classList.add('saute'); });
  });
  rendrePanier(); premierRendu = false;

  /* ---------- Apparitions au défilement ---------- */
  var mobiles = $$('[data-apparait]');
  T.observer = function (liste) {
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      liste.forEach(function (el) { el.classList.add('est-visible'); }); return;
    }
    /* les blocs ne se cachent qu'une fois ce script en marche : sans lui, tout reste lisible */
    doc.documentElement.classList.add('io');
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('est-visible'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    liste.forEach(function (el) { io.observe(el); });
  };
  T.observer(mobiles);

  /* ---------- Typographie française, y compris dans ce que les scripts écrivent ----------
     Espace insécable avant : ; ! ? », après «, entre un nombre et son unité, dans 1 240. */
  function typoTxt(s) {
    return s
      .replace(/([^\s\u00a0\u202f(]) ([;:!?»])/g, '$1\u00a0$2')
      .replace(/« /g, '«\u00a0')
      .replace(/(\d) (\d{3})(?!\d)/g, '$1\u00a0$2')
      .replace(/(\d) (h|min|€|°C|kg|g|cm|mm|ans|km)(?![\wÀ-ÿ])/g, '$1\u00a0$2')
      .replace(/(\d\u00a0h) (\d)/g, '$1\u00a0$2');
  }
  T.typo = function (racine) {
    var w = doc.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue;
      var t = typoTxt(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t;
    }
    if (racine.querySelectorAll) $$('[alt],[aria-label],[title]', racine).forEach(function (el) {
      ['alt', 'aria-label', 'title'].forEach(function (at) { var v = el.getAttribute(at); if (v) { var t = typoTxt(v); if (t !== v) el.setAttribute(at, t); } });
    });
  };
  T.typo(doc.body);
  if ('MutationObserver' in window) {
    var aRevoir = [], prevu = 0;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) aRevoir.push(m.addedNodes[i]); });
      if (!prevu) prevu = requestAnimationFrame(function () {
        prevu = 0;
        aRevoir.splice(0).forEach(function (x) { if (x.isConnected) { if (x.nodeType === 3) { var t = typoTxt(x.nodeValue); if (t !== x.nodeValue) x.nodeValue = t; } else if (x.nodeType === 1) T.typo(x); } });
      });
    }).observe(doc.body, { childList: true, subtree: true });
  }
})();
