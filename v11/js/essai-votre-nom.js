/* =========================================================
   Essai F10 (22/12) : « Essayez ce modèle avec votre nom ».
   Chargé seulement par boutiques/<concept>/essai-votre-nom.html. Les pages des concepts ne changent pas.

   Sous le bandeau noir « Concept réalisé par TETU Industries », un petit champ : le nom tapé
   remplace celui de la boutique (logo texte, titre de l'onglet, mentions visibles, libellés lus
   par les lecteurs d'écran). Rien n'est envoyé : le nom reste dans la session de l'onglet
   (sessionStorage), il disparaît à sa fermeture ou avec « Revenir à … ». Les images ne changent pas.

   Réglage par page, sur la balise <script> :
   data-nom        le nom d'origine, tel qu'il s'écrit (« Brûlerie Nord »)
   data-variantes  autres graphies à remplacer, séparées par | (« BRÛLERIE NORD|La Brûlerie Nord »)
                   une graphie tout en capitales reçoit le nouveau nom en capitales ;
                   une graphie qui commence par « La », « Le » ou « L’ » est remplacée par le nom seul
   data-logos      sélecteurs des logos texte, réécrits en entier (le dessin SVG à côté reste)
   data-ajuster    sélecteurs dont la taille de texte se réduit si le nom déborde de leur boîte (grand nom du pied de page)
   data-reduire    sélecteurs réduits ensemble tant que la page déborde en largeur (logo de l'en-tête sur téléphone)
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window;
  var moi = d.currentScript || d.querySelector('script[data-nom]');
  if (!moi) return;
  var NOM = moi.getAttribute('data-nom') || '';
  var VARIANTES = [NOM].concat((moi.getAttribute('data-variantes') || '').split('|').filter(Boolean));
  var LOGOS = moi.getAttribute('data-logos') || '';
  var AJUSTER = moi.getAttribute('data-ajuster') || '';
  var REDUIRE = moi.getAttribute('data-reduire') || '';
  var CLE = 'ti-essai-nom';
  var MAX = 28;
  var ATTRS = ['aria-label', 'title', 'alt', 'placeholder'];

  function esc(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }
  /* les plus longues d'abord : « La Brûlerie Nord » avant « Brûlerie Nord » */
  VARIANTES.sort(function (a, b) { return b.length - a.length; });
  var RE = new RegExp('(\\b[dD][’\'])?(' + VARIANTES.map(esc).join('|') + ')(?![\\wÀ-ÿ])', 'g');

  function majuscules(s) { return s === s.toLocaleUpperCase('fr-FR') && s !== s.toLocaleLowerCase('fr-FR'); }
  function voyelle(s) { return /^[aeiouyhàâäéèêëîïôöùûüœæ]/i.test(s); }
  function remplacer(texte, nouveau) {
    return texte.replace(RE, function (tout, elision, v) {
      var n = majuscules(v) ? nouveau.toLocaleUpperCase('fr-FR') : nouveau;
      /* « d’Ouvrée » devient « de Lune » ou « d’Atelier Lune » */
      if (elision) {
        var d0 = elision.charAt(0);
        if (/^les\s/i.test(n)) return (d0 === 'D' ? 'Des ' : 'des ') + n.slice(4);   /* de Les Ateliers : des Ateliers */
        if (/^le\s/i.test(n)) return (d0 === 'D' ? 'Du ' : 'du ') + n.slice(3);      /* de Le Comptoir : du Comptoir */
        return (voyelle(n) ? elision : d0 + 'e ') + n;
      }
      return n;
    });
  }

  /* ---------- Ce qui est remplacé, et comment le remettre ---------- */
  var journal = [];           /* { type, cible, avant } pour revenir à l'origine */
  var actif = '';
  var ui = null;
  /* ce que le script a lui-même écrit : jamais retraité (sinon « Ysaure Paris » deviendrait « Ysaure Paris Paris ») */
  var ecritT = new WeakMap(), ecritA = new WeakMap();

  function horsChamp(n) {
    var p = n.nodeType === 1 ? n : n.parentNode;
    return !p || !!(p.closest && p.closest('[data-retour-ti],[data-vn-ui],.vn-mot,script,style,noscript,textarea,[contenteditable]'));
  }
  function traiterTexte(t) {
    if (horsChamp(t) || ecritT.get(t) === t.nodeValue) return;
    RE.lastIndex = 0;
    if (!RE.test(t.nodeValue)) return;
    RE.lastIndex = 0;
    journal.push({ type: 'texte', cible: t, avant: t.nodeValue });
    t.nodeValue = remplacer(t.nodeValue, actif);
    ecritT.set(t, t.nodeValue);
  }
  function traiterAttributs(el) {
    if (horsChamp(el)) return;
    ATTRS.forEach(function (a) {
      var v = el.getAttribute(a);
      var deja = ecritA.get(el);
      if (!v || (deja && deja[a] === v)) return;
      RE.lastIndex = 0;
      if (!RE.test(v)) return;
      RE.lastIndex = 0;
      journal.push({ type: 'attr', cible: el, nom: a, avant: v });
      el.setAttribute(a, remplacer(v, actif));
      if (!deja) ecritA.set(el, (deja = {}));
      deja[a] = el.getAttribute(a);
    });
  }
  function parcourir(racine) {
    if (racine.nodeType === 3) { traiterTexte(racine); return; }
    if (racine.nodeType !== 1) return;
    traiterAttributs(racine);
    var it = d.createTreeWalker(racine, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT, null), n;
    while ((n = it.nextNode())) {
      if (n.nodeType === 3) traiterTexte(n); else traiterAttributs(n);
    }
  }
  function logos() {
    if (!LOGOS) return;
    Array.prototype.forEach.call(d.querySelectorAll(LOGOS), function (el) {
      if (horsChamp(el)) return;
      journal.push({ type: 'html', cible: el, avant: el.innerHTML });
      /* on garde le dessin (svg), on remplace le texte */
      var garde = Array.prototype.filter.call(el.childNodes, function (c) { return c.nodeType === 1 && c.tagName.toLowerCase() === 'svg'; });
      var avantTexte = el.firstChild && garde.length && el.firstChild === garde[0];
      el.textContent = '';
      if (avantTexte) garde.forEach(function (g) { el.appendChild(g); });
      var s = d.createElement('span');
      s.className = 'vn-mot';
      s.textContent = actif;
      el.appendChild(s);
      if (!avantTexte) garde.forEach(function (g) { el.appendChild(g); });
    });
  }
  /* Les textes trop longs pour leur place : on réduit la taille jusqu'à ce qu'ils tiennent.
     La taille d'origine écrite dans la page (style="font-size:30px") est gardée et rendue au retour. */
  var tailles = new WeakMap();
  function remettre(el) {
    /* sans transition pendant la mesure : sinon on lirait la taille d'avant */
    el.classList.toggle('vn-fit', !!actif);
    if (!tailles.has(el)) tailles.set(el, el.style.fontSize);
    el.style.fontSize = tailles.get(el);
  }
  /* largeur réelle du texte, même centré et débordant des deux côtés */
  function largeurTexte(el) {
    var r = d.createRange();
    r.selectNodeContents(el);
    return r.getBoundingClientRect().width;
  }
  function deborde(liste) {
    var h = d.documentElement;
    return h.scrollWidth > h.clientWidth + 1 || liste.some(function (el) { return el.clientWidth > 0 && largeurTexte(el) > el.clientWidth + 1; });
  }
  function ajuster() {
    var R = REDUIRE ? Array.prototype.slice.call(d.querySelectorAll(REDUIRE)) : [];
    R.forEach(remettre);
    if (actif) for (var i = 0; i < 18 && deborde(R); i++) R.forEach(function (el) {
      el.style.fontSize = Math.max(10, parseFloat(w.getComputedStyle(el).fontSize) * 0.92) + 'px';
    });
    if (!AJUSTER) return;
    Array.prototype.forEach.call(d.querySelectorAll(AJUSTER), function (el) {
      remettre(el);
      if (!actif) return;
      /* la place visible : la boîte, son parent (souvent en overflow hidden), et l'écran */
      var dispo = Math.min(el.clientWidth, (el.parentNode && el.parentNode.clientWidth) || 1e5, d.documentElement.clientWidth), besoin = largeurTexte(el);
      if (besoin > dispo + 1 && dispo > 0) {
        var t = parseFloat(w.getComputedStyle(el).fontSize);
        el.style.fontSize = Math.max(10, Math.floor(t * dispo / besoin * 0.96)) + 'px';
      }
    });
  }
  var titreAvant = d.title;
  function appliquer(nom) {
    revenir(true);
    actif = nom;
    d.documentElement.classList.add('vn-on');
    logos();
    parcourir(d.body);
    d.title = remplacer(titreAvant, nom);
    ajuster();
  }
  function revenir(silence) {
    for (var i = journal.length - 1; i >= 0; i--) {
      var j = journal[i];
      if (j.type === 'texte') j.cible.nodeValue = j.avant;
      else if (j.type === 'attr') j.cible.setAttribute(j.nom, j.avant);
      else j.cible.innerHTML = j.avant;
    }
    journal = [];
    actif = '';
    d.title = titreAvant;
    d.documentElement.classList.remove('vn-on');
    ajuster();
    if (!silence) try { w.sessionStorage.removeItem(CLE); } catch (e) { }
  }

  /* Ce que la boutique ajoute ensuite (panier, fenêtres, listes calculées) reçoit aussi le nom */
  if ('MutationObserver' in w) {
    new MutationObserver(function (muts) {
      if (!actif) return;
      muts.forEach(function (m) {
        if (m.type === 'characterData') { traiterTexte(m.target); return; }
        if (m.type === 'attributes') { traiterAttributs(m.target); return; }
        Array.prototype.forEach.call(m.addedNodes, function (n) { if (!horsChamp(n)) parcourir(n); });
      });
    }).observe(d.body, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ATTRS });
  }
  var attente;
  w.addEventListener('resize', function () { w.clearTimeout(attente); attente = w.setTimeout(ajuster, 120); }, { passive: true });

  /* ---------- Le champ, sous le bandeau TETU ---------- */
  function construire() {
    ui = d.createElement('div');
    ui.className = 'vn';
    ui.setAttribute('data-vn-ui', '');
    ui.innerHTML =
      '<form class="vn-f" novalidate>'
      + '<label class="vn-l" for="vn-in"><span class="vn-long">Essayez ce modèle avec votre nom</span><span class="vn-court">Votre nom</span></label>'
      + '<input class="vn-in" id="vn-in" name="nom" type="text" maxlength="' + MAX + '" autocomplete="organization" spellcheck="false" placeholder="Le nom de votre marque" aria-describedby="vn-aide">'
      + '<button class="vn-b" type="submit">Essayer</button>'
      + '<button class="vn-r" type="button" hidden><span class="vn-long"></span><span class="vn-court">Annuler</span></button>'
      + '</form>'
      + '<p class="vn-aide" id="vn-aide">Rien n’est envoyé&nbsp;: le nom reste dans cet onglet.</p>'
      + '<p class="vn-s" role="status" aria-live="polite"></p>';
    var bandeau = d.querySelector('[data-retour-ti]');
    if (bandeau && bandeau.parentNode) bandeau.parentNode.insertBefore(ui, bandeau.nextSibling);
    else d.body.insertBefore(ui, d.body.firstChild);
    ui.querySelector('.vn-r .vn-long').textContent = 'Revenir à\u00a0' + NOM;

    var f = ui.querySelector('form'), inp = ui.querySelector('.vn-in'), r = ui.querySelector('.vn-r'), s = ui.querySelector('.vn-s');
    function dire(t) { s.textContent = ''; w.setTimeout(function () { s.textContent = t; }, 30); }
    function etat() { r.hidden = !actif; ui.classList.toggle('is-on', !!actif); }
    f.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = inp.value.replace(/\s+/g, ' ').trim().slice(0, MAX);
      if (!v) { dire('Écrivez d’abord un nom.'); inp.focus(); return; }
      if (v === actif) return;
      appliquer(v);
      try { w.sessionStorage.setItem(CLE, v); } catch (err) { }
      etat();
      dire('La boutique s’appelle maintenant ' + v + '.');
    });
    r.addEventListener('click', function () {
      revenir(false);
      inp.value = '';
      etat();
      inp.focus();
      dire('La boutique a repris son nom, ' + NOM + '.');
    });
    var garde = '';
    try { garde = w.sessionStorage.getItem(CLE) || ''; } catch (e) { garde = ''; }
    if (garde) { inp.value = garde.slice(0, MAX); appliquer(inp.value); }
    etat();
  }

  /* Le logo mène à l'accueil : sur la page d'essai, on reste sur la page d'essai */
  Array.prototype.forEach.call(d.querySelectorAll('a[href="index.html"]'), function (a) {
    if (!horsChamp(a)) a.setAttribute('href', 'essai-votre-nom.html');
  });

  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', construire); else construire();
  /* les polices arrivent après : on réajuste une fois chargées */
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(ajuster);
})();
