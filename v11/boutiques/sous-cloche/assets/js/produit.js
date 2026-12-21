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
    /* Trois vues dessinées, légendées comme telles : sous la cloche, la coupe en détail, sur un plateau. */
    var nu = function (id) { return SC.dessin(id).replace(/^<svg[^>]*>|<\/svg>$/g, ''); };
    var amis = SC.FROMAGES.filter(function (x) { return x.lait !== f.lait; }).slice(0, 2);
    var VUES = [
      { nom: 'Sous cloche', ico: '<path d="M5 19v-6a9 9 0 0 1 18 0v6z"/><path d="M2 20h24"/>', leg: 'Dessin du morceau, à l’échelle du poids choisi.' },
      { nom: 'Détail', ico: '<circle cx="12" cy="11" r="7"/><path d="M17 16l6 6"/>', leg: 'Vue de détail, dessinée&#8239;: la pâte et la croûte.' },
      { nom: 'Plateau', ico: '<ellipse cx="14" cy="16" rx="12" ry="5"/><path d="M8 13l3-6 3 6M16 12h6v-3h-6z"/>', leg: 'Mise en situation, dessinée&#8239;: avec ' + esc(amis[0].nom) + ' et ' + esc(amis[1].nom) + '.' }
    ];
    $('#visuel').innerHTML = '<div class="vue est-active" data-vue="0"><div class="scene scene--grande" data-g="' + g + '">' + SC.scene(f.id, { titre: true }) + '</div>'
      + '<p class="pique" aria-hidden="true"><b>' + esc(f.nom) + '</b><span class="mono">' + esc(SC.LAITS[f.lait].nom) + ' · ' + SC.euros(f.prixKg) + '/kg</span></p></div>'
      + '<div class="vue vue--detail" data-vue="1"><svg viewBox="0 0 240 206" role="img" aria-label="Vue de détail de ' + esc(f.nom) + '"><g transform="translate(-104 -100) scale(1.9)">' + nu(f.id) + '</g></svg></div>'
      + '<div class="vue vue--plateau" data-vue="2"><svg viewBox="0 0 240 206" role="img" aria-label="' + esc(f.nom) + ' sur un plateau, avec ' + esc(amis[0].nom) + ' et ' + esc(amis[1].nom) + '">'
      + '<ellipse cx="120" cy="184" rx="112" ry="12" fill="#13241C" opacity=".12"/><rect x="10" y="96" width="220" height="84" rx="14" fill="#D8A866" stroke="#13241C" stroke-width="2.6"/><path d="M28 118h184M28 140h184M28 162h184" stroke="#B9874A" stroke-width="1.6" fill="none"/>'
      + '<g transform="translate(118 66) scale(.5)">' + nu(amis[0].id) + '</g><g transform="translate(150 104) scale(.42)">' + nu(amis[1].id) + '</g><g transform="translate(-8 52) scale(.66)">' + nu(f.id) + '</g>'
      + '<g stroke="#13241C" stroke-width="1.6"><circle cx="196" cy="160" r="7" fill="#8E6FA8"/><circle cx="208" cy="156" r="7" fill="#7A5C94"/><circle cx="202" cy="168" r="7" fill="#8E6FA8"/><circle cx="214" cy="167" r="6" fill="#7A5C94"/></g>'
      + '<g fill="#B5853F" stroke="#13241C" stroke-width="1.4"><ellipse cx="38" cy="166" rx="7" ry="5"/><ellipse cx="52" cy="170" rx="6" ry="4.5"/></g></svg></div>'
      + '<div class="vues"><div class="vues__g" role="group" aria-label="Vues du dessin">' + VUES.map(function (v, i) {
        return '<button type="button" data-voir="' + i + '" aria-pressed="' + (i === 0) + '"><svg viewBox="0 0 28 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + v.ico + '</svg>' + v.nom + '</button>';
      }).join('') + '</div><p class="vues__leg" id="vues-leg">' + VUES[0].leg + '</p></div>';
    $('#visuel').addEventListener('click', function (e) {
      var b = e.target.closest('[data-voir]'); if (!b) return;
      var i = +b.getAttribute('data-voir');
      $$('.vue', this).forEach(function (v) { v.classList.toggle('est-active', +v.getAttribute('data-vue') === i); });
      $$('[data-voir]', this).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
      $('#vues-leg').innerHTML = VUES[i].leg;
    });
    var poids = '';
    SC.POIDS.forEach(function (p, i) {
      poids += '<label class="choix choix--poids"><input type="radio" name="poids" value="' + p + '"' + (p === g ? ' checked' : '') + '><span class="choix__in"><b>' + SC.poids(p) + '</b><small>' + ['2 personnes', '3 à 4 personnes', '5 à 6 personnes'][i] + '</small><span class="mono">' + SC.euros(SC.prix(f, p)) + '</span></span></label>';
    });
    $('#achat').innerHTML = '<p class="mono etq">' + esc(SC.LAITS[f.lait].nom + ' · ' + SC.CARACTERES[f.caractere].nom) + '</p>'
      + '<h1 id="fiche-titre">' + esc(f.nom) + '</h1><p class="fiche__type">' + esc(f.type) + '</p><p class="fiche__phrase">' + esc(f.phrase) + '</p>'
      + '<fieldset class="poids"><legend>Quel poids ? <span>Coupé à la main, à 10 g près</span></legend><div class="poids__g">' + poids + '</div></fieldset>'
      + '<div class="fiche__prix"><p class="fiche__total" id="prix" aria-live="polite"></p><p class="mono">Soit ' + SC.euros(f.prixKg) + ' le kilo · Prix TTC</p></div>'
      + '<button type="button" class="btn btn--large" id="ajouter"></button>'
      + '<a class="lien" href="retrait.html?avec=' + f.id + '">L’ajouter à un plateau composé<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>';
    var leve = null;
    function poser(anime) {
      $('#prix').textContent = SC.euros(SC.prix(f, g));
      $('#ajouter').textContent = 'Ajouter ' + SC.poids(g) + ' au panier · ' + SC.euros(SC.prix(f, g));
      var sc = $('.scene--grande');
      sc.setAttribute('data-g', g);
      /* Le poids se voit : la cloche se soulève le temps que la part change de taille. */
      if (anime) { sc.classList.add('est-levee'); clearTimeout(leve); leve = setTimeout(function () { sc.classList.remove('est-levee'); }, 750); }
    }
    $('#achat').addEventListener('change', function (e) { if (e.target.name === 'poids') { g = +e.target.value; poser(true); } });
    $('#ajouter').addEventListener('click', function () { SC.panier.ajouter(f.id, g); SC.dire(f.nom + ', ' + SC.poids(g) + '\u00a0: ajouté au panier.'); SC.panier.presenter($('.vue.est-active .fro') || $('.vue.est-active svg')); });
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
