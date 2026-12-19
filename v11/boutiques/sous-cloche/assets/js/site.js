/* Sous Cloche : ce qui est commun à toutes les pages.
   Menu, apparitions, message bref, carte de fromage, panier en tiroir (localStorage). */
(function () {
  'use strict';
  var SC = window.SC;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  SC.$ = $; SC.$$ = $$;
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  SC.esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var esc = SC.esc;
  SC.param = function (nom) { var m = new RegExp('[?&]' + nom + '=([^&#]*)').exec(window.location.search); return m ? decodeURIComponent(m[1]) : ''; };

  function lire(cle, defaut) { try { var v = window.localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } }
  function ecrire(cle, v) { try { window.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* mémoire fermée : le panier vit le temps de la page */ } }

  /* ---------- Message bref ---------- */
  var bulle, minuterie;
  SC.dire = function (texte) {
    if (!bulle) { bulle = document.createElement('p'); bulle.className = 'bulle'; bulle.setAttribute('role', 'status'); document.body.appendChild(bulle); }
    bulle.textContent = texte; bulle.classList.add('est-la');
    clearTimeout(minuterie); minuterie = setTimeout(function () { bulle.classList.remove('est-la'); }, 3400);
  };

  /* ---------- Apparitions au défilement ---------- */
  var io;
  SC.observer = function (racine) {
    var els = $$('[data-apparait]:not(.est-vu)', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('est-vu'); }); return; }
    if (!io) io = new IntersectionObserver(function (l) { l.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('est-vu'); io.unobserve(en.target); } }); }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    els.forEach(function (e) { io.observe(e); });
  };

  /* ---------- Jauge de caractère ---------- */
  SC.jauge = function (f) {
    var h = '<span class="jauge" role="img" aria-label="Force ' + f.force + ' sur 5">';
    for (var i = 1; i <= 5; i++) h += '<i' + (i <= f.force ? ' class="est-plein"' : '') + '></i>';
    return h + '</span>';
  };

  /* ---------- Carte de fromage ---------- */
  SC.carte = function (f) {
    var a = document.createElement('article');
    a.className = 'carte'; a.setAttribute('data-apparait', '');
    var href = 'produit.html?f=' + f.id;
    a.innerHTML = '<a class="carte__visuel scene" href="' + href + '" aria-label="' + esc(f.nom + ', ' + f.type.toLowerCase()) + '">' + SC.scene(f.id) + '</a>'
      + '<div class="carte__txt"><p class="mono carte__lait">' + esc(SC.LAITS[f.lait].nom + ' · ' + SC.CARACTERES[f.caractere].nom) + SC.jauge(f) + '</p>'
      + '<h3 class="carte__nom"><a href="' + href + '">' + esc(f.nom) + '</a></h3>'
      + '<p class="carte__type">' + esc(f.type) + '</p>'
      + '<p class="carte__prix"><b>' + SC.euros(SC.prix(f, 150)) + '</b> les 150 g<span class="mono">' + SC.euros(f.prixKg) + ' le kilo</span></p></div>';
    return a;
  };

  /* ================= PANIER ================= */
  var lignes = lire('sc-panier', []);
  if (!Array.isArray(lignes)) lignes = [];
  lignes = lignes.filter(function (l) { return l && SC.fromage(l.id) && SC.POIDS.indexOf(l.g) >= 0 && l.q > 0; });
  function garder() { ecrire('sc-panier', lignes); peindre(); }
  function nombre() { var n = 0; lignes.forEach(function (l) { n += l.q; }); return n; }
  function total() { var s = 0; lignes.forEach(function (l) { s += SC.prix(SC.fromage(l.id), l.g) * l.q; }); return Math.round(s * 100) / 100; }
  SC.panier = {
    ajouter: function (id, g) {
      for (var i = 0; i < lignes.length; i++) if (lignes[i].id === id && lignes[i].g === g) { lignes[i].q = Math.min(9, lignes[i].q + 1); garder(); return; }
      lignes.push({ id: id, g: g, q: 1 }); garder();
    },
    ouvrir: function () { ouvrir(); }
  };

  var tiroir, voile, dernierFocus;
  function monter() {
    voile = document.createElement('div'); voile.className = 'voile'; voile.hidden = true;
    tiroir = document.createElement('aside'); tiroir.className = 'tiroir'; tiroir.id = 'panier'; tiroir.hidden = true;
    tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-modal', 'true'); tiroir.setAttribute('aria-labelledby', 'panier-titre'); tiroir.setAttribute('tabindex', '-1');
    tiroir.innerHTML = '<header class="tiroir__tete"><h2 id="panier-titre">Votre panier</h2>'
      + '<button type="button" class="rond" data-fermer-panier aria-label="Fermer le panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>'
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
    voile.hidden = false; tiroir.hidden = false; void tiroir.offsetWidth;
    voile.classList.add('est-la'); tiroir.classList.add('est-ouvert'); tiroir.focus();
  }
  function fermer() {
    if (tiroir.hidden) return;
    voile.classList.remove('est-la'); tiroir.classList.remove('est-ouvert');
    document.documentElement.classList.remove('est-fige');
    var fin = function () { voile.hidden = true; tiroir.hidden = true; };
    if (calme) fin(); else setTimeout(fin, 320);
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }
  function peindre() {
    var n = nombre();
    $$('[data-panier-nombre]').forEach(function (e) { e.textContent = n; e.classList.toggle('est-plein', n > 0); });
    $$('[data-ouvrir-panier]').forEach(function (b) { b.setAttribute('aria-label', n ? 'Panier, ' + n + (n > 1 ? ' morceaux' : ' morceau') : 'Panier, vide'); });
    if (!tiroir) return;
    var corps = $('[data-panier-corps]', tiroir), pied = $('[data-panier-pied]', tiroir);
    if (!lignes.length) {
      corps.innerHTML = '<div class="vide"><div class="vide__cloche">' + SC.cloche() + '</div><p class="vide__titre">Rien sous la cloche.</p><p>Douze fromages vous attendent à la coupe, ou composez directement un plateau.</p><a class="btn" href="collection.html">Voir la cave</a></div>';
      pied.innerHTML = ''; pied.hidden = true; return;
    }
    var h = '<ul class="lignes">';
    lignes.forEach(function (l, i) {
      var f = SC.fromage(l.id), href = 'produit.html?f=' + f.id + '&g=' + l.g;
      h += '<li class="ligne"><a class="ligne__vis" href="' + href + '" aria-label="' + esc(f.nom) + '">' + SC.dessin(f.id) + '</a>'
        + '<div class="ligne__txt"><p class="ligne__nom"><a href="' + href + '">' + esc(f.nom) + '</a></p><p class="mono">' + SC.poids(l.g) + ' · ' + SC.euros(f.prixKg) + ' le kilo</p>'
        + '<div class="ligne__bas"><div class="qte"><button type="button" data-moins="' + i + '" aria-label="Retirer un morceau"' + (l.q <= 1 ? ' disabled' : '') + '><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg></button>'
        + '<span class="qte__n" aria-label="Quantité">' + l.q + '</span><button type="button" data-plus="' + i + '" aria-label="Ajouter un morceau"' + (l.q >= 9 ? ' disabled' : '') + '><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg></button></div>'
        + '<button type="button" class="ligne__ret" data-retirer="' + i + '">Retirer</button></div></div>'
        + '<p class="ligne__prix">' + SC.euros(SC.prix(f, l.g) * l.q) + '</p></li>';
    });
    corps.innerHTML = h + '</ul>';
    var b = SC.BOUTIQUES[0], pr = SC.premier(b.id, SC.maintenant());
    pied.hidden = false;
    pied.innerHTML = '<p class="tiroir__retrait"><b>Retrait en boutique, gratuit.</b> Prêt ' + esc(b.aux) + ' dès ' + esc(SC.direCreneau(pr)) + ', ou à Chantenay.</p>'
      + '<dl class="comptes"><div><dt>Total TTC</dt><dd>' + SC.euros(total()) + '</dd></div></dl>'
      + '<button type="button" class="btn btn--large" data-commander>Commander pour un retrait</button>'
      + '<p class="tiroir__note" data-note-commande hidden><b>Commande confirmée.</b> Votre plateau vous attend au comptoir au créneau choisi, et vous recevez un rappel la veille. Démonstration&nbsp;: rien n’est réellement enregistré.</p>';
  }
  function surClic(e) {
    var b = e.target.closest ? e.target.closest('button') : null, i;
    if (!b) return;
    if (b.hasAttribute('data-fermer-panier')) { fermer(); return; }
    if (b.hasAttribute('data-plus')) { i = +b.getAttribute('data-plus'); lignes[i].q = Math.min(9, lignes[i].q + 1); garder(); refocus('[data-plus="' + i + '"]', '[data-moins="' + i + '"]'); return; }
    if (b.hasAttribute('data-moins')) { i = +b.getAttribute('data-moins'); lignes[i].q = Math.max(1, lignes[i].q - 1); garder(); refocus('[data-moins="' + i + '"]', '[data-plus="' + i + '"]'); return; }
    if (b.hasAttribute('data-retirer')) { lignes.splice(+b.getAttribute('data-retirer'), 1); garder(); tiroir.focus(); SC.dire('Retiré du panier.'); return; }
    if (b.hasAttribute('data-commander')) { var n = $('[data-note-commande]', tiroir); n.hidden = false; n.setAttribute('role', 'status'); }
  }
  function refocus(a, b) { var el = $(a, tiroir); if (el && el.disabled && b) el = $(b, tiroir); if (el) el.focus(); }

  /* ================= Mise en route ================= */
  document.addEventListener('DOMContentLoaded', function () {
    monter(); peindre();
    $$('[data-ouvrir-panier]').forEach(function (b) { b.addEventListener('click', ouvrir); });
    var bm = $('[data-menu]'), nav = $('#menu');
    if (bm && nav) {
      var basculer = function (o) { bm.setAttribute('aria-expanded', o ? 'true' : 'false'); bm.setAttribute('aria-label', o ? 'Fermer le menu' : 'Ouvrir le menu'); nav.classList.toggle('est-ouvert', o); };
      bm.addEventListener('click', function () { basculer(bm.getAttribute('aria-expanded') !== 'true'); });
      nav.addEventListener('click', function (e) { if (e.target.closest('a')) basculer(false); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && bm.getAttribute('aria-expanded') === 'true') { basculer(false); bm.focus(); } });
    }
    $$('[data-annee]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
    /* Annonce : premier retrait possible, calculé à l'instant. */
    var pr = SC.premier('hp', SC.maintenant());
    $$('[data-premier]').forEach(function (e) { if (pr) e.textContent = SC.direCreneau(pr); });
    /* Scènes et fromages posés dans le HTML. */
    $$('[data-scene]').forEach(function (e) { e.innerHTML = SC.scene(e.getAttribute('data-scene')); });
    $$('[data-fromage]').forEach(function (e) { e.insertAdjacentHTML('afterbegin', SC.dessin(e.getAttribute('data-fromage'))); });
    SC.observer(document);
  });
})();
