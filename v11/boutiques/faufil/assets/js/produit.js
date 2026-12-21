/* Faufil : la fiche patron et son calculateur de métrage. */
(function () {
  'use strict';
  var FF = window.FF, $ = FF.$, $$ = FF.$$, esc = FF.esc, NB = '\u00a0';
  document.addEventListener('DOMContentLoaded', function () {
    var q = new URLSearchParams(location.search), p = FF.patron(q.get('p')) || FF.PATRONS[0];
    var etat = { taille: 38, long: false, manches: true, laize: 140, format: 'a4' };
    var nv = FF.NIVEAUX[p.niveau];
    document.title = p.genre + ' ' + p.nom + ', patron de couture PDF · Faufil';
    $('#fil').innerHTML = '<a href="index.html">Accueil</a><span aria-hidden="true">/</span><a href="collection.html">Les patrons</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(p.nom) + '</span>';

    function radios(nom, legende, liste, choisi, cls) {
      var h = '<fieldset class="opt ' + (cls || '') + '"><legend>' + legende + '</legend><div class="opt__choix">';
      liste.forEach(function (x) {
        h += '<label class="puce"><input type="radio" name="' + nom + '" value="' + x[0] + '"' + (String(x[0]) === String(choisi) ? ' checked' : '') + '><span>' + x[1] + '</span></label>';
      });
      return h + '</div></fieldset>';
    }
    var h = '<p class="mono">' + esc(p.genre) + ' · Patron PDF · Tailles 34 à 52</p>'
      + '<h1 id="fiche-titre">' + esc(p.nom) + '</h1>'
      + '<p class="fiche__prix">' + FF.euros(p.prix) + ' <small>Prix TTC, reçu tout de suite</small></p>'
      + '<p class="fiche__txt">' + esc(p.txt) + '</p>'
      + '<form class="calc" id="calc" novalidate><div class="calc__tete"><h2>Calculateur de métrage</h2><p>Trois réponses, et vous savez quoi acheter chez votre marchand de tissu.</p></div>'
      + radios('taille', 'Votre taille', FF.TAILLES.map(function (t) { return [t.t, t.t]; }), etat.taille, 'opt--tailles')
      + radios('long', 'Longueur', [[0, p.axes.long[0]], [1, p.axes.long[1]]], 0)
      + (p.axes.manches ? radios('manches', 'Manches', [[1, p.axes.manches[0]], [0, p.axes.manches[1]]], 1) : '')
      + radios('laize', 'Laize de votre tissu', FF.LAIZES.map(function (l) { return [l, l + ' cm']; }), etat.laize)
      + '<div class="res" id="res"></div><p class="sr" role="status" id="res-dit"></p></form>'
      + radios('format', 'Format du fichier', FF.FORMATS.map(function (f) { return [f.id, f.nom]; }), etat.format, 'opt--format')
      + '<p class="format__txt" id="format-txt" aria-live="polite"></p>'
      + '<button type="button" class="btn btn--large" id="ajouter"></button>'
      + '<p class="fiche__assure">Les trois formats et le livret illustré sont compris. Mises à jour gratuites, à vie, dans votre bibliothèque.</p>';
    $('#achat').innerHTML = h;

    var visuel = $('#visuel'), res = $('#res'), btn = $('#ajouter');

    /* Galerie : trois vues tirées du même dessin. Aucune n'est une photo, chacune le dit. */
    var vue = 'face', motif = 'rayure';
    var VUES = [['face', 'Dessin', 'Dessin technique, vue de face'], ['tissu', 'En tissu', 'Aperçu avec un tissu d’exemple'],
      ['detail', 'Détail', p.type === 'bas' ? 'Vue de détail' + NB + ': ceinture et poches' : 'Vue de détail' + NB + ': encolure et épaules']];
    var MOTIFS = [['rayure', 'Rayure'], ['vichy', 'Vichy'], ['pois', 'Pois']];
    function dessin(v, o, opt) {
      var s = FF.plat(p, o, opt);
      return v === 'detail' ? s.replace(/viewBox="[^"]*"/, 'viewBox="112 22 176 172"') : s;
    }
    function classeVue(v) { return v === 'tissu' ? ' planche--tissu" data-motif="' + motif : v === 'detail' ? ' planche--detail' : ''; }
    function peindreVisuel(c) {
      var lib = VUES.filter(function (x) { return x[0] === vue; })[0][2];
      var h = '<div class="planche t-' + p.teinte + classeVue(vue) + '"><span class="reperes" aria-hidden="true"></span>'
        + '<p class="planche__cart mono">Faufil · ' + esc(p.genre + ' ' + p.nom) + '<br>' + esc(FF.nomVersion(p, c.o)) + '<br>' + lib + '</p>'
        + dessin(vue, c.o, { titre: esc(p.genre + ' ' + p.nom + ', ' + FF.nomVersion(p, c.o) + '. ' + lib) })
        + '<p class="planche__ech mono">Version ' + p.version + ' · ' + c.pieces.length + ' pièces</p></div>'
        + '<div class="vues" role="group" aria-label="Vues du patron">';
      VUES.forEach(function (x) {
        h += '<button type="button" class="vues__btn" data-vue="' + x[0] + '" aria-pressed="' + (x[0] === vue) + '"><span class="vues__vis t-' + p.teinte + classeVue(x[0]) + '">' + dessin(x[0], c.o, {}) + '</span>' + x[1] + '</button>';
      });
      h += '</div>';
      if (vue === 'tissu') {
        h += '<div class="motifs" role="group" aria-label="Tissu d’exemple"><span class="mono">Tissu d’exemple</span>';
        MOTIFS.forEach(function (x) { h += '<button type="button" class="motifs__btn" data-motif="' + x[0] + '" aria-pressed="' + (x[0] === motif) + '"><i aria-hidden="true"></i>' + x[1] + '</button>'; });
        h += '</div>';
      }
      visuel.innerHTML = h;
    }
    visuel.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-vue')) vue = b.getAttribute('data-vue');
      else if (b.hasAttribute('data-motif')) motif = b.getAttribute('data-motif');
      else return;
      peindreVisuel(FF.calcul(p.id, etat));
      var f = visuel.querySelector('[data-' + (b.hasAttribute('data-vue') ? 'vue="' + vue : 'motif="' + motif) + '"]'); if (f) f.focus();
    });

    function peindre() {
      var c = FF.calcul(p.id, etat), d = c.difficulte, f = FF.format(etat.format);
      peindreVisuel(c);
      var m = '';
      c.mercerie.forEach(function (x) { m += '<div><dt>' + esc(x.nom) + '<small>' + esc(x.note) + '</small></dt><dd>' + esc(String(x.q)) + '</dd></div>'; });
      var t = '';
      d.tech.forEach(function (x) { t += '<li>' + esc(x) + '</li>'; });
      res.innerHTML = '<div class="res__m"><p class="mono">Il vous faut</p><p class="res__nb">' + FF.metres(c.metres) + '</p>'
        + '<p class="res__de">de tissu en ' + c.laize + ' cm de laize, pour la taille ' + c.taille.t + ', ' + esc(FF.nomVersion(p, c.o).toLowerCase()) + '.</p></div>'
        + '<figure class="res__plan">' + FF.planDeCoupe(c) + '<figcaption>Plan de coupe : tissu plié en deux, ' + c.plan.poses.length + ' poses. Arrondi aux 5 cm, 3 % de retrait au lavage compris.</figcaption></figure>'
        + '<div class="res__2"><div><h3>Mercerie</h3><dl class="merc">' + m + '</dl></div>'
        + '<div><h3>Difficulté</h3><p class="diff">' + FF.crans(d.crans, 5) + '<b>' + d.nom + '</b><span class="sr">, ' + d.crans + ' sur 5</span></p>'
        + '<p class="diff__h">Comptez environ ' + FF.heures(d.heures) + ' de couture.</p><ul class="tech">' + t + '</ul></div></div>';
      $('#format-txt').textContent = f.txt + ' ' + (f.id === 'a4' ? p.pages + ' pages, calques par taille.' : f.id === 'a0' ? p.planches + (p.planches > 1 ? ' planches A0.' : ' planche A0.') : 'Un fichier calibré, sans marges.');
      $('#res-dit').textContent = 'Il vous faut ' + FF.metres(c.metres) + ' de tissu en ' + c.laize + ' cm de laize. Difficulté : ' + d.nom + ', environ ' + FF.heures(d.heures) + ' de couture.';
      majBouton();
      var pc = '';
      c.pieces.forEach(function (x, i) { pc += '<li>' + FF.piece(x, i + 1) + '<p><b>' + esc(x.nom) + '</b><span class="mono">' + esc(x.q) + '</span></p></li>'; });
      $('#pieces').innerHTML = pc;
      $('#pieces-nb').textContent = c.pieces.length + ' pièces pour cette version';
      $$('#mesures tbody tr').forEach(function (tr) { tr.classList.toggle('est-choisi', +tr.getAttribute('data-t') === c.taille.t); });
    }
    /* Barre d'achat collante sur téléphone : le bouton est loin sous le calculateur. */
    var barre = document.createElement('div');
    barre.className = 'barre-achat';
    barre.innerHTML = '<p><b>' + esc(p.genre + ' ' + p.nom) + '</b><span>Patron PDF, 34 à 52</span></p><button type="button" class="btn"></button>';
    document.body.appendChild(barre);
    var barreBtn = barre.querySelector('button');
    barreBtn.addEventListener('click', function () { btn.click(); });
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { barre.classList.toggle('est-la', !en[0].isIntersecting); }).observe(btn);

    function majBouton() {
      if (FF.biblio.a(p.id)) { btn.textContent = 'Déjà dans votre bibliothèque' + NB + ': l’ouvrir'; btn.className = 'btn btn--large btn--trait'; barreBtn.textContent = 'L’ouvrir'; }
      else if (FF.panier.a(p.id)) { btn.textContent = 'Dans le panier' + NB + ': le voir'; btn.className = 'btn btn--large btn--trait'; barreBtn.textContent = 'Voir le panier'; }
      else { btn.textContent = 'Ajouter le patron au panier · ' + FF.euros(p.prix); btn.className = 'btn btn--large'; barreBtn.textContent = 'Ajouter · ' + FF.euros(p.prix); }
    }
    $('#achat').addEventListener('change', function (e) {
      var i = e.target; if (!i || i.type !== 'radio') return;
      if (i.name === 'taille' || i.name === 'laize') etat[i.name] = +i.value;
      else if (i.name === 'format') etat.format = i.value;
      else etat[i.name] = i.value === '1';
      peindre();
    });
    btn.addEventListener('click', function () {
      if (FF.biblio.a(p.id)) { location.href = 'mes-patrons.html?p=' + p.id; return; }
      if (FF.panier.a(p.id)) { FF.panier.ouvrir(); return; }
      FF.panier.ajouter(p.id, etat.format, { taille: etat.taille, long: etat.long, manches: etat.manches, laize: etat.laize });
      majBouton(); FF.voler($('.planche .plat', visuel), FF.panier.ouvrir);
    });
    document.addEventListener('ff:biblio', majBouton);
    document.addEventListener('ff:panier', majBouton);

    /* Sections sous la fiche. */
    $('#t-details').textContent = p.accroche;
    var ti = ''; p.tissus.forEach(function (x) { ti += '<li>' + esc(x) + '</li>'; });
    $('#tissus').innerHTML = ti;
    $('#maj').innerHTML = '<b>Version ' + p.version + '</b> du ' + esc(p.maj) + '. ' + esc(p.note);
    $('#niveau').innerHTML = FF.crans(nv.crans, 3) + '<b>' + nv.nom + '</b> ' + esc(nv.txt);
    var tb = '';
    FF.TAILLES.forEach(function (t) { tb += '<tr data-t="' + t.t + '"><th scope="row">' + t.t + '</th><td>' + t.p + '</td><td>' + t.ta + '</td><td>' + t.h + '</td></tr>'; });
    $('#mesures tbody').innerHTML = tb;
    var av = $('#avec');
    FF.PATRONS.filter(function (x) { return x.id !== p.id; }).sort(function (a, b) { return (a.type === p.type ? 0 : 1) - (b.type === p.type ? 0 : 1); }).slice(0, 4).forEach(function (x) { av.appendChild(FF.carte(x)); });
    peindre();
    FF.observer(document);
  });
})();
