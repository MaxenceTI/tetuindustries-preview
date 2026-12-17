/* ==========================================================================
   composeur4.js · on clique dans la boutique, pas dans un formulaire
   ========================================================================== */
(function () {
  'use strict';

  var cm = document.querySelector('[data-cm]');
  if (!cm) { return; }

  var bq = cm.querySelector('[data-cm-bq]');
  if (!bq) { return; }

  var BASE = 2900;

  /* les six options de Signature, dans l'ordre ou elles apparaissent */
  var OPTIONS = [
    { cle: 'logo',    nom: 'Un nom dessiné',                   prix: 290, classe: 'avec-logo' },
    { cle: 'pages',   nom: 'Les pages de l’ancien site',       prix: 290, classe: 'avec-pages' },
    { cle: 'blog',    nom: 'Un gabarit d’article',             prix: 190, classe: 'avec-blog' },
    { cle: 'anglais', nom: 'La boutique en anglais',           prix: 390, classe: 'avec-anglais' },
    { cle: 'avis',    nom: 'Les avis de l’ancien site',        prix: 190, classe: 'avec-avis' },
    { cle: 'mail',    nom: 'Une adresse à votre nom',          prix:  90, classe: 'avec-mail' }
  ];

  var prises = {};

  var elTotal  = cm.querySelector('[data-cm-total]');
  var elDetail = cm.querySelector('[data-cm-detail]');
  var elListe  = cm.querySelector('[data-cm-liste]');
  var elRaz    = cm.querySelector('[data-cm-raz]');

  function euro(n) {
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  }

  function compter() {
    var n = 0, somme = 0;
    OPTIONS.forEach(function (o) { if (prises[o.cle]) { n += 1; somme += o.prix; } });
    return { n: n, somme: somme };
  }

  function rendre() {
    var c = compter();

    elTotal.textContent = euro(BASE + c.somme);

    if (c.n === 0) {
      elDetail.textContent = 'Signature seule. Aucune option.';
    } else if (c.n === OPTIONS.length) {
      elDetail.textContent = 'Signature et les six options. C’est le maximum.';
    } else {
      elDetail.textContent = 'Signature, plus ' + c.n + (c.n > 1 ? ' options' : ' option') + ' à ' + euro(c.somme) + '.';
    }

    elListe.innerHTML = '';
    OPTIONS.forEach(function (o) {
      if (!prises[o.cle]) { return; }
      var li = document.createElement('li');
      li.innerHTML = '<span>' + o.nom + '</span><b>' + euro(o.prix) + '</b>';
      elListe.appendChild(li);
    });

    elRaz.hidden = c.n === 0;

    OPTIONS.forEach(function (o) {
      bq.classList.toggle(o.classe, !!prises[o.cle]);
      var b = cm.querySelector('[data-op="' + o.cle + '"]');
      if (b) {
        b.classList.toggle('est-prise', !!prises[o.cle]);
        b.setAttribute('aria-pressed', prises[o.cle] ? 'true' : 'false');
        b.setAttribute('title', prises[o.cle]
          ? 'Enlever : ' + o.nom + ', ' + o.prix + ' €'
          : 'Ajouter : ' + o.nom + ', ' + o.prix + ' €');
      }
    });
  }

  OPTIONS.forEach(function (o) {
    var b = cm.querySelector('[data-op="' + o.cle + '"]');
    if (!b) { return; }
    b.addEventListener('click', function () {
      prises[o.cle] = !prises[o.cle];
      rendre();
    });
  });

  elRaz.addEventListener('click', function () {
    prises = {};
    rendre();
  });

  rendre();

  /* marqueur de lecture pour les captures */
  window.__cm = function () {
    var c = compter();
    return {
      total: elTotal.textContent,
      n: c.n,
      detail: elDetail.textContent,
      bq: bq.className,
      prises: Object.keys(prises).filter(function (k) { return prises[k]; })
    };
  };

})();
