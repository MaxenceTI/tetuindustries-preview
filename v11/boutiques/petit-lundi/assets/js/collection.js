/* Petit Lundi : le vestiaire.
   Filtres par âge, type et couleur, et le filtre « par enfant » : on retient l'âge et la stature,
   on calcule la taille conseillée pour chaque modèle et on ne garde que ce qui est en stock à cette taille. */
(function () {
  'use strict';
  var PL = window.PL, $ = PL.$, $$ = PL.$$, esc = PL.esc;
  var grille = $('#cat-grille'), nombre = $('#cat-nombre'), vide = $('#cat-vide'), boite = $('#enfant');
  var etat = { age: '', types: [], couleurs: [], dispo: true };
  var edition = false, nouveau = false;

  /* ---------- Lecture de l'adresse ---------- */
  var q = {};
  location.search.replace(/^\?/, '').split('&').forEach(function (kv) {
    var p = kv.split('='); if (p[0]) q[decodeURIComponent(p[0])] = decodeURIComponent(p[1] || '');
  });
  if (q.age && PL.GROUPES.some(function (g) { return g.id === q.age; })) etat.age = q.age;
  if (q.type) etat.types = q.type.split(',').filter(function (t) { return PL.TYPES.some(function (x) { return x.id === t; }); });
  if (q.couleur) etat.couleurs = q.couleur.split(',').filter(function (c) { return !!PL.COULEURS[c]; });
  function ecrireAdresse() {
    var p = [];
    if (etat.age) p.push('age=' + etat.age);
    if (etat.types.length) p.push('type=' + etat.types.join(','));
    if (etat.couleurs.length) p.push('couleur=' + etat.couleurs.join(','));
    try { history.replaceState(null, '', location.pathname + (p.length ? '?' + p.join('&') : '')); } catch (e) { /* ouvert en fichier local */ }
  }

  /* ---------- Puces ---------- */
  var zAge = $('[data-filtre="age"]'), zType = $('[data-filtre="type"]'), zCoul = $('[data-filtre="couleur"]');
  PL.GROUPES.forEach(function (g) {
    zAge.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + g.id + '" aria-pressed="false">' + g.nom + ' <small>' + g.detail + '</small></button>');
  });
  PL.TYPES.forEach(function (t) {
    zType.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + t.id + '" aria-pressed="false">' + t.nom + '</button>');
  });
  PL.ORDRE_COULEURS.forEach(function (c) {
    zCoul.insertAdjacentHTML('beforeend', '<button type="button" class="puce" data-v="' + c + '" aria-pressed="false" style="--past:' + PL.couleur(c).c + '"><i aria-hidden="true"></i>' + PL.couleur(c).nom + '</button>');
  });
  function bascule(liste, v) { var i = liste.indexOf(v); if (i >= 0) liste.splice(i, 1); else liste.push(v); }
  zAge.addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; etat.age = etat.age === b.getAttribute('data-v') ? '' : b.getAttribute('data-v'); peindre(); });
  zType.addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; bascule(etat.types, b.getAttribute('data-v')); peindre(); });
  zCoul.addEventListener('click', function (e) { var b = e.target.closest('.puce'); if (!b) return; bascule(etat.couleurs, b.getAttribute('data-v')); peindre(); });
  function effacer() { etat.age = ''; etat.types = []; etat.couleurs = []; peindre(); }
  $('#effacer').addEventListener('click', effacer);
  $('#effacer-2').addEventListener('click', function () { effacer(); etat.dispo = false; peindreEnfant(); peindre(); });
  var bf = $('#filtres-btn'), cf = $('#filtres-corps');
  bf.addEventListener('click', function () {
    var o = bf.getAttribute('aria-expanded') !== 'true';
    bf.setAttribute('aria-expanded', o ? 'true' : 'false'); cf.classList.toggle('est-ouvert', o);
  });

  /* ---------- La fiche enfant ---------- */
  function formulaire(e, titre) {
    e = e || { nom: '', age: '', stature: '' };
    return '<h2 id="enfant-titre">' + titre + '</h2>'
      + '<p class="enfant__txt">Son âge suffit. Avec sa stature, le conseil est plus sûr. Ces informations restent dans votre navigateur.</p>'
      + '<form class="enfant__form" novalidate>'
      + '<div class="champ champ--nom"><label for="en-nom">Son prénom <span>(facultatif)</span></label><input type="text" id="en-nom" maxlength="18" autocomplete="off" value="' + esc(e.nom || '') + '"></div>'
      + '<div class="champ"><label for="en-age">Son âge</label><select id="en-age">' + PL.optionsAges(e.age) + '</select></div>'
      + '<div class="champ"><label for="en-cm">Sa stature</label><div class="cm"><input type="text" id="en-cm" inputmode="numeric" maxlength="3" autocomplete="off" value="' + esc(e.stature || '') + '"><span aria-hidden="true">cm</span></div></div>'
      + '<p class="champ__err" role="alert" hidden></p>'
      + '<button type="submit" class="btn btn--encre">Montrer ce qui lui va</button>'
      + '</form>'
      + (PL.enfants.liste().length ? '<div class="enfant__actions"><button type="button" class="lien" data-annuler>Annuler</button></div>' : '');
  }
  function peindreEnfant() {
    var l = PL.enfants.liste(), i = PL.enfants.rang(), e = PL.enfants.actif();
    if (!l.length) { boite.innerHTML = formulaire(null, 'Pour qui cherchez-vous ?'); return; }
    if (nouveau) { boite.innerHTML = formulaire(null, 'Un autre enfant'); return; }
    if (edition) { boite.innerHTML = formulaire(e, 'Modifier ' + esc(PL.nomEnfant(e, i))); return; }
    var r = PL.tailleEnfant(e), h = '<h2 id="enfant-titre">Pour qui cherchez-vous ?</h2>';
    if (!r) { boite.innerHTML = formulaire(e, 'Pour qui cherchez-vous ?'); return; }
    if (l.length > 1) {
      h += '<div class="enfant__qui" role="group" aria-label="Enfant">';
      l.forEach(function (x, k) { h += '<button type="button" class="puce" data-enfant="' + k + '" aria-pressed="' + (k === i) + '">' + esc(PL.nomEnfant(x, k)) + '</button>'; });
      h += '</div>';
    }
    var a = PL.age(e.age);
    h += '<div class="enfant__fiche"><p class="enfant__taille"><span><small>Sa taille</small>' + (r.cas === 'grand' ? '10\u00a0ans +' : esc(r.taille.nom)) + '</span></p>'
      + '<b>' + esc(PL.nomEnfant(e, i)) + '</b><span>' + (a ? a.nom : '') + (r.estime ? ', environ ' : ', ') + r.s + ' cm'
      + (r.cas !== 'grand' && r.cas !== 'petit' ? '<br>Jusqu’à ' + r.taille.max + ' cm environ' : '') + '</span></div>'
      + '<label class="coche"><input type="checkbox" id="en-dispo"' + (etat.dispo ? ' checked' : '') + '><span>Seulement ce qui est disponible à sa taille</span></label>'
      + '<div class="enfant__actions"><button type="button" class="lien" data-modifier>Modifier</button>'
      + (l.length < 3 ? '<button type="button" class="lien" data-ajouter>Ajouter un enfant</button>' : '')
      + '<button type="button" class="lien" data-oublier>Retirer</button></div>';
    boite.innerHTML = h;
  }
  boite.addEventListener('submit', function (ev) {
    ev.preventDefault();
    var err = $('.champ__err', boite), age = $('#en-age').value, saisie = $('#en-cm').value.trim(), s = PL.lireStature(saisie);
    err.hidden = true;
    if (!age) { err.textContent = 'Indiquez son âge pour commencer.'; err.hidden = false; $('#en-age').focus(); return; }
    if (saisie && !s) { err.textContent = 'La stature se donne en centimètres, entre 40 et 160.'; err.hidden = false; $('#en-cm').focus(); return; }
    var l = PL.enfants.liste(), i = nouveau || !l.length ? l.length : PL.enfants.rang();
    PL.enfants.poser(i, { nom: $('#en-nom').value, age: age, stature: s });
    PL.enfants.choisir(i);
    edition = false; nouveau = false; etat.dispo = true;
    peindreEnfant(); peindre();
    boite.setAttribute('tabindex', '-1'); boite.focus();
  });
  boite.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-enfant')) { PL.enfants.choisir(+b.getAttribute('data-enfant')); }
    else if (b.hasAttribute('data-modifier')) { edition = true; }
    else if (b.hasAttribute('data-ajouter')) { nouveau = true; }
    else if (b.hasAttribute('data-annuler')) { edition = false; nouveau = false; }
    else if (b.hasAttribute('data-oublier')) { PL.enfants.retirer(PL.enfants.rang()); }
    else return;
    peindreEnfant(); peindre();
    var f = $('input, select, button', boite); if (f && (edition || nouveau)) f.focus();
  });
  boite.addEventListener('change', function (ev) {
    if (ev.target.id === 'en-dispo') { etat.dispo = ev.target.checked; peindre(); }
  });

  /* ---------- La grille ---------- */
  function peindre() {
    var e = PL.enfants.actif(), i = PL.enfants.rang();
    var groupe = null;
    PL.GROUPES.forEach(function (g) { if (g.id === etat.age) groupe = g; });
    $$('.puce', zAge).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-v') === etat.age ? 'true' : 'false'); });
    $$('.puce', zType).forEach(function (b) { b.setAttribute('aria-pressed', etat.types.indexOf(b.getAttribute('data-v')) >= 0 ? 'true' : 'false'); });
    $$('.puce', zCoul).forEach(function (b) { b.setAttribute('aria-pressed', etat.couleurs.indexOf(b.getAttribute('data-v')) >= 0 ? 'true' : 'false'); });
    var nf = (etat.age ? 1 : 0) + etat.types.length + etat.couleurs.length;
    $('#effacer').hidden = !nf;
    $('#filtres-nb').textContent = nf ? ' (' + nf + ')' : '';

    grille.innerHTML = '';
    var n = 0, tailleDite = '';
    PL.PRODUITS.forEach(function (p) {
      if (etat.types.length && etat.types.indexOf(p.type) < 0) return;
      if (groupe && !p.tailles.some(function (t) { return t.min <= groupe.max && t.max >= groupe.min; })) return;
      var coul = p.couleurs.filter(function (c) { return !etat.couleurs.length || etat.couleurs.indexOf(c) >= 0; });
      if (!coul.length) return;
      var o = { couleur: coul[0] };
      if (e) {
        var r = PL.conseil(p, e.age, e.stature);
        var horsGamme = !r || r.cas === 'grand' || r.cas === 'petit';
        if (!horsGamme) {
          o.taille = r.taille;
          var enStock = coul.filter(function (c) { return PL.stock(p.id, c, r.taille.id) > 0; });
          if (enStock.length) o.couleur = enStock[0];
          if (etat.dispo && !enStock.length) return;
        } else if (etat.dispo) return;
      }
      grille.appendChild(PL.carte(p, o));
      n++;
    });
    PL.observer(grille);
    vide.hidden = n > 0;
    grille.hidden = n === 0;
    var r0 = e && PL.tailleEnfant(e);
    if (e && r0 && r0.cas !== 'grand' && r0.cas !== 'petit') tailleDite = r0.taille.nom;
    nombre.innerHTML = '<b>' + n + '</b> ' + (n > 1 ? 'pièces' : 'pièce')
      + (e && etat.dispo ? ' en stock' + (tailleDite ? ' en ' + esc(tailleDite) : '') + ' pour ' + esc(PL.nomEnfant(e, i)) : nf ? ' avec ces filtres' : ' au vestiaire');
    ecrireAdresse();
  }

  peindreEnfant();
  peindre();
})();
