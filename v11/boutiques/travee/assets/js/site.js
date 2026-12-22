/* Travée : ce qui est commun à toutes les pages.
   Menu mobile, apparitions, message bref, cartes de modèles et panier en tiroir (sessionStorage). */
(function () {
  'use strict';
  var T = window.Travee;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  T.calme = calme;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  T.esc = esc;

  /* ---------- Redessiner quand la taille change ---------- */
  T.surTaille = function (el, fn) {
    var l = 0, h = 0;
    var mesure = function () {
      var r = el.getBoundingClientRect(), nl = Math.round(r.width), nh = Math.round(r.height);
      if (nl && nh && (nl !== l || nh !== h)) { l = nl; h = nh; fn(nl, nh); }
    };
    if ('ResizeObserver' in window) new ResizeObserver(mesure).observe(el);
    else window.addEventListener('resize', mesure);
    mesure();
  };

  /* ---------- Message bref ---------- */
  var bulle, minuterie;
  T.dire = function (texte) {
    if (!bulle) {
      bulle = document.createElement('p');
      bulle.className = 'bulle'; bulle.setAttribute('role', 'status'); bulle.setAttribute('aria-live', 'polite');
      document.body.appendChild(bulle);
    }
    bulle.textContent = texte;
    bulle.classList.add('est-la');
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { bulle.classList.remove('est-la'); }, 3200);
  };

  /* ---------- Carte de modèle ---------- */
  T.ECHELLE_CARTE = .9;
  T.carteModele = function (mo, rang) {
    var c = T.normaliser(mo.cfg).cfg, ch = T.chiffrer(c), m = T.matiere(c.m);
    var a = document.createElement('article');
    a.className = 'modele';
    a.setAttribute('data-apparait', '');
    a.innerHTML = '<a class="modele__lien" href="produit.html?modele=' + mo.id + '">'
      + '<div class="modele__plan"><svg role="img" aria-label="' + esc(T.decrire(c)) + '"></svg></div>'
      + '<div class="cartouche">'
      + '<div class="cartouche__tete"><span class="cartouche__ref">M. ' + (rang < 10 ? '0' : '') + rang + '</span>'
      + '<h3 class="cartouche__nom">' + esc(mo.nom) + '</h3><span class="cartouche__piece">' + esc(mo.piece) + '</span></div>'
      + '<p class="cartouche__txt">' + esc(mo.accroche) + '</p>'
      + '<dl class="cartouche__cases">'
      + '<div><dt>L × H × P, cm</dt><dd>' + c.l + ' × ' + c.h + ' × ' + c.p + '</dd></div>'
      + '<div><dt>Matière</dt><dd>' + esc(m.court) + '</dd></div>'
      + '<div><dt>Prix livré</dt><dd>' + T.euros(ch.prix) + '</dd></div>'
      + '</dl></div></a>';
    T.dessiner($('svg', a), c, { w: 420, h: 300, cotes: 'simples', silhouette: true, livres: true, echelle: T.ECHELLE_CARTE, ancrage: 0 });
    return a;
  };

  /* ---------- Apparitions au défilement ---------- */
  T.observer = function (racine) {
    var els = $$('[data-apparait]:not(.est-vu)', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('est-vu'); }); return; }
    /* les blocs ne se cachent qu'une fois ce script en marche : sans lui, tout reste lisible */
    document.documentElement.classList.add('io');
    if (!T._io) {
      T._io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('est-vu'); T._io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -8% 0px', threshold: .08 });
    }
    els.forEach(function (e) { T._io.observe(e); });
  };

  /* ---------- Panier ---------- */
  var CLE = 'travee.panier';
  var Panier = T.Panier = {
    lignes: [],
    lire: function () {
      try { this.lignes = JSON.parse(sessionStorage.getItem(CLE)) || []; } catch (e) { this.lignes = []; }
      if (!Array.isArray(this.lignes)) this.lignes = [];
      this.lignes = this.lignes.filter(function (l) { return l && (l.type === 'meuble' ? l.cfg : l.type === 'echantillons') && l.qte > 0; });
    },
    ecrire: function () { try { sessionStorage.setItem(CLE, JSON.stringify(this.lignes)); } catch (e) { /* stockage indisponible */ } },
    cle: function (l) { return l.type === 'meuble' ? T.versURL(l.cfg) : 'echantillons'; },
    ajouter: function (ligne) {
      var cle = this.cle(ligne), deja = null, self = this;
      this.lignes.forEach(function (l) { if (self.cle(l) === cle) deja = l; });
      if (deja) deja.qte = Math.min(9, deja.qte + 1); else { ligne.qte = 1; this.lignes.push(ligne); }
      this.neuf = cle; this.ecrire(); this.rendre(); this.neuf = null;
    },
    quantite: function (i, delta) {
      var l = this.lignes[i]; if (!l) return;
      l.qte = Math.max(1, Math.min(9, l.qte + delta));
      this.ecrire(); this.rendre();
    },
    retirer: function (i) { this.lignes.splice(i, 1); this.ecrire(); this.rendre(); },
    nombre: function () { return this.lignes.reduce(function (s, l) { return s + l.qte; }, 0); },
    total: function () {
      var sous = 0, meuble = false, ech = false, semaines = 0;
      this.lignes.forEach(function (l) {
        if (l.type === 'meuble') {
          var ch = T.chiffrer(l.cfg); sous += ch.prix * l.qte; meuble = true; semaines = Math.max(semaines, ch.semaines);
        } else { sous += T.ECHANTILLONS.prix * l.qte; ech = true; }
      });
      var remise = meuble && ech ? T.ECHANTILLONS.prix : 0;
      return { sous: sous, remise: remise, total: sous - remise, semaines: semaines, meuble: meuble };
    }
  };

  var tiroir, retour;
  function construireTiroir() {
    tiroir = document.createElement('div');
    tiroir.className = 'tiroir'; tiroir.id = 'panier'; tiroir.hidden = true;
    tiroir.innerHTML = '<div class="tiroir__voile" data-fermer-panier></div>'
      + '<aside class="tiroir__panneau" role="dialog" aria-modal="true" aria-labelledby="panier-titre" tabindex="-1">'
      + '<header class="tiroir__tete"><h2 id="panier-titre">Votre panier</h2>'
      + '<button type="button" class="carre" data-fermer-panier aria-label="Fermer le panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>'
      + '<div class="tiroir__corps" data-panier-lignes></div>'
      + '<footer class="tiroir__pied" data-panier-pied></footer></aside>';
    document.body.appendChild(tiroir);
  }

  var ICO_MOINS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12"/></svg>';
  var ICO_PLUS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12h12M12 6v12"/></svg>';
  T.ICO_MOINS = ICO_MOINS; T.ICO_PLUS = ICO_PLUS;

  Panier.rendre = function () {
    var n = this.nombre();
    $$('[data-panier-nombre]').forEach(function (e) { e.textContent = n; });
    $$('[data-ouvrir-panier]').forEach(function (b) {
      b.setAttribute('aria-label', 'Panier, ' + (n ? T.pluriel(n, 'article', 'articles').replace(' ', ' ') : 'vide'));
      b.classList.toggle('a-du-contenu', n > 0);
    });
    if (!tiroir) return;
    var corps = $('[data-panier-lignes]', tiroir), pied = $('[data-panier-pied]', tiroir), self = this;
    if (!this.lignes.length) {
      corps.innerHTML = '<div class="vide"><svg class="vide__plan" viewBox="0 0 120 90" aria-hidden="true">'
        + '<path d="M20 12h80v60H20zM46.6 12v60M73.3 12v60M20 42h80" /><path class="vide__sol" d="M8 72h104"/></svg>'
        + '<p class="vide__titre">Rien sur l’établi pour l’instant.</p>'
        + '<p>Partez d’un modèle ou d’une feuille blanche : le plan se dessine à vos cotes.</p>'
        + '<a class="btn" href="produit.html">Ouvrir le configurateur</a>'
        + '<a class="lien" href="collection.html">Voir les modèles de départ</a></div>';
      pied.innerHTML = ''; pied.hidden = true;
      return;
    }
    pied.hidden = false;
    corps.innerHTML = '';
    this.lignes.forEach(function (l, i) {
      var art = document.createElement('article');
      art.className = 'ligne' + (self.cle(l) === self.neuf ? ' est-neuf' : '');
      var qte = '<div class="pas pas--petit" role="group" aria-label="Quantité">'
        + '<button type="button" data-qte="-1" data-i="' + i + '" aria-label="Diminuer la quantité"' + (l.qte <= 1 ? ' disabled' : '') + '>' + ICO_MOINS + '</button>'
        + '<output aria-live="polite">' + l.qte + '</output>'
        + '<button type="button" data-qte="1" data-i="' + i + '" aria-label="Augmenter la quantité"' + (l.qte >= 9 ? ' disabled' : '') + '>' + ICO_PLUS + '</button></div>';
      if (l.type === 'meuble') {
        var c = T.normaliser(l.cfg).cfg, ch = T.chiffrer(c), base = l.base ? T.modele(l.base) : null;
        var lien = 'produit.html?' + (base ? 'modele=' + base.id + '&' : '') + T.versURL(c);
        art.innerHTML = '<a class="ligne__plan" href="' + lien + '" aria-label="Rouvrir cette configuration"><svg aria-hidden="true"></svg></a>'
          + '<div class="ligne__txt"><h3>Bibliothèque sur mesure</h3>'
          + '<p class="ligne__base">' + (base ? 'Sur la base du modèle ' + esc(base.nom) : 'Dessinée sur feuille blanche') + '</p>'
          + '<dl class="ligne__recap">' + T.resume(c).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('')
          + '<div><dt>Fabrication</dt><dd>' + T.pluriel(ch.semaines, 'semaine', 'semaines') + ', ' + ch.poids + ' kg en colis plats</dd></div></dl>'
          + '<div class="ligne__bas">' + qte + '<p class="ligne__prix">' + T.euros(ch.prix * l.qte) + '</p></div>'
          + '<p class="ligne__actions"><a href="' + lien + '">Modifier</a><button type="button" data-retirer="' + i + '">Retirer</button></p></div>';
        T.dessiner($('svg', art), c, { w: 132, h: 108, cotes: 'aucune', sol: false, ancrage: .5 });
      } else {
        art.innerHTML = '<div class="ligne__plan ligne__plan--ech" aria-hidden="true">'
          + T.MATIERES.map(function (m) { return '<span style="background:' + m.teinte + '"></span>'; }).join('') + '</div>'
          + '<div class="ligne__txt"><h3>' + T.ECHANTILLONS.titre + '</h3>'
          + '<p class="ligne__base">' + T.ECHANTILLONS.detail + '</p>'
          + '<div class="ligne__bas">' + qte + '<p class="ligne__prix">' + T.euros(T.ECHANTILLONS.prix * l.qte) + '</p></div>'
          + '<p class="ligne__actions"><button type="button" data-retirer="' + i + '">Retirer</button></p></div>';
      }
      corps.appendChild(art);
    });
    var t = self.total();
    /* Une seule suggestion, vraie : le coffret d'échantillons, déduit quand il accompagne un meuble. */
    if (t.meuble && !this.lignes.some(function (l) { return l.type === 'echantillons'; })) {
      corps.insertAdjacentHTML('beforeend', '<div class="sugg"><div class="ligne__plan ligne__plan--ech" aria-hidden="true">'
        + T.MATIERES.map(function (m) { return '<span style="background:' + m.teinte + '"></span>'; }).join('') + '</div>'
        + '<div><p class="sugg__titre">Toucher les matières d’abord</p><p class="sugg__txt">' + T.ECHANTILLONS.titre + ', offert avec votre meuble.</p></div>'
        + '<button type="button" class="btn btn--trait btn--petit" data-ajouter-echantillons>Ajouter</button></div>');
    }
    pied.innerHTML = (t.meuble ? '<ol class="jalons" aria-label="Après la commande"><li><b>Sous 2 jours ouvrés</b>Un menuisier relit votre plan</li>'
      + '<li><b>' + T.pluriel(t.semaines, 'semaine', 'semaines') + '</b>Fabrication à l’atelier</li>'
      + '<li><b>' + T.livraison(t.semaines).replace('semaine du ', '') + '</b>Livraison estimée, à l’étage</li></ol>' : '')
      + '<dl class="compte">'
      + '<div><dt>Sous-total</dt><dd>' + T.euros(t.sous) + '</dd></div>'
      + (t.remise ? '<div><dt>Échantillons déduits</dt><dd>− ' + T.euros(t.remise) + '</dd></div>' : '')
      + '<div><dt>Livraison ' + (t.meuble ? 'à l’étage, sur rendez-vous' : 'en lettre suivie') + '</dt><dd>Comprise</dd></div>'
      + '<div class="compte__total"><dt>Total TTC</dt><dd>' + T.euros(t.total) + '</dd></div></dl>'
      + '<button type="button" class="btn btn--plein" data-commander>Valider la commande · ' + T.euros(t.total) + '</button>'
      + '<p class="compte__gages"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 11h12v9H6zM9 11V8a3 3 0 0 1 6 0v3"/></svg>Paiement sécurisé<span aria-hidden="true">·</span>Livraison comprise</p>'
      + '<p class="compte__note" data-fin hidden></p>';
  };

  function focalisables() {
    return $$('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])', tiroir).filter(function (e) { return e.offsetParent !== null; });
  }
  /* Retour d'ajout : le plan vole jusqu'au panier, puis le compteur rebondit. fin() est appelé dans tous les cas. */
  T.voler = function (source, fin) {
    var cible = $('.panier-btn'), r1 = source && source.getBoundingClientRect(), r2 = cible && cible.getBoundingClientRect();
    function rebond() { $$('[data-panier-nombre]').forEach(function (e) { e.classList.remove('est-rebond'); void e.offsetWidth; e.classList.add('est-rebond'); }); }
    if (calme || !r1 || !r2 || !document.body.animate) { fin(); return; }
    if (!r1.width || r1.bottom < 0 || r1.top > window.innerHeight) { rebond(); setTimeout(fin, 260); return; }
    var v = document.createElement('div');
    v.className = 'vol'; v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'left:' + r1.left + 'px;top:' + r1.top + 'px;width:' + r1.width + 'px;height:' + r1.height + 'px';
    v.appendChild(source.cloneNode(true));
    document.body.appendChild(v);
    var dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2), dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2), k = Math.max(.06, 40 / r1.width);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')', opacity: .4 }],
      { duration: 440, easing: 'cubic-bezier(.55, 0, .75, .3)' }).onfinish = function () { v.remove(); rebond(); setTimeout(fin, 180); };
  };

  Panier.ouvrir = function (depuis) {
    if (!tiroir) return;
    retour = depuis || document.activeElement;
    tiroir.hidden = false;
    document.documentElement.style.setProperty('--barre', (window.innerWidth - document.documentElement.clientWidth) + 'px');
    document.documentElement.classList.add('est-fige');
    requestAnimationFrame(function () {
      tiroir.classList.add('est-ouvert');
      $('.tiroir__panneau', tiroir).focus();
    });
  };
  Panier.fermer = function () {
    if (!tiroir || tiroir.hidden) return;
    tiroir.classList.remove('est-ouvert');
    document.documentElement.classList.remove('est-fige');
    setTimeout(function () { tiroir.hidden = true; }, calme ? 0 : 320);
    if (retour && retour.focus) retour.focus();
  };

  /* ---------- Mise en route ---------- */
  function init() {
    construireTiroir();
    Panier.lire();
    Panier.rendre();
    T.observer(document);
    $$('[data-annee]').forEach(function (e) { e.textContent = new Date().getFullYear(); });

    /* Menu mobile */
    var bMenu = $('[data-menu]'), menu = $('#menu');
    if (bMenu && menu) {
      bMenu.addEventListener('click', function () {
        var ouvert = bMenu.getAttribute('aria-expanded') === 'true';
        bMenu.setAttribute('aria-expanded', String(!ouvert));
        bMenu.setAttribute('aria-label', ouvert ? 'Ouvrir le menu' : 'Fermer le menu');
        menu.classList.toggle('est-ouvert', !ouvert);
      });
      menu.addEventListener('click', function (e) {
        if (e.target.closest('a')) { bMenu.setAttribute('aria-expanded', 'false'); menu.classList.remove('est-ouvert'); }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || !menu.classList.contains('est-ouvert')) return;
        bMenu.click(); bMenu.focus();
      });
    }

    document.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-ouvrir-panier]'))) { Panier.ouvrir(b); return; }
      if (e.target.closest('[data-fermer-panier]')) { Panier.fermer(); return; }
      if ((b = e.target.closest('[data-qte]'))) {
        var i = +b.getAttribute('data-i'), d = +b.getAttribute('data-qte');
        Panier.quantite(i, d);
        var nv = $$('[data-qte="' + d + '"][data-i="' + i + '"]', tiroir)[0];
        if (nv && !nv.disabled) nv.focus(); else $('.tiroir__panneau', tiroir).focus();
        return;
      }
      if ((b = e.target.closest('[data-retirer]'))) {
        Panier.retirer(+b.getAttribute('data-retirer'));
        $('.tiroir__panneau', tiroir).focus();
        T.dire('Article retiré du panier.');
        return;
      }
      if ((b = e.target.closest('[data-commander]'))) {
        var fin = $('[data-fin]', tiroir);
        fin.hidden = false;
        fin.textContent = 'Commande confirmée. Vous recevez le récapitulatif par e-mail, puis un message à chaque étape de la fabrication.';
        b.disabled = true;
        return;
      }
      if ((b = e.target.closest('[data-ajouter-echantillons]'))) {
        Panier.ajouter({ type: 'echantillons' });
        Panier.ouvrir(b);
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (!tiroir || tiroir.hidden) return;
      if (e.key === 'Escape') { Panier.fermer(); return; }
      if (e.key === 'Tab') {
        var f = focalisables(); if (!f.length) return;
        var premier = f[0], dernier = f[f.length - 1], actif = document.activeElement;
        if (e.shiftKey && (actif === premier || actif === $('.tiroir__panneau', tiroir))) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && actif === dernier) { e.preventDefault(); premier.focus(); }
      }
    });

    /* Retour arrière du navigateur : la page sort du cache, on relit le panier. */
    window.addEventListener('pageshow', function (ev) { if (ev.persisted) { Panier.lire(); Panier.rendre(); } });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
