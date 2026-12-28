/* Portfolio simple : le film s'installe au clic, l'ancre ouvre le bon concept, le concept regardé suit au rendez-vous.
   Sans ce script : le film s'ouvre comme un lien, le tri et les détails sont natifs. */
(function () {
  'use strict';
  var d = document, w = window;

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
    if (c.closest('.grille')) tous.checked = true;
    p.open = true;
    c.scrollIntoView({ behavior: 'instant', block: 'start' });
  }
  w.addEventListener('hashchange', ancre);
  if (w.location.hash) ancre();
})();
