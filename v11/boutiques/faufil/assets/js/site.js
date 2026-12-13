/* Faufil : ce qui est commun à toutes les pages.
   Menu, apparitions, message bref, carte de patron, panier en tiroir (localStorage),
   bibliothèque de démonstration. */
(function () {
  'use strict';
  var FF = window.FF;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  FF.$ = $; FF.$$ = $$;
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  FF.calme = calme;
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  FF.esc = esc;

  /* ---------- Mémoire du navigateur, sans jamais planter si elle est fermée ---------- */
  function lire(cle, defaut) { try { var v = window.localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } }
  function ecrire(cle, v) { try { window.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* tant pis */ } }
  FF.lire = lire; FF.ecrire = ecrire;

  /* ---------- Message bref ---------- */
  var bulle, minuterie;
  FF.dire = function (texte) {
    if (!bulle) {
      bulle = document.createElement('p');
      bulle.className = 'bulle'; bulle.setAttribute('role', 'status'); bulle.setAttribute('aria-live', 'polite');
      document.body.appendChild(bulle);
    }
    bulle.textContent = texte;
    bulle.classList.add('est-la');
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { bulle.classList.remove('est-la'); }, 4200);
  };

  /* ---------- Apparitions au défilement ---------- */
  var io;
  FF.observer = function (racine) {
    var els = $$('[data-apparait]:not(.est-vu)', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('est-vu'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('est-vu'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    }
    els.forEach(function (e) { io.observe(e); });
  };

  /* ---------- Bibliothèque : les exemples, plus ce qui a été « commandé » ici ---------- */
  FF.biblio = {
    achats: function () { var l = lire('faufil-biblio', []); return Array.isArray(l) ? l : []; },
    liste: function () {
      var l = this.achats().filter(function (a) { return FF.patron(a.id); }), vus = {};
      l.forEach(function (a) { vus[a.id] = 1; });
      FF.EXEMPLES.forEach(function (e) { if (!vus[e.id]) l.push(e); });
      return l;
    },
    a: function (id) { return this.liste().some(function (a) { return a.id === id; }); },
    ajouter: function (lignes) {
      var l = this.achats(), d = new Date();
      var mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
      lignes.forEach(function (x, k) {
        l = l.filter(function (a) { return a.id !== x.id; });
        l.unshift({ id: x.id, format: x.format, date: d.getDate() + (d.getDate() === 1 ? 'er ' : ' ') + mois[d.getMonth()] + ' ' + d.getFullYear(),
          commande: 'FF-DÉMO-' + (100 + (d.getMinutes() * 7 + k * 13) % 900), choix: x.choix || null, nouveau: true });
      });
      ecrire('faufil-biblio', l);
    },
    vider: function () { ecrire('faufil-biblio', []); ecrire('faufil-pas', {}); }
  };

  /* ---------- Carte de patron ---------- */
  FF.carte = function (p) {
    var c = FF.calcul(p.id, { taille: 38, long: false, manches: true, laize: 140 }), nv = FF.NIVEAUX[p.niveau];
    var art = document.createElement('article');
    art.className = 'carte'; art.setAttribute('data-apparait', '');
    art.innerHTML = '<a class="carte__visuel t-' + p.teinte + '" href="produit.html?p=' + p.id + '" aria-label="' + esc(p.genre + ' ' + p.nom) + '">'
      + '<span class="reperes" aria-hidden="true"></span>' + FF.plat(p, { long: false, manches: true })
      + '<span class="carte__pdf">PDF · A4 · A0 · Projecteur</span></a>'
      + '<div class="carte__txt"><p class="mono">' + esc(p.genre) + ' · 34 à 52</p>'
      + '<h3 class="carte__nom"><a href="produit.html?p=' + p.id + '">' + esc(p.nom) + '</a></h3>'
      + '<p class="carte__prix">' + FF.euros(p.prix) + '</p>'
      + '<p class="carte__niv">' + FF.crans(nv.crans, 3) + '<span>' + nv.nom + '</span><span class="carte__m">dès ' + FF.metres(c.metres) + ' de tissu</span></p></div>';
    return art;
  };

  /* ================= PANIER ================= */
  var lignes = lire('faufil-panier', []);
  if (!Array.isArray(lignes)) lignes = [];
  lignes = lignes.filter(function (l) { return l && FF.patron(l.id); });
  function garder() { ecrire('faufil-panier', lignes); peindre(); }
  function total() { var s = 0; lignes.forEach(function (l) { s += FF.patron(l.id).prix; }); return s; }
  FF.panier = {
    a: function (id) { return lignes.some(function (l) { return l.id === id; }); },
    ajouter: function (id, format, choix) {
      lignes = lignes.filter(function (l) { return l.id !== id; });
      lignes.push({ id: id, format: format, choix: choix || null });
      commande = false; garder();
    },
    ouvrir: function () { ouvrir(); },
    nombre: function () { return lignes.length; }
  };

  var tiroir, voile, dernierFocus, commande = false;
  function monter() {
    voile = document.createElement('div'); voile.className = 'voile'; voile.hidden = true;
    tiroir = document.createElement('aside');
    tiroir.className = 'tiroir'; tiroir.id = 'panier'; tiroir.hidden = true;
    tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-modal', 'true'); tiroir.setAttribute('aria-labelledby', 'panier-titre'); tiroir.setAttribute('tabindex', '-1');
    tiroir.innerHTML = '<header class="tiroir__tete"><h2 id="panier-titre">Votre panier</h2>'
      + '<button type="button" class="tiroir__fermer" data-fermer-panier aria-label="Fermer le panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>'
      + '<div class="tiroir__corps" data-panier-corps></div><footer class="tiroir__pied" data-panier-pied></footer>';
    document.body.appendChild(voile); document.body.appendChild(tiroir);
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
    if (!tiroir.hidden) return;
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
    if (tiroir.hidden) return;
    voile.classList.remove('est-la'); tiroir.classList.remove('est-ouvert');
    document.documentElement.classList.remove('est-fige');
    var fin = function () { voile.hidden = true; tiroir.hidden = true; if (commande) { commande = false; peindre(); } };
    if (calme) fin(); else setTimeout(fin, 320);
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }
  function peindre() {
    var nb = lignes.length;
    $$('[data-panier-nombre]').forEach(function (e) { e.textContent = nb; e.classList.toggle('est-plein', nb > 0); });
    $$('[data-ouvrir-panier]').forEach(function (b) { b.setAttribute('aria-label', nb ? 'Panier, ' + nb + (nb > 1 ? ' patrons' : ' patron') : 'Panier, vide'); });
    if (!tiroir) return;
    var corps = $('[data-panier-corps]', tiroir), pied = $('[data-panier-pied]', tiroir);
    if (commande) {
      corps.innerHTML = '<div class="vide" role="status"><p class="mono">Démonstration</p><p class="vide__titre">Aucune commande n’est enregistrée.</p>'
        + '<p>Faufil est une marque fictive : aucun paiement n’est demandé, aucun fichier n’est envoyé. Pour montrer la suite, vos patrons ont été ajoutés à la bibliothèque de démonstration.</p>'
        + '<a class="btn" href="mes-patrons.html">Ouvrir mes patrons</a></div>';
      pied.innerHTML = ''; pied.hidden = true; return;
    }
    if (!nb) {
      corps.innerHTML = '<div class="vide"><p class="vide__titre">Votre panier est vide.</p><p>Huit patrons, du 34 au 52, à recevoir tout de suite.</p>'
        + '<a class="btn" href="collection.html">Voir les patrons</a></div>';
      pied.innerHTML = ''; pied.hidden = true; return;
    }
    var h = '<ul class="lignes">';
    lignes.forEach(function (l, i) {
      var p = FF.patron(l.id), o = l.choix || {};
      h += '<li class="ligne"><a class="ligne__vis t-' + p.teinte + '" href="produit.html?p=' + p.id + '" aria-label="' + esc(p.genre + ' ' + p.nom) + '">' + FF.plat(p, o) + '</a>'
        + '<div class="ligne__txt"><p class="ligne__nom"><a href="produit.html?p=' + p.id + '">' + esc(p.genre + ' ' + p.nom) + '</a></p>'
        + '<p class="ligne__var">Patron PDF, tailles 34 à 52<br>Format préféré : ' + esc(FF.format(l.format).nom) + '</p>'
        + '<button type="button" class="ligne__ret" data-retirer="' + i + '">Retirer</button></div>'
        + '<p class="ligne__prix">' + FF.euros(p.prix) + '</p></li>';
    });
    corps.innerHTML = h + '</ul>';
    pied.hidden = false;
    pied.innerHTML = '<dl class="comptes"><div><dt>Sous-total</dt><dd>' + FF.euros(total()) + '</dd></div>'
      + '<div><dt>Livraison</dt><dd>Aucune : fichiers reçus tout de suite</dd></div>'
      + '<div class="comptes__total"><dt>Total TTC</dt><dd>' + FF.euros(total()) + '</dd></div></dl>'
      + '<button type="button" class="btn btn--large" data-commander>Commander</button>'
      + '<p class="tiroir__note">Démonstration : aucune commande n’est enregistrée.</p>';
  }
  function surClic(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    if (b.hasAttribute('data-fermer-panier')) { fermer(); return; }
    if (b.hasAttribute('data-retirer')) { lignes.splice(+b.getAttribute('data-retirer'), 1); garder(); tiroir.focus(); FF.dire('Retiré du panier.'); return; }
    if (b.hasAttribute('data-commander')) {
      FF.biblio.ajouter(lignes);
      lignes = []; commande = true; garder(); tiroir.focus();
      try { document.dispatchEvent(new CustomEvent('ff:biblio')); } catch (err) { /* rien */ }
    }
  }

  /* ================= Mise en route ================= */
  document.addEventListener('DOMContentLoaded', function () {
    monter(); peindre();
    $$('[data-ouvrir-panier]').forEach(function (b) { b.addEventListener('click', ouvrir); });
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
    /* Dessins posés dans le HTML : <span data-plat="id" data-long data-sans>. */
    $$('[data-plat]').forEach(function (el) {
      var p = FF.patron(el.getAttribute('data-plat'));
      if (p) el.insertAdjacentHTML('beforeend', FF.plat(p, { long: el.hasAttribute('data-long'), manches: !el.hasAttribute('data-sans') }, { titre: el.getAttribute('data-titre') || '' }));
    });
    FF.observer(document);
  });
})();
