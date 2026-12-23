/* ==========================================================================
   espace.js · espace client de démonstration
   Connexion par code, suivi, dépôt de fichiers, remarques sur la maquette,
   messages, demandes d'Accompagnement, proposition.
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
  /* La dernière mise à jour est datée de 9 h 20 : avant cette heure, l'histoire en reste à la veille. */
  if (maintenant.getHours() * 60 + maintenant.getMinutes() < 560) { ANCRE.setDate(ANCRE.getDate() - 1); }
  while (!ouvre(ANCRE)) { ANCRE.setDate(ANCRE.getDate() - 1); }
  function decale(n) {
    var d = new Date(ANCRE), pas = n < 0 ? -1 : 1, r = Math.abs(n);
    while (r > 0) { d.setDate(d.getDate() + pas); if (ouvre(d)) { r--; } }
    return d;
  }
  /* Accompagnement : les mois vont de date à date. Le mois en cours a commencé douze jours ouvrés
     plus tôt (jamais après le 28, pour que chaque mois ait ce jour-là).
     data-p : numéro du mois (0 = en cours, -1 = le précédent) ; data-b="fin" : son dernier jour ;
     data-k : tant de jours après son début, ramené à un jour ouvré ; data-plus : jours ajoutés ensuite. */
  var MOIS0 = decale(-12);
  if (MOIS0.getDate() > 28) { MOIS0.setDate(28); }
  function mois(n) { return new Date(MOIS0.getFullYear(), MOIS0.getMonth() + n, MOIS0.getDate()); }
  function dateDe(e) {
    if (!e.hasAttribute('data-p')) { return decale(+e.getAttribute('data-j')); }
    var n = +e.getAttribute('data-p'), k = e.getAttribute('data-k'), d;
    if (e.getAttribute('data-b') === 'fin') { d = mois(n + 1); d.setDate(d.getDate() - 1); } else { d = mois(n); }
    if (k !== null) {
      d.setDate(d.getDate() + (+k));
      while (!ouvre(d)) { d.setDate(d.getDate() + (+k < 0 ? -1 : 1)); }
    }
    d.setDate(d.getDate() + (+e.getAttribute('data-plus') || 0));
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
      case 'la': return fmt(d, 'l') + ' ' + d.getFullYear();
      case 'jla': return fmt(d, 'jl') + ' ' + d.getFullYear();
      case 'JLA': return cap(fmt(d, 'jla'));
      case 'an': return String(d.getFullYear());
      case 'aujl': return ecartJours(d) === 0 ? 'aujourd’hui' : fmt(d, 'jl');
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
  $$('[data-j], [data-p]').forEach(function (e) {
    var d = dateDe(e);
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

  /* ------------------------------------------------------ ÉTAT GARDÉ ---- */
  /* Ce que le visiteur fait (valider, déposer, écrire) se retrouve d'un écran à
     l'autre, dans cet onglet seulement. « Se déconnecter » remet tout à zéro. */
  var CLE = 'ti-espace-demo';
  function lire() {
    try { return JSON.parse(sessionStorage.getItem(CLE)) || {}; } catch (e) { return {}; }
  }
  function garder(cle, valeur) {
    var s = lire();
    s[cle] = valeur;
    try { sessionStorage.setItem(CLE, JSON.stringify(s)); } catch (e) { /* stockage indisponible */ }
  }
  function ajouter(cle, valeur) { garder(cle, (lire()[cle] || []).concat([valeur])); }
  function heure(d) { return d.getHours() + NB + 'h' + NB + ('0' + d.getMinutes()).slice(-2); }
  function coche() {
    var s = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    s.setAttribute('class', 'es-ic');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    var p = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    p.setAttribute('d', 'm5 12.5 4.5 4.5L19 7.5');
    s.appendChild(p);
    return s;
  }
  /* Bandeau « c'est fait », posé juste avant un élément. */
  function bandeau(avant, txt, muet) {
    var p = el('p', 'ok-bandeau');
    p.setAttribute('role', 'status');
    p.tabIndex = -1;
    p.appendChild(coche());
    p.appendChild(el('span', '', txt));
    avant.parentNode.insertBefore(p, avant);
    if (!muet) { p.focus({ preventScroll: true }); p.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); }
    return p;
  }
  function badges(nom, n) {
    $$('[data-badge="' + nom + '"]').forEach(function (b) {
      if (n > 0) { b.firstChild.nodeValue = n; } else { b.remove(); }
    });
  }
  (function () {
    var s = lire();
    if (s.maq) { badges('maq', 0); }
    badges('dossier', 2 - (s.photos ? 1 : 0) - (s.mentions ? 1 : 0));
  })();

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
    var formC = $('[data-cx-code]', cx);
    var code = $('#cx-code', cx);
    var errC = $('[data-cx-err-code]', cx);
    var CODE = '482913';
    var essais = 5;
    try { sessionStorage.removeItem(CLE); } catch (e) { /* rien */ }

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

    code.addEventListener('input', function () {
      var v = code.value.replace(/\D/g, '').slice(0, 6);
      code.value = v.length > 3 ? v.slice(0, 3) + ' ' + v.slice(3) : v;
      errC.hidden = true;
      code.removeAttribute('aria-invalid');
    });
    formC.addEventListener('submit', function (e) {
      e.preventDefault();
      if (code.value.replace(/\D/g, '') === CODE) { location.href = 'index.html'; return; }
      essais = Math.max(1, essais - 1);
      errC.textContent = 'Ce code ne correspond pas. Vérifiez les 6' + NB + 'chiffres (encore ' + essais + (essais > 1 ? ' essais).' : ' essai).');
      errC.hidden = false;
      code.setAttribute('aria-invalid', 'true');
      code.setAttribute('aria-describedby', 'cx-err-code');
      code.focus();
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

    var total = 6;
    var recus = 4;
    var compte = $('[data-fx-compte]');
    var jauge = $('[data-fx-jauge]');
    var reste = $('[data-fx-reste]');
    var totalG = $('[data-dz-total]');
    var general = $('[data-dz-general]');

    function poids(o) {
      if (o < 1024) { return o + NB + 'o'; }
      if (o < 1024 * 1024) { return Math.round(o / 1024) + NB + 'Ko'; }
      return (o / 1024 / 1024).toFixed(1).replace('.', ',') + NB + 'Mo';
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
      return fmt(d, 'j');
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
      if (compte) { badges('dossier', r); }
      var titre = $('[data-fx-titre]');
      if (titre) {
        titre.firstChild.nodeValue = r === 0 ? 'Tout est arrivé, ' : 'Il me manque ';
        titre.lastChild.textContent = r === 0 ? 'merci.' : (r === 1 ? 'une chose.' : 'deux choses.');
      }
    }

    zones.forEach(function (dz) {
      var input = $('[data-dz-input]', dz);
      var liste = dz.parentNode.querySelector('[data-dz-liste]');
      var attendu = dz.closest('[data-fx-a]');

      function avaler(fichiers, muet) {
        var l = Array.prototype.slice.call(fichiers || []);
        if (!l.length) { return; }
        l.forEach(function (f) {
          if (!muet) { ajouter(attendu ? attendu.getAttribute('data-fx-a') : 'autre-' + document.body.getAttribute('data-projet'), { name: f.name, size: f.size }); }
          liste.appendChild(ligne(f));
          if (general && !attendu && totalG) {
            var nf = general.children.length + liste.children.length;
            totalG.textContent = nf + (nf > 1 ? ' fichiers' : ' fichier');
          }
        });
        if (attendu && !attendu.classList.contains('est-recu')) {
          attendu.classList.add('est-recu');
          var q = $('[data-fx-q]', attendu);
          if (q) {
            q.className = 'es-chip es-chip-ok';
            q.textContent = 'Reçu, je vérifie';
          }
          recus = Math.min(total, recus + 1);
          majCompte();
        }
        if (muet) { return; }
        message(l.length > 1 ? l.length + ' fichiers déposés. Merci, c’est bien reçu.' : 'Fichier déposé. Merci, c’est bien reçu.');
      }

      var deja = lire()[attendu ? attendu.getAttribute('data-fx-a') : 'autre-' + document.body.getAttribute('data-projet')];
      if (deja) { avaler(deja, true); }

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
          rep.appendChild(el('b', '', 'Max'));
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

    function terminer(titre, texte, muet) {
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
      if (!muet) { merci.focus(); }
      badges('maq', 0);
      var et = $('[data-rq-etat]');
      if (et) { et.className = 'est-ok'; et.textContent = lire().maq && lire().maq.t === 'validee' ? 'Validée par vous' : 'Remarques envoyées'; }
      var tt = $('[data-rq-titre]');
      if (tt) { tt.textContent = lire().maq && lire().maq.t === 'validee' ? 'est validée.' : 'est entre mes mains.'; }
      var ar = $('[data-rq-ar]');
      if (ar && lire().maq && lire().maq.t === 'remarques') { ar.textContent = '2 allers-retours utilisés sur les 2 inclus'; }
    }

    function valider(muet) {
      if (muet !== true) { garder('maq', { t: 'validee', q: Date.now(), l: remarques.filter(function (r) { return r.etat === 'brouillon'; }) }); }
      remarques.forEach(function (r) { if (r.etat === 'brouillon') { r.etat = 'envoyee'; } });
      terminer('C’est validé, merci.',
        'Je commence à coder la fiche produit. Vous la verrez sur votre lien privé dès qu’elle est prête.', muet === true);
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

    function finRemarques(nb, muet) {
      remarques.forEach(function (r) { if (r.etat === 'brouillon') { r.etat = 'envoyee'; } });
      terminer(nb > 1 ? 'Vos ' + nb + ' remarques sont envoyées.' : 'Votre remarque est envoyée.',
        'Je vous réponds sous 24' + NB + 'h ouvrées, puis je vous dépose la version 2 de la maquette.', muet);
    }

    bEnvoyer.addEventListener('click', function () {
      var nb = brouillons();
      if (!nb) {
        message('Touchez d’abord la maquette à l’endroit à changer, ou écrivez une remarque générale.');
        return;
      }
      garder('maq', { t: 'remarques', n: nb, q: Date.now(), l: remarques.filter(function (r) { return r.etat === 'brouillon'; }) });
      finRemarques(nb);
    });

    dessiner();

    /* Déjà validée, ou remarques déjà envoyées, dans cet onglet : on retrouve l'écran comme on l'a laissé. */
    var avant = lire().maq;
    if (avant) {
      remarques = remarques.concat(avant.l || []);
      if (avant.t === 'validee') { valider(true); } else { finRemarques(avant.n, true); }
    }

  })();

  /* =============================================================== SUIVI ==== */
  (function () {
    var taches = $('[data-taches]');
    if (!taches) { return; }
    var s = lire();
    var faites = $('[data-deja]');

    /* La maquette validée passe dans « Déjà fait » ; un dépôt reste là le temps que je vérifie. */
    var tMaq = $('[data-tache="maq"]', taches);
    if (s.maq) {
      tMaq.remove();
      var li = el('li');
      li.appendChild(coche());
      li.appendChild(el('span', '', s.maq.t === 'validee' ? 'Valider la fiche produit, version 1' : 'Envoyer vos remarques sur la fiche produit, version 1'));
      li.appendChild(el('time', '', fmt(new Date(s.maq.q), 'j')));
      $('ul', faites).insertBefore(li, $('ul', faites).firstChild);
      $('summary span', faites).textContent = $$('li', faites).length;
      $('[data-etat-x]').textContent = s.maq.t === 'validee'
        ? 'Votre page d’accueil et votre fiche produit sont validées, merci. Je passe à leur intégration.'
        : 'Votre page d’accueil est validée, je l’intègre déjà. Vos remarques sur la fiche produit sont arrivées : je prépare la version 2.';
    }
    ['photos', 'mentions'].forEach(function (cle) {
      if (!s[cle]) { return; }
      var t = $('[data-tache="' + cle + '"]', taches);
      t.classList.add('est-recu');
      var r = el('p', 't-recu');
      r.appendChild(coche());
      r.appendChild(el('span', '', 'Reçu, je vérifie et je vous dis.'));
      $('.es-tache-c', t).appendChild(r);
      $('.es-tache-q', t).textContent = '';
      $('.es-btn', t).firstChild.nodeValue = 'Voir l’envoi';
    });
    $$('.es-tache', taches).forEach(function (t, i) { $('.es-tache-n', t).textContent = i + 1; });

    var reste = $$('.es-tache:not(.est-recu)', taches);
    var nb = $('[data-taches-n]');
    var vous = $('[data-vous]');
    if (reste.length === 3) { return; }
    if (!taches.children.length) { taches.hidden = true; }
    if (!reste.length) {
      nb.textContent = 'tout est arrivé';
      vous.parentNode.className = 'est-ok';
      vous.textContent = 'Rien à faire pour l’instant. Dès que j’ai besoin de vous, c’est écrit ici.';
      return;
    }
    nb.firstChild.nodeValue = (reste.length > 1 ? '2 choses' : 'Une chose') + ' d’ici ';
    nb.lastChild.textContent = fmt(decale(+reste[reste.length - 1].getAttribute('data-jour')), 'jour');
    vous.textContent = '';
    vous.appendChild(el('b', '', $('h3', reste[0]).textContent));
    vous.appendChild(document.createTextNode(', avant ' + fmt(decale(+reste[0].getAttribute('data-jour')), 'jj') + (reste.length > 1 ? ' Puis un autre envoi.' : '')));
  })();

  /* ========================================================== HISTORIQUE ==== */
  (function () {
    var fil = $('[data-historique]');
    if (!fil) { return; }
    var s = lire();
    if (!s.maq) { return; }
    var q = new Date(s.maq.q);
    var li = el('li', 'est-client est-neuf');
    var t = el('time', '', fmt(q, 'JLA') + ', ' + heure(q));
    t.setAttribute('datetime', q.toISOString());
    var p = el('p');
    p.appendChild(el('b', '', 'Vous'));
    p.appendChild(document.createTextNode(s.maq.t === 'validee'
      ? ' avez validé « Fiche produit », version 1.'
      : ' avez envoyé ' + (s.maq.n > 1 ? s.maq.n + ' remarques' : 'une remarque') + ' sur « Fiche produit », version 1.'));
    li.appendChild(t);
    li.appendChild(p);
    fil.insertBefore(li, fil.firstChild);
  })();

  /* ============================================================ MESSAGES ==== */
  (function () {
    var form = $('[data-ms-form]');
    if (!form) { return; }
    var liste = $('[data-ms-liste]');
    var champ = $('textarea', form);
    var cle = 'ms-' + document.body.getAttribute('data-projet');

    function poser(m) {
      var q = new Date(m.q);
      var li = el('li', 'ms-m ms-client');
      li.appendChild(el('p', 'ms-q', form.getAttribute('data-prenom') + ' · ' + (ecartJours(new Date(q.getFullYear(), q.getMonth(), q.getDate())) === 0 ? 'Aujourd’hui' : fmt(q, 'JJ')) + ', ' + heure(q)));
      li.appendChild(el('p', '', m.t));                    /* texte saisi par le client */
      liste.appendChild(li);
    }
    (lire()[cle] || []).forEach(poser);

    var sujet = /[?&]sujet=(\w+)/.exec(location.search);
    var amorce = { appel: 'Un point à ajouter pour notre appel : ', proposition: 'Une question sur la proposition : ' };
    if (sujet && amorce[sujet[1]]) {
      champ.value = amorce[sujet[1]];
      champ.focus({ preventScroll: true });
      champ.setSelectionRange(champ.value.length, champ.value.length);
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = champ.value.trim();
      if (!v) { champ.focus(); return; }
      var m = { t: v, q: Date.now() };
      ajouter(cle, m);
      poser(m);
      champ.value = '';
      liste.lastChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      message('Message envoyé. Je vous réponds sous 24' + NB + 'h ouvrées.');
    });
  })();

  /* ====================================================== ACCOMPAGNEMENT ==== */
  (function () {
    var form = $('[data-ac-form]');
    if (!form) { return; }
    var liste = $('[data-ac-liste]');
    var nb = $('[data-ac-n]');
    var titre = $('#d-titre', form);
    var detail = $('#d-detail', form);

    function poser(d) {
      var li = el('li', 'ac-d est-neuf');
      var t = el('div');
      t.appendChild(el('h3', '', d.t));                    /* texte saisi par le client */
      t.appendChild(el('p', 'ac-d-m', 'Depuis votre espace · Aujourd’hui, ' + heure(new Date(d.q))));
      li.appendChild(t);
      li.appendChild(el('span', 'es-chip', 'Reçue'));
      if (d.d) { li.appendChild(el('p', 'ac-d-x', d.d)); }
      li.appendChild(el('p', 'ac-d-x', 'Je vous réponds sous 24' + NB + 'h ouvrées, avec le temps que cela prend.'));
      liste.insertBefore(li, liste.firstChild);
      nb.textContent = liste.children.length + ' demandes';
    }
    (lire().demandes || []).forEach(poser);

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = titre.value.trim();
      if (!v) { titre.setAttribute('aria-invalid', 'true'); titre.focus(); return; }
      var d = { t: v, d: detail.value.trim(), q: Date.now() };
      ajouter('demandes', d);
      poser(d);
      form.reset();
      message('Demande enregistrée. Je vous réponds sous 24' + NB + 'h ouvrées.');
      liste.firstChild.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    });
    titre.addEventListener('input', function () { titre.removeAttribute('aria-invalid'); });
  })();

  /* ========================================================= PROPOSITION ==== */
  (function () {
    var form = $('[data-pp]');
    if (!form) { return; }
    var cases = $$('input[type="checkbox"]', form);
    var total = $('[data-pp-total]', form);
    var fin = $('[data-pp-fin]', form);
    var question = $('[data-pp-question]');
    var base = +form.getAttribute('data-pp');

    function compter() {
      var t = cases.reduce(function (s, c) { return s + (c.checked ? +c.getAttribute('data-prix') : 0); }, base);
      total.textContent = String(t).replace(/(\d)(\d{3})$/, '$1' + NB + '$2') + NB + '€';
    }
    function accepte(a, muet) {
      cases.forEach(function (c, i) { c.checked = a.o.indexOf(i) !== -1; c.disabled = true; });
      compter();
      var q = new Date(a.q);
      bandeau(fin, 'Vous avez donné votre accord le ' + fmt(q, 'jl') + ' à ' + heure(q) + '. Le devis à signer suit sous 24' + NB + 'h ouvrées.', muet);
      fin.remove();
      if (question) { question.hidden = true; }
    }
    cases.forEach(function (c) { c.addEventListener('change', compter); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var a = { o: cases.map(function (c, i) { return c.checked ? i : -1; }).filter(function (i) { return i >= 0; }), q: Date.now() };
      garder('accord', a);
      accepte(a);
    });
    compter();
    if (lire().accord) { accepte(lire().accord, true); }
  })();

})();
