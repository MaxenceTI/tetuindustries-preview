/* ============================================================
   signature.js · ce qui est compris dans Signature
   ============================================================ */
(function () {
  'use strict';

  var racine = document.querySelector('[data-sg]');
  if (!racine) { return; }

  var CLE = 'ti-signature-v1';
  var lignes = Array.prototype.slice.call(racine.querySelectorAll('[data-sg-li]'));

  var gIn = racine.querySelector('[data-sg-g-in]');
  var gOut = racine.querySelector('[data-sg-g-out]');
  var nIn = racine.querySelector('[data-sg-g-nin]');
  var nOut = racine.querySelector('[data-sg-g-nout]');
  var sortie = racine.querySelector('[data-sg-out]');

  function euros(n) {
    return Math.round(n).toLocaleString('fr-FR').replace(/\s/g, ' ') + ' €';
  }

  /* le prix cache dans un libelle du genre "Option · 290 € jusqu'a 10 pages" */
  function prixDe(txt) {
    var m = String(txt).replace(/ /g, ' ').match(/(\d[\d  ]*)\s*€/);
    return m ? +m[1].replace(/[\s ]/g, '') : 0;
  }

  function choix(li) {
    var on = li.querySelector('.sg-b.est-on');
    return on ? on.getAttribute('data-sg-v') : '';
  }

  /* ---------- la grille et le resume ---------- */
  function rendre() {
    var dedans = [], dehors = [], total = 0, lignesTxt = [];

    lignes.forEach(function (li) {
      var nom = li.getAttribute('data-sg-nom');
      var v = choix(li);
      lignesTxt.push('  ' + nom + ' : ' + (v || 'sans réponse'));

      if (/^Compris/.test(v)) {
        dedans.push(nom);
      } else if (/^Option/.test(v)) {
        var p = prixDe(v);
        total += p;
        dehors.push({ nom: nom, prix: p });
      }
    });

    if (gIn) {
      gIn.innerHTML = '';
      dedans.forEach(function (nom) {
        var li = document.createElement('li');
        li.textContent = nom;
        gIn.appendChild(li);
      });
    }
    if (gOut) {
      gOut.innerHTML = '';
      dehors.forEach(function (o) {
        var li = document.createElement('li');
        li.textContent = o.nom;
        if (o.prix) {
          var s = document.createElement('span');
          s.textContent = euros(o.prix);
          li.appendChild(s);
        }
        gOut.appendChild(li);
      });
    }
    if (nIn) { nIn.textContent = dedans.length + ' ligne' + (dedans.length > 1 ? 's' : ''); }
    if (nOut) { nOut.textContent = total > 0 ? euros(total) : 'aucune'; }

    if (sortie) {
      sortie.textContent = [
        'CE QUI EST COMPRIS DANS SIGNATURE',
        '',
        'Fiches produits comprises : 20, puis 130 € les dix suivantes',
        '',
        'LES QUINZE LIGNES'
      ].concat(lignesTxt).concat([
        '',
        'Compris : ' + dedans.length + ' lignes',
        'En option : ' + dehors.length + ' lignes, ' + (total > 0 ? euros(total).replace(/ /g, ' ') : '0 €') + ' si le client prend tout',
        '',
        'TVA non applicable, art. 293 B du CGI.'
      ]).join('\n');
    }
  }

  /* ---------- memoire ---------- */
  function garder() {
    var o = {};
    lignes.forEach(function (li) { o[li.getAttribute('data-sg-nom')] = choix(li); });
    try { localStorage.setItem(CLE, JSON.stringify(o)); } catch (e) { /* navigation privee */ }
  }

  function relire() {
    var o;
    try { o = JSON.parse(localStorage.getItem(CLE) || 'null'); } catch (e) { o = null; }
    if (!o) { return false; }

    lignes.forEach(function (li) {
      var v = o[li.getAttribute('data-sg-nom')];
      if (!v) { return; }
      Array.prototype.forEach.call(li.querySelectorAll('.sg-b'), function (b) {
        b.classList.toggle('est-on', b.getAttribute('data-sg-v') === v);
      });
    });
    return true;
  }

  function conseils() {
    lignes.forEach(function (li) {
      Array.prototype.forEach.call(li.querySelectorAll('.sg-b'), function (b) {
        b.classList.toggle('est-on', b.classList.contains('est-conseille'));
      });
    });
  }

  /* ---------- les clics ---------- */
  lignes.forEach(function (li) {
    Array.prototype.forEach.call(li.querySelectorAll('.sg-b'), function (b) {
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(li.querySelectorAll('.sg-b'), function (x) { x.classList.remove('est-on'); });
        b.classList.add('est-on');
        garder();
        rendre();
      });
    });
  });

  var copier = racine.querySelector('[data-sg-copier]');
  if (copier) {
    copier.addEventListener('click', function () {
      var t = sortie ? sortie.textContent : '';
      var fini = function () {
        var vieux = copier.textContent;
        copier.textContent = 'Copié';
        setTimeout(function () { copier.textContent = vieux; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(fini, fini);
      } else {
        fini();
      }
    });
  }

  var reset = racine.querySelector('[data-sg-reset]');
  if (reset) {
    reset.addEventListener('click', function () {
      try { localStorage.removeItem(CLE); } catch (e) { /* rien */ }
      conseils();
      rendre();
    });
  }

  relire();
  rendre();
}());
