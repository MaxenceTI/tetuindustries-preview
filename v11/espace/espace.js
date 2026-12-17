/* ==========================================================================
   espace.js · connexion par lien, depot de fichiers, remarques sur la maquette
   ========================================================================== */
(function () {
  'use strict';

  /* ======================================================== CONNEXION ==== */
  (function () {
    var cx = document.querySelector('[data-cx]');
    if (!cx) { return; }

    var form = cx.querySelector('[data-cx-form]');
    var un   = cx.querySelector('[data-cx-1]');
    var deux = cx.querySelector('[data-cx-2]');
    var err  = cx.querySelector('[data-cx-err]');
    var vu   = cx.querySelector('[data-cx-mail]');
    var ret  = cx.querySelector('[data-cx-retour]');
    var champ = cx.querySelector('#cx-mail');

    function valide(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = champ.value.trim();
      if (!valide(v)) {
        err.hidden = false;
        champ.setAttribute('aria-invalid', 'true');
        champ.focus();
        return;
      }
      err.hidden = true;
      champ.removeAttribute('aria-invalid');
      vu.textContent = v;
      un.hidden = true;
      deux.hidden = false;
      deux.querySelector('.cx-h').focus && deux.querySelector('.cx-h').focus();
    });

    champ.addEventListener('input', function () { err.hidden = true; });

    ret.addEventListener('click', function () {
      deux.hidden = true;
      un.hidden = false;
      champ.focus();
      champ.select();
    });
  })();

  /* ========================================================= FICHIERS ==== */
  (function () {
    var dz = document.querySelector('[data-dz]');
    if (!dz) { return; }

    var input = dz.querySelector('[data-dz-input]');
    var liste = document.querySelector('[data-dz-liste]');
    var bloc  = dz.closest('.es-bl');
    var compteur = bloc ? bloc.querySelector('.es-bl-t span') : null;

    var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];

    function poids(o) {
      if (o < 1024) { return o + ' o'; }
      if (o < 1024 * 1024) { return Math.round(o / 1024) + ' Ko'; }
      return (o / 1024 / 1024).toFixed(1).replace('.', ',') + ' Mo';
    }
    function genre(nom) {
      var e = (nom.split('.').pop() || '').toLowerCase();
      if (['jpg', 'jpeg', 'png', 'gif', 'webp', 'svg', 'heic', 'avif'].indexOf(e) !== -1) { return 'img'; }
      if (e === 'pdf') { return 'pdf'; }
      return 'doc';
    }
    function aujourdhui() {
      var d = new Date();
      return 'Déposé le ' + d.getDate() + ' ' + MOIS[d.getMonth()];
    }

    function ajouter(f) {
      var li = document.createElement('li');
      li.className = 'fi est-neuf';
      li.innerHTML =
        '<span class="fi-t fi-t-' + genre(f.name) + '" aria-hidden="true"></span>' +
        '<span class="fi-n"><b></b><i></i></span>' +
        '<span class="fi-a">Reçu</span>';
      li.querySelector('b').textContent = f.name;
      li.querySelector('i').textContent = aujourdhui() + ' · ' + poids(f.size);
      liste.insertBefore(li, liste.firstChild);
      if (compteur) { compteur.textContent = liste.children.length; }
    }

    function avaler(fichiers) {
      Array.prototype.slice.call(fichiers).forEach(ajouter);
    }

    dz.addEventListener('click', function () { input.click(); });
    dz.addEventListener('keydown', function (e) {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
    });
    input.addEventListener('change', function () { avaler(input.files); input.value = ''; });

    ['dragenter', 'dragover'].forEach(function (n) {
      dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.add('est-survol'); });
    });
    ['dragleave', 'drop'].forEach(function (n) {
      dz.addEventListener(n, function (e) { e.preventDefault(); dz.classList.remove('est-survol'); });
    });
    dz.addEventListener('drop', function (e) {
      if (e.dataTransfer && e.dataTransfer.files) { avaler(e.dataTransfer.files); }
    });
  })();

  /* ======================================================== REMARQUES ==== */
  (function () {
    var ecran = document.querySelector('[data-rq-ecran]');
    if (!ecran) { return; }

    var liste  = document.querySelector('[data-rq-liste]');
    var compte = document.querySelector('[data-rq-compte]');
    var jauge  = document.querySelector('[data-rq-jauge]');

    var ETATS = {
      envoyee: { n: 1, mot: 'Envoyée' },
      vue:     { n: 2, mot: 'Vue' },
      traitee: { n: 3, mot: 'Traitée' },
      validee: { n: 4, mot: 'Validée' }
    };

    var remarques = [
      { x: 31, y: 18, t: 'Le menu est trop chargé, on ne sait pas où cliquer en premier.', etat: 'validee',
        rep: 'J’ai ramené le menu à quatre entrées et mis Boutique en premier.' },
      { x: 62, y: 37, t: 'La phrase d’accroche ne dit pas qu’on est un atelier français.', etat: 'traitee',
        rep: 'Remplacée par « Grès émaillé, tourné à Limoges ». Dites-moi si ça vous va.' },
      { x: 24, y: 63, t: 'La photo du bol est trop sombre par rapport aux autres.', etat: 'vue', rep: null }
    ];

    var neuf = null;      /* la remarque en cours d ecriture */

    function dessiner() {
      /* les epingles */
      Array.prototype.slice.call(ecran.querySelectorAll('.rq-ep')).forEach(function (e) { e.remove(); });
      remarques.forEach(function (r, i) {
        var p = document.createElement('button');
        p.type = 'button';
        p.className = 'rq-ep rq-ep-' + ETATS[r.etat].n;
        p.style.left = r.x + '%';
        p.style.top = r.y + '%';
        p.textContent = i + 1;
        p.setAttribute('aria-label', 'Remarque ' + (i + 1) + ', ' + ETATS[r.etat].mot);
        p.addEventListener('click', function (ev) {
          ev.stopPropagation();
          var c = liste.children[i];
          if (c) { c.scrollIntoView({ block: 'nearest', behavior: 'smooth' }); c.classList.add('est-vive');
            setTimeout(function () { c.classList.remove('est-vive'); }, 900); }
        });
        ecran.appendChild(p);
      });
      if (remarques.length) { ecran.classList.add('est-pose'); }

      /* la liste */
      liste.innerHTML = '';
      remarques.forEach(function (r, i) {
        var li = document.createElement('li');
        li.className = 'rq-r rq-r-' + ETATS[r.etat].n;
        var h = '<p class="rq-r-h"><span class="rq-r-n">Remarque ' + (i + 1) + '</span>' +
                '<span class="rq-r-e">' + ETATS[r.etat].mot + '</span></p>' +
                '<p class="rq-r-t"></p>';
        if (r.rep) { h += '<p class="rq-r-rep"><b>Ma réponse</b><span></span></p>'; }
        if (r.etat === 'traitee') {
          h += '<p class="rq-r-a"><button type="button" class="rq-b rq-b-ok" data-ok="' + i + '">C’est bon pour moi</button></p>';
        }
        if (r.etat === 'envoyee') {
          h += '<p class="rq-r-a"><button type="button" class="rq-b" data-sup="' + i + '">Supprimer</button></p>';
        }
        li.innerHTML = h;
        li.querySelector('.rq-r-t').textContent = r.t;
        if (r.rep) { li.querySelector('.rq-r-rep span').textContent = r.rep; }
        liste.appendChild(li);
      });

      /* la zone d ecriture */
      if (neuf) {
        var li2 = document.createElement('li');
        li2.className = 'rq-r rq-r-1';
        li2.innerHTML =
          '<p class="rq-r-h"><span class="rq-r-n">Nouvelle remarque</span><span class="rq-r-e">À écrire</span></p>' +
          '<div class="rq-neuf"><textarea placeholder="Qu’est-ce qui ne va pas à cet endroit ?" aria-label="Votre remarque"></textarea>' +
          '<p class="rq-r-a"><button type="button" class="rq-b rq-b-ok" data-env>Envoyer</button>' +
          '<button type="button" class="rq-b" data-ann>Annuler</button></p></div>';
        liste.appendChild(li2);
        var ta = li2.querySelector('textarea');
        ta.focus();
        li2.querySelector('[data-env]').addEventListener('click', function () {
          var v = ta.value.trim();
          if (!v) { ta.focus(); return; }
          remarques.push({ x: neuf.x, y: neuf.y, t: v, etat: 'envoyee', rep: null });
          neuf = null;
          dessiner();
        });
        li2.querySelector('[data-ann]').addEventListener('click', function () { neuf = null; dessiner(); });

        var tmp = document.createElement('span');
        tmp.className = 'rq-ep rq-ep-1 est-vive';
        tmp.style.left = neuf.x + '%';
        tmp.style.top = neuf.y + '%';
        tmp.textContent = remarques.length + 1;
        ecran.appendChild(tmp);
      }

      /* les boutons */
      Array.prototype.slice.call(liste.querySelectorAll('[data-ok]')).forEach(function (b) {
        b.addEventListener('click', function () {
          remarques[+b.getAttribute('data-ok')].etat = 'validee';
          dessiner();
        });
      });
      Array.prototype.slice.call(liste.querySelectorAll('[data-sup]')).forEach(function (b) {
        b.addEventListener('click', function () {
          remarques.splice(+b.getAttribute('data-sup'), 1);
          dessiner();
        });
      });

      /* le compte */
      var faites = remarques.filter(function (r) { return r.etat === 'traitee' || r.etat === 'validee'; }).length;
      compte.textContent = remarques.length + (remarques.length > 1 ? ' remarques' : ' remarque') +
        ' · ' + faites + (faites > 1 ? ' traitées' : ' traitée');
      jauge.style.width = (remarques.length ? Math.round(faites / remarques.length * 100) : 0) + '%';
    }

    ecran.addEventListener('click', function (e) {
      if (e.target.closest('.rq-ep')) { return; }
      var r = ecran.getBoundingClientRect();
      neuf = {
        x: Math.round((e.clientX - r.left) / r.width * 1000) / 10,
        y: Math.round((e.clientY - r.top) / r.height * 1000) / 10
      };
      dessiner();
    });

    dessiner();

    /* marqueur de lecture pour les captures */
    window.__es = function () {
      return {
        n: remarques.length,
        epingles: ecran.querySelectorAll('.rq-ep').length,
        compte: compte.textContent,
        jauge: jauge.style.width,
        etats: remarques.map(function (r) { return r.etat; })
      };
    };
  })();

})();
