/* Névé : ce qui est commun à toutes les pages.
   Menu, apparitions au défilement, message bref, période de location retenue,
   fiche de réservation en tiroir (localStorage). */
(function () {
  'use strict';
  var NV = window.NV;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  NV.$ = $; NV.$$ = $$;
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  NV.calme = calme;

  function lire(cle, defaut) { try { var v = window.localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } }
  function ecrire(cle, v) { try { window.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* mémoire fermée : la réservation vit le temps de la page */ } }
  NV.lire = lire; NV.ecrire = ecrire;

  /* Libellé d'une taille à partir de sa valeur. */
  NV.libTaille = function (a, v) {
    var i;
    for (i = 0; i < a.tailles.length; i++) if (a.tailles[i].v === +v) return a.tailles[i].l;
    return '';
  };

  NV.params = function () {
    var q = {};
    location.search.replace(/^\?/, '').split('&').forEach(function (kv) {
      var p = kv.split('='); if (p[0]) { try { q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); } catch (e) { /* ignoré */ } }
    });
    return q;
  };

  /* ---------- Message bref ---------- */
  var bulle, minuterie;
  NV.dire = function (texte) {
    if (!bulle) {
      bulle = document.createElement('p');
      bulle.className = 'bulle'; bulle.setAttribute('role', 'status'); bulle.setAttribute('aria-live', 'polite');
      document.body.appendChild(bulle);
    }
    bulle.textContent = texte;
    bulle.classList.add('est-la');
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { bulle.classList.remove('est-la'); }, 3600);
  };

  /* ---------- Apparitions au défilement ---------- */
  var io;
  NV.observer = function (racine) {
    var els = $$('[data-apparait]:not(.est-vu)', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('est-vu'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('est-vu'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: .04 });
    }
    els.forEach(function (e) { io.observe(e); });
  };

  /* ================= LA PÉRIODE RETENUE =================
     Une seule période pour tout le site : la collection, les fiches et la page Réserver
     affichent le prix sur cette durée. Par défaut, le week-end qui vient. */
  var sejour = lire('neve-sejour', null);
  function valide(s) {
    if (!s || !s.debut || !s.fin) return false;
    var a = NV.deIso(s.debut), b = NV.deIso(s.fin);
    if (!a || !b) return false;
    return NV.ecart(a, b) >= 0 && NV.ecart(NV.aujourdhui(), a) >= 0 && NV.ecart(a, b) <= 60;
  }
  if (!valide(sejour)) { sejour = NV.sejourParDefaut(); ecrire('neve-sejour', sejour); }
  NV.sejour = function () {
    var a = NV.deIso(sejour.debut), b = NV.deIso(sejour.fin);
    return { debut: a, fin: b, iso: sejour, n: NV.duree(a, b) };
  };
  var ecoutes = [];
  NV.surSejour = function (f) { ecoutes.push(f); };
  NV.majSejour = function (debutIso, finIso) {
    var s = { debut: debutIso, fin: finIso };
    if (!valide(s)) return false;
    sejour = s; ecrire('neve-sejour', s);
    peindreBandeaux(); peindre();
    ecoutes.forEach(function (f) { f(NV.sejour()); });
    return true;
  };

  /* ================= LE GROUPE ================= */
  var groupe = lire('neve-groupe', null);
  if (!Array.isArray(groupe) || !groupe.length) groupe = [{ nom: '', taille: 175, pointure: 42, niveau: 2, activite: 'ski' }];
  groupe = groupe.slice(0, 6).map(function (p) {
    return {
      nom: typeof p.nom === 'string' ? p.nom.slice(0, 18) : '',
      taille: Math.max(120, Math.min(205, +p.taille || 175)),
      pointure: Math.max(30, Math.min(48, +p.pointure || 42)),
      niveau: Math.max(1, Math.min(3, +p.niveau || 2)),
      activite: NV.de(NV.ACTIVITES, p.activite) ? p.activite : 'ski'
    };
  });
  NV.groupe = function () { return groupe; };
  NV.majGroupe = function (g) { groupe = g; ecrire('neve-groupe', g); peindre(); };
  NV.nomDe = function (i) { var p = groupe[i]; return p && p.nom ? p.nom : 'Personne ' + (i + 1); };

  /* ================= LES OPTIONS ================= */
  var options = lire('neve-options', null) || {};
  options = {
    mode: options.mode === 'livraison' ? 'livraison' : 'retrait',
    creneau: typeof options.creneau === 'string' ? options.creneau : 'veille',
    assurance: !!options.assurance,
    adresse: typeof options.adresse === 'string' ? options.adresse.slice(0, 80) : ''
  };
  NV.options = function () { return options; };
  NV.majOptions = function (o) { options = o; ecrire('neve-options', o); peindre(); };

  /* ================= LA FICHE DE RÉSERVATION ================= */
  var lignes = lire('neve-panier', []);
  if (!Array.isArray(lignes)) lignes = [];
  lignes = lignes.filter(function (l) { return l && NV.art(l.id); }).slice(0, 40).map(function (l) {
    return { id: l.id, taille: +l.taille || 0, qui: typeof l.qui === 'number' && l.qui >= 0 && l.qui < groupe.length ? l.qui : -1, q: Math.max(1, Math.min(6, +l.q || 1)) };
  });
  function garder() { ecrire('neve-panier', lignes); peindre(); }

  function nombre() { var t = 0; lignes.forEach(function (l) { t += l.q; }); return t; }
  function personnesServies() {
    var s = {};
    lignes.forEach(function (l) { if (l.qui >= 0) s[l.qui] = 1; });
    var k = Object.keys(s).length;
    return Math.max(k, lignes.length ? 1 : 0);
  }
  function comptes() {
    var s = NV.sejour(), n = s.n, sous = 0, caution = 0;
    lignes.forEach(function (l) {
      var a = NV.art(l.id);
      sous += NV.prixArt(a, n) * l.q;
      caution += a.caution * l.q;
    });
    var ass = options.assurance ? Math.min(NV.ASSURANCE.parJour * n, NV.ASSURANCE.plafond) * personnesServies() : 0;
    var liv = options.mode === 'livraison' && sous > 0 && sous < NV.LIVRAISON.seuil ? NV.LIVRAISON.prix : 0;
    return {
      n: n, sous: Math.round(sous * 100) / 100, assurance: Math.round(ass * 100) / 100, livraison: liv,
      total: Math.round((sous + ass + liv) * 100) / 100, caution: caution,
      plein: lignes.reduce(function (t, l) { return t + NV.art(l.id).prixJ * n * l.q; }, 0)
    };
  }
  NV.comptes = comptes;
  NV.lignes = function () { return lignes; };

  NV.panier = {
    ajouter: function (id, taille, qui, q) {
      var i;
      qui = typeof qui === 'number' ? qui : -1;
      for (i = 0; i < lignes.length; i++) {
        if (lignes[i].id === id && lignes[i].qui === qui && lignes[i].taille === taille) {
          if (qui >= 0) return false;
          lignes[i].q = Math.min(6, lignes[i].q + (q || 1)); garder(); return true;
        }
      }
      if (lignes.length >= 40) return false;
      lignes.push({ id: id, taille: taille, qui: qui, q: q || 1 }); garder(); return true;
    },
    retirer: function (i) { lignes.splice(i, 1); garder(); },
    retirerDe: function (id, qui) {
      var i;
      for (i = lignes.length - 1; i >= 0; i--) if (lignes[i].id === id && lignes[i].qui === qui) lignes.splice(i, 1);
      garder();
    },
    taille: function (id, qui, t) {
      var i;
      for (i = 0; i < lignes.length; i++) if (lignes[i].id === id && lignes[i].qui === qui) lignes[i].taille = t;
      garder();
    },
    a: function (id, qui) { var i; for (i = 0; i < lignes.length; i++) if (lignes[i].id === id && lignes[i].qui === qui) return lignes[i]; return null; },
    pour: function (qui) { return lignes.filter(function (l) { return l.qui === qui; }); },
    vider: function () { lignes = []; garder(); },
    ouvrir: function () { ouvrir(); },
    nombre: nombre
  };

  /* ---------- Disponibilité, en une phrase ---------- */
  NV.etatDispo = function (a, s, q) {
    var d = NV.dispo(a, s.debut, s.n), r = d.reste, t, suite;
    q = q || 1;
    if (r >= q + 3) return { rang: 'ok', court: 'Disponible', texte: 'Disponible sur toute la période, ' + r + ' exemplaires libres.', reste: r, d: d };
    if (r >= q) return { rang: 'juste', court: 'Il en reste ' + r, texte: r === 1 ? 'Il en reste un seul sur cette période.' : 'Il en reste ' + r + ' sur cette période.', reste: r, d: d };
    t = NV.trou(d.jours);
    suite = NV.prochaine(a, s.debut, s.n, q);
    return {
      rang: 'complet', reste: r, d: d, trou: t, suite: suite,
      court: 'Complet',
      texte: 'Complet ' + (t ? NV.plage(t.debut, t.fin) : 'sur cette période')
        + (suite ? ', essayez à partir du ' + NV.num(suite) + NV.ESP + NV.MOIS[suite.getMonth()] + '.' : '.')
    };
  };

  /* ---------- Carte d'article ---------- */
  NV.carteArticle = function (a, i) {
    var s = NV.sejour(), e = NV.etatDispo(a, s);
    var art = document.createElement('article');
    art.className = 'carte';
    art.setAttribute('data-apparait', '');
    art.style.setProperty('--i', (i || 0) % 4);
    var href = 'produit.html?a=' + a.id;
    art.innerHTML = '<a class="carte__vis" href="' + href + '" tabindex="-1" aria-hidden="true">'
      + '<span class="ref">' + a.code + '</span>' + NV.dessin(a.id) + '</a>'
      + '<div class="carte__txt">'
      + '<h3 class="carte__nom"><a href="' + href + '">' + a.nom + '</a></h3>'
      + '<p class="carte__fam">' + NV.famille(a.famille).nom + ', ' + NV.famille(a.famille).unite + '</p>'
      + '<p class="carte__acc">' + a.accroche + '</p>'
      + '<div class="carte__bas">'
      + '<p class="carte__prix"><b>' + NV.euros(a.prixJ) + '</b><span>par jour</span></p>'
      + '<p class="carte__duree">' + NV.euros(NV.prixArt(a, s.n)) + ' pour ' + NV.jours(s.n) + '</p>'
      + '</div>'
      + '<p class="dispo dispo--' + e.rang + '">' + NV.picto(e.rang === 'complet' ? 'alerte' : 'coche') + '<span>' + e.court + '</span></p>'
      + '</div>';
    return art;
  };

  /* ---------- Bandeau de période, en tête des pages ---------- */
  function peindreBandeaux() {
    var s = NV.sejour(), p = NV.palier(s.n);
    $$('[data-sejour-texte]').forEach(function (e) { e.innerHTML = NV.plage(s.debut, s.fin); });
    $$('[data-sejour-duree]').forEach(function (e) { e.innerHTML = NV.jours(s.n); });
    $$('[data-sejour-palier]').forEach(function (e) { e.innerHTML = p.nom; });
  }
  NV.peindreBandeaux = peindreBandeaux;

  /* ================= TIROIR ================= */
  var tiroir, voile, dernierFocus;
  function monter() {
    voile = document.createElement('div');
    voile.className = 'voile'; voile.hidden = true;
    tiroir = document.createElement('aside');
    tiroir.className = 'tiroir'; tiroir.id = 'fiche'; tiroir.hidden = true;
    tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-modal', 'true'); tiroir.setAttribute('aria-labelledby', 'fiche-titre');
    tiroir.setAttribute('tabindex', '-1');
    tiroir.innerHTML = '<header class="tiroir__tete"><h2 id="fiche-titre">Votre réservation</h2>'
      + '<button type="button" class="rond" data-fermer-fiche aria-label="Fermer la réservation">' + NV.picto('croix') + '</button></header>'
      + '<div class="tiroir__corps" data-fiche-corps></div>'
      + '<footer class="tiroir__pied" data-fiche-pied></footer>';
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
    if (calme) fin(); else setTimeout(fin, 340);
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }

  function peindre() {
    var t = nombre(), s = NV.sejour();
    $$('[data-fiche-nombre]').forEach(function (e) { e.textContent = t; e.classList.toggle('est-plein', t > 0); });
    $$('[data-ouvrir-fiche]').forEach(function (b) { b.setAttribute('aria-label', t ? 'Votre réservation, ' + t + (t > 1 ? ' articles' : ' article') : 'Votre réservation, vide'); });
    peindreBandeaux();
    if (!tiroir) return;
    var corps = $('[data-fiche-corps]', tiroir), pied = $('[data-fiche-pied]', tiroir);
    if (!lignes.length) {
      corps.innerHTML = '<div class="vide-f">' + NV.dessin('aiguille', { cls: 'objet--vide' })
        + '<p class="vide-f__t">Rien de réservé pour l’instant.</p>'
        + '<p>Choisissez d’abord vos dates, puis le matériel : le tarif se calcule tout seul.</p>'
        + '<a class="btn" href="reserver.html">Choisir mes dates' + NV.picto('fleche') + '</a>'
        + '<a class="lien" href="collection.html">Voir tout le matériel</a></div>';
      pied.innerHTML = ''; pied.hidden = true;
      return;
    }
    var c = comptes(), par = {}, h = '';
    lignes.forEach(function (l, i) { (par[l.qui] = par[l.qui] || []).push({ l: l, i: i }); });
    h = '<p class="tiroir__periode">' + NV.picto('calendrier') + '<span><b>' + NV.plage(s.debut, s.fin) + '</b>'
      + NV.jours(s.n) + ', ' + NV.palier(s.n).nom.toLowerCase() + '</span>'
      + '<a class="lien lien--petit" href="reserver.html">Changer</a></p>'
      + '<p class="tiroir__pret">' + NV.picto(options.mode === 'livraison' ? 'camion' : 'atelier') + '<span>' + pret(s) + '</span></p>';
    Object.keys(par).sort().forEach(function (k) {
      var qui = +k;
      h += '<section class="tiroir__qui">';
      if (qui >= 0) h += '<h3>' + NV.picto('personne') + NV.nomDe(qui) + '</h3>';
      else h += '<h3>' + NV.picto('groupe') + 'Pour le groupe</h3>';
      h += '<ul class="lignes">';
      par[k].forEach(function (x) {
        var a = NV.art(x.l.id), e = NV.etatDispo(a, s, x.l.q);
        var tl = x.l.taille ? NV.libTaille(a, x.l.taille) : '';
        h += '<li class="ligne"><span class="ligne__vis" aria-hidden="true">' + NV.dessin(a.id) + '</span>'
          + '<div><p class="ligne__nom"><a href="produit.html?a=' + a.id + '">' + a.nom + '</a></p>'
          + '<p class="ligne__var">' + (tl ? tl : NV.famille(a.famille).nom) + (x.l.q > 1 ? ', ' + x.l.q + ' exemplaires' : '') + '</p>'
          + (e.rang === 'complet' ? '<p class="ligne__alerte">' + NV.picto('alerte') + e.texte + '</p>' : '')
          + '<button type="button" class="ligne__ret" data-retirer="' + x.i + '">Retirer</button></div>'
          + '<p class="ligne__prix">' + NV.euros(NV.prixArt(a, s.n) * x.l.q) + '</p></li>';
      });
      h += '</ul></section>';
    });
    corps.innerHTML = h + suggestion(s);
    pied.hidden = false;
    var eco = c.plein - c.sous;
    var seuil = NV.LIVRAISON.seuil, manque = Math.round((seuil - c.sous) * 100) / 100;
    pied.innerHTML = '<div class="seuil"><p>' + (manque > 0
        ? '<span>Plus que <b>' + NV.euros(manque) + '</b> pour la livraison offerte à votre hébergement.</span>'
        : NV.picto('coche') + '<span>Livraison à l’hébergement offerte.</span>') + '</p>'
      + '<span class="seuil__j" aria-hidden="true"><span style="transform:scaleX(' + Math.min(1, c.sous / seuil).toFixed(3) + ')"></span></span></div>'
      + (eco > 0.5 ? '<p class="gain">' + NV.picto('coche') + 'Le barème dégressif vous fait gagner ' + NV.euros(eco) + ' sur le tarif journée.</p>' : '')
      + '<dl class="comptes"><div><dt>Location, ' + NV.jours(s.n) + '</dt><dd>' + NV.euros(c.sous) + '</dd></div>'
      + (c.assurance ? '<div><dt>' + NV.ASSURANCE.nom + '</dt><dd>' + NV.euros(c.assurance) + '</dd></div>' : '')
      + '<div><dt>' + (options.mode === 'livraison' ? 'Livraison à l’hébergement' : 'Retrait à l’atelier') + '</dt><dd>'
      + (options.mode === 'livraison' ? (c.livraison ? NV.euros(c.livraison) : 'Offerte') : 'Gratuit') + '</dd></div>'
      + '<div class="comptes__total"><dt>Total à payer</dt><dd>' + NV.euros(c.total) + '</dd></div></dl>'
      + '<p class="caution">' + NV.picto('carte') + '<span><b>Caution de ' + NV.euros(c.caution) + '</b>' + NV.CAUTION.texte + '</span></p>'
      + '<button type="button" class="btn btn--glacier btn--large" data-valider>Terminer ma réservation</button>'
      + '<p class="tiroir__note" data-note hidden><b>Réservation confirmée.</b> Vous recevez le récapitulatif par e-mail.</p>'
      + '<a class="lien lien--centre" href="reserver.html">Modifier les dates, le groupe ou le matériel</a>';
  }

  /* Jours fériés de la saison : ni retrait ni livraison. */
  NV.FERIES = ['12-25', '01-01'];
  NV.ferie = function (d) { var m = d.getMonth() + 1, j = d.getDate(); return NV.FERIES.indexOf((m < 10 ? '0' : '') + m + '-' + (j < 10 ? '0' : '') + j) >= 0; };
  /* Jour d'un créneau : l'atelier ferme le dimanche (la veille d'un lundi devient le samedi), et personne ne sort un jour férié : on recule au jour ouvert précédent. */
  NV.jourCreneau = function (debut, quand) {
    var d = NV.plus(debut, quand);
    while (NV.ferie(d) || (quand < 0 && d.getDay() === 0)) d = NV.plus(d, -1);
    return d;
  };
  /* Le jour où le matériel est prêt : la veille au soir, sans journée en plus. */
  function pret(s) {
    var veille = NV.jourCreneau(s.debut, -1), soir = NV.ecart(NV.aujourdhui(), veille) >= 0, j = soir ? veille : NV.jourCreneau(s.debut, 0);
    if (options.mode === 'livraison') return 'Livré à votre hébergement <b>' + NV.dateLongue(j) + '</b>' + (soir ? ', entre 17' + NV.ESP + 'h et 21' + NV.ESP + 'h.' : ', entre 7' + NV.ESP + 'h et 9' + NV.ESP + 'h.');
    return 'Prêt à l’atelier <b>' + NV.dateLongue(j) + '</b>' + (soir ? ' dès 17' + NV.ESP + 'h, sans journée en plus.' : ' dès 7' + NV.ESP + 'h.');
  }

  /* Une seule suggestion : ce qui manque au pack de l'activité réservée. */
  var COMPLETE = { ski: ['aplomb', 'aiguille', 'dome', 'arolle'], rando: ['trilogie', 'cheminee', 'sente', 'vire'], raquettes: ['sente', 'combe', 'empreinte'] };
  function suggestion(s) {
    var pris = {}, act = 'ski', i, c, a = null, liste;
    lignes.forEach(function (l) { var x = NV.art(l.id); pris[x.famille] = 1; act = x.cats[0]; });
    liste = COMPLETE[act] || COMPLETE.ski;
    for (i = 0; i < liste.length && !a; i++) { c = NV.art(liste[i]); if (!pris[c.famille] && NV.etatDispo(c, s).rang !== 'complet') a = c; }
    if (!a) return '';
    return '<section class="propose" aria-labelledby="propose-t"><h3 id="propose-t">' + NV.picto('plus') + 'Ce qui part avec</h3>'
      + '<div class="propose__l"><span class="ligne__vis" aria-hidden="true">' + NV.dessin(a.id) + '</span>'
      + '<p><a class="ligne__nom" href="produit.html?a=' + a.id + '">' + a.nom + '</a><span class="ligne__var">' + NV.famille(a.famille).nom + ', ' + NV.euros(NV.prixArt(a, s.n)) + ' pour ' + NV.jours(s.n) + '</span></p>'
      + '<button type="button" class="btn btn--trait btn--petit" data-proposer="' + a.id + '">Ajouter<span class="sr"> ' + a.nom + '</span></button></div></section>';
  }

  /* L'ajout se voit : le dessin file vers le bouton Réservation, le compteur saute, puis le tiroir s'ouvre. */
  NV.envol = function (source, fin) {
    var cible = $$('[data-ouvrir-fiche]').filter(function (b) { return b.offsetParent !== null; })[0];
    fin = fin || function () {};
    if (calme || !source || !cible || !source.animate) { fin(); return; }
    var a = source.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) { fin(); return; }
    var v = source.cloneNode(true), k = Math.min(.5, 64 / a.width);
    v.removeAttribute('id'); v.setAttribute('aria-hidden', 'true');
    v.setAttribute('class', 'envol');
    v.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    document.body.appendChild(v);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (k * .4) + ')', opacity: .35 }],
      { duration: 440, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () {
      document.body.removeChild(v);
      $$('[data-fiche-nombre]').forEach(function (n) { n.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.35)' }, { transform: 'scale(1)' }], { duration: 300, easing: 'ease-out' }); });
      fin();
    };
  };

  function surClic(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.hasAttribute('data-fermer-fiche')) { fermer(); return; }
    if (b.hasAttribute('data-proposer')) {
      var pa = NV.art(b.getAttribute('data-proposer')), qui = lignes.length ? lignes[0].qui : -1, ct = NV.conseilTaille(pa, groupe[qui >= 0 ? qui : 0]);
      NV.panier.ajouter(pa.id, ct.taille ? ct.taille.v : 0, qui);
      tiroir.focus(); NV.dire(pa.nom + ' ajouté à la réservation.'); return;
    }
    if (b.hasAttribute('data-retirer')) { NV.panier.retirer(+b.getAttribute('data-retirer')); tiroir.focus(); NV.dire('Retiré de la réservation.'); return; }
    if (b.hasAttribute('data-valider')) { var no = $('[data-note]', tiroir); no.hidden = false; no.setAttribute('role', 'status'); }
  }

  /* ================= Mise en route ================= */
  document.addEventListener('DOMContentLoaded', function () {
    monter();
    peindre();
    $$('[data-ouvrir-fiche]').forEach(function (b) { b.addEventListener('click', ouvrir); });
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
    $$('[data-annee]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
    $$('[data-objet]').forEach(function (el) {
      var a = NV.art(el.getAttribute('data-objet'));
      if (a) el.insertAdjacentHTML('beforeend', NV.dessin(a.id, el.hasAttribute('data-titre') ? { titre: a.nom + ', ' + NV.famille(a.famille).nom } : null));
    });
    $$('[data-picto]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', NV.picto(el.getAttribute('data-picto'))); });
    /* Pied de page : sur téléphone, chaque liste de liens se replie sous son titre, fermée au chargement.
       Sans script, ou sur un grand écran, tout reste visible. */
    (function () {
      var cols = $$('.pied__col'), mq = window.matchMedia ? window.matchMedia('(max-width: 640px)') : null;
      if (!cols.length || !mq) return;
      function appliquer() {
        cols.forEach(function (c) {
          var t = c.querySelector('h3'), l = c.querySelector('ul'), b = t && t.querySelector('button');
          if (!t || !l) return;
          if (mq.matches && !b) {
            b = document.createElement('button');
            b.type = 'button'; b.className = 'pied__plie'; b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', l.id);
            b.textContent = t.textContent; t.textContent = ''; t.appendChild(b);
            l.hidden = true;
            b.addEventListener('click', function () { var o = b.getAttribute('aria-expanded') !== 'true'; b.setAttribute('aria-expanded', o ? 'true' : 'false'); l.hidden = !o; });
          } else if (!mq.matches && b) {
            t.textContent = b.textContent; l.hidden = false;
          }
        });
      }
      appliquer();
      if (mq.addEventListener) mq.addEventListener('change', appliquer); else if (mq.addListener) mq.addListener(appliquer);
    })();
    NV.observer(document);
  });
})();
