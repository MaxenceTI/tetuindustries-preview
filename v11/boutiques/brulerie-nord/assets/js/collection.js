/* =========================================================================
   Brûlerie Nord : la carte
   Filtres par cafetière et par profil, reflétés dans l'adresse de la page.
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN, D = BN.dessin, $ = BN.$;
  var form = $('[data-filtres]'), liste = $('[data-liste]'), compte = $('[data-compte]'), raz = $('[data-raz]');
  if (!form || !liste) return;

  var NOMS_CAF = { filtre: 'pour le filtre', piston: 'pour le piston', italienne: 'pour l’italienne', expresso: 'pour l’expresso' };
  var NOMS_PRO = { gourmand: 'gourmand', fruite: 'fruité', floral: 'floral', corse: 'corsé', deca: 'décaféiné' };

  function cocher(nom, val) {
    var el = form.querySelector('input[name="' + nom + '"][value="' + (val || '') + '"]');
    if (el) el.checked = true;
  }
  function lire(nom) {
    var el = form.querySelector('input[name="' + nom + '"]:checked');
    return el ? el.value : '';
  }

  /* état initial depuis l'adresse */
  var q = new URLSearchParams(location.search);
  if (NOMS_CAF[q.get('cafetiere')]) cocher('cafetiere', q.get('cafetiere'));
  if (NOMS_PRO[q.get('profil')]) cocher('profil', q.get('profil'));

  function rendre(anime) {
    var caf = lire('cafetiere'), pro = lire('profil');
    var res = BN.CAFES.filter(function (c) {
      return (!caf || c.cafetieres.indexOf(caf) > -1) && (!pro || c.profils.indexOf(pro) > -1);
    });

    if (res.length) {
      liste.innerHTML = res.map(D.carteCafe).join('');
      if (anime) {
        Array.prototype.forEach.call(liste.children, function (el, i) {
          el.classList.add('entre');
          el.style.animationDelay = (i * 45) + 'ms';
        });
      }
    } else {
      liste.innerHTML = '<div class="vide"><h3>Aucun café ne coche ces deux cases.</h3><p>Notre carte est courte, et tous les cafés ne vont pas dans toutes les cafetières. Essayez un autre profil, ou laissez-vous guider.</p><button type="button" class="btn btn--encre" data-raz-2>Revoir toute la carte</button></div>';
    }

    var txt = res.length === BN.CAFES.length && !caf && !pro ? 'Les 8 cafés de la carte' : BN.pluriel(res.length, 'café', 'cafés').replace(' ', ' ');
    if (pro || caf) txt += (pro ? ' ' + NOMS_PRO[pro] + (res.length > 1 ? 's' : '') : '') + (caf ? ' ' + NOMS_CAF[caf] : '');
    compte.textContent = txt;
    raz.hidden = !(caf || pro);

    var p = new URLSearchParams();
    if (caf) p.set('cafetiere', caf);
    if (pro) p.set('profil', pro);
    var s = p.toString();
    try { history.replaceState(null, '', location.pathname + (s ? '?' + s : '')); } catch (e) { /* adresse locale */ }
  }

  function toutEffacer() { cocher('cafetiere', ''); cocher('profil', ''); rendre(true); }

  form.addEventListener('change', function () { rendre(true); });
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  raz.addEventListener('click', function () { toutEffacer(); form.querySelector('input').focus(); });
  liste.addEventListener('click', function (e) { if (e.target.closest('[data-raz-2]')) { toutEffacer(); form.querySelector('input').focus(); } });

  rendre(false);
})();
