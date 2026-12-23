/* =========================================================
   « Voir ce concept à votre nom » : commun aux boutiques concept.

   Le visiteur tape le nom de sa boutique dans le bandeau noir TETU ; ce nom remplace celui
   de la démo partout : logos, titre de l’onglet, textes, libellés lus par les lecteurs
   d’écran, dessins SVG, e-mails, noms de fichiers, panier et tout ce que la boutique
   affiche ensuite. Rien n’est envoyé : le nom reste dans la session de l’onglet
   (sessionStorage) et suit le visiteur de page en page, d’une démo à l’autre.

   Chargé dans le <head>, sans defer, juste après la table de la démo
   (assets/js/table-nom.js, qui définit window.TETU_NOM) : quand un nom est déjà choisi,
   les textes sont remplacés pendant la lecture de la page, avant d’être affichés.
   Si ce script manque ou échoue, la boutique s’affiche telle quelle, sous son nom.

   La table (tout est facultatif sauf nom) :
     nom         le nom d’origine, tel qu’il s’écrit (« Cire et Sel »)
     variantes   autres graphies remplacées telles quelles : une graphie en capitales reçoit
                 le nouveau nom en capitales (« CIRE ET SEL »)
     garder      expressions où le nom est un mot courant ou un nom de produit, à ne jamais
                 toucher (« Calage papier », « Brume Ondée »)
     slugs       { 'cire-et-sel': '-' } : le nom dans les adresses e-mail, sites et fichiers,
                 réécrit en minuscules sans accents, avec ce séparateur
     codes       [ /CRAN(?=-04)/g ] : le nom dans une référence, remplacé par un code court
                 tiré du nouveau nom (« AM » pour Atelier Margaux)
     autres      [ [ /#MomentGazouille/g, function (n, outils) { … } ] ] : cas particuliers
     logos       [ { sel: '.logo__mot', forme: 'dernier' } ] : logos réécrits en entier ;
                 formes : plat, min, maj, dernier (dernier mot dans la balise d’origine,
                 <em> en général), liaison (petits mots « et », « de » en <em>),
                 fin (deux dernières lettres en <em>), engrenage (le dessin prend la place
                 du premier « o »)
     pseudos     [ { sel: '.case__box', ou: 'after', forme: 'maj' } ] : nom écrit en CSS
     attributs   attributs à traiter en plus de aria-label, title, alt, placeholder
     ajuster     sélecteurs dont le texte rétrécit s’il déborde de sa boîte (grand nom du pied)
     reduireLargeur  part maximale de la rangée que le logo peut prendre sur grand écran (≥ 1024 px)
     etirer      traits SVG horizontaux (un seul path) qui doivent suivre la largeur du nouveau nom
     reduire     sélecteurs réduits ensemble tant que la page déborde (logo de l’en-tête)
     svg         { marge: 1.15 } : place accordée à un texte SVG plus long que l’original
     sauf        sélecteurs jamais traités
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window, T = w.TETU_NOM;
  if (!T || !T.nom || !w.MutationObserver || !w.WeakMap) return;

  var CLE = 'tetu:votre-nom', MIN = 2, MAX = 40;
  var ATTRS = ['aria-label', 'aria-description', 'title', 'alt', 'placeholder'].concat(T.attributs || []);
  var SAUF = T.sauf && T.sauf.length ? ',' + T.sauf.join(',') : '';
  var EXCLU = '[data-retour-ti],[data-vn],[data-vn-fait],script,style,noscript,textarea,template' + SAUF;
  var EXCLU_ATTR = '[data-retour-ti],[data-vn],script,style,noscript,template' + SAUF;
  var APOS = T.apostrophe || '’';

  /* ---------- Le nom et ses formes ---------- */
  function lire() { try { return w.sessionStorage.getItem(CLE) || ''; } catch (e) { return ''; } }
  function ecrire(v) { try { if (v) w.sessionStorage.setItem(CLE, v); else w.sessionStorage.removeItem(CLE); } catch (e) { } }
  function valable(v) { return v.replace(/[^\p{L}\p{N}]/gu, '').length >= MIN; }
  function propre(v) {
    return String(v || '').replace(/[\u0000-\u001f\u007f<>{}\[\]\\|]/g, '').replace(/'/g, APOS).replace(/\s+/g, ' ').trim();
  }
  function maj(s) { return s.toLocaleUpperCase('fr-FR'); }
  function min(s) { return s.toLocaleLowerCase('fr-FR'); }
  function sansAccents(s) {
    return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/œ/g, 'oe').replace(/Œ/g, 'OE').replace(/æ/g, 'ae').replace(/Æ/g, 'AE');
  }
  function slug(n, sep) {
    var s = min(sansAccents(n)).replace(/&/g, ' et ').replace(/[^a-z0-9]+/g, ' ').trim();
    return s.split(' ').join(sep);
  }
  var PETITS = /^(le|la|les|l|de|du|des|d|et|en|a|au|aux|sur|sous|chez)$/i;
  function mots(n) { return sansAccents(n).replace(/[’']/g, ' ').split(/[^A-Za-z0-9]+/).filter(Boolean); }
  function code(n) {
    var m = mots(n), forts = m.filter(function (x) { return !PETITS.test(x); });
    if (!forts.length) forts = m;
    if (forts.length > 1) return maj(forts.slice(0, 4).map(function (x) { return x.charAt(0); }).join(''));
    return maj((forts[0] || 'X').slice(0, 4));
  }
  function initiale(n) {
    var m = n.replace(/[’']/g, ' ').split(/\s+/).filter(Boolean), f = m.filter(function (x) { return !PETITS.test(sansAccents(x)); });
    return maj((f[0] || m[0] || 'X').charAt(0));
  }
  function camel(n) { return mots(n).map(function (x) { return x.charAt(0).toUpperCase() + x.slice(1); }).join(''); }
  var OUTILS = { slug: slug, code: code, camel: camel, maj: maj, min: min };

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  var L = '(?<![\\p{L}\\p{N}])', R = '(?![\\p{L}\\p{N}])';
  var variantes = [T.nom].concat(T.variantes || []).sort(function (a, b) { return b.length - a.length; });
  var garder = (T.garder || []).slice().sort(function (a, b) { return b.length - a.length; });
  var slugs = T.slugs || {};
  var slugCles = Object.keys(slugs).sort(function (a, b) { return b.length - a.length; });

  var actif = '', RE = null, RE_SLUG = null, RE_TEST = null;
  function preparer(nom) {
    /* le nouveau nom, déjà écrit, n’est jamais retraité (« Calage Pro » ne devient pas « Calage Pro Pro ») */
    var deja = [nom, maj(nom), min(nom)].map(esc);
    var g = garder.map(esc);
    RE = new RegExp(
      (g.length ? '(' + L + '(?:' + g.join('|') + ')' + R + ')|' : '()') +
      '(' + L + '(?:' + deja.join('|') + ')' + R + ')|' +
      L + '((?:[dD][’\']|(?:[dD]e|[àÀ]) )?)(' + variantes.map(esc).join('|') + ')' + R, 'gu');
    RE_SLUG = slugCles.length ? new RegExp('(' + esc(slug(nom, '-')) + '|' + esc(slug(nom, '')) + ')|(?<![a-z0-9])(' + slugCles.map(esc).join('|') + ')(?![a-z0-9])', 'gu') : null;
    var tout = variantes.concat(slugCles).map(esc);
    (T.codes || []).forEach(function (r) { tout.push(r.source); });
    (T.autres || []).forEach(function (a) { tout.push(a[0].source); });
    RE_TEST = new RegExp(tout.join('|'), 'u');
  }
  function forme(v, nom) {
    if (v === maj(v) && v !== min(v)) return maj(nom);
    if (v === min(v) && v !== maj(v)) return min(nom);
    return nom;
  }
  var ART = /^(les|le|la|l[’'])\s*/i;
  function voyelle(s) { return /^[aeiouyhàâäéèêëîïôöùûüœæ]/i.test(s); }
  function remplacer(s) {
    if (!RE_TEST.test(s)) return s;
    var nom = actif;
    (T.autres || []).forEach(function (a) { a[0].lastIndex = 0; s = s.replace(a[0], function () { return a[1](nom, OUTILS); }); });
    (T.codes || []).forEach(function (r) { r.lastIndex = 0; s = s.replace(r, function () { return code(nom); }); });
    if (RE_SLUG) s = s.replace(RE_SLUG, function (tout, fait, cle) { return fait ? tout : slug(nom, slugs[cle]); });
    return s.replace(RE, function (tout, g, fait, avant, v, pos, chaine) {
      if (g || fait) return tout;
      var n = forme(v, nom), a = n.match(ART), reste = a ? n.slice(a[0].length) : n;
      /* « Atelier Ysaure » + « Atelier Margaux » : un seul « Atelier » */
      var prec = chaine.slice(0, pos).match(/([\p{L}]+)[\s ]$/u), premier = n.split(' ')[0];
      if (!avant && prec && n.indexOf(' ') > 0 && min(prec[1]) === min(premier)) return n.slice(premier.length + 1);
      if (!avant) return n;
      var D = avant.charAt(0) === 'D' || avant.charAt(0) === 'À';
      if (/^[àÀ] $/.test(avant)) {
        if (a && /^les/i.test(a[0])) return (D ? 'Aux ' : 'aux ') + reste;
        if (a && /^le\s/i.test(a[0])) return (D ? 'Au ' : 'au ') + reste;
        return avant + n;
      }
      if (a && /^les/i.test(a[0])) return (D ? 'Des ' : 'des ') + reste;
      if (a && /^le\s/i.test(a[0])) return (D ? 'Du ' : 'du ') + reste;
      if (!a && voyelle(n)) return (D ? 'D' : 'd') + APOS + n;
      return (D ? 'De ' : 'de ') + n;
    });
  }

  /* ---------- Parcours du document ---------- */
  var ecritT = new WeakMap(), ecritA = new WeakMap(), svgTextes = new Set();
  function horsChamp(n) {
    var p = n.nodeType === 1 ? n : n.parentNode;
    return !p || p.nodeType !== 1 || !!p.closest(n.nodeType === 1 ? EXCLU_ATTR : EXCLU);
  }
  function traiterTexte(t) {
    var v = t.nodeValue;
    if (!v || ecritT.get(t) === v || horsChamp(t)) return;
    var n = remplacer(v);
    if (n === v) return;
    t.nodeValue = n;
    ecritT.set(t, n);
    var p = t.parentNode, tx = p && p.closest && p.closest('text');
    if (tx && tx.ownerSVGElement) { if (!tx.hasAttribute('data-vn-orig')) tx.setAttribute('data-vn-orig', remplacerInverse(tx, t, v)); svgTextes.add(tx); }
  }
  /* le texte SVG d’origine, pour mesurer la place qu’il prenait */
  function remplacerInverse(tx, t, v) {
    var s = '';
    tx.childNodes.forEach(function walk(c) {
      if (c === t) s += v; else if (c.nodeType === 3) s += c.nodeValue; else c.childNodes.forEach(walk);
    });
    return s;
  }
  function traiterAttributs(el) {
    if (horsChamp(el)) return;
    var deja = ecritA.get(el);
    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a);
      if (!v || (deja && deja[a] === v)) return;
      var n = remplacer(v);
      if (n === v) return;
      el.setAttribute(a, n);
      if (!deja) ecritA.set(el, (deja = {}));
      deja[a] = n;
    });
    if (RE_SLUG && el.tagName === 'A') {
      var h = el.getAttribute('href');
      if (h && /^mailto:/i.test(h) && !(deja && deja.href === h)) {
        var nh = remplacer(h);
        if (nh !== h) { el.setAttribute('href', nh); if (!deja) ecritA.set(el, (deja = {})); deja.href = nh; }
      }
    }
  }
  function parcourir(racine) {
    if (racine.nodeType === 3) { traiterTexte(racine); return; }
    if (racine.nodeType !== 1) return;
    traiterAttributs(racine);
    var it = d.createTreeWalker(racine, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null), n;
    while ((n = it.nextNode())) { if (n.nodeType === 3) traiterTexte(n); else traiterAttributs(n); }
  }

  /* ---------- Logos réécrits en entier ---------- */
  var LIAISON = /^(et|&|de|du|des|d’|la|le|les|l’|en|à|au|aux|sur|sous|chez)$/i;
  function balise(el) {
    var e = Array.prototype.find.call(el.children, function (c) { return c.tagName.toLowerCase() !== 'svg'; });
    return e ? e.tagName.toLowerCase() : 'em';
  }
  function ajouterTexte(el, s) { if (s) el.appendChild(d.createTextNode(s)); }
  function ajouterAccent(el, tag, s) { var e = d.createElement(tag); e.textContent = s; el.appendChild(e); }
  function construireLogo(el, f) {
    var nom = actif, tag = balise(el);
    var dessins = Array.prototype.filter.call(el.children, function (c) { return c.tagName.toLowerCase() === 'svg'; });
    var aria = Array.prototype.some.call(el.children, function (c) { return c.getAttribute('aria-hidden') === 'true' && c.tagName.toLowerCase() !== 'svg'; });
    while (el.firstChild) el.removeChild(el.firstChild);
    if (f === 'min') nom = min(nom); else if (f === 'maj') nom = maj(nom);
    if (f === 'dernier') {
      var a = nom.match(ART), i = nom.lastIndexOf(' ');
      if (a && a[0].length < nom.length) { ajouterTexte(el, nom.slice(0, a[0].length)); ajouterAccent(el, tag, nom.slice(a[0].length)); }
      else if (i > 0) { ajouterTexte(el, nom.slice(0, i + 1)); ajouterAccent(el, tag, nom.slice(i + 1)); }
      else ajouterTexte(el, nom);
    } else if (f === 'liaison') {
      nom.split(/(\s+)/).forEach(function (m) { if (LIAISON.test(m)) ajouterAccent(el, tag, m); else ajouterTexte(el, m); });
    } else if (f === 'fin') {
      if (nom.replace(/\s/g, '').length > 3 && /\p{L}{2}$/u.test(nom)) { ajouterTexte(el, nom.slice(0, -2)); ajouterAccent(el, tag, nom.slice(-2)); }
      else ajouterTexte(el, nom);
    } else if (f === 'engrenage' && dessins.length) {
      /* le pignon dessiné prend la place du premier « o » du nom ; sinon il précède le nom */
      /* un seul bloc de texte : le dessin suit le mot quand le nom passe à la ligne */
      var k = nom.search(/[oO]/), bloc = d.createElement('span');
      bloc.className = 'vn-engrenage';
      if (aria) bloc.setAttribute('aria-hidden', 'true');
      if (k >= 0) { ajouterTexte(bloc, nom.slice(0, k)); bloc.appendChild(dessins[0]); ajouterTexte(bloc, nom.slice(k + 1)); }
      else { bloc.appendChild(dessins[0]); ajouterTexte(bloc, '\u00a0' + nom); }
      el.appendChild(bloc);
      dessins = [];
    } else ajouterTexte(el, nom);
    dessins.forEach(function (g) { el.insertBefore(g, el.firstChild); });
    el.setAttribute('data-vn-fait', '');
    el.classList.add('vn-mot');
  }
  /* un logo n’est réécrit qu’une fois entièrement lu par le navigateur */
  function lu(el) { for (var n = el; n && n !== d.documentElement; n = n.parentNode) if (n.nextSibling) return true; return false; }
  function logos(tous) {
    (T.logos || []).forEach(function (l) {
      Array.prototype.forEach.call(d.querySelectorAll(l.sel), function (el) {
        if (el.hasAttribute('data-vn-fait') || el.closest('[data-retour-ti],[data-vn]')) return;
        if (tous || lu(el)) construireLogo(el, l.forme || 'plat');
      });
    });
    /* un monogramme dessiné (le « N » de Nord) devient l’initiale du nouveau nom */
    (T.monogrammes || []).forEach(function (m) {
      Array.prototype.forEach.call(d.querySelectorAll(m.sel), function (el) {
        if (!(tous || lu(el)) || !el.parentNode) return;
        var t = d.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('x', m.x); t.setAttribute('y', m.y); t.setAttribute('text-anchor', 'middle');
        t.setAttribute('font-size', m.taille);
        Object.keys(m.attrs || {}).forEach(function (k) { t.setAttribute(k, m.attrs[k]); });
        t.setAttribute('data-vn-fait', '');
        t.textContent = initiale(actif);
        el.parentNode.replaceChild(t, el);
      });
    });
    (T.pseudos || []).forEach(function (p) {
      Array.prototype.forEach.call(d.querySelectorAll(p.sel), function (el) {
        var v = p.forme === 'maj' ? maj(actif) : p.forme === 'min' ? min(actif) : actif;
        el.setAttribute(p.ou === 'before' ? 'data-vn-avant' : 'data-vn-apres', v);
      });
    });
  }

  /* ---------- Tailles : le nouveau nom tient dans la place prévue ---------- */
  var tailles = new WeakMap();
  function remettre(el) {
    if (!tailles.has(el)) tailles.set(el, el.style.fontSize);
    el.style.fontSize = tailles.get(el);
  }
  function largeurTexte(el) { var r = d.createRange(); r.selectNodeContents(el); return r.getBoundingClientRect().width; }
  /* nombre de lignes occupées par un texte */
  function lignes(el) {
    var r = d.createRange(); r.selectNodeContents(el);
    var rs = Array.prototype.filter.call(r.getClientRects(), function (x) { return x.width > 1; });
    if (!rs.length) return 0;
    var fs = parseFloat(w.getComputedStyle(el).fontSize) * 0.6, n = 1, haut = rs[0].top;
    rs.forEach(function (x) { if (x.top > haut + fs) { n++; haut = x.top; } });
    return n;
  }
  function tous(sel) { return sel && sel.length ? Array.prototype.slice.call(d.querySelectorAll(sel.join(','))) : []; }
  function deborde(liste) {
    var h = d.documentElement;
    return h.scrollWidth > h.clientWidth || liste.some(function (el) { return el.clientWidth > 0 && largeurTexte(el) > el.clientWidth + 1; });
  }
  function ajusterSvg() {
    var marge = (T.svg && T.svg.marge) || 1.15;
    svgTextes.forEach(function (tx) {
      if (!tx.isConnected) return;
      /* texte autour d’un cachet : la longueur est imposée (textLength) ; si le nouveau nom ne tient
         plus sans serrer les lettres, la taille baisse un peu */
      var tp = tx.querySelector('textPath');
      if (tp) {
        var lg = parseFloat(tp.getAttribute('data-vn-lg') || tp.getAttribute('textLength'));
        if (!lg) return;
        if (!tp.hasAttribute('data-vn-lg')) tp.setAttribute('data-vn-lg', lg);
        if (!tx.hasAttribute('data-vn-fs')) tx.setAttribute('data-vn-fs', tx.style.fontSize || '');
        tx.style.fontSize = tx.getAttribute('data-vn-fs');
        tp.removeAttribute('textLength');
        var nat = tp.getComputedTextLength();
        tp.setAttribute('textLength', lg);
        obs.takeRecords();
        if (nat > lg * 0.98) tx.style.fontSize = (parseFloat(w.getComputedStyle(tx).fontSize) * Math.max(0.55, lg * 0.97 / nat)).toFixed(2) + 'px';
        return;
      }
      if (!tx.hasAttribute('data-vn-fs')) tx.setAttribute('data-vn-fs', tx.style.fontSize || '');
      tx.style.fontSize = tx.getAttribute('data-vn-fs');
      tx.removeAttribute('textLength'); tx.removeAttribute('lengthAdjust');
      var neuf = tx.getComputedTextLength();
      if (!neuf) return;
      /* la place de l’original : on le remet un instant pour le mesurer */
      var garde = [], it = d.createTreeWalker(tx, NodeFilter.SHOW_TEXT), t;
      while ((t = it.nextNode())) garde.push([t, t.nodeValue]);
      if (!garde.length) return;
      garde.forEach(function (g, i) { g[0].nodeValue = i ? '' : tx.getAttribute('data-vn-orig'); });
      var vieux = tx.getComputedTextLength();
      garde.forEach(function (g) { g[0].nodeValue = g[1]; });
      obs.takeRecords();
      var place = vieux * marge;
      if (neuf <= place) return;
      var fs = parseFloat(w.getComputedStyle(tx).fontSize), r = Math.max(0.52, place / neuf);
      tx.style.fontSize = (fs * r).toFixed(2) + 'px';
      var apres = tx.getComputedTextLength();
      if (apres > place + 0.5) { tx.setAttribute('textLength', place.toFixed(1)); tx.setAttribute('lengthAdjust', 'spacingAndGlyphs'); }
    });
  }
  /* les éléments d’une rangée (logo, panier, menu) restent-ils sur une seule ligne ? */
  function enLigne(c) {
    var k = Array.prototype.filter.call(c.children, function (x) {
      var cs = w.getComputedStyle(x), r = x.getBoundingClientRect();
      return r.width > 0 && r.height > 0 && cs.position !== 'absolute' && cs.position !== 'fixed';
    }).map(function (x) { return x.getBoundingClientRect(); });
    if (k.length < 2) return true;
    var bas = Math.min.apply(null, k.map(function (r) { return r.bottom; })), haut = Math.max.apply(null, k.map(function (r) { return r.top; }));
    return haut < bas - 1;
  }
  function rangee(el) {
    var item = el.closest(T.ligneItem || 'a') || el, c = T.ligne ? el.closest(T.ligne) : item.parentElement;
    return c ? { item: item, c: c, el: el } : null;
  }
  function ajuster() {
    var R = tous(T.reduire), A = tous(T.ajuster), G = R.map(rangee).filter(Boolean);
    /* une transition sur la taille du logo fausserait les mesures : coupée le temps du calcul */
    var anims = R.concat(A).map(function (el) { var v = el.style.transition; el.style.transition = 'none'; return [el, v]; });
    R.concat(A).forEach(remettre);
    G.forEach(function (g) { g.item.style.maxWidth = g.item.getAttribute('data-vn-mw') || ''; });
    R.forEach(function (el) { el.style.whiteSpace = el.getAttribute('data-vn-ws') || ''; });
    if (actif) {
      /* le logo de l’en-tête rétrécit tant qu’il déborde, passe à la ligne ou pousse le panier
         sur une deuxième ligne, sans descendre sous 60 % de sa taille */
      var base = R.map(function (el) { return parseFloat(w.getComputedStyle(el).fontSize); }), maxL = T.reduireLignes || 1;
      var part = T.reduireLargeur && d.documentElement.clientWidth >= 1024 ? T.reduireLargeur : 0;
      var gene = function () {
        return deborde(R) || R.some(function (el) { return lignes(el) > maxL; }) || G.some(function (g) { return !enLigne(g.c); }) ||
          (part > 0 && G.some(function (g) { return largeurTexte(g.el) > g.c.clientWidth * part; }));
      };
      for (var i = 0; i < 22 && gene(); i++) {
        var fini = true;
        R.forEach(function (el, k) {
          var t = parseFloat(w.getComputedStyle(el).fontSize);
          if (t > base[k] * (T.reduireMin || 0.6) && t > 10) { el.style.fontSize = (t * 0.94).toFixed(2) + 'px'; fini = false; }
        });
        if (fini) break;
      }
      /* toujours trop long : le logo passe sur deux lignes, dans la place que lui laissent ses voisins */
      var pageDeborde = d.documentElement.scrollWidth > d.documentElement.clientWidth;
      G.forEach(function (g) {
        var casse = !enLigne(g.c);
        if (!casse && !pageDeborde) return;
        if (!g.el.hasAttribute('data-vn-ws')) g.el.setAttribute('data-vn-ws', g.el.style.whiteSpace || '');
        g.el.style.whiteSpace = 'normal';
        /* la rangée elle-même sort de l’écran (panier ou menu poussés hors champ) : même traitement */
        var W = d.documentElement.clientWidth, sort = g.c.scrollWidth > g.c.clientWidth ||
          Array.prototype.some.call(g.c.children, function (x) { return x.getBoundingClientRect().right > W + 0.5; });
        if (!casse && !sort) return;
        var cs = w.getComputedStyle(g.c), place = g.c.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
        var gap = parseFloat(cs.columnGap) || 0, n = 0;
        Array.prototype.forEach.call(g.c.children, function (x) {
          if (x === g.item) return;
          var r = x.getBoundingClientRect(), xs = w.getComputedStyle(x);
          if (!r.width || xs.position === 'absolute' || xs.position === 'fixed') return;
          place -= r.width + parseFloat(xs.marginLeft) + parseFloat(xs.marginRight); n++;
        });
        place -= gap * n + 4;
        if (!g.item.hasAttribute('data-vn-mw')) g.item.setAttribute('data-vn-mw', g.item.style.maxWidth || '');
        if (!g.el.hasAttribute('data-vn-ws')) g.el.setAttribute('data-vn-ws', g.el.style.whiteSpace || '');
        g.item.style.maxWidth = Math.max(80, Math.floor(place)) + 'px';
        g.el.style.whiteSpace = 'normal';
      });
      /* les grands noms (pied de page, titres) rétrécissent jusqu’à tenir dans leur bloc et dans l’écran */
      /* un trait dessiné sous le nom (fil pointillé) reprend toute la largeur du nouveau nom,
         sans étirer ses pointillés */
      tous(T.etirer).forEach(function (sv) {
        var r = sv.getBoundingClientRect(), p = sv.querySelector('path'), vb = sv.viewBox && sv.viewBox.baseVal;
        if (!r.width || !r.height || !p || !vb || !vb.height) return;
        var lg = Math.round(vb.height * r.width / r.height);
        sv.setAttribute('viewBox', '0 0 ' + lg + ' ' + vb.height);
        p.setAttribute('d', 'M2 ' + vb.height / 2 + 'h' + (lg - 4));
      });
      A.forEach(function (el) {
        var bloc = el.parentElement;
        while (bloc && /^inline|^contents/.test(w.getComputedStyle(bloc).display)) bloc = bloc.parentElement;
        if (!bloc) return;
        for (var n = 0; n < 30; n++) {
          var cs = w.getComputedStyle(bloc), rb = bloc.getBoundingClientRect();
          var g = Math.max(rb.left + parseFloat(cs.paddingLeft), 0), dr = Math.min(rb.right - parseFloat(cs.paddingRight), d.documentElement.clientWidth);
          var r = d.createRange(); r.selectNodeContents(el);
          var rt = r.getBoundingClientRect();
          if (!rt.width || (rt.right <= dr + 1 && rt.left >= g - 1)) break;
          var t = parseFloat(w.getComputedStyle(el).fontSize);
          if (t <= 10) break;
          el.style.fontSize = Math.max(10, t * Math.max(0.6, Math.min(0.96, (dr - g) / rt.width))).toFixed(2) + 'px';
        }
      });
      ajusterSvg();
    }
    d.documentElement.getBoundingClientRect();
    anims.forEach(function (x) { x[0].style.transition = x[1]; });
  }
  var attente = 0;
  function ajusterBientot() { w.clearTimeout(attente); attente = w.setTimeout(ajuster, 120); }

  /* ---------- Ce que la boutique écrit ensuite reçoit aussi le nom ---------- */
  var obs = new MutationObserver(function (muts) {
    if (!actif) return;
    var svgAvant = svgTextes.size;
    logos(false);
    muts.forEach(function (m) {
      if (m.type === 'characterData') traiterTexte(m.target);
      else if (m.type === 'attributes') traiterAttributs(m.target);
      else Array.prototype.forEach.call(m.addedNodes, parcourir);
    });
    if (d.readyState !== 'loading' && svgTextes.size !== svgAvant) ajusterBientot();
  });
  function observer() {
    obs.observe(d.documentElement, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS.concat(['href']) });
  }

  function appliquer(nom, premiere) {
    actif = nom;
    preparer(nom);
    /* une icône d’onglet qui porte une lettre (le N de Nord) prend l’initiale du nouveau nom */
    if (T.favicon) Array.prototype.forEach.call(d.querySelectorAll('link[rel~="icon"]'), function (l) {
      var lettre = initiale(nom).replace(/[&<>"]/g, '');
      l.href = 'data:image/svg+xml,' + encodeURIComponent(T.favicon.replace('{L}', lettre));
    });
    d.documentElement.classList.add('vn-on');
    observer();
    if (premiere) { parcourir(d.documentElement); return; }
    logos(true);
    parcourir(d.documentElement);
    ajuster();
  }

  /* ---------- Le panneau, dans le bandeau TETU ---------- */
  var ui = {};
  var ICONE = '<svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="M2.5 8.6 8.4 2.7h4.9v4.9l-5.9 5.9z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"/><circle cx="10.9" cy="5.1" r="1.1" fill="currentColor"/></svg>';
  function dire(t) { ui.annonce.textContent = ''; w.setTimeout(function () { ui.annonce.textContent = t; }, 40); }
  function etat() {
    ui.libelle.innerHTML = actif ? '<span class="vn-pc">À votre nom\u00a0:</span>' : '<span class="vn-pc">Voir ce concept à votre nom</span><span class="vn-tel">À votre nom</span>'; /* textes fixes : jamais le nom saisi ici */
    ui.nomBandeau.textContent = actif ? actif : '';
    ui.nomBandeau.hidden = !actif;
    ui.retour.hidden = !actif;
    ui.ouvrir.classList.toggle('is-on', !!actif);
  }
  function placer() {
    if (ui.panneau.hidden) return;
    var b = ui.bandeau.getBoundingClientRect(), o = ui.ouvrir.getBoundingClientRect(), large = d.documentElement.clientWidth;
    var l = large < 640 ? 12 : Math.max(12, Math.min(o.left, large - ui.panneau.offsetWidth - 12));
    ui.panneau.style.top = Math.round(b.bottom + w.pageYOffset) + 'px';
    ui.panneau.style.left = Math.round(l + w.pageXOffset) + 'px';
  }
  function ouvrir() {
    ui.panneau.hidden = false;
    ui.ouvrir.setAttribute('aria-expanded', 'true');
    placer();
    ui.panneau.classList.remove('is-in');
    void ui.panneau.offsetWidth;
    ui.panneau.classList.add('is-in');
    ui.champ.value = actif;
    ui.msg.textContent = '';
    ui.champ.focus();
    if (actif) ui.champ.select();
  }
  function fermer(rendre) {
    if (ui.panneau.hidden) return;
    ui.panneau.hidden = true;
    ui.ouvrir.setAttribute('aria-expanded', 'false');
    if (rendre) ui.ouvrir.focus();
  }
  function construire() {
    var bandeau = d.querySelector('[data-retour-ti]');
    if (!bandeau || ui.ouvrir) return;
    ui.bandeau = bandeau;
    bandeau.classList.add('vn-bandeau');
    var b = d.createElement('button');
    b.type = 'button'; b.className = 'vn-ouvrir';
    b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'vn-panneau');
    b.innerHTML = ICONE + '<span class="vn-ouvrir__t"><span class="vn-ouvrir__l"></span><b class="vn-ouvrir__n"></b></span>';
    bandeau.appendChild(b);
    ui.ouvrir = b; ui.libelle = b.querySelector('.vn-ouvrir__l'); ui.nomBandeau = b.querySelector('.vn-ouvrir__n');

    var p = d.createElement('div');
    p.id = 'vn-panneau'; p.className = 'vn-panneau'; p.hidden = true;
    p.setAttribute('data-vn', ''); p.setAttribute('role', 'dialog'); p.setAttribute('aria-labelledby', 'vn-titre');
    p.innerHTML =
      '<form class="vn-f" novalidate>'
      + '<p class="vn-titre" id="vn-titre">Ce concept, à votre nom</p>'
      + '<p class="vn-txt">Tapez le nom de votre boutique&nbsp;: il remplace <span class="vn-orig"></span> partout, du logo aux mentions légales, et vous suit de page en page.</p>'
      + '<label class="vn-label" for="vn-champ">Nom de votre boutique</label>'
      + '<div class="vn-ligne"><input class="vn-champ" id="vn-champ" name="nom" type="text" minlength="' + MIN + '" maxlength="' + MAX + '" autocomplete="organization" autocapitalize="words" spellcheck="false" placeholder="Atelier Margaux" aria-describedby="vn-msg vn-aide">'
      + '<button class="vn-ok" type="submit">Appliquer</button></div>'
      + '<p class="vn-msg" id="vn-msg" aria-live="polite"></p>'
      + '<p class="vn-aide" id="vn-aide">Rien n’est envoyé&nbsp;: le nom reste dans cet onglet, le temps de la visite.</p>'
      + '<button class="vn-retour" type="button" hidden>Revenir au nom d’origine, <span class="vn-orig2"></span></button>'
      + '</form>'
      + '<button class="vn-fermer" type="button" aria-label="Fermer"><svg viewBox="0 0 16 16" aria-hidden="true" focusable="false"><path d="m4 4 8 8M12 4l-8 8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></button>'
      + '<p class="vn-annonce" role="status"></p>';
    d.body.appendChild(p);
    ui.panneau = p; ui.champ = p.querySelector('.vn-champ'); ui.msg = p.querySelector('.vn-msg');
    ui.retour = p.querySelector('.vn-retour'); ui.annonce = p.querySelector('.vn-annonce');
    p.querySelector('.vn-orig').textContent = '« ' + T.nom + ' »';
    p.querySelector('.vn-orig2').textContent = T.nom;

    b.addEventListener('click', function () { if (p.hidden) ouvrir(); else fermer(false); });
    p.querySelector('.vn-fermer').addEventListener('click', function () { fermer(true); });
    p.querySelector('form').addEventListener('submit', function (e) {
      e.preventDefault();
      var v = propre(ui.champ.value);
      if (!valable(v)) { ui.msg.textContent = 'Écrivez un nom d’au moins deux lettres.'; ui.champ.focus(); return; }
      if (v.length > MAX) v = v.slice(0, MAX).trim();
      if (v === actif) { fermer(true); return; }
      ecrire(v);
      if (actif) { w.location.reload(); return; }   /* changer de nom : la page repart de l’original */
      appliquer(v, false);
      etat();
      fermer(true);
      flash();
      dire('La boutique s’appelle maintenant ' + v + '.');
    });
    ui.retour.addEventListener('click', function () { ecrire(''); w.location.reload(); });
    d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !p.hidden) fermer(true); });
    d.addEventListener('pointerdown', function (e) { if (!p.hidden && !p.contains(e.target) && !b.contains(e.target)) fermer(false); });
    w.addEventListener('resize', function () { placer(); ajusterBientot(); }, { passive: true });
    /* un menu ou un tiroir qui s’ouvre montre un logo jusque-là caché : on le remet à sa taille */
    d.addEventListener('click', function () { if (actif) w.setTimeout(ajuster, 380); }, true);
    etat();
  }
  /* un léger fondu sur les logos quand le nom arrive */
  function flash() {
    if (w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    Array.prototype.forEach.call(d.querySelectorAll('.vn-mot'), function (el) {
      el.classList.remove('vn-arrive'); void el.offsetWidth; el.classList.add('vn-arrive');
    });
  }

  /* ---------- Départ ---------- */
  var garde = propre(lire()).slice(0, MAX);
  if (valable(garde)) appliquer(garde, true);
  function pret() {
    if (actif) { logos(true); parcourir(d.documentElement); }
    construire();
    if (actif) ajuster();
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', pret); else pret();
  w.addEventListener('load', function () { if (actif) ajuster(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { if (actif) ajuster(); });
  w.addEventListener('pageshow', function (e) { if (e.persisted && propre(lire()) !== actif) w.location.reload(); });
})();
