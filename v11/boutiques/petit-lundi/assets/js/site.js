/* Petit Lundi : ce qui est commun à toutes les pages.
   Menu, apparitions, message bref, fiche enfant mémorisée, carte de produit,
   panier en tiroir (sessionStorage). */
(function () {
  'use strict';
  var PL = window.PL;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  PL.$ = $; PL.$$ = $$;
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  PL.calme = calme;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  PL.esc = esc;

  /* ---------- Mémoire du navigateur, sans jamais planter si elle est fermée ---------- */
  function lire(boite, cle, defaut) {
    try { var v = window[boite].getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; }
  }
  function ecrire(boite, cle, v) { try { window[boite].setItem(cle, JSON.stringify(v)); } catch (e) { /* tant pis */ } }
  function signaler(nom) {
    var ev;
    try { ev = new CustomEvent(nom); } catch (e) { ev = document.createEvent('Event'); ev.initEvent(nom, false, false); }
    document.dispatchEvent(ev);
  }

  /* ---------- Les enfants : prénom, âge, stature. Restent dans ce navigateur. ---------- */
  var fiche = lire('localStorage', 'pl-enfants', null);
  if (!fiche || !fiche.l || !fiche.l.length) fiche = { l: [], a: 0 };
  function garderFiche() { ecrire('localStorage', 'pl-enfants', fiche); signaler('pl:enfants'); }
  PL.enfants = {
    liste: function () { return fiche.l; },
    rang: function () { return Math.min(fiche.a, Math.max(0, fiche.l.length - 1)); },
    actif: function () { return fiche.l[this.rang()] || null; },
    choisir: function (i) { fiche.a = i; garderFiche(); },
    poser: function (i, e) { fiche.l[i] = { nom: (e.nom || '').trim().slice(0, 18), age: e.age || '', stature: e.stature || '' }; garderFiche(); },
    remplacer: function (l) { fiche.l = l.slice(0, 3); if (fiche.a >= fiche.l.length) fiche.a = 0; garderFiche(); },
    retirer: function (i) { fiche.l.splice(i, 1); if (fiche.a >= fiche.l.length) fiche.a = 0; garderFiche(); }
  };
  PL.nomEnfant = function (e, i) { return e && e.nom ? e.nom : 'Enfant ' + (i + 1); };
  PL.direEnfant = function (e, i) {
    var a = PL.age(e.age), s = PL.nomEnfant(e, i);
    if (a) s += ', ' + a.nom;
    if (+e.stature) s += ', ' + (+e.stature) + ' cm';
    return s;
  };
  PL.optionsAges = function (choisi) {
    var h = '<option value="">Choisir</option>';
    PL.AGES.forEach(function (a) { h += '<option value="' + a.id + '"' + (a.id === choisi ? ' selected' : '') + '>' + a.nom + '</option>'; });
    return h;
  };
  PL.lireStature = function (v) {
    var n = Math.round(parseFloat(String(v).replace(',', '.')));
    return n >= 40 && n <= 160 ? n : '';
  };

  /* ---------- Le conseil de taille, dit en phrases ---------- */
  /* La règle, dite une fois, partout pareil (accueil, fiche, questions). */
  PL.REGLE = 'Notre règle\u00a0: la taille qui va à sa stature aujourd’hui. S’il n’y reste qu’un centimètre ou moins, nous passons à la suivante, jamais deux au-dessus.';
  PL.direConseil = function (r, prenom) {
    var il = prenom ? esc(prenom) : 'votre enfant';
    var t = r.taille || PL.GAMME.tailles[r.i], bonnet = !!(t && t.tete);
    var le = function (x) { return bonnet ? 'la taille ' + x.nom : 'le ' + x.nom; };
    var du = function (x) { return bonnet ? 'de la taille ' + x.nom : 'du ' + x.nom; };
    var pron = bonnet ? 'Elle' : 'Il';
    var o = { txt: '', durer: '' };
    var debut = r.estime ? 'Sans sa stature, nous partons de la moyenne à ' + r.age.nom + ' : ' + r.s + ' cm. ' : '';
    if (r.cas === 'grand') {
      o.txt = debut + 'À ' + r.s + ' cm, ' + il + ' a dépassé notre plus grande taille : ' + le(r.tailleMax) + ' s’arrête à ' + r.tailleMax.max + ' cm.';
      return o;
    }
    if (r.cas === 'petit') {
      o.txt = debut + 'À ' + r.s + ' cm, notre plus petite taille sera encore grande : ' + le(t) + ' commence vers ' + t.min + ' cm.';
      return o;
    }
    if (r.cas === 'bout') {
      o.txt = debut + 'À ' + r.s + ' cm, ' + il + ' arrive au bout ' + du(r.tailleJuste) + ' (' + r.tailleJuste.max + ' cm). Prenez directement ' + le(t)
        + ' : ' + pron.toLowerCase() + ' ira jusqu’à <b>' + t.max + ' cm environ</b>, soit ' + PL.direDuree(r.duree) + ' à cet âge.' + (bonnet ? ' Le revers se roule un peu plus en attendant.' : ' Un peu long les premières semaines\u00a0: manches et jambes se retroussent.');
    } else {
      o.txt = debut + 'À ' + r.s + ' cm, c’est ' + le(t) + '. ' + pron + ' ira jusqu’à <b>' + t.max + ' cm environ</b> : '
        + (r.marge > 0 ? 'il reste ' + r.marge + ' cm de marge, soit ' + PL.direDuree(r.duree) + ' à cet âge.' : 'c’est la limite haute de cette taille.');
    }
    if (r.ecart > 0) o.txt += ' C’est une taille au-dessus de son âge : la stature compte plus que l’âge.';
    else if (r.ecart < 0) o.txt += ' C’est une taille en dessous de son âge, et c’est très bien : la stature compte plus que l’âge.';
    if (r.tailleDessus) {
      o.durer = 'La taille au-dessus pour durer : <b>' + le(r.tailleDessus) + '</b>, jusqu’à ' + r.tailleDessus.max + ' cm, soit ' + PL.direDuree(r.dureeDessus) + '.'
        + (bonnet ? ' Le revers se roule un peu plus en attendant.' : ' Manches et jambes se portent retroussées en attendant.');
    }
    return o;
  };

  /* ---------- Message bref ---------- */
  var bulle, minuterie;
  PL.dire = function (texte) {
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
  PL.observer = function (racine) {
    var els = $$('[data-apparait]:not(.est-vu)', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('est-vu'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) {
          if (en.isIntersecting) { en.target.classList.add('est-vu'); io.unobserve(en.target); }
        });
      }, { rootMargin: '0px 0px -6% 0px', threshold: .05 });
    }
    els.forEach(function (e) { io.observe(e); });
  };

  /* ---------- État du stock, dit sans dramatiser ---------- */
  PL.direStock = function (n) {
    if (n === 0) return { cls: 'epuise', txt: 'Épuisé' };
    if (n <= 3) return { cls: 'faible', txt: n === 1 ? 'Dernière pièce' : 'Plus que ' + n };
    return { cls: 'ok', txt: 'En stock' };
  };

  /* ---------- Carte de produit ----------
     o.couleur : couleur à montrer d'abord ; o.conseil : fonction (produit) -> taille conseillée pour l'enfant actif. */
  PL.carte = function (prod, o) {
    o = o || {};
    var cid = o.couleur && prod.couleurs.indexOf(o.couleur) >= 0 ? o.couleur : prod.couleurs[0];
    var t = o.taille || null;
    var art = document.createElement('article');
    art.className = 'carte';
    art.setAttribute('data-apparait', '');
    var past = '';
    prod.couleurs.forEach(function (c) {
      past += '<button type="button" class="pastille" data-c="' + c + '" style="--past:' + PL.couleur(c).c + '" aria-pressed="false" title="' + esc(PL.couleur(c).nom) + '">'
        + '<span class="sr">' + esc(PL.couleur(c).nom) + '</span></button>';
    });
    art.innerHTML = '<a class="carte__visuel" href="produit.html"><span class="forme forme--' + prod.forme + '"></span>' + PL.vetement(prod) + '</a>'
      + '<div class="carte__txt"><div><p class="carte__genre">' + esc(prod.genre) + '</p>'
      + '<h3 class="carte__nom"><a href="produit.html">' + esc(prod.nom) + '</a></h3></div>'
      + '<p class="carte__prix">' + PL.euros(prod.prix) + '</p></div>'
      + '<div class="carte__couleurs"><div class="pastilles" role="group" aria-label="Couleurs de ' + esc(prod.nom) + '">' + past + '</div>'
      + '<span class="carte__couleur" aria-live="polite"></span></div>'
      + '<p class="carte__note"></p>';
    var liens = $$('a', art), note = $('.carte__note', art), nomC = $('.carte__couleur', art);
    function poser(c) {
      cid = c;
      art.setAttribute('style', PL.styleCouleur(c));
      var href = 'produit.html?p=' + prod.id + '&c=' + c + (t ? '&t=' + t.id : '');
      liens.forEach(function (a) { a.setAttribute('href', href); });
      liens[0].setAttribute('aria-label', prod.genre + ' ' + prod.nom + ', ' + PL.couleur(c).nom);
      nomC.textContent = PL.couleur(c).nom;
      $$('.pastille', art).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c') === c ? 'true' : 'false'); });
      if (t) {
        var st = PL.direStock(PL.stock(prod.id, c, t.id));
        note.className = 'carte__note carte__note--' + st.cls;
        note.innerHTML = '<span class="carte__taille">' + esc(t.nom) + '</span>' + (st.cls === 'ok' ? 'en stock' : st.cls === 'faible' ? st.txt.toLowerCase() : 'épuisé dans cette couleur');
      } else {
        note.className = 'carte__note';
        note.textContent = PL.etendue(prod);
      }
    }
    art.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.pastille');
      if (b) poser(b.getAttribute('data-c'));
    });
    poser(cid);
    return art;
  };

  /* ================= PANIER ================= */
  var lignes = lire('sessionStorage', 'pl-panier', []);
  if (!Array.isArray(lignes)) lignes = [];
  function garder() { ecrire('sessionStorage', 'pl-panier', lignes); peindre(); }
  var neuf = -1, jaugeAvant = 0;   /* ligne tout juste ajoutée ; remplissage précédent de la jauge */
  function tauxLot(n) { var t = 0; PL.REMISES.forEach(function (r) { if (n >= r.n) t = r.taux; }); return t; }
  PL.tauxLot = tauxLot;
  function brutLot(l) { var s = 0; l.pieces.forEach(function (x) { var pr = PL.produit(x.id); if (pr) s += pr.prix; }); return s; }
  function prixLigne(l) {
    if (l.k === 'lot') return brutLot(l) * (1 - tauxLot(l.pieces.length));
    var pr = PL.produit(l.id); return pr ? pr.prix : 0;
  }
  function nombre() { var n = 0; lignes.forEach(function (l) { n += l.q * (l.k === 'lot' ? l.pieces.length : 1); }); return n; }
  function sousTotal() { var s = 0; lignes.forEach(function (l) { s += prixLigne(l) * l.q; }); return Math.round(s * 100) / 100; }

  PL.panier = {
    ajouterPiece: function (id, c, t) {
      for (var i = 0; i < lignes.length; i++) {
        var l = lignes[i];
        if (l.k === 'piece' && l.id === id && l.c === c && l.t === t) { neuf = i; l.q = Math.min(9, l.q + 1); garder(); return; }
      }
      neuf = lignes.length;
      lignes.push({ k: 'piece', id: id, c: c, t: t, q: 1 }); garder();
    },
    /* Retour d'ajout : le vêtement s'envole vers le bouton Panier, le compteur rebondit, puis le tiroir s'ouvre.
       Sous mouvement réduit, ou si le dessin n'est pas à l'écran, le tiroir s'ouvre aussitôt. */
    voler: function (source) {
      var cible = $('.panier-btn'), r1 = source && source.getBoundingClientRect(), r2 = cible && cible.getBoundingClientRect();
      var visible = r1 && r1.width && r1.bottom > 0 && r1.top < window.innerHeight;
      if (calme || !visible || !r2 || !document.body.animate) { ouvrir(); return; }
      var v = source.cloneNode(true);
      v.classList.add('vol'); v.setAttribute('aria-hidden', 'true'); v.removeAttribute('role'); v.removeAttribute('aria-label');
      var cs = getComputedStyle(source);   /* les couleurs du vêtement viennent de la fiche : on les emporte */
      ['--c', '--o', '--d', '--p', '--b', '--e', '--f'].forEach(function (p) { v.style.setProperty(p, cs.getPropertyValue(p)); });
      v.style.left = r1.left + 'px'; v.style.top = r1.top + 'px'; v.style.width = r1.width + 'px'; v.style.height = r1.height + 'px';
      document.body.appendChild(v);
      var dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2), dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2), k = 40 / r1.width;
      v.animate([{ transform: 'none' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) rotate(-12deg) scale(' + k + ')', opacity: .7 }],
        { duration: 440, easing: 'cubic-bezier(.5, 0, .75, .25)' }).onfinish = function () {
        v.remove();
        document.querySelectorAll('[data-panier-nombre]').forEach(function (n) { n.classList.remove('est-rebond'); void n.offsetWidth; n.classList.add('est-rebond'); });
        setTimeout(ouvrir, 180);
      };
    },
    ajouterLot: function (pieces, enfants) { neuf = lignes.length; lignes.push({ k: 'lot', pieces: pieces, enfants: enfants, q: 1 }); garder(); },
    ouvrir: function () { ouvrir(); },
    nombre: nombre
  };

  var tiroir, voile, dernierFocus;
  function monter() {
    voile = document.createElement('div');
    voile.className = 'voile'; voile.hidden = true;
    tiroir = document.createElement('aside');
    tiroir.className = 'tiroir'; tiroir.id = 'panier'; tiroir.hidden = true;
    tiroir.setAttribute('role', 'dialog'); tiroir.setAttribute('aria-modal', 'true'); tiroir.setAttribute('aria-labelledby', 'panier-titre');
    tiroir.setAttribute('tabindex', '-1');
    tiroir.innerHTML = '<header class="tiroir__tete"><h2 id="panier-titre">Votre panier</h2>'
      + '<button type="button" class="tiroir__fermer" data-fermer-panier aria-label="Fermer le panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button></header>'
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
    var barre = window.innerWidth - document.documentElement.clientWidth;
    document.documentElement.style.setProperty('--barre', barre + 'px');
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
    if (calme) fin(); else setTimeout(fin, 320);
    if (dernierFocus && dernierFocus.focus) dernierFocus.focus();
  }

  function mini(pr, c) { return '<span class="mini" style="' + PL.styleCouleur(c) + '">' + PL.vetement(pr) + '</span>'; }
  function qte(i, q, quoi) {
    return '<div class="qte"><button type="button" data-moins="' + i + '" aria-label="Retirer un ' + quoi + '"' + (q <= 1 ? ' disabled' : '') + '>'
      + '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10"/></svg></button>'
      + '<span class="qte__n" aria-label="Quantité">' + q + '</span>'
      + '<button type="button" data-plus="' + i + '" aria-label="Ajouter un ' + quoi + '"' + (q >= 9 ? ' disabled' : '') + '>'
      + '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 8h10M8 3v10"/></svg></button></div>';
  }
  function peindreLigne(l, i) {
    if (l.k === 'lot') {
      var brut = brutLot(l), taux = tauxLot(l.pieces.length), net = brut * (1 - taux);
      var h = '<li class="ligne ligne--lot' + (i === neuf ? ' est-neuf' : '') + '"><div class="ligne__tete"><div><p class="ligne__nom">Lot frères et sœurs</p>'
        + '<p class="ligne__var">' + l.pieces.length + '\u00a0pièces<span class="remise">−' + Math.round(taux * 100) + ' %</span></p></div>'
        + '<p class="ligne__prix"><s>' + PL.euros(brut * l.q) + '</s>' + PL.euros(net * l.q) + '</p></div>';
      (l.enfants || []).forEach(function (en, k) {
        var ps = l.pieces.filter(function (x) { return x.e === k; });
        if (!ps.length) return;
        h += '<div class="lot-enfant"><p class="lot-enfant__nom">Pour ' + esc(en) + '</p><ul>';
        ps.forEach(function (x) {
          var pr = PL.produit(x.id), ta = pr && PL.tailleDe(pr, x.t);
          if (!pr || !ta) return;
          h += '<li>' + mini(pr, x.c) + '<span><b>' + esc(pr.nom) + '</b> ' + esc(pr.genre.toLowerCase()) + '<br>' + esc(PL.couleur(x.c).nom) + ', ' + esc(ta.nom) + '</span></li>';
        });
        h += '</ul></div>';
      });
      return h + '<div class="ligne__bas">' + qte(i, l.q, 'lot') + '<button type="button" class="ligne__ret" data-retirer="' + i + '">Retirer le lot</button></div></li>';
    }
    var pr = PL.produit(l.id), ta = pr && PL.tailleDe(pr, l.t);
    if (!pr || !ta) return '';
    var href = 'produit.html?p=' + pr.id + '&c=' + l.c + '&t=' + l.t;
    return '<li class="ligne' + (i === neuf ? ' est-neuf' : '') + '"><a class="ligne__vis" href="' + href + '" style="' + PL.styleCouleur(l.c) + '" aria-label="' + esc(pr.genre + ' ' + pr.nom) + '">' + PL.vetement(pr) + '</a>'
      + '<div class="ligne__txt"><p class="ligne__nom"><a href="' + href + '">' + esc(pr.nom) + '</a></p>'
      + '<p class="ligne__var">' + esc(pr.genre) + '<br>' + esc(PL.couleur(l.c).nom) + ', ' + esc(ta.nom) + '</p>'
      + '<div class="ligne__bas">' + qte(i, l.q, 'exemplaire') + '<button type="button" class="ligne__ret" data-retirer="' + i + '">Retirer</button></div></div>'
      + '<p class="ligne__prix">' + PL.euros(pr.prix * l.q) + '</p></li>';
  }
  /* Une seule suggestion : le bonnet assorti, à la taille de la dernière pièce ajoutée, dans une couleur en stock.
     S'il est déjà au panier, le tee-shirt Le Lundi à la même taille. */
  function suggestion() {
    var der = null;
    for (var i = lignes.length - 1; i >= 0 && !der; i--) if (lignes[i].k === 'piece') der = lignes[i];
    var pr0 = der && PL.produit(der.id), t0 = pr0 && PL.tailleDe(pr0, der.t);
    if (!t0) return '';
    var pris = {}; lignes.forEach(function (l) { if (l.k === 'piece') pris[l.id] = 1; });
    var mi = (t0.min + t0.max) / 2, choix = null;
    ['bonnet-givre', 'tee-lundi'].some(function (id) {
      var pr = PL.produit(id); if (pris[id] || !pr) return false;
      var ta = pr.tailles.filter(function (t) { return mi >= t.min && mi <= t.max; })[0]; if (!ta) return false;
      var c = pr.couleurs.filter(function (x) { return x !== der.c && PL.stock(id, x, ta.id) > 0; })[0]; if (!c) return false;
      choix = { pr: pr, t: ta, c: c }; return true;
    });
    if (!choix) return '';
    var pr = choix.pr;
    return '<div class="sugg"><span class="sugg__vis" style="' + PL.styleCouleur(choix.c) + '">' + PL.vetement(pr) + '</span>'
      + '<p><span class="sugg__etq">' + (pr.bonnet ? 'Pour aller avec' : 'Même taille') + '</span><b>' + esc(pr.genre + ' ' + pr.nom) + '</b>'
      + esc(PL.couleur(choix.c).nom) + ', ' + esc(choix.t.nom) + ' · ' + PL.euros(pr.prix) + '</p>'
      + '<button type="button" class="sugg__btn" data-suggerer="' + pr.id + '|' + choix.c + '|' + choix.t.id + '" aria-label="Ajouter ' + esc(pr.genre + ' ' + pr.nom) + ' au panier">Ajouter</button></div>';
  }
  /* « Livraison sous 2 à 4 jours ouvrés », écrite en dates */
  function ouvres(n) {
    var d = new Date();
    while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() % 6) n--; }
    return d;
  }
  function jour(d) { return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }); }

  function peindre() {
    var n = nombre();
    $$('[data-panier-nombre]').forEach(function (e) { e.textContent = n; e.classList.toggle('est-plein', n > 0); });
    $$('[data-ouvrir-panier]').forEach(function (b) { b.setAttribute('aria-label', n ? 'Panier, ' + n + (n > 1 ? ' pièces' : ' pièce') : 'Panier, vide'); });
    if (!tiroir) return;
    var corps = $('[data-panier-corps]', tiroir), pied = $('[data-panier-pied]', tiroir);
    if (!lignes.length) {
      corps.innerHTML = '<div class="vide"><svg class="vide__cintre" viewBox="0 0 120 70" aria-hidden="true"><path d="M60 22c0-5 7-5 7-11a7 7 0 0 0-14 0M60 22L10 52c-4 3-2 8 3 8h94c5 0 7-5 3-8z"/></svg>'
        + '<p class="vide__titre">Votre panier est vide.</p><p>Le vestiaire compte douze pièces, de 3\u00a0mois à 10\u00a0ans.</p>'
        + '<a class="btn" href="collection.html">Voir le vestiaire</a></div>';
      pied.innerHTML = ''; pied.hidden = true; jaugeAvant = 0;
      return;
    }
    var h = '<ul class="lignes">';
    lignes.forEach(function (l, i) { h += peindreLigne(l, i); });
    corps.innerHTML = h + '</ul>' + suggestion();
    neuf = -1;
    var st = sousTotal(), offert = st >= PL.PORT.seuil, port = offert ? 0 : PL.PORT.prix;
    var reste = PL.PORT.seuil - st, jauge = Math.min(100, Math.round(st / PL.PORT.seuil * 100));
    pied.hidden = false;
    pied.innerHTML = '<p class="port' + (offert ? ' port--ok' : '') + '">' + (offert ? 'La livraison vous est offerte.' : 'Encore ' + PL.euros(reste) + ' pour la livraison offerte.')
      + '<span class="port__jauge" aria-hidden="true"><span style="width:' + jaugeAvant + '%"></span></span></p>'
      + '<p class="tiroir__date">Chez vous entre le ' + jour(ouvres(2)) + ' et le ' + jour(ouvres(4)) + '.</p>'
      + '<dl class="comptes"><div><dt>Sous-total</dt><dd>' + PL.euros(st) + '</dd></div>'
      + '<div><dt>Livraison</dt><dd>' + (offert ? 'Offerte' : PL.euros(port)) + '</dd></div>'
      + '<div class="comptes__total"><dt>Total TTC</dt><dd>' + PL.euros(st + port) + '</dd></div></dl>'
      + '<button type="button" class="btn btn--large" data-commander>Commander · ' + PL.euros(st + port) + '</button>'
      + '<p class="tiroir__gages"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5.5" y="10.5" width="13" height="9.5" rx="2"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/></svg>Paiement sécurisé · Échange de taille gratuit 30\u00a0jours</p>'
      + '<p class="tiroir__note" data-note-commande hidden><b>Commande confirmée.</b> Vous recevez le récapitulatif par e-mail, puis le numéro de suivi au départ du colis.</p>';
    /* la jauge part de son remplissage précédent */
    var barre = $('.port__jauge span', pied);
    void barre.offsetWidth; barre.style.width = jauge + '%';
    jaugeAvant = jauge;
  }
  function surClic(e) {
    var b = e.target.closest ? e.target.closest('button') : null;
    if (!b) return;
    var i;
    if (b.hasAttribute('data-fermer-panier')) { fermer(); return; }
    if (b.hasAttribute('data-plus')) { i = +b.getAttribute('data-plus'); lignes[i].q = Math.min(9, lignes[i].q + 1); garder(); refocus('[data-plus="' + i + '"]'); return; }
    if (b.hasAttribute('data-moins')) { i = +b.getAttribute('data-moins'); lignes[i].q = Math.max(1, lignes[i].q - 1); garder(); refocus('[data-moins="' + i + '"]', '[data-plus="' + i + '"]'); return; }
    if (b.hasAttribute('data-retirer')) { lignes.splice(+b.getAttribute('data-retirer'), 1); garder(); tiroir.focus(); PL.dire('Retiré du panier.'); return; }
    if (b.hasAttribute('data-suggerer')) { var s = b.getAttribute('data-suggerer').split('|'); PL.panier.ajouterPiece(s[0], s[1], s[2]); PL.dire('Ajouté au panier.'); tiroir.focus(); return; }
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

    /* Menu mobile. */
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
    /* Vêtements posés dans le HTML : <span data-vet="id" data-c="couleur">. */
    $$('[data-vet]').forEach(function (el) {
      var pr = PL.produit(el.getAttribute('data-vet'));
      if (!pr) return;
      var c = el.getAttribute('data-c') || pr.couleurs[0];
      el.setAttribute('style', PL.styleCouleur(c) + (el.getAttribute('style') ? ';' + el.getAttribute('style') : ''));
      el.insertAdjacentHTML('beforeend', PL.vetement(pr, el.hasAttribute('data-titre') ? { titre: pr.genre + ' ' + pr.nom + ', ' + PL.couleur(c).nom } : null));
    });
    /* Pied : sur téléphone, les trois colonnes de liens se replient (toutes fermées au départ).
       Sur ordinateur, elles restent ouvertes et le titre n'est plus un bouton. Sans script, tout reste visible. */
    var togs = $$('.pied__tog'), etroit = window.matchMedia ? window.matchMedia('(max-width: 760px)') : null;
    if (togs.length && etroit) {
      var regler = function () {
        togs.forEach(function (b) {
          var col = b.closest('.pied__col'), ouvert = col.classList.contains('est-ouvert');
          b.setAttribute('aria-expanded', etroit.matches ? String(ouvert) : 'true');
          if (etroit.matches) b.removeAttribute('tabindex'); else b.setAttribute('tabindex', '-1');
        });
      };
      togs.forEach(function (b) {
        b.addEventListener('click', function () {
          if (!etroit.matches) return;
          var col = b.closest('.pied__col');
          col.classList.toggle('est-ouvert');
          regler();
        });
      });
      if (etroit.addEventListener) etroit.addEventListener('change', regler); else if (etroit.addListener) etroit.addListener(regler);
      regler();
      document.documentElement.classList.add('pied-replie');
    }
    PL.observer(document);
  });
})();
