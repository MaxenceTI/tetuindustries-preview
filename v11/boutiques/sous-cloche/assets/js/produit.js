/* Sous Cloche : la fiche. Vente au poids, prix recalculé, accords, disponibilité par boutique. */
(function () {
  'use strict';
  var SC = window.SC, $ = SC.$, $$ = SC.$$, esc = SC.esc;
  document.addEventListener('DOMContentLoaded', function () {
    var f = SC.fromage(SC.param('f')) || SC.FROMAGES[0];
    var g = +SC.param('g'); if (SC.POIDS.indexOf(g) < 0) g = 250;
    var quand = SC.maintenant();
    document.title = f.nom + ', ' + f.type.toLowerCase() + ' · Sous Cloche';
    $('#fil').innerHTML = '<a href="index.html">Accueil</a><span aria-hidden="true">/</span><a href="collection.html">La cave</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(f.nom) + '</span>';
    $('#visuel').innerHTML = '<div class="scene scene--grande" data-g="' + g + '">' + SC.scene(f.id, { titre: true }) + '</div>'
      + '<p class="pique" aria-hidden="true"><b>' + esc(f.nom) + '</b><span class="mono">' + esc(SC.LAITS[f.lait].nom) + ' · ' + SC.euros(f.prixKg) + '/kg</span></p>';
    var poids = '';
    SC.POIDS.forEach(function (p, i) {
      poids += '<label class="choix choix--poids"><input type="radio" name="poids" value="' + p + '"' + (p === g ? ' checked' : '') + '><span class="choix__in"><b>' + SC.poids(p) + '</b><small>' + ['2 personnes', '3 à 4 personnes', '5 à 6 personnes'][i] + '</small><span class="mono">' + SC.euros(SC.prix(f, p)) + '</span></span></label>';
    });
    $('#achat').innerHTML = '<p class="mono etq">' + esc(SC.LAITS[f.lait].nom + ' · ' + SC.CARACTERES[f.caractere].nom) + '</p>'
      + '<h1 id="fiche-titre">' + esc(f.nom) + '</h1><p class="fiche__type">' + esc(f.type) + '</p><p class="fiche__phrase">' + esc(f.phrase) + '</p>'
      + '<fieldset class="poids"><legend>Quel poids ? <span>Coupé à la main, à 10 g près</span></legend><div class="poids__g">' + poids + '</div></fieldset>'
      + '<div class="fiche__prix"><p class="fiche__total" id="prix" aria-live="polite"></p><p class="mono">Soit ' + SC.euros(f.prixKg) + ' le kilo · Prix TTC</p></div>'
      + '<button type="button" class="btn btn--large" id="ajouter"></button>'
      + '<a class="lien" href="retrait.html?avec=' + f.id + '">L’ajouter à un plateau composé<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>';
    function poser() {
      $('#prix').textContent = SC.euros(SC.prix(f, g));
      $('#ajouter').textContent = 'Ajouter ' + SC.poids(g) + ' au panier · ' + SC.euros(SC.prix(f, g));
      $('.scene--grande').setAttribute('data-g', g);
    }
    $('#achat').addEventListener('change', function (e) { if (e.target.name === 'poids') { g = +e.target.value; poser(); } });
    $('#ajouter').addEventListener('click', function () { SC.panier.ajouter(f.id, g); SC.dire(f.nom + ', ' + SC.poids(g) + ' : ajouté au panier.'); SC.panier.ouvrir(); });
    poser();

    $('#t-details').textContent = f.phrase;
    $('#details-txt').textContent = f.texte;
    var infos = [['Lait', SC.LAITS[f.lait].nom + ', ' + f.traitement.toLowerCase()], ['Famille', f.type], ['Affinage', f.affinage], ['Origine', f.origine], ['Caractère', SC.CARACTERES[f.caractere].nom + ' ' + SC.jauge(f), true], ['À sortir', f.sortir], ['Se garde', f.garde]];
    $('#infos').innerHTML = infos.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + (x[2] ? x[1] : esc(x[1])) + '</dd></div>'; }).join('');
    var acc = [['Le pain', f.accord.pain], ['Le fruit', f.accord.fruit], ['La douceur', f.accord.douceur], ['Le verre, sans alcool', f.accord.verre]];
    $('#accords').innerHTML = acc.map(function (x, i) { return '<li data-apparait style="transition-delay:' + i * 70 + 'ms"><span class="mono">' + x[0] + '</span><b>' + esc(x[1]) + '</b></li>'; }).join('');
    $('#dispo').innerHTML = SC.BOUTIQUES.map(function (b) {
      var d = SC.DISPOS[f.dispo[b.id]], pr = SC.premier(b.id, f.dispo[b.id] === 'commande' ? new Date(quand.getTime() + 24 * 3600000) : quand);
      return '<li class="dispo dispo--' + d.cls + '"><div><h3>' + esc(b.nom) + '</h3><p>' + esc(b.adresse) + ', ' + esc(b.ville) + '</p></div>'
        + '<div><p class="dispo__etat"><i aria-hidden="true"></i>' + esc(d.nom) + '</p><p class="mono">Retrait dès ' + esc(SC.direCreneau(pr)) + '</p></div></li>';
    }).join('');
    var avec = $('#avec');
    SC.FROMAGES.filter(function (x) { return x.id !== f.id && x.lait !== f.lait; }).slice(0, 4).forEach(function (x) { avec.appendChild(SC.carte(x)); });
    SC.observer(document);
  });
})();
