/* Le composeur refait. Trois scenes, un seul moteur.
   Les textes francais sont ecrits en echappements \uXXXX pour ne dependre
   d'aucun en-tete de jeu de caracteres sur le fichier servi. */
(function () {
  'use strict';
  var doux = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var BASE = 2900;

  var ETAPES = [
    { cle: 'fiches', n: '01', prix: 75, cible: '.bz-grille',
      titre: 'Créer les fiches à votre place',
      unite: 'le lot de dix, soit 7,50 € la fiche' },
    { cle: 'textes', n: '02', prix: 150, cible: '.bz-p-d',
      titre: 'Écrire les fiches',
      unite: 'le lot de dix, soit 15 € la fiche' },
    { cle: 'photos', n: '03', prix: 150, cible: '.bz-p-ph',
      titre: 'Photographier vos produits en scène',
      unite: 'le lot de dix, soit 15 € la photo' },
    { cle: 'detourage', n: '04', prix: 140, cible: '.bz-p-ph',
      titre: 'Détourer vos photos',
      unite: 'le lot de dix, soit 14 € la photo' },
    { cle: 'logo', n: '05', prix: 250, cible: '.bz-logo',
      titre: 'Dessiner votre logo',
      unite: 'forfait' },
    { cle: 'surmesure', n: '06', prix: 300, cible: '.bz-sur',
      titre: 'Construire une page sur mesure',
      unite: 'l’unité' }
  ];

  var TOUT = ETAPES.map(function (e) { return e.cle; }).join(' ');
  var MOT_ENLEVER = 'Et si on enlevait ?';
  var MOT_REMONTER = 'Et si on remontait ?';

  function euros(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  }

  /* ---------- une scene ---------- */
  function scene(hote) {
    var bz = hote.querySelector('.bz'),
        dv = hote.querySelector('[data-dv]');
    if (!bz || !dv) return;

    var liste = dv.querySelector('[data-dv-l]'),
        totEl = dv.querySelector('[data-dv-tot]'),
        cmd = dv.querySelector('.dv-cmd'),
        bRejouer = dv.querySelector('[data-rejouer]'),
        bInverser = dv.querySelector('[data-inverser]'),
        sens = hote.getAttribute('data-sens') === 'retrait' ? 'retrait' : 'ajout',
        horloges = [], totalCourant = BASE, lance = false;

    function stop() {
      horloges.forEach(clearTimeout);
      horloges = [];
    }

    function ligneBase() {
      var li = document.createElement('li');
      li.className = 'dv-base';
      li.innerHTML = '<span class="dv-n">—</span>' +
        '<span class="dv-t">Signature, la boutique complète</span>' +
        '<span class="dv-u">tout ce qui est compris</span>' +
        '<span class="dv-p">' + euros(BASE) + '</span>';
      return li;
    }

    function ligne(e) {
      var li = document.createElement('li');
      li.setAttribute('data-cle', e.cle);
      li.innerHTML = '<span class="dv-n">' + e.n + '</span>' +
        '<span class="dv-t">' + e.titre + '</span>' +
        '<span class="dv-u">' + e.unite + '</span>' +
        '<span class="dv-p">+ ' + euros(e.prix) + '</span>';
      return li;
    }

    function versTotal(cible) {
      var depart = totalCourant, debut = null, duree = doux ? 0 : 420;
      totalCourant = cible;
      if (!duree) { totEl.innerHTML = euros(cible); return; }
      function pas(t) {
        if (debut === null) debut = t;
        var p = Math.min(1, (t - debut) / duree);
        totEl.innerHTML = euros(Math.round(depart + (cible - depart) * p));
        if (p < 1) requestAnimationFrame(pas);
      }
      requestAnimationFrame(pas);
    }

    function marque(sel, n, classe) {
      var els = [].slice.call(bz.querySelectorAll(sel));
      if (!els.length || doux) return;
      els.forEach(function (el, i) {
        el.classList.remove(classe);
        void el.offsetWidth;
        el.classList.add(classe);
        if (i === 0 && n) el.setAttribute('data-rep', n);
        horloges.push(setTimeout(function () {
          el.classList.remove(classe);
          el.removeAttribute('data-rep');
        }, 1650));
      });
    }

    function manque(cles) {
      bz.setAttribute('data-manque', cles.join(' '));
      bz.classList.toggle('est-nu', cles.length === ETAPES.length);
    }

    function etiquettes() {
      if (bInverser) bInverser.textContent = sens === 'ajout' ? MOT_ENLEVER : MOT_REMONTER;
    }

    function joue() {
      stop();
      cmd.classList.remove('est-la');
      etiquettes();
      liste.textContent = '';

      var restant, pause = doux ? 0 : 950, pas = doux ? 0 : 1150;

      if (sens === 'ajout') {
        restant = ETAPES.map(function (e) { return e.cle; });
        manque(restant);
        liste.appendChild(ligneBase());
        totalCourant = BASE;
        totEl.innerHTML = euros(BASE);
      } else {
        restant = [];
        manque(restant);
        liste.appendChild(ligneBase());
        ETAPES.forEach(function (e) { liste.appendChild(ligne(e)); });
        totalCourant = BASE + ETAPES.reduce(function (s, e) { return s + e.prix; }, 0);
        totEl.innerHTML = euros(totalCourant);
      }

      ETAPES.forEach(function (e, i) {
        horloges.push(setTimeout(function () {
          if (sens === 'ajout') {
            restant = restant.filter(function (c) { return c !== e.cle; });
            manque(restant);
            liste.appendChild(ligne(e));
            versTotal(totalCourant + e.prix);
            marque(e.cible, e.n, 'est-neuf');
          } else {
            restant = restant.concat([e.cle]);
            manque(restant);
            var li = liste.querySelector('li[data-cle="' + e.cle + '"]');
            if (li) li.parentNode.removeChild(li);
            versTotal(totalCourant - e.prix);
            marque(e.cible, null, 'est-parti');
          }
        }, pause + i * pas));
      });

      horloges.push(setTimeout(function () {
        cmd.classList.add('est-la');
      }, pause + ETAPES.length * pas + 350));
    }

    if (bRejouer) bRejouer.addEventListener('click', joue);
    if (bInverser) bInverser.addEventListener('click', function () {
      sens = sens === 'ajout' ? 'retrait' : 'ajout';
      joue();
    });

    /* etat de depart, avant que la scene arrive a l'ecran */
    liste.appendChild(ligneBase());
    totEl.innerHTML = euros(BASE);
    manque(sens === 'ajout' ? ETAPES.map(function (e) { return e.cle; }) : []);
    etiquettes();

    if (!('IntersectionObserver' in window)) { joue(); return; }
    var oeil = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (en) {
        if (en.isIntersecting && !lance) { lance = true; joue(); }
      });
    }, { threshold: .35 });
    oeil.observe(hote);
  }

  [].slice.call(document.querySelectorAll('[data-mz]')).forEach(scene);

  /* ---------- le curseur avant / apres ---------- */
  var cu = document.querySelector('[data-cu2]');
  if (cu) {
    var boite = cu.querySelector('.cu2-boite'),
        rang = cu.querySelector('[data-cu2-r]'),
        montre = false;

    function pose(v) { boite.style.setProperty('--cu', v + '%'); }
    rang.addEventListener('input', function () { pose(rang.value); });
    pose(rang.value);

    function demo() {
      if (doux) return;
      var etapes = [[18, 420], [82, 1250], [50, 2150]];
      etapes.forEach(function (e) {
        setTimeout(function () {
          boite.style.transition = 'none';
          var depart = parseFloat(rang.value), debut = null;
          function pas(t) {
            if (debut === null) debut = t;
            var p = Math.min(1, (t - debut) / 620),
                d = 1 - Math.pow(1 - p, 3),
                v = depart + (e[0] - depart) * d;
            rang.value = v;
            pose(v);
            if (p < 1) requestAnimationFrame(pas);
          }
          requestAnimationFrame(pas);
        }, e[1]);
      });
    }

    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && !montre) { montre = true; demo(); } });
      }, { threshold: .45 }).observe(cu);
    }
  }

  /* ---------- la demo qu'on allege ---------- */
  var de = document.querySelector('.de');
  if (de) {
    var deBz = de.querySelector('.bz');
    [].slice.call(de.querySelectorAll('[data-de]')).forEach(function (b) {
      b.addEventListener('click', function () {
        var cle = b.getAttribute('data-de'),
            liste = (deBz.getAttribute('data-sans') || '').split(' ').filter(Boolean),
            dedans = liste.indexOf(cle) !== -1;
        liste = dedans ? liste.filter(function (c) { return c !== cle; }) : liste.concat([cle]);
        deBz.setAttribute('data-sans', liste.join(' '));
        b.setAttribute('aria-pressed', dedans ? 'false' : 'true');
      });
    });
  }

  /* ---------- idee 1 : les deux boutiques qui se chargent ---------- */
  var ln = document.querySelector('[data-ln]');
  if (ln) {
    var DUREES = [4.8, 1.1], partie = false;

    function course() {
      [1, 2].forEach(function (k) {
        var bar = ln.querySelector('[data-ln-bar="' + k + '"]'),
            chif = ln.querySelector('[data-ln-t="' + k + '"]'),
            fin = ln.querySelector('[data-ln-f="' + k + '"]'),
            duree = DUREES[k - 1] * 1000, debut = null;
        fin.classList.remove('est-la');
        if (doux) {
          bar.style.width = '100%';
          chif.textContent = DUREES[k - 1].toFixed(1).replace('.', ',') + '\u00a0s';
          fin.classList.add('est-la');
          return;
        }
        function pas(t) {
          if (debut === null) debut = t;
          var p = Math.min(1, (t - debut) / duree);
          bar.style.width = (p * 100).toFixed(1) + '%';
          chif.textContent = (p * DUREES[k - 1]).toFixed(1).replace('.', ',') + '\u00a0s';
          if (p < 1) requestAnimationFrame(pas);
          else fin.classList.add('est-la');
        }
        requestAnimationFrame(pas);
      });
    }

    var bRe = ln.querySelector('[data-ln-rejouer]');
    if (bRe) bRe.addEventListener('click', course);
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && !partie) { partie = true; course(); } });
      }, { threshold: .4 }).observe(ln);
    } else { course(); }
  }
})();
