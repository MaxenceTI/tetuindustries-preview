/* La Resserre : ce qui est commun à toutes les pages.
   Menu, apparitions, message bref, carte d'une pièce, et surtout la réservation :
   une pièce mise de côté est retenue vingt minutes, puis elle repart en vente. */
(function () {
  'use strict';
  var LR = window.LR;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  LR.$ = $; LR.$$ = $$;
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  LR.calme = calme;
  var MIN = 60000;

  function lire(cle, defaut) { try { var v = window.localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } }
  function ecrire(cle, v) { try { window.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* mémoire fermée : la visite tient le temps de la page */ } }

  /* L'horloge du site. Un décalage permet de rejouer l'expiration sans attendre. */
  LR.decalage = 0;
  LR.maintenant = function () { return Date.now() + LR.decalage; };

  LR.params = function () {
    var q = {};
    location.search.replace(/^\?/, '').split('&').forEach(function (kv) {
      var x = kv.split('='); if (x[0]) { try { q[decodeURIComponent(x[0])] = decodeURIComponent((x[1] || '').replace(/\+/g, ' ')); } catch (e) { /* ignoré */ } }
    });
    return q;
  };

  /* ---------- Message bref ---------- */
  var bulle, minuterie;
  LR.dire = function (texte) {
    if (!bulle) {
      bulle = document.createElement('p');
      bulle.className = 'bulle'; bulle.setAttribute('role', 'status');
      document.body.appendChild(bulle);
    }
    bulle.textContent = texte;
    bulle.classList.add('est-la');
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { bulle.classList.remove('est-la'); }, 3600);
  };

  /* ---------- Annonces mesurées, aux paliers seulement ---------- */
  var zoneAnnonce;
  function annoncer(texte) {
    if (!zoneAnnonce) {
      zoneAnnonce = document.createElement('p');
      zoneAnnonce.className = 'sr';
      zoneAnnonce.setAttribute('role', 'status');
      zoneAnnonce.setAttribute('aria-live', 'polite');
      document.body.appendChild(zoneAnnonce);
    }
    zoneAnnonce.textContent = texte;
  }

  /* ---------- Apparitions au défilement ---------- */
  var io;
  LR.observer = function (racine) {
    var els = $$('[data-apparait]:not(.est-vu)', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('est-vu'); }); return; }
    if (!io) {
      document.documentElement.classList.add('io'); // les blocs ne se cachent qu'une fois l'observateur en marche
      io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('est-vu'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    }
    els.forEach(function (e) { io.observe(e); });
  };

  /* =================== LA RÉSERVATION =================== */
  var res = lire('lr-res', {}) || {};
  var vendues = lire('lr-vendues', []) || [];
  if (!Array.isArray(vendues)) vendues = [];
  Object.keys(res).forEach(function (id) { if (!LR.lot(id)) delete res[id]; });
  var ecoutes = [], paliers = {};

  function duree(r) { return (LR.RESERVE.minutes + (r.prolonge ? LR.RESERVE.prolonge : 0)) * MIN; }
  function reste(id) { var r = res[id]; return r ? r.debut + duree(r) - LR.maintenant() : 0; }
  LR.reste = reste;

  /* libre : en vente. mienne : retenue par vous. expiree : votre réservation est tombée.
     autre : retenue par un autre visiteur. vendue : elle est partie. */
  function etat(l) {
    if (!l) return 'libre';
    if (l.statut === 'vendue' || vendues.indexOf(l.id) >= 0) return 'vendue';
    if (res[l.id]) return reste(l.id) > 0 ? 'mienne' : 'expiree';
    if (l.statut === 'autre') return 'autre';
    return 'libre';
  }
  LR.etat = etat;

  function garder() { ecrire('lr-res', res); ecrire('lr-vendues', vendues); prevenir(); }
  function prevenir() { peindre(); ecoutes.forEach(function (f) { try { f(); } catch (e) { /* une page qui ne suit plus */ } }); }
  LR.surChangement = function (f) { ecoutes.push(f); };

  LR.panier = {
    reserver: function (id) {
      var l = LR.lot(id); if (!l || etat(l) === 'vendue' || etat(l) === 'autre') return false;
      res[id] = { debut: LR.maintenant(), prolonge: false };
      delete paliers[id];
      garder(); return true;
    },
    prolonger: function (id) {
      if (!res[id] || res[id].prolonge) return false;
      res[id].prolonge = true;
      if (reste(id) <= 0) res[id].debut = LR.maintenant() - LR.RESERVE.minutes * MIN;
      delete paliers[id];
      garder(); return true;
    },
    liberer: function (id) { delete res[id]; delete paliers[id]; garder(); },
    prolongee: function (id) { return !!(res[id] && res[id].prolonge); },
    ids: function () { return Object.keys(res); },
    nombre: function () { var k = Object.keys(res), i = 0, nb = 0; for (; i < k.length; i++) if (reste(k[i]) > 0) nb++; return nb; },
    total: function () { var s = 0; Object.keys(res).forEach(function (id) { if (reste(id) > 0) s += LR.lot(id).prix; }); return s; },
    ouvrir: function () { ouvrir(); },
    vendre: function () {
      Object.keys(res).forEach(function (id) { if (reste(id) > 0 && vendues.indexOf(id) < 0) vendues.push(id); });
      res = {}; garder();
    },
    remettre: function () { res = {}; vendues = []; paliers = {}; commande = null; garder(); }
  };
  LR.reinit = function () { LR.panier.remettre(); };

  /* ---------- Le temps qui reste, en toutes lettres ---------- */
  function texteCompte(ms) {
    var t = Math.max(0, Math.ceil(ms / 1000)), m = Math.floor(t / 60), s = t % 60;
    if (m === 0) return s + ' s';
    return m + ' min ' + (s < 10 ? '0' : '') + s;
  }
  LR.texteCompte = texteCompte;

  /* ---------- Les trois pastilles d'état ---------- */
  LR.pastille = function (e, court) {
    if (e === 'vendue') return '<span class="pastille pastille--vendue">Vendue</span>';
    if (e === 'autre') return '<span class="pastille pastille--retenue">' + (court ? 'Retenue' : 'Retenue par un autre visiteur') + '</span>';
    if (e === 'mienne') return '<span class="pastille pastille--mienne">Réservée pour vous</span>';
    if (e === 'expiree') return '<span class="pastille">Repartie en vente</span>';
    return '<span class="pastille">En vente</span>';
  };

  /* ---------- Carte d'une pièce ---------- */
  LR.carte = function (l, i) {
    var art = document.createElement('article');
    var e = etat(l);
    art.className = 'carte' + (e === 'vendue' ? ' carte--partie' : e === 'autre' ? ' carte--retenue' : '');
    art.setAttribute('data-apparait', '');
    art.setAttribute('data-carte', l.id);
    art.style.setProperty('--i', (i || 0) % 3);
    var href = 'piece.html?p=' + l.id;
    var ep = LR.de(LR.EPOQUES, l.epoque), pi = LR.de(LR.PIECES, l.piece);
    art.innerHTML = '<a class="carte__visuel feuille" href="' + href + '" tabindex="-1" aria-hidden="true">'
      + '<span class="etiquette feuille__num">Lot <b>' + l.lot + '</b></span>'
      + LR.visuel(l) + '</a>'
      + '<div class="carte__tete"><h3 class="carte__nom"><a href="' + href + '">' + l.nom + '</a></h3>'
      + '<p class="carte__prix">' + LR.euros(l.prix) + '</p></div>'
      + '<p class="carte__etat">' + LR.pastille(e, true) + '</p>'
      + '<p class="carte__meta"><span class="sr">Lot ' + l.lot + '</span><span>' + ep.court + '</span><span>' + pi.court + '</span><span>' + l.dim.l + ' × ' + l.dim.p + ' × ' + l.dim.h + ' cm</span></p>';
    return art;
  };

  /* =================== LE TIROIR =================== */
  var tiroir, voile, dernierFocus, mode = 'livraison', commande = null;

  function monter() {
    voile = document.createElement('div');
    voile.className = 'voile'; voile.hidden = true;
    tiroir = document.createElement('aside');
    tiroir.className = 'tiroir'; tiroir.id = 'reservation'; tiroir.hidden = true;
    tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-modal', 'true'); tiroir.setAttribute('aria-labelledby', 'tiroir-titre');
    tiroir.setAttribute('tabindex', '-1');
    tiroir.innerHTML = '<header class="tiroir__tete"><h2 id="tiroir-titre">Vos pièces retenues</h2>'
      + '<button type="button" class="tiroir__fermer" data-fermer-panier aria-label="Fermer le panneau">' + LR.picto('croix') + '</button></header>'
      + '<div class="tiroir__corps" data-panier-corps></div>'
      + '<footer class="tiroir__pied" data-panier-pied></footer>';
    document.body.appendChild(voile);
    document.body.appendChild(tiroir);
    voile.addEventListener('click', fermer);
    tiroir.addEventListener('click', surClic);
    tiroir.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { fermer(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a[href], button:not([disabled])', tiroir).filter(function (x) { return x.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && (document.activeElement === f[0] || document.activeElement === tiroir)) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
  }
  function ouvrir() {
    if (!tiroir || !tiroir.hidden) return;
    dernierFocus = document.activeElement;
    if (bulle) bulle.classList.remove('est-la');
    document.documentElement.style.setProperty('--barre', (window.innerWidth - document.documentElement.clientWidth) + 'px');
    document.documentElement.classList.add('est-fige');
    voile.hidden = false; tiroir.hidden = false;
    void tiroir.offsetWidth;
    voile.classList.add('est-la'); tiroir.classList.add('est-ouvert');
    tiroir.focus();
  }
  function fermer() {
    if (!tiroir || tiroir.hidden) return;
    voile.classList.remove('est-la'); tiroir.classList.remove('est-ouvert');
    document.documentElement.classList.remove('est-fige');
    var fin = function () { voile.hidden = true; tiroir.hidden = true; };
    if (calme) fin(); else setTimeout(fin, 350);
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }

  /* Le transport du lot entier : la catégorie la plus encombrante l'emporte. */
  function portPanier(ids) {
    var rang = { colis: 1, meuble: 2, lourd: 3 }, haut = 0, cle = 'colis';
    ids.forEach(function (id) { var c = LR.port(LR.lot(id)); if (rang[c] > haut) { haut = rang[c]; cle = c; } });
    return { cle: cle, prix: ids.length ? LR.PORTS[cle].local : 0, nom: LR.PORTS[cle].nom };
  }
  LR.portPanier = portPanier;

  function peindre() {
    var ids = LR.panier.ids(), vifs = ids.filter(function (id) { return reste(id) > 0; });
    var nb = vifs.length, mini = 0;
    vifs.forEach(function (id) { var r = reste(id); if (!mini || r < mini) mini = r; });
    $$('[data-panier-nombre]').forEach(function (e) {
      var avant = +e.textContent || 0;
      e.textContent = nb; e.classList.toggle('est-plein', nb > 0);
      if (nb > avant) { e.classList.remove('est-saut'); void e.offsetWidth; e.classList.add('est-saut'); } // une pièce vient d'entrer
    });
    var restantes = 0;
    LR.LOTS.forEach(function (x) { if (etat(x) !== 'vendue') restantes++; });
    $$('[data-restantes]').forEach(function (e) { e.textContent = restantes; });
    $$('[data-ouvrir-panier]').forEach(function (b) {
      b.setAttribute('aria-label', nb ? 'Vos pièces retenues, ' + nb + (nb > 1 ? ' pièces' : ' pièce') : 'Vos pièces retenues, aucune pour le moment');
      b.classList.toggle('est-urgent', nb > 0 && mini > 0 && mini < 5 * MIN);
    });
    if (!tiroir) return;
    var corps = $('[data-panier-corps]', tiroir), pied = $('[data-panier-pied]', tiroir);
    if (commande) {
      corps.innerHTML = '<div class="panier-vide" style="padding-top:28px"><p class="etq etq--vert">C’est confirmé</p>'
        + '<p class="vide__titre">Merci, votre commande est enregistrée.</p>'
        + '<p>Vous recevez le récapitulatif par e-mail. ' + (commande.ids.length > 1 ? 'Ces ' + commande.ids.length + ' pièces partent' : 'Cette pièce part') + ' en préparation et '
        + (commande.ids.length > 1 ? 'passent' : 'passe') + ' en «\u00a0vendue\u00a0» pour tout le monde.</p></div>'
        + '<ul>' + commande.ids.map(function (id) {
          var l = LR.lot(id);
          return '<li class="ligne ligne--perdue"><a class="ligne__vis" href="piece.html?p=' + id + '" tabindex="-1" aria-hidden="true">' + LR.visuel(l) + '</a>'
            + '<div><p class="ligne__nom"><a href="piece.html?p=' + id + '">' + l.nom + '</a></p>'
            + '<p class="ligne__meta"><span>Lot ' + l.lot + '</span><b>' + LR.euros(l.prix) + '</b></p>'
            + '<div class="ligne__etat"><p><b>Vendue.</b> Elle apparaît désormais barrée dans l’inventaire.</p></div></div></li>';
        }).join('') + '</ul>';
      pied.hidden = false;
      pied.innerHTML = '<dl class="comptes"><div class="comptes__total"><dt>Réglé</dt><dd>' + LR.euros(commande.total) + '</dd></div></dl>'
        + '<a class="btn btn--trait btn--large" href="collection.html">Voir l’inventaire mis à jour</a>';
      return;
    }
    if (!ids.length) {
      corps.innerHTML = '<div class="panier-vide">' + LR.dessin('tabouret')
        + '<p class="vide__titre">Vous n’avez retenu aucune pièce.</p>'
        + '<p>Mettre une pièce de côté la retient ' + LR.RESERVE.minutes + ' minutes, le temps de mesurer votre mur ou d’appeler la personne concernée.</p>'
        + '<a class="btn" href="collection.html">Voir l’inventaire</a></div>';
      pied.innerHTML = ''; pied.hidden = true;
      return;
    }
    var h = '<ul>';
    ids.forEach(function (id) {
      var l = LR.lot(id), r = reste(id), vif = r > 0, e = etat(l);
      var pct = vif ? Math.max(0, Math.min(100, r / duree(res[id]) * 100)) : 0;
      h += '<li class="ligne' + (vif ? '' : ' ligne--perdue') + '">'
        + '<a class="ligne__vis" href="piece.html?p=' + l.id + '" tabindex="-1" aria-hidden="true">' + LR.visuel(l) + '</a>'
        + '<div><p class="ligne__nom"><a href="piece.html?p=' + l.id + '">' + l.nom + '</a></p>'
        + '<p class="ligne__meta"><span>Lot ' + l.lot + '</span><b>' + LR.euros(l.prix) + '</b></p>';
      if (vif) {
        h += '<div class="ligne__etat"><p class="compte">Réservée pour vous encore <b data-compte="' + l.id + '">' + texteCompte(r) + '</b></p>'
          + '<span class="jauge' + (r < 5 * MIN ? ' jauge--fin' : '') + '" aria-hidden="true"><span data-jauge="' + l.id + '" style="width:' + pct.toFixed(1) + '%"></span></span>'
          + '<div class="ligne__actions">'
          + (res[id].prolonge
            ? '<span class="cote">Déjà prolongée une fois</span>'
            : '<button type="button" class="ligne__lien" data-prolonger="' + l.id + '">Prolonger de ' + LR.RESERVE.prolonge + ' minutes</button>')
          + '<button type="button" class="ligne__lien" data-liberer="' + l.id + '">Libérer la pièce</button></div></div>';
      } else {
        h += '<div class="ligne__etat"><p><b>Le temps est écoulé.</b> Cette pièce est repartie en vente, elle n’est plus à vous.</p>'
          + '<div class="ligne__actions">'
          + (e === 'vendue'
            ? '<span class="cote">Quelqu’un l’a prise</span>'
            : '<button type="button" class="ligne__lien" data-reserver="' + l.id + '">La réserver à nouveau</button>')
          + '<button type="button" class="ligne__lien" data-liberer="' + l.id + '">Retirer de la liste</button></div></div>';
      }
      h += '</div></li>';
    });
    var st = LR.panier.total(), tr = portPanier(vifs), frais = mode === 'retrait' ? 0 : tr.prix;
    corps.innerHTML = h + '</ul>' + (nb ? '<p class="tiroir__quand">' + LR.picto(mode === 'retrait' ? 'atelier' : 'camion') + '<span>' + quand(tr) + '</span></p>' + suggestion() : '');
    pied.hidden = false;
    pied.innerHTML = (nb
      ? '<div class="puces" role="group" aria-label="Comment récupérer vos pièces">'
        + '<button type="button" class="puce" data-mode="retrait" aria-pressed="' + (mode === 'retrait') + '">Retrait à l’atelier</button>'
        + '<button type="button" class="puce" data-mode="livraison" aria-pressed="' + (mode === 'livraison') + '">Livraison</button></div>'
        + '<dl class="comptes"><div><dt>' + nb + (nb > 1 ? ' pièces' : ' pièce') + '</dt><dd>' + LR.euros(st) + '</dd></div>'
        + '<div><dt>' + (mode === 'retrait' ? 'Retrait à l’atelier, rive droite' : tr.nom + ', Bordeaux et Gironde') + '</dt><dd>' + (frais ? LR.euros(frais) : 'Offert') + '</dd></div>'
        + '<div class="comptes__total"><dt>Total TTC</dt><dd>' + LR.euros(st + frais) + '</dd></div></dl>'
        + '<button type="button" class="btn btn--vert btn--large" data-commander>Confirmer et payer</button>'
      : '<p class="tiroir__note">Plus aucune pièce ne vous est réservée. Celles de la liste sont reparties en vente.</p>'
        + '<a class="btn btn--trait btn--large" href="collection.html">Retourner à l’inventaire</a>');
  }

  /* Le premier jour où l'on peut avoir la pièce. L'atelier ouvre du mardi au samedi. */
  function ouvre(d) { while (d.getDay() === 0 || d.getDay() === 1 || LR.ferie(d)) d.setDate(d.getDate() + 1); return d; }
  function dans(n) { var d = new Date(LR.maintenant()); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return d; }
  function quand(tr) {
    if (mode === 'retrait') return 'À retirer à l’atelier dès <b>' + LR.dateLongue(ouvre(dans(1))) + '</b>, rive droite.';
    if (tr.cle === 'colis') return 'Remise en point relais d’ici <b>' + LR.dateLongue(dans(2)) + '</b>.';
    return 'Livraison sur rendez-vous, à partir du <b>' + LR.dateLongue(ouvre(dans(3))) + '</b>.';
  }

  /* Une seule suggestion : une pièce en vente pour la même pièce de la maison, sinon la plus récente. */
  function suggestion() {
    var ids = LR.panier.ids(), l0 = LR.lot(ids[0]), libres = LR.LOTS.filter(function (x) { return etat(x) === 'libre' && ids.indexOf(x.id) < 0; });
    var l = libres.filter(function (x) { return x.piece === l0.piece; })[0] || libres.filter(function (x) { return x.neuf; })[0];
    if (!l) return '';
    return '<section class="propose" aria-labelledby="propose-t"><h3 id="propose-t" class="etq">Pour ' + LR.de(LR.PIECES, l.piece).art + ', aussi en vente</h3>'
      + '<div class="propose__l"><a class="ligne__vis" href="piece.html?p=' + l.id + '" tabindex="-1" aria-hidden="true">' + LR.visuel(l, { sizes: '60px' }) + '</a>'
      + '<p><a class="ligne__nom" href="piece.html?p=' + l.id + '">' + l.nom + '</a><span class="ligne__meta"><span>Lot ' + l.lot + '</span><b>' + LR.euros(l.prix) + '</b></span></p>'
      + '<button type="button" class="btn btn--trait btn--petit" data-reserver="' + l.id + '">Retenir<span class="sr"> ' + l.nom + '</span></button></div></section>';
  }

  /* La pièce file vers le bouton Retenues, le compteur saute, puis le tiroir s'ouvre. */
  LR.envol = function (source, fin) {
    var cible = $$('[data-ouvrir-panier]').filter(function (b) { return b.offsetParent !== null; })[0];
    fin = fin || function () {};
    if (calme || !source || !cible || !source.animate) { fin(); return; }
    var a = source.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) { fin(); return; }
    var v = source.cloneNode(true), k = Math.min(.4, 60 / a.width);
    v.removeAttribute('id'); v.removeAttribute('loading'); v.setAttribute('alt', ''); v.setAttribute('aria-hidden', 'true');
    v.setAttribute('class', 'envol');
    v.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    document.body.appendChild(v);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')', opacity: .4 }],
      { duration: 460, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () {
      document.body.removeChild(v);
      $$('[data-panier-nombre]').forEach(function (n) { n.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' }); });
      fin();
    };
  };

  function surClic(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var id;
    if (b.hasAttribute('data-fermer-panier')) { fermer(); return; }
    if (b.hasAttribute('data-prolonger')) {
      id = b.getAttribute('data-prolonger');
      LR.panier.prolonger(id);
      LR.dire('Réservation prolongée de ' + LR.RESERVE.prolonge + ' minutes. C’est la seule fois.');
      annoncer('Réservation prolongée. Il vous reste ' + texteCompte(reste(id)) + '.');
      tiroir.focus(); return;
    }
    if (b.hasAttribute('data-liberer')) {
      id = b.getAttribute('data-liberer');
      LR.panier.liberer(id);
      LR.dire('La pièce est repartie en vente.');
      tiroir.focus(); return;
    }
    if (b.hasAttribute('data-reserver')) {
      id = b.getAttribute('data-reserver');
      if (LR.panier.reserver(id)) LR.dire('Réservée à nouveau pour ' + LR.RESERVE.minutes + ' minutes.');
      tiroir.focus(); return;
    }
    if (b.hasAttribute('data-mode')) { mode = b.getAttribute('data-mode'); peindre(); var m = $('[data-mode="' + mode + '"]', tiroir); if (m) m.focus(); return; }
    if (b.hasAttribute('data-remettre')) { commande = null; LR.panier.remettre(); LR.dire('Toutes les pièces sont de nouveau en vente.'); tiroir.focus(); return; }
    if (b.hasAttribute('data-commander')) {
      var vifs = LR.panier.ids().filter(function (x) { return reste(x) > 0; });
      if (!vifs.length) return;
      var tr = portPanier(vifs), frais = mode === 'retrait' ? 0 : tr.prix;
      commande = { ids: vifs, total: LR.panier.total() + frais };
      LR.panier.vendre();
      annoncer('Commande enregistrée. Les pièces retenues passent en vendues.');
      tiroir.focus();
    }
  }

  /* ---------- Le battement de seconde ---------- */
  var derniersVifs = 0;
  function battre() {
    var ids = LR.panier.ids(), changement = false, vifs = 0;
    ids.forEach(function (id) {
      var r = reste(id);
      if (r > 0) vifs++;
      $$('[data-compte="' + id + '"]').forEach(function (e) { e.textContent = texteCompte(r); });
      $$('[data-jauge="' + id + '"]').forEach(function (e) {
        var pct = Math.max(0, Math.min(100, r / duree(res[id]) * 100));
        e.style.width = pct.toFixed(1) + '%';
        var j = e.parentNode; if (j) j.classList.toggle('jauge--fin', r > 0 && r < 5 * MIN);
      });
      /* annonces aux paliers, jamais toutes les secondes */
      var l = LR.lot(id), seuils = [[10, '10 minutes'], [5, '5 minutes'], [2, '2 minutes'], [1, '1 minute']], k;
      for (k = 0; k < seuils.length; k++) {
        var s = seuils[k][0] * MIN;
        if (r <= s && r > s - 1100 && paliers[id] !== seuils[k][0]) {
          paliers[id] = seuils[k][0];
          annoncer('Il reste ' + seuils[k][1] + ' sur la réservation du lot ' + l.lot + ', ' + l.nom + '.');
        }
      }
      if (r <= 0 && paliers[id] !== 'fin') {
        paliers[id] = 'fin';
        annoncer('La réservation du lot ' + l.lot + ', ' + l.nom + ', a expiré. La pièce est repartie en vente.');
        changement = true;
      }
    });
    if (vifs !== derniersVifs) { derniersVifs = vifs; changement = true; }
    if (changement) prevenir();
  }

  /* ---------- Mise en route ---------- */
  document.addEventListener('DOMContentLoaded', function () {
    monter();
    peindre();
    $$('[data-ouvrir-panier]').forEach(function (b) { b.addEventListener('click', ouvrir); });
    /* Remise à zéro des réservations et des ventes : depuis la page des mentions seulement. */
    $$('[data-remettre-tout]').forEach(function (b) { b.addEventListener('click', function () { LR.panier.remettre(); LR.dire('Toutes les pièces sont de nouveau en vente.'); }); });
    var bm = $('[data-menu]'), nav = $('#menu');
    if (bm && nav) {
      var basculer = function (ouvert) {
        bm.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
        bm.setAttribute('aria-label', ouvert ? 'Fermer le menu' : 'Ouvrir le menu');
        nav.classList.toggle('est-ouvert', ouvert);
      };
      bm.addEventListener('click', function () { basculer(bm.getAttribute('aria-expanded') !== 'true'); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) basculer(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bm.getAttribute('aria-expanded') === 'true') { basculer(false); bm.focus(); } });
    }
    /* pied de page : colonnes ouvertes sur grand écran, repliées (et fermées) sur téléphone */
    var accs = $$('.pied__acc'), pLarge = window.matchMedia('(min-width: 721px)');
    if (accs.length) {
      var reglerPied = function () { accs.forEach(function (d) { d.open = pLarge.matches; }); };
      reglerPied();
      if (pLarge.addEventListener) pLarge.addEventListener('change', reglerPied);
      accs.forEach(function (d) { d.querySelector('summary').addEventListener('click', function (e) { if (pLarge.matches) e.preventDefault(); }); });
    }
    $$('[data-annee]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
    $$('[data-jeudi]').forEach(function (e) { e.textContent = LR.dateCourte(LR.jeudi(true)); });
    $$('[data-jeudi-passe]').forEach(function (e) { e.textContent = LR.dateCourte(LR.jeudi(false)); });
    $$('[data-arrivees]').forEach(function (e) { e.textContent = LR.arrivees(); });
    $$('[data-restantes]').forEach(function (e) {
      var nb = 0; LR.LOTS.forEach(function (l) { if (etat(l) !== 'vendue') nb++; }); e.textContent = nb;
    });
    $$('[data-picto]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', LR.picto(el.getAttribute('data-picto'))); });
    $$('[data-piece]').forEach(function (el) {
      var l = LR.lot(el.getAttribute('data-piece'));
      if (l) el.insertAdjacentHTML('beforeend', LR.visuel(l, { titre: l.nom + ', photo prise à l’atelier', sizes: '(max-width: 900px) 92vw, 40vw', urgent: true }));
    });
    $$('[data-remettre-pied]').forEach(function (b) {
      b.addEventListener('click', function () { LR.panier.remettre(); LR.dire('Toutes les pièces sont de nouveau en vente.'); });
    });
    LR.observer(document);
    setInterval(battre, 1000);
    battre();
  });
})();

