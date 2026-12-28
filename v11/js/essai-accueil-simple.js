/* Accueil simple (essai du 23/12) : « Je vends… ».
   Un choix, une boutique. L'image est décodée avant d'être montrée : jamais de cadre vide, même en cliquant vite.
   Puis l'outil passe une fois à son second état. Sans ce script, les choix marchent quand même (CSS :has). */
(function () {
  'use strict';
  var d = document, w = window, hm = d.querySelector('[data-hm]');
  if (!hm) return;
  var calme = w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var econome = navigator.connection && navigator.connection.saveData;
  var radios = [].slice.call(hm.querySelectorAll('input')), dit = hm.querySelector('[data-hm-dit]');
  var tour = 0, minuteur = 0, menage = 0;
  /* un seul cadre rouge pour les six boutiques : il prend la place de l'outil suivant */
  var cadre = d.createElement('span');
  cadre.className = 'trait trait-seul';
  cadre.setAttribute('aria-hidden', 'true');
  function poser(e) { cadre.style.cssText = e.querySelector('.ecran').style.cssText; }
  poser(hm.querySelector('.hm-e.is-on'));
  hm.querySelector('.hm-ecrans').appendChild(cadre);
  hm.classList.add('a-trait');
  function tous(s) { return [].slice.call(hm.querySelectorAll(s)); }
  function ecran(k) { return hm.querySelector('.hm-e[data-k="' + k + '"]'); }
  function charger(img) {
    img.loading = 'eager';
    return img.decode ? img.decode().catch(function () { }) : Promise.resolve();
  }
  /* le second état : la cote change, le prix suit */
  function jouer(e, delai) {
    var img = e.querySelector('.apres img'), moi = ++tour;
    w.clearTimeout(minuteur);
    charger(img).then(function () {
      if (moi === tour) minuteur = w.setTimeout(function () { if (!img.naturalWidth) return; e.classList.add('est-apres'); cadre.classList.remove('touche'); void cadre.offsetWidth; cadre.classList.add('touche'); }, calme ? 0 : delai);
    });
  }
  function montrer(k, parler) {
    var e = ecran(k), moi = ++tour;
    if (e.classList.contains('is-on')) return;
    charger(e.querySelector('img')).then(function () {
      if (moi !== tour) return;
      tous('.part').forEach(function (x) { x.classList.remove('part', 'est-apres'); });
      tous('.is-on').forEach(function (x) { x.classList.remove('is-on', 'entre'); x.classList.add('part'); });
      tous('[data-k="' + k + '"]').forEach(function (x) { x.classList.remove('part', 'est-apres'); x.classList.add('is-on', 'entre'); });
      poser(e);
      w.clearTimeout(menage);
      menage = w.setTimeout(function () { tous('.part').forEach(function (x) { x.classList.remove('part', 'est-apres'); }); }, calme ? 0 : 950);
      if (parler) dit.textContent = e.querySelector('img').alt + ' ' + hm.querySelector('.hm-dits .is-on').textContent;
      jouer(e, 1350);
    });
  }
  var touche = false;
  ['keydown'].forEach(function (t) { w.addEventListener(t, function () { touche = true; }, { once: true, passive: true }); });
  radios.forEach(function (r) {
    r.addEventListener('change', function () { touche = true; if (r.checked) montrer(r.value, true); });
    r.addEventListener('pointerenter', function () { charger(ecran(r.value).querySelector('img')); });
    if (r.checked) montrer(r.value, false); /* retour arrière : le navigateur a gardé un autre choix */
  });
  /* une fois la page prête : le second état de la boutique affichée, puis les autres, une à la fois */
  function suite() {
    var e = hm.querySelector('.hm-e.is-on');
    /* dès que la boutique est à l'écran : l'outil marche, puis une seule transformation toute seule.
       Jamais si le visiteur a déjà touché à quelque chose. */
    function seul() {
      jouer(e, 700);
      if (calme || econome) return;
      w.setTimeout(function () {
        var r = d.getElementById('hm-boissons'), b = hm.querySelector('.hm-ecrans').getBoundingClientRect();
        if (touche || d.hidden || b.bottom < 160 || b.top > w.innerHeight - 120) return;
        r.checked = true; montrer(r.value, false);
      }, 2500);
    }
    if ('IntersectionObserver' in w) {
      var oeil = new IntersectionObserver(function (es) { if (es[0].isIntersecting) { oeil.disconnect(); if (!touche) seul(); } }, { threshold: .35 });
      oeil.observe(hm.querySelector('.hm-ecrans'));
    } else seul();
    if (!econome) w.setTimeout(function () {
      tous('.hm-e img:not(.apres img)').reduce(function (p, i) { return p.then(function () { return charger(i); }); }, Promise.resolve());
    }, 3000);
  }
  if (d.readyState === 'complete') suite(); else w.addEventListener('load', suite, { once: true });
})();
/* les trois étapes : le trait part quand le bloc est bien en vue, une fois */
(function () {
  'use strict';
  var o = document.querySelector('.etapes');
  if (!o || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var premier = true, io = new IntersectionObserver(function (es) {
    var e = es[0];
    if (e.isIntersecting || e.boundingClientRect.top < 0) { if (!premier) o.classList.add('en-route'); o.classList.remove('a-venir'); io.disconnect(); }
    else o.classList.add('a-venir');
    premier = false;
  }, { threshold: .55 });
  io.observe(o);
})();
/* les boutiques à essayer : un extrait muet au survol ou au clavier, sur ordinateur. Rien n'est téléchargé avant. */
(function () {
  'use strict';
  var d = document, w = window, attente = 0;
  if (!w.matchMedia('(hover: hover) and (pointer: fine)').matches || w.matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData)) return;
  d.querySelectorAll('[data-film]').forEach(function (a) {
    var vue = a.querySelector('.vue'), couche = null, menage = 0;
    function retirer() { if (!couche) return; var f = couche.firstChild; f.pause(); f.removeAttribute('src'); f.load(); couche.remove(); couche = null; vue.classList.remove('est-la'); }
    function entre() {
      w.clearTimeout(attente);
      attente = w.setTimeout(function () {
        w.clearTimeout(menage); retirer();
        var f = d.createElement('video'), moi = couche = d.createElement('span');
        moi.className = 'vie'; moi.setAttribute('aria-hidden', 'true');
        f.muted = f.playsInline = true; f.disablePictureInPicture = true; f.tabIndex = -1;
        f.src = 'assets/melange/portfolio/' + a.dataset.film + '.mp4';
        moi.appendChild(f); vue.appendChild(moi);
        function montrer() { if (couche === moi) { void moi.offsetWidth; vue.classList.add('est-la'); } }
        if (f.requestVideoFrameCallback) f.requestVideoFrameCallback(montrer); else f.addEventListener('timeupdate', montrer, { once: true });
        f.play().catch(function () { if (couche === moi && !f.currentTime) retirer(); });
      }, 140);
    }
    function sort() {
      w.clearTimeout(attente);
      if (!couche || a.matches(':hover') || a.matches(':focus-visible')) return;
      couche.firstChild.pause(); vue.classList.remove('est-la');
      w.clearTimeout(menage); menage = w.setTimeout(retirer, 380);
    }
    a.addEventListener('pointerenter', entre); a.addEventListener('pointerleave', sort);
    a.addEventListener('focus', function () { if (a.matches(':focus-visible')) entre(); }); a.addEventListener('blur', sort);
  });
})();
