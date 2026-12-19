/* ==========================================================================
   espace.js · espace client de démonstration
   Connexion par lien, dépôt de fichiers, remarques sur la maquette, vidéos.
   Aucun script inline dans les pages (CSP) : tout le comportement est ici.
   Rien n'est envoyé : c'est une démonstration.
   ========================================================================== */
(function () {
  'use strict';

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }

  /* ------------------------------------------------------------ MESSAGE ---- */
  var toastEl = null, toastT = null;
  function message(txt) {
    if (!toastEl) {
      toastEl = document.createElement('p');
      toastEl.className = 'es-toast';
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
      message('Démonstration : dans votre espace, le PDF se télécharge ici.');
    });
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
      var li = document.createElement('li');
      li.className = 'fx-f est-neuf';
      li.innerHTML =
        '<span class="fx-t fx-t-' + g + '" aria-hidden="true">' + g.toUpperCase() + '</span>' +
        '<span class="fx-f-n"><b></b><i></i></span>' +
        '<span class="fx-etat est-ok">Reçu</span>';
      li.querySelector('b').textContent = f.name;
      li.querySelector('i').textContent = date() + ' · ' + poids(f.size);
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
          if (general && !attendu) {
            if (totalG) {
              var n = general.children.length + liste.children.length;
              totalG.textContent = n + ' fichiers';
            }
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

    /* etat : 'question' (déjà posée, j'ai répondu), 'brouillon' (pas encore envoyée), 'envoyee' */
    var remarques = [
      { x: 74, y: 67, t: 'Le format 50 ml pourrait-il être choisi par défaut ?', etat: 'question',
        quand: 'Vous · samedi 5 déc.',
        rep: 'C’est possible. Je vous conseille de garder 30 ml, le prix d’entrée le plus bas. On en parle jeudi.' }
    ];
    var neuf = null;
    var fini = false;

    function brouillons() { return remarques.filter(function (r) { return r.etat === 'brouillon'; }).length; }

    function epingle(n, r, cl) {
      var p = document.createElement('button');
      p.type = 'button';
      p.className = 'rq-ep ' + cl;
      p.style.left = r.x + '%';
      p.style.top = r.y + '%';
      p.textContent = n;
      return p;
    }

    function dessiner() {
      $$('.rq-ep', ecran).forEach(function (e) { e.remove(); });

      remarques.forEach(function (r, i) {
        var p = epingle(i + 1, r, 'rq-ep-' + r.etat);
        p.setAttribute('aria-label', 'Remarque ' + (i + 1));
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

      liste.innerHTML = '';
      remarques.forEach(function (r, i) {
        var li = document.createElement('li');
        li.className = 'rq-r rq-r-' + r.etat;
        var mot = r.etat === 'question' ? 'Répondue' : (r.etat === 'brouillon' ? 'Pas encore envoyée' : 'Envoyée');
        var h = '<p class="rq-r-h"><span class="rq-r-n">' + (i + 1) + '</span><span class="rq-r-e">' + mot + '</span></p>' +
          '<p class="rq-r-t"></p>';
        if (r.quand) { h += '<p class="rq-r-q"></p>'; }
        if (r.rep) { h += '<p class="rq-r-rep"><b>Maxence</b><span></span></p>'; }
        if (r.etat === 'brouillon' && !fini) {
          h += '<p class="rq-r-a"><button type="button" class="rq-b" data-sup="' + i + '">Retirer</button></p>';
        }
        li.innerHTML = h;
        li.querySelector('.rq-r-t').textContent = r.t;
        if (r.quand) { li.querySelector('.rq-r-q').textContent = r.quand; }
        if (r.rep) { li.querySelector('.rq-r-rep span').textContent = r.rep; }
        liste.appendChild(li);
      });

      if (neuf) {
        var li2 = document.createElement('li');
        li2.className = 'rq-r rq-r-ecrit';
        li2.innerHTML =
          '<p class="rq-r-h"><span class="rq-r-n">' + (remarques.length + 1) + '</span><span class="rq-r-e">Nouvelle remarque</span></p>' +
          '<label class="es-sr" for="rq-txt">Votre remarque</label>' +
          '<textarea id="rq-txt" rows="3" placeholder="Qu’est-ce que vous voudriez changer ici ?"></textarea>' +
          '<p class="rq-r-a"><button type="button" class="rq-b rq-b-ok" data-ajout>Ajouter</button>' +
          '<button type="button" class="rq-b" data-ann>Annuler</button></p>';
        liste.appendChild(li2);
        var ta = li2.querySelector('textarea');
        ta.focus({ preventScroll: true });
        li2.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
        li2.querySelector('[data-ajout]').addEventListener('click', function () {
          var v = ta.value.trim();
          if (!v) { ta.focus(); return; }
          remarques.push({ x: neuf.x, y: neuf.y, t: v, etat: 'brouillon' });
          neuf = null;
          dessiner();
        });
        li2.querySelector('[data-ann]').addEventListener('click', function () { neuf = null; dessiner(); });
        ta.addEventListener('keydown', function (e) {
          if (e.key === 'Escape') { neuf = null; dessiner(); }
        });

        var tmp = epingle(remarques.length + 1, neuf, 'rq-ep-brouillon est-vive');
        tmp.tabIndex = -1;
        tmp.setAttribute('aria-hidden', 'true');
        ecran.appendChild(tmp);
      }

      $$('[data-sup]', liste).forEach(function (b) {
        b.addEventListener('click', function () {
          remarques.splice(+b.getAttribute('data-sup'), 1);
          dessiner();
        });
      });

      var nb = brouillons();
      compte.textContent = nb ? nb + ' à envoyer' : '';
      bEnvoyer.textContent = nb === 1 ? 'Envoyer ma remarque' : (nb ? 'Envoyer mes ' + nb + ' remarques' : 'Envoyer mes remarques');
      if (aide) { aide.hidden = fini || remarques.length > 1 || !!neuf; }
    }

    ecran.addEventListener('click', function (e) {
      if (fini || e.target.closest('.rq-ep')) { return; }
      var r = ecran.getBoundingClientRect();
      neuf = {
        x: Math.max(3, Math.min(97, Math.round((e.clientX - r.left) / r.width * 1000) / 10)),
        y: Math.max(4, Math.min(96, Math.round((e.clientY - r.top) / r.height * 1000) / 10))
      };
      dessiner();
    });

    function terminer(html) {
      fini = true;
      neuf = null;
      ecran.classList.add('est-fini');
      dessiner();
      fin.hidden = true;
      merci.innerHTML = html;
      merci.hidden = false;
      merci.focus();
      $$('[data-badge="maq"]').forEach(function (b) { b.remove(); });
    }

    bValider.addEventListener('click', function () {
      remarques.forEach(function (r) { if (r.etat === 'brouillon') { r.etat = 'envoyee'; } });
      terminer('<p class="rq-merci-t">C’est validé, merci.</p>' +
        '<p>Je commence à coder la fiche produit. Vous la verrez sur votre lien de prévisualisation dès qu’elle est prête.</p>');
    });

    bEnvoyer.addEventListener('click', function () {
      var nb = brouillons();
      if (!nb) {
        message('Cliquez d’abord sur la maquette, à l’endroit à changer.');
        return;
      }
      remarques.forEach(function (r) { if (r.etat === 'brouillon') { r.etat = 'envoyee'; } });
      terminer('<p class="rq-merci-t">' + (nb > 1 ? 'Vos ' + nb + ' remarques sont envoyées.' : 'Votre remarque est envoyée.') + '</p>' +
        '<p>Je vous réponds sous 48 h ouvrées, avec la version 2 de la maquette.</p>');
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
    var lecteur = $('[data-vd-lecteur]');
    if (!lecteur) { return; }

    var poster = $('[data-vd-poster]', lecteur);
    var titre = $('[data-vd-titre]', lecteur);
    var duree = $('[data-vd-duree]', lecteur);
    var num = $('[data-vd-num]', lecteur);
    var msg = $('[data-vd-msg]', lecteur);
    var play = $('[data-vd-play]', lecteur);
    var boutons = $$('[data-vd]');
    var t = null;

    boutons.forEach(function (b) {
      b.addEventListener('click', function () {
        boutons.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        poster.src = b.getAttribute('data-i');
        titre.textContent = b.getAttribute('data-t');
        duree.textContent = b.getAttribute('data-d');
        num.textContent = +b.getAttribute('data-vd') + 1;
        msg.hidden = true;
        lecteur.classList.remove('est-change');
        void lecteur.offsetWidth;
        lecteur.classList.add('est-change');
        if (window.matchMedia('(max-width: 899px)').matches) {
          lecteur.scrollIntoView({ block: 'start', behavior: 'smooth' });
        }
      });
    });

    play.addEventListener('click', function () {
      msg.hidden = false;
      clearTimeout(t);
      t = setTimeout(function () { msg.hidden = true; }, 3600);
    });
  })();

})();
