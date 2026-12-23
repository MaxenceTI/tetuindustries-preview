/* Serre Lente : ce qui est commun à toutes les pages.
   Menu, apparitions, message bref, carte de plante, panier en tiroir (localStorage). */
(function () {
  'use strict';
  var SL = window.SL;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  SL.$ = $; SL.$$ = $$;
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  SL.calme = calme;

  function lire(cle, defaut) { try { var v = window.localStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; } }
  function ecrire(cle, v) { try { window.localStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* mémoire fermée : le panier vit le temps de la page */ } }

  /* Paramètres de l'adresse */
  SL.params = function () {
    var q = {};
    location.search.replace(/^\?/, '').split('&').forEach(function (kv) {
      var p = kv.split('='); if (p[0]) { try { q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || ''); } catch (e) { /* ignoré */ } }
    });
    return q;
  };

  /* ---------- Message bref ---------- */
  var bulle, minuterie;
  SL.dire = function (texte) {
    if (!bulle) {
      bulle = document.createElement('p');
      bulle.className = 'bulle'; bulle.setAttribute('role', 'status'); bulle.setAttribute('aria-live', 'polite');
      document.body.appendChild(bulle);
    }
    bulle.textContent = texte;
    bulle.classList.add('est-la');
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { bulle.classList.remove('est-la'); }, 3400);
  };

  /* ---------- Apparitions au défilement ---------- */
  var io;
  SL.observer = function (racine) {
    var els = $$('[data-apparait]:not(.est-vu)', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('est-vu'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('est-vu'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    }
    /* ce qui est déjà à l'écran s'affiche tout de suite ; le reste attend son tour */
    var bas = window.innerHeight;
    els.forEach(function (e) { if (e.getBoundingClientRect().top < bas) e.classList.add('est-vu'); else io.observe(e); });
    document.documentElement.classList.add('sl-arme');
  };

  /* ---------- Repères d'une plante, en trois mots ---------- */
  SL.reperes = function (p) {
    var lum = SL.LUMIERES[p.lum[0] - 1], eau = SL.EAUX[p.eau - 1];
    var h = '<ul class="reperes">'
      + '<li>' + SL.picto('lum-' + p.ideal) + (p.lum[0] === 1 ? 'Dès le nord' : SL.LUMIERES[p.ideal - 1].court) + '</li>'
      + '<li>' + SL.picto('goutte') + ['Toutes les 3 à 4 semaines', 'Tous les 10 jours', 'Deux fois par semaine'][p.eau - 1] + '</li>';
    if (p.sure) h += '<li class="est-sure">' + SL.picto('patte') + 'Sans danger</li>';
    return h + '</ul>';
  };

  /* ---------- Carte de plante ---------- */
  SL.carte = function (p, i) {
    var art = document.createElement('article');
    art.className = 'carte';
    art.setAttribute('data-apparait', '');
    art.style.setProperty('--i', (i || 0) % 4);
    var href = 'produit.html?p=' + p.id;
    art.innerHTML = '<a class="carte__visuel cadre" href="' + href + '" aria-label="' + p.nom + ', ' + p.latin + '"><span class="etq cadre__num">' + SL.planche(p) + '</span>' + SL.photo(p.id) + '</a>'
      + '<div class="carte__tete"><h3 class="carte__nom"><a href="' + href + '">' + p.nom + '</a></h3><p class="carte__prix">dès ' + SL.euros(SL.prixMin(p)) + '</p></div>'
      + '<p class="latin">' + p.latin + '</p>' + SL.reperes(p);
    return art;
  };

  /* ================= PANIER ================= */
  var lignes = lire('sl-panier', []);
  if (!Array.isArray(lignes)) lignes = [];
  lignes = lignes.filter(function (l) { var p = l && SL.plante(l.id); return p && p.pots[l.pot] && l.q > 0; });
  function garder() { ecrire('sl-panier', lignes); peindre(); }
  function nombre() { var n = 0; lignes.forEach(function (l) { n += l.q; }); return n; }
  function sousTotal() { var s = 0; lignes.forEach(function (l) { s += SL.plante(l.id).pots[l.pot].prix * l.q; }); return Math.round(s * 100) / 100; }

  SL.panier = {
    ajouter: function (id, pot) {
      neuf = id + '/' + pot;
      for (var i = 0; i < lignes.length; i++) if (lignes[i].id === id && lignes[i].pot === pot) { lignes[i].q = Math.min(9, lignes[i].q + 1); garder(); return; }
      lignes.push({ id: id, pot: pot, q: 1 }); garder();
    },
    ouvrir: function () { ouvrir(); },
    nombre: nombre
  };

  var tiroir, voile, dernierFocus, neuf = null, jauge = 0;

  /* Retour d'ajout : la photo vole jusqu'au panier, puis le compteur rebondit. fin() est appelé dans tous les cas. */
  SL.voler = function (source, fin) {
    var cible = $('.panier-btn'), r1 = source && source.getBoundingClientRect(), r2 = cible && cible.getBoundingClientRect();
    function rebond() { $$('[data-panier-nombre]').forEach(function (e) { e.classList.remove('est-rebond'); void e.offsetWidth; e.classList.add('est-rebond'); }); }
    if (calme || !r1 || !r2 || !document.body.animate) { fin(); return; }
    if (!r1.width || r1.bottom < 0 || r1.top > window.innerHeight) { rebond(); setTimeout(fin, 260); return; }
    var v = document.createElement('div');
    v.className = 'vol'; v.setAttribute('aria-hidden', 'true');
    v.style.cssText = 'left:' + r1.left + 'px;top:' + r1.top + 'px;width:' + r1.width + 'px;height:' + r1.height + 'px';
    var c = source.cloneNode(true); c.removeAttribute('style'); v.appendChild(c);
    document.body.appendChild(v);
    var dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2), dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2), k = Math.max(.06, 40 / r1.width);
    v.animate([{ transform: 'none', opacity: 1, borderRadius: '0' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + k + ')', opacity: .5, borderRadius: '50%' }],
      { duration: 440, easing: 'cubic-bezier(.55, 0, .75, .3)' }).onfinish = function () { v.remove(); rebond(); setTimeout(fin, 180); };
  };

  /* Une seule suggestion : une plante qui supporte la même lumière que la dernière ajoutée, la moins chère qui fait atteindre la livraison offerte. */
  function suggestion(st) {
    var der = SL.plante(lignes[lignes.length - 1].id), reste = SL.PORT.seuil - st;
    var c = SL.PLANTES.filter(function (p) {
      return !lignes.some(function (l) { return l.id === p.id; }) && p.lum[0] <= der.lum[1] && p.lum[1] >= der.lum[0];
    }).sort(function (a, b) {
      var pa = a.pots[0].prix, pb = b.pots[0].prix;
      return ((pa < reste) - (pb < reste)) || (pa - pb);
    })[0];
    if (!c) return '';
    return '<div class="sugg"><p class="etq">Se plaira à côté</p><div class="sugg__carte"><a class="sugg__vis" href="produit.html?p=' + c.id + '&pot=0" tabindex="-1" aria-hidden="true">' + SL.photo(c.id, { sizes: '64px' }) + '</a>'
      + '<div><p class="sugg__nom"><a href="produit.html?p=' + c.id + '&pot=0">' + c.nom + '</a></p><p class="sugg__info">Même lumière que votre ' + der.nom.toLowerCase() + '. Pot de ' + c.pots[0].d + '&nbsp;cm, ' + SL.euros(c.pots[0].prix) + '</p></div>'
      + '<button type="button" class="btn btn--trait btn--petit" data-suggerer="' + c.id + '" aria-label="Ajouter ' + c.nom + ', pot de ' + c.pots[0].d + ' centimètres, au panier">Ajouter</button></div></div>';
  }
  /* Les plantes partent le lundi et le mardi : le prochain départ, jamais le jour même. */
  function depart() {
    var d = new Date(), j;
    do { d.setDate(d.getDate() + 1); j = d.getDay(); } while (j !== 1 && j !== 2);
    var J = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'], M = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return J[j] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + M[d.getMonth()];
  }
  function monter() {
    voile = document.createElement('div');
    voile.className = 'voile'; voile.hidden = true;
    tiroir = document.createElement('aside');
    tiroir.className = 'tiroir'; tiroir.id = 'panier'; tiroir.hidden = true;
    tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-modal', 'true'); tiroir.setAttribute('aria-labelledby', 'panier-titre');
    tiroir.setAttribute('tabindex', '-1');
    tiroir.innerHTML = '<header class="tiroir__tete"><h2 id="panier-titre">Votre panier</h2>'
      + '<button type="button" class="tiroir__fermer" data-fermer-panier aria-label="Fermer le panier">' + SL.picto('croix') + '</button></header>'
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
    var fin = function () { voile.hidden = true; tiroir.hidden = true; };
    if (calme) fin(); else setTimeout(fin, 360);
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }
  function qte(i, q) {
    return '<div class="qte"><button type="button" data-moins="' + i + '" aria-label="Retirer un exemplaire"' + (q <= 1 ? ' disabled' : '') + '>' + SL.picto('moins') + '</button>'
      + '<span class="qte__n" aria-label="Quantité">' + q + '</span>'
      + '<button type="button" data-plus="' + i + '" aria-label="Ajouter un exemplaire"' + (q >= 9 ? ' disabled' : '') + '>' + SL.picto('plus') + '</button></div>';
  }
  function peindre() {
    var n = nombre();
    $$('[data-panier-nombre]').forEach(function (e) { e.textContent = n; e.classList.toggle('est-plein', n > 0); });
    $$('[data-ouvrir-panier]').forEach(function (b) { b.setAttribute('aria-label', n ? 'Panier, ' + n + (n > 1 ? ' plantes' : ' plante') : 'Panier, vide'); });
    if (!tiroir) return;
    var corps = $('[data-panier-corps]', tiroir), pied = $('[data-panier-pied]', tiroir);
    if (!lignes.length) {
      corps.innerHTML = '<div class="panier-vide">' + SL.dessin('pilea') + '<p class="vide__titre">Votre panier est vide.</p><p>Vous ne savez pas par où commencer&nbsp;? Cinq questions suffisent.</p>'
        + '<a class="btn" href="diagnostic.html">Faire le diagnostic</a><a class="lien" href="collection.html">Voir les douze plantes</a></div>';
      pied.innerHTML = ''; pied.hidden = true; jauge = 0;
      return;
    }
    var h = '<ul class="lignes">';
    lignes.forEach(function (l, i) {
      var p = SL.plante(l.id), po = p.pots[l.pot], href = 'produit.html?p=' + p.id + '&pot=' + l.pot;
      h += '<li class="ligne' + (l.id + '/' + l.pot === neuf ? ' est-neuf' : '') + '"><a class="ligne__vis" href="' + href + '" aria-label="' + p.nom + '">' + SL.photo(p.id) + '</a>'
        + '<div><p class="ligne__nom"><a href="' + href + '">' + p.nom + '</a></p>'
        + '<p class="ligne__var">Pot de ' + po.d + '&nbsp;cm, plante de ' + SL.hauteur(po.h) + ' environ</p>'
        + '<div class="ligne__bas">' + qte(i, l.q) + '<button type="button" class="ligne__ret" data-retirer="' + i + '">Retirer</button></div></div>'
        + '<p class="ligne__prix">' + SL.euros(po.prix * l.q) + '</p></li>';
    });
    var st = sousTotal(), offert = st >= SL.PORT.seuil, port = offert ? 0 : SL.PORT.prix, pct = Math.min(100, Math.round(st / SL.PORT.seuil * 100));
    corps.innerHTML = h + '</ul>' + suggestion(st);
    neuf = null;
    pied.hidden = false;
    pied.innerHTML = '<p class="port' + (offert ? ' port--ok' : '') + '">' + (offert ? 'La livraison vous est offerte.' : 'Encore ' + SL.euros(SL.PORT.seuil - st) + ' pour la livraison offerte.')
      + '<span class="port__jauge" aria-hidden="true"><span style="width:' + jauge + '%"></span></span></p>'
      + '<p class="tiroir__date">' + SL.picto('camion') + 'Départ de la serre ' + depart() + ', jamais avant un week-end.</p>'
      + '<dl class="comptes"><div><dt>Sous-total</dt><dd>' + SL.euros(st) + '</dd></div>'
      + '<div><dt>Livraison protégée</dt><dd>' + (offert ? 'Offerte' : SL.euros(port)) + '</dd></div>'
      + '<div class="comptes__total"><dt>Total TTC</dt><dd>' + SL.euros(st + port) + '</dd></div></dl>'
      + '<button type="button" class="btn btn--prune btn--large" data-commander>Commander · ' + SL.euros(st + port) + '</button>'
      + '<p class="tiroir__gages">' + SL.picto('echange') + 'Paiement sécurisé<span aria-hidden="true">·</span>Reprise garantie 30 jours</p>'
      + '<p class="tiroir__note" data-note-commande hidden><b>Commande confirmée.</b> Vous recevez le récapitulatif par e-mail, puis le numéro de suivi au départ du colis.</p>';
    /* la jauge part de sa valeur précédente : on la voit avancer à chaque ajout */
    var barre = $('.port__jauge span', pied);
    requestAnimationFrame(function () { requestAnimationFrame(function () { barre.style.width = pct + '%'; }); });
    jauge = pct;
  }
  function surClic(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var i;
    if (b.hasAttribute('data-fermer-panier')) { fermer(); return; }
    if (b.hasAttribute('data-plus')) { i = +b.getAttribute('data-plus'); lignes[i].q = Math.min(9, lignes[i].q + 1); garder(); refocus('[data-plus="' + i + '"]', '[data-moins="' + i + '"]'); return; }
    if (b.hasAttribute('data-moins')) { i = +b.getAttribute('data-moins'); lignes[i].q = Math.max(1, lignes[i].q - 1); garder(); refocus('[data-moins="' + i + '"]', '[data-plus="' + i + '"]'); return; }
    if (b.hasAttribute('data-suggerer')) { SL.panier.ajouter(b.getAttribute('data-suggerer'), 0); tiroir.focus(); SL.dire('Ajoutée au panier.'); return; }
    if (b.hasAttribute('data-retirer')) { lignes.splice(+b.getAttribute('data-retirer'), 1); garder(); tiroir.focus(); SL.dire('Retirée du panier.'); return; }
    if (b.hasAttribute('data-commander')) { var n = $('[data-note-commande]', tiroir); n.hidden = false; n.setAttribute('role', 'status'); }
  }
  function refocus(a, b) {
    var el = $(a, tiroir);
    if (el && el.disabled && b) el = $(b, tiroir);
    if (el) el.focus();
  }

  /* ================= Mise en route ================= */
  document.addEventListener('DOMContentLoaded', function () {
    monter();
    peindre();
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
    /* Pied : sur téléphone, les trois colonnes de liens se replient, fermées au départ. Sans script, tout reste déplié. */
    var pied = $('.pied');
    if (pied && window.matchMedia) {
      var mq = window.matchMedia('(max-width: 700px)');
      var plis = $$('[data-pli]', pied).map(function (nav, i) {
        var h = $('h3', nav), corps = $('[data-pli-corps]', nav), b = document.createElement('button');
        corps.id = corps.id || 'pied-pli-' + (i + 1);
        b.type = 'button'; b.className = 'pied__pli'; b.setAttribute('aria-controls', corps.id);
        b.innerHTML = '<span>' + h.innerHTML + '</span>' + SL.picto('plus');
        h.innerHTML = ''; h.appendChild(b);
        b.addEventListener('click', function () {
          var o = b.getAttribute('aria-expanded') !== 'true';
          b.setAttribute('aria-expanded', String(o));
          nav.classList.toggle('est-ouvert', o);
        });
        return b;
      });
      var regler = function () {
        plis.forEach(function (b) {
          if (mq.matches) { b.disabled = false; b.setAttribute('aria-expanded', String(b.closest('[data-pli]').classList.contains('est-ouvert'))); }
          else { b.disabled = true; b.removeAttribute('aria-expanded'); }
        });
      };
      if (mq.addEventListener) mq.addEventListener('change', regler); else if (mq.addListener) mq.addListener(regler);
      regler();
      pied.classList.add('pied--plie');
    }
    /* Plantes et pictogrammes posés dans le HTML. */
    $$('[data-plante]').forEach(function (el) {
      var p = SL.plante(el.getAttribute('data-plante'));
      if (p) el.insertAdjacentHTML('beforeend', SL.dessin(p.id, el.hasAttribute('data-titre') ? { titre: p.nom + ', ' + p.latin } : null));
    });
    $$('[data-picto]').forEach(function (el) { el.insertAdjacentHTML('afterbegin', SL.picto(el.getAttribute('data-picto'))); });
    SL.observer(document);
  });
})();
