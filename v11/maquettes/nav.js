/* Fait vivre les barres dans leur cadre. Chaque cadre defile pour lui-meme. */
(function () {
  'use strict';
  var doux = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* se replie au defilement du cadre */
  function replie(cle, barre) {
    var cadre = document.querySelector('[data-mq="' + cle + '"] .mq-scroll');
    if (!cadre || !barre) return;
    cadre.addEventListener('scroll', function () {
      barre.classList.toggle('est-reduite', cadre.scrollTop > 40);
    }, { passive: true });
  }

  /* D : la barre fiche produit */
  var d = document.querySelector('[data-nav-d]');
  if (d) {
    replie('d', d);
    var prix = d.querySelector('[data-nav-d-prix]'), sous = d.querySelector('[data-nav-d-sous]');
    [].forEach.call(d.querySelectorAll('.nvD2-v'), function (b) {
      b.addEventListener('click', function () {
        [].forEach.call(d.querySelectorAll('.nvD2-v'), function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        prix.textContent = b.getAttribute('data-prix');
        sous.textContent = b.getAttribute('data-sous');
      });
    });
  }

  /* E : la plaque, avec l'heure de Paris qui avance */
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

  /* F : la barre qui montre l'apercu de la page survolee */
  var f = document.querySelector('[data-nav-f]');
  if (f) {
    replie('f', f);
    var boite = f.querySelector('[data-nav-f-ap]');
    var vis = f.querySelector('[data-nav-f-img]');
    var txt = f.querySelector('[data-nav-f-txt]');
    var MOTS = {
      'offre': 'Les trois formules, les six ajouts, et les trente-et-une façons de vendre.',
      'portfolio': 'Dix-neuf concepts ouverts, panier compris.',
      'estimation': 'Quatre questions, un ordre de prix, sans laisser d’adresse.',
      'accompagnement': 'Ce qui se passe après la mise en ligne, 190 € par mois.',
      'a-propos': 'Qui fait le travail, et comment je travaille.'
    };
    var minuteur = null;
    var montre = function (a) {
      var cle = a.getAttribute('data-ap');
      vis.src = '../assets/apercus/' + cle + '.webp';
      vis.alt = 'Aperçu de la page ' + a.textContent;
      txt.textContent = MOTS[cle] || '';
      boite.hidden = false;
      boite.classList.add('est-la');
    };
    var cache = function () {
      boite.classList.remove('est-la');
      clearTimeout(minuteur);
      minuteur = setTimeout(function () { boite.hidden = true; }, doux ? 0 : 260);
    };
    [].forEach.call(f.querySelectorAll('.nvF-liens a'), function (a) {
      a.addEventListener('mouseenter', function () { clearTimeout(minuteur); montre(a); });
      a.addEventListener('focus', function () { clearTimeout(minuteur); montre(a); });
      a.addEventListener('blur', cache);
    });
    f.querySelector('.nvF-liens').addEventListener('mouseleave', cache);
  }

  /* on ne quitte pas la page depuis un exemple */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('a[href="#x"]');
    if (a) ev.preventDefault();
  });
})();
