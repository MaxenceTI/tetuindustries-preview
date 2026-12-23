/* =========================================================
   TETU Industries, refonte v12 (12/12/2026, soir)
   Progression de lecture, menu plein écran, hero en scène (on entre dans Perché),
   méthode à compteur, portfolio filtrable, pied de page.
   Chargé avant main.js : les scènes sont seulement inscrites ici, main.js les lance.
   Sans JS ou en mouvement réduit, tout reste lisible et statique.
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window, h = d.documentElement;
  var TI = (w.TI = w.TI || {});
  TI.scenes = TI.scenes || [];
  /* Le navigateur sait animer au rythme du défilement (animation-timeline: view(), main.css) :
     les apparitions et le manifeste sont alors calculés par lui, hors du fil principal, et les
     déclencheurs JS ne sont plus créés. Sinon, ils servent de repli. */
  TI.natif = !!(w.CSS && w.CSS.supports && w.CSS.supports('animation-timeline: view()'));

  /* ---------- Résumé pour le rendez-vous ----------
     L'estimation et le diagnostic laissent leur résumé dans la session de l'onglet
     (sessionStorage, jamais envoyé) : les pages Rendez-vous le reprennent dans l'objet,
     le message et le lien de réservation. Il disparaît à la fermeture de l'onglet,
     ou avec « Effacer ». Le dernier fait (estimation ou diagnostic) remplace l'autre.
     Forme : { de: 'est' | 'diag' | 'compo' | 'pf', objet: code de TI.objets, ou '' si rien n'est à cocher, titre, lignes: [...] }. */
  TI.objets = { creation: 'Nouvelle boutique', refonte: 'Refonte ou migration', audit: 'Audit de boutique', accompagnement: 'Accompagnement', autre: 'Autre chose' };
  TI.resume = {
    lire: function () {
      try {
        var o = JSON.parse(w.sessionStorage.getItem('ti-rdv') || 'null');
        return o && typeof o.titre === 'string' && Array.isArray(o.lignes) && (o.objet === '' || TI.objets[o.objet]) ? o : null;
      } catch (e) { return null; }
    },
    /* Le résumé à reprendre sur un rendez-vous dont le lien demande cet objet (?objet=, code ou libellé).
       Il ne suit que s'il parle du même objet : un appel « Accompagnement » ne reprend pas une estimation
       de refonte. Le diagnostic suit aussi un audit ou une refonte. Sans objet dans le lien, il suit toujours.
       Celui qui ne suit pas reste gardé dans la session pour une autre page. */
    pour: function (objet) {
      var r = TI.resume.lire(), code = objet;
      for (var k in TI.objets) if (TI.objets[k] === objet) code = k;
      if (!r || !TI.objets[code]) return r;
      return r.objet === code || (r.de === 'diag' && (code === 'audit' || code === 'refonte')) ? r : null;
    },
    /* Selon l'origine : ce que « Effacer » retire du message, et l'accord de « Repris » avec le titre */
    noms: { est: ['l’estimation', 'Reprise'], diag: ['le diagnostic', 'Repris'], compo: ['la sélection', 'Reprise'], pf: ['le portfolio', 'Repris'] },
    garder: function (o) { try { w.sessionStorage.setItem('ti-rdv', JSON.stringify(o)); } catch (e) { } },
    effacer: function () { try { w.sessionStorage.removeItem('ti-rdv'); } catch (e) { } }
  };
  function $(s, r) { return (r || d).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  var reduce = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hasIO = 'IntersectionObserver' in w;
  function raf(fn) { var q = false; return function () { if (!q) { q = true; w.requestAnimationFrame(function () { q = false; fn(); }); } }; }

  /* ---------- Positions lues une fois ----------
     Lire la position d'un bloc juste après avoir écrit un style force le navigateur à refaire
     toute la mise en page : à chaque image, sur 1 600 éléments, c'était la saccade du téléphone.
     Les modules qui suivent la lecture (barre « Vous lisez », manifeste, méthode, pastille du
     portfolio, espace client) mesurent donc leurs blocs une fois, en position absolue dans la page,
     puis seulement quand la page change de taille ; au défilement, ils ne comparent que des nombres. */
  var mesureurs = [];
  TI.y = function () { return w.scrollY || w.pageYOffset || 0; };
  TI.haut = function (el) { return el.getBoundingClientRect().top + (w.scrollY || w.pageYOffset || 0); };
  var remesurer = raf(function () { for (var i = 0; i < mesureurs.length; i++) mesureurs[i](); });
  TI.surMesure = function (fn) {
    if (!mesureurs.length) {
      w.addEventListener('resize', remesurer);
      w.addEventListener('load', remesurer);
      if ('ResizeObserver' in w) new ResizeObserver(remesurer).observe(d.body);
      if (w.ScrollTrigger && w.ScrollTrigger.addEventListener) w.ScrollTrigger.addEventListener('refresh', remesurer);
    }
    mesureurs.push(fn);
    fn();
  };

  /* ---------- Pause de ce qui bouge sans fin ----------
     Un mouvement qui part seul et dure plus de cinq secondes (films des concepts, pages longues qui
     défilent dans les écrans) porte une pastille pause, en bas à droite de son cadre (WCAG 2.2.2).
     Le choix du visiteur prime : une fois en pause, l'arrivée à l'écran ne relance plus rien. */
  TI.pause = function (hote, nom, basculer) {
    var b = d.createElement('button');
    b.type = 'button';
    b.className = 'mv-pause';
    b.setAttribute('aria-label', 'Mettre en pause ' + nom);
    b.addEventListener('click', function (e) {
      e.preventDefault();
      e.stopPropagation();
      var p = !b.classList.contains('is-paused');
      b.classList.toggle('is-paused', p);
      b.setAttribute('aria-label', (p ? 'Relancer ' : 'Mettre en pause ') + nom);
      basculer(p);
    });
    hote.appendChild(b);
    return b;
  };

  /* ---------- Rattrapage des apparitions ----------
     Une apparition attend que son bloc entre à l'écran. Après un saut (ancre, retour
     arrière, défilement très rapide), le bloc peut passer de « sous l'écran » à « au-dessus »
     sans jamais être vu : il resterait invisible. Ici, tout bloc dont le haut a passé
     le bas de l'écran est montré, qu'on l'ait vu entrer ou non. main.js s'en sert aussi. */
  /* 23/12 : la règle est vérifiée par un IntersectionObserver, hors du fil du défilement. Avant, la
     position de chaque bloc en attente était relue toutes les 120 ms pendant le défilement : sur
     téléphone, 2,2 s de calcul forcé de la mise en page sur les 9 000 premiers pixels de l'accueil.
     Même règle : le bloc est montré dès que son haut passe 94 % de l'écran, ou s'il a été sauté. */
  var suivis = [], fns = [], ioR = null;
  function rattraper(es) {
    es.forEach(function (e) {
      var k = suivis.indexOf(e.target);
      if (k < 0) return;
      var bas = e.rootBounds ? e.rootBounds.bottom : (w.innerHeight || h.clientHeight) * 0.94;
      if (!e.isIntersecting && e.boundingClientRect.top >= bas) return;
      var fn = fns[k];
      suivis.splice(k, 1); fns.splice(k, 1); ioR.unobserve(e.target);
      fn(e.target);
    });
  }
  TI.rattrape = function (el, fn) {
    if (suivis.indexOf(el) > -1) return;
    if (!hasIO) { fn(el); return; }
    if (!ioR) ioR = new IntersectionObserver(rattraper, { rootMargin: '0px 0px -6% 0px' });
    suivis.push(el); fns.push(fn); ioR.observe(el);
  };
  TI.lache = function (el) { var k = suivis.indexOf(el); if (k > -1) { suivis.splice(k, 1); fns.splice(k, 1); if (ioR) ioR.unobserve(el); } };

  /* ---------- Apparitions natives : seulement à l'approche ----------
     Une animation au défilement (main.css, .ti-pres) fait de son bloc un calque à part tant
     qu'elle existe : posée sur toute la page d'un coup, elle alourdissait chaque image. Elle n'est
     donc posée qu'à un écran du bas de l'écran (le bloc est encore caché), et ôtée dès que son
     entrée est finie (ti-vu : il reste montré, sans rejouer son entrée en remontant).
     fin : marge du bas de l'écran au-delà de laquelle l'entrée est finie ; entier : le bloc doit
     y tenir en entier (manifeste), sinon il suffit que son haut l'ait passée. */
  TI.approche = function (els, fin, entier) {
    if (!TI.natif || reduce || !hasIO || !els.length) return;
    function finir(el) { el.classList.add('ti-vu'); pres.unobserve(el); vu.unobserve(el); }
    var pres = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) e.target.classList.add('ti-pres');
        else if (e.boundingClientRect.bottom < 0) finir(e.target);
      });
    }, { rootMargin: '0px 0px 100% 0px' });
    var vu = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting && (!entier || e.intersectionRatio > 0.99)) finir(e.target); });
    }, { rootMargin: '0px 0px -' + fin + ' 0px', threshold: entier ? [0, 1] : 0 });
    els.forEach(function (el) { pres.observe(el); vu.observe(el); });
  };

  /* ---------- Replier et deplier a vue ----------
     Un bloc qui disparait d'un coup donne l'impression d'un bug. Il se plie et se
     deplie donc a sa hauteur reelle. En mouvement reduit, le pli reste instantane. */
  function plier(el, ouvrir, apres) {
    if (reduce || !el.animate) { el.hidden = !ouvrir; if (apres) apres(); return; }
    if (el.__pli) { el.__pli.cancel(); el.__pli = null; }
    var fini = function () {
      el.style.overflow = ''; el.__pli = null;
      if (!ouvrir) el.hidden = true;
      if (apres) apres();
      if (w.ScrollTrigger) w.ScrollTrigger.refresh();
    };
    el.style.overflow = 'hidden';
    if (ouvrir) el.hidden = false;
    var h = el.offsetHeight;
    var de = ouvrir ? [{ height: '0px', opacity: 0 }, { height: h + 'px', opacity: 1 }]
                    : [{ height: h + 'px', opacity: 1 }, { height: '0px', opacity: 0 }];
    el.__pli = el.animate(de, { duration: ouvrir ? 340 : 240, easing: ouvrir ? 'cubic-bezier(.16,1,.3,1)' : 'cubic-bezier(.7,0,.2,1)' });
    el.__pli.onfinish = fini;
    el.__pli.oncancel = function () { el.style.overflow = ''; };
  }

  /* Un fondu entre deux etats de grille, quand le navigateur sait le faire.
     Si l'onglet passe en arriere-plan pendant le fondu, le navigateur refuse :
     on absorbe le refus au lieu de laisser une erreur dans la console.
     Les cartes nommées (noms) ne portent leur nom que pendant le fondu : écrit en dur, il faisait
     capturer chaque carte à chaque départ de la page. */
  function transition(fn, noms) {
    if (!d.startViewTransition || reduce || d.hidden) { fn(); return; }
    var t, nommer = function (on) { (noms || []).forEach(function (el, i) { el.style.viewTransitionName = on ? 'pf-c' + i : ''; }); };
    nommer(true);
    try { t = d.startViewTransition(fn); } catch (e) { nommer(false); fn(); return; }
    if (t && t.finished) t.finished.then(function () { nommer(false); }, function () { nommer(false); });
    if (t && t.ready && t.ready.catch) t.ready.catch(function () { });
    if (t && t.updateCallbackDone && t.updateCallbackDone.catch) t.updateCallbackDone.catch(function () { });
  }

  function start() {
    /* ---------- Portfolio : index repliable sur telephone ---------- */
    (function () {
      var bt = $('[data-ix-toggle]'), li = $('[data-ix-liste]');
      if (!bt || !li) return;
      var mqIx = w.matchMedia('(max-width:900px)');
      var petit = function () { return mqIx.matches; };
      var poser = function () { if (petit()) { if (bt.getAttribute('aria-expanded') !== 'true') li.hidden = true; } else { li.hidden = false; } };
      bt.addEventListener('click', function () {
        var ouvrir = li.hidden; bt.setAttribute('aria-expanded', ouvrir ? 'true' : 'false'); plier(li, ouvrir);
      });
      li.addEventListener('click', function (e) { if (e.target.closest('a') && petit()) { plier(li, false); bt.setAttribute('aria-expanded', 'false'); } });
      if (mqIx.addEventListener) mqIx.addEventListener('change', poser); else mqIx.addListener(poser);
      poser();
      li.setAttribute('data-ix-pret', '');
    })();

    /* ---------- Portfolio : passer d'un projet à l'autre ---------- */
    var pfn = $('[data-pfn]');
    if (pfn) (function () {
      var secs = $$('main section[id]').filter(function (s) { return !!$('.pfn-panel a[href="#' + s.id + '"]', pfn); });
      if (secs.length < 2) return;
      var prev = $('.pfn-prev', pfn), next = $('.pfn-next', pfn), cur = $('.pfn-cur', pfn), num = $('.pfn-n', pfn), name = $('.pfn-name', pfn),
        panel = $('.pfn-panel', pfn), bar = $('.pfn-bar i', pfn), links = $$('.pfn-panel a', pfn), idx = -1;
      function two(n) { return (n < 10 ? '0' : '') + n; }
      function close(focus) { if (panel.hidden) return; panel.hidden = true; cur.setAttribute('aria-expanded', 'false'); if (focus) cur.focus(); }
      function set(i) {
        if (i === idx) return; idx = i;
        var s = secs[i], lab = $('.pfn-panel a[href="#' + s.id + '"] b', pfn);
        num.textContent = two(i + 1) + ' / ' + two(secs.length);
        name.textContent = lab ? lab.textContent : s.id;
        if (!reduce) { name.classList.remove('is-swap'); void name.offsetWidth; name.classList.add('is-swap'); }
        prev.setAttribute('href', '#' + secs[Math.max(0, i - 1)].id); next.setAttribute('href', '#' + secs[Math.min(secs.length - 1, i + 1)].id);
        prev.setAttribute('aria-disabled', i === 0 ? 'true' : 'false'); next.setAttribute('aria-disabled', i === secs.length - 1 ? 'true' : 'false');
        bar.style.setProperty('--p', (i + 1) / secs.length);
        links.forEach(function (a) { if (a.getAttribute('href') === '#' + s.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      }
      /* La pastille n'existe que sur ordinateur (main.css). Un projet devient celui qu'on lit
         quand son haut passe les deux tiers de l'écran ; la pastille s'en va quand le dernier
         projet remonte au-dessus de cette même ligne. */
      var petit = w.matchMedia('(max-width: 899px)'), hauts = [], basFin = 0;
      var tick = raf(function () {
        if (petit.matches) { pfn.classList.remove('is-on'); close(false); return; }
        var ligne = TI.y() + w.innerHeight * 0.66, i = -1, k;
        for (k = 0; k < secs.length; k++) if (hauts[k] < ligne) i = k;
        var on = i >= 0 && basFin > ligne;
        pfn.classList.toggle('is-on', on);
        if (!on) close(false);
        if (i >= 0) set(i);
      });
      w.addEventListener('scroll', tick, { passive: true });
      TI.surMesure(function () {
        hauts = secs.map(TI.haut);
        var der = secs[secs.length - 1];
        basFin = TI.haut(der) + der.offsetHeight;
        tick();
      });
      cur.addEventListener('click', function () { var open = panel.hidden; panel.hidden = !open; cur.setAttribute('aria-expanded', open ? 'true' : 'false'); });
      panel.addEventListener('click', function (e) { if (e.target.closest('a')) close(false); });
      d.addEventListener('click', function (e) { if (!pfn.contains(e.target)) close(false); });
      d.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) close(true); });
    })();

    /* ---------- Portfolio : le concept regardé suit vers le rendez-vous ----------
       « Parler d'une boutique comme celle-ci » laisse son nom dans le résumé (TI.resume), comme l'estimation. */
    $$('.demo a.link-arrow[href^="rendez-vous.html"]').forEach(function (a) {
      a.addEventListener('click', function () {
        var s = a.closest('.demo'), h2 = s && $('h2', s), tag = s && $('.demo-tag', s);
        if (!h2) return;
        var nom = h2.textContent.trim(), genre = tag ? tag.textContent.split('·').pop().trim().toLowerCase() : '';
        TI.resume.garder({
          de: 'pf', objet: 'creation', titre: 'Le concept regardé\u00a0: ' + nom,
          lignes: ['Concept regardé sur votre portfolio\u00a0: ' + nom + (genre ? ' (' + genre + ')' : '') + '.']
        });
      });
    });

    /* ---------- Pages légales : la rubrique du sommaire suit la lecture ----------
       Est active la dernière rubrique dont le titre a passé 45 % de la hauteur d'écran.
       L'observateur ne réveille le calcul qu'au passage d'un titre sur cette ligne. */
    var toc = $('[data-toc]');
    if (toc && hasIO) (function () {
      var titres = [];
      $$('a[href^="#"]', toc).forEach(function (a) {
        var t = d.getElementById(decodeURIComponent(a.getAttribute('href').slice(1)));
        if (t) titres.push({ a: a, t: t });
      });
      if (!titres.length) return;
      var actif = null;
      function poser() {
        var ligne = (w.innerHeight || h.clientHeight) * 0.45, vu = titres[0];
        titres.forEach(function (x) { if (x.t.getBoundingClientRect().top < ligne) vu = x; });
        if (vu === actif) return;
        actif = vu;
        titres.forEach(function (x) {
          x.a.classList.toggle('is-on', x === vu);
          if (x === vu) x.a.setAttribute('aria-current', 'location'); else x.a.removeAttribute('aria-current');
        });
      }
      var io = new IntersectionObserver(poser, { rootMargin: '0px 0px -55% 0px' });
      titres.forEach(function (x) { io.observe(x.t); });
      w.addEventListener('resize', raf(poser));
      poser();
    })();

    /* apparitions natives des blocs (les enfants de [data-stagger] gardent la cascade ci-dessous) */
    TI.approche($$('[data-reveal]').filter(function (el) { return !el.parentElement.hasAttribute('data-stagger'); }), '300px');
    /* la section sombre qui s'ouvre, le pied qui monte (main.css, I8 et I9) : ouverts quand leur haut
       a passé 26 % (sections sombres) ou 38 % (pied) du haut de l'écran */
    TI.approche($$('.cu-sec, .cq-sec'), '74%');
    TI.approche($$('.foot'), '62%');

    /* ---------- Vignettes de projets : la pastille « Le détail » suit la souris ----------
       Une seule pastille par carte (.pf-more, déjà là), déplacée en transform à la souris, au plus une
       fois par image ; rien ne tourne quand la souris ne bouge pas. Tactile et mouvement réduit : rien. */
    if (!reduce && w.matchMedia('(hover: hover) and (pointer: fine)').matches) $$('.pf-shot').forEach(function (a) {
      var tag = $('.pf-more', a);
      if (!tag) return;
      a.setAttribute('data-suit', '');
      var r = null, tw = 0, th = 0, ev = null, q = 0;
      var oublie = function () { r = null; };
      var pose = function () {
        q = 0;
        if (!ev) return;
        if (!r) { r = a.getBoundingClientRect(); tw = tag.offsetWidth; th = tag.offsetHeight; }
        var x = Math.max(10, Math.min(r.width - tw - 10, ev.clientX - r.left + 16));
        var y = Math.max(10, Math.min(r.height - th - 10, ev.clientY - r.top + 18));
        /* décalage depuis la place de repos de la pastille (en bas à droite, 12 px du bord) */
        a.style.setProperty('--px', Math.round(x - (r.width - 12 - tw)) + 'px');
        a.style.setProperty('--py', Math.round(y - (r.height - 12 - th)) + 'px');
      };
      a.addEventListener('pointerenter', function (e) {
        if (e.pointerType !== 'mouse') return;
        r = null; w.addEventListener('scroll', oublie, { passive: true });
      });
      a.addEventListener('pointermove', function (e) {
        if (e.pointerType !== 'mouse') return;
        ev = e;
        if (!q) q = w.requestAnimationFrame(pose);
      });
      a.addEventListener('pointerleave', function () {
        ev = null; w.removeEventListener('scroll', oublie);
        a.style.removeProperty('--px'); a.style.removeProperty('--py');
      });
    });

    /* ---------- Apparition en cascade ---------- */
    if (!reduce && hasIO) $$('[data-stagger]').forEach(function (el) {
      Array.prototype.forEach.call(el.children, function (k, i) { k.style.setProperty('--i', i); });
      el.classList.add('has-stagger');
      var vu = new IntersectionObserver(function (e, o) {
        if (e[0].isIntersecting) { el.classList.add('is-in'); o.disconnect(); TI.lache(el); }
      }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });
      vu.observe(el);
      TI.rattrape(el, function () { el.classList.add('is-in'); vu.disconnect(); });
    });

    /* ---------- Cartes du portfolio : celles qui ont un film le jouent ----------
       Toutes les cartes faisaient defiler la meme capture. Les concepts filmes
       jouent leur film au survol, au focus, ou en arrivant au centre sur un
       ecran tactile. En mouvement reduit, l'affiche suffit. */
    (function () {
      var films = $$('[data-pf-film]');
      if (!films.length || reduce) return;
      var tactile = w.matchMedia && w.matchMedia('(hover: none)').matches;
      films.forEach(function (v) {
        var zone = v.parentNode;
        while (zone && zone.classList && !zone.classList.contains('pf-card')) zone = zone.parentNode;
        if (!zone || !zone.addEventListener) zone = v.parentNode;
        var lance = function () { var j = v.play(); if (j && j.catch) j.catch(function () { }); };
        var stop = function () { if (!v.paused) v.pause(); };
        if (!tactile) {
          zone.addEventListener('pointerenter', lance);
          zone.addEventListener('pointerleave', stop);
          zone.addEventListener('focusin', lance);
          zone.addEventListener('focusout', stop);
        }
      });
      /* écran tactile : le film joue cinq secondes en arrivant au centre, puis s'arrête sur son image
         (la carte est un lien : pas de place pour un bouton pause, donc pas de mouvement de plus de 5 s) */
      if (tactile && hasIO) {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            var v = e.target;
            clearTimeout(v.__arret);
            if (e.isIntersecting) {
              var j = v.play(); if (j && j.catch) j.catch(function () { });
              v.__arret = setTimeout(function () { v.pause(); }, 5000);
            } else if (!v.paused) v.pause();
          });
        }, { threshold: 0.6 });
        films.forEach(function (v) { io.observe(v); });
      }
    })();

    /* ---------- Affiches des films : chargées à l'approche, pas avec la page ---------- */
    (function () {
      var vids = $$('video[data-poster]');
      if (!vids.length) return;
      /* 23/12 (A4) : l affiche à la taille affichée (480, 960 ou 1440 px de large), plus toujours la grande */
      function pose(v) {
        var p = v.getAttribute('data-poster'), px = (v.clientWidth || 0) * (w.devicePixelRatio || 1);
        if (/\/films\/[a-z-]+\.webp$/.test(p) && px > 0) p = px <= 480 ? p.replace(/\.webp$/, '-480.webp') : px <= 960 ? p.replace(/\.webp$/, '-960.webp') : p;
        v.poster = p; v.removeAttribute('data-poster');
      }
      if (!hasIO) { vids.forEach(pose); return; }
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting) { pose(e.target); io.unobserve(e.target); } });
      }, { rootMargin: '600px 0px' });
      vids.forEach(function (v) { io.observe(v); });
    })();

    /* ---------- Les films des concepts ----------
       Chaque film est la demo filmee en train d'etre utilisee. Il ne se charge
       qu'a l'arrivee a l'ecran, il est muet, et il s'arrete des qu'on le quitte.
       En mouvement reduit ou en mode economie de donnees, rien ne part tout seul :
       l'affiche reste, avec les commandes pour lancer si on le veut. */
    (function () {
      var films = $$('[data-film]');
      if (!films.length) return;
      var econome = false;
      try { econome = !!(w.navigator.connection && w.navigator.connection.saveData); } catch (e) { }
      if (reduce || econome || !hasIO) {
        films.forEach(function (v) {
          v.setAttribute('controls', '');
          v.setAttribute('preload', 'metadata');
          var fig = v.parentNode;
          if (fig && fig.classList) fig.classList.add('film-off');
        });
        return;
      }
      /* 23/12 (A4) : la page restait lente parce que chaque film partait dès qu'il passait à l'écran :
         descendre le portfolio téléchargeait les douze films (17 Mo) et en décodait plusieurs pendant le
         défilement. Maintenant un seul film joue à la fois, et jamais pendant qu'on fait défiler :
         - à la souris, il part quand le pointeur reste un quart de seconde sur la boutique, et s'arrête en la quittant ;
         - au doigt, il part quand il est aux trois cinquièmes à l'écran depuis 0,7 s, et s'arrête en sortant.
         Avant, l'affiche reste (même allure), avec un bouton lecture au survol sur ordinateur. */
      var enCours = null;
      function lance(v) {
        if (enCours && enCours !== v && !enCours.paused) enCours.pause();
        enCours = v;
        if (v.preload !== 'auto') v.preload = 'auto';
        var j = v.play(); if (j && j.catch) j.catch(function () { v.setAttribute('controls', ''); });
      }
      function arrete(v) { clearTimeout(v.__t); if (!v.paused) v.pause(); }
      films.forEach(function (v) {
        var fig = v.parentNode;
        v.addEventListener('playing', function () { fig.classList.add('film-joue'); });
        v.addEventListener('pause', function () { fig.classList.remove('film-joue'); });
      });
      var souris = w.matchMedia && w.matchMedia('(hover: hover) and (pointer: fine)').matches;
      if (souris) {
        films.forEach(function (v) {
          var zone = v.closest('.demo-scene') || v.parentNode;
          v.parentNode.classList.add('film-survol');
          zone.addEventListener('pointerenter', function () { clearTimeout(v.__t); v.__t = setTimeout(function () { lance(v); }, 250); });
          zone.addEventListener('pointerleave', function () { arrete(v); });
        });
      } else {
        var io = new IntersectionObserver(function (es) {
          es.forEach(function (e) {
            var v = e.target;
            clearTimeout(v.__t);
            if (e.isIntersecting && e.intersectionRatio >= 0.6) v.__t = setTimeout(function () { if (!v.__pause) lance(v); }, 700);
            else arrete(v);
          });
        }, { threshold: [0, 0.6] });
        films.forEach(function (v) {
          io.observe(v);
          var sec = v.closest('section'), ti = sec ? $('h2', sec) : null;
          TI.pause(v.parentNode, 'le film' + (ti ? ' de ' + ti.textContent.trim() : ''), function (p) {
            v.__pause = p;
            if (p) arrete(v); else lance(v);
          });
        });
      }
    })();

    /* ---------- Options : trois exemples de page sur mesure ----------
       Les six options sont montrees par de vraies captures. Seule la derniere
       carte change d image : trois pages sur mesure, trois onglets. Sans
       JavaScript, la premiere reste affichee et les onglets ne s affichent pas. */
    $$('[data-om="page"]').forEach(function (om) {
      var imgs = $$('[data-om-img]', om), tabs = $$('.om-tab', om), leg = $('[data-om-leg]', om);
      if (!imgs.length || !tabs.length) return;
      om.classList.add('om-on');
      tabs.forEach(function (b) {
        b.addEventListener('click', function () {
          var cle = b.getAttribute('data-om-pg');
          tabs.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
          imgs.forEach(function (im) { im.hidden = im.getAttribute('data-om-img') !== cle; });
          if (leg) leg.innerHTML = b.getAttribute('data-om-nom') || '';
        });
      });
    });


    /* ---------- Estimation et diagnostic : une page, deux parcours ----------
       Le visiteur dit d'abord ou il en est ; seul le parcours choisi s'affiche.
       Les cartes sont de vraies ancres : sans JavaScript, les deux parcours restent
       visibles l'un sous l'autre et la carte descend jusqu'au bon. L'adresse garde
       le choix (#estimer, #diagnostic) ; test.html renvoie vers #diagnostic.
       Rien ici ne touche au calcul : la carte « pas encore de boutique » coche
       seulement la premiere reponse, sans lancer l'estimation. */
    var parcs = $$('[data-parc]');
    var estBarre = function () { };
    if (parcs.length) (function () {
      var zone = $('main') || d.body, cartes = $$('.parc-o');
      /* la carte « pas encore de boutique » ne s allume que si c est elle qu on a choisie :
         on arrive aussi a l estimation par « refonte ou migration », ou on a deja une boutique */
      function montrer(id, etat, carte) {
        var cible = null;
        parcs.forEach(function (s) { var on = s.id === id; s.classList.toggle('is-on', on); if (on) cible = s; });
        if (!cible) return;
        cartes.forEach(function (a) {
          if (a.getAttribute('data-parcours') === id && (id === 'diagnostic' || a === carte)) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
        if (etat && !$('[name="etat"]:checked', cible)) {
          var r = $('[name="etat"][value="' + etat + '"]', cible);
          if (r) r.checked = true;
        }
        estBarre();
        /* la page vient de grandir : les scenes recalculent leurs reperes */
        if (w.ScrollTrigger && w.ScrollTrigger.refresh) w.ScrollTrigger.refresh();
      }
      /* ecoute sur <main> : passe avant l'ecouteur des ancres (main.js, sur le document),
         qui trouve donc le parcours deja affiche et descend jusqu'a lui */
      zone.addEventListener('click', function (e) {
        var a = e.target.closest && e.target.closest('[data-parcours]');
        if (a) montrer(a.getAttribute('data-parcours'), a.getAttribute('data-etat'), a);
      });
      function depuisAdresse() {
        var h = (w.location.hash || '').slice(1);
        if (h === 'estimer' || h === 'diagnostic') montrer(h);
        else if (/[?&][etdb]=/.test(w.location.search)) montrer('estimer');
      }
      depuisAdresse();
      w.addEventListener('popstate', depuisAdresse);
      w.addEventListener('hashchange', depuisAdresse);
    })();

    /* ---------- Le test en vingt points ----------
       Tout se calcule dans la page : aucune reponse ne part, aucune adresse
       n'est demandee. Chaque reponse porte ses points et, quand ce n'est pas
       la bonne, le conseil qui va avec. On montre les trois qui coutent le plus. */
    var audForm = $('[data-aud]');
    if (audForm) (function () {
      var out = $('[data-aud-out]'), live = $('[data-aud-live]');
      var qs = $$('[data-aud-q]', audForm);
      var TOTAL = qs.length * 2;
      /* « Aller au fond » : les quatorze questions repliees. Tant qu elles sont fermees
         et sans reponse, le compte se fait sur les six affichees. */
      var plus = $('details.aud-plus', audForm);

      var PALIERS = [
        [88, 'Votre boutique tient la route.', 'Il reste des détails, pas des trous. Les trois ci-dessous sont les plus rentables.'],
        [68, 'Des fuites, pas des trous.', 'Rien de grave, mais chaque point manqué coûte des commandes tous les mois.'],
        [45, 'Plusieurs points coûtent cher.', 'Ce ne sont pas des détails : ce sont des raisons de partir sans acheter.'],
        [0, 'La boutique travaille contre vous.', 'Le fond est peut-être bon, mais le parcours perd les visiteurs avant le panier.']
      ];
      /* Note basse : sous le palier « Des fuites, pas des trous », l'audit est propose avant l'appel. */
      var BASSE = PALIERS[1][0];

      function etat() {
        var pts = 0, repondu = 0, auFond = 0, manques = [];
        qs.forEach(function (q, i) {
          var c = $('input:checked', q);
          if (!c) return;
          repondu++;
          if (plus && plus.contains(q)) auFond++;
          var p = +c.getAttribute('data-p') || 0;
          pts += p;
          var reco = c.getAttribute('data-reco');
          if (reco) manques.push({ perte: 2 - p, reco: reco, no: i + 1 });
        });
        return { pts: pts, repondu: repondu, auFond: auFond, manques: manques };
      }

      function rendre() {
        var e = etat();
        if (!e.repondu) {
          out.innerHTML = '<p class="est-k">Votre note</p>'
            + '<p class="est-attente">La note s’affiche dès la première réponse.</p>'
            + '<p class="est-fine">La note et les trois corrections prioritaires s’affichent ici, et se mettent à jour à chaque réponse. Rien n’est envoyé : tout est calculé dans votre navigateur.</p>';
          if (live) live.textContent = '';
          return;
        }
        /* La note porte sur les questions repondues, pas sur les vingt :
           sinon une personne a mi-parcours se croit mauvaise alors qu elle repond bien. */
        var note = Math.round(e.pts / (e.repondu * 2) * 100);
        var pal = PALIERS[0];
        for (var i = 0; i < PALIERS.length; i++) if (note >= PALIERS[i][0]) { pal = PALIERS[i]; break; }
        e.manques.sort(function (a, b) { return b.perte - a.perte || a.no - b.no; });
        var trois = e.manques.slice(0, 3);

        var h = '<p class="est-k">Votre note</p>'
          + '<p class="aud-note"><b>' + note + '</b><span>/ 100</span></p>'
          + '<div class="aud-jauge" aria-hidden="true"><i style="width:' + note + '%"></i></div>'
          + '<p class="aud-verdict">' + pal[1] + '</p>'
          + '<p class="aud-dit">' + pal[2] + '</p>';

        var surQ = plus && !plus.open && !e.auFond ? qs.length - $$('[data-aud-q]', plus).length : qs.length;
        if (e.repondu < surQ) {
          h += '<p class="aud-reste">' + e.repondu + ' réponse' + (e.repondu > 1 ? 's' : '') + ' sur ' + surQ
            + '. La note porte sur celles-là, et se précise à chaque réponse.</p>';
        }

        if (trois.length) {
          h += '<p class="aud-sous">' + (trois.length === 1 ? 'La correction qui rapporte le plus' : 'Les ' + (trois.length === 2 ? 'deux' : 'trois') + ' corrections qui rapportent le plus') + '</p><ol class="aud-reco">';
          trois.forEach(function (m) {
            h += '<li><span class="aud-reco-n" aria-hidden="true">' + (m.no < 10 ? '0' + m.no : m.no) + '</span><span>' + m.reco + '</span></li>';
          });
          h += '</ol>';
          if (e.manques.length > 3) {
            h += '<p class="aud-reste">' + (e.manques.length - 3) + ' autre' + (e.manques.length - 3 > 1 ? 's' : '') + ' point' + (e.manques.length - 3 > 1 ? 's' : '') + ' à reprendre, moins urgent' + (e.manques.length - 3 > 1 ? 's' : '') + '.</p>';
          }
        } else if (e.repondu === qs.length) {
          h += '<p class="aud-sous">Rien à corriger dans ces vingt points.</p>';
        }

        /* La suite depend de la note : sous 68 (les deux paliers bas, « Plusieurs points coutent cher »
           et en dessous), l'audit passe devant l'appel ; au-dessus, l'appel d'abord. */
        /* l'audit sur la page Offre : sa carte sous 1024 px, sinon le tableau comparatif (les cartes y sont masquees) */
        var audit = w.matchMedia('(max-width: 1023px)').matches ? 'offre.html#cc-audit' : 'offre.html#cmp-title';
        var appel = '<a class="btn ' + (note < BASSE ? 'btn-line' : 'btn-ink') + '" href="rendez-vous.html' + (note < BASSE ? '?objet=audit' : '') + '"><span class="btn-txt"><span>Parler de mon diagnostic</span></span></a>';
        h += '<div class="aud-suite">'
          + '<p class="btn-row">'
          + (note < BASSE
            ? '<a class="btn btn-ink" href="' + audit + '"><span class="btn-txt"><span>Voir l’audit à 390&nbsp;€</span></span></a>' + appel
            : appel + (d.getElementById('estimer') ? '<a class="btn btn-line" href="#estimer" data-parcours="estimer"><span class="btn-txt"><span>Estimer une refonte</span></span></a>' : ''))
          + '</p>'
          + '<p class="est-fine">Ce test regarde ce qui se voit. L’<a href="' + audit + '">audit de boutique</a> à 390 € regarde aussi ce qui ne se voit pas : le code, la vitesse mesurée, le parcours de paiement, le référencement. Il est déduit si vous signez une refonte dans les 30 jours.</p>'
          + '</div>';

        out.innerHTML = h;
        if (live) live.textContent = 'Note : ' + note + ' sur 100. ' + pal[1];
        /* Le resume suit vers le rendez-vous : la note et les corrections prioritaires.
           À partir de 68, aucun objet n'est coché d'office (pas d'audit payant pour une boutique qui va bien). */
        TI.resume.garder({
          de: 'diag', objet: note < BASSE ? 'audit' : '', titre: 'Votre diagnostic\u00a0: ' + note + '/100',
          lignes: ['Diagnostic fait sur votre site\u00a0: ' + note + '/100, sur ' + e.repondu + ' réponse' + (e.repondu > 1 ? 's' : '') + '.']
            .concat(trois.length ? ['Les corrections prioritaires\u00a0:'].concat(trois.map(function (m, i) { return (i + 1) + '. ' + m.reco; })) : [])
        });
      }

      audForm.addEventListener('change', function (ev) { if (ev.target.type === 'radio') rendre(); });
      if (plus) plus.addEventListener('toggle', function () { if (etat().repondu) rendre(); });
      rendre();
    })();

    /* ---------- Estimation en quatre questions ----------
       Les prix viennent de la page Offre et des CGV (grille du 23/12). Rien n'est envoyé : tout est calculé dans la page.
       L'estimation annonce le prix de l'offre seul. Les options utiles sont proposées en cases NON cochées :
       le total ne monte que si le visiteur les coche lui-même. Les 20 fiches produits sont comprises.
       Sans JavaScript, le panneau de droite affiche la marche à suivre et les prix restent lisibles sur la page Offre. */
    var estForm = $('[data-est]');
    if (estForm) (function () {
      var out = $('[data-est-out]'), PRIX = { sig: 2900, sigp: 3500, audit: 390, fiches10: 130, texte: 150, retouche: 140, logo: 290, pagesAncien: 290, avisAncien: 190 };
      /* options cochées par le visiteur, gardées d'une réponse à l'autre */
      var choisies = {};
      var CONCEPTS = {
        surmesure: [['travee', 'Travée'], ['pignon', 'Pignon']],
        abo: [['brulerie-nord', 'Brûlerie Nord'], ['gazouille', 'Gazouille']],
        retrait: [['sous-cloche', 'Sous Cloche'], ['tournette', 'Tournette']],
        catalogue: [['ouvree', 'Ouvrée'], ['petit-lundi', 'Petit Lundi']],
        conseil: [['serre-lente', 'Serre Lente'], ['ysaure', 'Ysaure']],
        unique: [['la-resserre', 'La Resserre'], ['cran', 'CRAN/']],
        location: [['neve', 'Névé'], ['calage', 'Calage']]
      };
      /* Les reponses, telles que le visiteur les dirait, pour le message du rendez-vous */
      var REP = {
        etat: { neuve: 'pas encore de boutique', refonte: 'une boutique Shopify à refaire', migration: 'une boutique sur une autre plateforme', doute: 'je ne sais pas encore ce qu’il me faut' },
        taille: { petit: 'moins de 20 produits', moyen: 'de 20 à 100 produits', grand: 'plus de 100 produits' },
        deja: { logo: 'un logo', photos: 'des photos de mes produits', textes: 'les textes des fiches' },
        besoin: { catalogue: 'un grand catalogue', surmesure: 'du sur-mesure', abo: 'des abonnements ou des lots', retrait: 'du retrait ou des créneaux', unique: 'des pièces uniques', location: 'de la location', conseil: 'du conseil avant achat', simple: 'rien de particulier' }
      };
      /* montants et durees insecables dans le resume (euros() rend des espaces simples) */
      function insec(t) { return t.replace(/(\d) (?=\d{3}(?!\d)|€|min|semaines)/g, '$1\u00a0'); }
      function liste(t) { t = t.filter(Boolean); return t.length > 1 ? t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1] : t.join(''); }
      /* Les reponses tiennent dans l adresse : le visiteur peut la garder, la renvoyer, ou revenir dessus. */
      var CLES = { e: "etat", t: "taille", d: "deja", b: "besoin" };
      function restaurer() {
        var p; try { p = new URLSearchParams(w.location.search); } catch (err) { return; }
        Object.keys(CLES).forEach(function (k) {
          var v = p.get(k); if (v === null) return;
          var vals = v.split("-");
          $$('[name="' + CLES[k] + '"]', estForm).forEach(function (i) { i.checked = vals.indexOf(i.value) > -1; });
        });
      }
      function etatQuery() {
        var p = [];
        Object.keys(CLES).forEach(function (k) { var v = lu(CLES[k]); if (v.length) p.push(k + "=" + encodeURIComponent(v.join("-"))); });
        return p.join("&");
      }
      function lu(name) {
        return $$('[name="' + name + '"]', estForm).filter(function (i) { return i.checked; }).map(function (i) { return i.value; });
      }
      function euros(n) { return n.toLocaleString('fr-FR').replace(/ | /g, ' ') + ' €'; }
      function ligne(t, p, d) {
        return '<p class="est-line"><span>' + t + (d ? '<small>' + d + '</small>' : '') + '</span><span>' + (typeof p === 'number' ? euros(p) : p) + '</span></p>';
      }
      var dernier = '';
      /* Sur telephone, le panneau est sous les questions : la barre du bas reprend
         l'estimation en cours, elle change sous le pouce a chaque reponse. Sans
         estimation (aucune reponse, ou parcours diagnostic), elle se retire. */
      var mbar = $('[data-mbar]'), mbarP = mbar && $('p', mbar), mbarA = mbar && $('a', mbar), estSec = $('#estimer'), enCours = null;
      estBarre = function () {
        if (!mbarP || !mbarA) return;
        var ok = !!enCours && (!estSec || estSec.classList.contains('is-on'));
        mbar.hidden = !ok;
        if (!ok) return;
        mbarP.innerHTML = '<b>' + enCours.prix + '</b>Votre estimation';
        mbarA.setAttribute('href', enCours.href);
      };
      function calcul() {
        /* Tant qu'aucune reponse n'est donnee, le panneau invite au lieu d'annoncer
           un montant que personne n'a demande. */
        if (!lu('etat').length && !lu('taille').length && !lu('deja').length && !lu('besoin').length) {
          enCours = null;
          estBarre();
          out.innerHTML = '<p class="est-k">Ce que ça donne</p>'
            + '<p class="est-attente">Répondez aux quatre questions\u00a0: l’estimation se met à jour à chaque réponse.</p>'
            + '<p class="est-fine">Rien n’est envoyé\u00a0: tout est calculé dans votre navigateur.</p>';
          dernier = '';
          return;
        }
        var etat = lu('etat')[0] || 'neuve', taille = lu('taille')[0] || 'petit',
          a = lu('deja'), b = lu('besoin'), lignes = [], opts = [], optTotal = 0, total = 0, haut = 0, notes = [], vus = {}, voir = [];

        /* L'offre */
        var offre, pourquoi, delai, base, baseHaut;
        if (etat === 'neuve') {
          offre = 'Signature'; base = baseHaut = PRIX.sig; delai = '3 semaines';
          pourquoi = 'Une boutique neuve, montée à votre image.';
        } else if (etat === 'refonte' || etat === 'migration') {
          offre = 'Signature+'; base = baseHaut = PRIX.sigp; delai = '4 semaines';
          pourquoi = etat === 'migration'
            ? 'Une migration\u00a0: reprise des produits et des clients, redirections, et votre boutique actuelle reste en ligne jusqu’à la bascule.'
            : 'Une refonte\u00a0: votre boutique actuelle reste en ligne pendant le travail, et bascule le jour de la mise en ligne.';
        } else {
          offre = 'Audit de boutique, puis refonte'; base = PRIX.sig; baseHaut = PRIX.sigp; delai = 'l’audit (rapport et 30 min de restitution), puis 3 à 4 semaines';
          pourquoi = 'On commence par 390 €, un rapport écrit et 30 minutes ensemble. Les 390\u00a0€ sont déduits si vous signez une refonte dans les 30\u00a0jours.';
        }
        lignes.push(ligne(offre === 'Signature' ? 'Signature' : offre === 'Signature+' ? 'Signature+' : 'Refonte, selon ce que dit l’audit',
          etat === 'doute' ? euros(base) + ' à ' + euros(baseHaut) : base, null));
        total += base; haut += baseHaut;

        /* Les produits : les 20 premières fiches sont comprises */
        if (taille === 'moyen') {
          notes.push('Les 20\u00a0premières fiches produits sont comprises. Au-delà, chaque lot de dix fiches coûte 130\u00a0€, chiffré au devis selon votre nombre exact de produits.');
        } else if (taille === 'grand') {
          notes.push('Les 20\u00a0premières fiches produits sont comprises. Au-delà, chaque lot de dix fiches coûte 130\u00a0€, chiffré au devis selon votre nombre exact de produits.');
        }

        /* Les options utiles, proposées sans être cochées */
        var nLots = taille === 'petit' ? 1 : 2, lotsTxt = nLots + (nLots > 1 ? ' lots de 10' : ' lot de 10');
        var propose = function (cle, nom, prix, detail) {
          var on = !!choisies[cle];
          if (on) { optTotal += prix; total += prix; haut += prix; nomsPris.push(nom); }
          opts.push('<label class="est-line est-opt"><span><input type="checkbox" data-est-opt="' + cle + '"' + (on ? ' checked' : '') + '> ' + nom + (detail ? '<small>' + detail + '</small>' : '') + '</span><span>+' + euros(prix) + '</span></label>');
        };
        var nomsPris = [];
        if (a.indexOf('logo') < 0) propose('logo', 'Logo et déclinaisons', PRIX.logo, 'forfait, fichiers sources compris');
        if (a.indexOf('textes') < 0) propose('textes', 'Rédaction des fiches produits', PRIX.texte * nLots, lotsTxt);
        if (a.indexOf('photos') > -1) propose('retouche', 'Retouche des photos produits', PRIX.retouche * nLots, lotsTxt + ', à partir de vos photos');
        else notes.push('Les photos viennent de vous, ou d’un photographe que vous choisissez\u00a0: la retouche se fait à partir de vos photos, pas à leur place.');
        if (etat === 'refonte' || etat === 'migration') {
          propose('pages', 'Pages de l’ancien site', PRIX.pagesAncien, 'jusqu’à 10 pages, Signature+');
          propose('avis', 'Avis de l’ancien site', PRIX.avisAncien, 'non facturé s’ils ne sont pas récupérables');
        }

        /* La façon de vendre */
        var spec = b.filter(function (x) { return x !== 'simple'; });
        if (spec.length) {
          notes.push('Votre façon de vendre est déjà comprise dans la Signature\u00a0: le configurateur, l’abonnement, la réservation de créneaux, la location, la pièce unique, le diagnostic guidé et le méga-menu rangé n’entraînent aucun supplément.');
          spec.forEach(function (k) {
            (CONCEPTS[k] || []).forEach(function (c) { if (!vus[c[0]]) { vus[c[0]] = 1; voir.push(c); } });
          });
        }
        if (!voir.length) voir = [['perche', 'Perché'], ['ouvree', 'Ouvrée']];
        voir = voir.slice(0, 4);

        /* Le panneau */
        var prix0 = total === haut ? euros(total) : euros(total) + ' à ' + euros(haut);
        var objetRdv = etat === 'neuve' ? 'creation' : (etat === 'doute' ? 'audit' : 'refonte');
        var hrefRdv = 'rendez-vous.html?objet=' + objetRdv;
        var prix = prix0;
        var txt = '<h2>Ce que ça donne</h2>'
          + '<p class="est-offre">' + offre + '</p>'
          + '<p class="est-why">' + pourquoi + '</p>'
          + '<div class="est-sum">' + lignes.join('') + '</div>'
          + '<p class="est-compris">Les 20\u00a0fiches produits sont comprises dans Signature et Signature+.</p>'
          + (opts.length
            ? '<p class="est-opt-h">À ajouter si besoin, rien n’est coché d’office</p>'
              + '<div class="est-sum est-sum-opt">' + opts.join('') + '</div>'
              + (optTotal ? '<p class="est-sous"><span>Options choisies</span><span>' + euros(optTotal) + '</span></p>' : '')
            : '<p class="est-opt-h">Aucune option à prévoir\u00a0: vous avez déjà tout ce qu’il faut.</p>')
          + '<p class="est-tot"><b>Estimation</b><span class="est-prix">' + prix + '</span></p>'
          + '<p class="est-delai">Compter ' + delai + ', à partir du devis signé et de la réception de vos contenus. ' + (etat === 'doute' ? 'L’audit se règle à la commande&nbsp;; la refonte, en deux fois&nbsp;: moitié à la commande, moitié à la mise en ligne.' : 'Paiement en deux fois&nbsp;: moitié à la commande, moitié à la mise en ligne.') + '</p>'
          + (notes.length ? '<p class="est-fine">' + notes.join(' ') + '</p>' : '')
          + '<div class="est-voir"><p>À regarder avant l’appel</p><ul>'
          + voir.map(function (c) { return '<li><a href="portfolio.html#' + c[0] + '">' + c[1] + ' <span aria-hidden="true">→</span></a></li>'; }).join('')
          + '</ul></div>'
          + '<p class="est-go"><a class="btn btn-verm btn-lg" href="' + hrefRdv + '"><span class="btn-txt"><span>Parler de mon estimation</span></span></a></p>'
          + '<p class="est-fine">Estimation indicative, calculée dans votre navigateur\u00a0: rien n’est envoyé. Seul le devis écrit après l’appel engage les deux parties. Prix nets en euros, TVA non applicable, art. 293 B du CGI. Chaque option est détaillée sur la <a href="offre.html#options">page Offre</a>.</p>';        if (w.history && w.history.replaceState) {
          var q = etatQuery(); w.history.replaceState(null, "", (q ? "?" + q : w.location.pathname) + w.location.hash);
        }
        enCours = { prix: prix.replace(/ /g, ' '), href: hrefRdv };
        /* Le resume suit vers le rendez-vous : l'offre, le montant, et les reponses dites avec les mots du visiteur. */
        /* seulement ce qui a ete repondu : le calcul, lui, suppose une boutique neuve et moins de 20 produits par defaut */
        var dit = [];
        if (lu('etat').length) dit.push(REP.etat[etat]);
        if (lu('taille').length) dit.push(REP.taille[taille]);
        if (a.length) dit.push('j’ai déjà ' + liste(a.map(function (k) { return REP.deja[k]; })));
        if (b.length) dit.push('ma façon de vendre\u00a0: ' + liste(b.map(function (k) { return REP.besoin[k]; })));
        TI.resume.garder({
          de: 'est', objet: objetRdv, titre: insec('Votre estimation\u00a0: ' + offre + ', ' + prix0),
          lignes: [insec('Estimation faite sur votre site\u00a0: ' + offre + ', ' + prix0 + ', ' + delai + '.')].concat(nomsPris.length ? ['Options cochées\u00a0: ' + liste(nomsPris) + '.'] : []).concat(dit.length ? ['Mes réponses\u00a0: ' + dit.join('\u00a0; ') + '.'] : [])
        });
        estBarre();
        if (txt === dernier) return;
        dernier = txt;
        out.innerHTML = txt;
        var p = $('.est-prix', out);
        if (p && !reduce) { p.classList.add('is-new'); w.setTimeout(function () { p.classList.remove('is-new'); }, 480); }
        var live = $('[data-est-live]');
        if (live) live.textContent = offre + ', estimation ' + prix + '.';
      }
      restaurer();
      estForm.addEventListener('change', calcul);
      out.addEventListener('change', function (ev) {
        var c = ev.target, cle = c && c.getAttribute && c.getAttribute('data-est-opt');
        if (!cle) return;
        choisies[cle] = c.checked;
        calcul();
        var r = out.querySelector('[data-est-opt="' + cle + '"]'); if (r) r.focus();
      });
      estForm.addEventListener('submit', function (e) { e.preventDefault(); });
      calcul();
    })();

    /* ---------- Progression de lecture et partie en cours ---------- */
    (function () {
      var barre = $('[data-hd]'), ou = $('[data-hd-ou] b');
      if (!barre) return;
      /* --read n est pose que sur les elements qui le lisent (main.css, critical.css) : pose sur
         l en-tete, il etait herite par ses 41 descendants, tous recalcules a chaque image du defilement */
      var lisent = $$('.hd-cta-fond, .hd-cta-voile', barre), teinte = $$('[data-hd-ou] b', barre), anneau = $$('.brand-rond', barre), luA = -1;
      /* 23/12 (A4) : --read n est réécrit que quand le bouton gagne un pixel (pas = 1 / sa largeur),
         et la couleur de la partie lue par vingtièmes. Réécrit à chaque image, il relançait les transitions
         du bouton et de la couleur à chaque image du défilement. */
      var pas = .01, luT = -1;

      /* le bouton qui se remplit pendant qu on lit, puis change de phrase */
      var cta = $('[data-hd-cta]'), ctaT = $('[data-hd-cta-t]'), ctaC = $('[data-hd-cta-c]'), ctaPlein = false;
      var doux = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
      function ctaPhrase(plein) {
        if (!cta || !ctaT || plein === ctaPlein) return;
        /* pas de seconde phrase (404, mentions legales, rendez-vous) : le bouton garde la sienne */
        if (plein && !cta.getAttribute('data-t2')) return;
        ctaPlein = plein;
        var txt = cta.getAttribute(plein ? 'data-t2' : 'data-t1') || '';
        if (ctaC) ctaC.innerHTML = txt;
        if (doux) { ctaT.innerHTML = txt; cta.classList.toggle('est-plein', plein); if (barre) barre.classList.toggle('est-fin', plein); return; }
        /* on mesure avant et apres (classes de fin comprises, elles changent le corps
           sur petit ecran), pour que le bouton s agrandisse au lieu de sauter */
        var avant = cta.offsetWidth;
        cta.style.width = 'auto';
        ctaT.innerHTML = txt;
        cta.classList.toggle('est-plein', plein);
        if (barre) barre.classList.toggle('est-fin', plein);
        var apres = cta.offsetWidth;
        cta.style.width = avant + 'px';
        void cta.offsetWidth;
        cta.style.width = apres + 'px';
      }
      if (cta) {
        /* la largeur fixee le temps de l animation est rendue au navigateur une fois finie */
        cta.addEventListener('transitionend', function (e) { if (e.target === cta && e.propertyName === 'width') cta.style.width = ''; });
        w.addEventListener('resize', function () { cta.style.width = ''; }, { passive: true });
      }

      /* les faits qui alternent, seulement quand la barre est repliee.
         Un fait vide (la partie lue, en haut de page) est saute. */
      var fait = function () { };
      (function () {
        var liste = $('[data-hd-tick-l]');
        if (!liste || !liste.children.length) return;
        var rang = 0, n = liste.children.length;
        function plein(li) { var b = li.querySelector('b'); return !!(b && b.textContent.trim()); }
        function suivant() {
          for (var k = 1; k <= n; k++) { var r = (rang + k) % n; if (plein(liste.children[r])) return r; }
          return rang;
        }
        /* les faits sont empiles dans la meme case (main.css) : on allume le fait choisi,
           le precedent s efface avant que le suivant n apparaisse */
        function poser(r) {
          rang = r;
          for (var k = 0; k < n; k++) liste.children[k].classList.toggle('is-on', k === r);
        }
        fait = function () { if (!plein(liste.children[rang])) poser(suivant()); };
        poser(suivant());
        if (doux) return;
        /* le fait change au fil de la lecture, au plus toutes les 4,5 s, et seulement pendant que l'on fait
           défiler la page : à l'arrêt, rien ne bouge seul (WCAG 2.2.2), sans bouton pause dans l'en-tête */
        var dernier = Date.now();
        w.addEventListener('scroll', function () {
          var maintenant = Date.now();
          if (maintenant - dernier < 4500) return;
          if (!barre || !barre.classList.contains('is-compact') || barre.classList.contains('est-fin')) return;
          dernier = maintenant;
          var r = suivant();
          if (r !== rang) poser(r);
        }, { passive: true });
      })();

      /* les parties de la page : on lit le titre que la section designe deja */
      var parts = [];
      $$('main section[aria-labelledby]').forEach(function (s) {
        /* l ouverture de page n est pas une partie : son titre est une phrase entiere */
        if ($('h1', s)) return;
        /* le surtitre porte le nom de la partie ; le titre n'est qu'une phrase.
           data-hd-nom donne un nom court quand la section n a pas de surtitre (rendez-vous) */
        var k = $('.kicker, .mq-l, .demo-tag', s);
        var nom = s.getAttribute('data-hd-nom') || (k ? (k.textContent || '') : '');
        /* un numero en .kn (01, 404) est colle au texte dans le HTML : on le separe */
        var kn = k ? $('.kn', k) : null;
        if (kn && kn.textContent) nom = nom.replace(kn.textContent, kn.textContent + ' \u00b7 ');
        if (!nom) {
          var ti = d.getElementById(s.getAttribute('aria-labelledby'));
          nom = ti ? (ti.textContent || '') : '';
        }
        nom = nom.replace(/\s+/g, ' ').trim().split(/[.!?]/)[0].trim();
        if (!nom) return;
        if (nom.length > 30) nom = nom.slice(0, 29).replace(/[\s,;:]+\S*$/, '') + '\u2026';
        parts.push({ el: s, nom: nom, haut: 0, h: 0 });
      });
      var dernier = '', fin = 0, lu = -1;

      /* la lecture s arrete ou commence le pied de page : quand il est entre dans
         le dernier cinquieme de l ecran, le dernier bloc du contenu est lu en entier.
         L anneau, le bouton et sa phrase arrivent au bout ensemble.
         Positions mesurees une fois (TI.surMesure) : au defilement, aucune lecture de la page. */
      var pied = $('.foot, .ft');
      function mesure() {
        var max = h.scrollHeight - w.innerHeight;
        fin = Math.min(max, pied ? TI.haut(pied) - w.innerHeight * .8 : max);
        /* une partie masquee (parcours non choisi, bloc replie) n a pas de hauteur : on la saute */
        parts.forEach(function (p) { var r = p.el.getBoundingClientRect(); p.h = r.height; p.haut = r.top + (w.scrollY || 0); });
        var lw = cta ? cta.offsetWidth : 0;
        pas = lw > 40 ? 1 / lw : .01;
        lu = -1; luT = -1; luA = -1;
        upd();
      }
      var upd = raf(function () {
        var y = TI.y();
        var part = fin > 0 ? Math.min(1, y / fin) : 0;
        var q = part > .999 ? 1 : Math.round(part / pas) * pas, qt = Math.round(part * 20) / 20;
        if (q !== lu) { lu = q; var v = q.toFixed(4); lisent.forEach(function (el) { el.style.setProperty('--read', v); }); }
        if (qt !== luT) { luT = qt; teinte.forEach(function (el) { el.style.setProperty('--read', qt); }); }
        /* l anneau du logo, par pas de 3 degrés */
        var qa = Math.round(part * 120) / 120;
        if (qa !== luA) { luA = qa; anneau.forEach(function (el) { el.style.setProperty('--read', qa); }); }
        ctaPhrase(part > .999);
        if (!ou || !parts.length) return;
        var seuil = y + 110, vue = null;
        parts.forEach(function (p) { if (p.h && p.haut <= seuil) vue = p; });
        var nom = vue ? vue.nom : '';
        if (nom === dernier) return;
        dernier = nom;
        ou.textContent = nom;
        fait();
      });
      w.addEventListener('scroll', upd, { passive: true });
      TI.surMesure(mesure);
    })();

    /* ---------- Le composeur et le curseur avant / apres ---------- */
    (function () {
      var douce = !(w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches);
      var euros = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0\u20ac'; };
      var BASE = 2900;

  /* =====================================================================
     Version 1 : le plan de travail
     ===================================================================== */
  var bq = $('[data-bq]');
  if (bq) {
    var vue = bq.querySelector('[data-bq-vue]');
    var etat = bq.querySelector('[data-bq-etat]');
    var collk = bq.querySelector('[data-bq-collk]');
    var dock = $('.cq-dock');
    var tuiles = ($$('[data-opt]'));
    var jauge = $('[data-jauge]');
    var nb = $('[data-nb]');
    var total = $('[data-total]');
    var dit = $('[data-dit]');
    var jouer = $('[data-jouer]');
    var jouerT = $('[data-jouer-t]');
    var lignes = ($$('[data-li]'));

    /* Le devis composé suit vers le rendez-vous, comme l'estimation : les lignes cochées et le total. */
    var devisGo = $('.cq-devis-go');
    if (devisGo) {
      devisGo.addEventListener('click', function () {
        var noms = $$('.cq-devis-li.est-fixe .cq-devis-nom, .cq-devis-li.est-on .cq-devis-nom').map(function (el) { return el.textContent; });
        var tot = total ? total.textContent : '';
        TI.resume.garder({
          de: 'compo', objet: 'creation', titre: 'Votre sélection\u00a0: ' + tot,
          lignes: ['Sélection faite sur la page Offre\u00a0: ' + noms.join(', ') + ', soit ' + tot + '.']
        });
      });
    }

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

  /* Le curseur avant / après a été retiré le 23/12 (A4), avec sa section. */

    })();

    /* ---------- FAQ : les familles rangent les questions ---------- */
    (function () {
      var zone = $('[data-faq2]');
      if (!zone) return;
      var boutons = $$('[data-faq-f]', zone);
      var items = $$('details[data-fam]', zone);
      var vide = $('[data-faq-vide]', zone);
      if (!boutons.length || !items.length) return;
      boutons.forEach(function (b) {
        b.addEventListener('click', function () {
          var f = b.getAttribute('data-faq-f');
          boutons.forEach(function (o) { o.setAttribute('aria-pressed', o === b ? 'true' : 'false'); });
          var n = 0;
          items.forEach(function (it) {
            var ok = f === '*' || it.getAttribute('data-fam') === f;
            if (ok) n++; else it.open = false;
            if (ok) it.removeAttribute('hidden'); else it.setAttribute('hidden', '');
          });
          if (vide) { if (n) vide.setAttribute('hidden', ''); else vide.removeAttribute('hidden'); }
        });
      });
    })();

    /* ---------- Menu : les vignettes ne se chargent qu'à la première ouverture ---------- */
    var mb = $('.menu-btn'), menu = $('#menu');
    if (mb && menu) mb.addEventListener('click', function () {
      $$('img[data-src]', menu).forEach(function (i) { i.src = i.getAttribute('data-src'); i.removeAttribute('data-src'); });
    });

    /* ---------- Lien actif de la barre selon la section lue (accueil) ---------- */
    if (hasIO && d.body.classList.contains('page-home')) {
      var links = {};
      $$('.hd-links a').forEach(function (a) { var m = (a.getAttribute('href') || '').match(/#([\w-]+)$/); if (m) links[m[1]] = a; });
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { var a = links[e.target.id]; if (a) a.classList.toggle('is-here', e.isIntersecting); });
      }, { rootMargin: '-45% 0px -50% 0px' });
      Object.keys(links).forEach(function (id) { var s = d.getElementById(id); if (s) io.observe(s); });
    }

    /* ---------- Méthode : étape active, compteur, icônes qui se dessinent ---------- */
    (function () {
      var sec = $('[data-meth]'); if (!sec) return;
      var steps = $$('[data-mstep]', sec), strip = $('[data-meth-n]', sec), name = $('[data-meth-name]', sec), bar = $('[data-meth-bar]', sec);
      if (!steps.length) return;
      sec.classList.add('is-live');
      var cur = -1, near = !hasIO, milieux = [];
      function set(i) {
        if (i === cur) return; cur = i;
        steps.forEach(function (s, k) { s.classList.toggle('is-on', k === i); });
        if (strip) strip.style.transform = 'translateY(' + (-i * 100 / steps.length).toFixed(3) + '%)';
        if (name) name.textContent = steps[i].getAttribute('data-name');
        if (bar) bar.style.setProperty('--p', ((i + 1) / steps.length).toFixed(4));
      }
      var calc = raf(function () {
        if (!near) return;
        var mid = TI.y() + w.innerHeight * 0.5, best = 0, bd = 1e9;
        milieux.forEach(function (m, k) { var dist = Math.abs(m - mid); if (dist < bd) { bd = dist; best = k; } });
        set(best);
      });
      set(0);
      w.addEventListener('scroll', calc, { passive: true });
      TI.surMesure(function () { milieux = steps.map(function (s) { return TI.haut(s) + s.offsetHeight / 2; }); calc(); });
      if (hasIO) {
        new IntersectionObserver(function (e) { near = e[0].isIntersecting; if (near) calc(); }, { rootMargin: '20% 0px' }).observe(sec);
        var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('is-seen'); seen.unobserve(e.target); } }); }, { threshold: 0.45 });
        steps.forEach(function (s) { seen.observe(s); });
      } else steps.forEach(function (s) { s.classList.add('is-seen'); });
    })();

    /* ---------- Portfolio : filtres par type de boutique, page qui défile dans la carte ---------- */
    $$('[data-pf]').forEach(function (sec) {
      var btns = $$('[data-pf-f]', sec), cards = $$('[data-pf-card]', sec), grid = $('[data-pf-grid]', sec);
      var dep = $('[data-pf-all]', sec), pied = dep ? dep.parentNode : null;
      function apply(t) {
        var n = 0;
        cards.forEach(function (c) {
          var ok = t === '*' || (' ' + c.getAttribute('data-types') + ' ').indexOf(' ' + t + ' ') > -1;
          c.hidden = !ok; if (ok) n++;
        });
        if (grid) { if (t === '*') grid.removeAttribute('data-n'); else grid.setAttribute('data-n', n); }
        /* Un filtre montre deja tout ce qui correspond : le bouton de depliage n'a plus d'objet. */
        if (pied) pied.hidden = grid && grid.classList.contains('is-all') ? true : t !== '*';
      }
      /* Sur telephone, les filtres se replient derriere un bouton : un seul choix au lieu de quatorze. */
      var bascule = $('[data-pf-toggle]', sec), compte = $('[data-pf-toggle-n]', sec);
      var mqPf = w.matchMedia('(max-width:900px)');
      var replie = function () { return !!bascule && mqPf.matches; };
      if (bascule) {
        var fermer = function () { if (replie()) { $('[data-pf-filters]', sec).hidden = true; bascule.setAttribute('aria-expanded', 'false'); } };
        var poser = function () { if (replie()) fermer(); else { $('[data-pf-filters]', sec).hidden = false; bascule.setAttribute('aria-expanded', 'false'); } };
        bascule.addEventListener('click', function () {
          var f = $('[data-pf-filters]', sec), ouvrir = f.hidden;
          bascule.setAttribute('aria-expanded', ouvrir ? 'true' : 'false'); plier(f, ouvrir);
        });
        if (mqPf.addEventListener) mqPf.addEventListener('change', poser); else mqPf.addListener(poser);
        poser();
      }
      btns.forEach(function (b) {
        b.addEventListener('click', function () {
          var t = b.getAttribute('data-pf-f');
          btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          transition(function () { apply(t); }, cards);
          if (compte) compte.textContent = b.textContent.replace(/\s*\d+\s*$/, '').trim();
          if (bascule && replie()) { plier($('[data-pf-filters]', sec), false); bascule.setAttribute('aria-expanded', 'false'); bascule.focus(); }
          w.setTimeout(function () { if (w.ScrollTrigger) w.ScrollTrigger.refresh(); }, 700);
        });
      });
      /* « Voir les autres concepts » : la grille se déplie */
      var all = $('[data-pf-all]', sec);
      if (all && grid) all.addEventListener('click', function () {
        var run = function () { grid.classList.add('is-all'); if (pied) pied.hidden = true; };
        transition(run);
        var first = $('[data-pf-extra] a', grid);
        if (first) first.focus({ preventScroll: true });
        w.setTimeout(function () { if (w.ScrollTrigger) w.ScrollTrigger.refresh(); }, 700);
      });
      /* Écrans tactiles : la page défile dans la carte quand elle est bien visible */
      if (hasIO && !reduce && w.matchMedia('(hover: none)').matches) {
        var auto = new IntersectionObserver(function (es) { es.forEach(function (e) { e.target.classList.toggle('is-auto', e.isIntersecting); }); }, { threshold: 0.85 });
        cards.forEach(function (c) { auto.observe(c); });
      }
    });

    /* ---------- Visionneuse : une boutique concept s'ouvre dans la page, en largeur ordinateur ou mobile ---------- */
    (function () {
      var vw = null, frame, title, openLink, btns, last = null;
      function build() {
        vw = d.createElement('div'); vw.className = 'vw'; vw.setAttribute('role', 'dialog'); vw.setAttribute('aria-modal', 'true'); vw.setAttribute('aria-label', 'Boutique concept');
        vw.innerHTML = '<div class="vw-bar"><p class="vw-t"><b></b><span>Concept</span></p>' +
          '<div class="vw-sw" role="group" aria-label="Largeur d’écran"><button type="button" aria-pressed="true" data-vw="desk">Ordinateur</button><button type="button" aria-pressed="false" data-vw="mob">Mobile</button></div>' +
          '<a class="vw-open" target="_blank" rel="noopener">Ouvrir dans un onglet <span aria-hidden="true">↗</span></a>' +
          '<button class="vw-x" type="button">Fermer <span aria-hidden="true">✕</span></button></div>' +
          '<div class="vw-stage"><div class="vw-frame"><iframe title="Boutique concept"></iframe></div></div>';
        d.body.appendChild(vw);
        frame = $('iframe', vw); title = $('.vw-t b', vw); openLink = $('.vw-open', vw); btns = $$('[data-vw]', vw);
        $('.vw-x', vw).addEventListener('click', close);
        btns.forEach(function (b) {
          b.addEventListener('click', function () {
            vw.classList.toggle('is-mob', b.getAttribute('data-vw') === 'mob');
            btns.forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
          });
        });
        vw.addEventListener('click', function (e) { if (e.target === vw || e.target.classList.contains('vw-stage')) close(); });
        d.addEventListener('keydown', function (e) {
          if (!vw.classList.contains('is-open')) return;
          if (e.key === 'Escape') { close(); return; }
          if (e.key === 'Tab') {
            var f = $$('button, a[href]', vw).filter(function (x) { return x.offsetParent !== null; }).concat([frame]);
            var i = f.indexOf(d.activeElement);
            if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
            else if (!e.shiftKey && i === f.length - 1) { e.preventDefault(); f[0].focus(); }
          }
        });
      }
      function open(a) {
        if (!vw) build();
        last = a;
        var host = a.closest('.pf-card, .demo, .dock'), hd = host ? host.querySelector('h3, h2') : null;
        var name = hd ? hd.textContent.trim() : 'Boutique';
        title.textContent = name; frame.title = 'Boutique concept ' + name;
        frame.src = a.getAttribute('href'); openLink.href = a.getAttribute('href');
        vw.classList.remove('is-mob');
        btns.forEach(function (x, i) { x.setAttribute('aria-pressed', i === 0 ? 'true' : 'false'); });
        h.style.overflow = 'hidden';
        w.requestAnimationFrame(function () { vw.classList.add('is-open'); $('.vw-x', vw).focus(); });
      }
      function close() {
        vw.classList.remove('is-open'); h.style.overflow = '';
        w.setTimeout(function () { if (!vw.classList.contains('is-open')) frame.src = 'about:blank'; }, 500);
        if (last) last.focus();
      }
      /* Lien « Retour au portfolio » cliqué dans la boutique affichée : on referme la visionneuse */
      w.addEventListener('hashchange', function () { if (vw && vw.classList.contains('is-open')) close(); });
      d.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href^="boutiques/"]') : null;
        if (!a || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        if (w.innerWidth < 760) return; /* sur téléphone, la boutique s'ouvre normalement */
        e.preventDefault(); e.stopPropagation();
        open(a);
      }, true);
    })();

    /* ---------- Manifeste : chaque mot passe du gris au noir à mesure qu'on le lit ---------- */
    (function () {
      var t = $('[data-mani-t]'); if (!t || reduce) return;
      var words = [];
      (function walk(node) {
        Array.prototype.slice.call(node.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            var frag = d.createDocumentFragment();
            // on ne coupe pas sur les espaces insécables (devant : ; ! ?), qui restent dans le mot
            n.textContent.split(/([ \t\n\r]+)/).forEach(function (part) {
              if (!part) return;
              if (/^[ \t\n\r]+$/.test(part)) { frag.appendChild(d.createTextNode(' ')); return; }
              var s = d.createElement('span'); s.className = 'w'; s.textContent = part; frag.appendChild(s); words.push(s);
            });
            node.replaceChild(frag, n);
          } else if (n.nodeType === 1) walk(n);
        });
      })(t);
      if (!words.length) return;
      if (TI.natif) { TI.approche([t], '38%', true); return; } /* allumage natif : main.css, .mani-t.ti-pres .w */
      /* Repli. L'allumage commence quand le haut du texte passe 95 % de l'écran et se termine quand son bas
         passe 74 % : la dernière phrase est allumée pendant qu'on la lit, au-dessus de la barre d'appel
         du téléphone, et non plus quand elle sort par le haut. */
      var near = !hasIO, haut = 0, haute = 0, dernierP = -1;
      var paint = raf(function () {
        if (!near) return;
        var vh = w.innerHeight, top = haut - TI.y();
        var p = (vh * 0.95 - top) / (haute + vh * 0.21);
        p = Math.max(0, Math.min(1, p)) * (words.length + 2);
        if (Math.abs(p - dernierP) < .02) return;
        dernierP = p;
        for (var i = 0; i < words.length; i++) words[i].style.setProperty('--o', (0.16 + 0.84 * Math.max(0, Math.min(1, p - i))).toFixed(2));
      });
      w.addEventListener('scroll', paint, { passive: true });
      if (hasIO) new IntersectionObserver(function (e) { near = e[0].isIntersecting; if (near) paint(); }, { rootMargin: '15% 0px' }).observe(t);
      words.forEach(function (s) { s.style.setProperty('--o', '0.16'); });
      TI.surMesure(function () { haut = TI.haut(t); haute = t.offsetHeight; dernierP = -1; paint(); });
    })();

    /* ---------- Espace client : l'écran affiché suit le paragraphe lu ---------- */
    (function () {
      var sec = $('[data-esp]'); if (!sec) return;
      var items = $$('[data-esp-item]', sec), imgs = $$('.esp-stage .esp-view img', sec);
      if (!items.length || !imgs.length) return;
      sec.classList.add('is-live');
      var cur = -1, near = !hasIO;
      function set(i) {
        if (i === cur) return; cur = i;
        items.forEach(function (it, k) { it.classList.toggle('is-on', k === i); });
        imgs.forEach(function (im, k) { im.classList.toggle('is-on', k === i); });
      }
      var milieux = [];
      var calc = raf(function () {
        if (!near) return;
        var mid = TI.y() + w.innerHeight * 0.46, best = 0, bd = 1e9;
        milieux.forEach(function (m, k) { var dist = Math.abs(m - mid); if (dist < bd) { bd = dist; best = k; } });
        set(best);
      });
      set(0);
      w.addEventListener('scroll', calc, { passive: true });
      TI.surMesure(function () { milieux = items.map(function (it) { return TI.haut(it) + it.offsetHeight / 2; }); calc(); });
      if (hasIO) new IntersectionObserver(function (e) { near = e[0].isIntersecting; if (near) calc(); }, { rootMargin: '20% 0px' }).observe(sec);
    })();

    /* ---------- Rails de l'accueil sur téléphone (A4, 23/12) ----------
       Sur téléphone, les concepts, les preuves et les trois temps de l'Accompagnement se font glisser de côté.
       Quand un rail déborde, il devient une zone qu'on atteint au clavier (flèches gauche et droite), même
       si ses cartes n'ont pas de lien. Sur ordinateur, rien ne change. */
    (function () {
      var rails = $$('.page-home #pf-grid, .page-home .pieces, .page-home .ac-rail');
      if (!rails.length) return;
      var nom = function (r) { return (r.id === 'pf-grid' ? 'Les projets' : r.classList.contains('pieces') ? 'Les trois preuves' : 'Les trois temps de l’Accompagnement') + ', à faire défiler'; };
      var poser = function () {
        rails.forEach(function (r) {
          var deborde = r.scrollWidth > r.clientWidth + 4;
          if (deborde && !r.hasAttribute('tabindex')) { r.tabIndex = 0; r.setAttribute('role', 'region'); r.setAttribute('aria-label', nom(r)); }
          else if (!deborde && r.hasAttribute('tabindex')) { ['tabindex', 'role', 'aria-label'].forEach(function (a) { r.removeAttribute(a); }); }
        });
      };
      poser();
      if (TI.surMesure) TI.surMesure(poser); else w.addEventListener('resize', poser);
    })();

    /* ---------- Pied de page : le nom monte en entier quand il arrive ---------- */
    var word = $('[data-foot-word]');
    if (word && hasIO && !reduce) {
      word.classList.add('is-wait');
      new IntersectionObserver(function (e, o) { if (e[0].isIntersecting) { word.classList.remove('is-wait'); o.disconnect(); } }, { threshold: 0.35 }).observe(word);
    }
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', start); else start();

  /* ---------------------------------------------------------
     ACCUEIL : hero en scène. Les trois boutiques arrivent en éventail ; au défilement (ordinateur),
     celle du centre (Perché, en ligne) grandit sous le titre, un curseur clique sur « Entrer côté
     chat » et la page produits arrive.
     23/12 (choix de Max) : le titre et les boutons restent à l'écran pendant toute la scène. Ils
     remontent sous l'en-tête ; seuls la ligne du haut, le chapô et les trois repères s'effacent,
     et la boutique grandit jusqu'à la place qui reste sous les boutons, sans jamais les couvrir.
     Épinglage d'un écran (1,25 avant), curseur en transform (plus de left / top qui recalculaient la
     mise en page à chaque image), page produits qui monte en translation (plus de clip-path repeint).
     --------------------------------------------------------- */
  var HERO_PIN = 1; /* en écrans */
  TI.scenes.push(function (mm) {
    var sec = $('[data-hero2]');
    if (!sec || !w.gsap) return;
    var gsap = w.gsap;
    var pin = $('.hero2-pin', sec), copy = $('.hero2-copy', sec);
    var c = $('[data-hs-c]', sec), l = $('[data-hs-l]', sec), r = $('[data-hs-r]', sec);
    var next = $('[data-hs-next]', sec), cursor = $('[data-hs-cursor]', sec);
    var titre = $('.h1', copy), boutons = $('.btn-row', copy);
    var passent = $$('.hero-chip, .lead, .hero2-facts', copy);
    if (!pin || !copy || !c) return;

    /* Téléphone et tablette : pas d'épinglage, les boutiques des côtés s'écartent pendant qu'on quitte le premier écran */
    mm.add('(max-width: 899px) and (prefers-reduced-motion: no-preference)', function () {
      var st = { trigger: sec, start: 'top top', end: 'bottom top', scrub: true };
      if (l) gsap.fromTo(l, { xPercent: 0, rotation: -6 }, { xPercent: -42, rotation: -13, ease: 'none', scrollTrigger: st });
      if (r) gsap.fromTo(r, { xPercent: 0, rotation: 6 }, { xPercent: 42, rotation: 13, ease: 'none', scrollTrigger: st });
      gsap.fromTo(c, { y: 0 }, { y: -28, ease: 'none', scrollTrigger: st });
      return function () { gsap.set([l, r, c], { clearProps: 'all' }); };
    });

    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
      sec.classList.add('is-live');
      /* la page produits attend sous le cadre : un chargement différé ne la verrait jamais entrer à l'écran */
      if (next && next.loading === 'lazy') next.loading = 'eager';
      /* Mesures sans transformation (offsetTop, offsetHeight), relues à chaque recalcul de la scène.
         Le titre monte juste sous l'en-tête, les boutons le suivent, la boutique prend la place qui reste. */
      var hd = d.querySelector('.hd');
      function haut() { return Math.round((hd ? hd.getBoundingClientRect().bottom : 76) + 14); }
      function yTitre() { return titre ? haut() - titre.offsetTop : 0; }
      function basTitre() { return haut() + (titre ? titre.offsetHeight : 0); }
      function yBoutons() { return boutons ? basTitre() + 18 - boutons.offsetTop : 0; }
      function hautBoutique() { return basTitre() + 18 + (boutons ? boutons.offsetHeight : 0) + 26; }
      function echelle() { return Math.max(0.44, Math.min(1, (w.innerHeight - hautBoutique() - 22) / c.offsetHeight)); }
      function y0() { return copy.offsetHeight - c.offsetTop; }
      function y1() { return hautBoutique() - c.offsetTop; }
      /* positions du curseur en pixels de son cadre (mêmes repères en % que la scène d'origine) */
      function cx(f) { return function () { var o = cursor && cursor.offsetParent; return (o ? o.clientWidth : 0) * f; }; }
      function cy(f) { return function () { var o = cursor && cursor.offsetParent; return (o ? o.clientHeight : 0) * f; }; }
      var tl = gsap.timeline({
        defaults: { ease: 'none' },
        scrollTrigger: { trigger: TI.stick(pin, HERO_PIN), start: 'top top', end: '+=' + Math.round(HERO_PIN * 100) + '%', scrub: 0.6, invalidateOnRefresh: true }
      });
      if (passent.length) tl.to(passent, { autoAlpha: 0, duration: 0.14, ease: 'power1.in' }, 0);
      if (titre) tl.fromTo(titre, { y: 0 }, { y: yTitre, duration: 0.3, ease: 'power2.inOut' }, 0);
      if (boutons) tl.fromTo(boutons, { y: 0 }, { y: yBoutons, duration: 0.3, ease: 'power2.inOut' }, 0);
      if (l) tl.fromTo(l, { xPercent: 0, rotation: -5, autoAlpha: 1 }, { xPercent: -135, rotation: -16, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, 0);
      if (r) tl.fromTo(r, { xPercent: 0, rotation: 5, autoAlpha: 1 }, { xPercent: 135, rotation: 16, autoAlpha: 0, duration: 0.28, ease: 'power2.in' }, 0);
      tl.fromTo(c, { y: y0, scale: 0.44 }, { y: y1, scale: echelle, duration: 0.36, ease: 'power2.inOut' }, 0);
      if (cursor) {
        tl.fromTo(cursor, { autoAlpha: 0, x: cx(0.64), y: cy(0.36) }, { autoAlpha: 1, x: cx(0.136), y: cy(0.886), duration: 0.17, ease: 'power2.inOut' }, 0.38)
          .fromTo(cursor, { '--rip-o': 0, '--rip-s': 0.4, scale: 1 }, { '--rip-o': 1, '--rip-s': 1, scale: 0.86, duration: 0.03 }, 0.56)
          .to(cursor, { '--rip-o': 0, '--rip-s': 1.7, scale: 1, duration: 0.05 }, 0.59)
          .to(cursor, { x: cx(0.58), y: cy(0.66), duration: 0.14, ease: 'power2.inOut' }, 0.77);
      }
      if (next) tl.fromTo(next, { y: 0, yPercent: 101 }, { y: 0, yPercent: 0, duration: 0.17, ease: 'power3.inOut' }, 0.59);
      tl.to({}, { duration: 0.08 }, 0.92);
      return function () {
        sec.classList.remove('is-live');
        TI.unstick(pin);
        gsap.set([titre, boutons, l, r, c, next, cursor].concat(passent).filter(Boolean), { clearProps: 'all' });
      };
    });
  });
})();

