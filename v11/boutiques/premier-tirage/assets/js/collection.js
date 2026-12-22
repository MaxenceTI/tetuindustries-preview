/* Collection : les douze modèles, filtrés par occasion et par type d'affiche. */
(function () {
  'use strict';
  var PT = window.PT, $ = PT.$, $$ = PT.$$, esc = PT.util.esc;
  var grille = $('[data-grille]'), compte = $('[data-compte]');
  if (!grille) return;

  var params = new URLSearchParams(location.search);
  var filtre = { occasion: params.get('occasion') || '', type: params.get('type') || '' };
  if (filtre.occasion && !PT.OCCASIONS.some(function (o) { return o.id === filtre.occasion; })) filtre.occasion = '';
  if (filtre.type && !PT.TYPES[filtre.type]) filtre.type = '';

  function nomOccasion(id) { for (var i = 0; i < PT.OCCASIONS.length; i++) if (PT.OCCASIONS[i].id === id) return PT.OCCASIONS[i].nom; return id; }
  function prixMin(m) { return PT.FORMATS[0].prix + PT.TYPES[m.type].supplement; }

  /* cartes : quatre pièces différentes, en alternance, pour voir chaque modèle dans un autre décor */
  var MURS = ['', ' mur--sauge', ' mur--console', ' mur--entree'], ORDRE = [0, 2, 3, 1, 2, 0, 1, 3, 0, 1, 3, 2]; /* jamais deux fois le même mur côte à côte (sur 4, 3 ou 2 colonnes), et le mur vert, où l'affiche est plus petite, seulement pour les modèles qui restent lisibles en petit */
  grille.innerHTML = PT.MODELES.map(function (m, i) {
    return '<li data-type="' + m.type + '" data-occasions="' + m.occasions.join(' ') + '"><a class="carte" href="produit.html?modele=' + m.id + '">' +
      '<div class="carte__visuel mur' + MURS[ORDRE[i % ORDRE.length]] + '"><div class="affiche" data-affiche="' + m.id + '" data-format="50x70" data-cadre="' + (i % 3 === 1 ? 'noir' : 'chene') + '"></div></div>' +
      '<div class="carte__texte"><p class="carte__type">' + esc(PT.TYPES[m.type].court) + '</p><h2 class="carte__nom">' + esc(m.nom) + '</h2>' +
      '<p class="carte__accroche">' + esc(m.accroche) + '</p>' +
      '<p class="carte__etiquettes">' + m.occasions.map(function (o) { return '<span>' + esc(nomOccasion(o)) + '</span>'; }).join('') + '</p>' +
      '<p class="carte__pied"><span>Dès ' + PT.euro(prixMin(m)) + '</span><span>Personnaliser</span></p></div></a></li>';
  }).join('') + '<li class="vide" data-vide hidden><p>Aucun modèle ne réunit ces deux critères.</p><button type="button" class="btn btn--trait" data-raz>Revoir tout le catalogue</button></li>';
  var cartes = $$('li[data-type]', grille), vide = $('[data-vide]', grille);

  /* puces */
  function puces(cle, liste) {
    var boite = $('[data-filtre="' + cle + '"]');
    boite.innerHTML = [{ id: '', nom: cle === 'occasion' ? 'Toutes' : 'Tous les types' }].concat(liste).map(function (o) {
      var n = PT.MODELES.filter(function (m) { return !o.id || (cle === 'occasion' ? m.occasions.indexOf(o.id) > -1 : m.type === o.id); }).length;
      return '<button type="button" class="puce" data-valeur="' + o.id + '" aria-pressed="false">' + esc(o.nom) + '<small>' + n + '</small></button>';
    }).join('');
    boite.addEventListener('click', function (ev) {
      var b = ev.target.closest('.puce'); if (!b) return;
      filtre[cle] = b.getAttribute('data-valeur');
      appliquer(true);
    });
  }
  puces('occasion', PT.OCCASIONS);
  puces('type', Object.keys(PT.TYPES).map(function (t) { return { id: t, nom: PT.TYPES[t].nom }; }));

  function appliquer(anime) {
    var n = 0;
    cartes.forEach(function (li) {
      var ok = (!filtre.type || li.getAttribute('data-type') === filtre.type) &&
        (!filtre.occasion || li.getAttribute('data-occasions').split(' ').indexOf(filtre.occasion) > -1);
      li.hidden = !ok;
      li.classList.remove('entre');
      if (ok) {
        if (anime) { void li.offsetWidth; li.style.setProperty('--d', (n * 45) + 'ms'); li.classList.add('entre'); }
        n++;
      }
    });
    vide.hidden = n > 0;
    compte.textContent = (n ? n + (n > 1 ? ' modèles' : ' modèle') : 'Aucun modèle') + (filtre.occasion ? ' · ' + nomOccasion(filtre.occasion).toLowerCase() : '') + (filtre.type ? ' · ' + PT.TYPES[filtre.type].nom.toLowerCase() : '');
    ['occasion', 'type'].forEach(function (cle) {
      $$('[data-filtre="' + cle + '"] .puce').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-valeur') === filtre[cle])); });
    });
    if (anime && history.replaceState) {
      var q = [];
      if (filtre.occasion) q.push('occasion=' + filtre.occasion);
      if (filtre.type) q.push('type=' + filtre.type);
      history.replaceState(null, '', location.pathname + (q.length ? '?' + q.join('&') : ''));
    }
  }
  grille.addEventListener('click', function (ev) {
    if (ev.target.closest('[data-raz]')) { filtre.occasion = ''; filtre.type = ''; appliquer(true); $('[data-filtre="occasion"] .puce').focus(); }
  });
  appliquer(false);
})();
