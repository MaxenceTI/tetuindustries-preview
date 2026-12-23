/* Petit Lundi : l'accueil.
   Le petit conseil de taille de l'ouverture, la toise, et la sélection du vestiaire. */
(function () {
  'use strict';
  var PL = window.PL, $ = PL.$;

  /* ---------- Sélection du vestiaire ---------- */
  var grille = $('#accueil-grille');
  [['salopette-cabane', 'moutarde'], ['tee-lundi', 'tomate'], ['veste-cour', 'bleu'], ['pyjama-dodo', 'ciel'],
    ['sweat-preau', 'sapin'], ['pantalon-genou', 'marine'], ['mariniere-raye', 'ecru'], ['bonnet-givre', 'moutarde']].forEach(function (x) {
    grille.appendChild(PL.carte(PL.produit(x[0]), { couleur: x[1] }));
  });

  /* ---------- La toise ---------- */
  var toise = $('#toise'), T = PL.TAILLES, bas = T[0].min, haut = T[T.length - 1].max, etendue = haut - bas + 1;
  var h = '<ol class="toise__bandes" aria-label="Nos onze tailles, de la plus petite à la plus grande">';
  T.forEach(function (t) {
    h += '<li class="toise__b" data-t="' + t.id + '" style="flex:' + (t.max - t.min + 1) + '"><span class="toise__nom">' + t.nom + '</span><span class="toise__cm">' + t.min + ' à ' + t.max + ' cm</span></li>';
  });
  h += '</ol><div class="toise__regle" aria-hidden="true">';
  for (var c = 60; c <= 130; c += 10) h += '<span style="bottom:' + ((c - bas) / etendue * 100).toFixed(2) + '%">' + c + '</span>';
  h += '</div><div class="toise__rep" hidden><span></span></div>';
  toise.innerHTML = h;
  var rep = $('.toise__rep', toise);
  function marquer() {
    var e = PL.enfants.actif(), r = e && PL.tailleEnfant(e);
    PL.$$('.toise__b', toise).forEach(function (b) { b.classList.remove('est-la'); });
    if (!r || r.cas === 'grand' || r.s < bas) { rep.hidden = true; return; }
    rep.hidden = false;
    rep.style.bottom = 'calc(2px + ' + ((r.s - bas) / etendue * 100).toFixed(2) + '%)';
    $('span', rep).textContent = (e.nom || 'Votre enfant') + ', ' + r.s + ' cm' + (r.estime ? ' environ' : '');
    var b = $('.toise__b[data-t="' + PL.GAMME.tailles[r.juste].id + '"]', toise);
    if (b) b.classList.add('est-la');
  }
  marquer();
  document.addEventListener('pl:enfants', marquer);

  /* ---------- Les patères : trois enfants, trois tailles ----------
     Le portemanteau de l'école. L'enfant du milieu prend le prénom et la taille donnés dans le formulaire ;
     le vêtement accroché change d'échelle avec la taille (du 3 mois au 10 ans). */
  var pateres = $('#pateres'), patere = pateres && $('[data-patere="1"]', pateres);
  function echelle(t) { return (.62 + .38 * PL.TAILLES.indexOf(t) / (PL.TAILLES.length - 1)).toFixed(3); }
  function accrocher(nom, t) {
    if (!patere || !t) return;
    var cour = PL.produit('veste-cour'), tee = PL.produit('tee-lundi');
    var pr = PL.tailleDe(cour, t.id) ? cour : tee, c = 'moutarde';
    var lien = $('.patere__vet', patere), etq = $('.etq', lien);
    if (lien.getAttribute('data-vet') !== pr.id) {
      var ancien = $('svg', lien); if (ancien) ancien.parentNode.removeChild(ancien);
      lien.setAttribute('data-vet', pr.id);
      lien.setAttribute('style', PL.styleCouleur(c));
      lien.insertAdjacentHTML('beforeend', PL.vetement(pr, { titre: pr.genre + ' ' + pr.nom + ', ' + PL.couleur(c).nom }));
    }
    lien.setAttribute('href', 'produit.html?p=' + pr.id + '&c=' + c + '&t=' + t.id);
    etq.innerHTML = '<span class="patere__mod">' + PL.esc(pr.nom) + ',\u00a0</span>' + PL.euros(pr.prix);
    $('.patere__nom b', patere).textContent = nom || 'Votre enfant';
    $('.patere__nom span', patere).textContent = 'en ' + t.nom;
    patere.style.setProperty('--k', echelle(t));
    var sr = $('.sr', pateres);
    if (sr) sr.textContent = 'Au portemanteau de l’école, trois enfants, trois tailles\u00a0: Malo en 3\u00a0ans, ' + (nom || 'votre enfant') + ' en ' + t.nom + ', Jeanne en 10\u00a0ans.';
    if (!PL.calme) { patere.classList.remove('est-pose'); void patere.offsetWidth; patere.classList.add('est-pose'); }
  }

  /* ---------- Quelle taille lui prendre ? ---------- */
  var form = $('#essai'), selAge = $('#essai-age'), cm = $('#essai-cm'), nomIn = $('#essai-nom'), res = $('#essai-res'), err = $('#essai-err');
  var actif = PL.enfants.actif();
  selAge.innerHTML = PL.optionsAges(actif ? actif.age : '');
  if (actif && actif.stature) cm.value = actif.stature;
  if (actif && actif.nom) nomIn.value = actif.nom;
  function repondre(garder) {
    var saisie = cm.value.trim(), s = PL.lireStature(saisie), nom = nomIn.value.trim().slice(0, 18);
    err.hidden = true;
    if (!selAge.value) { err.textContent = 'Indiquez son âge pour commencer.'; err.hidden = false; selAge.focus(); return; }
    if (saisie && !s) { err.textContent = 'La stature se donne en centimètres, entre 40 et 160. Laissez vide si vous ne la connaissez pas.'; err.hidden = false; cm.focus(); return; }
    var r = PL.conseil(PL.GAMME, selAge.value, s);
    if (garder) PL.enfants.poser(PL.enfants.rang(), { nom: nom, age: selAge.value, stature: s });
    var d = PL.direConseil(r, nom), t = r.taille || r.tailleMax;
    var lien = r.cas === 'grand' ? '<a class="lien" href="collection.html?age=grand">Voir les grandes tailles</a>'
      : '<a class="lien" href="collection.html?enfant=1">Voir ce qui existe en ' + PL.esc(t.nom) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>';
    res.innerHTML = '<p class="essai__taille"><span><small>Taille conseillée</small>' + PL.esc(t.nom) + '</span></p>'
      + '<p>' + d.txt + (d.durer ? ' ' + d.durer : '') + '</p>' + lien
      + '<p class="regle">' + PL.REGLE + '</p>';
    res.hidden = false;
    accrocher(nom, t);
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); repondre(true); });
  if (actif && actif.age) repondre(false);

  /* ---------- La reprise : les pièces devenues trop petites, contre un bon d'achat ----------
     Barème (réglage de la section) : comme neuve 40 % du prix, bien portée 25 %, fatiguée 1 €. */
  var rp = $('#rp');
  if (rp) {
    var ETATS = [{ id: 'neuve', nom: 'Comme neuve', taux: .4 }, { id: 'portee', nom: 'Bien portée', taux: .25 }, { id: 'fatiguee', nom: 'Fatiguée', fixe: 1 }];
    var MAX = 10, colis = [{ id: 'salopette-cabane', c: 'moutarde', e: 'portee' }, { id: 'tee-lundi', c: 'tomate', e: 'neuve' }], cle = 0;
    colis.forEach(function (x) { x.k = ++cle; });
    var zP = $('#rp-pieces'), zL = $('#rp-liste'), zN = $('#rp-n'), zT = $('#rp-total');
    /* Les pyjamas, portés contre la peau, ne sont pas repris. */
    zP.innerHTML = PL.PRODUITS.filter(function (pr) { return pr.type !== 'pyjamas'; }).map(function (pr) {
      var c = pr.couleurs[0];
      return '<button type="button" class="rp__piece" data-id="' + pr.id + '" aria-label="Ajouter au colis\u00a0: ' + PL.esc(pr.genre + ' ' + pr.nom) + ', ' + PL.euros(pr.prix) + ' neuf">'
        + '<span class="rp__vis" style="' + PL.styleCouleur(c) + '">' + PL.vetement(pr) + '</span>'
        + '<span class="rp__nom">' + PL.esc(pr.nom) + '</span><small>' + PL.esc(pr.genre) + '</small></button>';
    }).join('');
    var valeur = function (x) { var pr = PL.produit(x.id), e = ETATS.filter(function (y) { return y.id === x.e; })[0]; return e.fixe ? e.fixe : Math.round(pr.prix * e.taux * 100) / 100; };
    var ligne = function (x, neuf) {
      var pr = PL.produit(x.id);
      return '<li class="rp__l' + (neuf ? ' est-neuf' : '') + '" data-k="' + x.k + '"><span class="mini" style="' + PL.styleCouleur(x.c) + '">' + PL.vetement(pr) + '</span>'
        + '<span class="rp__l-txt"><b>' + PL.esc(pr.nom) + '</b><small>' + PL.esc(pr.genre) + ', ' + PL.euros(pr.prix) + ' neuf</small></span>'
        + '<label class="sr" for="rp-e' + x.k + '">État de la pièce ' + PL.esc(pr.nom) + '</label>'
        + '<select class="rp__etat" id="rp-e' + x.k + '">' + ETATS.map(function (e) { return '<option value="' + e.id + '"' + (e.id === x.e ? ' selected' : '') + '>' + e.nom + '</option>'; }).join('') + '</select>'
        + '<span class="rp__val" data-val>' + PL.euros(valeur(x)) + '</span>'
        + '<button type="button" class="rp__ret" data-retirer aria-label="Retirer ' + PL.esc(pr.genre + ' ' + pr.nom) + ' du colis"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 7l10 10M17 7L7 17"/></svg></button></li>';
    };
    var total = function (bump) {
      var t = 0; colis.forEach(function (x) { t += valeur(x); });
      zT.textContent = PL.euros(t);
      zN.textContent = colis.length + (colis.length > 1 ? ' pièces' : ' pièce');
      rp.classList.toggle('est-vide', !colis.length);
      if (bump && !PL.calme) { zT.classList.remove('est-bump'); void zT.offsetWidth; zT.classList.add('est-bump'); }
    };
    var peindre = function () {
      zL.innerHTML = colis.length ? colis.map(function (x) { return ligne(x); }).join('') : '<li class="rp__vide">Choisissez les pièces devenues trop petites&nbsp;: elles s’ajoutent ici.</li>';
      total(false);
    };
    peindre();
    zP.addEventListener('click', function (e) {
      var b = e.target.closest('[data-id]'); if (!b) return;
      if (colis.length >= MAX) { PL.dire('Dix pièces au plus par colis de reprise.'); return; }
      var pr = PL.produit(b.getAttribute('data-id')), x = { id: pr.id, c: pr.couleurs[0], e: 'portee', k: ++cle };
      colis.push(x);
      var vide = $('.rp__vide', zL); if (vide) zL.innerHTML = '';
      zL.insertAdjacentHTML('beforeend', ligne(x, !PL.calme));
      total(true);
      PL.dire(pr.genre + ' ' + pr.nom + ' ajouté' + (/^(Salopette|Veste|Marinière)/.test(pr.genre) ? 'e' : '') + ' au colis de reprise.');
    });
    zL.addEventListener('change', function (e) {
      var sel = e.target.closest('.rp__etat'); if (!sel) return;
      var li = sel.closest('[data-k]'), x = colis.filter(function (y) { return String(y.k) === li.getAttribute('data-k'); })[0];
      x.e = sel.value; $('[data-val]', li).textContent = PL.euros(valeur(x)); total(true);
    });
    zL.addEventListener('click', function (e) {
      var b = e.target.closest('[data-retirer]'); if (!b) return;
      var li = b.closest('[data-k]'), k = li.getAttribute('data-k'), i = -1;
      colis.forEach(function (y, j) { if (String(y.k) === k) i = j; });
      if (i < 0) return;
      colis.splice(i, 1);
      var suivant = li.nextElementSibling || li.previousElementSibling;
      li.parentNode.removeChild(li);
      if (!colis.length) peindre(); else total(true);
      var cible = suivant && $('[data-retirer]', suivant);
      (cible || $('[data-id]', zP)).focus();
    });
  }
})();
