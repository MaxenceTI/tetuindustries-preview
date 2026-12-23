/* Sous Cloche : pied de page.
   L'étiquette du comptoir dit si chaque boutique est ouverte à l'instant ; les colonnes de liens se replient sur téléphone. */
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

  var go = function () {
    var pied = document.querySelector('.pied');
    replier(pied, 700);
    var SC = window.SC;
    if (!SC || !pied) return;
    var quand = SC.maintenant();
    Array.prototype.forEach.call(pied.querySelectorAll('[data-pied-boutique]'), function (z) {
      var e = SC.etat(z.getAttribute('data-pied-boutique'), quand), s = z.querySelector('[data-pied-etat]');
      if (!s) return;
      s.textContent = e.ouvert ? 'Ouverte' : 'Fermée';
      s.title = e.txt.charAt(0).toUpperCase() + e.txt.slice(1);
      s.classList.toggle('est-ouverte', e.ouvert);
    });
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
