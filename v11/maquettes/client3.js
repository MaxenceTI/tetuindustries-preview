/* ==========================================================================
   client3.js — les remarques et leurs quatre etats
   Le seul morceau de l'espace client que je propose de construire.
   Trois remarques de demonstration, dans trois etats differents, pour que la
   mecanique se comprenne sans rien faire. Puis on peut en ajouter.
   ========================================================================== */
(function () {
  'use strict';

  var racine = document.querySelector('[data-rm]');
  if (!racine) { return; }

  var toile = racine.querySelector('[data-rm-toile]');
  var pins  = racine.querySelector('[data-rm-pins]');
  var liste = racine.querySelector('[data-rm-l]');
  var vide  = racine.querySelector('[data-rm-vide]');
  var cpt   = racine.querySelector('[data-rm-cpt]');
  var jauge = racine.querySelector('[data-rm-jauge]');
  var aide  = racine.querySelector('[data-rm-aide]');

  if (!toile || !pins || !liste) { return; }

  var ETATS = { envoyee: 'Envoyée', vue: 'Vue', traitee: 'Traitée', validee: 'Validée' };

  /* les trois remarques de demonstration : une par etat utile.
     x et y sont en pourcentage de la maquette, pour rester justes a toute taille. */
  var remarques = [
    {
      x: 86, y: 7, etat: 'validee',
      txt: 'Le bouton en haut à droite devrait dire « Prendre rendez-vous » et pas « Contact ».',
      d: '12 décembre',
      rep: 'Changé. Le mot « contact » ne dit pas ce qui se passe après le clic, vous avez raison.'
    },
    {
      x: 24, y: 33, etat: 'traitee',
      txt: 'Le titre est trop gros sur mon téléphone, il prend tout l’écran.',
      d: '13 décembre',
      rep: 'Réduit de deux crans sous 600 pixels de large. Regardez la nouvelle version sur votre téléphone et validez si ça vous va.'
    },
    {
      x: 50, y: 70, etat: 'vue',
      txt: 'Est-ce qu’on peut mettre quatre produits au lieu de trois sur cette ligne ?',
      d: '14 décembre',
      rep: ''
    }
  ];

  var vise = null;

  function compter() {
    var n = remarques.length;
    var finies = remarques.filter(function (r) { return r.etat === 'validee'; }).length;
    var traitees = remarques.filter(function (r) { return r.etat === 'traitee' || r.etat === 'validee'; }).length;

    if (cpt) {
      cpt.textContent = n + (n > 1 ? ' remarques' : ' remarque') +
        ' · ' + traitees + (traitees > 1 ? ' traitées' : ' traitée');
    }
    if (jauge) { jauge.style.width = n ? (finies / n * 100).toFixed(0) + '%' : '0%'; }
    if (vide) { vide.hidden = n > 0; }
  }

  function viser(i) {
    vise = (vise === i) ? null : i;
    Array.prototype.forEach.call(pins.children, function (p, j) {
      p.classList.toggle('est-vise', j === vise);
    });
    Array.prototype.forEach.call(liste.children, function (li, j) {
      li.classList.toggle('est-vise', j === vise);
    });
    if (vise !== null && liste.children[vise]) {
      liste.children[vise].scrollIntoView({ block: 'nearest' });
    }
  }

  function rendre() {
    pins.innerHTML = '';
    liste.innerHTML = '';

    remarques.forEach(function (r, i) {
      /* l'epingle */
      var p = document.createElement('span');
      p.className = 'rm-pin';
      p.setAttribute('data-etat', r.etat);
      p.style.left = r.x + '%';
      p.style.top = r.y + '%';
      p.textContent = String(i + 1);
      p.setAttribute('role', 'button');
      p.setAttribute('tabindex', '0');
      p.setAttribute('aria-label', 'Remarque ' + (i + 1) + ', ' + ETATS[r.etat]);
      pins.appendChild(p);

      /* la fiche */
      var li = document.createElement('li');
      li.className = 'rm-r';
      li.setAttribute('data-etat', r.etat);

      var h = document.createElement('div');
      h.className = 'rm-r-h';
      h.innerHTML = '<span class="rm-r-n">' + (i + 1) + '</span>' +
                    '<span class="rm-puce">' + ETATS[r.etat] + '</span>';
      li.appendChild(h);

      var x = document.createElement('p');
      x.className = 'rm-r-x';
      x.textContent = r.txt;
      li.appendChild(x);

      var d = document.createElement('p');
      d.className = 'rm-r-d';
      d.textContent = 'Déposée le ' + r.d;
      li.appendChild(d);

      if (r.rep && (r.etat === 'traitee' || r.etat === 'validee')) {
        var rep = document.createElement('p');
        rep.className = 'rm-rep';
        rep.innerHTML = '<b>Ma réponse</b>';
        rep.appendChild(document.createTextNode(r.rep));
        li.appendChild(rep);
      }

      /* c'est le client qui ferme, jamais moi */
      if (r.etat === 'traitee') {
        var ok = document.createElement('button');
        ok.type = 'button';
        ok.className = 'rm-ok';
        ok.textContent = 'C’est bon pour moi';
        ok.addEventListener('click', function (ev) {
          ev.stopPropagation();
          r.etat = 'validee';
          rendre();
        });
        li.appendChild(ok);
      }

      /* tant que c'est « envoyee », la remarque appartient encore au client */
      if (r.etat === 'envoyee') {
        var sup = document.createElement('button');
        sup.type = 'button';
        sup.className = 'rm-sup';
        sup.textContent = 'Supprimer';
        sup.addEventListener('click', function (ev) {
          ev.stopPropagation();
          remarques.splice(i, 1);
          vise = null;
          rendre();
        });
        li.appendChild(sup);
      }

      liste.appendChild(li);

      p.addEventListener('click', function (ev) { ev.stopPropagation(); viser(i); });
      p.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); viser(i); }
      });
      li.addEventListener('click', function () { viser(i); });
    });

    if (vise !== null && vise >= remarques.length) { vise = null; }
    if (vise !== null) {
      if (pins.children[vise]) { pins.children[vise].classList.add('est-vise'); }
      if (liste.children[vise]) { liste.children[vise].classList.add('est-vise'); }
    }

    compter();
  }

  /* --- ajouter une remarque en cliquant sur la maquette --- */
  toile.addEventListener('click', function (ev) {
    var r = toile.getBoundingClientRect();
    var x = (ev.clientX - r.left) / r.width * 100;
    var y = (ev.clientY - r.top) / r.height * 100;
    if (x < 0 || x > 100 || y < 0 || y > 100) { return; }

    remarques.push({
      x: Math.round(x * 10) / 10,
      y: Math.round(y * 10) / 10,
      etat: 'envoyee',
      txt: 'Votre remarque s’écrirait ici. Elle reste modifiable tant qu’elle n’est pas partie.',
      d: 'aujourd’hui',
      rep: ''
    });
    vise = remarques.length - 1;
    rendre();
    if (aide) { aide.textContent = 'Remarque ' + remarques.length + ' posée. Elle est à vous tant qu’elle est en « envoyée ».'; }
  });

  rendre();
})();
