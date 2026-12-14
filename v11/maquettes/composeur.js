/* Maquettes du composeur. Aucun texte francais ici : tous les libelles vivent
   dans les attributs data-* du HTML, pour garder ce fichier sans accents. */
(function () {
  'use strict';

  var douce = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var euros = function (n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  };
  var BASE = 2900;

  /* =====================================================================
     Version 1 : le plan de travail
     ===================================================================== */
  var bq = document.querySelector('[data-bq]');
  if (bq) {
    var vue = bq.querySelector('[data-bq-vue]');
    var etat = bq.querySelector('[data-bq-etat]');
    var collk = bq.querySelector('[data-bq-collk]');
    var dock = document.querySelector('.cq-dock');
    var tuiles = [].slice.call(document.querySelectorAll('[data-opt]'));
    var jauge = document.querySelector('[data-jauge]');
    var nb = document.querySelector('[data-nb]');
    var total = document.querySelector('[data-total]');
    var dit = document.querySelector('[data-dit]');
    var jouer = document.querySelector('[data-jouer]');
    var jouerT = document.querySelector('[data-jouer-t]');
    var lignes = [].slice.call(document.querySelectorAll('[data-li]'));

    var ordre = ['produits', 'photos', 'textes', 'visuels', 'logo', 'surmesure'];
    var cible = { produits: 'produits', textes: 'produits', photos: 'produits', visuels: 'visuels', logo: '', surmesure: 'surmesure' };
    var minuteur = null;

    var pris = function (b) { return b.getAttribute('aria-pressed') === 'true'; };

    var txt = function (el, cle) {
      var v = el.getAttribute(cle);
      if (v !== null) { el.textContent = v; }
    };

    var compte = function () {
      var manque = [], somme = BASE, n = 0;
      tuiles.forEach(function (b) {
        var cle = b.getAttribute('data-opt');
        if (pris(b)) { somme += parseInt(b.getAttribute('data-prix'), 10) || 0; n++; }
        else { manque.push(cle); }
        var li = b.parentNode;
        if (li) { li.className = pris(b) ? 'est-on' : ''; }
      });
      bq.setAttribute('data-manque', manque.join(' '));

      var net = manque.indexOf('produits') === -1;
      if (collk) { txt(collk, net ? 'data-net' : 'data-brut'); }
      [].slice.call(bq.querySelectorAll('.bq-t, .bq-p')).forEach(function (el) {
        txt(el, net ? 'data-net' : 'data-brut');
      });

      lignes.forEach(function (li) {
        var on = manque.indexOf(li.getAttribute('data-li')) === -1;
        li.classList.toggle('est-on', on);
      });

      if (jauge) { jauge.style.width = (n / 6 * 100) + '%'; }
      if (nb) { nb.textContent = String(n); }
      if (total) { total.textContent = euros(somme); }
      if (etat) { txt(etat, n === 0 ? 'data-dep' : (n === 6 ? 'data-fin' : 'data-mi')); }
      return n;
    };

    var vers = function (cle) {
      if (!vue) { return; }
      var nom = cible[cle], y = 0;
      if (nom) {
        var el = bq.querySelector('[data-bq-el="' + nom + '"]');
        if (!el) { return; }
        y = vue.scrollTop + (el.getBoundingClientRect().top - vue.getBoundingClientRect().top) - 54;
        if (y < 0) { y = 0; }
      }
      if (vue.scrollTo) { vue.scrollTo({ top: y, behavior: douce ? 'smooth' : 'auto' }); }
      else { vue.scrollTop = y; }
    };

    var phrase = function (b, ok) {
      if (!dit) { return; }
      var tous = tuiles.every(pris), aucun = !tuiles.some(pris);
      if (tous) { txt(dit, 'data-fini'); return; }
      if (aucun) { txt(dit, 'data-dep'); return; }
      dit.textContent = b.getAttribute(ok ? 'data-on' : 'data-off') || '';
    };

    var libelleJouer = function () {
      if (!jouerT || !jouer) { return; }
      var tous = tuiles.every(pris);
      var cle = minuteur ? 'data-t2' : (tous ? 'data-t3' : 'data-t1');
      txt(jouerT, cle);
    };

    var stop = function () {
      if (minuteur) { clearTimeout(minuteur); minuteur = null; }
      if (dock) { dock.classList.remove('est-en-cours'); }
      libelleJouer();
    };

    var joue = function () {
      if (minuteur) { stop(); return; }
      tuiles.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      compte();
      if (dit) { txt(dit, 'data-dep'); }
      if (vue) { vue.scrollTop = 0; }
      if (dock) { dock.classList.add('est-en-cours'); }
      var i = 0;
      var pas = function () {
        if (i >= ordre.length) { stop(); return; }
        var cle = ordre[i++];
        var b = null;
        tuiles.forEach(function (t) { if (t.getAttribute('data-opt') === cle) { b = t; } });
        if (b) {
          b.setAttribute('aria-pressed', 'true');
          compte();
          phrase(b, true);
          vers(cle);
        }
        minuteur = setTimeout(pas, 1150);
      };
      libelleJouer();
      minuteur = setTimeout(pas, 420);
    };

    tuiles.forEach(function (b) {
      b.addEventListener('click', function () {
        stop();
        var ok = !pris(b);
        b.setAttribute('aria-pressed', ok ? 'true' : 'false');
        compte();
        phrase(b, ok);
        if (ok) { vers(b.getAttribute('data-opt')); }
        libelleJouer();
      });
    });
    if (jouer) { jouer.addEventListener('click', joue); }
    compte();
    libelleJouer();
  }

  /* =====================================================================
     Version 2 : le curseur avant / apres
     ===================================================================== */
  var cu = document.querySelector('[data-cu]');
  if (cu) {
    var rg = cu.querySelector('[data-cu-range]');
    var bouge = function () {
      cu.style.setProperty('--x', rg.value + '%');
    };
    if (rg) {
      rg.addEventListener('input', bouge);
      rg.addEventListener('change', bouge);
      bouge();
    }
  }

  /* =====================================================================
     Version 3 : la boutique qui se monte en descendant
     ===================================================================== */
  var bq2 = document.querySelector('[data-bq-2]');
  var cs = document.querySelector('[data-cs]');
  if (bq2 && cs && 'IntersectionObserver' in window) {
    var pasList = [].slice.call(cs.querySelectorAll('[data-pas]'));
    var collk2 = bq2.querySelector('[data-bq-collk]');
    var tot2 = document.querySelector('[data-cs-total]');
    var tousCles = ['produits', 'textes', 'photos', 'visuels', 'logo', 'surmesure'];

    var pose = function (idx) {
      var acquis = [], somme = BASE;
      pasList.forEach(function (p, i) {
        p.classList.toggle('est-vu', i <= idx);
        if (i === 0 || i > idx) { return; }
        acquis.push(p.getAttribute('data-pas'));
        somme += parseInt(p.getAttribute('data-prix'), 10) || 0;
      });
      var manque = tousCles.filter(function (c) { return acquis.indexOf(c) === -1; });
      bq2.setAttribute('data-manque', manque.join(' '));
      var net = manque.indexOf('produits') === -1;
      if (collk2) {
        var v = collk2.getAttribute(net ? 'data-net' : 'data-brut');
        if (v !== null) { collk2.textContent = v; }
      }
      [].slice.call(bq2.querySelectorAll('.bq-t, .bq-p')).forEach(function (el) {
        var w = el.getAttribute(net ? 'data-net' : 'data-brut');
        if (w !== null) { el.textContent = w; }
      });
      if (tot2) { tot2.textContent = euros(somme); }
    };

    var vue2 = bq2.querySelector('.bq-vue');
    var cible2 = { produits: 'produits', textes: 'produits', photos: 'produits', visuels: 'visuels', logo: '', surmesure: 'surmesure' };
    var vers2 = function (cle) {
      if (!vue2) { return; }
      var nom = cible2[cle], y = 0;
      if (nom) {
        var el = bq2.querySelector('[data-bq-el="' + nom + '"]');
        if (!el) { return; }
        y = vue2.scrollTop + (el.getBoundingClientRect().top - vue2.getBoundingClientRect().top) - 44;
        if (y < 0) { y = 0; }
      }
      if (vue2.scrollTo) { vue2.scrollTo({ top: y, behavior: douce ? 'smooth' : 'auto' }); }
      else { vue2.scrollTop = y; }
    };

    var courant = -1;
    var obs = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) {
        if (!e.isIntersecting) { return; }
        var i = pasList.indexOf(e.target);
        if (i !== -1 && i !== courant) {
          courant = i;
          pose(i);
          vers2(e.target.getAttribute('data-pas'));
        }
      });
    }, { rootMargin: '-45% 0px -45% 0px', threshold: 0 });
    pasList.forEach(function (p) { obs.observe(p); });
    pose(0);
  }

  /* =====================================================================
     Idee : le calendrier
     ===================================================================== */
  var cal = document.querySelector('[data-cal]');
  if (cal) {
    var cr = cal.querySelector('[data-cal-range]');
    var cn = cal.querySelector('[data-cal-n]');
    var co = cal.querySelector('[data-cal-out]');
    var cnote = cal.querySelector('[data-cal-note]');
    var s3 = cal.querySelector('[data-cal-s3]');
    var photosAfaire = false, presse = false;

    var calcul = function () {
      var n = parseInt(cr ? cr.value : '20', 10);
      var sem = 4;
      if (n > 20) { sem += Math.ceil((n - 20) / 30); }
      if (photosAfaire) { sem += 1; }
      if (presse) { sem = Math.max(3, sem - 1); }
      if (cn) { cn.textContent = String(n); }
      if (co) { co.textContent = sem + (sem > 1 ? ' semaines' : ' semaine'); }
      if (s3) { s3.style.flexGrow = String(Math.max(1, sem - 3)); }
      if (cnote) {
        var bouts = [];
        if (n > 50) { bouts.push(cnote.getAttribute('data-ng')); }
        if (photosAfaire) { bouts.push(cnote.getAttribute('data-np')); }
        if (presse) { bouts.push(cnote.getAttribute('data-nu')); }
        if (!bouts.length) { bouts.push(cnote.getAttribute('data-n0')); }
        cnote.textContent = bouts.filter(Boolean).join(' ');
      }
    };

    if (cr) { cr.addEventListener('input', calcul); }
    [].slice.call(cal.querySelectorAll('[data-cal-ph]')).forEach(function (b) {
      b.addEventListener('click', function () {
        photosAfaire = b.getAttribute('data-cal-ph') === '1';
        [].slice.call(cal.querySelectorAll('[data-cal-ph]')).forEach(function (o) {
          var on = o === b;
          o.classList.toggle('est-on', on);
          o.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        calcul();
      });
    });
    [].slice.call(cal.querySelectorAll('[data-cal-u]')).forEach(function (b) {
      b.addEventListener('click', function () {
        presse = b.getAttribute('data-cal-u') === '1';
        [].slice.call(cal.querySelectorAll('[data-cal-u]')).forEach(function (o) {
          var on = o === b;
          o.classList.toggle('est-on', on);
          o.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
        calcul();
      });
    });
    calcul();
  }

  /* =====================================================================
     Idee : la page qui se pese elle-meme
     ===================================================================== */
  var pms = document.querySelector('[data-pes-ms]');
  if (pms && window.performance) {
    var pese = function () {
      var ko = document.querySelector('[data-pes-ko]');
      var pn = document.querySelector('[data-pes-n]');
      var ms = 0, octets = 0, cpt = 0;
      try {
        var nav = performance.getEntriesByType ? performance.getEntriesByType('navigation')[0] : null;
        if (nav) {
          ms = Math.round(nav.domContentLoadedEventEnd || nav.responseEnd || 0);
          octets += nav.transferSize || 0;
          cpt += 1;
        }
        if (!ms) { ms = Math.round(performance.now()); }
        var res = performance.getEntriesByType ? performance.getEntriesByType('resource') : [];
        res.forEach(function (r) { octets += r.transferSize || 0; cpt += 1; });
      } catch (e) { /* le navigateur ne veut pas : on laisse les points */ }
      if (ms) { pms.textContent = String(ms); }
      if (ko) { ko.textContent = octets ? String(Math.round(octets / 1024)) : '--'; }
      if (pn) { pn.textContent = String(cpt); }
    };
    if (document.readyState === 'complete') { setTimeout(pese, 700); }
    else { window.addEventListener('load', function () { setTimeout(pese, 700); }); }
  }

  /* =====================================================================
     Idee : le compteur de ce qui est compris
     ===================================================================== */
  var cpt = document.querySelector('[data-cpt]');
  if (cpt && 'IntersectionObserver' in window) {
    var cibleN = cpt.querySelector('[data-cpt-n]');
    var items = [].slice.call(cpt.querySelectorAll('[data-cpt-l] li'));
    var fait = false;
    var lance = function () {
      if (fait) { return; }
      fait = true;
      var i = 0;
      var suite = function () {
        if (i >= items.length) { return; }
        items[i].classList.add('est-on');
        i++;
        if (cibleN) { cibleN.textContent = String(i); }
        setTimeout(suite, douce ? 95 : 0);
      };
      suite();
    };
    var o2 = new IntersectionObserver(function (ents) {
      ents.forEach(function (e) { if (e.isIntersecting) { lance(); o2.disconnect(); } });
    }, { threshold: .35 });
    o2.observe(cpt);
  }

})();
