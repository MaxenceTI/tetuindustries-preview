/* =========================================================================
   Calage : socle commun. Panier (tiroir, sessionStorage), fenêtres de devis
   et d'échantillons, menu mobile, cartes produit.
   ========================================================================= */
(function () {
  'use strict';
  var C = window.Calage, D = window.Dessins;
  document.documentElement.classList.add('a-js');
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  var ICO = {
    fleche: 'M4 12h15M13 6l6 6-6 6', croix: 'M6 6l12 12M18 6L6 18', coche: 'M4.5 12.5l5 5 10-11'
  };
  function ico(n, cls) { return '<svg class="ico' + (cls ? ' ' + cls : '') + '" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="' + ICO[n] + '"/></svg>'; }

  /* ---------- Quantités ---------- */
  /* arrondit au paquet supérieur ; min = 0 autorise la ligne vide */
  function auLot(f, q, min) {
    q = parseInt(String(q).replace(/[^\d]/g, ''), 10);
    if (!q || q < 0) return min || 0;
    q = Math.ceil(q / f.lot) * f.lot;
    return Math.min(q, 99999 - (99999 % f.lot));
  }
  function qteHtml(f, q, o) {
    o = o || {};
    var nom = esc(o.nom || f.ref);
    return '<div class="qte' + (o.grand ? ' qte--grand' : '') + '" data-qte="' + f.ref + '">' +
      '<button type="button" data-pas="-1" aria-label="Retirer ' + f.lot + ', ' + nom + '">−</button>' +
      '<input type="text" inputmode="numeric" autocomplete="off" value="' + q + '"' + (o.id ? ' id="' + o.id + '"' : '') + ' aria-label="Quantité, ' + nom + '">' +
      '<button type="button" data-pas="1" aria-label="Ajouter ' + f.lot + ', ' + nom + '">+</button></div>';
  }
  function colisage(f) {
    return f.lot > 1 ? 'Par ' + f.lot : 'À l’unité';
  }

  /* ---------- Panier ---------- */
  var CLE = 'calage.panier', panier = {};
  try {
    var brut = JSON.parse(sessionStorage.getItem(CLE) || '{}');
    Object.keys(brut).forEach(function (r) { if (C.format(r) && brut[r] > 0) panier[r] = brut[r]; });
  } catch (e) { panier = {}; }
  function garder() { try { sessionStorage.setItem(CLE, JSON.stringify(panier)); } catch (e) { /* stockage indisponible */ } }
  function lignes() {
    return Object.keys(panier).map(function (ref) {
      var f = C.format(ref);
      return { ref: ref, qte: panier[ref], f: f, m: C.modele(f.modele), prix: C.prix(ref, panier[ref]) };
    });
  }
  function totaux(l) {
    l = l || lignes();
    var sous = 0, base = 0;
    l.forEach(function (x) { sous += x.prix.total; base += x.f.prix[0] * x.qte; });
    sous = C.arrondi(sous);
    var port = (sous === 0 || sous >= C.FRANCO) ? 0 : C.PORT;
    return { sous: sous, economie: C.arrondi(base - sous), port: port, total: C.arrondi(sous + port), nb: l.length };
  }
  /* Départ de l'entrepôt : sous 24 h ouvrées, donc au plus tard le prochain jour ouvré. */
  var FERIES = ['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'];
  function ouvre(d) { return d.getDay() > 0 && d.getDay() < 6 && FERIES.indexOf((d.getMonth() + 1) + '-' + d.getDate()) < 0; }
  /* Prochaine palette : arrivages le mardi et le jeudi, au moins trois jours ouvrés après aujourd'hui. */
  function reassort() {
    var d = new Date(), n = 0; d.setHours(12, 0, 0, 0);
    while (n < 3) { d.setDate(d.getDate() + 1); if (ouvre(d)) n++; }
    while (!((d.getDay() === 2 || d.getDay() === 4) && ouvre(d))) d.setDate(d.getDate() + 1);
    return d;
  }
  function jourCourt(d) { return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er '); }
  /* État du stock d'une référence pour une quantité donnée : texte court et classe. */
  function etatStock(f, q) {
    var s = C.stock(f), m = C.modele(f.modele), u = function (n) { return C.nombre(n) + '\u00a0' + C.unite(m, n); };
    if (!s.bas && (!q || q <= s.qte)) return { cls: 'stock', txt: u(s.qte) + ' en stock, départ sous 24\u00a0h ouvrées' };
    var j = jourCourt(reassort());
    if (q && q > s.qte) return { cls: 'stock stock--bas', txt: u(s.qte) + ' en stock\u00a0: ' + u(q - s.qte) + ' partent après la palette du ' + j };
    return { cls: 'stock stock--bas', txt: 'Plus que ' + u(s.qte) + ', palette attendue le ' + j };
  }
  function departHtml() {
    var d = new Date(); d.setHours(12, 0, 0, 0);
    do { d.setDate(d.getDate() + 1); } while (!ouvre(d));
    var j = d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ');
    return '<p class="tiroir__depart">' + D.picto('camion') + '<span>Départ de l’entrepôt au plus tard le <b>' + j + '</b>, sous 24 h ouvrées.</span></p>';
  }
  /* Une seule suggestion : le premier complément du dernier article ajouté qui n'est pas déjà au panier. */
  function suggestionHtml(l) {
    var pris = l.map(function (x) { return x.m.id; }), dernier = l[l.length - 1].m, m = null;
    (dernier.complements || []).some(function (id) { if (pris.indexOf(id) < 0) { m = C.modele(id); return true; } return false; });
    if (!m) return '';
    var f = D.vedette(m), q = m.paliers[0];
    return '<div class="propose"><p class="propose__t">Souvent commandé avec</p><div class="propose__l">' +
      '<div class="ligne__v">' + D.produit(m, f, { w: 152, h: 124, px: 8, py: 8 }) + '</div>' +
      '<p><a href="' + C.lien(f) + '">' + esc(m.court) + '</a><small>' + f.ref + ' · ' + esc(f.label) + '</small></p>' +
      '<button type="button" class="btn btn--petit" data-monter="' + f.ref + '" data-q="' + q + '">Ajouter ' + C.nombre(q) + '<span class="sr"> ' + esc(m.court) + '</span></button></div></div>';
  }
  /* Le dessin file vers le panier avant l'ouverture du tiroir (rien ne bouge en mouvement réduit). */
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  function envol(source, fin) {
    var cible = $$('[data-panier-ouvrir]').filter(function (b) { return b.offsetParent !== null; })[0];
    if (calme || !source || !cible || !source.animate) { fin(); return; }
    var a = source.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) { fin(); return; }
    var v = source.cloneNode(true);
    v.setAttribute('aria-hidden', 'true'); v.removeAttribute('role'); v.removeAttribute('aria-label');
    v.setAttribute('class', 'dessin envol');
    v.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    document.body.appendChild(v);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(.3, 60 / a.width) + ')', opacity: .4 }],
      { duration: 460, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () { document.body.removeChild(v); fin(); };
  }
  function ajouter(ref, qte, silencieux) {
    var f = C.format(ref); if (!f || qte <= 0) return;
    panier[ref] = auLot(f, (panier[ref] || 0) + qte);
    garder(); rendre(ref);
    if (!silencieux) ouvrirPanier();
  }
  function fixer(ref, qte) {
    if (qte <= 0) delete panier[ref]; else panier[ref] = qte;
    garder(); rendre();
  }
  var ecouteurs = [];
  function surChangement(fn) { ecouteurs.push(fn); }

  /* barre de progression vers la livraison offerte */
  function francoHtml(sous) {
    var v = Math.min(1, sous / C.FRANCO), ok = sous >= C.FRANCO;
    return '<p>' + (ok ? '<b>Livraison offerte.</b> Votre commande dépasse ' + C.euro(C.FRANCO) + '.'
      : 'Encore <b>' + C.euro(C.arrondi(C.FRANCO - sous)) + '</b> pour la livraison offerte.') + '</p>' +
      '<div class="franco__b" style="--v:' + v.toFixed(3) + '" role="progressbar" aria-valuemin="0" aria-valuemax="' + C.FRANCO + '" aria-valuenow="' + Math.min(C.FRANCO, Math.round(sous)) + '" aria-label="Progression vers la livraison offerte"><span></span><i>' + D.picto('camion') + '</i></div>';
  }

  /* ---------- Grille de prix par quantité ---------- */
  function paliersHtml(f, qte) {
    var m = C.modele(f.modele), p = C.prix(f.ref, qte);
    return m.paliers.map(function (min, i) {
      var pc = Math.round((1 - f.prix[i] / f.prix[0]) * 100), actif = i === p.index;
      return '<button type="button" class="palier' + (actif ? ' est-actif' : '') + (i < p.index ? ' est-acquis' : '') + '" data-palier="' + min + '" aria-pressed="' + actif + '">' +
        '<span class="palier__q">Par ' + C.nombre(min) + '</span><span class="palier__p">' + C.euro(f.prix[i]) + '</span>' +
        '<span class="palier__r">' + (i ? '−' + pc + ' %' : 'Prix de base') + '</span></button>';
    }).join('');
  }
  /* ce qu'il manque pour le palier suivant, et ce qu'on y gagne */
  function pouce(f, qte) {
    var m = C.modele(f.modele), p = C.prix(f.ref, qte), s = p.suivant;
    if (!s) return { max: true, html: '<p><b>Vous êtes au meilleur prix.</b> À ' + C.euro(p.unit) + ' l’unité, vous économisez ' + C.euro(p.economie) + ' sur cette commande par rapport au prix de base.</p>' };
    var debut = m.paliers[p.index], v = Math.max(0, Math.min(1, (qte - debut) / (s.min - debut)));
    return { max: false, html: '<p>Encore <b>' + C.nombre(s.manque) + ' ' + C.unite(m, s.manque) + '</b> pour passer à <b>' + C.euro(s.unit) + ' l’unité</b> : vous gagnez ' + C.euro(s.gainUnit) + ' par ' + m.unite[0] + ', soit ' + C.euro(s.economie) + ' sur une commande de ' + C.nombre(s.min) + '.</p>' +
      '<div class="pouce__b" style="--v:' + v.toFixed(3) + '" aria-hidden="true"><span></span></div>' };
  }

  /* ---------- Tiroir ---------- */
  var tiroir, voile, vueOk = false;
  function monter() {
    var d = document.createElement('div');
    d.innerHTML = '<div class="voile" data-voile hidden></div>' +
      '<aside class="tiroir" id="panier" role="dialog" aria-modal="true" aria-labelledby="panier-t" tabindex="-1" hidden>' +
      '<div class="tiroir__tete"><h2 id="panier-t">Panier<small data-res></small></h2><button type="button" class="fermer" data-fermer aria-label="Fermer le panier">' + ico('croix') + '</button></div>' +
      '<div class="franco" data-franco></div><div class="tiroir__lignes" data-lignes></div><div class="tiroir__pied" data-pied></div></aside>' +
      '<p class="annonce" role="status" aria-live="polite"></p>';
    while (d.firstChild) document.body.appendChild(d.firstChild);
    tiroir = $('#panier'); voile = $('[data-voile]');
  }
  function ligneHtml(x) {
    var s = x.prix.suivant, u = C.unite(x.m, 2), nom = x.m.court + ', ' + x.f.label;
    return '<article class="ligne" data-ligne="' + x.ref + '">' +
      '<div class="ligne__v">' + D.produit(x.m, x.f, { w: 152, h: 124, px: 8, py: 8 }) + '</div>' +
      '<div class="ligne__t"><a href="' + C.lien(x.f) + '">' + esc(x.m.court) + '</a>' +
      '<button type="button" class="ligne__x" data-retirer="' + x.ref + '" aria-label="Retirer ' + esc(nom) + '">' + ico('croix') + '</button></div>' +
      '<p class="ligne__m">' + x.ref + ' · ' + esc(x.f.label) + '</p>' +
      '<div class="ligne__b">' + qteHtml(x.f, x.qte, { nom: nom }) +
      '<p class="ligne__p"><b>' + C.euro(x.prix.total) + '</b>' + C.euro(x.prix.unit) + ' l’unité</p></div>' +
      (x.qte > C.stock(x.f).qte ? '<p class="ligne__stock">' + etatStock(x.f, x.qte).txt + '.</p>' : '') +
      (s ? '<p class="ligne__n">Encore ' + C.nombre(s.manque) + ' ' + (s.manque > 1 ? u : x.m.unite[0]) + ' pour passer à ' + C.euro(s.unit) + ' l’unité. <button type="button" data-monter="' + x.ref + '" data-q="' + s.min + '">Passer à ' + C.nombre(s.min) + '</button></p>' : '') +
      '</article>';
  }
  function rendre(neuf) {
    var l = lignes(), t = totaux(l), actif = document.activeElement, memo = null, e;
    if (actif && tiroir && tiroir.contains(actif)) {
      e = actif.closest('[data-qte]');
      if (e) memo = '[data-qte="' + e.getAttribute('data-qte') + '"] ' + (actif.tagName === 'INPUT' ? 'input' : '[data-pas="' + actif.getAttribute('data-pas') + '"]');
    }
    /* bouton d'en-tête */
    $$('[data-panier-total]').forEach(function (n) { n.textContent = C.euro(t.sous); });
    $$('[data-panier-nb]').forEach(function (n) { n.textContent = t.nb; });
    $$('[data-panier-ouvrir]').forEach(function (b) {
      b.setAttribute('aria-label', t.nb ? 'Ouvrir le panier : ' + t.nb + ' référence' + (t.nb > 1 ? 's' : '') + ', ' + C.euro(t.sous) : 'Ouvrir le panier, vide');
      if (neuf) { b.classList.remove('a-bouge'); void b.offsetWidth; b.classList.add('a-bouge'); }
    });
    if (!tiroir) return;
    vueOk = false;
    $('[data-res]', tiroir).textContent = t.nb ? t.nb + ' référence' + (t.nb > 1 ? 's' : '') : '';
    var fr = $('[data-franco]', tiroir), li = $('[data-lignes]', tiroir), pi = $('[data-pied]', tiroir);
    if (!t.nb) {
      fr.hidden = true; pi.hidden = true;
      li.innerHTML = '<div class="tiroir__vide">' + D.produit(C.modele('boite-postale-kraft'), C.format('BP-201408'), { w: 220, h: 170 }) +
        '<h3 class="t3">Votre panier est vide</h3><p>Partez d’une référence, ou saisissez toutes vos quantités d’un coup dans le tableau de commande rapide.</p>' +
        '<a class="btn btn--plein" href="commande-rapide.html">Commande rapide' + ico('fleche', 'ico--fl') + '</a>' +
        '<button type="button" class="btn" data-recommander>Recommander la dernière commande</button></div>';
    } else {
      fr.hidden = false; pi.hidden = false;
      fr.className = 'franco' + (t.sous >= C.FRANCO ? ' est-atteint' : '');
      fr.innerHTML = francoHtml(t.sous);
      li.innerHTML = l.map(ligneHtml).join('') + departHtml() + suggestionHtml(l);
      pi.innerHTML = '<dl class="totaux">' +
        '<div><dt>Sous-total, prix pro</dt><dd>' + C.euro(t.sous) + '</dd></div>' +
        (t.economie > 0 ? '<div class="est-gain"><dt>Dont économie par quantité</dt><dd>-' + C.euro(t.economie) + '</dd></div>' : '') +
        '<div><dt>Livraison</dt><dd>' + (t.port ? C.euro(t.port) : 'Offerte') + '</dd></div>' +
        '<div class="totaux__t"><dt>Total</dt><dd>' + C.euro(t.total) + '</dd></div></dl>' +
        '<p class="totaux__tva">TVA incluse. ' + C.PAIEMENT + '.</p>' +
        (t.sous >= C.SEUIL_DEVIS ? '<p class="tiroir__devis">Au-delà de ' + C.euro(C.SEUIL_DEVIS) + ', nous étudions un prix dédié. <button type="button" data-devis>Demander un devis pour ce panier</button></p>' : '') +
        '<button type="button" class="btn btn--plein btn--bloc" data-valider>Valider la commande' + ico('fleche', 'ico--fl') + '</button>' +
        '<p class="tiroir__liens"><a class="btn-texte" href="commande-rapide.html">Ajouter des références</a><button type="button" class="btn-texte" data-vider>Vider le panier</button></p>';
      if (neuf) { e = $('[data-ligne="' + neuf + '"]', li); if (e) { e.classList.add('est-neuve'); if (e.scrollIntoView) e.scrollIntoView({ block: 'nearest' }); } }
    }
    if (memo) { e = $(memo, tiroir); if (e) e.focus(); }
    ecouteurs.forEach(function (fn) { fn(); });
  }
  /* écran de validation : rien n'est envoyé */
  function valider() {
    var l = lignes(), t = totaux(l);
    vueOk = true;
    $('[data-franco]', tiroir).hidden = true; $('[data-pied]', tiroir).hidden = true;
    $('[data-lignes]', tiroir).innerHTML = '<div class="tiroir__ok confirme">' +
      '<p class="confirme__tampon">' + ico('coche') + 'Bon de commande prêt</p>' +
      '<p>Votre sélection est complète : ' + t.nb + ' référence' + (t.nb > 1 ? 's' : '') + ' pour un total de <strong>' + C.euro(t.total) + '</strong>, livraison ' + (t.port ? 'de ' + C.euro(t.port) + ' comprise' : 'offerte') + '.</p>' +
      recapHtml(l, 'Votre commande') +
      '<p class="form__note">Calage est une marque fictive : aucune commande n’est enregistrée, aucun paiement n’est demandé, rien n’est expédié.</p>' +
      '<button type="button" class="btn btn--encre" data-retour-panier>Revenir au panier</button></div>';
    $('[data-retour-panier]', tiroir).focus();
  }
  function recapHtml(l, titre) {
    return '<div class="recap"><p class="recap__t"><span>' + titre + '</span><span>' + l.length + ' réf.</span></p><ul>' +
      l.map(function (x) { return '<li><span>' + x.ref + '</span><span>' + esc(x.m.court) + ', ' + esc(x.f.label) + '</span><span>' + C.nombre(x.qte) + ' ' + C.unite(x.m, x.qte) + '</span></li>'; }).join('') + '</ul></div>';
  }

  /* ---------- Calques : tiroir et fenêtres ---------- */
  var ouvert = null, retour = null, basculerMenu = function () {};
  function focusables(el) { return $$('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex="0"]', el).filter(function (n) { return n.offsetParent !== null; }); }
  function ouvrir(el, depuis) {
    if (ouvert && ouvert !== el) fermer(true);
    retour = depuis || document.activeElement; ouvert = el;
    voile.hidden = false; el.hidden = false;
    if (!document.documentElement.classList.contains('est-fige')) document.documentElement.style.setProperty('--sb', (window.innerWidth - document.documentElement.clientWidth) + 'px');
    document.documentElement.classList.add('est-fige');
    void el.offsetWidth;
    voile.classList.add('est-ouvert'); el.classList.add('est-ouvert');
    (el.querySelector('[data-focus]') || el).focus({ preventScroll: true });
  }
  function fermer(enchaine) {
    if (!ouvert) return;
    var el = ouvert; ouvert = null;
    el.classList.remove('est-ouvert');
    if (!enchaine) { voile.classList.remove('est-ouvert'); document.documentElement.classList.remove('est-fige'); }
    setTimeout(function () {
      if (ouvert !== el) { if (el.classList.contains('fenetre')) el.remove(); else el.hidden = true; }
      if (!ouvert) voile.hidden = true;
    }, 320);
    if (!enchaine && retour && retour.focus && document.contains(retour)) retour.focus({ preventScroll: true });
    if (el === tiroir && vueOk) rendre();
  }
  function ouvrirPanier(depuis) { if (vueOk) rendre(); ouvrir(tiroir, depuis); }
  function annoncer(txt) {
    var a = $('.annonce'); a.textContent = txt;
    if (ouvert === tiroir) return; /* le tiroir montre déjà l'ajout : le message reste lu, sans couvrir les totaux */
    a.classList.add('est-visible');
    clearTimeout(annoncer.t); annoncer.t = setTimeout(function () { a.classList.remove('est-visible'); }, 3200);
  }

  /* ---------- Fenêtres de formulaire ---------- */
  function fenetre(titre, corps) {
    var f = document.createElement('div');
    f.className = 'fenetre'; f.hidden = true;
    f.setAttribute('role', 'dialog'); f.setAttribute('aria-modal', 'true'); f.setAttribute('aria-label', titre); f.tabIndex = -1;
    f.innerHTML = '<div class="fenetre__b"><div class="fenetre__tete"><h2>' + titre + '</h2><button type="button" class="fermer" data-fermer aria-label="Fermer">' + ico('croix') + '</button></div><div class="fenetre__corps">' + corps + '</div></div>';
    document.body.appendChild(f);
    return f;
  }
  function champ(id, label, o) {
    o = o || {};
    var attrs = ' id="' + id + '" name="' + id + '"' + (o.requis ? ' required aria-required="true"' : '') + (o.auto ? ' autocomplete="' + o.auto + '"' : '') + (o.mode ? ' inputmode="' + o.mode + '"' : '') + ' aria-describedby="' + id + '-e"';
    return '<div class="champ" data-champ><label for="' + id + '">' + label + (o.requis ? '' : ' (facultatif)') + '</label>' +
      (o.zone ? '<textarea' + attrs + '>' + esc(o.valeur || '') + '</textarea>' : '<input type="' + (o.type || 'text') + '"' + attrs + ' value="' + esc(o.valeur || '') + '">') +
      '<p class="champ__err" id="' + id + '-e" role="alert"></p></div>';
  }
  function controler(form) {
    var ok = true, premier = null;
    $$('[data-champ]', form).forEach(function (c) {
      var i = $('input, textarea, select', c), v = i.value.trim(), msg = '';
      if (i.required && !v) msg = 'Ce champ est nécessaire.';
      else if (i.type === 'email' && v && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) msg = 'Cette adresse e-mail semble incomplète.';
      else if (i.name === 'cp' && v && !/^\d{5}$/.test(v)) msg = 'Cinq chiffres attendus.';
      c.classList.toggle('est-faux', !!msg); $('.champ__err', c).textContent = msg;
      if (msg) { i.setAttribute('aria-invalid', 'true'); ok = false; premier = premier || i; } else i.removeAttribute('aria-invalid');
    });
    if (premier) premier.focus();
    return ok;
  }
  function valeurs(form) { var o = {}; $$('input, textarea, select', form).forEach(function (i) { if (i.name && i.type !== 'checkbox') o[i.name] = i.value.trim(); }); return o; }

  /* Demande de devis. l : lignes {ref, qte}. Sans ligne : champ libre. */
  function ouvrirDevis(l, depuis, besoin) {
    l = (l || lignes()).map(function (x) { var f = C.format(x.ref); return { ref: x.ref, qte: x.qte, f: f, m: C.modele(f.modele) }; });
    var f = fenetre('Demande de devis',
      '<p>Au-delà de ' + C.euro(C.SEUIL_DEVIS) + ' de commande ou du dernier palier d’une référence, nous chiffrons un prix dédié. Réponse sous une demi-journée ouvrée.</p>' +
      (l.length ? recapHtml(l, 'Références à chiffrer') : '') +
      '<form class="form" novalidate>' +
      '<div class="form__2">' + champ('societe', 'Société', { requis: true, auto: 'organization' }) + champ('nom', 'Nom et prénom', { requis: true, auto: 'name' }) + '</div>' +
      '<div class="form__2">' + champ('email', 'E-mail professionnel', { requis: true, type: 'email', auto: 'email', mode: 'email' }) + champ('tel', 'Téléphone', { type: 'tel', auto: 'tel', mode: 'tel' }) + '</div>' +
      '<div class="champ"><label for="rythme">Rythme de commande</label><select id="rythme" name="rythme"><option>Commande ponctuelle</option><option>Tous les mois</option><option>Tous les trimestres</option><option>Cadencée sur l’année</option></select></div>' +
      champ('besoin', l.length ? 'Précisions' : 'Votre besoin : références, formats, quantités', { zone: true, requis: !l.length, valeur: besoin || '' }) +
      '<button type="submit" class="btn btn--plein">Préparer ma demande' + ico('fleche', 'ico--fl') + '</button>' +
      '</form>');
    $('form', f).addEventListener('submit', function (e) {
      e.preventDefault();
      if (!controler(e.target)) return;
      var v = valeurs(e.target);
      $('.fenetre__corps', f).innerHTML = '<div class="confirme"><p class="confirme__tampon">' + ico('coche') + 'Demande envoyée</p>' +
        '<p>Votre demande est partie. Un conseiller vous répond sous une demi-journée ouvrée.</p>' +
        '<dl><dt>Société</dt><dd>' + esc(v.societe) + '</dd><dt>Contact</dt><dd>' + esc(v.nom) + '</dd><dt>E-mail</dt><dd>' + esc(v.email) + '</dd>' +
        (v.tel ? '<dt>Téléphone</dt><dd>' + esc(v.tel) + '</dd>' : '') + '<dt>Rythme</dt><dd>' + esc(v.rythme) + '</dd>' +
        (v.besoin ? '<dt>Précisions</dt><dd>' + esc(v.besoin) + '</dd>' : '') + '</dl>' +
        (l.length ? recapHtml(l, 'Références à chiffrer') : '') +
        '<button type="button" class="btn btn--encre" data-fermer data-focus>Fermer</button></div>';
      $('[data-focus]', f).focus(); $('.fenetre__corps', f).scrollTop = 0;
    });
    ouvrir(f, depuis);
  }

  /* Demande d'échantillons : trois formats au plus. */
  var ECH_DEFAUT = ['BP-201408', 'BP-252010', 'BB-201408', 'BL-221603', 'CS-302015', 'CD-302020', 'EM-1827', 'PC-2434'];
  function ouvrirEchantillons(refs, choisi, depuis) {
    refs = refs && refs.length ? refs : ECH_DEFAUT;
    var f = fenetre('Échantillons offerts',
      '<p>Choisissez jusqu’à trois formats. Nous les envoyons à plat, sous enveloppe, sans frais.</p>' +
      '<form class="form" novalidate><fieldset><legend class="legende" style="margin-bottom:8px">Formats souhaités, 3 au plus</legend><div class="cases">' +
      refs.map(function (r) {
        var x = C.format(r), m = C.modele(x.modele);
        return '<label class="case"><input type="checkbox" name="ech" value="' + r + '"' + (r === choisi ? ' checked' : '') + '><span>' + esc(m.court) + '<small>' + r + ' · ' + esc(x.label) + '</small></span></label>';
      }).join('') + '</div><p class="champ__err" data-ech-err role="alert" style="margin-top:6px"></p></fieldset>' +
      '<div class="form__2">' + champ('nom', 'Nom et prénom', { requis: true, auto: 'name' }) + champ('societe', 'Société', { auto: 'organization' }) + '</div>' +
      champ('email', 'E-mail', { requis: true, type: 'email', auto: 'email', mode: 'email' }) +
      champ('adresse', 'Adresse de livraison', { requis: true, auto: 'street-address' }) +
      '<div class="form__2">' + champ('cp', 'Code postal', { requis: true, auto: 'postal-code', mode: 'numeric' }) + champ('ville', 'Ville', { requis: true, auto: 'address-level2' }) + '</div>' +
      '<button type="submit" class="btn btn--plein">Préparer ma demande' + ico('fleche', 'ico--fl') + '</button>' +
      '</form>');
    function limite() {
      var n = $$('input[name=ech]:checked', f).length;
      $$('input[name=ech]', f).forEach(function (i) { i.disabled = !i.checked && n >= 3; });
    }
    f.addEventListener('change', function (e) { if (e.target.name === 'ech') { limite(); $('[data-ech-err]', f).textContent = ''; } });
    limite();
    $('form', f).addEventListener('submit', function (e) {
      e.preventDefault();
      var pris = $$('input[name=ech]:checked', f).map(function (i) { return i.value; });
      if (!pris.length) { $('[data-ech-err]', f).textContent = 'Choisissez au moins un format.'; $('input[name=ech]', f).focus(); return; }
      if (!controler(e.target)) return;
      var v = valeurs(e.target);
      $('.fenetre__corps', f).innerHTML = '<div class="confirme"><p class="confirme__tampon">' + ico('coche') + 'Demande envoyée</p>' +
        '<p>Votre demande est partie. Les échantillons sont expédiés sous 24 h ouvrées.</p>' +
        '<dl><dt>Destinataire</dt><dd>' + esc(v.nom) + (v.societe ? ', ' + esc(v.societe) : '') + '</dd><dt>E-mail</dt><dd>' + esc(v.email) + '</dd><dt>Adresse</dt><dd>' + esc(v.adresse) + ', ' + esc(v.cp) + ' ' + esc(v.ville) + '</dd></dl>' +
        recapHtml(pris.map(function (r) { var x = C.format(r); return { ref: r, qte: 1, f: x, m: C.modele(x.modele) }; }), 'Échantillons') +
        '<button type="button" class="btn btn--encre" data-fermer data-focus>Fermer</button></div>';
      $('[data-focus]', f).focus(); $('.fenetre__corps', f).scrollTop = 0;
    });
    ouvrir(f, depuis);
  }

  /* ---------- Cartes produit ---------- */
  function carte(m) {
    var f = D.vedette(m), n = m.formats.length, fam = C.famille(m.famille), meta, der = m.paliers[m.paliers.length - 1], rem = Math.round(m.remises[m.remises.length - 1] * 100);
    function long(x) { return Math.max.apply(null, x.dims); }
    if (m.formats[0].dims) meta = n + ' formats, ' + long(m.formats[0]) + ' à ' + long(m.formats[n - 1]) + ' mm';
    else if (n > 1) meta = n + ' formats : ' + m.formats.map(function (x) { return x.label.split(',')[0]; }).slice(0, 2).join(', ') + (n > 2 ? '…' : '');
    else meta = m.formats[0].label;
    return '<a class="carte" href="produit.html?p=' + m.id + '">' +
      '<div class="carte__v trame"><span class="carte__f">' + esc(fam.nom) + '</span>' + D.produit(m, f, {}) + '</div>' +
      '<div class="carte__c"><h3>' + esc(m.court) + '</h3><p class="carte__m">' + esc(meta) + '</p>' +
      '<p class="carte__p"><span>dès <b>' + C.euro(C.prixDepart(m)) + '</b> l’unité</span><span>−' + rem + '\u00a0% par ' + C.nombre(der) + '</span></p></div></a>';
  }

  /* dernière commande : tout remettre au panier */
  function recommander() {
    C.DERNIERE.lignes.forEach(function (x) { var f = C.format(x.ref); panier[x.ref] = auLot(f, (panier[x.ref] || 0) + x.qte); });
    garder(); rendre(C.DERNIERE.lignes[0].ref); ouvrirPanier();
  }

  /* ---------- Événements ---------- */
  function init() {
    monter(); rendre(); codesBarres(); rubriques();
    $$('[data-cartes]').forEach(function (n) { n.innerHTML = n.getAttribute('data-cartes').split(',').map(function (id) { return carte(C.modele(id)); }).join(''); });

    document.addEventListener('click', function (e) {
      var t = e.target, b;
      if ((b = t.closest('[data-panier-ouvrir]'))) { ouvrirPanier(b); return; }
      if (t.closest('[data-fermer]') || t === voile) { fermer(); return; }
      if ((b = t.closest('[data-recommander]'))) { recommander(); return; }
      if ((b = t.closest('[data-echantillons]'))) { ouvrirEchantillons(null, null, b); return; }
      if ((b = t.closest('[data-devis]'))) { ouvrirDevis(null, tiroir.contains(b) ? retour : b); return; }
      if (!tiroir.contains(t)) return;
      if ((b = t.closest('[data-retirer]'))) { fixer(b.getAttribute('data-retirer'), 0); tiroir.focus(); return; }
      if ((b = t.closest('[data-monter]'))) { fixer(b.getAttribute('data-monter'), +b.getAttribute('data-q')); return; }
      if ((b = t.closest('[data-pas]'))) {
        var ref = b.closest('[data-qte]').getAttribute('data-qte'), f = C.format(ref);
        fixer(ref, Math.max(0, panier[ref] + (+b.getAttribute('data-pas')) * f.lot)); return;
      }
      if (t.closest('[data-vider]')) { panier = {}; garder(); rendre(); tiroir.focus(); return; }
      if (t.closest('[data-valider]')) { valider(); return; }
      if (t.closest('[data-retour-panier]')) { rendre(); tiroir.focus(); return; }
    });
    document.addEventListener('change', function (e) {
      var q = e.target.closest && e.target.closest('.tiroir [data-qte]');
      if (!q || e.target.tagName !== 'INPUT') return;
      var ref = q.getAttribute('data-qte');
      fixer(ref, auLot(C.format(ref), e.target.value));
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (ouvert) { fermer(); return; }
        var m = $('#menu-mobile'); if (m && !m.hidden) basculerMenu(false);
        return;
      }
      if (e.key === 'Tab' && ouvert) {
        var f = focusables(ouvert); if (!f.length) return;
        var a = f[0], z = f[f.length - 1];
        if (e.shiftKey && (document.activeElement === a || document.activeElement === ouvert)) { e.preventDefault(); z.focus(); }
        else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
      }
    });

    /* menu mobile */
    var bm = $('[data-menu]'), mm = $('#menu-mobile');
    basculerMenu = function (v) {
      mm.hidden = !v; bm.setAttribute('aria-expanded', v ? 'true' : 'false'); bm.setAttribute('aria-label', v ? 'Fermer le menu' : 'Ouvrir le menu');
      if (!v) bm.focus();
    };
    if (bm) {
      bm.addEventListener('click', function () { basculerMenu(mm.hidden); });
      mm.addEventListener('click', function (e) { if (e.target.closest('a')) basculerMenu(false); });
      window.addEventListener('resize', function () { if (!mm.hidden && window.innerWidth > 1080) basculerMenu(false); });
    }
  }

  /* ---------- Code-barres ----------
     Code 39, la symbologie des étiquettes de manutention : chaque caractère s'écrit
     en neuf éléments (cinq barres, quatre espaces), dont trois larges. Le dessin
     encode vraiment le texte imprimé dessous ; un lecteur de douchette le relirait. */
  var C39 = {
    '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn',
    'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw', 'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn', 'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn',
    'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww', 'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn', 'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn',
    'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw', 'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn', '-': 'nwnnnnwnw', '.': 'wwnnnnwnn', ' ': 'nwwnnnwnn', '*': 'nwnnwnwnn'
  };
  function codeBarres(txt, o) {
    o = o || {};
    var t = '*' + String(txt).toUpperCase().replace(/[^0-9A-Z. -]/g, '') + '*', x = 0, h = o.h || 40, bars = [], i, k, w;
    for (i = 0; i < t.length; i++) {
      for (k = 0; k < 9; k++) { w = C39[t[i]][k] === 'w' ? 3 : 1; if (k % 2 === 0) bars.push('M' + x + ' 0h' + w + 'v' + h + 'h-' + w + 'z'); x += w; }
      x += 1; /* espace entre caractères */
    }
    x -= 1;
    var u = o.u || 1;
    return '<svg class="code39' + (o.cls ? ' ' + o.cls : '') + '" width="' + x * u + '" height="' + h + '" viewBox="0 0 ' + x + ' ' + h + '" preserveAspectRatio="none" shape-rendering="crispEdges" ' + (o.deco ? 'aria-hidden="true" focusable="false"' : 'role="img" aria-label="Code-barres ' + esc(String(txt)) + '"') + '><path d="' + bars.join('') + '"/></svg>';
  }
  function codesBarres(r) {
    $$('[data-code39]', r).forEach(function (n) { n.innerHTML = codeBarres(n.getAttribute('data-code39'), { h: +n.getAttribute('data-h') || 40, u: +n.getAttribute('data-u') || 1, deco: n.hasAttribute('data-deco') }); });
  }

  /* ---------- Pied de page : rubriques repliées sur téléphone ---------- */
  function rubriques() {
    var mq = window.matchMedia('(max-width: 640px)');
    $$('[data-rubrique]').forEach(function (r) {
      var b = $('button', r), l = $('ul', r);
      if (!b || !l) return;
      b.addEventListener('click', function () {
        var v = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', v ? 'true' : 'false'); r.classList.toggle('est-ouvert', v);
      });
    });
    function etat() { $$('[data-rubrique]').forEach(function (r) { if (!mq.matches) { r.classList.remove('est-ouvert'); $('button', r).setAttribute('aria-expanded', 'false'); } }); }
    if (mq.addEventListener) mq.addEventListener('change', etat);
  }

  window.Boutique = {
    $: $, $$: $$, esc: esc, ico: ico, auLot: auLot, qteHtml: qteHtml, colisage: colisage, carte: carte,
    paliersHtml: paliersHtml, pouce: pouce, ajouter: ajouter, envol: envol, lignes: lignes, totaux: totaux, francoHtml: francoHtml, ouvrirPanier: ouvrirPanier, recommander: recommander,
    ouvrirDevis: ouvrirDevis, ouvrirEchantillons: ouvrirEchantillons, annoncer: annoncer, surChangement: surChangement,
    panier: function () { return panier; }, reassort: reassort, jourCourt: jourCourt, etatStock: etatStock, codeBarres: codeBarres, ouvre: ouvre
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
