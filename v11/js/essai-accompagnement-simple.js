/* Accompagnement simple : la scène en trois étapes.
   La page est écrite dans son état final. Ce script la remet au début tant qu'elle n'est pas vue, puis avance :
   le message, le temps, la photo qui part du message et se pose dans la boutique. Une fois ; un clic sur une étape la rejoue. */
(function () {
  'use strict';
  var d = document, w = window, s = d.querySelector('.a-scene');
  if (!s || !('IntersectionObserver' in w) || !s.animate || w.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var etapes = [].slice.call(s.querySelectorAll('.etape')), jointe = s.querySelector('.a-jointe'), arche = s.querySelector('.tn-arche');
  var n = 3, but = 0, attente = 0, vol = null, tour = 0;
  function etat(k) { n = k; s.setAttribute('data-n', k); }
  function images() {
    return Promise.all([].map.call(s.querySelectorAll('.tn-arche img'), function (i) {
      i.loading = 'eager';
      return i.decode ? i.decode().catch(function () { }) : null;
    }));
  }
  function arreter() { tour++; w.clearTimeout(attente); attente = 0; if (vol) { vol.remove(); vol = null; } }
  /* la copie a déjà la taille de l'arche ; elle part réduite, posée sur la photo du message */
  function envoler() {
    var b = s.getBoundingClientRect(), de = jointe.getBoundingClientRect(), a = arche.getBoundingClientRect(), moi = ++tour;
    var x = a.left - b.left, y = a.top - b.top, x0 = de.left - b.left, y0 = de.top - b.top, k = de.width / a.width, r = a.width / 2, c = parseFloat(w.getComputedStyle(arche).borderBottomLeftRadius) || 12;
    var v = vol = d.createElement('div');
    v.className = 'a-vol';
    v.setAttribute('aria-hidden', 'true');
    v.style.width = a.width + 'px';
    v.style.height = a.height + 'px';
    v.appendChild(s.querySelector('.a-neuve picture').cloneNode(true));
    s.appendChild(v);
    var coin = 9 / k, m = k + (1 - k) * .42;
    v.animate([
      { transform: 'translate(' + x0 + 'px,' + y0 + 'px) scale(' + k + ')', borderRadius: coin + 'px ' + coin + 'px ' + coin + 'px ' + coin + 'px', easing: 'cubic-bezier(.5,0,.75,.6)' },
      { offset: .45, transform: 'translate(' + (x0 + (x - x0) * .45) + 'px,' + (y0 + (y - y0) * .45 - 26) + 'px) scale(' + m + ') rotate(-3deg)', borderRadius: r * .6 + 'px ' + r * .6 + 'px ' + coin * .5 + 'px ' + coin * .5 + 'px', easing: 'cubic-bezier(.2,.6,.2,1)' },
      { transform: 'translate(' + x + 'px,' + y + 'px)', borderRadius: r + 'px ' + r + 'px ' + c + 'px ' + c + 'px' }
    ], { duration: 950, fill: 'both' }).finished.then(function () {
      if (moi !== tour) return;
      etat(3); v.remove(); vol = null;
    }, function () { });
  }
  function avancer() {
    if (attente || vol || n >= but) return;
    if (n === 2) return envoler();
    etat(n + 1);
    attente = w.setTimeout(function () { attente = 0; avancer(); }, n === 1 ? 1100 : 1200);
  }
  images();
  /* déjà dépassée à l'arrivée (retour arrière, ancre plus bas) : on la laisse finie */
  if (s.getBoundingClientRect().bottom > 0) {
    etat(0);
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting && e.boundingClientRect.top > 0) return;
        io.unobserve(e.target);
        but = Math.max(but, e.target === arche ? 3 : e.target === etapes[0] ? 1 : 2);
        images().then(avancer);
      });
    }, { threshold: .6 });
    [etapes[0], etapes[1], arche].forEach(function (e) { io.observe(e); });
  }
  etapes.forEach(function (e, i) {
    var t = e.querySelector('h3'), b = d.createElement('button');
    b.type = 'button';
    while (t.firstChild) b.appendChild(t.firstChild);
    t.appendChild(b);
    b.addEventListener('click', function () { arreter(); etat(i); but = 3; attente = w.setTimeout(function () { attente = 0; avancer(); }, 180); });
  });
})();
