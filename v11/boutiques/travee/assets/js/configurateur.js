/* Travée : le configurateur.
   Le visiteur exprime un souhait, l'atelier (donnees.js) le rend fabricable, le plan, le prix,
   le délai et la nomenclature suivent. Les cotes glissent d'une valeur à l'autre au lieu de sauter. */
(function () {
  'use strict';
  var T = window.Travee;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var svg = $('#plan');
  if (!svg) return;

  /* ---------- État ---------- */
  var depart = T.depuisURL(location.search);
  var base = depart.modele ? depart.modele.id : null;
  var souhait = T.copie(depart.cfg);          /* ce que le visiteur demande */
  var etat = T.normaliser(souhait);           /* ce que l'atelier peut fabriquer */
  var cfg = etat.cfg;
  var vue = { l: cfg.l, h: cfg.h, p: cfg.p, bas: 0 };   /* ce que le plan montre, en cours de glissement */
  var cible = { bas: 0 };
  var aff = { cotes: true, sil: true, livres: true, rendu: false };
  var taille = { w: 0, h: 0 }, premier = true, image = 0, dernier = 0;

  /* ---------- Éléments ---------- */
  var feuille = $('#plan-feuille'), annot = $('#annot'), annotTxt = $('#annot-txt'), annotAction = $('#annot-action');
  var champs = {
    l: { r: $('#r-l'), n: $('#n-l') },
    h: { r: $('#r-h'), n: $('#n-h') },
    p: { r: $('#r-p'), n: $('#n-p') }
  };

  /* Essences */
  var essences = $('#essences');
  T.MATIERES.forEach(function (m) {
    var l = document.createElement('label');
    l.className = 'essence';
    l.innerHTML = '<input type="radio" name="m" value="' + m.id + '"><span class="essence__ech">' + T.echantillon(m) + '</span>'
      + '<span class="essence__nom">' + m.court + '<span class="sr">, ' + m.detail + '</span></span>';
    essences.appendChild(l);
  });

  /* Modèles de départ */
  var departs = $('#departs');
  T.MODELES.forEach(function (mo) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'puce'; b.textContent = mo.nom;
    b.setAttribute('data-modele', mo.id); b.setAttribute('aria-pressed', 'false');
    departs.appendChild(b);
  });

  /* ---------- Plan ---------- */
  function tracer() {
    if (!taille.w) return;
    var c = T.copie(cfg); c.l = vue.l; c.h = vue.h; c.p = vue.p;
    var etroit = taille.w < 640;
    T.dessiner(svg, c, {
      w: taille.w, h: taille.h,
      cotes: aff.cotes && !aff.rendu ? 'completes' : 'aucune',
      silhouette: aff.sil && !aff.rendu, livres: aff.livres || aff.rendu, rendu: aff.rendu,
      profil: !etroit && !aff.rendu, etiquettes: !etroit && aff.cotes && !aff.rendu,
      echelleMax: etroit ? 2.2 : 2.6, bord: etroit ? 6 : 22, bas: vue.bas, ancrage: etroit ? .5 : .42, entree: premier
    });
    premier = false;
  }
  function glisser() {
    cancelAnimationFrame(image);
    if (T.calme) { vue.l = cfg.l; vue.h = cfg.h; vue.p = cfg.p; vue.bas = cible.bas; tracer(); return; }
    dernier = performance.now();
    var pas = function (t) {
      /* Le temps de l'horloge des images peut etre en retard sur performance.now() :
         sans borne, le pas devient negatif et le plan se dessine a l'envers. */
      var dt = t - dernier; if (!(dt > 0)) dt = 0; else if (dt > 200) dt = 200;
      var k = 1 - Math.exp(-dt / 85); dernier = t;
      var fini = true;
      [['l', cfg.l], ['h', cfg.h], ['p', cfg.p], ['bas', cible.bas]].forEach(function (a) {
        var d = a[1] - vue[a[0]];
        if (Math.abs(d) < .12) vue[a[0]] = a[1]; else { vue[a[0]] += d * k; fini = false; }
      });
      /* et le plan reste dans les cotes fabricables, meme en cours de glissement */
      vue.l = Math.min(T.LIM.l[1], Math.max(T.LIM.l[0], vue.l));
      vue.h = Math.min(T.LIM.h[1], Math.max(T.LIM.h[0], vue.h));
      vue.p = Math.min(T.LIM.p[1], Math.max(T.LIM.p[0], vue.p));
      vue.bas = Math.max(0, vue.bas);
      tracer();
      if (!fini) image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
  }

  /* ---------- Lecture d'un réglage ---------- */
  function regler(partiel) {
    for (var k in partiel) if (Object.prototype.hasOwnProperty.call(partiel, k)) souhait[k] = partiel[k];
    etat = T.normaliser(souhait);
    cfg = etat.cfg;
    ['l', 'h', 'p', 'e', 'm', 'fo', 'pl'].forEach(function (c) { souhait[c] = cfg[c]; });
    rendre();
  }

  var attente;
  function adresse() {
    clearTimeout(attente);
    attente = setTimeout(function () {
      try { history.replaceState(null, '', location.pathname + '?' + (base ? 'modele=' + base + '&' : '') + T.versURL(cfg)); } catch (e) { /* adresse inchangée */ }
    }, 220);
  }

  function ecart(cle) {
    var essai = T.copie(cfg); essai[cle] = cfg[cle] ? 0 : 1;
    essai = T.normaliser(essai).cfg;
    if (essai[cle] === cfg[cle]) return null;
    return Math.abs(T.chiffrer(essai).prix - T.chiffrer(cfg).prix);
  }

  /* ---------- Rendu de tout ce qui n'est pas le plan ---------- */
  function rendre(force) {
    var g = T.geometrie(cfg), ch = T.chiffrer(cfg), b = etat.bornes, m = ch.matiere, L = T.LIM;

    ['l', 'h', 'p'].forEach(function (k) {
      champs[k].r.value = cfg[k];
      if (force || document.activeElement !== champs[k].n) champs[k].n.value = cfg[k];
    });

    $('#v-t').textContent = cfg.t;
    $('#v-n').textContent = cfg.n;
    $$('[data-pas]').forEach(function (bt) {
      var k = bt.getAttribute('data-pas'), s = +bt.getAttribute('data-sens');
      var mini = k === 't' ? b.tMin : b.nMin, maxi = k === 't' ? b.tMax : b.nMax;
      bt.disabled = s < 0 ? cfg[k] <= mini : cfg[k] >= maxi;
    });
    $('#aide-t').innerHTML = 'Largeur libre : <b>' + T.nb(g.w) + ' cm</b> par travée. '
      + (b.tMin === b.tMax ? T.pluriel(b.tMin, 'travée possible', 'travées possibles') : 'De ' + b.tMin + ' à ' + b.tMax + ' travées possibles') + ' sur ' + cfg.l + ' cm.';
    $('#aide-n').innerHTML = 'Hauteur libre : <b>' + T.nb(g.clair) + ' cm</b> par case. '
      + (b.nMin === b.nMax ? T.pluriel(b.nMax, 'tablette possible', 'tablettes possibles') : 'De ' + b.nMin + ' à ' + b.nMax + ' tablettes possibles') + ' sur ' + cfg.h + ' cm.';
    $('#aide-e').innerHTML = 'Portée libre jusqu’à <b>' + L.portee[cfg.e] + ' cm</b>. '
      + (cfg.e === 19 ? 'Le 25 mm autorise des travées de 100 cm.' : 'Plus rigide, plus lourd, 24 % plus cher au mètre carré.');

    $$('input[name="e"]').forEach(function (r) { r.checked = +r.value === cfg.e; });
    $$('input[name="m"]').forEach(function (r) { r.checked = r.value === cfg.m; });
    $('#essence-detail').innerHTML = '<b>' + m.detail + '</b><p>' + m.texte + ' ' + m.prix + ' € le m² en 19 mm.</p>';

    /* Options, avec ce qu'elles coûtent sur cette configuration */
    ['po', 'fo', 'pl'].forEach(function (k) {
      var box = $('#o-' + k), e = ecart(k), prix = $('#prix-' + k), txt = $('#txt-' + k), opt = $('#opt-' + k);
      box.checked = !!cfg[k];
      var bloque = k === 'po' && !cfg.po && e === null;
      box.disabled = bloque;
      opt.classList.toggle('est-bloquee', bloque);
      prix.textContent = e === null ? '' : (cfg[k] ? '' : '+ ') + T.euros(e);
      txt.textContent = bloque
        ? (cfg.h < L.porteMin ? 'À partir de ' + L.porteMin + ' cm de haut.' : 'Demande au moins une tablette par travée.')
        : txt.getAttribute('data-txt');
    });
    if (g.porte) $('#txt-po').textContent = T.pluriel(g.porte.total, 'porte', 'portes') + ' de ' + T.nb(g.porte.l - .3) + ' × ' + T.nb(g.porte.h - .3) + ' cm, en applique, prise de main percée.';

    /* Bilan */
    var delai = T.pluriel(ch.semaines, 'semaine', 'semaines');
    var prixAvant = $('#prix').textContent;
    $('#prix').textContent = T.euros(ch.prix);
    /* le prix tressaute quand il change, une fois le geste fini */
    if (prixAvant && prixAvant !== $('#prix').textContent && !T.calme) {
      clearTimeout(rendre._maj);
      rendre._maj = setTimeout(function () { ['#prix', '#barre-prix'].forEach(function (s) { var el = $(s); el.classList.remove('maj'); void el.offsetWidth; el.classList.add('maj'); }); }, 140);
    }
    $('#delai').textContent = delai;
    $('#livraison').textContent = T.livraison(ch.semaines);
    $('#charge').textContent = ch.charge + ' kg répartis';
    $('#poids').textContent = ch.poids + ' kg, ' + ch.pieces + ' pièces';
    $('#note-fix').textContent = ch.murale
      ? 'Au-delà de 120 cm de haut, le meuble se fixe au mur : équerres et chevilles sont fournies.'
      : 'Sous 120 cm de haut, le meuble tient seul. La fixation murale reste fournie, par précaution.';
    $('#barre-prix').textContent = T.euros(ch.prix);
    $('#barre-delai').textContent = 'Fabrication ' + delai.replace(' ', ' ');

    /* Nomenclature */
    $('#pieces').innerHTML = ch.liste.map(function (p) {
      return '<tr><th scope="row">' + p.nom + '</th><td>' + p.qte + '</td><td>' + p.dim + '</td><td>' + p.ep + ' mm</td></tr>';
    }).join('');
    $('#pieces-pied').textContent = ch.pieces + ' panneaux de structure, ' + T.nb(ch.surface, 2) + ' m² de ' + m.court.toLowerCase()
      + ', ' + ch.poids + ' kg livrés en colis plats.';

    /* Modèle de départ */
    var mo = base ? T.modele(base) : null, intact = mo && T.versURL(T.normaliser(mo.cfg).cfg) === T.versURL(cfg);
    $('#base-txt').textContent = mo
      ? (intact ? 'Modèle ' + mo.nom + ', tel que dessiné. ' + mo.accroche : 'Sur la base du modèle ' + mo.nom + ', modifié à vos cotes.')
      : 'Dessinée sur feuille blanche, à vos cotes.';
    $$('[data-modele]').forEach(function (bt) { bt.setAttribute('aria-pressed', String(!!intact && bt.getAttribute('data-modele') === base)); });

    /* Garde-fou */
    if (etat.notes.length) {
      annotTxt.textContent = etat.notes.map(function (n) { return n.texte; }).join(' ');
      var action = null;
      etat.notes.forEach(function (n) { if (n.action && !action) action = n.action; });
      annotAction.hidden = !action;
      if (action) { annotAction.textContent = action.libelle; annotAction._regle = action.regle; }
      annot.classList.add('est-la');
      cible.bas = annot.offsetHeight;
    } else {
      annot.classList.remove('est-la');
      cible.bas = 0;
    }

    svg.setAttribute('aria-label', T.decrire(cfg));
    adresse();
    glisser();
  }

  /* ---------- Écoutes ---------- */
  ['l', 'h', 'p'].forEach(function (k) {
    var lim = T.LIM[k];
    champs[k].r.addEventListener('input', function () { var o = {}; o[k] = +this.value; regler(o); });
    champs[k].n.addEventListener('input', function () {
      var v = Math.round(+this.value);
      if (this.value !== '' && v >= lim[0] && v <= lim[1]) { var o = {}; o[k] = v; regler(o); }
    });
    champs[k].n.addEventListener('change', function () {
      var o = {}; o[k] = this.value === '' ? cfg[k] : +this.value; regler(o); rendre(true);
    });
    champs[k].n.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); this.blur(); } });
  });

  $('#reglages').addEventListener('click', function (e) {
    var bt = e.target.closest('[data-pas]');
    if (!bt || bt.disabled) return;
    var k = bt.getAttribute('data-pas'), o = {};
    o[k] = cfg[k] + (+bt.getAttribute('data-sens'));
    regler(o);
    if (bt.disabled) { var autre = $('[data-pas="' + k + '"]:not(:disabled)'); if (autre) autre.focus(); }
  });
  $('#reglages').addEventListener('change', function (e) {
    var el = e.target;
    if (el.name === 'e') regler({ e: +el.value });
    else if (el.name === 'm') regler({ m: el.value });
    else if (el.id === 'o-po') regler({ po: el.checked ? 1 : 0 });
    else if (el.id === 'o-fo') regler({ fo: el.checked ? 1 : 0 });
    else if (el.id === 'o-pl') regler({ pl: el.checked ? 1 : 0 });
  });
  $('#reglages').addEventListener('submit', function (e) { e.preventDefault(); });

  annotAction.addEventListener('click', function () { if (this._regle) regler(this._regle); });

  departs.addEventListener('click', function (e) {
    var bt = e.target.closest('[data-modele]');
    if (!bt) return;
    var mo = T.modele(bt.getAttribute('data-modele'));
    base = mo.id; souhait = T.copie(mo.cfg);
    regler({});
  });

  [['#v-cotes', 'cotes'], ['#v-sil', 'sil'], ['#v-livres', 'livres']].forEach(function (a) {
    $(a[0]).addEventListener('change', function () { aff[a[1]] = this.checked; tracer(); });
  });

  /* Plan coté ou mise en situation : même dessin, même échelle */
  var modes = document.querySelectorAll('.plan__mode button');
  Array.prototype.forEach.call(modes, function (b) {
    b.addEventListener('click', function () {
      aff.rendu = b.getAttribute('data-mode') === 'rendu';
      Array.prototype.forEach.call(modes, function (x) { x.setAttribute('aria-pressed', String(x === b)); });
      $('.cfg__plan').classList.toggle('est-rendu', aff.rendu);
      feuille.classList.toggle('est-rendu', aff.rendu);
      $('#plan-legende').hidden = !aff.rendu;
      $('#plan-titre').textContent = aff.rendu ? 'Mise en situation, contre un mur' : 'Face et profil, cotes en cm';
      tracer();
    });
  });

  function ajouter(bouton) {
    T.Panier.ajouter({ type: 'meuble', cfg: T.copie(cfg), base: base });
    T.voler(svg, function () { T.Panier.ouvrir(bouton); });
  }
  $('#ajouter').addEventListener('click', function () { ajouter(this); });
  $('#barre-ajouter').addEventListener('click', function () { ajouter(this); });

  $('#partager').addEventListener('click', function () {
    var lien = location.origin + location.pathname + '?' + (base ? 'modele=' + base + '&' : '') + T.versURL(cfg);
    var ok = function () { T.dire('Lien copié. Il rouvre ce plan à l’identique.'); };
    var secours = function () {
      var z = document.createElement('textarea');
      z.value = lien; z.setAttribute('readonly', ''); z.style.position = 'fixed'; z.style.opacity = '0';
      document.body.appendChild(z); z.select();
      try { document.execCommand('copy'); ok(); } catch (e) { T.dire('Copiez l’adresse de cette page : elle contient votre plan.'); }
      document.body.removeChild(z);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(lien).then(ok, secours); else secours();
  });

  /* Barre d'achat mobile : elle s'efface quand le bilan complet est à l'écran */
  var barre = $('#barre-achat');
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (en) { barre.classList.toggle('est-cachee', en[0].isIntersecting); }, { threshold: .35 }).observe($('#bilan'));
  }

  /* L'annotation change de hauteur (retour à la ligne, police chargée) : le plan lui laisse la place */
  if ('ResizeObserver' in window) {
    new ResizeObserver(function () {
      if (!annot.classList.contains('est-la')) return;
      var h = annot.offsetHeight;
      if (h && h !== cible.bas) { cible.bas = h; glisser(); }
    }).observe(annot);
  }

  /* ---------- Mise en route ---------- */
  T.surTaille(feuille, function (w, h) { taille.w = w; taille.h = h; tracer(); });
  rendre(true);
})();
