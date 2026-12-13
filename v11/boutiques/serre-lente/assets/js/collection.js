/* Serre Lente : les douze plantes, filtrées par lumière, facilité et compatibilité avec les animaux. */
(function () {
  'use strict';
  var SL = window.SL, $ = SL.$, $$ = SL.$$;
  var grille = $('#cat-grille'), nombre = $('#cat-nombre'), vide = $('#cat-vide'), eff = $('#effacer');
  var etat = { lumiere: '', facilite: 0, animaux: false };
  var q = SL.params();
  if (q.lumiere && SL.de(SL.LUMIERES, q.lumiere)) etat.lumiere = q.lumiere;
  if (+q.facilite >= 1 && +q.facilite <= 3) etat.facilite = +q.facilite;
  if (q.animaux === '1') etat.animaux = true;

  var zL = $('[data-filtre="lumiere"]'), zF = $('[data-filtre="facilite"]'), zA = $('[data-filtre="animaux"]');
  SL.LUMIERES.forEach(function (l) { zL.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + l.id + '" aria-pressed="false">' + SL.picto('lum-' + l.n) + l.nom + '</button>'); });
  SL.NIVEAUX.forEach(function (n) { zF.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + n.n + '" aria-pressed="false">' + n.plante + '</button>'); });
  zA.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="1" aria-pressed="false">' + SL.picto('patte') + 'Sans danger pour chats et chiens</button>');

  var cartes = SL.PLANTES.map(function (p, i) { var c = SL.carte(p, i); grille.appendChild(c); return { p: p, el: c }; });

  function ecrireAdresse() {
    var p = [];
    if (etat.lumiere) p.push('lumiere=' + etat.lumiere);
    if (etat.facilite) p.push('facilite=' + etat.facilite);
    if (etat.animaux) p.push('animaux=1');
    try { history.replaceState(null, '', location.pathname + (p.length ? '?' + p.join('&') : '')); } catch (e) { /* ouvert en fichier local */ }
  }
  function peindre() {
    var L = etat.lumiere ? SL.de(SL.LUMIERES, etat.lumiere).n : 0, n = 0;
    cartes.forEach(function (c) {
      var p = c.p, ok = (!L || (L >= p.lum[0] && L <= p.lum[1])) && (!etat.facilite || p.diff === etat.facilite) && (!etat.animaux || p.sure);
      c.el.hidden = !ok; if (ok) n++;
    });
    $$('.puce', zL).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === etat.lumiere ? 'true' : 'false'); });
    $$('.puce', zF).forEach(function (b) { b.setAttribute('aria-pressed', +b.getAttribute('data-v') === etat.facilite ? 'true' : 'false'); });
    $$('.puce', zA).forEach(function (b) { b.setAttribute('aria-pressed', etat.animaux ? 'true' : 'false'); });
    var actif = !!(etat.lumiere || etat.facilite || etat.animaux);
    nombre.textContent = n === 0 ? 'Aucune plante' : n + (n > 1 ? ' plantes' : ' plante') + (actif ? ' sur 12' : '');
    eff.hidden = !actif; vide.hidden = n > 0; grille.hidden = n === 0;
    ecrireAdresse();
    SL.observer(grille);
  }
  zL.addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; var v = b.getAttribute('data-v'); etat.lumiere = etat.lumiere === v ? '' : v; peindre(); });
  zF.addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; var v = +b.getAttribute('data-v'); etat.facilite = etat.facilite === v ? 0 : v; peindre(); });
  zA.addEventListener('click', function (e) { if (!e.target.closest('.puce')) return; etat.animaux = !etat.animaux; peindre(); });
  function effacer() { etat = { lumiere: '', facilite: 0, animaux: false }; peindre(); }
  eff.addEventListener('click', function () { effacer(); zL.querySelector('.puce').focus(); });
  $('#effacer-2').addEventListener('click', function () { effacer(); zL.querySelector('.puce').focus(); });
  peindre();
})();
