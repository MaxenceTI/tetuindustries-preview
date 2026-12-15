/* client2.js - l'espace client : annoter la maquette, deposer les contenus.
   Les textes francais sont ecrits en \uXXXX pour ne dependre d'aucun encodage.
   Rien n'est envoye nulle part : tout se passe dans la page. */
(function () {
  'use strict';

  var doux = !window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tous(sel, hote) { return Array.prototype.slice.call((hote || document).querySelectorAll(sel)); }

  /* ==========================================================
     K1 · ANNOTER LA MAQUETTE
     ========================================================== */
  (function () {
    var zone = document.querySelector('[data-an]');
    if (!zone) { return; }

    var liste = zone.querySelector('[data-an-liste]');
    var vide = zone.querySelector('[data-an-vide]');
    var cptN = zone.querySelector('[data-an-n]');
    var cptN2 = zone.querySelector('[data-an-n2]');
    var cptMot = zone.querySelector('[data-an-mot]');
    var aide = zone.querySelector('[data-an-aide]');
    var pied = zone.querySelector('.an-pied');
    var fait = zone.querySelector('[data-an-fait]');
    var env = zone.querySelector('[data-an-env]');
    var rej = zone.querySelector('[data-an-rej]');

    /* deux remarques deja posees : un espace vide ne se comprend pas */
    var DEPART = [
      { vue: 'bureau', x: 7, y: 50,
        t: 'Les vignettes de gauche sont petites. On peut les agrandir un peu ?' },
      { vue: 'bureau', x: 58.5, y: 58,
        t: 'Le prix passe un peu inaperçu, il est plus petit que le nom du produit.' }
    ];

    var remarques = [];
    var compteur = 0;
    var vueCourante = 'bureau';

    function toile(vue) {
      var plan = zone.querySelector('[data-an-plan="' + vue + '"]');
      return plan ? plan.querySelector('[data-an-toile]') : null;
    }

    function mot(n) { return n > 1 ? 'remarques' : 'remarque'; }

    function compte() {
      var n = remarques.length;
      if (cptN) { cptN.textContent = String(n); }
      if (cptN2) { cptN2.textContent = String(n); }
      if (cptMot) { cptMot.textContent = mot(n); }
      if (vide) { vide.hidden = n > 0; }
      if (aide) {
        aide.textContent = n
          ? (n + ' ' + mot(n) + ' pos' + (n > 1 ? 'ées' : 'ée') + ' · cliquez encore pour en ajouter')
          : 'Cliquez sur l’image pour poser une remarque';
      }
      zone.classList.toggle('est-pose', n > 0);
      renumerote();
    }

    function renumerote() {
      remarques.forEach(function (r, i) {
        r.ep.querySelector('span').textContent = String(i + 1);
        r.ligne.querySelector('.an-r-n').textContent = String(i + 1);
      });
    }

    function vise(r, oui) {
      if (!r) { return; }
      r.ep.classList.toggle('est-vue', oui);
      r.ligne.classList.toggle('est-vue', oui);
    }

    function retire(r) {
      var i = remarques.indexOf(r);
      if (i < 0) { return; }
      remarques.splice(i, 1);
      if (r.ep.parentNode) { r.ep.parentNode.removeChild(r.ep); }
      if (r.ligne.parentNode) { r.ligne.parentNode.removeChild(r.ligne); }
      compte();
    }

    function ajoute(vue, x, y, texte, focus) {
      var hote = toile(vue);
      if (!hote) { return null; }

      compteur++;
      var id = compteur;

      var ep = document.createElement('button');
      ep.type = 'button';
      ep.className = 'an-ep';
      ep.style.left = x + '%';
      ep.style.top = y + '%';
      ep.innerHTML = '<span>' + id + '</span>';
      ep.setAttribute('aria-label', 'Remarque ' + id);
      hote.appendChild(ep);

      var ligne = document.createElement('li');
      ligne.className = 'an-r';
      ligne.innerHTML =
        '<span class="an-r-n">' + id + '</span>' +
        '<div class="an-r-c">' +
          '<textarea class="an-r-t" rows="2" placeholder="Écrivez ce qui vous gêne ici…"></textarea>' +
          '<p class="an-r-b"><span class="an-r-ou"></span>' +
          '<button class="an-r-x" type="button">Retirer</button></p>' +
        '</div>';
      liste.appendChild(ligne);

      var champ = ligne.querySelector('.an-r-t');
      var ou = ligne.querySelector('.an-r-ou');
      ou.textContent = (vue === 'mobile' ? 'Téléphone' : 'Ordinateur') +
        ' · ' + Math.round(x) + ' / ' + Math.round(y);

      if (texte) { champ.value = texte; }

      var r = { ep: ep, ligne: ligne, champ: champ, vue: vue, x: x, y: y };
      remarques.push(r);

      ep.addEventListener('click', function (e) {
        e.stopPropagation();
        champ.focus();
        ligne.scrollIntoView({ block: 'nearest' });
      });
      ep.addEventListener('mouseenter', function () { vise(r, true); });
      ep.addEventListener('mouseleave', function () { vise(r, false); });
      champ.addEventListener('focus', function () { vise(r, true); });
      champ.addEventListener('blur', function () { vise(r, false); });
      ligne.querySelector('.an-r-x').addEventListener('click', function () { retire(r); });

      compte();
      if (focus) {
        champ.focus();
        ligne.scrollIntoView({ block: 'nearest' });
      }
      return r;
    }

    /* le clic sur la maquette */
    tous('[data-an-toile]', zone).forEach(function (t) {
      t.addEventListener('click', function (e) {
        if (e.target.closest('.an-ep')) { return; }
        var b = t.getBoundingClientRect();
        var x = ((e.clientX - b.left) / b.width) * 100;
        var y = ((e.clientY - b.top) / b.height) * 100;
        if (x < 0 || x > 100 || y < 0 || y > 100) { return; }
        ajoute(vueCourante, x, y, '', true);
      });
    });

    /* ordinateur / telephone */
    tous('[data-an-vue]', zone).forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-an-vue');
        vueCourante = v;
        tous('[data-an-vue]', zone).forEach(function (o) {
          var la = o === b;
          o.classList.toggle('est-la', la);
          o.setAttribute('aria-pressed', String(la));
        });
        tous('[data-an-plan]', zone).forEach(function (p) {
          p.classList.toggle('est-la', p.getAttribute('data-an-plan') === v);
        });
      });
    });

    function depart() {
      remarques.slice().forEach(retire);
      compteur = 0;
      DEPART.forEach(function (d) { ajoute(d.vue, d.x, d.y, d.t, false); });
      compte();
    }

    if (env) {
      env.addEventListener('click', function () {
        if (pied) { pied.hidden = true; }
        if (fait) { fait.hidden = false; }
        tous('.an-r-t', zone).forEach(function (c) { c.readOnly = true; });
      });
    }
    if (rej) {
      rej.addEventListener('click', function () {
        if (fait) { fait.hidden = true; }
        if (pied) { pied.hidden = false; }
        depart();
      });
    }

    depart();
  }());

  /* ==========================================================
     K2 · DEPOSER LES CONTENUS
     ========================================================== */
  (function () {
    var zone = document.querySelector('[data-dp]');
    if (!zone) { return; }

    var items = tous('[data-dp-i]', zone);
    var barre = zone.querySelector('[data-dp-barre]');
    var cpt = zone.querySelector('[data-dp-n]');

    var REGLES = {
      image: {
        ok: function (f) { return /^image\//.test(f.type) || /\.(jpe?g|png|heic|webp|tiff?)$/i.test(f.name); },
        non: 'Ce n’est pas une image. J’attends des JPG, des PNG ou des HEIC sortis de votre appareil.'
      },
      vecteur: {
        ok: function (f) { return /\.(svg|ai|eps|pdf)$/i.test(f.name); },
        non: 'Il me faut le fichier d’origine du logo, en SVG, AI, EPS ou PDF. Une image aplatie ne reste pas nette en grand.'
      },
      texte: {
        ok: function (f) { return /\.(pdf|docx?|txt|rtf|odt|pages)$/i.test(f.name); },
        non: 'J’attends un document : PDF, DOCX, TXT. Vous pouvez aussi m’écrire les trois lignes dans un message.'
      }
    };

    function poids(o) {
      if (o < 1024) { return o + ' o'; }
      if (o < 1024 * 1024) { return Math.round(o / 1024) + ' ko'; }
      return (o / (1024 * 1024)).toFixed(1).replace('.', ',') + ' Mo';
    }

    function ext(nom) {
      var m = /\.([a-z0-9]+)$/i.exec(nom);
      return m ? m[1].toLowerCase() : '?';
    }

    function jauge() {
      var n = items.filter(function (i) { return i.classList.contains('est-recu'); }).length;
      if (cpt) { cpt.textContent = String(n); }
      if (barre) { barre.style.width = Math.round((n / items.length) * 100) + '%'; }
    }

    items.forEach(function (item) {
      var type = item.getAttribute('data-dp-type');
      var regle = REGLES[type] || REGLES.image;
      var zdrop = item.querySelector('[data-dp-z]');
      var sortie = item.querySelector('[data-dp-f]');
      var etat = item.querySelector('[data-dp-e]');
      if (!zdrop || !sortie) { return; }

      var input = document.createElement('input');
      input.type = 'file';
      input.multiple = (type === 'image');
      input.style.display = 'none';
      item.appendChild(input);

      function refuse(f) {
        zdrop.classList.add('est-refus');
        setTimeout(function () { zdrop.classList.remove('est-refus'); }, 420);

        var li = document.createElement('li');
        li.className = 'dp-f-i est-mal';
        li.innerHTML =
          '<span class="dp-f-v" data-ext="' + ext(f.name) + '"></span>' +
          '<span class="dp-f-n"></span>' +
          '<span class="dp-f-p">' + poids(f.size) + '</span>' +
          '<span class="dp-f-ok"></span>' +
          '<p class="dp-mal"></p>';
        li.querySelector('.dp-f-n').textContent = f.name;
        li.querySelector('.dp-mal').textContent = regle.non;
        sortie.appendChild(li);

        if (etat) {
          etat.textContent = 'Format refusé';
          etat.classList.add('est-mal');
        }
      }

      function accepte(f) {
        var li = document.createElement('li');
        li.className = 'dp-f-i est-en-cours';
        li.innerHTML =
          '<span class="dp-f-v" data-ext="' + ext(f.name) + '"></span>' +
          '<span class="dp-f-n"></span>' +
          '<span class="dp-f-p">' + poids(f.size) + '</span>' +
          '<span class="dp-f-ok"></span>' +
          '<span class="dp-f-bar"><i></i></span>';
        li.querySelector('.dp-f-n').textContent = f.name;
        sortie.appendChild(li);

        var vign = li.querySelector('.dp-f-v');
        if (/^image\//.test(f.type) && window.URL && window.URL.createObjectURL) {
          var u = window.URL.createObjectURL(f);
          vign.style.backgroundImage = 'url("' + u + '")';
          li.addEventListener('transitionend', function () { /* rien */ });
        }

        var jus = li.querySelector('.dp-f-bar i');
        var p = 0;
        var pas = doux ? 7 : 100;
        var t = setInterval(function () {
          p = Math.min(100, p + pas + Math.random() * 9);
          jus.style.width = p + '%';
          if (p >= 100) {
            clearInterval(t);
            setTimeout(function () {
              li.classList.remove('est-en-cours');
              var b = li.querySelector('.dp-f-bar');
              if (b) { b.parentNode.removeChild(b); }
              item.classList.add('est-recu');
              if (etat) {
                etat.textContent = 'Reçu à l’instant';
                etat.classList.remove('est-mal');
              }
              jauge();
            }, 180);
          }
        }, 60);
      }

      function traite(fichiers) {
        Array.prototype.slice.call(fichiers).forEach(function (f) {
          if (regle.ok(f)) { accepte(f); } else { refuse(f); }
        });
      }

      zdrop.addEventListener('click', function () { input.click(); });
      zdrop.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); input.click(); }
      });
      input.addEventListener('change', function () {
        if (input.files && input.files.length) { traite(input.files); }
        input.value = '';
      });

      ['dragenter', 'dragover'].forEach(function (n) {
        zdrop.addEventListener(n, function (e) {
          e.preventDefault();
          e.stopPropagation();
          zdrop.classList.add('est-survol');
        });
      });
      ['dragleave', 'dragend'].forEach(function (n) {
        zdrop.addEventListener(n, function () { zdrop.classList.remove('est-survol'); });
      });
      zdrop.addEventListener('drop', function (e) {
        e.preventDefault();
        e.stopPropagation();
        zdrop.classList.remove('est-survol');
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) {
          traite(e.dataTransfer.files);
        }
      });
    });

    /* la page entiere avale les depots hors zone, sinon le navigateur
       ouvre le fichier et le client perd la page */
    ['dragover', 'drop'].forEach(function (n) {
      document.addEventListener(n, function (e) {
        if (!e.target.closest || !e.target.closest('[data-dp-z]')) { e.preventDefault(); }
      });
    });

    /* les vignettes du premier element, deja recu */
    tous('[data-dp-faux]', zone).forEach(function (v) {
      v.setAttribute('data-ext', ext(v.getAttribute('data-dp-faux')));
    });

    jauge();
  }());

}());
