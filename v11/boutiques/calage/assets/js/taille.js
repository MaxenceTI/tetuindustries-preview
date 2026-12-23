/* =========================================================================
   Calage : trouver la bonne taille. On saisit L × l × h de l'objet,
   l'outil compare toutes les boîtes du catalogue et dessine le résultat.
   Boutique.taille(conteneur, { modele, surChoix })
   ========================================================================= */
(function () {
  'use strict';
  var C = window.Calage, D = window.Dessins, B = window.Boutique;

  var CALAGES = [
    { id: '0', nom: 'Aucun', detail: 'objet solide', mm: 0 },
    { id: '10', nom: 'Standard', detail: '1 cm par côté', mm: 10 },
    { id: '30', nom: 'Fragile', detail: '3 cm par côté', mm: 30 }
  ];
  var OBJETS = [
    { nom: 'Livre de poche', d: [18, 11, 2.5], c: '0' }, { nom: 'Bougie', d: [9, 9, 11], c: '10' },
    { nom: 'Mug', d: [12, 9, 10], c: '30' }, { nom: 'Chaussures', d: [33, 20, 12], c: '0' },
    { nom: 'Bouteille 75 cl', d: [31, 8, 8], c: '10' }
  ];
  B.OBJETS = OBJETS;
  var BOITES = C.LISTE.filter(function (f) { return C.modele(f.modele).boite; });

  /* Renvoie les boîtes qui contiennent l'objet (mm) avec la marge par côté, de la plus ajustée à la plus large. */
  function chercher(obj, marge) {
    var o = obj.slice().sort(function (a, b) { return b - a; }), res = [];
    BOITES.forEach(function (f) {
      var b = f.dims.map(function (v, i) { return { v: v, i: i }; }).sort(function (x, y) { return y.v - x.v; }), k, pos = [0, 0, 0];
      for (k = 0; k < 3; k++) { if (b[k].v < o[k] + 2 * marge) return; pos[b[k].i] = o[k]; }
      var vb = f.dims[0] * f.dims[1] * f.dims[2];
      res.push({ f: f, m: C.modele(f.modele), obj: pos, jeu: [f.dims[0] - pos[0], f.dims[1] - pos[1], f.dims[2] - pos[2]], plein: (o[0] * o[1] * o[2]) / vb, vol: vb });
    });
    res.sort(function (a, b) { return a.vol - b.vol || a.f.prix[0] - b.f.prix[0]; });
    /* un seul format par modèle dans les trois premiers, pour proposer de vraies alternatives */
    var vus = {}, tri = [], reste = [];
    res.forEach(function (r) { if (!vus[r.m.id]) { vus[r.m.id] = 1; tri.push(r); } else reste.push(r); });
    return tri.concat(reste).slice(0, 3).sort(function (a, b) { return a.vol - b.vol; });
  }
  /* libellés des onglets : une boîte de même volume n'est pas « plus grande » */
  function nommer(l) {
    var plus = ['Un peu plus grande', 'Plus grande encore'], k = 0;
    return l.map(function (x, i) {
      if (!i) return 'La plus ajustée';
      if (x.vol === l[i - 1].vol) return 'Même taille, autre modèle';
      return plus[Math.min(k++, 1)];
    });
  }
  function lire(v) { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; }
  function conseil(r) {
    var j = Math.max(r.jeu[0], r.jeu[1], r.jeu[2]);
    if (j <= 12) return 'Ajustement serré : une feuille de <a href="produit.html?p=papier-soie">papier de soie</a> suffit à protéger les surfaces.';
    if (j <= 60) return 'Comblez le jeu avec du <a href="produit.html?p=papier-calage">papier kraft froissé</a> ou un nid de <a href="produit.html?p=frisure">frisure</a>.';
    return 'Jeu important : calez sur toutes les faces avec du <a href="produit.html?p=papier-calage">papier kraft froissé</a>.';
  }

  function taille(racine, opt) {
    opt = opt || {};
    var uid = 't' + Math.random().toString(36).slice(2, 6), etat = { res: [], choix: 0, obj: [20, 14, 6], calage: '10' };
    racine.innerHTML = '<div class="taille">' +
      '<form class="taille__form" novalidate>' +
      '<p class="taille__tete"><span>Votre objet</span><span>L × l × h</span></p>' +
      '<div class="taille__corps">' +
      '<div class="taille__dims">' +
      ['Longueur', 'Largeur', 'Hauteur'].map(function (n, i) {
        return '<div class="champ champ--unite"><label for="' + uid + i + '">' + n + '</label><input id="' + uid + i + '" type="text" inputmode="decimal" autocomplete="off" value="' + String(etat.obj[i]).replace('.', ',') + '" data-dim="' + i + '"><span class="unite" aria-hidden="true">cm</span></div>';
      }).join('') + '</div>' +
      '<p class="champ__err" data-err role="alert"></p>' +
      '<fieldset><legend class="legende" style="margin-bottom:6px">Calage souhaité</legend><div class="segments">' +
      CALAGES.map(function (c) { return '<label><input type="radio" name="' + uid + 'c" value="' + c.id + '"' + (c.id === etat.calage ? ' checked' : '') + '><span>' + c.nom + '<small>' + c.detail + '</small></span></label>'; }).join('') +
      '</div></fieldset>' +
      '<div><p class="legende" style="margin-bottom:6px">Essayer avec</p><div class="puces">' +
      OBJETS.map(function (o, i) { return '<button type="button" class="puce" data-objet="' + i + '">' + o.nom + '</button>'; }).join('') + '</div></div>' +
      '<button type="submit" class="btn btn--plein btn--bloc">Trouver ma boîte' + B.ico('fleche', 'ico--fl') + '</button>' +
      '</div></form>' +
      '<div class="taille__res" data-res aria-live="polite"></div></div>';

    var form = B.$('form', racine), zone = B.$('[data-res]', racine), err = B.$('[data-err]', racine);

    function fiche() {
      var r = etat.res[etat.choix], f = r.f, m = r.m, meme = opt.modele === m.id,
        plein = Math.round(r.plein * 100), noms = nommer(etat.res);
      return '<div class="taille__choix" role="tablist" aria-label="Boîtes proposées">' +
        etat.res.map(function (x, i) {
          return '<button type="button" class="taille__onglet" role="tab" aria-selected="' + (i === etat.choix) + '" data-choix="' + i + '"><b>' + (i + 1) + '. ' + noms[i] + '</b><span>' + B.esc(x.m.court) + '</span><i>' + x.f.dims.join(' × ') + '</i></button>';
        }).join('') + '</div>' +
        '<div class="taille__fiche" role="tabpanel">' +
        '<div class="taille__schema trame">' + D.schema(f.dims, r.obj, { titre: 'Objet de ' + r.obj.join(' × ') + ' mm dans une boîte de ' + f.dims.join(' × ') + ' mm' }) + '</div>' +
        '<div class="taille__infos">' +
        '<h3><small>' + f.ref + '</small>' + B.esc(m.court) + '</h3>' +
        '<p class="taille__dimsb">' + f.dims.join(' × ') + ' mm <small>intérieur</small></p>' +
        '<dl class="jeux"><div><dt>Jeu long.</dt><dd>' + Math.round(r.jeu[0]) + ' mm</dd></div><div><dt>Jeu larg.</dt><dd>' + Math.round(r.jeu[1]) + ' mm</dd></div><div><dt>Jeu haut.</dt><dd>' + Math.round(r.jeu[2]) + ' mm</dd></div></dl>' +
        '<div class="jauge"><p class="jauge__l"><span>Volume occupé par l’objet</span><b>' + plein + ' %</b></p><div class="jauge__b" style="--v:' + r.plein.toFixed(3) + '"><span></span></div></div>' +
        '<p class="taille__note">' + conseil(r) + '</p>' +
        '<p class="taille__prix"><b>' + C.euro(f.prix[0]) + '</b><span>l’unité par ' + m.paliers[0] + ', ' + C.euro(f.prix[f.prix.length - 1]) + ' par ' + C.nombre(m.paliers[m.paliers.length - 1]) + '</span></p>' +
        '<div class="taille__actions">' +
        (meme ? '<button type="button" class="btn btn--plein btn--petit" data-prendre="' + f.ref + '">Choisir ce format</button>'
          : '<a class="btn btn--plein btn--petit" href="' + C.lien(f) + '">Voir cette boîte' + B.ico('fleche', 'ico--fl') + '</a>') +
        '<button type="button" class="btn btn--petit" data-ajout="' + f.ref + '">Ajouter ' + f.lot + ' au panier</button>' +
        '</div></div></div>';
    }
    function rendre() {
      if (!etat.res.length) {
        zone.innerHTML = '<div class="taille__vide"><h3 class="t3">Aucune boîte standard ne convient</h3>' +
          '<p>Avec ce calage, votre objet dépasse nos formats. La plus grande caisse du catalogue mesure 600 × 400 × 400 mm à l’intérieur.</p>' +
          '<div class="taille__actions"><button type="button" class="btn btn--encre" data-surmesure>Demander un format sur mesure</button>' +
          (etat.calage !== '0' ? '<button type="button" class="btn" data-sans>Essayer sans calage</button>' : '') + '</div></div>';
        return;
      }
      zone.innerHTML = fiche();
    }
    function calculer() {
      var d = B.$$('[data-dim]', form).map(function (i) { return lire(i.value); });
      if (d.some(function (v) { return !v; })) { err.textContent = 'Indiquez les trois dimensions de l’objet, en centimètres.'; return false; }
      if (d.some(function (v) { return v > 300; })) { err.textContent = 'Les dimensions se saisissent en centimètres.'; return false; }
      err.textContent = '';
      etat.obj = d;
      etat.calage = (B.$('input[type=radio]:checked', form) || {}).value || '0';
      etat.res = chercher(d.map(function (v) { return Math.round(v * 10); }), +etat.calage);
      etat.choix = 0;
      rendre();
      return true;
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); calculer(); });
    form.addEventListener('change', function (e) { if (e.target.type === 'radio') calculer(); });
    racine.addEventListener('click', function (e) {
      var b;
      if ((b = e.target.closest('[data-objet]'))) {
        var o = OBJETS[+b.getAttribute('data-objet')];
        B.$$('[data-dim]', form).forEach(function (i, k) { i.value = String(o.d[k]).replace('.', ','); });
        B.$$('input[type=radio]', form).forEach(function (r) { r.checked = r.value === o.c; });
        B.$$('[data-objet]', form).forEach(function (p) { p.setAttribute('aria-pressed', p === b ? 'true' : 'false'); });
        calculer(); return;
      }
      if ((b = e.target.closest('[data-choix]'))) {
        etat.choix = +b.getAttribute('data-choix'); rendre();
        var n = B.$('[data-choix="' + etat.choix + '"]', zone); if (n) n.focus();
        return;
      }
      if ((b = e.target.closest('[data-ajout]'))) { var f = C.format(b.getAttribute('data-ajout')); B.ajouter(f.ref, f.lot); return; }
      if ((b = e.target.closest('[data-prendre]'))) { if (opt.surChoix) opt.surChoix(b.getAttribute('data-prendre')); return; }
      if ((b = e.target.closest('[data-sans]'))) { B.$$('input[type=radio]', form).forEach(function (r) { r.checked = r.value === '0'; }); calculer(); return; }
      if ((b = e.target.closest('[data-surmesure]'))) {
        B.ouvrirDevis([], b, 'Format sur mesure pour un objet de ' + etat.obj.join(' × ').replace(/\./g, ',') + ' cm.');
      }
    });
    form.addEventListener('input', function (e) { if (e.target.hasAttribute('data-dim')) B.$$('[data-objet]', form).forEach(function (p) { p.removeAttribute('aria-pressed'); }); });
    calculer();
  }

  B.taille = taille;
  B.chercherBoite = chercher;
})();
