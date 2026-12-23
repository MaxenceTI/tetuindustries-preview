/* Travée : pied de page.
   Les colonnes de liens se replient sur téléphone, le cartouche reste toujours lisible. */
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

  var go = function () { replier(document.querySelector('.pied'), 700); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
