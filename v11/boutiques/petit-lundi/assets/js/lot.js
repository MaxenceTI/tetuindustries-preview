/* Petit Lundi : le composeur de lot frères et sœurs.
   Un à trois enfants, trois ou cinq pièces, une couleur et une taille par pièce.
   La taille conseillée suit l'âge et la stature de l'enfant choisi, tant qu'on n'y touche pas. */
(function () {
  'use strict';
  var PL = window.PL, $ = PL.$, $$ = PL.$$, esc = PL.esc;
  var zGamins = $('#gamins'), zFormat = $('#format'), zPlaces = $('#places'), zRayon = $('#rayonnage'), zRecap = $('#recap'), zBarre = $('#barre-lot'), zNote = $('#rayonnage-note');
  var POINTS = ['var(--tomate)', 'var(--bleu)', 'var(--sapin)'];

  /* ---------- État ---------- */
  var gamins = PL.enfants.liste().filter(function (e) { return e.age; }).map(function (e) { return { nom: e.nom, age: e.age, stature: e.stature }; });
  while (gamins.length < 2) gamins.push({ nom: '', age: '', stature: '' });
  var n = 3, places = [];
  var q = {};
  location.search.replace(/^\?/, '').split('&').forEach(function (kv) { var x = kv.split('='); if (x[0]) q[decodeURIComponent(x[0])] = decodeURIComponent(x[1] || ''); });
  var depart = [['tee-lundi', 'tomate'], ['sweat-preau', 'moutarde']];
  if (PL.produit(q.p)) {
    depart = depart.filter(function (d) { return d[0] !== q.p; }).slice(0, 1);
    depart.unshift([q.p, PL.produit(q.p).couleurs[0]]);
  }
  depart.forEach(function (d, i) { places.push({ id: d[0], c: d[1], e: i % 2, t: '', auto: true, cAuto: true }); });

  function conseilPour(pl) {
    var g = gamins[pl.e];
    return g && g.age ? PL.conseil(PL.produit(pl.id), g.age, g.stature) : null;
  }
  /* Place la taille conseillée sur les pièces qui la suivent encore. */
  function accorder() {
    places.forEach(function (pl) {
      if (!pl || !pl.auto) return;
      var r = conseilPour(pl), pr = PL.produit(pl.id);
      if (!r || r.cas === 'grand' || r.cas === 'petit') { pl.t = ''; return; }
      pl.t = r.taille.id;
      if (pl.cAuto && PL.stock(pl.id, pl.c, pl.t) === 0) {
        var ok = pr.couleurs.filter(function (c) { return PL.stock(pl.id, c, pl.t) > 0; });
        if (ok.length) pl.c = ok[0];
      }
    });
  }
  function memoriser() {
    PL.enfants.remplacer(gamins.filter(function (g) { return g.age; }).map(function (g) { return { nom: g.nom, age: g.age, stature: g.stature }; }));
  }
  function remplies() { return places.filter(function (x) { return !!x; }); }
  function manques() {
    var m = [];
    if (remplies().length < n) m.push(n - remplies().length === 1 ? 'Il manque une pièce.' : 'Il manque ' + (n - remplies().length) + '\u00a0pièces.');
    var sans = 0, epu = 0;
    remplies().forEach(function (pl) { if (!pl.t) sans++; else if (PL.stock(pl.id, pl.c, pl.t) === 0) epu++; });
    if (sans) m.push(sans === 1 ? 'Une pièce n’a pas encore de taille.' : sans + '\u00a0pièces n’ont pas encore de taille.');
    if (epu) m.push(epu === 1 ? 'Une pièce est épuisée dans la couleur choisie.' : epu + '\u00a0pièces sont épuisées dans la couleur choisie.');
    return m;
  }

  /* ---------- 1. Les enfants ---------- */
  function resGamin(g) {
    if (!g.age) return 'Son âge suffit pour régler les tailles.';
    var r = PL.conseil(PL.GAMME, g.age, g.stature);
    if (r.cas === 'grand') return '<b>10\u00a0ans</b>Notre plus grande taille s’arrête à 138\u00a0cm.';
    return '<b>' + esc(r.taille.nom) + '</b>jusqu’à ' + r.taille.max + ' cm environ' + (r.estime ? ', à affiner avec sa stature' : '');
  }
  function peindreGamins() {
    var h = '';
    gamins.forEach(function (g, i) {
      h += '<div class="gamin gamin--' + i + '" data-g="' + i + '" role="group" aria-label="' + esc(PL.nomEnfant(g, i)) + '">'
        + '<div class="champ"><label for="g' + i + '-nom">Prénom <span>(facultatif)</span></label><input type="text" id="g' + i + '-nom" data-champ="nom" maxlength="18" autocomplete="off" value="' + esc(g.nom) + '"></div>'
        + '<div class="gamin__duo"><div class="champ"><label for="g' + i + '-age">Âge</label><select id="g' + i + '-age" data-champ="age">' + PL.optionsAges(g.age) + '</select></div>'
        + '<div class="champ"><label for="g' + i + '-cm">Stature</label><div class="cm"><input type="text" id="g' + i + '-cm" data-champ="stature" inputmode="numeric" maxlength="3" autocomplete="off" value="' + esc(g.stature || '') + '"><span aria-hidden="true">cm</span></div></div></div>'
        + '<p class="gamin__res" aria-live="polite">' + resGamin(g) + '</p>'
        + (gamins.length > 1 ? '<button type="button" class="gamin__ret" data-oter-gamin="' + i + '" aria-label="Retirer ' + esc(PL.nomEnfant(g, i)) + '"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button>' : '')
        + '</div>';
    });
    if (gamins.length < 3) h += '<button type="button" class="gamin gamin--plus" data-plus-gamin>Ajouter un enfant</button>';
    zGamins.innerHTML = h;
  }
  function surGamin(ev) {
    var el = ev.target, ch = el.getAttribute('data-champ'); if (!ch) return;
    var boite = el.closest('[data-g]'), i = +boite.getAttribute('data-g'), g = gamins[i];
    if (ch === 'nom') g.nom = el.value.trim().slice(0, 18);
    if (ch === 'age') g.age = el.value;
    if (ch === 'stature') g.stature = PL.lireStature(el.value);
    $('.gamin__res', boite).innerHTML = resGamin(g);
    boite.setAttribute('aria-label', PL.nomEnfant(g, i));
    memoriser(); accorder(); peindrePlaces(); peindreRecap();
  }
  zGamins.addEventListener('input', surGamin);
  zGamins.addEventListener('change', surGamin);
  zGamins.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-plus-gamin')) {
      gamins.push({ nom: '', age: '', stature: '' });
      peindreGamins(); peindrePlaces();
      $('#g' + (gamins.length - 1) + '-nom').focus();
    } else if (b.hasAttribute('data-oter-gamin')) {
      var i = +b.getAttribute('data-oter-gamin');
      gamins.splice(i, 1);
      places.forEach(function (pl) { if (!pl) return; if (pl.e === i) { pl.e = 0; pl.auto = true; } else if (pl.e > i) pl.e--; });
      memoriser(); accorder(); peindreGamins(); peindrePlaces(); peindreRecap();
      $('#g0-nom').focus();
    }
  });

  /* ---------- 2. Le format et les pièces ---------- */
  function peindreFormat() {
    zFormat.innerHTML = PL.REMISES.map(function (r) {
      return '<label><input type="radio" name="format" value="' + r.n + '"' + (r.n === n ? ' checked' : '') + '><span><b>Lot de ' + r.n + '\u00a0pièces</b><em>−' + Math.round(r.taux * 100) + ' %</em><small>' + (r.n === 3 ? 'Le trio du quotidien' : 'De quoi tenir la semaine') + '</small></span></label>';
    }).join('');
  }
  zFormat.addEventListener('change', function (ev) {
    n = +ev.target.value;
    if (places.length > n) {
      var gardees = remplies().slice(0, n);
      places = gardees;
    }
    peindreTout();
  });
  function etatPlace(pl) {
    var pr = PL.produit(pl.id), g = gamins[pl.e], nom = PL.nomEnfant(g, pl.e), r = conseilPour(pl);
    if (!pl.t) {
      if (!g.age) return ['', 'Indiquez l’âge de ' + esc(nom) + ' pour placer sa taille, ou choisissez-la.'];
      if (r && r.cas === 'grand') return ['alerte', 'Ce modèle s’arrête au ' + esc(pr.tailles[pr.tailles.length - 1].nom) + ' : trop petit pour ' + esc(nom) + '.'];
      if (r && r.cas === 'petit') return ['alerte', 'Ce modèle commence au ' + esc(pr.tailles[0].nom) + ' : encore grand pour ' + esc(nom) + '.'];
      return ['alerte', 'Choisissez une taille.'];
    }
    var st = PL.stock(pl.id, pl.c, pl.t), t = PL.tailleDe(pr, pl.t);
    if (st === 0) return ['alerte', 'Épuisé en ' + esc(PL.couleur(pl.c).nom) + ' à cette taille : changez de couleur ou de taille.'];
    var fin = st <= 3 ? ' Dernières pièces.' : '';
    if (r && r.taille && r.taille.id === pl.t) return ['conseil', 'Taille conseillée pour ' + esc(nom) + ', jusqu’à ' + t.max + ' cm environ.' + fin];
    if (r && r.tailleDessus && r.tailleDessus.id === pl.t) return ['conseil', 'Une taille au-dessus, pour durer jusqu’à ' + t.max + ' cm.' + fin];
    return ['', 'Taille choisie par vous' + (r && r.taille ? ', conseillée : ' + esc(r.taille.nom) : '') + '.' + fin];
  }
  function peindrePlaces() {
    var foc = document.activeElement && document.activeElement.getAttribute ? document.activeElement.getAttribute('data-foc') : null;
    var h = '';
    for (var i = 0; i < n; i++) {
      var pl = places[i];
      if (!pl) {
        h += '<li class="place place--vide"><div class="place__vis"><svg viewBox="0 0 120 70" aria-hidden="true"><path d="M60 22c0-5 7-5 7-11a7 7 0 0 0-14 0M60 22L10 52c-4 3-2 8 3 8h94c5 0 7-5 3-8z"/></svg></div>'
          + '<p><b>Pièce ' + (i + 1) + ', à choisir</b>Prenez-la dans le vestiaire, juste en dessous.</p></li>';
        continue;
      }
      var pr = PL.produit(pl.id), r = conseilPour(pl), et = etatPlace(pl);
      var past = pr.couleurs.map(function (c) {
        return '<button type="button" class="pastille" data-foc="c' + i + c + '" data-couleur="' + c + '" style="--past:' + PL.couleur(c).c + '" aria-pressed="' + (c === pl.c) + '" title="' + esc(PL.couleur(c).nom) + '"><span class="sr">' + esc(PL.couleur(c).nom) + '</span></button>';
      }).join('');
      var optE = gamins.map(function (g, k) { return '<option value="' + k + '"' + (k === pl.e ? ' selected' : '') + '>' + esc(PL.nomEnfant(g, k)) + '</option>'; }).join('');
      var optT = '<option value="">Choisir</option>' + pr.tailles.map(function (t) {
        var st = PL.stock(pl.id, pl.c, t.id), cons = r && r.taille && r.taille.id === t.id && r.cas !== 'grand' && r.cas !== 'petit';
        return '<option value="' + t.id + '"' + (t.id === pl.t ? ' selected' : '') + (st === 0 && t.id !== pl.t ? ' disabled' : '') + '>' + esc(t.nom)
          + (st === 0 ? ' (épuisé)' : cons ? ' (conseillée)' : st <= 3 ? ' (dernières pièces)' : '') + '</option>';
      }).join('');
      h += '<li class="place' + (pl.neuve ? ' est-nouvelle' : '') + '" data-i="' + i + '" style="' + PL.styleCouleur(pl.c) + '">'
        + '<div class="place__vis"><span class="forme"></span>' + PL.vetement(pr) + '</div>'
        + '<div class="place__corps"><p class="place__n">Pièce ' + (i + 1) + '</p>'
        + '<h3>' + esc(pr.nom) + ' <span>' + esc(pr.genre) + ', ' + PL.euros(pr.prix) + '</span></h3>'
        + '<div class="place__coul"><div class="pastilles" role="group" aria-label="Couleur de ' + esc(pr.nom) + '">' + past + '</div><span>' + esc(PL.couleur(pl.c).nom) + '</span></div>'
        + '<div class="place__duo"><div class="champ"><label for="pl' + i + '-e">Pour</label><select id="pl' + i + '-e" data-foc="e' + i + '" data-enfant>' + optE + '</select></div>'
        + '<div class="champ"><label for="pl' + i + '-t">Taille</label><select id="pl' + i + '-t" data-foc="t' + i + '" data-taille>' + optT + '</select></div></div>'
        + '<p class="place__etat' + (et[0] ? ' place__etat--' + et[0] : '') + '">' + et[1] + '</p></div>'
        + '<button type="button" class="place__ret" data-foc="r' + i + '" data-oter aria-label="Retirer ' + esc(pr.nom) + ' du lot"><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 3l10 10M13 3L3 13"/></svg></button></li>';
      pl.neuve = false;
    }
    zPlaces.innerHTML = h;
    if (foc) { var el = $('[data-foc="' + foc + '"]', zPlaces); if (el) el.focus(); }
    var plein = remplies().length >= n;
    $$('.choisir', zRayon).forEach(function (b) {
      if (plein) b.setAttribute('aria-disabled', 'true'); else b.removeAttribute('aria-disabled');
      $('i', b).textContent = plein ? 'Lot complet' : 'Ajouter au lot';
    });
    zNote.textContent = plein ? 'Votre lot est complet. Retirez une pièce pour en changer' + (n === 3 ? ', ou passez au lot de 5.' : '.')
      : 'Choisissez un vêtement pour l’ajouter au lot. Encore ' + (n - remplies().length) + (n - remplies().length > 1 ? ' pièces à choisir.' : ' pièce à choisir.');
  }
  zPlaces.addEventListener('click', function (ev) {
    var li = ev.target.closest('[data-i]'); if (!li) return;
    var i = +li.getAttribute('data-i'), pl = places[i], b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-couleur')) { pl.c = b.getAttribute('data-couleur'); pl.cAuto = false; peindrePlaces(); peindreRecap(); }
    else if (b.hasAttribute('data-oter')) {
      var nom = PL.produit(pl.id).nom;
      places[i] = null;
      peindrePlaces(); peindreRecap();
      PL.dire(nom + ' quitte le lot.');
      var premier = $('.choisir', zRayon); if (premier) premier.focus({ preventScroll: true });
    }
  });
  zPlaces.addEventListener('change', function (ev) {
    var li = ev.target.closest('[data-i]'); if (!li) return;
    var pl = places[+li.getAttribute('data-i')];
    if (ev.target.hasAttribute('data-enfant')) { pl.e = +ev.target.value; pl.auto = true; accorder(); }
    if (ev.target.hasAttribute('data-taille')) { pl.t = ev.target.value; pl.auto = false; }
    peindrePlaces(); peindreRecap();
  });

  /* ---------- 3. Le vestiaire ---------- */
  function peindreRayon() {
    zRayon.innerHTML = PL.PRODUITS.map(function (pr) {
      return '<button type="button" class="choisir" data-id="' + pr.id + '" style="' + PL.styleCouleur(pr.couleurs[0]) + '">' + PL.vetement(pr)
        + '<b>' + esc(pr.nom) + '</b><span>' + esc(pr.genre) + ', ' + PL.euros(pr.prix) + '<br>' + PL.etendue(pr) + '</span><i>Ajouter au lot</i></button>';
    }).join('');
  }
  zRayon.addEventListener('click', function (ev) {
    var b = ev.target.closest('.choisir'); if (!b) return;
    if (b.getAttribute('aria-disabled') === 'true') { PL.dire('Votre lot est complet. Retirez une pièce pour en changer.'); return; }
    var pr = PL.produit(b.getAttribute('data-id')), libre = 0;
    while (libre < n && places[libre]) libre++;
    /* La nouvelle pièce va d'abord à l'enfant qui en a le moins. */
    var compte = gamins.map(function () { return 0; });
    remplies().forEach(function (pl) { compte[pl.e]++; });
    var e = 0; compte.forEach(function (c, k) { if (c < compte[e]) e = k; });
    places[libre] = { id: pr.id, c: pr.couleurs[0], e: e, t: '', auto: true, cAuto: true, neuve: true };
    accorder(); peindrePlaces(); peindreRecap();
    PL.dire(pr.nom + ' rejoint le lot, pour ' + PL.nomEnfant(gamins[e], e) + '.');
  });

  /* ---------- Récapitulatif ---------- */
  function peindreRecap() {
    var faits = remplies(), brut = 0;
    faits.forEach(function (pl) { brut += PL.produit(pl.id).prix; });
    var complet = faits.length >= n, taux = PL.tauxLot(n), remise = complet ? brut * taux : 0, total = brut - remise, m = manques();
    var h = '<h2 id="recap-titre">Votre lot</h2><div class="marches"><div class="marches__piste" aria-hidden="true"><span style="width:' + Math.round(Math.min(1, faits.length / n) * 100) + '%"></span></div>'
      + '<p class="marches__txt">' + (complet ? 'Lot de ' + n + ' complet : ' + Math.round(taux * 100) + ' % de remise.'
        : faits.length + '\u00a0pièce' + (faits.length > 1 ? 's' : '') + ' sur ' + n + '. La remise de ' + Math.round(taux * 100) + ' % arrive à la ' + (n === 3 ? 'troisième' : 'cinquième') + '.') + '</p></div>';
    if (!faits.length) h += '<p class="recap__vide">Votre lot est vide. Choisissez vos pièces dans le vestiaire.</p>';
    gamins.forEach(function (g, k) {
      var ps = faits.filter(function (pl) { return pl.e === k; });
      if (!ps.length) return;
      var a = PL.age(g.age);
      h += '<div class="recap__enfant" style="--pt:' + POINTS[k] + '"><h3>Pour ' + esc(PL.nomEnfant(g, k)) + (a ? ', ' + a.nom : '') + '</h3><ul>';
      ps.forEach(function (pl) {
        var pr = PL.produit(pl.id), t = pl.t && PL.tailleDe(pr, pl.t), st = t ? PL.stock(pl.id, pl.c, pl.t) : 1;
        h += '<li><span class="mini" style="' + PL.styleCouleur(pl.c) + '">' + PL.vetement(pr) + '</span><span><b>' + esc(pr.nom) + '</b><br>' + esc(PL.couleur(pl.c).nom) + ', '
          + (t ? (st === 0 ? '<em>' + esc(t.nom) + ' épuisé</em>' : esc(t.nom)) : '<em>taille à choisir</em>') + '</span><span>' + PL.euros(pr.prix) + '</span></li>';
      });
      h += '</ul></div>';
    });
    h += '<dl class="comptes"><div><dt>Prix des pièces</dt><dd>' + PL.euros(brut) + '</dd></div>'
      + '<div class="comptes__remise"><dt>Remise lot de ' + n + '</dt><dd>' + (complet ? '−' + PL.euros(remise) : 'à ' + n + '\u00a0pièces') + '</dd></div>'
      + '<div class="comptes__total"><dt>Total TTC</dt><dd>' + PL.euros(total) + '</dd></div></dl>'
      + '<button type="button" class="btn btn--large" data-valider' + (m.length ? ' aria-disabled="true"' : '') + '>Ajouter le lot au panier</button>'
      + (m.length ? '<p class="recap__manque">' + m.join(' ') + '</p>' : '')
      + (complet && n === 3 ? '<button type="button" class="lien" data-passer>Passer au lot de 5 pour 15 %</button>' : '')
      + '<p class="recap__note">Échange de taille gratuit pendant 30\u00a0jours, pièce par pièce.</p>';
    zRecap.innerHTML = h;
    zBarre.innerHTML = '<p>Lot de ' + n + (complet ? ', −' + Math.round(taux * 100) + ' %' : ', ' + faits.length + ' sur ' + n) + '<b>' + PL.euros(total) + '</b></p>'
      + '<button type="button" class="btn btn--petit" data-valider' + (m.length ? ' aria-disabled="true"' : '') + '>Ajouter le lot</button>';
  }
  function valider() {
    var m = manques();
    if (m.length) {
      PL.dire(m[0]);
      var souci = $('.place__etat--alerte', zPlaces) || $('.place--vide', zPlaces);
      if (souci) souci.closest('li').scrollIntoView({ block: 'center', behavior: PL.calme ? 'auto' : 'smooth' });
      return;
    }
    /* On ne garde que les enfants servis, dans l'ordre. */
    var rangs = [], noms = [];
    gamins.forEach(function (g, k) {
      if (!places.some(function (pl) { return pl && pl.e === k; })) return;
      var a = PL.age(g.age);
      rangs[k] = noms.length; noms.push(PL.nomEnfant(g, k) + (a ? ', ' + a.nom : ''));
    });
    PL.panier.ajouterLot(remplies().map(function (pl) { return { id: pl.id, c: pl.c, t: pl.t, e: rangs[pl.e] }; }), noms);
    PL.panier.ouvrir();
  }
  function surRecap(ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.hasAttribute('data-valider')) valider();
    if (b.hasAttribute('data-passer')) { n = 5; peindreTout(); $('#format input:checked').focus(); }
  }
  zRecap.addEventListener('click', surRecap);
  zBarre.addEventListener('click', surRecap);

  function peindreTout() { peindreFormat(); peindrePlaces(); peindreRecap(); }
  accorder();
  peindreGamins(); peindreRayon(); peindreTout();
})();