/* ---------- Typographie française, y compris dans ce que les scripts écrivent ----------
   Espace insécable avant : ; ! ? », après «, dans 1 000, entre un nombre et son unité. */
(function () {
  'use strict';
  function typoTxt(s) {
    return s
      .replace(/([^\s  (]) ([;:!?»])/g, '$1 $2')
      .replace(/« /g, '« ')
      .replace(/(\d) (\d{3})(?!\d)/g, '$1 $2')
      .replace(/(\d) (h|min|€|g|kg|cm|mm|m|km|heures|jours|semaines|ans|%)(?![\wÀ-ÿ])/g, '$1 $2')
      .replace(/(\d h) (\d)/g, '$1 $2');
  }
  function typo(racine) {
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue;
      var t = typoTxt(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t;
    }
    if (racine.querySelectorAll) Array.prototype.forEach.call(racine.querySelectorAll('[alt],[aria-label],[title]'), function (el) {
      ['alt', 'aria-label', 'title'].forEach(function (at) { var v = el.getAttribute(at); if (v) { var t = typoTxt(v); if (t !== v) el.setAttribute(at, t); } });
    });
  }
  function lancer() {
    typo(document.body);
    if (!('MutationObserver' in window)) return;
    var aRevoir = [], prevu = 0;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) aRevoir.push(m.addedNodes[i]); });
      if (!prevu) prevu = requestAnimationFrame(function () {
        prevu = 0;
        aRevoir.splice(0).forEach(function (x) { if (!x.isConnected) return; if (x.nodeType === 3) { var t = typoTxt(x.nodeValue); if (t !== x.nodeValue) x.nodeValue = t; } else if (x.nodeType === 1) typo(x); });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer); else lancer();
})();
