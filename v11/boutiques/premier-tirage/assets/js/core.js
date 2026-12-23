/* =========================================================================
   Premier Tirage : socle commun (panier, tiroir, menu, apparitions)
   ========================================================================= */
(function () {
  'use strict';
  var PT = window.PT;
  var esc = PT.util.esc;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  PT.$ = $; PT.$$ = $$;

  var FRANCO = 60, PORT = 5.9;
  var IC_FERMER = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M5 5l14 14M19 5L5 19"/></svg>';
  var IC_FLECHE = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';
  PT.IC = { fermer: IC_FERMER, fleche: IC_FLECHE };

  /* ---------- Formats d'affichage ---------- */
  PT.euro = function (n) {
    var s = (Math.round(n * 100) / 100).toFixed(2).replace('.', ',');
    if (/,00$/.test(s)) s = s.slice(0, -3);
    return s + ' €';
  };
  /* Jours fériés (France métropolitaine) : l'atelier ne tire pas ces jours-là. */
  function ferie(d) {
    var a = d.getFullYear(), md = (d.getMonth() + 1) + '-' + d.getDate();
    if (['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'].indexOf(md) > -1) return true;
    var g = a % 19, c = Math.floor(a / 100), h = (c - Math.floor(c / 4) - Math.floor((8 * c + 13) / 25) + 19 * g + 15) % 30;
    var i = h - Math.floor(h / 28) * (1 - Math.floor(29 / (h + 1)) * Math.floor((21 - g) / 11));
    var j = (a + Math.floor(a / 4) + i + 2 - c + Math.floor(c / 4)) % 7, l = i - j;
    var mois = 3 + Math.floor((l + 40) / 44), jour = l + 28 - 31 * Math.floor(mois / 4);
    var ecart = Math.round((new Date(a, d.getMonth(), d.getDate()) - new Date(a, mois - 1, jour)) / 864e5);
    return ecart === 1 || ecart === 39 || ecart === 50;
  }
  PT.expedition = function (jours) {
    var d = new Date(), n = jours;
    while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6 && !ferie(d)) n--; }
    return PT.JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + PT.MOIS[d.getMonth()];
  };
  PT.resume = function (e) {
    var v = e.v[e.type] || {};
    if (e.type === 'naissance') return v.prenom || '';
    if (e.type === 'ciel') return v.titre || v.noms || '';
    if (e.type === 'famille') return String(v.prenoms || '').split('|').filter(Boolean).join(', ');
    return v.nom || '';
  };
  PT.lien = function (e) {
    var m = PT.modelePour(e.type, e.mise), q = ['modele=' + m.id, 'palette=' + e.palette, 'typo=' + e.typo, 'format=' + e.format, 'cadre=' + e.cadre];
    PT.TYPES[e.type].champs.forEach(function (c) { q.push(c.cle + '=' + encodeURIComponent(e.v[e.type][c.cle] == null ? '' : e.v[e.type][c.cle])); });
    return 'produit.html?' + q.join('&');
  };

  /* ---------- Panier (sessionStorage) ---------- */
  var CLE = 'premier-tirage-panier';
  var Panier = PT.Panier = {
    lire: function () {
      try { var l = JSON.parse(sessionStorage.getItem(CLE) || '[]'); return Array.isArray(l) ? l : []; } catch (err) { return []; }
    },
    ecrire: function (l) {
      try { sessionStorage.setItem(CLE, JSON.stringify(l)); } catch (err) { /* stockage indisponible : le panier vit le temps de la page */ }
      Panier._memoire = l; majCompteur(true);
    },
    liste: function () { return Panier._memoire || (Panier._memoire = Panier.lire()); },
    ajouter: function (e) {
      var v = {}; v[e.type] = e.v[e.type];
      var net = { type: e.type, mise: e.mise, palette: e.palette, typo: e.typo, format: e.format, cadre: e.cadre, v: v };
      var cle = String(PT.util.hash(JSON.stringify(net))), l = Panier.liste().slice(), i;
      for (i = 0; i < l.length; i++) if (l[i].cle === cle) { l[i].qte = Math.min(9, l[i].qte + 1); Panier.ecrire(l); return; }
      var d = new Date();
      l.push({ cle: cle, etat: net, qte: 1, bat: d.getDate() + '-' + (d.getMonth() + 1) });
      Panier._neuve = cle;
      Panier.ecrire(l);
    },
    qte: function (cle, delta) {
      var l = Panier.liste().slice();
      l.forEach(function (it) { if (it.cle === cle) it.qte = Math.max(1, Math.min(9, it.qte + delta)); });
      Panier.ecrire(l);
    },
    retirer: function (cle) { Panier.ecrire(Panier.liste().filter(function (it) { return it.cle !== cle; })); },
    nombre: function () { return Panier.liste().reduce(function (n, it) { return n + it.qte; }, 0); },
    sousTotal: function () { return Panier.liste().reduce(function (n, it) { return n + PT.prix(etatComplet(it.etat)) * it.qte; }, 0); }
  };
  function etatComplet(net) {
    var e = PT.etat(PT.modelePour(net.type, net.mise).id, { palette: net.palette, typo: net.typo, format: net.format, cadre: net.cadre, v: net.v[net.type] });
    return e;
  }
  function majCompteur(anime) {
    var n = Panier.nombre();
    $$('[data-panier-n]').forEach(function (el) {
      el.textContent = n; el.classList.toggle('est-plein', n > 0);
      if (anime) { el.classList.remove('saute'); void el.offsetWidth; el.classList.add('saute'); }
    });
    $$('[data-ouvrir-panier]').forEach(function (b) { b.setAttribute('aria-label', 'Panier, ' + n + (n > 1 ? ' articles' : ' article')); });
  }

  /* ---------- Calques : tiroir, menu, bon à tirer ---------- */
  var ouvert = null, retour = null, voile;
  function focusables(el) { return $$('a[href], button:not([disabled]), input:not([disabled]), summary, [tabindex="0"]', el).filter(function (n) { return n.offsetParent !== null; }); }
  PT.ouvrir = function (el, origine) {
    if (ouvert && ouvert !== el) PT.fermer(true);
    retour = origine || document.activeElement;
    ouvert = el;
    el.hidden = false; voile.hidden = false;
    void el.offsetWidth;
    el.classList.add('est-ouvert'); voile.classList.add('est-ouvert');
    document.documentElement.classList.add('est-fige');
    el.focus({ preventScroll: true });
  };
  PT.fermer = function (sansRetour) {
    if (!ouvert) return;
    var el = ouvert; ouvert = null;
    el.classList.remove('est-ouvert'); voile.classList.remove('est-ouvert');
    document.documentElement.classList.remove('est-fige');
    setTimeout(function () { if (ouvert !== el) el.hidden = true; if (!ouvert) voile.hidden = true; }, 460);
    $$('[data-ouvrir-menu]').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
    if (!sansRetour && retour && retour.focus) retour.focus({ preventScroll: true });
  };
  document.addEventListener('keydown', function (ev) {
    if (!ouvert) return;
    if (ev.key === 'Escape') { PT.fermer(); return; }
    if (ev.key !== 'Tab') return;
    var f = focusables(ouvert); if (!f.length) { ev.preventDefault(); return; }
    var a = f[0], z = f[f.length - 1];
    if (ev.shiftKey && (document.activeElement === a || document.activeElement === ouvert)) { ev.preventDefault(); z.focus(); }
    else if (!ev.shiftKey && document.activeElement === z) { ev.preventDefault(); a.focus(); }
  });

  /* ---------- Construction du tiroir et du menu ---------- */
  var tiroir, corps, pied, etape = 'panier';
  function monter() {
    voile = document.createElement('div');
    voile.className = 'voile'; voile.hidden = true;
    voile.addEventListener('click', function () { PT.fermer(); });
    document.body.appendChild(voile);

    tiroir = document.createElement('aside');
    tiroir.className = 'tiroir'; tiroir.id = 'tiroir-panier'; tiroir.hidden = true; tiroir.tabIndex = -1;
    tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-modal', 'true'); tiroir.setAttribute('aria-labelledby', 'tiroir-titre');
    tiroir.innerHTML = '<div class="tiroir__tete"><h2 id="tiroir-titre">Votre panier<span data-panier-compte></span></h2><button type="button" class="fermer" data-fermer aria-label="Fermer le panier">' + IC_FERMER + '</button></div>' +
      '<div class="tiroir__corps" data-panier-corps></div><div class="tiroir__pied" data-panier-pied></div>';
    document.body.appendChild(tiroir);
    corps = $('[data-panier-corps]', tiroir); pied = $('[data-panier-pied]', tiroir);

    var menu = document.createElement('div');
    menu.className = 'menu'; menu.id = 'menu-mobile'; menu.hidden = true; menu.tabIndex = -1;
    menu.setAttribute('role', 'dialog'); menu.setAttribute('aria-modal', 'true'); menu.setAttribute('aria-label', 'Menu');
    menu.innerHTML = '<div class="menu__tete"><span class="logo"><svg class="logo__repere" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="6.5"/><path d="M12 1v22M1 12h22"/></svg><span class="logo__mot">Premier <em>Tirage</em></span></span><button type="button" class="fermer" data-fermer aria-label="Fermer le menu">' + IC_FERMER + '</button></div>' +
      '<nav aria-label="Menu mobile"><ul class="menu__liste">' +
      '<li><a href="collection.html"><span>01</span>Les modèles</a></li>' +
      '<li><a href="produit.html"><span>02</span>L’atelier</a></li>' +
      '<li><a href="index.html#deroule"><span>03</span>Comment ça se passe</a></li>' +
      '<li><a href="index.html#papier"><span>04</span>Papier et cadres</a></li>' +
      '<li><a href="index.html#cadeaux"><span>05</span>Idées cadeaux</a></li>' +
      '</ul></nav><p class="menu__pied">Atelier d’impression à Nancy. Tirage dès deux jours ouvrés, livraison offerte dès 60 €.</p>';
    document.body.appendChild(menu);

    document.addEventListener('click', function (ev) {
      var t;
      if ((t = ev.target.closest('[data-ouvrir-panier]'))) { etape = 'panier'; dessinerPanier(); PT.ouvrir(tiroir, t); return; }
      if ((t = ev.target.closest('[data-ouvrir-menu]'))) { t.setAttribute('aria-expanded', 'true'); PT.ouvrir(menu, t); return; }
      if (ev.target.closest('[data-fermer]')) { PT.fermer(); return; }
      if (ev.target.closest('.menu a')) { PT.fermer(true); return; }
      if ((t = ev.target.closest('[data-qte]'))) { Panier.qte(t.getAttribute('data-cle'), +t.getAttribute('data-qte')); dessinerPanier(); gardeFocus('[data-qte="' + t.getAttribute('data-qte') + '"][data-cle="' + t.getAttribute('data-cle') + '"]'); return; }
      if ((t = ev.target.closest('[data-retirer]'))) { Panier.retirer(t.getAttribute('data-retirer')); dessinerPanier(); tiroir.focus({ preventScroll: true }); return; }
      if (ev.target.closest('[data-commander]')) { etape = 'fin'; dessinerPanier(); tiroir.focus({ preventScroll: true }); return; }
      if (ev.target.closest('[data-retour-panier]')) { etape = 'panier'; dessinerPanier(); tiroir.focus({ preventScroll: true }); return; }
    });
  }
  function gardeFocus(sel) { var el = $(sel, tiroir); if (el) el.focus({ preventScroll: true }); }

  function dessinerPanier() {
    var l = Panier.liste(), n = Panier.nombre();
    $('[data-panier-compte]', tiroir).textContent = n ? n + (n > 1 ? ' articles' : ' article') : '';
    if (etape === 'fin') {
      corps.innerHTML = '<div class="tiroir__fin"><p class="cote">C’est confirmé</p><h3>Merci, votre commande est enregistrée.</h3>' +
        '<p>Vous recevez par e-mail la confirmation et votre bon à tirer signé&nbsp;: c’est lui qui part à l’impression.</p>' +
        '<a class="btn btn--encre btn--bloc" href="collection.html">Composer une autre affiche' + IC_FLECHE + '</a>' +
        '<button type="button" class="btn btn--trait btn--bloc" data-retour-panier style="margin-top:10px">Revenir au panier</button></div>';
      pied.hidden = true;
      return;
    }
    if (!l.length) {
      corps.innerHTML = '<div class="tiroir__vide"><p>Rien sous presse pour l’instant.</p><p>Composez une affiche dans l’atelier : elle apparaîtra ici avec sa vignette et son bon à tirer.</p><a class="btn btn--plein" href="collection.html">Voir les modèles' + IC_FLECHE + '</a></div>';
      pied.hidden = true;
      return;
    }
    var html = '<ul>', jours = 0;
    l.forEach(function (it) {
      var e = etatComplet(it.etat), m = PT.modelePour(e.type, e.mise), f = PT.format(e.format), c = PT.cadre(e.cadre);
      jours = Math.max(jours, PT.joursAtelier(e));
      var bat = it.bat ? it.bat.split('-') : null;
      html += '<li class="ligne' + (it.cle === Panier._neuve ? ' est-neuve' : '') + '"><div class="ligne__vignette">' + PT.svg(e, { cadre: true, px: 70, titre: 'Vignette de votre affiche ' + m.nom }).svg + '</div><div>' +
        '<div class="ligne__tete"><p class="ligne__nom">' + esc(m.nom) + '</p><p class="ligne__prix">' + PT.euro(PT.prix(e) * it.qte) + '</p></div>' +
        '<p class="ligne__texte">' + esc(PT.resume(e)) + '</p>' +
        '<p class="ligne__specs">' + esc(f.nom) + ' · ' + esc(c.nom.toLowerCase()) + '<br>' + esc(PT.typo(e.typo).nom) + ' · palette ' + esc(PT.palette(e.palette).nom.toLowerCase()) + '</p>' +
        (bat ? '<p class="ligne__bat"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8.5l3 3 7-7"/></svg>Bon à tirer signé le ' + (bat[0] === '1' ? '1er' : bat[0]) + ' ' + PT.MOIS[+bat[1] - 1] + '</p>' : '') +
        '<div class="ligne__bas"><div class="qte" role="group" aria-label="Quantité"><button type="button" data-qte="-1" data-cle="' + it.cle + '" aria-label="Retirer un exemplaire">−</button><output aria-live="polite">' + it.qte + '</output><button type="button" data-qte="1" data-cle="' + it.cle + '" aria-label="Ajouter un exemplaire">+</button></div>' +
        '<div class="ligne__liens"><a href="' + esc(PT.lien(e)) + '">Modifier</a><button type="button" data-retirer="' + it.cle + '">Supprimer<span class="sr"> ' + esc(m.nom) + '</span></button></div></div>' +
        '</div></li>';
    });
    Panier._neuve = null;
    /* Une seule suggestion : un autre modèle à composer, absent du panier */
    var types = l.map(function (it) { return it.etat.type; });
    var sug = [['ciel', 'disque', 'La même date, en carte du ciel'], ['naissance', 'toise', 'Sa taille du premier jour'], ['famille', 'justifiee', 'Les prénoms de la maison'], ['lieu', 'globe', 'L’endroit qui compte']].filter(function (x) { return types.indexOf(x[0]) < 0; })[0];
    if (sug) {
      var es = PT.etat(sug[1], {});
      html += '</ul><a class="tiroir__sugg" href="produit.html?modele=' + sug[1] + '"><span class="tiroir__sugg-vis">' + PT.svg(es, { titre: '', px: 64 }).svg + '</span><span><span class="cote">Pour aller avec</span><b>' + sug[2] + '</b><span>À composer, dès ' + PT.euro(PT.prix(es)) + IC_FLECHE + '</span></span></a>';
    } else html += '</ul>';
    corps.innerHTML = html;
    $$('.tiroir__sugg-vis svg', corps).forEach(function (s) { s.setAttribute('aria-hidden', 'true'); s.removeAttribute('role'); s.removeAttribute('aria-label'); });
    var st = Panier.sousTotal(), port = st >= FRANCO ? 0 : PORT, reste = FRANCO - st;
    pied.hidden = false;
    pied.innerHTML = '<div class="tiroir__seuil">' + (reste > 0 ? 'Plus que ' + PT.euro(reste) + ' pour la livraison offerte.' : 'La livraison vous est offerte.') +
      '<div class="tiroir__jauge" aria-hidden="true"><i style="transform:scaleX(' + Math.min(1, st / FRANCO).toFixed(3) + ')"></i></div></div>' +
      '<dl class="tiroir__totaux"><div><dt>Sous-total</dt><dd>' + PT.euro(st) + '</dd></div><div><dt>Livraison suivie</dt><dd>' + (port ? PT.euro(port) : 'Offerte') + '</dd></div>' +
      '<div class="total"><dt>Total</dt><dd>' + PT.euro(st + port) + '</dd></div></dl>' +
      '<p class="tiroir__envoi">Expédition estimée le ' + PT.expedition(jours) + ', TVA incluse.</p>' +
      '<button type="button" class="btn btn--plein btn--bloc" data-commander>Commander · ' + PT.euro(st + port) + IC_FLECHE + '</button>';
  }
  PT.ouvrirPanier = function (origine) { etape = 'panier'; dessinerPanier(); PT.ouvrir(tiroir, origine); };
  /* Retour d'ajout : l'épreuve signée vole jusqu'au compteur, puis le tiroir s'ouvre (rien ne bouge sous reduced-motion). */
  PT.envoyerAuPanier = function (depuis, origine) {
    var cible = $('.entete [data-panier-n]'), a = depuis && depuis.getBoundingClientRect(), b = cible && cible.getBoundingClientRect();
    var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (calme || !a || !a.width || !b || !b.width || !depuis.animate) { PT.ouvrirPanier(origine); return; }
    var v = depuis.cloneNode(true);
    v.setAttribute('aria-hidden', 'true'); v.removeAttribute('role'); v.classList.add('vol');
    v.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    document.body.appendChild(v);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx * .45 + 'px,' + (dy * .45 - 60) + 'px) scale(.5) rotate(-6deg)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.08)', opacity: .3 }], { duration: 520, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = function () { v.remove(); PT.ouvrirPanier(origine); };
  };

  /* ---------- Apparitions au défilement ---------- */
  function apparitions() {
    var els = $$('[data-vu]');
    if (!('IntersectionObserver' in window)) { els.forEach(function (el) { el.classList.add('est-vu'); }); return; }
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('est-vu'); io.unobserve(en.target); } });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
    /* ce qui est déjà à l'écran reste visible : rien ne s'éteint puis ne revient */
    var bas = window.innerHeight;
    els.forEach(function (el) { if (el.getBoundingClientRect().top < bas) el.classList.add('est-vu'); else io.observe(el); });
    document.documentElement.classList.add('pt-arme');
  }

  function plis() {
    var pied = $('.pied'); if (!pied || !window.matchMedia) return;
    var mq = window.matchMedia('(max-width: 600px)');
    var bs = $$('[data-pli]', pied).map(function (nav, i) {
      var h = $('h2', nav), corps = $('[data-pli-corps]', nav), b = document.createElement('button');
      corps.id = corps.id || 'pied-corps-' + (i + 1);
      b.type = 'button'; b.className = 'pied__pli'; b.setAttribute('aria-controls', corps.id);
      b.innerHTML = '<span>' + h.innerHTML + '</span><svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12 5v14M5 12h14"/></svg>';
      h.innerHTML = ''; h.appendChild(b);
      b.addEventListener('click', function () {
        var o = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(o)); nav.classList.toggle('est-deplie', o);
      });
      return b;
    });
    function regler() {
      bs.forEach(function (b) {
        if (mq.matches) { b.disabled = false; b.setAttribute('aria-expanded', String(b.closest('[data-pli]').classList.contains('est-deplie'))); }
        else { b.disabled = true; b.removeAttribute('aria-expanded'); }
      });
    }
    if (mq.addEventListener) mq.addEventListener('change', regler); else if (mq.addListener) mq.addListener(regler);
    regler(); pied.classList.add('pied--plie');
  }

  function demarrer() {
    monter(); majCompteur(false); apparitions(); plis();
    PT.pret().then(function () {
      PT.rendre();
      document.dispatchEvent(new CustomEvent('pt:pret'));
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();
