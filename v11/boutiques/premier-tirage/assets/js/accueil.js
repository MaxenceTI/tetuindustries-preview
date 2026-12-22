/* Accueil : l'affiche du héros se compose sous les yeux du visiteur. */
(function () {
  'use strict';
  var PT = window.PT, $ = PT.$, $$ = PT.$$;
  var cible = $('[data-hero]'), champ = $('#essai-prenom'), exemple = $('[data-exemple]');
  if (!cible) return;

  var exemples = [
    { prenom: 'Augustin', date: '2026-01-09', heure: '23:15', lieu: 'Nantes', poids: '3780', taille: '52' },
    { prenom: 'Louise', date: '2026-03-14', heure: '06:42', lieu: 'Lyon', poids: '3420', taille: '50' },
    { prenom: 'Maël', date: '2025-11-27', heure: '14:08', lieu: 'Rennes', poids: '3150', taille: '49' },
    { prenom: 'Joséphine', date: '2026-04-21', heure: '09:03', lieu: 'Angers', poids: '3310', taille: '48.5' }
  ];
  var i = 0, auto = true, visible = true, minuterie = null;
  var calme = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function copie(o, prenom) { var c = {}, k; for (k in o) c[k] = o[k]; c.prenom = prenom; return c; }
  function dessine(v) {
    cible.innerHTML = PT.svg(PT.etat('faire-part', { v: v, format: '50x70', cadre: 'chene' }), { cadre: true, px: cible.getBoundingClientRect().width, titre: 'Le Faire-part, affiche de naissance au prénom de ' + (v.prenom || 'votre enfant') }).svg;
    cible.classList.add('est-tiree');
  }
  /* Dès que le visiteur tape, ce n'est plus un exemple : c'est son aperçu. */
  function aLaMain() {
    auto = false; clearTimeout(minuterie);
    if (exemple) exemple.textContent = 'Votre aperçu';
  }
  function attendre(ms, suite) { clearTimeout(minuterie); minuterie = setTimeout(suite, ms); }

  function effacer(texte) {
    if (!auto) return;
    if (!visible) { attendre(600, function () { effacer(texte); }); return; }
    if (!texte.length) { i = (i + 1) % exemples.length; ecrire(''); return; }
    texte = texte.slice(0, -1);
    dessine(copie(exemples[i], texte));
    attendre(55, function () { effacer(texte); });
  }
  function ecrire(texte) {
    if (!auto) return;
    var but = exemples[i].prenom;
    if (texte === but) { attendre(2800, function () { effacer(but); }); return; }
    texte = but.slice(0, texte.length + 1);
    dessine(copie(exemples[i], texte));
    attendre(texte.length === 1 ? 260 : 105, function () { ecrire(texte); });
  }

  document.addEventListener('pt:pret', function () {
    $$('.hero__f').forEach(function (el, n) { setTimeout(function () { el.classList.add('est-pose'); }, 80 + n * 140); });
    if (calme) return;
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; }).observe(cible);
    attendre(3200, function () { effacer(exemples[0].prenom); });
  });

  if (champ) {
    champ.form.addEventListener('submit', function () { if (!champ.value.trim()) champ.removeAttribute('name'); });
    window.addEventListener('pageshow', function () { champ.setAttribute('name', 'prenom'); });
    champ.addEventListener('focus', function () {
      if (!auto) return;
      aLaMain();
      dessine(copie(exemples[i], champ.value.trim() || exemples[i].prenom));
    });
    champ.addEventListener('input', function () {
      aLaMain();
      dessine(copie(exemples[i], champ.value.trim() || exemples[i].prenom));
    });
  }
})();
