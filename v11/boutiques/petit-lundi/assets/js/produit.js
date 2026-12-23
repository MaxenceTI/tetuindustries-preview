/* Petit Lundi : la fiche.
   Couleur qui recolore le dessin, tailles en boutons (épuisées barrées, dernières pièces signalées),
   guide de taille par l'âge et la stature qui se reporte sur le sélecteur, alerte « Prévenez-moi »,
   étiquette d'entretien et tableau de mesures relié au schéma. */
(function () {
  'use strict';
  var PL = window.PL, $ = PL.$, $$ = PL.$$, esc = PL.esc;

  /* ---------- Quel vêtement ? ---------- */
  var q = {};
  location.search.replace(/^\?/, '').split('&').forEach(function (kv) {
    var x = kv.split('='); if (x[0]) q[decodeURIComponent(x[0])] = decodeURIComponent(x[1] || '');
  });
  var prod = PL.produit(q.p) || PL.produit('salopette-cabane');
  var etat = {
    c: prod.couleurs.indexOf(q.c) >= 0 ? q.c : prod.couleurs[0],
    t: PL.tailleDe(prod, q.t) ? q.t : '',
    conseil: '', dessus: ''
  };
  var fiche = $('#fiche'), zVis = $('#visuel'), zAchat = $('#achat');
  var typeNom = '';
  PL.TYPES.forEach(function (t) { if (t.id === prod.type) typeNom = t.nom; });
  document.title = prod.nom + ', ' + prod.genre.toLowerCase() + ' enfant ' + PL.etendue(prod).toLowerCase() + ' | Petit Lundi';
  $('#fil').innerHTML = '<a href="index.html">Accueil</a><span aria-hidden="true">/</span><a href="collection.html">Le vestiaire</a><span aria-hidden="true">/</span>'
    + '<a href="collection.html?type=' + prod.type + '">' + typeNom + '</a><span aria-hidden="true">/</span><span aria-current="page">' + esc(prod.nom) + '</span>';

  /* ---------- Colonne du dessin ---------- */
  /* Quatre vues, toutes tirées du même dessin, chacune légendée pour ce qu'elle est */
  var CADRE = { tee: '45 0 150 140', sweat: '45 0 150 140', salopette: '50 0 140 130', pantalon: '45 0 150 130', pyjama: '45 0 150 140',
    dorsbien: '45 0 150 140', veste: '45 0 150 140', gilet: '45 0 150 140', bonnet: '40 30 160 160' };
  var VUES = [
    { id: 'plat', nom: 'À plat', leg: 'Dessin à plat, de face' },
    { id: 'detail', nom: 'Détail', leg: 'Vue de détail, dessin agrandi' },
    { id: 'etendoir', nom: 'Étendoir', leg: 'Mise en situation\u00a0: sur l’étendoir' },
    { id: 'couleurs', nom: 'Couleurs', leg: 'Les ' + prod.couleurs.length + ' couleurs de la pièce' }
  ];
  /* La Cour a aussi sa photo portée, la même qu'à l'accueil : premier visuel quand la couleur est la moutarde. */
  var PHOTO = prod.id === 'veste-cour' ? 'moutarde' : '';
  if (PHOTO) VUES.splice(1, 0, { id: 'porte', nom: 'Portée', leg: 'Photo : La Cour en moutarde, de dos, coudières tomate' });
  function photo(sizes) {
    return '<picture><source type="image/avif" srcset="assets/img/veste-moutarde-480.avif 480w, assets/img/veste-moutarde-800.avif 800w" sizes="' + sizes + '">'
      + '<img src="assets/img/veste-moutarde-800.webp" srcset="assets/img/veste-moutarde-480.webp 480w, assets/img/veste-moutarde-800.webp 800w" sizes="' + sizes + '" width="800" height="1200" alt="" decoding="async"></picture>';
  }
  var vue0 = PHOTO && etat.c === PHOTO ? 'porte' : 'plat';
  function scene(v, vignette) {
    if (v === 'porte') return photo(vignette ? '120px' : '(max-width: 980px) 92vw, 620px');
    if (v === 'detail') return PL.vetement(prod, { cls: 'vet--detail' }).replace('viewBox="0 0 240 260"', 'viewBox="' + (CADRE[prod.dessin] || '40 0 160 150') + '"');
    if (v === 'etendoir') return '<svg class="corde__fil" viewBox="0 0 600 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 6Q300 58 600 10" vector-effect="non-scaling-stroke"/></svg><div class="pendu">' + PL.vetement(prod) + '</div>';
    if (v === 'couleurs') return '<ul class="nuancier">' + prod.couleurs.map(function (c) { return '<li style="' + PL.styleCouleur(c) + '">' + PL.vetement(prod) + '<span>' + esc(PL.couleur(c).nom) + '</span></li>'; }).join('') + '</ul>';
    return '<span class="forme forme--' + prod.forme + '"></span>' + PL.vetement(prod);
  }
  var d0 = VUES.filter(function (x) { return x.id === vue0; })[0];
  zVis.innerHTML = '<div class="visuel visuel--' + vue0 + '" id="vis" role="img" aria-label="' + esc(prod.genre + ' ' + prod.nom) + ', ' + esc(d0.leg.charAt(0).toLowerCase() + d0.leg.slice(1)) + '"><div class="visuel__scene" id="vis-scene">' + scene(vue0) + '</div>'
    + '<p class="etq" id="vis-etq"></p><p class="visuel__ref">' + esc(prod.genre) + '</p></div>'
    + '<p class="visuel__leg" id="vis-leg">' + d0.leg + '</p>'
    + '<div class="vues' + (VUES.length > 4 ? ' vues--5' : '') + '" role="group" aria-label="Vues de la pièce">' + VUES.map(function (v) {
      return '<button type="button" class="vues__btn" data-vue="' + v.id + '" aria-pressed="' + (v.id === vue0) + '"><span class="vues__vis vues__vis--' + v.id + '" aria-hidden="true">' + scene(v.id === 'couleurs' ? 'plat' : v.id, true) + '</span>' + v.nom + '</button>';
    }).join('') + '</div>'
    + '<ul class="points">' + prod.points.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';

  /* ---------- Colonne d'achat ---------- */
  var large = prod.bonnet ? ' tailles-g--large' : '';
  var h = '<div class="fiche__tete"><p class="fiche__genre">' + esc(prod.genre) + ', ' + PL.etendue(prod).toLowerCase() + '</p>'
    + '<h1 id="fiche-titre">' + esc(prod.nom) + '</h1>'
    + '<p class="fiche__ligne"><span class="fiche__prix">' + PL.euros(prod.prix) + '</span><span class="fiche__ttc">TTC, échange de taille gratuit</span></p></div>'
    + '<p class="fiche__accroche">' + esc(prod.accroche) + '</p>';
  h += '<fieldset class="choix"><legend>Couleur : <b id="nom-couleur"></b></legend><div class="couleurs">';
  prod.couleurs.forEach(function (c) {
    h += '<label class="couleur"><input type="radio" name="couleur" value="' + c + '"' + (c === etat.c ? ' checked' : '') + '>'
      + '<span class="couleur__rond" style="--past:' + PL.couleur(c).c + '"></span><span class="couleur__nom">' + esc(PL.couleur(c).nom) + '</span></label>';
  });
  h += '</div></fieldset>';
  h += '<fieldset class="choix" id="choix-taille"><legend>Taille : <b id="nom-taille"></b> <small id="cm-taille"></small></legend><div class="tailles-g' + large + '" id="tailles">';
  prod.tailles.forEach(function (t) {
    h += '<label class="taille" data-t="' + t.id + '"><input type="radio" name="taille" value="' + t.id + '"' + (t.id === etat.t ? ' checked' : '') + '>'
      + '<span class="taille__b"><span class="taille__nom">' + esc(t.nom) + '</span><span class="taille__cm">' + t.min + ' à ' + t.max + '</span></span></label>';
  });
  h += '</div><p class="legende"><span><i class="l-ep" aria-hidden="true"></i>Barrée : épuisée, alerte possible</span><span><i class="l-fa" aria-hidden="true"></i>Point : dernières pièces</span><span>Sous chaque taille, la stature en cm</span></p></fieldset>';
  h += '<section class="guide" id="guide" aria-labelledby="guide-titre"><h2 id="guide-titre">Quelle taille lui prendre ?</h2>'
    + '<p>Donnez son âge, et sa stature si vous la connaissez. Nous conseillons une taille et vous disons jusqu’où elle ira.</p>'
    + '<div class="guide__qui" id="guide-qui" role="group" aria-label="Enfant" hidden></div>'
    + '<form class="guide__form" id="guide-form" novalidate>'
    + '<div class="champ"><label for="g-age">Son âge</label><select id="g-age"></select></div>'
    + '<div class="champ"><label for="g-cm">Sa stature <span>(si vous l’avez)</span></label><div class="cm"><input type="text" id="g-cm" inputmode="numeric" maxlength="3" autocomplete="off"><span aria-hidden="true">cm</span></div></div>'
    + '<button type="submit" class="btn btn--encre">Conseiller</button>'
    + '<p class="champ__err" id="g-err" role="alert" hidden></p></form>'
    + '<div id="guide-res" aria-live="polite"></div>'
    + '<div class="guide__bas"><a class="lien" href="#mesures">Voir le tableau de mesures</a></div></section>';
  h += '<div class="action"><p class="stock" id="stock" role="status"></p>'
    + '<button type="button" class="btn btn--large" id="ajouter"></button>'
    + '<form class="prevenir" id="prevenir" novalidate hidden></form></div>';
  h += '<a class="astuce" href="lot.html?p=' + prod.id + '"><span class="astuce__pc" aria-hidden="true">−15 %</span><span><b>Moins cher à plusieurs</b><span>3\u00a0pièces : 10 % de remise. 5\u00a0pièces : 15 %. Une taille par pièce.</span></span>'
    + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>';
  h += '<ul class="gages"><li><b>Livraison sous 2 à 4\u00a0jours ouvrés</b>Offerte dès 60 € d’achat, 4,90 € en dessous. <a href="livraison-retours.html">Livraison et retours</a></li>'
    + '<li><b>Échange de taille gratuit pendant 30\u00a0jours</b>Étiquette de retour comprise, tant que le vêtement n’a été ni porté ni lavé.</li>'
    + '<li><b>' + esc(prod.matiere) + '</b>Entretien détaillé sur l’étiquette, plus bas.</li></ul>';
  zAchat.innerHTML = h;

  var vis = $('#vis'), zStock = $('#stock'), bAjout = $('#ajouter'), fPrev = $('#prevenir');
  var vueActive = vue0;
  function montrerVue(v) {
    var d = VUES.filter(function (x) { return x.id === v; })[0]; if (!d) return;
    vueActive = v;
    $('#vis-scene').innerHTML = scene(v);
    vis.className = 'visuel visuel--' + v;
    $('#vis-leg').textContent = d.leg;
    vis.setAttribute('aria-label', prod.genre + ' ' + prod.nom + ', ' + d.leg.charAt(0).toLowerCase() + d.leg.slice(1));
    $$('[data-vue]', zVis).forEach(function (x) { x.setAttribute('aria-pressed', String(x.getAttribute('data-vue') === v)); });
  }
  zVis.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vue]'); if (!b) return;
    montrerVue(b.getAttribute('data-vue'));
  });
  function taille() { return etat.t ? PL.tailleDe(prod, etat.t) : null; }
  function le(t) { return prod.bonnet ? 'la taille ' + t.nom : 'le ' + t.nom; }
  function Le(t) { return prod.bonnet ? 'La taille ' + t.nom : 'Le ' + t.nom; }

  /* ---------- Peindre l'état ---------- */
  function peindreCouleur(anime) {
    fiche.setAttribute('style', PL.styleCouleur(etat.c));
    $('#nom-couleur').textContent = PL.couleur(etat.c).nom;
    $('#vis-etq').textContent = PL.couleur(etat.c).nom;
    if (anime && !PL.calme) { vis.classList.remove('est-change'); void vis.offsetWidth; vis.classList.add('est-change'); }
    $$('.taille', zAchat).forEach(function (l) {
      var tid = l.getAttribute('data-t'), n = PL.stock(prod.id, etat.c, tid), t = PL.tailleDe(prod, tid);
      l.classList.toggle('taille--epuise', n === 0);
      l.classList.toggle('taille--faible', n > 0 && n <= 3);
      $('input', l).setAttribute('aria-label', t.nom + ', ' + t.min + ' à ' + t.max + ' centimètres' + (n === 0 ? ', épuisée dans cette couleur' : n <= 3 ? ', dernières pièces' : '')
        + (tid === etat.conseil ? ', taille conseillée' : ''));
    });
  }
  function peindreTaille() {
    var t = taille();
    $('#nom-taille').textContent = t ? t.nom : 'à choisir';
    $('#cm-taille').textContent = t ? (prod.bonnet ? 'tour de tête ' + t.tete + '\u00a0cm' : 'stature ' + t.min + ' à ' + t.max + '\u00a0cm') : '';
    $$('.taille', zAchat).forEach(function (l) {
      var tid = l.getAttribute('data-t'), flag = $('.taille__flag', l);
      l.classList.toggle('taille--conseil', tid === etat.conseil);
      if (tid === etat.conseil && !flag) l.insertAdjacentHTML('beforeend', '<span class="taille__flag" aria-hidden="true">Conseillée</span>');
      if (tid !== etat.conseil && flag) flag.parentNode.removeChild(flag);
    });
    $$('#table tbody tr').forEach(function (tr) { tr.classList.toggle('est-conseil', tr.getAttribute('data-t') === etat.conseil); });
  }
  function peindreAction() {
    var t = taille(), k = PL.couleur(etat.c);
    fPrev.hidden = true; bAjout.hidden = false;
    bAjout.removeAttribute('aria-disabled');
    if (!t) {
      zStock.className = 'stock stock--choisir';
      zStock.textContent = 'Choisissez une taille, ou laissez-vous conseiller ci-dessus.';
      bAjout.textContent = 'Ajouter au panier, ' + PL.euros(prod.prix);
      return;
    }
    var n = PL.stock(prod.id, etat.c, t.id);
    if (n === 0) {
      zStock.className = 'stock stock--epuise';
      zStock.textContent = Le(t) + ' est épuisé' + (prod.bonnet ? 'e' : '') + ' en ' + k.nom + '.';
      bAjout.hidden = true;
      var autres = prod.couleurs.filter(function (c) { return PL.stock(prod.id, c, t.id) > 0; });
      var hp = '<h3>Prévenez-moi quand ' + esc(le(t)) + ' revient</h3>'
        + '<p>Laissez votre adresse : nous vous écrivons une seule fois, le jour du retour en ' + esc(k.nom) + '.</p>'
        + '<div class="prevenir__ligne"><div class="champ"><label for="pv-mail">Votre adresse e-mail</label><input type="email" id="pv-mail" autocomplete="email" inputmode="email"></div>'
        + '<button type="submit" class="btn btn--encre">Prévenez-moi</button></div><p class="champ__err" role="alert" hidden></p>';
      if (autres.length) {
        hp += '<p>En stock en ' + esc(t.nom) + ' dans une autre couleur :</p><div class="puces">';
        autres.forEach(function (c) { hp += '<button type="button" class="puce" data-autre="' + c + '" style="--past:' + PL.couleur(c).c + '"><i aria-hidden="true"></i>' + esc(PL.couleur(c).nom) + '</button>'; });
        hp += '</div>';
      }
      fPrev.innerHTML = hp; fPrev.hidden = false;
      return;
    }
    zStock.className = 'stock' + (n <= 3 ? ' stock--faible' : '');
    zStock.textContent = n <= 3 ? (n === 1 ? 'Dernière pièce' : 'Plus que ' + n + '\u00a0pièces') + ' en ' + t.nom + ', ' + k.nom + '.' : 'En stock en ' + t.nom + ', ' + k.nom + '. Expédié sous 24 heures.';
    bAjout.textContent = 'Ajouter au panier, ' + PL.euros(prod.prix);
  }
  function adresse() {
    try { history.replaceState(null, '', location.pathname + '?p=' + prod.id + '&c=' + etat.c + (etat.t ? '&t=' + etat.t : '')); } catch (e) { /* fichier local */ }
  }
  function choisirTaille(tid, focus) {
    etat.t = tid;
    var inp = $('.taille[data-t="' + tid + '"] input', zAchat);
    if (inp) { inp.checked = true; if (focus) inp.focus(); }
    peindreTaille(); peindreAction(); adresse();
  }

  zAchat.addEventListener('change', function (e) {
    if (e.target.name === 'couleur') {
      etat.c = e.target.value;
      /* la photo ne montre que la moutarde : une autre couleur ramène au dessin, qui se recolore */
      if (vueActive === 'porte' && etat.c !== PHOTO) montrerVue('plat');
      peindreCouleur(true); peindreAction(); adresse();
    }
    if (e.target.name === 'taille') { choisirTaille(e.target.value); }
  });
  bAjout.addEventListener('click', function () {
    var t = taille();
    if (!t) {
      zStock.textContent = 'Il manque la taille : choisissez-la dans la grille.';
      var premier = $('.taille input', zAchat); if (premier) premier.focus();
      $('#choix-taille').scrollIntoView({ block: 'center', behavior: PL.calme ? 'auto' : 'smooth' });
      return;
    }
    PL.panier.ajouterPiece(prod.id, etat.c, t.id);
    PL.panier.voler($('#vis-scene .vet', zVis) || $('#vis-scene', zVis));
  });
  fPrev.addEventListener('submit', function (e) {
    e.preventDefault();
    var m = $('#pv-mail', fPrev); if (!m) return; /* formulaire deja remplace par le message de confirmation */
    var err = $('.champ__err', fPrev), v = m.value.trim(), t = taille();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) { err.textContent = 'Cette adresse semble incomplète : il manque peut-être le @ ou le point.'; err.hidden = false; m.focus(); return; }
    fPrev.innerHTML = '<p class="prevenir__ok" role="status" tabindex="-1"><span>C’est noté. Nous écrirons à <b>' + esc(v) + '</b> dès le retour ' + (prod.bonnet ? 'de la taille ' : 'du ') + esc(t.nom) + ' en ' + esc(PL.couleur(etat.c).nom) + '.</span></p>';
    $('.prevenir__ok', fPrev).focus();
  });
  fPrev.addEventListener('click', function (e) {
    var b = e.target.closest('[data-autre]'); if (!b) return;
    etat.c = b.getAttribute('data-autre');
    var r = $('input[name="couleur"][value="' + etat.c + '"]', zAchat); if (r) r.checked = true;
    if (vueActive === 'porte' && etat.c !== PHOTO) montrerVue('plat');
    peindreCouleur(true); peindreAction(); adresse();
    bAjout.focus();
  });

  /* ---------- Le guide de taille ---------- */
  var gAge = $('#g-age'), gCm = $('#g-cm'), gErr = $('#g-err'), gRes = $('#guide-res'), gQui = $('#guide-qui');
  function remplirGuide() {
    var e = PL.enfants.actif(), l = PL.enfants.liste(), i = PL.enfants.rang();
    gAge.innerHTML = PL.optionsAges(e ? e.age : '');
    gCm.value = e && e.stature ? e.stature : '';
    gQui.hidden = l.length < 2;
    gQui.innerHTML = l.map(function (x, k) { return '<button type="button" class="puce" data-enfant="' + k + '" aria-pressed="' + (k === i) + '">' + esc(PL.nomEnfant(x, k)) + '</button>'; }).join('');
  }
  function conseiller(garder, reporter) {
    var saisie = gCm.value.trim(), s = PL.lireStature(saisie);
    gErr.hidden = true;
    if (!gAge.value) { gErr.textContent = 'Indiquez son âge pour commencer.'; gErr.hidden = false; gAge.focus(); return; }
    if (saisie && !s) { gErr.textContent = 'La stature se donne en centimètres, entre 40 et 160. Laissez vide si vous ne la connaissez pas.'; gErr.hidden = false; gCm.focus(); return; }
    var e = PL.enfants.actif(), i = PL.enfants.rang();
    if (garder) PL.enfants.poser(i, { nom: e ? e.nom : '', age: gAge.value, stature: s });
    var r = PL.conseil(prod, gAge.value, s), d = PL.direConseil(r, e && e.nom);
    etat.conseil = ''; etat.dessus = '';
    if (r.cas === 'grand' || r.cas === 'petit') {
      var t0 = r.cas === 'grand' ? r.tailleMax : r.taille;
      gRes.innerHTML = '<div class="reco"><div class="reco__haut"><p class="reco__taille"><span><small>' + (r.cas === 'grand' ? 'Plus grande taille' : 'Plus petite taille') + '</small>' + esc(t0.court) + '</span></p>'
        + '<p class="reco__txt">' + d.txt + '</p></div>'
        + (r.cas === 'petit' ? '<div class="reco__actions"><button type="button" class="btn btn--encre btn--petit" data-prendre="' + t0.id + '">Choisir ' + esc(le(t0)) + '</button></div>' : '') + '</div>';
      peindreCouleur(false); peindreTaille();
      return;
    }
    var t = r.taille;
    etat.conseil = t.id; etat.dessus = r.tailleDessus ? r.tailleDessus.id : '';
    var base = t.min - 1, pos = Math.max(3, Math.min(97, (r.s - base) / (t.max - base) * 100));
    var n = PL.stock(prod.id, etat.c, t.id);
    var hr = '<div class="reco"><div class="reco__haut"><p class="reco__taille"><span><small>Taille conseillée</small>' + esc(t.court) + '</span></p>'
      + '<p class="reco__txt">' + d.txt + '</p></div>'
      + '<div class="jauge" style="--pos:' + pos.toFixed(1) + '%;--dec:' + (pos < 16 ? '-14%' : pos > 84 ? '-86%' : '-50%') + '" aria-hidden="true">'
      + '<div class="jauge__piste"></div><div class="jauge__rep"><span>' + r.s + '\u00a0cm' + (r.estime ? ' env.' : '') + '</span></div>'
      + '<div class="jauge__bornes"><span>' + t.min + '\u00a0cm</span><span>' + esc(t.nom) + '</span><span>' + t.max + '\u00a0cm</span></div></div>'
      + '<div class="reco__actions"><button type="button" class="btn btn--encre btn--petit" data-prendre="' + t.id + '">Choisir ' + esc(le(t)) + '</button>'
      + (r.tailleDessus ? '<button type="button" class="btn btn--trait btn--petit" data-prendre="' + r.tailleDessus.id + '">' + esc(Le(r.tailleDessus)) + ', pour durer</button>' : '') + '</div>'
      + (n === 0 ? '<p class="reco__durer"><b>' + esc(Le(t)) + ' est épuisé' + (prod.bonnet ? 'e' : '') + ' en ' + esc(PL.couleur(etat.c).nom) + '.</b> Choisissez-' + (prod.bonnet ? 'la' : 'le') + ' pour être prévenu de son retour, ou pour voir les couleurs disponibles.</p>' : '')
      + (d.durer ? '<p class="reco__durer">' + d.durer + '</p>' : '') + '<p class="regle">' + PL.REGLE + '</p></div>';
    gRes.innerHTML = hr;
    peindreCouleur(false);
    if (reporter) choisirTaille(t.id, false); else peindreTaille();
  }
  $('#guide-form').addEventListener('submit', function (e) { e.preventDefault(); conseiller(true, true); remplirGuideQui(); });
  function remplirGuideQui() {
    var l = PL.enfants.liste(), i = PL.enfants.rang();
    gQui.hidden = l.length < 2;
    gQui.innerHTML = l.map(function (x, k) { return '<button type="button" class="puce" data-enfant="' + k + '" aria-pressed="' + (k === i) + '">' + esc(PL.nomEnfant(x, k)) + '</button>'; }).join('');
  }
  gQui.addEventListener('click', function (e) {
    var b = e.target.closest('[data-enfant]'); if (!b) return;
    PL.enfants.choisir(+b.getAttribute('data-enfant'));
    remplirGuide(); conseiller(false, true);
    var actif = $('[aria-pressed="true"]', gQui); if (actif) actif.focus();
  });
  gRes.addEventListener('click', function (e) {
    var b = e.target.closest('[data-prendre]'); if (!b) return;
    choisirTaille(b.getAttribute('data-prendre'), true);
    PL.dire(Le(taille()) + ' est sélectionné' + (prod.bonnet ? 'e' : '') + '.');
  });

  /* ---------- Le vêtement, son étiquette ---------- */
  $('#t-details').textContent = prod.genre + ' ' + prod.nom;
  $('#details-txt').textContent = prod.texte;
  $('#soin').innerHTML = '<p class="soin__marque">Petit Lundi</p>'
    + '<p class="soin__ligne">' + esc(prod.matiere) + '</p>'
    + '<ul class="soin__pictos">' + PL.SOIN[prod.soin].map(function (x) { return '<li>' + PL.picto(x[0]) + '<span>' + esc(x[1]) + '</span></li>'; }).join('') + '</ul>'
    + '<p class="soin__pied">Laver à l’envers, avec des couleurs proches.<br>À transmettre quand il sera trop petit.</p>';

  /* ---------- Mesures : schéma et tableau ---------- */
  $('#schema').innerHTML = PL.schema();
  if (prod.bonnet) $('#schema').classList.add('schema--bonnet');
  var cols = prod.bonnet ? [['1', 'Stature']] : [['1', 'Stature'], ['2', 'Poitrine'], ['3', 'Taille'], ['4', 'Bassin'], ['5', 'Entrejambe']];
  var th = '<table class="table"><caption class="sr">Mesures du corps par taille, en centimètres</caption><thead><tr><th scope="col">Étiquette</th>';
  cols.forEach(function (c) { th += '<th scope="col" data-m="' + c[0] + '"><i aria-hidden="true">' + c[0] + '</i>' + c[1] + '</th>'; });
  if (prod.bonnet) th += '<th scope="col">Tour de tête</th>';
  th += '</tr></thead><tbody>';
  var lignes = prod.bonnet ? PL.TAILLES_BONNET : PL.TAILLES, absents = 0;
  lignes.forEach(function (t) {
    var offert = !!PL.tailleDe(prod, t.id);
    if (!offert) absents++;
    th += '<tr data-t="' + t.id + '"' + (offert ? '' : ' class="est-absent"') + '><th scope="row">' + esc(t.nom) + (offert ? '' : '<span class="sr"> (pas dans ce modèle)</span>') + '</th>'
      + '<td>' + t.min + ' à ' + t.max + '</td>';
    if (prod.bonnet) th += '<td>' + t.tete + '</td>';
    else th += '<td>' + t.poitrine + '</td><td>' + t.taille + '</td><td>' + t.bassin + '</td><td>' + t.jambe + '</td>';
    th += '</tr>';
  });
  $('#table').innerHTML = th + '</tbody></table>';
  $('#table-note').textContent = prod.bonnet
    ? 'Le bonnet se choisit à la stature. En cas de doute, mesurez le tour de tête juste au-dessus des sourcils.'
    : (absents ? 'En gris : les tailles que ce modèle ne propose pas. ' : '') + 'Entre deux tailles\u00a0: celle qui va aujourd’hui, ou la suivante s’il ne reste qu’un centimètre.';
  function allumer(m, oui) {
    $$('#schema [data-m="' + m + '"], #table th[data-m="' + m + '"]').forEach(function (el) { el.classList.toggle('est-actif', oui); });
  }
  $$('#table th[data-m], #schema .sch-n').forEach(function (el) {
    var m = el.getAttribute('data-m');
    el.addEventListener('mouseenter', function () { allumer(m, true); });
    el.addEventListener('mouseleave', function () { allumer(m, false); });
  });

  /* ---------- Ça va avec ---------- */
  var avec = $('#avec'), rang = PL.PRODUITS.indexOf(prod), pris = 0;
  for (var k = 1; k < PL.PRODUITS.length && pris < 4; k++) {
    var autre = PL.PRODUITS[(rang + k * 5) % PL.PRODUITS.length];
    if (autre === prod || autre.type === prod.type) continue;
    avec.appendChild(PL.carte(autre, { couleur: etat.c }));
    pris++;
  }

  /* ---------- Mise en route ---------- */
  remplirGuide();
  peindreCouleur(false); peindreTaille(); peindreAction();
  var e0 = PL.enfants.actif();
  if (e0 && e0.age) conseiller(false, !etat.t);
})();
