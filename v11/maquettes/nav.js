/* Fait vivre les maquettes. Chaque cadre defile pour lui-meme. */
(function () {
  'use strict';
  var doux = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function cadreDe(cle) { return document.querySelector('[data-mq="' + cle + '"] .mq-scroll'); }

  /* se replie au defilement du cadre ; rend aussi l'avancement en 0 -> 1 */
  function replie(cle, barre, suite) {
    var cadre = cadreDe(cle);
    if (!cadre || !barre) return null;
    cadre.addEventListener('scroll', function () {
      barre.classList.toggle('est-reduite', cadre.scrollTop > 40);
      if (suite) {
        var course = cadre.scrollHeight - cadre.clientHeight;
        suite(course > 0 ? Math.min(1, cadre.scrollTop / course) : 0, cadre);
      }
    }, { passive: true });
    return cadre;
  }

  /* ---------- G : le ruban qui s'inverse ---------- */
  var g = document.querySelector('[data-nav-g]');
  if (g) {
    var gj = g.querySelector('[data-nav-g-jauge]');
    replie('g', g, function (part) { if (gj) gj.style.width = (part * 100).toFixed(1) + '%'; });
  }

  /* ---------- H : la capsule, avec deux faits qui alternent ---------- */
  var h = document.querySelector('[data-nav-h]');
  if (h) {
    replie('h', h);
    var liste = h.querySelector('[data-nav-h-tick]');
    if (liste && !doux) {
      var n = liste.children.length, i = 0;
      setInterval(function () {
        i = (i + 1) % n;
        liste.style.transform = 'translateY(' + (-i * 15) + 'px)';
      }, 4200);
    }
  }

  /* ---------- I : la barre qui sait ou vous en etes ---------- */
  var ai = document.querySelector('[data-nav-i]');
  if (ai) {
    var ou = ai.querySelector('.nvI-ou'), nom = ai.querySelector('[data-nav-i-ou]'),
        ij = ai.querySelector('[data-nav-i-jauge]'), dernier = '';
    var sections = [].slice.call(document.querySelectorAll('.mq-faux-i section'));
    replie('i', ai, function (part, cadre) {
      if (ij) ij.style.width = (part * 100).toFixed(1) + '%';
      if (!nom || !sections.length) return;
      var haut = cadre.getBoundingClientRect().top + 70, vu = sections[0];
      sections.forEach(function (s) { if (s.getBoundingClientRect().top <= haut) vu = s; });
      var titre = vu.getAttribute('data-sec');
      if (titre === dernier) return;
      dernier = titre;
      if (doux) { nom.textContent = titre; return; }
      ou.classList.add('change');
      setTimeout(function () { nom.textContent = titre; ou.classList.remove('change'); }, 190);
    });
  }

  /* ---------- E : la plaque, avec l'heure de Paris qui avance ---------- */
  var e = document.querySelector('[data-nav-e]');
  if (e) {
    replie('e', e);
    var hz = e.querySelector('[data-nav-e-heure]');
    var battre = function () {
      try {
        hz.textContent = new Date().toLocaleTimeString('fr-FR', { timeZone: 'Europe/Paris', hour12: false });
      } catch (x) { hz.textContent = new Date().toLocaleTimeString('fr-FR', { hour12: false }); }
    };
    battre();
    setInterval(battre, 1000);
  }

  /* ---------- N : le nom en contour qui se remplit en arrivant ---------- */
  var fn = document.querySelector('[data-fp-n]');
  if (fn) {
    var cn = cadreDe('n');
    if (doux || !('IntersectionObserver' in window)) {
      fn.classList.add('est-rempli');
    } else if (cn) {
      new IntersectionObserver(function (vus, obs) {
        vus.forEach(function (v) {
          if (v.isIntersecting) { fn.classList.add('est-rempli'); obs.disconnect(); }
        });
      }, { root: cn, threshold: .3 }).observe(fn);
    }
  }

  /* ---------- le composeur : on enleve, on remet, le total suit ---------- */
  var cp = document.querySelector('[data-cp]');
  if (cp) {
    var BASE = 2900;
    var manettes = [].slice.call(cp.querySelectorAll('[data-cp-opt]'));
    var sortieNb = cp.querySelector('[data-cp-nb]');
    var sortieOpt = cp.querySelector('[data-cp-opt-tot]');
    var sortieTot = cp.querySelector('[data-cp-total]');
    var collk = cp.querySelector('[data-cp-collk]');

    var euros = function (n) {
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
    };

    var recompte = function () {
      var sans = [], somme = 0, pris = 0;
      manettes.forEach(function (b) {
        var cle = b.getAttribute('data-cp-opt');
        var mis = b.getAttribute('aria-checked') === 'true';
        b.parentNode.classList.toggle('cp-off', !mis);
        if (mis) { somme += parseInt(b.getAttribute('data-prix'), 10) || 0; pris++; }
        else sans.push(cle);
      });
      cp.setAttribute('data-sans', sans.join(' '));

      /* les titres et les prix tels qu'ils arrivent, quand l'integration saute */
      var brut = sans.indexOf('produits') !== -1;
      [].forEach.call(cp.querySelectorAll('[data-cp-t],[data-cp-p]'), function (el) {
        var v = el.getAttribute(brut ? 'data-brut' : 'data-net');
        if (v) el.textContent = v;
      });
      if (collk) collk.textContent = brut ? '4 produits' : 'Les soins · 4 produits';

      if (sortieNb) sortieNb.textContent = pris;
      if (sortieOpt) sortieOpt.textContent = euros(somme);
      if (sortieTot) sortieTot.textContent = euros(BASE + somme);
    };

    manettes.forEach(function (b) {
      b.addEventListener('click', function () {
        b.setAttribute('aria-checked', b.getAttribute('aria-checked') === 'true' ? 'false' : 'true');
        recompte();
      });
    });

    var toutes = function (val) {
      manettes.forEach(function (b) { b.setAttribute('aria-checked', val ? 'true' : 'false'); });
      recompte();
    };
    var rien = cp.querySelector('[data-cp-rien]'), tout = cp.querySelector('[data-cp-tout]');
    if (rien) rien.addEventListener('click', function () { toutes(false); });
    if (tout) tout.addEventListener('click', function () { toutes(true); });

    recompte();
  }

  /* ---------- le composeur, sens B : la boutique se monte ---------- */
  var cz = document.querySelector('[data-cz]');
  if (cz) {
    var czOrdre = ['produits', 'textes', 'photos', 'visuels', 'logo', 'surmesure'];
    var czCible = { produits: 'produits', textes: 'produits', photos: 'produits', visuels: 'visuels', logo: '', surmesure: 'surmesure' };
    var czBase = 2900;
    var czBtns = [].slice.call(cz.querySelectorAll('[data-cz-opt]'));
    var czCadre = cz.querySelector('[data-cz-cadre]');
    var czEtat = cz.querySelector('[data-cz-etat]');
    var czJauge = cz.querySelector('[data-cz-jauge]');
    var czNb = cz.querySelector('[data-cz-nb]');
    var czSup = cz.querySelector('[data-cz-sup]');
    var czTot = cz.querySelector('[data-cz-total]');
    var czDit = cz.querySelector('[data-cz-dit]');
    var czCollk = cz.querySelector('[data-cz-collk]');
    var czPlay = cz.querySelector('[data-cz-play]');
    var czPlayT = cz.querySelector('[data-cz-play-t]');
    var czDepart = czDit ? czDit.textContent : '';
    var czFini = czDit ? czDit.getAttribute('data-fini') : '';
    var czEtat0 = czEtat ? czEtat.textContent : '';
    var czMinute = null;
    var czDouce = !(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);

    var czEuros = function (n) {
      return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
    };
    var czPris = function (b) { return b.getAttribute('aria-pressed') === 'true'; };

    var czDis = function (txt) {
      if (!czDit || !txt) return;
      czDit.textContent = txt;
      czDit.style.animation = 'none';
      void czDit.offsetWidth;
      czDit.style.animation = '';
    };

    var czVers = function (cle) {
      if (!czCadre) return;
      var nom = czCible[cle], y = 0;
      if (nom) {
        var el = cz.querySelector('[data-cz-el="' + nom + '"]');
        if (!el) return;
        y = czCadre.scrollTop + (el.getBoundingClientRect().top - czCadre.getBoundingClientRect().top) - 46;
        if (y < 0) y = 0;
      }
      if (czCadre.scrollTo) czCadre.scrollTo({ top: y, behavior: czDouce ? 'smooth' : 'auto' });
      else czCadre.scrollTop = y;
    };

    var czLabel = function () {
      if (!czPlay || !czPlayT) return;
      if (cz.classList.contains('est-en-cours')) czPlayT.textContent = czPlay.getAttribute('data-t2');
      else czPlayT.textContent = czPlay.getAttribute(czBtns.every(czPris) ? 'data-t3' : 'data-t1');
    };

    var czCompte = function () {
      var manque = [], somme = 0, n = 0;
      czBtns.forEach(function (b) {
        var ok = czPris(b);
        b.parentNode.classList.toggle('cz-on', ok);
        if (ok) { somme += parseInt(b.getAttribute('data-prix'), 10) || 0; n++; }
        else manque.push(b.getAttribute('data-cz-opt'));
      });
      cz.setAttribute('data-manque', manque.join(' '));
      cz.classList.toggle('est-complet', n === czBtns.length);

      var brut = manque.indexOf('produits') !== -1;
      [].forEach.call(cz.querySelectorAll('.cz-t,.cz-p'), function (el) {
        var v = el.getAttribute(brut ? 'data-brut' : 'data-net');
        if (v) el.textContent = v;
      });
      if (czCollk) czCollk.textContent = czCollk.getAttribute(brut ? 'data-brut' : 'data-net');

      if (czEtat) {
        czEtat.textContent = n === 0 ? czEtat0
          : (n === czBtns.length ? czEtat.getAttribute('data-fin') : czEtat.getAttribute('data-mi'));
      }
      if (czJauge) czJauge.style.width = Math.round(n / czBtns.length * 100) + '%';
      if (czNb) czNb.textContent = String(n);
      if (czSup) czSup.textContent = czEuros(somme);
      if (czTot) czTot.textContent = czEuros(czBase + somme);
      czLabel();
    };

    var czPhrase = function (b, ok) {
      if (czBtns.every(czPris)) return czDis(czFini);
      if (!czBtns.some(czPris)) return czDis(czDepart);
      czDis(b.getAttribute(ok ? 'data-on' : 'data-off'));
    };

    var czStop = function () {
      if (czMinute) { clearTimeout(czMinute); czMinute = null; }
      cz.classList.remove('est-en-cours');
      czLabel();
    };

    var czJoue = function () {
      if (cz.classList.contains('est-en-cours')) { czStop(); return; }
      czBtns.forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
      czCompte();
      czDis(czDepart);
      czVers('logo');
      cz.classList.add('est-en-cours');
      czLabel();
      var i = 0;
      var pas = function () {
        if (i >= czOrdre.length) { czStop(); return; }
        var cle = czOrdre[i++];
        var b = czBtns.filter(function (x) { return x.getAttribute('data-cz-opt') === cle; })[0];
        if (b) {
          b.setAttribute('aria-pressed', 'true');
          czCompte();
          czPhrase(b, true);
          czVers(cle);
        }
        czMinute = setTimeout(pas, 1050);
      };
      czMinute = setTimeout(pas, 420);
    };

    czBtns.forEach(function (b) {
      b.addEventListener('click', function () {
        czStop();
        var ok = !czPris(b);
        b.setAttribute('aria-pressed', ok ? 'true' : 'false');
        czCompte();
        czPhrase(b, ok);
        if (ok) czVers(b.getAttribute('data-cz-opt'));
      });
    });
    if (czPlay) czPlay.addEventListener('click', czJoue);

    czCompte();
  }

  /* ---------- P : la pastille qui se remplit et change de couleur ---------- */
  var np = document.querySelector('[data-nav-p]');
  if (np) {
    var npOu = np.querySelector('[data-nav-p-ou]'), npDer = '';
    var npSecs = [].slice.call(document.querySelectorAll('[data-mq="p"] .mq-faux-i section'));
    replie('p', np, function (part, cadre) {
      np.style.setProperty('--p', (part * 100).toFixed(1));
      if (!npSecs.length) return;
      var haut = cadre.getBoundingClientRect().top + 78, vu = npSecs[0];
      npSecs.forEach(function (s) { if (s.getBoundingClientRect().top <= haut) vu = s; });
      var titre = vu.getAttribute('data-sec');
      if (titre === npDer) return;
      npDer = titre;
      np.style.setProperty('--c', vu.getAttribute('data-ton'));
      if (npOu) npOu.textContent = titre;
    });
  }

  /* ---------- Q : le bouton qui se remplit pendant qu'on lit ---------- */
  var nq = document.querySelector('[data-nav-q]');
  if (nq) {
    var nqF = nq.querySelector('[data-nav-q-fond]'),
        nqC = nq.querySelector('[data-nav-q-cta]'),
        nqT = nq.querySelector('[data-nav-q-t]'),
        nqPlein = false;
    replie('q', nq, function (part) {
      if (nqF) nqF.style.width = (part * 100).toFixed(1) + '%';
      var plein = part > .985;
      if (plein === nqPlein) return;
      nqPlein = plein;
      if (nqC) nqC.classList.toggle('est-plein', plein);
      if (nqT && nqC) nqT.textContent = nqC.getAttribute(plein ? 'data-t2' : 'data-t1');
    });
  }

  /* ---------- R : la barre qui se range dans un rond ---------- */
  var nr = document.querySelector('[data-nav-r]');
  if (nr) {
    var nrPt = nr.querySelector('[data-nav-r-pt]'), nrDer = '';
    var nrSecs = [].slice.call(document.querySelectorAll('[data-mq="r"] .mq-faux-i section'));
    var nrFerme = function () {
      nr.classList.remove('est-ouverte');
      if (nrPt) nrPt.setAttribute('aria-expanded', 'false');
    };
    replie('r', nr, function (part, cadre) {
      if (cadre.scrollTop <= 40) nrFerme();
      if (!nrSecs.length) return;
      var haut = cadre.getBoundingClientRect().top + 78, vu = nrSecs[0];
      nrSecs.forEach(function (s) { if (s.getBoundingClientRect().top <= haut) vu = s; });
      var t2 = vu.getAttribute('data-sec');
      if (t2 === nrDer) return;
      nrDer = t2;
      nr.style.setProperty('--c', vu.getAttribute('data-ton'));
    });
    if (nrPt) {
      nrPt.addEventListener('click', function () {
        var ouv = !nr.classList.contains('est-ouverte');
        nr.classList.toggle('est-ouverte', ouv);
        nrPt.setAttribute('aria-expanded', ouv ? 'true' : 'false');
      });
    }
  }

  /* ---------- U : la lumiere qui passe sur le nom ---------- */
  var fu = document.querySelector('[data-fp-u]');
  if (fu) {
    var mk = fu.querySelector('[data-fp-u-mark]');
    var finPointeur = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!mk || doux) {
      if (fu) fu.classList.add('est-fixe');
    } else if (finPointeur) {
      mk.style.setProperty('--mx', '-500px');
      mk.addEventListener('pointermove', function (ev) {
        var b = mk.getBoundingClientRect();
        mk.style.setProperty('--mx', (ev.clientX - b.left) + 'px');
        mk.style.setProperty('--my', (ev.clientY - b.top) + 'px');
      });
      mk.addEventListener('pointerleave', function () { mk.style.setProperty('--mx', '-500px'); });
    } else if ('IntersectionObserver' in window) {
      mk.style.setProperty('--mx', '-500px');
      new IntersectionObserver(function (vus, obs) {
        vus.forEach(function (v) {
          if (!v.isIntersecting) return;
          obs.disconnect();
          var b = mk.getBoundingClientRect(), t0 = 0;
          mk.style.setProperty('--my', (b.height / 2) + 'px');
          var pas = function (t) {
            if (!t0) t0 = t;
            var k = Math.min(1, (t - t0) / 2000);
            mk.style.setProperty('--mx', (k * (b.width + 340) - 170) + 'px');
            if (k < 1) requestAnimationFrame(pas);
            else mk.style.setProperty('--mx', '-500px');
          };
          requestAnimationFrame(pas);
        });
      }, { threshold: .35 }).observe(mk);
    } else {
      fu.classList.add('est-fixe');
    }
  }

  /* ---------- FAQ 1 : les familles rangent les questions ---------- */
  var fq = document.querySelector('[data-fq-list]');
  if (fq) {
    var fqB = [].slice.call(document.querySelectorAll('[data-fq-f]'));
    var fqI = [].slice.call(fq.querySelectorAll('details[data-fam]'));
    fqB.forEach(function (b) {
      b.addEventListener('click', function () {
        var f = b.getAttribute('data-fq-f');
        fqB.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
        fqI.forEach(function (it) {
          var ok = f === '*' || it.getAttribute('data-fam') === f;
          if (!ok) it.open = false;
          if (ok) it.removeAttribute('hidden'); else it.setAttribute('hidden', '');
        });
      });
    });
  }

  /* on ne quitte pas la page depuis un exemple */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href="#x"]');
    if (a) ev.preventDefault();
  });
})();
