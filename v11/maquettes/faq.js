/* faq.js - la FAQ retravaillee : depli anime, filtres par famille, recherche.
   Les textes francais sont ecrits en \uXXXX pour ne dependre d'aucun encodage. */
(function () {
  'use strict';

  var doux = !window.matchMedia || !window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function tous(sel, hote) { return Array.prototype.slice.call((hote || document).querySelectorAll(sel)); }

  /* ----------------------------------------------------------
     1. Le depli anime : le clic ouvre en hauteur, pas d'un coup.
     ---------------------------------------------------------- */
  function anime(det) {
    var corps = det.querySelector('.fa-a');
    if (!corps) { return; }
    var som = det.querySelector('summary');

    som.addEventListener('click', function (e) {
      if (!doux) { return; }
      e.preventDefault();
      if (corps.dataset.enCours === '1') { return; }

      var h = corps.scrollHeight;
      corps.dataset.enCours = '1';

      if (det.open) {
        corps.style.height = h + 'px';
        corps.style.opacity = '1';
        requestAnimationFrame(function () {
          corps.style.transition = 'height .34s cubic-bezier(.7,0,.2,1), opacity .2s linear';
          corps.style.height = '0px';
          corps.style.opacity = '0';
        });
        setTimeout(function () {
          det.open = false;
          corps.style.transition = '';
          corps.style.height = '';
          corps.style.opacity = '';
          corps.dataset.enCours = '0';
        }, 340);
      } else {
        det.open = true;
        corps.style.height = '0px';
        corps.style.opacity = '0';
        requestAnimationFrame(function () {
          corps.style.transition = 'height .4s cubic-bezier(.16,1,.3,1), opacity .3s linear .06s';
          corps.style.height = corps.scrollHeight + 'px';
          corps.style.opacity = '1';
        });
        setTimeout(function () {
          corps.style.transition = '';
          corps.style.height = '';
          corps.style.opacity = '';
          corps.dataset.enCours = '0';
        }, 420);
      }
    });
  }

  tous('.fa-d').forEach(anime);

  /* ----------------------------------------------------------
     2. Version 1 : les filtres par famille.
     ---------------------------------------------------------- */
  (function () {
    var zone = document.querySelector('[data-faq2]');
    if (!zone) { return; }
    var boutons = tous('[data-faq-f]', zone);
    var items = tous('.fa-d', zone);
    var vide = zone.querySelector('[data-faq-vide]');

    boutons.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-faq-f');
        boutons.forEach(function (o) { o.setAttribute('aria-pressed', String(o === b)); });
        var n = 0;
        items.forEach(function (d) {
          var ok = (f === '*' || d.getAttribute('data-fam') === f);
          d.hidden = !ok;
          if (ok) { n++; } else if (d.open) { d.open = false; }
        });
        if (vide) { vide.hidden = n > 0; }
      });
    });
  }());

  /* ----------------------------------------------------------
     3. Version 2 : la recherche.
     ---------------------------------------------------------- */
  (function () {
    var zone = document.querySelector('[data-faq-ch]');
    if (!zone) { return; }

    var champ = zone.querySelector('[data-ch-in]');
    var etat = zone.querySelector('[data-ch-etat]');
    var rien = zone.querySelector('[data-ch-rien]');
    var sugs = tous('[data-ch-sug]', zone);
    var items = tous('.fa-d', zone);

    /* on garde le texte d'origine de chaque question pour pouvoir
       surligner puis revenir en arriere sans abimer le balisage. */
    var fiches = items.map(function (d) {
      var q = d.querySelector('.fa-q');
      var c = d.querySelector('.fa-c');
      return {
        n: d,
        q: q,
        c: c,
        tq: q ? q.textContent : '',
        tc: c ? c.textContent : '',
        plat: sansAccent((d.textContent || ''))
      };
    });

    function sansAccent(s) {
      return s.toLowerCase()
        .replace(/[àâä]/g, 'a')
        .replace(/[éèêë]/g, 'e')
        .replace(/[îï]/g, 'i')
        .replace(/[ôö]/g, 'o')
        .replace(/[ûùü]/g, 'u')
        .replace(/ç/g, 'c')
        .replace(/[’‘]/g, "'");
    }

    function echappe(s) { return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'); }

    function surligne(el, texte, mot) {
      if (!el) { return; }
      if (!mot) { el.textContent = texte; return; }
      var re = new RegExp('(' + echappe(mot) + ')', 'ig');
      var plat = sansAccent(texte);
      var i = plat.indexOf(mot);
      if (i < 0) { el.textContent = texte; return; }
      /* on coupe sur la version sans accent, qui a la meme longueur */
      el.textContent = '';
      el.appendChild(document.createTextNode(texte.slice(0, i)));
      var mk = document.createElement('mark');
      mk.className = 'fa-mk';
      mk.textContent = texte.slice(i, i + mot.length);
      el.appendChild(mk);
      el.appendChild(document.createTextNode(texte.slice(i + mot.length)));
      void re;
    }

    var MOTS = {
      'prix': 'prix', 'tarif': 'prix', 'cout': 'prix', 'combien': 'prix',
      'delai': 'temps', 'duree': 'temps'
    };
    void MOTS;

    function cherche(brut) {
      var mot = sansAccent((brut || '').trim());
      var n = 0;

      fiches.forEach(function (f) {
        var ok = !mot || f.plat.indexOf(mot) > -1;
        f.n.hidden = !ok;
        if (ok) { n++; } else if (f.n.open) { f.n.open = false; }
        surligne(f.q, f.tq, ok && mot ? mot : '');
        surligne(f.c, f.tc, ok && mot ? mot : '');
      });

      if (rien) { rien.hidden = n > 0; }

      if (etat) {
        if (!mot) {
          etat.innerHTML = 'Seize questions. Tapez un mot ou choisissez&nbsp;:';
        } else if (n === 0) {
          etat.innerHTML = '<b>Aucune</b> question ne contient ce mot.';
        } else if (n === 1) {
          etat.innerHTML = '<b>Une</b> question sur seize.';
        } else {
          etat.innerHTML = '<b>' + n + '</b> questions sur seize.';
        }
      }

      sugs.forEach(function (s) {
        s.setAttribute('aria-pressed', String(sansAccent(s.getAttribute('data-ch-sug')) === mot));
      });
    }

    if (champ) {
      champ.addEventListener('input', function () { cherche(champ.value); });
      champ.addEventListener('search', function () { cherche(champ.value); });
    }

    sugs.forEach(function (s) {
      s.setAttribute('aria-pressed', 'false');
      s.addEventListener('click', function () {
        var m = s.getAttribute('data-ch-sug');
        var deja = s.getAttribute('aria-pressed') === 'true';
        if (champ) { champ.value = deja ? '' : m; }
        cherche(deja ? '' : m);
      });
    });
  }());

}());
