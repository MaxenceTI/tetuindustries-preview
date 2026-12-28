/* Portfolio simple : le film s'installe au clic, l'ancre ouvre le bon concept, le concept regardé suit au rendez-vous.
   Au survol (PC) ou au centre de l'écran (téléphone), la boutique joue un court extrait ou montre son outil.
   Sans ce script : le film s'ouvre comme un lien, le tri et les détails sont natifs. */
(function () {
  'use strict';
  var d = document, w = window, grille = d.querySelector('.grille'), cartes = [].slice.call(grille.children);
  var calme = w.matchMedia('(prefers-reduced-motion: reduce)'), reseau = navigator.connection || {};
  var souris = w.matchMedia('(hover: hover) and (pointer: fine)').matches;

  /* ---------- Le tri : le bouton répond tout de suite, les cartes glissent ensuite ---------- */
  var passage = 0;
  function ranger() {
    var k = d.querySelector('.tri input:checked').id.slice(4);
    cartes.forEach(function (li) { li.hidden = k !== 'tous' && !li.classList.contains(k); });
  }
  /* pour chaque carte : 2 à l'écran, 1 à moins d'un écran dessous, 0 plus loin ou retirée */
  function places() {
    return cartes.map(function (li) {
      var r = li.getBoundingClientRect(), h = w.innerHeight;
      return !r.height || r.bottom < 0 || r.top > 2.2 * h ? 0 : r.top < h ? 2 : 1;
    });
  }
  /* seules les cartes vues avant ou après sont préparées : le départ est immédiat */
  function nommer(oui, ici, ailleurs) {
    cartes.forEach(function (li, i) {
      var n = oui && (ici[i] === 2 || (ici[i] && ailleurs[i] === 2));
      li.style.viewTransitionName = n ? 'carte-' + i : ''; li.style.viewTransitionClass = n ? 'carte-b' : '';
    });
    /* l'en-tête et la barre du téléphone restent au-dessus des cartes qui passent */
    [['.tete', 'tete'], ['.barre', 'barre']].forEach(function (x) { var e = d.querySelector(x[0]); if (e) e.style.viewTransitionName = oui ? x[1] : ''; });
  }
  d.querySelector('.tri').addEventListener('change', function () {
    var moi = ++passage, t, avant, apres, etat;
    fermerTout();
    if (!d.startViewTransition || calme.matches) { ranger(); return; }
    /* on mesure l'arrivée, puis on revient au départ, avant tout affichage */
    avant = places();
    etat = cartes.map(function (li) { return li.hidden; });
    ranger();
    apres = places();
    cartes.forEach(function (li, i) { li.hidden = etat[i]; });
    nommer(true, avant, apres);
    t = d.startViewTransition(function () { ranger(); nommer(true, apres, avant); });
    function fin() { if (moi === passage) nommer(false); }
    t.ready.catch(function () { });
    t.finished.then(fin, fin);
  });

  /* ---------- La boutique prend vie ---------- */
  var vies = [], active = null;
  cartes.forEach(function (li) {
    vies.push({ li: li, vue: li.querySelector('.vue'), nom: li.querySelector('.fiche').id, film: !!li.querySelector('.film'), outil: li.dataset.outil });
  });
  function vieDe(li) { return vies[cartes.indexOf(li)]; }
  function retirer(v) {
    w.clearTimeout(v.menage); w.clearTimeout(v.fin);
    if (v.video) { v.video.pause(); v.video.removeAttribute('src'); v.video.load(); }
    if (v.couche) v.couche.remove();
    v.vue.classList.remove('est-la', 'vise');
    v.couche = v.video = null; v.finie = v.prete = false;
    if (active === v) active = null;
  }
  function fermer(v) {
    if (!v || !v.couche) return;
    if (active === v) active = null;
    if (v.video) v.video.pause();
    v.vue.classList.remove('est-la');
    w.clearTimeout(v.menage);
    v.menage = w.setTimeout(function () { retirer(v); }, 380);
  }
  function fermerTout() { vies.forEach(function (v) { if (v.couche) retirer(v); }); }
  function montrer(v, couche) {
    if (v.couche !== couche) return;
    v.prete = true;
    if (active !== v) return;
    void couche.offsetWidth;
    v.vue.classList.add('est-la');
    if (v.outil) v.vue.classList.add('vise');
  }
  /* sans film : la vraie fiche, puis son outil, encadré. Coordonnées de l'outil relevées sur l'écran de 960 × 600 */
  function scene(v, couche) {
    var p = v.vue.querySelector('.second').cloneNode(true), img = p.querySelector('img'), s = couche.style, H = 850 / 1440;
    var o = v.outil.split(' ').map(function (n) { return n / 960; });
    var y = parseFloat(getComputedStyle(v.li).getPropertyValue('--y')) || 0, haut = -y / 100 * 50 / 1440;
    var g = Math.min(.86 / o[2], .8 * H / o[3], 1.9);
    var dx = Math.min(0, Math.max(1 - g, .5 - g * (o[0] + o[2] / 2)));
    var dy = Math.min(-haut, Math.max(H - haut - g * .625, H / 2 - haut - g * (o[1] + o[3] / 2)));
    function pc(n) { return (n * 100).toFixed(2) + '%'; }
    s.setProperty('--haut', pc(haut / H)); s.setProperty('--g', g.toFixed(4));
    s.setProperty('--dx', pc(dx)); s.setProperty('--dy', pc(dy / .625));
    s.setProperty('--cadre', [o[1] / .625, 1 - o[0] - o[2], 1 - (o[1] + o[3]) / .625, o[0]].map(pc).join(' '));
    var sc = d.createElement('span');
    sc.className = 'scene';
    p.className = '';
    /* on s'approche : il faut la grande image, même sur téléphone */
    [].forEach.call(p.querySelectorAll('source[media]'), function (e) { e.remove(); });
    [].forEach.call(p.querySelectorAll('source,img'), function (e) { e.sizes = '800px'; });
    img.loading = 'eager';
    sc.appendChild(p);
    sc.appendChild(d.createElement('span')).className = 'repere';
    couche.appendChild(sc);
    img.decode().then(function () { montrer(v, couche); }, function () { if (v.couche === couche) retirer(v); });
    v.fin = w.setTimeout(function () { v.finie = true; suivante(); }, 2900);
  }
  function extrait(v, couche, petit) {
    var f = d.createElement('video');
    f.muted = f.playsInline = true; f.disablePictureInPicture = true; f.tabIndex = -1; f.preload = 'auto';
    f.src = 'assets/melange/portfolio/' + v.nom + (petit ? '-480' : '') + '.mp4';
    v.video = f;
    couche.appendChild(f);
    /* montré seulement quand sa première image est peinte : jamais de cadre noir */
    if (f.requestVideoFrameCallback) f.requestVideoFrameCallback(function () { montrer(v, couche); });
    else f.addEventListener('timeupdate', function () { montrer(v, couche); }, { once: true });
    f.addEventListener('ended', function () { v.finie = true; w.setTimeout(suivante, 400); });
    f.play().catch(function () { if (v.video === f && !f.currentTime && !d.hidden && active === v) retirer(v); });
  }
  function filmDeFiche() { return [].some.call(d.querySelectorAll('.fiche video'), function (f) { return !f.paused; }); }
  function ouvrir(v, petit) {
    if (calme.matches || filmDeFiche() || active === v) return;
    if (v.film && reseau.saveData) return;
    if (active) { if (petit) suspendre(active); else fermer(active); }
    active = v;
    if (v.couche) { /* revenu avant la fin du retour */
      w.clearTimeout(v.menage);
      if (v.prete) montrer(v, v.couche);
      if (v.video && !v.finie) v.video.play().catch(function () { });
      return;
    }
    v.couche = d.createElement('span');
    v.couche.className = 'vie';
    v.couche.setAttribute('aria-hidden', 'true');
    v.vue.appendChild(v.couche);
    if (v.film) extrait(v, v.couche, petit); else scene(v, v.couche);
  }
  function suspendre(v) { if (v.video) v.video.pause(); if (active === v) active = null; }

  /* PC : au survol ou au clavier, après un court délai pour ignorer la souris qui ne fait que passer */
  var suivante = function () { };
  if (souris) {
    var attente = 0;
    vies.forEach(function (v) {
      var a = v.li.querySelector('.boutique');
      function entre() { w.clearTimeout(attente); attente = w.setTimeout(function () { ouvrir(v, false); }, 140); }
      function sort() { w.clearTimeout(attente); if (!a.matches(':hover') && !a.matches(':focus-visible')) fermer(v); }
      a.addEventListener('pointerenter', entre);
      a.addEventListener('pointerleave', sort);
      a.addEventListener('focus', function () { if (a.matches(':focus-visible')) entre(); });
      a.addEventListener('blur', sort);
    });
  }
  /* Téléphone, tablette : la carte posée au centre de l'écran joue une fois, une seule à la fois */
  else if ('IntersectionObserver' in w && !reseau.saveData && !/2g|3g/.test(reseau.effectiveType || '')) {
    var repos = 0;
    suivante = function () {
      w.clearTimeout(repos);
      repos = w.setTimeout(function () {
        if (d.hidden || (active && !active.finie)) return;
        var v = vies.filter(function (x) { return x.centre && !x.jouee && !x.finie; })[0];
        if (!v) return;
        ouvrir(v, true);
        if (active === v) v.jouee = !v.film;
      }, 400);
    };
    var suivre = function () {
      var centre = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var v = vieDe(e.target.closest('li'));
          v.centre = e.isIntersecting;
          if (!v.centre && active === v) suspendre(v);
        });
        suivante();
      }, { rootMargin: '-38% 0px -38% 0px' });
      var ecran = new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          var v = vieDe(e.target.closest('li'));
          if (e.isIntersecting || !v.couche) return;
          if (v.finie) v.jouee = true;
          retirer(v);
        });
      });
      vies.forEach(function (v) { centre.observe(v.vue); ecran.observe(v.vue); });
    };
    if (d.readyState === 'complete') w.setTimeout(suivre, 1200);
    else w.addEventListener('load', function () { w.setTimeout(suivre, 1200); }, { once: true });
  }
  d.addEventListener('visibilitychange', function () {
    if (d.hidden) { if (souris) fermer(active); else if (active) suspendre(active); } else suivante();
  });
  function allure() { if (calme.matches) fermerTout(); grille.classList.toggle('vit', true); grille.classList.toggle('calme', calme.matches); }
  calme.addEventListener('change', allure);
  allure();
  ranger();

  d.addEventListener('click', function (e) {
    var a = e.target.closest('a'), v, nom;
    if (!a) return;
    nom = a.getAttribute('data-concept');
    if (nom) try {
      w.sessionStorage.setItem('ti-rdv', JSON.stringify({ de: 'pf', objet: 'creation', titre: 'Le concept regardé\u00a0: ' + nom.replace(/ \(.*/, ''), lignes: ['Concept regardé sur votre portfolio\u00a0: ' + nom + '.'] }));
    } catch (x) { }
    if (!a.classList.contains('film') || e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    v = d.createElement('video');
    v.src = a.href; v.width = 900; v.height = 563;
    v.controls = v.muted = v.playsInline = true;
    v.setAttribute('aria-label', a.textContent.replace('Voir le film', 'Film'));
    a.replaceWith(v);
    v.focus({ preventScroll: true });
    v.scrollIntoView({ block: 'nearest' });
    v.play().catch(function () { });
  });

  /* replier un détail met son film en pause */
  d.addEventListener('toggle', function (e) {
    var v = !e.target.open && e.target.querySelector('video');
    if (v) v.pause();
  }, true);

  function ancre() {
    var c = d.getElementById(decodeURIComponent(w.location.hash.slice(1))), p = c && c.closest('details'), tous = d.getElementById('tri-tous');
    if (!p) return;
    if (c.closest('.grille')) { tous.checked = true; ranger(); }
    grille.classList.add('net');
    p.open = true;
    c.scrollIntoView({ behavior: 'instant', block: 'start' });
    w.setTimeout(function () { grille.classList.remove('net'); }, 100);
  }
  w.addEventListener('hashchange', ancre);
  if (w.location.hash) ancre();
})();
