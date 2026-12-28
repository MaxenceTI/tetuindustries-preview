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
  var tour = 0, minuteur = 0;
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
      if (moi === tour) minuteur = w.setTimeout(function () { if (img.naturalWidth) e.classList.add('est-apres'); }, calme ? 0 : delai);
    });
  }
  function montrer(k, parler) {
    var e = ecran(k), moi = ++tour;
    if (e.classList.contains('is-on')) return;
    charger(e.querySelector('img')).then(function () {
      if (moi !== tour) return;
      tous('.is-on').forEach(function (x) { x.classList.remove('is-on', 'est-apres'); });
      tous('[data-k="' + k + '"]').forEach(function (x) { x.classList.add('is-on'); });
      if (parler) dit.textContent = e.querySelector('img').alt + ' ' + hm.querySelector('.hm-dits .is-on').textContent;
      jouer(e, 1100);
    });
  }
  radios.forEach(function (r) {
    r.addEventListener('change', function () { if (r.checked) montrer(r.value, true); });
    r.addEventListener('pointerenter', function () { charger(ecran(r.value).querySelector('img')); });
    if (r.checked) montrer(r.value, false); /* retour arrière : le navigateur a gardé un autre choix */
  });
  /* une fois la page prête : le second état de la boutique affichée, puis les autres, une à la fois */
  function suite() {
    var e = hm.querySelector('.hm-e.is-on');
    jouer(e, 1400);
    if (!econome) w.setTimeout(function () {
      tous('.hm-e img:not(.apres img)').reduce(function (p, i) { return p.then(function () { return charger(i); }); }, Promise.resolve());
    }, 3000);
  }
  if (d.readyState === 'complete') suite(); else w.addEventListener('load', suite, { once: true });
})();
