/* Travée : modèles de départ. Filtres par format, matière et portes, tri, état gardé dans l'adresse. */
(function () {
  'use strict';
  var T = window.Travee;
  var $ = function (s) { return document.querySelector(s); };
  var $$ = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var grille = $('#modeles-liste');
  if (!grille) return;

  var etat = { format: '', matiere: '', portes: false, tri: '' };

  /* Puces de matière, avec leur teinte */
  var groupe = $('#filtre-matieres');
  T.MATIERES.forEach(function (m) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'puce';
    b.setAttribute('data-filtre', 'matiere'); b.setAttribute('data-valeur', m.id); b.setAttribute('aria-pressed', 'false');
    b.innerHTML = '<i aria-hidden="true" style="background:' + m.teinte + '"></i>' + m.court;
    groupe.appendChild(b);
  });

  /* Cartes, tracées une fois, puis seulement rangées et masquées */
  var cartes = T.MODELES.map(function (mo, i) {
    var c = T.normaliser(mo.cfg).cfg;
    return { mo: mo, cfg: c, prix: T.chiffrer(c).prix, rang: i, el: T.carteModele(mo, i + 1) };
  });

  var leg = $('#leg-silhouette');
  if (leg) leg.innerHTML = T.silhouette();

  var blanche = $('#carte-blanche').content.firstElementChild.cloneNode(true);

  /* État initial depuis l'adresse (les liens du pied de page y pointent) */
  (function () {
    var q = {};
    location.search.replace(/^\?/, '').split('&').forEach(function (p) { var kv = p.split('='); if (kv[0]) q[kv[0]] = decodeURIComponent(kv[1] || ''); });
    if (['mural', 'bas', 'colonne'].indexOf(q.format) > -1) etat.format = q.format;
    if (q.matiere && T.matiere(q.matiere).id === q.matiere) etat.matiere = q.matiere;
    etat.portes = q.portes === '1';
    if (['prix', 'prix-desc', 'largeur'].indexOf(q.tri) > -1) etat.tri = q.tri;
  })();

  function rendre(premier) {
    var liste = cartes.filter(function (c) {
      return (!etat.format || c.mo.format === etat.format)
        && (!etat.matiere || c.cfg.m === etat.matiere)
        && (!etat.portes || c.cfg.po);
    });
    liste.sort(function (a, b) {
      if (etat.tri === 'prix') return a.prix - b.prix;
      if (etat.tri === 'prix-desc') return b.prix - a.prix;
      if (etat.tri === 'largeur') return a.cfg.l - b.cfg.l;
      return a.rang - b.rang;
    });
    grille.innerHTML = '';
    liste.forEach(function (c) {
      if (!premier) c.el.classList.add('est-vu');
      grille.appendChild(c.el);
    });
    if (liste.length) grille.appendChild(blanche);
    $('#sans-resultat').hidden = liste.length > 0;
    grille.hidden = liste.length === 0;
    $('#compte').textContent = liste.length ? T.pluriel(liste.length, 'modèle', 'modèles') + ' sur ' + cartes.length : 'Aucun modèle';

    $$('[data-filtre]').forEach(function (b) {
      b.setAttribute('aria-pressed', String(etat[b.getAttribute('data-filtre')] === b.getAttribute('data-valeur')));
    });
    $('[data-bascule="portes"]').setAttribute('aria-pressed', String(etat.portes));
    $('#tri').value = etat.tri;

    var q = [];
    if (etat.format) q.push('format=' + etat.format);
    if (etat.matiere) q.push('matiere=' + etat.matiere);
    if (etat.portes) q.push('portes=1');
    if (etat.tri) q.push('tri=' + etat.tri);
    try { history.replaceState(null, '', location.pathname + (q.length ? '?' + q.join('&') : '')); } catch (e) { /* adresse inchangée */ }
  }

  $('#filtres').addEventListener('click', function (e) {
    var b = e.target.closest('[data-filtre]');
    if (b) { etat[b.getAttribute('data-filtre')] = b.getAttribute('data-valeur'); rendre(); return; }
    if (e.target.closest('[data-bascule="portes"]')) { etat.portes = !etat.portes; rendre(); }
  });
  $('#tri').addEventListener('change', function () { etat.tri = this.value; rendre(); });
  $('#tout-revoir').addEventListener('click', function () {
    etat.format = ''; etat.matiere = ''; etat.portes = false; rendre();
    $('[data-filtre="format"][data-valeur=""]').focus();
  });

  rendre(true);
})();
