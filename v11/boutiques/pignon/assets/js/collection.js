/* Pignon : la gamme.
   Filtres par usage (reportés dans l'adresse) et sélection de deux ou trois modèles à comparer,
   gardée en mémoire de session pour la retrouver sur la page du comparateur. */
(function () {
  'use strict';
  var P = window.Pignon, $ = P.$, $$ = P.$$;
  var MAX = 3;

  function init() {
    var grille = $('#gamme'), filtres = $('#filtres'), etat = $('#etat'), barre = $('#barre-comparer');
    if (!grille) return;
    var q = P.depuisURL(location.search).q;
    var usage = P.existe(P.USAGES, q.usage) ? q.usage : 'tous';
    var choix = P.memo.lire('comparer', []).filter(function (id) { return P.existe(P.MODELES, id); }).slice(0, MAX);

    function compte(id) { return P.MODELES.filter(function (m) { return id === 'tous' || m.usages.indexOf(id) > -1; }).length; }
    filtres.innerHTML = [{ id: 'tous', nom: 'Tous' }].concat(P.USAGES).map(function (u) {
      return '<button type="button" class="filtre" data-usage="' + u.id + '" aria-pressed="' + (u.id === usage) + '">' + u.nom + '<b aria-hidden="true">' + compte(u.id) + '</b><span class="sr">, ' + P.pluriel(compte(u.id), 'modèle', 'modèles') + '</span></button>';
    }).join('');

    function rendreGrille() {
      var liste = P.MODELES.filter(function (m) { return usage === 'tous' || m.usages.indexOf(usage) > -1; });
      grille.innerHTML = '';
      liste.forEach(function (m, i) {
        var c = P.carteModele(m, { comparer: true });
        c.style.animationDelay = (i * 50) + 'ms';
        grille.appendChild(c);
      });
      var nom = usage === 'tous' ? '' : (P.USAGES.filter(function (u) { return u.id === usage; })[0].nom).toLowerCase();
      etat.textContent = usage === 'tous'
        ? 'Les six modèles, du plus simple au plus équipé.'
        : P.pluriel(liste.length, 'modèle', 'modèles') + ' pour l’usage «\u00a0' + nom + '\u00a0».';
      $$('.filtre', filtres).forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-usage') === usage)); });
      rendreChoix();
    }

    function rendreChoix() {
      $$('[data-comparer]', grille).forEach(function (b) {
        var pris = choix.indexOf(b.getAttribute('data-comparer')) > -1;
        b.setAttribute('aria-pressed', String(pris));
        b.disabled = !pris && choix.length >= MAX;
        b.firstChild.nodeValue = pris ? 'À comparer' : 'Comparer';
      });
      var ouvert = choix.length > 0;
      barre.classList.toggle('est-la', ouvert);
      barre.setAttribute('aria-hidden', String(!ouvert));
      document.body.classList.toggle('a-barre', ouvert);
      $$('a, button', barre).forEach(function (e) { e.tabIndex = ouvert ? 0 : -1; });
      $('#barre-choix').innerHTML = '<span class="barre-comparer__lib">À comparer</span>' + choix.map(function (id) {
        var m = P.modele(id);
        return '<span class="jeton">' + P.esc(m.nom) + '<button type="button" data-retirer-choix="' + id + '" aria-label="Retirer ' + P.esc(P.le(m)) + ' de la comparaison"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M3 3l8 8M11 3l-8 8"/></svg></button></span>';
      }).join('') + (choix.length < 2 ? '<span class="barre-comparer__aide">Ajoutez-en un deuxième.</span>' : choix.length < MAX ? '<span class="barre-comparer__aide">Un troisième, si vous voulez.</span>' : '');
      var lien = $('#barre-lien');
      lien.href = 'comparer.html?m=' + choix.join(',');
      lien.setAttribute('aria-disabled', String(choix.length < 2));
      if (choix.length < 2) lien.tabIndex = -1;
      P.memo.ecrire('comparer', choix);
    }

    filtres.addEventListener('click', function (e) {
      var b = e.target.closest('[data-usage]'); if (!b) return;
      usage = b.getAttribute('data-usage');
      try { history.replaceState(null, '', usage === 'tous' ? location.pathname : '?usage=' + usage); } catch (err) { /* adresse locale */ }
      rendreGrille();
    });
    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-comparer]');
      if (b) {
        var id = b.getAttribute('data-comparer'), i = choix.indexOf(id);
        if (i > -1) choix.splice(i, 1); else if (choix.length < MAX) choix.push(id);
        rendreChoix();
        if (choix.length === MAX && i === -1) P.dire('Trois modèles sélectionnés : c’est le maximum.');
        return;
      }
      var r = e.target.closest('[data-retirer-choix]');
      if (r) { choix.splice(choix.indexOf(r.getAttribute('data-retirer-choix')), 1); rendreChoix(); }
    });
    rendreGrille();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
