/* Tournette : pied de page.
   Le planning des fours prend les dates de la semaine en cours, marque aujourd'hui et les fermetures ;
   les colonnes de liens se replient sur téléphone. */
(function () {
  'use strict';
  /* ---------- Pied de page : sur téléphone, chaque colonne se replie derrière son titre ----------
     Fermées par défaut. Sans JavaScript, ou sur un écran large, tout reste déplié. */
  function replier(pied, largeurMax) {
    if (!pied || !window.matchMedia) return;
    var mq = window.matchMedia('(max-width: ' + largeurMax + 'px)');
    var cols = Array.prototype.slice.call(pied.querySelectorAll('[data-repli]'));
    var maj = function () {
      cols.forEach(function (c, i) {
        var t = c.querySelector('[data-repli-titre]'), corps = c.querySelector('[data-repli-corps]');
        if (!t || !corps) return;
        var bt = t.querySelector('button');
        if (mq.matches && !bt) {
          if (!corps.id) corps.id = 'repli-' + (i + 1);
          bt = document.createElement('button');
          bt.type = 'button'; bt.className = 'repli__bt';
          bt.setAttribute('aria-expanded', 'false'); bt.setAttribute('aria-controls', corps.id);
          bt.innerHTML = '<span></span><i aria-hidden="true"></i>';
          bt.firstChild.textContent = t.textContent;
          t.textContent = ''; t.appendChild(bt);
          bt.addEventListener('click', function () {
            var ouvert = c.classList.toggle('est-ouvert');
            bt.setAttribute('aria-expanded', String(ouvert));
          });
        } else if (!mq.matches && bt) {
          t.textContent = bt.textContent;
          c.classList.remove('est-ouvert');
        }
      });
      pied.classList.toggle('pied--replie', mq.matches);
    };
    if (mq.addEventListener) mq.addEventListener('change', maj); else if (mq.addListener) mq.addListener(maj);
    maj();
  }

  function planning(z) {
    var T = window.TRN;
    if (!z || !T || !T.AUJ || !T.ferme) return;
    var auj = T.AUJ, lundi = T.plus(auj, -((auj.getDay() + 6) % 7));
    var date = function (j) { return T.plus(lundi, (j + 6) % 7); };
    var s = z.querySelector('[data-planning-semaine]');
    if (s) s.textContent = 'Semaine du ' + T.dateLongue(lundi) + '. Affiché près de la porte de l’atelier.';
    Array.prototype.forEach.call(z.querySelectorAll('[data-jour]'), function (li) {
      var j = +li.getAttribute('data-jour'), d = date(j), f = T.ferme(d);
      var nom = li.querySelector('.planning__j'), b = li.querySelector('b'), sm = li.querySelector('small');
      nom.textContent = T.JOURS[j].charAt(0).toUpperCase() + T.JOURS[j].slice(1) + ' ' + (d.getDate() === 1 ? '1er' : d.getDate());
      if (f && f !== 'lundi') {
        li.className = 'est-ferme';
        b.textContent = 'Atelier fermé';
        sm.textContent = f === 'fetes' ? 'Fêtes de fin d’année' : 'Jour férié';
      } else if ((j === T.FOUR.email && T.ferme(date(T.FOUR.biscuit))) || (j === T.FOUR.defourne && T.ferme(date(T.FOUR.grandFeu)))) {
        li.className = 'est-calme';
        sm.textContent = j === T.FOUR.email ? 'Pas de biscuit cette semaine' : 'Pas de grand feu cette semaine';
        b.textContent = 'Four froid';
      }
      if (T.ecart(d, auj) === 0) { li.classList.add('est-auj'); li.setAttribute('aria-current', 'date'); }
    });
  }

  var go = function () {
    replier(document.querySelector('.pied'), 700);
    planning(document.querySelector('[data-planning]'));
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
