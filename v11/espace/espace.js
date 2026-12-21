/* ==========================================================================
   espace.js · espace client de démonstration
   Connexion par lien, dépôt de fichiers, remarques sur la maquette, vidéos.
   Aucun script inline dans les pages (CSP) : tout le comportement est ici.
   Rien n'est envoyé : c'est une démonstration.
   Règle d'écriture : aucun innerHTML. Tout texte (et surtout tout texte saisi
   par un client : remarque, nom de fichier) passe par textContent.
   ========================================================================== */
(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* Crée un élément, avec sa classe et son texte (jamais interprété comme du HTML). */
  function el(tag, cl, txt) {
    var e = document.createElement(tag);
    if (cl) { e.className = cl; }
    if (txt !== undefined && txt !== null) { e.textContent = txt; }
    return e;
  }

  /* ------------------------------------------------------------- DATES ---- */
  /* La démo suit le jour de la visite : chaque date porte son écart en jours
     ouvrés (data-j) par rapport à « aujourd'hui » dans l'histoire du projet.
     Aujourd'hui = le jour de la visite, ou le dernier jour ouvré si l'on est un
     week-end ou un jour férié. Week-ends et jours fériés français exclus.
     Même logique que gen-espace.js, qui écrit le calendrier de référence. */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var MOIS_L = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var NB = '\u00a0';
  function paques(an) {
    var a = an % 19, b = Math.floor(an / 100), c = an % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mo = Math.floor((h + l - 7 * m + 114) / 31), jr = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(an, mo - 1, jr);
  }
  function ferie(d) {
    var md = (d.getMonth() + 1) + '-' + d.getDate();
    if (['1-1', '5-1', '5-8', '7-14', '8-15', '11-1', '11-11', '12-25'].indexOf(md) !== -1) { return true; }
    var p = paques(d.getFullYear());
    return [1, 39, 50].some(function (n) {
      var x = new Date(p.getFullYear(), p.getMonth(), p.getDate() + n);
      return x.getMonth() === d.getMonth() && x.getDate() === d.getDate();
    });
  }
  function ouvre(d) { var j = d.getDay(); return j !== 0 && j !== 6 && !ferie(d); }
  var maintenant = new Date();
  var AUJ = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  var ANCRE = new Date(AUJ);
  while (!ouvre(ANCRE)) { ANCRE.setDate(ANCRE.getDate() - 1); }
  function decale(n) {
    var d = new Date(ANCRE), pas = n < 0 ? -1 : 1, r = Math.abs(n);
    while (r > 0) { d.setDate(d.getDate() + pas); if (ouvre(d)) { r--; } }
    return d;
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function num(d) { return d.getDate() === 1 ? '1er' : String(d.getDate()); }
  function ecartJours(d) { return Math.round((d - AUJ) / 86400000); }
  function fmt(d, f) {
    switch (f) {
      case 'j': return num(d) + NB + MOIS_C[d.getMonth()];
      case 'jj': return JOURS[d.getDay()] + ' ' + num(d) + NB + MOIS_C[d.getMonth()];
      case 'JJ': return cap(fmt(d, 'jj'));
      case 'jl': return JOURS[d.getDay()] + ' ' + num(d) + NB + MOIS_L[d.getMonth()];
      case 'JL': return cap(fmt(d, 'jl'));
      case 'l': return num(d) + NB + MOIS_L[d.getMonth()];
      case 'jour': return JOURS[d.getDay()];
      case 'cj': return JOURS[d.getDay()].slice(0, 3) + '.';
      case 'cn': return String(d.getDate());
      case 'cm': return MOIS_C[d.getMonth()];
      case 'auj': return ecartJours(d) === 0 ? 'Aujourd’hui' : fmt(d, 'JJ');
      case 'dans':
        var n = ecartJours(d);
        return n <= 0 ? 'aujourd’hui' : (n === 1 ? 'demain' : 'dans ' + n + ' jours');
      case 'nb': return String(Math.max(0, ecartJours(d)));
      default: return '';
    }
  }
  function iso(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  $$('[data-j]').forEach(function (e) {
    var d = decale(+e.getAttribute('data-j'));
    var f = e.getAttribute('data-f');
    if (f === 'plage') {
      var d2 = decale(+e.getAttribute('data-j2'));
      e.textContent = d.getMonth() === d2.getMonth()
        ? num(d) + ' au ' + num(d2) + NB + MOIS_C[d2.getMonth()]
        : fmt(d, 'j') + ' au ' + fmt(d2, 'j');
      return;
    }
    e.textContent = fmt(d, f);
    /* le <time> qui contient la date (ou la date elle-même) garde un datetime juste */
    var t = e.tagName === 'TIME' ? e : (e.parentNode && e.parentNode.tagName === 'TIME' ? e.parentNode : null);
    if (t) {
      var h = (t.getAttribute('datetime') || '').split('T')[1];
      t.setAttribute('datetime', iso(d) + (h ? 'T' + h : ''));
    }
  });

  /* ------------------------------------------------------------ MESSAGE ---- */
  var toastEl = null, toastT = null;
  function message(txt) {
    if (!toastEl) {
      toastEl = el('p', 'es-toast');
      toastEl.setAttribute('role', 'status');
      toastEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(toastEl);
    }
    toastEl.textContent = txt;
    toastEl.classList.add('est-vu');
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove('est-vu'); }, 3200);
  }

  /* Les documents qui n'existent pas en vrai dans la démonstration. */
  $$('[data-demo]').forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault();
      message('Démonstration : dans votre espace, le fichier se télécharge ici.');
    });
  });

  /* Préparer l'appel : le bouton Imprimer ouvre la fenêtre d'impression. */
  $$('[data-imprimer]').forEach(function (b) {
    b.addEventListener('click', function () { window.print(); });
  });

  /* ========================================================== CONNEXION ==== */
  (function () {
    var cx = $('[data-cx]');
    if (!cx) { return; }

    var form = $('[data-cx-form]', cx);
    var un = $('[data-cx-1]', cx);
    var deux = $('[data-cx-2]', cx);
    var err = $('[data-cx-err]', cx);
    var vu = $('[data-cx-mail]', cx);
    var ret = $('[data-cx-retour]', cx);
    var champ = $('#cx-mail', cx);

    function valide(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = champ.value.trim();
      if (!valide(v)) {
        err.hidden = false;
        champ.setAttribute('aria-invalid', 'true');
        champ.setAttribute('aria-describedby', 'cx-err');
        err.id = 'cx-err';
        champ.focus();
        return;
      }
      err.hidden = true;
      champ.removeAttribute('aria-invalid');
      vu.textContent = v;
      un.hidden = true;
      deux.hidden = false;
      var h = $('.cx-h', deux);
      if (h) { h.focus(); }
    });

    champ.addEventListener('input', function () {
      err.hidden = true;
      champ.removeAttribute('aria-invalid');
    });

    ret.addEventListener('click', function () {
      deux.hidden = true;
      un.hidden = false;
      champ.focus();
      champ.select();
    });
  })();

  /* ============================================================ FICHIERS ==== */
  (function () {
    var zones = $$('[data-dz]');
    if (!zones.length) { return; }

    var MOIS = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
    var total = 6;
    var recus = 4;
    var compte = $('[data-fx-compte]');
    var jauge = $('[data-fx-jauge]');
    var reste = $('[data-fx-reste]');
    var totalG = $('[data-dz-total]');
    var general = $('[data-dz-general]');

    function poids(o) {
      if (o < 1024) { return o + ' o'; }
      if (o < 1024 * 1024) { return Math.round(o / 1024) + ' Ko'; }
      return (o / 1024 / 1024).toFixed(1).replace('.', ',') + ' Mo';
    }
    function genre(nom) {
      var e = (nom.split('.').pop() || '').toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'heic', 'avif'].indexOf(e) !== -1) { return 'img'; }
      if (e === 'svg') { return 'svg'; }
      if (e === 'pdf') { return 'pdf'; }
      if (e === 'zip') { return 'zip'; }
      return 'doc';
    }
    function date() {
      var d = new Date();
      return d.getDate() + ' ' + MOIS[d.getMonth()];
    }
    function ligne(f) {
      var g = genre(f.name);
      var li = el('li', 'fx-f est-neuf');
      var t = el('span', 'fx-t fx-t-' + g, g.toUpperCase());
      t.setAttribute('aria-hidden', 'true');
      var n = el('span', 'fx-f-n');
      n.appendChild(el('b', '', f.name));                 /* nom choisi par le client */
      n.appendChild(el('i', '', date() + ' · ' + poids(f.size)));
      li.appendChild(t);
      li.appendChild(n);
      li.appendChild(el('span', 'fx-etat est-ok', 'Reçu'));
      return li;
    }
    function majCompte() {
      if (compte) { compte.textContent = recus + ' contenus reçus sur ' + total; }
      if (jauge) { jauge.style.width = Math.round(recus / total * 100) + '%'; }
      var r = total - recus;
      if (reste) { reste.textContent = r; reste.hidden = r === 0; }
      $$('[data-badge="dossier"]').forEach(function (b) {
        if (r === 0) { b.remove(); } else { b.firstChild.nodeValue = r; }
      });
    }

    zones.forEach(function (dz) {
      var input = $('[data-dz-input]', dz);
      var liste = dz.parentNode.querySelector('[data-dz-liste]');
      var attendu = dz.closest('[data-fx-a]');

      function avaler(fichiers) {
        var l = Array.prototype.slice.call(fichiers || []);
        if (!l.length) { return; }
        l.forEach(function (f) {
          liste.appendChild(ligne(f));
          if (general && !attendu && totalG) {
            totalG.textContent = (general.children.length + liste.children.length) + ' fichiers';
          }
        });
        if (attendu && !attendu.classList.contains('est-recu')) {
          attendu.classList.add('est-recu');
          var q = $('[data-fx-q]', attendu);
          if (q) {
            q.className = 'es-chip es-chip-ok';
            q.textContent = 'Reçu, merci';
          }
          recus = Math.min(total, recus + 1);
          majCompte();
        }
        message(l.length > 1 ? l.length + ' fichiers déposés. Merci, c’est bien reçu.' : 'Fichier déposé. Merci, c’est bien reçu.');
      }

      dz.addEventListener('click', function () { input.click(); });
      dz.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
      });
      input.addEventListener('click', function (e) { e.stopPropagation(); });
      input.addEventListener('change', function () { avaler(input.files); input.value = ''; });

      ['dragenter', 'dragover'].forEach(function (n) {
        dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add('est-survol'); });
      });
      ['dragleave', 'drop'].forEach(function (n) {
        dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove('est-survol'); });
      });
      dz.addEventListener('drop', function (e) {
        if (e.dataTransfer) { avaler(e.dataTransfer.files); }
      });
    });

    majCompte();

    /* lecture pour les captures */
    window.__fx = function () { return { recus: recus, zones: zones.length }; };
  })();

  /* =========================================================== MAQUETTES ==== */
  (function () {
    var ecran = $('[data-rq-ecran]');
    if (!ecran) { return; }

    var liste = $('[data-rq-liste]');
    var compte = $('[data-rq-compte]');
    var aide = $('[data-rq-aide]');
    var fin = $('[data-rq-fin]');
    var merci = $('[data-rq-merci]');
    var bValider = $('[data-rq-valider]');
    var bEnvoyer = $('[data-rq-envoyer]');
    var bGen = $('[data-rq-gen]');
    var conf = $('[data-rq-conf]');
    var confT = $('#rq-conf-t');
    var confX = $('[data-rq-conf-x]');
    var bOui = $('[data-rq-oui]');
    var bNon = $('[data-rq-non]');
    var MAX = 2000;

    /* etat : 'question' (déjà posée, j'ai répondu), 'brouillon' (pas encore envoyée), 'envoyee'.
       x et y vides : remarque générale, sans épingle sur l'image. */
    var remarques = [
      { x: 74, y: 67, t: 'Le format 50 ml pourrait-il être choisi par défaut ?', etat: 'question',
        quand: 'Vous · ' + fmt(decale(-1), 'jj'),
        rep: 'C’est possible. Je vous conseille de garder 30 ml, le prix d’entrée le plus bas. On en parle ' + fmt(decale(3), 'jour') + ', à notre rendez-vous.' }
    ];
    var neuf = null;
    var fini = false;

    function brouillons() { return remarques.filter(function (r) { return r.etat === 'brouillon'; }).length; }
    function placee(r) { return r.x !== null && r.y !== null; }

    function epingle(n, r, cl) {
      var p = el('button', 'rq-ep ' + cl, String(n));
      p.type = 'button';
      p.style.left = r.x + '%';
      p.style.top = r.y + '%';
      return p;
    }

    function bouton(txt, cl) {
      var b = el('button', cl, txt);
      b.type = 'button';
      return b;
    }

    function fermerConf() {
      if (conf) { conf.hidden = true; }
      if (!fini) { fin.hidden = false; }
    }

    function dessiner() {
      $$('.rq-ep', ecran).forEach(function (e) { e.remove(); });

      remarques.forEach(function (r, i) {
        if (!placee(r)) { return; }
        var p = epingle(i + 1, r, 'rq-ep-' + r.etat);
        p.setAttribute('aria-label', 'Remarque ' + (i + 1) + ', voir le texte');
        p.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var c = liste.children[i];
          if (c) {
            c.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
            c.classList.add('est-vive');
            setTimeout(function () { c.classList.remove('est-vive'); }, 1000);
          }
        });
        ecran.appendChild(p);
      });

      liste.textContent = '';
      remarques.forEach(function (r, i) {
        var li = el('li', 'rq-r rq-r-' + r.etat);
        var mot = r.etat === 'question' ? 'Répondue' : (r.etat === 'brouillon' ? 'Pas encore envoyée' : 'Envoyée');
        var h = el('p', 'rq-r-h');
        h.appendChild(el('span', 'rq-r-n', String(i + 1)));
        h.appendChild(el('span', 'rq-r-e', mot));
        if (!placee(r)) { h.appendChild(el('span', 'rq-r-g', 'Remarque générale')); }
        li.appendChild(h);
        li.appendChild(el('p', 'rq-r-t', r.t));            /* texte saisi par le client */
        if (r.quand) { li.appendChild(el('p', 'rq-r-q', r.quand)); }
        if (r.rep) {
          var rep = el('p', 'rq-r-rep');
          rep.appendChild(el('b', '', 'Maxence'));
          rep.appendChild(el('span', '', r.rep));
          li.appendChild(rep);
        }
        if (r.etat === 'brouillon' && !fini) {
          var a = el('p', 'rq-r-a');
          var sup = bouton('Retirer', 'rq-b');
          sup.setAttribute('aria-label', 'Retirer la remarque ' + (i + 1));
          sup.addEventListener('click', function () {
            remarques.splice(i, 1);
            dessiner();
            (bGen || bEnvoyer).focus();
          });
          a.appendChild(sup);
          li.appendChild(a);
        }
        liste.appendChild(li);
      });

      if (neuf) {
        var li2 = el('li', 'rq-r rq-r-ecrit');
        var h2 = el('p', 'rq-r-h');
        h2.appendChild(el('span', 'rq-r-n', String(remarques.length + 1)));
        h2.appendChild(el('span', 'rq-r-e', placee(neuf) ? 'Nouvelle remarque' : 'Nouvelle remarque générale'));
        li2.appendChild(h2);
        var lab = el('label', 'es-sr', 'Votre remarque');
        lab.htmlFor = 'rq-txt';
        var ta = el('textarea');
        ta.id = 'rq-txt';
        ta.rows = 3;
        ta.maxLength = MAX;
        ta.placeholder = placee(neuf) ? 'Qu’est-ce que vous voudriez changer ici ?' : 'Qu’est-ce que vous voudriez changer sur cette page ?';
        var act = el('p', 'rq-r-a');
        var ok = bouton('Ajouter', 'rq-b rq-b-ok');
        var ann = bouton('Annuler', 'rq-b');
        act.appendChild(ok);
        act.appendChild(ann);
        li2.appendChild(lab);
        li2.appendChild(ta);
        li2.appendChild(act);
        liste.appendChild(li2);
        ta.focus({ preventScroll: true });
        li2.scrollIntoView({ block: 'nearest', behavior: 'smooth' });

        var annuler = function () { neuf = null; dessiner(); (bGen || bEnvoyer).focus(); };
        ok.addEventListener('click', function () {
          var v = ta.value.trim().slice(0, MAX);
          if (!v) { ta.focus(); return; }
          remarques.push({ x: neuf.x, y: neuf.y, t: v, etat: 'brouillon' });
          neuf = null;
          dessiner();
          bEnvoyer.focus();
        });
        ann.addEventListener('click', annuler);
        ta.addEventListener('keydown', function (e) { if (e.key === 'Escape') { annuler(); } });

        if (placee(neuf)) {
          var tmp = epingle(remarques.length + 1, neuf, 'rq-ep-brouillon est-vive');
          tmp.tabIndex = -1;
          tmp.setAttribute('aria-hidden', 'true');
          ecran.appendChild(tmp);
        }
      }

      var nb = brouillons();
      compte.textContent = nb ? nb + ' à envoyer' : '';
      bEnvoyer.textContent = nb === 1 ? 'Envoyer ma remarque' : (nb ? 'Envoyer mes ' + nb + ' remarques' : 'Envoyer mes remarques');
      if (bGen) { bGen.hidden = fini || !!neuf; }
      if (aide) { aide.hidden = fini || remarques.length > 1 || !!neuf; }
    }

    ecran.addEventListener('click', function (e) {
      if (fini || e.target.closest('.rq-ep')) { return; }
      var r = ecran.getBoundingClientRect();
      neuf = {
        x: Math.max(3, Math.min(97, Math.round((e.clientX - r.left) / r.width * 1000) / 10)),
        y: Math.max(4, Math.min(96, Math.round((e.clientY - r.top) / r.height * 1000) / 10))
      };
      fermerConf();
      dessiner();
    });

    if (bGen) {
      bGen.addEventListener('click', function () {
        neuf = { x: null, y: null };
        fermerConf();
        dessiner();
      });
    }

    function terminer(titre, texte) {
      fini = true;
      neuf = null;
      ecran.classList.add('est-fini');
      dessiner();
      fin.hidden = true;
      if (conf) { conf.hidden = true; }
      merci.textContent = '';
      merci.appendChild(el('p', 'rq-merci-t', titre));
      merci.appendChild(el('p', '', texte));
      merci.hidden = false;
      merci.focus();
      $$('[data-badge="maq"]').forEach(function (b) { b.remove(); });
    }

    function valider() {
      remarques.forEach(function (r) { if (r.etat === 'brouillon') { r.etat = 'envoyee'; } });
      terminer('C’est validé, merci.',
        'Je commence à coder la fiche produit. Vous la verrez sur votre lien de prévisualisation dès qu’elle est prête.');
    }

    /* Valider engage : on le fait en deux temps, et on dit ce que deviennent les brouillons. */
    bValider.addEventListener('click', function () {
      if (!conf) { valider(); return; }
      var nb = brouillons();
      confX.textContent = 'Je commencerai à la coder à partir de cette version.' +
        (nb ? (nb > 1 ? ' Vos ' + nb + ' remarques non envoyées partiront avec votre validation.' : ' Votre remarque non envoyée partira avec votre validation.') : '');
      neuf = null;
      dessiner();
      fin.hidden = true;
      conf.hidden = false;
      confT.focus();
    });
    if (bOui) { bOui.addEventListener('click', valider); }
    if (bNon) { bNon.addEventListener('click', function () { fermerConf(); bValider.focus(); }); }

    bEnvoyer.addEventListener('click', function () {
      var nb = brouillons();
      if (!nb) {
        message('Touchez d’abord la maquette à l’endroit à changer, ou écrivez une remarque générale.');
        return;
      }
      remarques.forEach(function (r) { if (r.etat === 'brouillon') { r.etat = 'envoyee'; } });
      terminer(nb > 1 ? 'Vos ' + nb + ' remarques sont envoyées.' : 'Votre remarque est envoyée.',
        'Je vous réponds sous 48 h ouvrées, avec la version 2 de la maquette.');
    });

    dessiner();

    window.__es = function () {
      return {
        n: remarques.length,
        epingles: ecran.querySelectorAll('.rq-ep').length,
        brouillons: brouillons(),
        fini: fini
      };
    };
  })();

  /* ============================================================== VIDEOS ==== */
  (function () {
    var lecteur = $('[data-vl]');
    if (!lecteur) { return; }

    var CLE = 'ti-espace-videos-vues';
    var poster = $('[data-vl-poster]', lecteur);
    var lk = $('[data-vl-k]', lecteur);
    var lt = $('[data-vl-t]', lecteur);
    var lx = $('[data-vl-x]', lecteur);
    var msg = $('[data-vl-msg]', lecteur);
    var play = $('[data-vl-play]', lecteur);
    var verrou = $('[data-vl-verrou]', lecteur);
    var bVu = $('[data-vl-vu]');
    var bVuT = $('[data-vl-vu-t]');
    var bSuite = $('[data-vl-suite]');
    var cartes = $$('[data-vb]');
    var inclus = cartes.filter(function (c) { return c.getAttribute('data-acces') === 'inclus'; });
    var parId = {};
    cartes.forEach(function (c) { parId[c.getAttribute('data-id')] = c; });

    /* Progression : gardée dans ce navigateur. Dans la démonstration, Camille
       a déjà vu deux vidéos ; tant que rien n'est enregistré, on part de là. */
    var vues = (function () {
      try {
        var s = localStorage.getItem(CLE);
        if (s !== null) {
          var l = JSON.parse(s);
          if (Array.isArray(l)) { return l.filter(function (id) { return parId[id]; }); }
        }
      } catch (e) { /* stockage indisponible : on reste en mémoire */ }
      return ['tour', 'produit'];
    })();
    function garder() {
      try { localStorage.setItem(CLE, JSON.stringify(vues)); } catch (e) { /* rien */ }
    }
    function estVue(id) { return vues.indexOf(id) !== -1; }

    var courant = null;
    var tMsg = null;

    /* ---- progression de la prise en main ---- */
    var vpN = $('[data-vp-n]');
    var vpJ = $('[data-vp-jauge]');
    var vpFin = $('[data-vp-fin]');
    var vpBoutons = $$('[data-vp]');

    function majProgression() {
      var n = inclus.filter(function (c) { return estVue(c.getAttribute('data-id')); }).length;
      if (vpN) {
        vpN.textContent = '';
        vpN.appendChild(el('b', '', String(n)));
        vpN.appendChild(document.createTextNode(' sur ' + inclus.length + (n > 1 ? ' vues' : ' vue')));
      }
      if (vpJ) { vpJ.style.width = Math.round(n / inclus.length * 100) + '%'; }
      if (vpFin) {
        vpFin.textContent = n === inclus.length
          ? 'Prise en main terminée. Pour aller plus loin, les ' + (cartes.length - inclus.length) + ' autres vidéos viennent avec l’Accompagnement.'
          : 'Comprises avec votre boutique. Votre progression reste sur cet appareil.';
      }
      vpBoutons.forEach(function (b) {
        var id = b.getAttribute('data-vp');
        var v = estVue(id);
        b.classList.toggle('est-vue', v);
        b.classList.toggle('est-la', courant && courant.getAttribute('data-id') === id);
        var sr = $('[data-vp-sr]', b);
        if (sr) { sr.textContent = v ? ', vue' : ', à voir'; }
      });
      cartes.forEach(function (c) {
        var vu = $('[data-vb-vu]', c);
        if (vu) { vu.hidden = !estVue(c.getAttribute('data-id')); }
        c.classList.toggle('est-vue', estVue(c.getAttribute('data-id')));
      });
    }

    function marquer(id, oui) {
      var i = vues.indexOf(id);
      if (oui && i === -1) { vues.push(id); }
      if (!oui && i !== -1) { vues.splice(i, 1); }
      garder();
      majProgression();
      majBarre();
    }

    /* ---- lecteur ---- */
    function majBarre() {
      if (!courant) { return; }
      var ferme = courant.getAttribute('data-acces') !== 'inclus';
      var v = estVue(courant.getAttribute('data-id'));
      bVu.hidden = ferme;
      bVu.setAttribute('aria-pressed', v ? 'true' : 'false');
      bVuT.textContent = v ? 'Vue' : 'Marquer comme vue';
    }

    function choisir(c, defiler) {
      courant = c;
      var b = $('[data-vb-o]', c);
      var ferme = c.getAttribute('data-acces') !== 'inclus';
      poster.src = b.getAttribute('data-i');
      lt.textContent = b.getAttribute('data-t');
      lx.textContent = b.getAttribute('data-x');
      if (ferme) {
        lk.textContent = b.getAttribute('data-thn') + ' · avec l’Accompagnement';
      } else {
        lk.textContent = 'Prise en main · ' + (inclus.indexOf(c) + 1) + ' sur ' + inclus.length;
      }
      play.hidden = ferme;
      play.setAttribute('aria-label', 'Lire la vidéo : ' + b.getAttribute('data-t'));
      verrou.hidden = !ferme;
      lecteur.classList.toggle('est-ferme', ferme);
      msg.hidden = true;
      cartes.forEach(function (o) { o.classList.toggle('est-choisie', o === c); });
      lecteur.classList.remove('est-change');
      void lecteur.offsetWidth;
      lecteur.classList.add('est-change');
      majBarre();
      majProgression();
      if (defiler) {
        var r = lecteur.getBoundingClientRect();
        if (r.top < 0 || r.bottom > window.innerHeight) {
          lecteur.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      }
    }

    play.addEventListener('click', function () {
      msg.hidden = false;
      clearTimeout(tMsg);
      tMsg = setTimeout(function () { msg.hidden = true; }, 3600);
      if (courant) { marquer(courant.getAttribute('data-id'), true); }
    });

    bVu.addEventListener('click', function () {
      if (!courant) { return; }
      var id = courant.getAttribute('data-id');
      marquer(id, !estVue(id));
    });

    /* Suivante : la prochaine vidéo comprise pas encore vue, sinon la suivante de la bibliothèque. */
    bSuite.addEventListener('click', function () {
      var aVoir = inclus.filter(function (c) { return c !== courant && !estVue(c.getAttribute('data-id')); });
      var c = aVoir.length ? aVoir[0] : cartes[(cartes.indexOf(courant) + 1) % cartes.length];
      choisir(c, true);
      lt.setAttribute('tabindex', '-1');
      lt.focus({ preventScroll: true });
    });

    cartes.forEach(function (c) {
      $('[data-vb-o]', c).addEventListener('click', function () { choisir(c, true); });
    });
    vpBoutons.forEach(function (b) {
      b.addEventListener('click', function () {
        var c = parId[b.getAttribute('data-vp')];
        if (c) { choisir(c, window.matchMedia('(max-width: 1100px)').matches); }
      });
    });

    /* ---- recherche et filtres ---- */
    var q = $('[data-vb-q]');
    var nbEl = $('[data-vb-n]');
    var vide = $('[data-vb-vide]');
    var groupes = $$('[data-vb-g]');
    var puces = $$('[data-vb-th]');
    var acces = $$('[data-vb-a]');
    var raz = $('[data-vb-raz]');
    var theme = 'tout';
    var acc = 'tout';
    var tq = null;

    function norm(s) {
      return s.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[’]/g, '\'').toLowerCase();
    }

    function filtrer() {
      var mots = norm(q.value).split(/\s+/).filter(Boolean);
      var n = 0;
      cartes.forEach(function (c) {
        var k = c.getAttribute('data-k');
        var ok = (theme === 'tout' || c.getAttribute('data-th') === theme) &&
          (acc === 'tout' || c.getAttribute('data-acces') === acc) &&
          mots.every(function (m) { return k.indexOf(m) !== -1; });
        c.hidden = !ok;
        if (ok) { n++; }
      });
      groupes.forEach(function (g) {
        var v = $$('[data-vb]', g).filter(function (c) { return !c.hidden; }).length;
        g.hidden = v === 0;
        var gn = $('[data-vb-gn]', g);
        if (gn) { gn.textContent = v; }
      });
      vide.hidden = n > 0;
      var t = n + (n > 1 ? ' vidéos' : ' vidéo');
      if (mots.length) { t += ' pour « ' + q.value.trim() + ' »'; }
      if (theme !== 'tout') {
        var p = puces.filter(function (b) { return b.getAttribute('data-vb-th') === theme; })[0];
        if (p) { t += ' · ' + p.firstChild.nodeValue; }
      }
      if (acc === 'inclus') { t += ' · comprises'; }
      if (acc === 'plus') { t += ' · avec l’Accompagnement'; }
      nbEl.textContent = n ? t : 'Aucune vidéo';
    }

    function presser(liste, attr, val) {
      liste.forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute(attr) === val ? 'true' : 'false'); });
    }

    q.addEventListener('input', function () {
      clearTimeout(tq);
      tq = setTimeout(filtrer, 120);
    });
    q.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && q.value) { e.preventDefault(); q.value = ''; filtrer(); }
    });
    puces.forEach(function (b) {
      b.addEventListener('click', function () {
        theme = b.getAttribute('data-vb-th');
        presser(puces, 'data-vb-th', theme);
        filtrer();
      });
    });
    acces.forEach(function (b) {
      b.addEventListener('click', function () {
        acc = b.getAttribute('data-vb-a');
        presser(acces, 'data-vb-a', acc);
        filtrer();
      });
    });
    raz.addEventListener('click', function () {
      q.value = '';
      theme = 'tout';
      acc = 'tout';
      presser(puces, 'data-vb-th', theme);
      presser(acces, 'data-vb-a', acc);
      filtrer();
      q.focus();
    });

    /* Au départ : la première vidéo comprise pas encore vue. */
    var depart = inclus.filter(function (c) { return !estVue(c.getAttribute('data-id')); })[0] || inclus[0];
    choisir(depart, false);
    filtrer();

    window.__vd = function () {
      return {
        vues: vues.slice(),
        visibles: cartes.filter(function (c) { return !c.hidden; }).length,
        courant: courant && courant.getAttribute('data-id')
      };
    };
  })();

})();
