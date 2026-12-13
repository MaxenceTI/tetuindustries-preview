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

  /* ---------- Sa taille en deux questions ---------- */
  var form = $('#essai'), selAge = $('#essai-age'), cm = $('#essai-cm'), res = $('#essai-res'), err = $('#essai-err');
  var actif = PL.enfants.actif();
  selAge.innerHTML = PL.optionsAges(actif ? actif.age : '');
  if (actif && actif.stature) cm.value = actif.stature;
  function repondre(garder) {
    var saisie = cm.value.trim(), s = PL.lireStature(saisie);
    err.hidden = true;
    if (!selAge.value) { err.textContent = 'Indiquez son âge pour commencer.'; err.hidden = false; selAge.focus(); return; }
    if (saisie && !s) { err.textContent = 'La stature se donne en centimètres, entre 40 et 160. Laissez vide si vous ne la connaissez pas.'; err.hidden = false; cm.focus(); return; }
    var r = PL.conseil(PL.GAMME, selAge.value, s);
    if (garder) {
      var i = PL.enfants.rang(), ancien = PL.enfants.actif();
      PL.enfants.poser(i, { nom: ancien ? ancien.nom : '', age: selAge.value, stature: s });
    }
    var d = PL.direConseil(r, '');
    var lien = r.cas === 'grand' ? '<a class="lien" href="collection.html?age=grand">Voir les grandes tailles</a>'
      : '<a class="lien" href="collection.html?enfant=1">Voir ce qui existe en ' + PL.esc(r.taille.nom) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a>';
    res.innerHTML = '<p class="essai__taille"><span><small>Taille conseillée</small>' + PL.esc((r.taille || r.tailleMax).nom) + '</span></p>'
      + '<p>' + d.txt + '</p>' + lien;
    res.hidden = false;
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); repondre(true); });
  if (actif && actif.age) repondre(false);
})();
