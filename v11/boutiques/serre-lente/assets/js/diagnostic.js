/* Serre Lente : le diagnostic.
   Cinq questions. Chaque réponse trie réellement les douze plantes (voir SL.juger dans donnees.js),
   le résultat propose trois plantes avec leurs raisons, et tout tient dans l'adresse de la page. */
(function () {
  'use strict';
  var SL = window.SL, $ = SL.$, $$ = SL.$$;

  var QUESTIONS = [
    { cle: 'l', titre: 'Quelle lumière reçoit la pièce&nbsp;?', aide: 'À midi, tendez la main là où ira la plante. Plus l’ombre de votre main est nette, plus il y a de lumière.', liste: SL.LUMIERES, picto: function (o) { return 'lum-' + o.n; }, court: 'Lumière' },
    { cle: 'e', titre: 'À quel rythme voulez-vous arroser&nbsp;?', aide: 'Soyez honnête&nbsp;: la plupart des plantes meurent d’un arrosoir trop zélé ou trop oublié.', liste: SL.EAUX, picto: function () { return 'goutte'; }, court: 'Arrosage', trois: true },
    { cle: 'f', titre: 'Qui partage la pièce avec elle&nbsp;?', aide: 'Cochez tout ce qui s’applique. Si personne ne risque de mâchonner une feuille, ne cochez rien et continuez.', liste: SL.FOYER, picto: function () { return 'patte'; }, court: 'Foyer', multiple: true, trois: true },
    { cle: 'p', titre: 'Où comptez-vous la poser&nbsp;?', aide: 'La place disponible décide de la taille adulte de la plante.', liste: SL.PLACES, picto: function (o) { return o.id; }, court: 'Place', trois: true },
    { cle: 'n', titre: 'Et vous, quel jardinier êtes-vous&nbsp;?', aide: 'Aucune mauvaise réponse&nbsp;: il y a des plantes pour chacun.', liste: SL.NIVEAUX, picto: function () { return 'feuille'; }, court: 'Niveau', trois: true }
  ];
  var rep = { l: '', e: '', f: null, p: '', n: '' };
  var etape = 0, vue = 'question';
  var form = $('#diag-form'), zone = $('#question'), err = $('#diag-err'), prec = $('#precedent'), suiv = $('#suivant');
  var diag = $('#diag'), res = $('#resultat');

  /* ---------- Adresse ---------- */
  function lireAdresse() {
    var q = SL.params();
    QUESTIONS.forEach(function (Q) {
      if (Q.multiple) {
        if (q.f === undefined) return;
        rep.f = q.f.split('-').filter(function (x) { return !!SL.de(SL.FOYER, x); });
      } else if (q[Q.cle] && SL.de(Q.liste, q[Q.cle])) rep[Q.cle] = q[Q.cle];
    });
  }
  function adresse() {
    var p = [];
    if (rep.l) p.push('l=' + rep.l);
    if (rep.e) p.push('e=' + rep.e);
    if (rep.f) p.push('f=' + (rep.f.length ? rep.f.join('-') : 'aucun'));
    if (rep.p) p.push('p=' + rep.p);
    if (rep.n) p.push('n=' + rep.n);
    return p.length ? '?' + p.join('&') : '';
  }
  function ecrireAdresse() { try { history.replaceState(null, '', location.pathname + adresse()); } catch (e) { /* ouvert en fichier local */ } }
  function repondu(Q) { return Q.multiple ? rep.f !== null : !!rep[Q.cle]; }
  function complet() { return QUESTIONS.every(repondu); }
  function reponses() { return { l: rep.l, e: rep.e, f: rep.f || [], p: rep.p, n: rep.n }; }

  /* ---------- L'herbier : les douze plantes, triées en direct ---------- */
  var herbier = $('#herbier');
  SL.PLANTES.forEach(function (p) {
    herbier.insertAdjacentHTML('beforeend', '<li data-id="' + p.id + '">' + SL.dessin(p.id) + '<span class="sr"></span></li>');
  });
  function peindreHerbier() {
    var r = reponses(), n = 0;
    $$('li', herbier).forEach(function (li) {
      var p = SL.plante(li.getAttribute('data-id')), ok = SL.convient(p, r);
      if (ok) n++;
      li.classList.toggle('est-ecartee', !ok);
      $('.sr', li).textContent = p.nom + (ok ? ', convient' : ', écartée');
    });
    $('#herbier-n').innerHTML = n + '<small>' + (n > 1 ? 'plantes conviennent' : 'plante convient') + ' sur 12</small>';
    $('#herbier-note').innerHTML = n === 12 ? 'Toutes les plantes sont encore en lice. Répondez, la serre se trie.'
      : n === 0 ? 'Aucune ne coche toutes les cases. Nous vous proposerons les compromis les plus légers.'
      : 'Les plantes estompées ne conviendraient pas à vos réponses.';
  }

  /* ---------- Une question ---------- */
  function peindreQuestion(focus) {
    var Q = QUESTIONS[etape], type = Q.multiple ? 'checkbox' : 'radio';
    var h = '<fieldset class="question"><legend tabindex="-1" id="q-titre">' + Q.titre + '</legend><p class="question__aide" id="q-aide">' + Q.aide + '</p>'
      + '<div class="choix' + (Q.trois ? ' choix--3' : '') + '">';
    Q.liste.forEach(function (o) {
      var coche = Q.multiple ? (rep.f || []).indexOf(o.id) >= 0 : rep[Q.cle] === o.id;
      h += '<div class="option"><input type="' + type + '" name="' + Q.cle + '" id="o-' + o.id + '" value="' + o.id + '"' + (coche ? ' checked' : '') + ' aria-describedby="q-aide">'
        + '<label for="o-' + o.id + '">' + SL.picto(Q.picto(o)) + '<b>' + o.nom + '</b><small>' + o.detail + '</small></label></div>';
    });
    zone.innerHTML = h + '</div></fieldset>';
    $$('#avance li').forEach(function (li, i) { li.className = i < etape ? 'est-fait' : i === etape ? 'est-la' : ''; });
    $('#avance-txt').textContent = 'Question ' + (etape + 1) + ' sur ' + QUESTIONS.length;
    prec.hidden = etape === 0;
    suiv.firstChild.nodeValue = etape === QUESTIONS.length - 1 ? 'Voir mes trois plantes' : (Q.multiple && !(rep.f && rep.f.length) ? 'Personne, continuer' : 'Continuer');
    err.hidden = true;
    if (focus) $('#q-titre').focus();
  }
  function saisir() {
    var Q = QUESTIONS[etape], coches = $$('input:checked', zone).map(function (i) { return i.value; });
    if (Q.multiple) rep.f = coches; else if (coches.length) rep[Q.cle] = coches[0];
  }
  zone.addEventListener('change', function () {
    var Q = QUESTIONS[etape], coches = $$('input:checked', zone).map(function (i) { return i.value; });
    if (Q.multiple) { rep.f = coches; suiv.firstChild.nodeValue = coches.length ? 'Continuer' : 'Personne, continuer'; }
    else rep[Q.cle] = coches[0] || '';
    err.hidden = true;
    peindreHerbier(); ecrireAdresse();
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    saisir();
    if (!repondu(QUESTIONS[etape])) { err.hidden = false; var premier = $('input', zone); if (premier) premier.focus(); return; }
    ecrireAdresse(); peindreHerbier();
    if (etape < QUESTIONS.length - 1 && !(complet() && retour)) { etape++; peindreQuestion(true); }
    else if (complet()) montrerResultat(true);
    else { etape = QUESTIONS.findIndex(function (Q) { return !repondu(Q); }); peindreQuestion(true); }
  });
  prec.addEventListener('click', function () { saisir(); if (etape > 0) { etape--; peindreQuestion(true); } });
  var retour = false; /* vrai quand on revient modifier une seule réponse depuis le résultat */

  /* ---------- Le résultat ---------- */
  function montrerResultat(focus) {
    vue = 'resultat'; retour = false;
    var r = reponses(), c = SL.conseiller(r), n = c.parfaites;
    diag.hidden = true; res.hidden = false;
    $('#res-titre').innerHTML = n >= 3 ? 'Trois plantes se plairont <em>chez vous.</em>' : n === 2 ? 'Deux plantes cochent tout, <em>une troisième s’en approche.</em>' : n === 1 ? 'Une plante coche tout, <em>deux autres s’en approchent.</em>' : 'Aucune ne coche tout. <em>Voici les plus proches.</em>';
    $('#res-chapo').innerHTML = n >= 3 ? (n > 3 ? n + ' plantes de la serre conviennent à vos réponses. Voici les trois qui s’y accordent le mieux.' : 'Elles conviennent toutes les trois à vos cinq réponses, sans réserve.')
      : 'Votre pièce est exigeante. Quand une plante demande un compromis, il est écrit sous son nom. Nous ne transigeons jamais sur la sécurité des animaux et des enfants.';
    /* rappel des réponses, chacune modifiable */
    var h = '<span class="recap__nom" id="recap-nom">Vos réponses</span>';
    QUESTIONS.forEach(function (Q, i) {
      var txt = Q.multiple ? (r.f.length ? SL.liste(r.f.map(function (x) { return SL.de(SL.FOYER, x).nom.toLowerCase(); })) : 'Ni animal ni enfant') : SL.de(Q.liste, rep[Q.cle]).nom;
      h += '<button type="button" class="puce" data-modifier="' + i + '" aria-label="' + Q.court + '&nbsp;: ' + txt + '. Modifier cette réponse">' + txt.charAt(0).toUpperCase() + txt.slice(1) + '<small>Modifier</small></button>';
    });
    $('#recap').innerHTML = h;
    var trio = $('#trio'); trio.innerHTML = '';
    c.trois.forEach(function (x, i) {
      var p = x.p, j = x.j, href = 'produit.html?p=' + p.id, pot = p.pots[r.p === 'sol' ? 2 : r.p === 'meuble' ? 1 : 0] ? (r.p === 'sol' ? 2 : r.p === 'meuble' ? 1 : 0) : 0;
      var art = document.createElement('article');
      art.className = 'reco'; art.style.setProperty('--i', i);
      var rs = '';
      j.raisons.forEach(function (t) { rs += '<li>' + SL.picto('coche') + '<span>' + t + '</span></li>'; });
      var ec = '';
      if (j.ecarts.length) ec = '<div class="reserve"><b>' + ['Un compromis', 'Deux compromis', 'Trois compromis', 'Plusieurs compromis'][Math.min(3, j.ecarts.length - 1)] + '</b>' + j.ecarts.join(' ') + '</div>';
      art.innerHTML = '<a class="reco__visuel cadre" href="' + href + '" aria-label="' + p.nom + ', voir la fiche"><span class="etq cadre__num reco__rang">' + (j.ecarts.length ? 'À un détail près' : 'Choix n° ' + (i + 1)) + '</span>' + SL.dessin(p.id) + '</a>'
        + '<h3><a href="' + href + '">' + p.nom + '</a></h3><p class="latin">' + p.latin + '</p>'
        + '<ul class="raisons" aria-label="Pourquoi elle vous convient">' + rs + '</ul>' + ec
        + '<div class="reco__bas"><button type="button" class="btn btn--large" data-ajouter="' + p.id + '" data-pot="' + pot + '">Ajouter, ' + SL.euros(p.pots[pot].prix) + '</button>'
        + '<a class="lien" href="' + href + '&amp;pot=' + pot + '">Voir sa fiche d’entretien' + SL.picto('fleche') + '</a></div>';
      trio.appendChild(art);
    });
    ecrireAdresse();
    if (focus) { $('#res-titre').focus(); window.scrollTo(0, Math.max(0, res.getBoundingClientRect().top + window.pageYOffset - 120)); }
  }
  res.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-modifier')) {
      etape = +b.getAttribute('data-modifier'); vue = 'question'; retour = true;
      res.hidden = true; diag.hidden = false; peindreHerbier(); peindreQuestion(true);
      suiv.firstChild.nodeValue = 'Mettre à jour mes plantes';
      return;
    }
    if (b.hasAttribute('data-ajouter')) {
      var p = SL.plante(b.getAttribute('data-ajouter'));
      SL.panier.ajouter(p.id, +b.getAttribute('data-pot'));
      SL.dire(p.nom + ' ajoutée au panier.');
      SL.panier.ouvrir();
    }
  });
  $('#recommencer').addEventListener('click', function () {
    rep = { l: '', e: '', f: null, p: '', n: '' }; etape = 0; vue = 'question'; retour = false;
    res.hidden = true; diag.hidden = false; $('#lien-champ').hidden = true;
    ecrireAdresse(); peindreHerbier(); peindreQuestion(true);
  });
  $('#copier').addEventListener('click', function () {
    var url = location.href.split('?')[0].split('#')[0] + adresse(), champ = $('#lien-champ');
    function secours() { champ.hidden = false; champ.value = url; champ.focus(); champ.select(); SL.dire('Le lien est sélectionné, copiez-le.'); }
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(function () { SL.dire('Lien copié.'); }, secours);
      else secours();
    } catch (e) { secours(); }
  });

  /* ---------- Mise en route ---------- */
  lireAdresse();
  peindreHerbier();
  if (complet()) montrerResultat(false);
  else {
    var i = 0;
    while (i < QUESTIONS.length - 1 && repondu(QUESTIONS[i])) i++;
    etape = i; peindreQuestion(false);
  }
})();
