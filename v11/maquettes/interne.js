/* interne.js - l'espace interne : filtrer, trier, et ecrire la relance.
   Les textes francais sont ecrits en \uXXXX pour ne dependre d'aucun encodage.
   Les donnees viennent des attributs data- des lignes : aucun script en ligne. */
(function () {
  'use strict';

  function tous(sel, hote) { return Array.prototype.slice.call((hote || document).querySelectorAll(sel)); }

  var zone = document.querySelector('[data-in]');
  if (!zone) { return; }

  var liste = zone.querySelector('[data-in-l]');
  var lignes = tous('[data-in-li]', zone);

  /* ----------------------------------------------------------
     1. Les filtres.
     ---------------------------------------------------------- */
  var filtreCourant = '*';

  function applique() {
    lignes.forEach(function (li) {
      li.hidden = !(filtreCourant === '*' || li.getAttribute('data-bloc') === filtreCourant);
    });
  }

  tous('[data-in-f]', zone).forEach(function (b) {
    b.addEventListener('click', function () {
      filtreCourant = b.getAttribute('data-in-f');
      tous('[data-in-f]', zone).forEach(function (o) {
        var la = o === b;
        o.classList.toggle('est-la', la);
        o.setAttribute('aria-pressed', String(la));
      });
      applique();
    });
  });

  /* ----------------------------------------------------------
     2. Le tri.
     ---------------------------------------------------------- */
  var ORDRE = { moi: 0, client: 1, ligne: 2 };

  var TRIS = {
    /* urgence : ce qui m'attend d'abord, puis l'ordre des echeances.
       Le rang est ecrit dans le fichier du projet : une date d'echeance
       seule ne suffit pas, un audit promis a une date pese autrement
       qu'une retouche. */
    urgence: function (a, b) {
      var oa = ORDRE[a.getAttribute('data-bloc')];
      var ob = ORDRE[b.getAttribute('data-bloc')];
      if (oa !== ob) { return oa - ob; }
      return (+a.getAttribute('data-rang')) - (+b.getAttribute('data-rang'));
    },
    attente: function (a, b) {
      return (+b.getAttribute('data-jours')) - (+a.getAttribute('data-jours'));
    },
    argent: function (a, b) {
      return (+b.getAttribute('data-reste')) - (+a.getAttribute('data-reste'));
    },
    nom: function (a, b) {
      return a.getAttribute('data-nom').localeCompare(b.getAttribute('data-nom'), 'fr');
    }
  };

  function range(cle) {
    var f = TRIS[cle] || TRIS.urgence;
    lignes.slice().sort(f).forEach(function (li) { liste.appendChild(li); });
  }

  var choix = zone.querySelector('[data-in-tri]');
  if (choix) {
    choix.addEventListener('change', function () { range(choix.value); });
  }

  /* l'ordre du fichier n'est pas un ordre utile : on range des l'ouverture */
  range('urgence');

  /* ----------------------------------------------------------
     3. La relance qui s'ecrit.
     ---------------------------------------------------------- */
  var rl = document.querySelector('[data-rl]');
  if (!rl) { return; }

  var rlL = rl.querySelector('[data-rl-l]');
  var rlObj = rl.querySelector('[data-rl-obj]');
  var rlCorps = rl.querySelector('[data-rl-corps]');
  var rlCop = rl.querySelector('[data-rl-cop]');

  /* le plus en retard en haut : c'est celui qui coute le plus cher */
  var aRelancer = lignes.filter(function (li) { return li.getAttribute('data-bloc') === 'client'; })
    .sort(function (a, b) { return (+b.getAttribute('data-jours')) - (+a.getAttribute('data-jours')); });

  function jours(n) { return n + (n > 1 ? ' jours' : ' jour'); }

  function texte(d) {
    var l = [];
    l.push('Bonjour ' + d.qui + ',');
    l.push('Un petit mot sur <b>' + d.nom + '</b>. Il me manque encore <b>' +
           d.manque + '</b> pour reprendre, et j’ai vu que ça dormait depuis ' +
           jours(d.jours) + '.');
    if (d.cible && d.cible !== 'à caler' && d.cible !== 'sans date' && d.cible !== '–') {
      l.push('Rien d’inquiétant : la mise en ligne reste calée au <b>' + d.cible +
             '</b>, à condition de les recevoir cette semaine. Au-delà, je devrai décaler, et je préfère vous le dire maintenant plutôt qu’après.');
    } else {
      l.push('Rien ne presse de votre côté, mais tant que je ne l’ai pas, je ne peux pas vous donner de date. Dès que c’est fait, je vous en donne une ferme.');
    }
    l.push('Si c’est plus simple à l’oral, dites-moi un créneau et je vous appelle cinq minutes.');
    l.push('<span class="rl-sign">Maxence, TETU Industries</span>');
    return l;
  }

  function brut(d) {
    return texte(d).map(function (p) { return p.replace(/<[^>]+>/g, ''); }).join('\n\n');
  }

  function montre(li) {
    var d = {
      nom: li.getAttribute('data-nom'),
      qui: li.getAttribute('data-qui'),
      manque: li.getAttribute('data-manque'),
      jours: +li.getAttribute('data-jours'),
      cible: li.getAttribute('data-cible')
    };

    rlObj.innerHTML = 'À ' + d.qui + ', pour <b>' + d.nom + '</b> · objet : ' +
      '« ' + d.nom + ', il me manque encore une chose »';

    rlCorps.innerHTML = '';
    texte(d).forEach(function (p, i) {
      var el = document.createElement('p');
      el.className = 'rl-ecrit';
      el.style.animationDelay = (i * 70) + 'ms';
      el.innerHTML = p;
      rlCorps.appendChild(el);
    });

    if (rlCop) {
      rlCop.hidden = false;
      rlCop.textContent = 'Copier le message';
      rlCop.classList.remove('est-fait');
      rlCop.onclick = function () {
        var t = brut(d);
        var fini = function () {
          rlCop.textContent = 'Copié';
          rlCop.classList.add('est-fait');
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(t).then(fini, fini);
        } else {
          fini();
        }
      };
    }

    tous('.rl-b', rl).forEach(function (b) {
      b.classList.toggle('est-la', b.getAttribute('data-rl-b') === d.nom);
    });
    tous('[data-in-rel]', zone).forEach(function (b) {
      b.classList.toggle('est-la', b.closest('[data-in-li]') === li);
    });
  }

  aRelancer.forEach(function (li) {
    var n = +li.getAttribute('data-jours');
    var el = document.createElement('li');
    el.innerHTML =
      '<button class="rl-b' + (n >= 7 ? ' est-tard' : '') + '" type="button" data-rl-b="' +
      li.getAttribute('data-nom') + '">' +
      '<span class="rl-b-n"></span><span class="rl-b-d"></span></button>';
    el.querySelector('.rl-b-n').textContent = li.getAttribute('data-nom');
    el.querySelector('.rl-b-d').textContent =
      'sans nouvelles depuis ' + jours(n) + ' · ' + li.getAttribute('data-qui');
    el.querySelector('.rl-b').addEventListener('click', function () { montre(li); });
    rlL.appendChild(el);
  });

  tous('[data-in-rel]', zone).forEach(function (b) {
    b.addEventListener('click', function () {
      var li = b.closest('[data-in-li]');
      montre(li);
      rl.scrollIntoView({ block: 'center', behavior: 'smooth' });
    });
  });

  if (aRelancer.length) { montre(aRelancer[0]); }

}());