/* ------------------------------------------------------------------
   Ce que contient une boutique : la liste a gauche, la preuve a droite.
   Un clic sur une ligne change l'apercu. Un ajout montre sa maquette
   reelle, un concept filme joue son film, les autres montrent la carte
   du concept avec le lien pour l'ouvrir.
   ------------------------------------------------------------------ */
(function () {
  var liste = document.querySelector('[data-aj-liste]');
  if (!liste) return;
  var vue = document.querySelector('.aj-vue');
  var fig = vue.querySelector('.aj-fig');
  var img = vue.querySelector('[data-aj-img]');
  var vid = vue.querySelector('[data-aj-vid]');
  var leg = vue.querySelector('[data-aj-leg]');
  var k = vue.querySelector('[data-aj-k]');
  var t = vue.querySelector('[data-aj-t]');
  var dd = vue.querySelector('[data-aj-d]');
  var p = vue.querySelector('[data-aj-p]');
  var go = vue.querySelector('[data-aj-go]');
  var a = vue.querySelector('[data-aj-a]');
  var boutons = [].slice.call(liste.querySelectorAll('.aj-li'));
  if (!boutons.length) return;
  var doux = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function film(cle) {
    vid.innerHTML = '<source src="assets/films/' + cle + '.mp4" type="video/mp4">';
    vid.poster = 'assets/films/' + cle + '.webp';
    vid.load();
    if (!doux) { var j = vid.play(); if (j && j.catch) j.catch(function () {}); }
  }

  function montre(b, bouger) {
    boutons.forEach(function (x) { x.removeAttribute('aria-current'); });
    b.setAttribute('aria-current', 'true');
    var titre = b.getAttribute('data-aj-t') || '';
    var monImg = b.getAttribute('data-aj-img');
    var monFilm = b.getAttribute('data-aj-film');
    var lien = b.getAttribute('data-aj-lien');
    var boutique = b.getAttribute('data-aj-boutique') || '';

    vid.pause();
    var estAjout = b.classList.contains('aj-li-plus');

    /* l'image : un film s'il y en a un, sinon la vraie page */
    if (monFilm) {
      fig.hidden = false; img.hidden = true; vid.hidden = false;
      film(monFilm);
      leg.innerHTML = 'Vid\u00e9o \u00b7 ' + boutique + ', en cours d\u2019utilisation';
    } else if (monImg) {
      fig.hidden = false; vid.hidden = true; img.hidden = false;
      img.src = monImg;
      img.alt = b.getAttribute('data-aj-alt') || '';
      leg.innerHTML = b.getAttribute('data-aj-leg') || '';
    } else {
      fig.hidden = true;
    }

    /* le texte */
    t.textContent = titre;
    if (estAjout) {
      k.textContent = b.getAttribute('data-aj-kicker') || 'Ajout, en plus du prix';
      dd.innerHTML = b.getAttribute('data-aj-d') || '';
      p.innerHTML = '<b>' + (b.getAttribute('data-aj-prix') || '') + '</b><span>' + (b.getAttribute('data-aj-unite') || '') + '</span>';
      p.hidden = false; go.hidden = true;
    } else {
      k.textContent = 'Compris dans le prix';
      dd.innerHTML = 'Construit sur le concept <b>' + boutique + '</b>. Vous pouvez l\u2019essayer tout de suite\u00a0: c\u2019est la m\u00eame chose qui sera dans votre boutique.';
      p.hidden = true; go.hidden = false; a.href = lien;
    }
    if (bouger && window.matchMedia('(max-width: 900px)').matches) {
      vue.scrollIntoView({ block: 'nearest', behavior: doux ? 'auto' : 'smooth' });
    }
  }

  boutons.forEach(function (b) {
    b.addEventListener('click', function () { montre(b, true); });
  });
  /* fleches haut et bas dans la liste, comme un vrai menu */
  liste.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    var i = boutons.indexOf(document.activeElement);
    if (i < 0) return;
    e.preventDefault();
    var j = e.key === 'ArrowDown' ? i + 1 : i - 1;
    if (j < 0) j = boutons.length - 1;
    if (j >= boutons.length) j = 0;
    boutons[j].focus(); montre(boutons[j], false);
  });
  montre(boutons[0], false);
})();
