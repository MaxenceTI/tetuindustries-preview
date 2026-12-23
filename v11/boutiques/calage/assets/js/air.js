/* =========================================================================
   Calage : ce que pèse l'air. On saisit l'objet, le poids du colis et le
   carton utilisé aujourd'hui ; l'outil cherche la boîte ajustée du catalogue
   et compare les deux : poids volumétrique (L × l × h en cm / 5 000), poids
   taxé (le plus lourd des deux), vide à combler et papier de calage.
   Les deux boîtes sont dessinées à la même échelle.
   ========================================================================= */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var C = window.Calage, D = window.Dessins, B = window.Boutique, racine = B.$('[data-air]');
  if (!racine || !B.chercherBoite) return;

  var EXEMPLES = [
    { nom: 'Un mug dans une caisse de 40', obj: [12, 9, 10], kg: 0.6, carton: [40, 30, 30], fragile: true },
    { nom: 'Deux romans dans une boîte à chaussures', obj: [21, 14, 6], kg: 0.9, carton: [35, 25, 15], fragile: false },
    { nom: 'Un pull plié dans un grand carton', obj: [30, 25, 6], kg: 0.5, carton: [50, 40, 30], fragile: false }
  ];
  var PAPIER = C.format('CK-7015'), PRIX_METRE = PAPIER.prix[0] / 150;
  var uid = 'air' + Math.random().toString(36).slice(2, 6);
  var etat = { obj: EXEMPLES[0].obj, kg: EXEMPLES[0].kg, carton: EXEMPLES[0].carton, fragile: true, mois: 200 };

  function nb(v, d) { return v.toLocaleString('fr-FR', { minimumFractionDigits: d, maximumFractionDigits: d }); }
  function kg(v) { return nb(v, 1) + ' kg'; }
  function lire(v) { v = parseFloat(String(v).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; }
  function champs(cle, vals, lib) {
    return '<fieldset class="air__dims"><legend class="legende">' + lib + '</legend><div class="air__trois">' +
      ['Longueur', 'Largeur', 'Hauteur'].map(function (n, i) {
        return '<div class="champ champ--unite"><label for="' + uid + cle + i + '">' + n + '</label><input id="' + uid + cle + i + '" type="text" inputmode="decimal" autocomplete="off" value="' + nb(vals[i], 0) + '" data-' + cle + '="' + i + '"><span class="unite" aria-hidden="true">cm</span></div>';
      }).join('') + '</div></fieldset>';
  }

  racine.innerHTML = '<div class="air__outil">' +
    '<form class="air__form" novalidate>' +
    '<p class="air__tete"><span>Votre envoi</span><span>en cm et en kg</span></p>' +
    '<div class="air__corps">' +
    champs('o', etat.obj, 'L’objet') +
    champs('c', etat.carton, 'Le carton que vous utilisez') +
    '<div class="air__deux">' +
    '<div class="champ champ--unite"><label for="' + uid + 'kg">Poids du colis fermé</label><input id="' + uid + 'kg" type="text" inputmode="decimal" autocomplete="off" value="' + nb(etat.kg, 1) + '" data-kg><span class="unite" aria-hidden="true">kg</span></div>' +
    '<div class="champ champ--unite"><label for="' + uid + 'm">Colis par mois</label><input id="' + uid + 'm" type="text" inputmode="numeric" autocomplete="off" value="' + etat.mois + '" data-mois><span class="unite" aria-hidden="true">colis</span></div>' +
    '</div>' +
    '<label class="air__case"><input type="checkbox" data-fragile checked><span>Objet fragile&nbsp;: 3&nbsp;cm de calage par face <small>sinon 1&nbsp;cm</small></span></label>' +
    '<p class="champ__err" data-air-err role="alert"></p>' +
    '<div><p class="legende" style="margin-bottom:6px">Essayer avec</p><div class="puces">' +
    EXEMPLES.map(function (x, i) { return '<button type="button" class="puce" data-exemple="' + i + '"' + (i ? '' : ' aria-pressed="true"') + '>' + x.nom + '</button>'; }).join('') + '</div></div>' +
    '<button type="submit" class="btn btn--plein btn--bloc">Peser l’air' + B.ico('fleche', 'ico--fl') + '</button>' +
    '</div></form>' +
    '<div class="air__res" data-air-res aria-live="polite"></div></div>';

  var form = B.$('form', racine), zone = B.$('[data-air-res]', racine), err = B.$('[data-air-err]', racine);

  function boiteCm(f) { return f.dims.map(function (v) { return v / 10; }); }
  function bilan(cm, obj) {
    var vol = cm[0] * cm[1] * cm[2], vo = obj[0] * obj[1] * obj[2], pv = C.poidsVolumetrique(cm), taxe = Math.max(etat.kg, pv);
    return { cm: cm, pv: pv, taxe: taxe, air: 1 - vo / vol, vide: (vol - vo) / 1000 };
  }
  /* place l'objet dans la boîte en alignant les plus grands côtés, en mm */
  function placer(boiteMm, objMm) {
    var o = objMm.slice().sort(function (a, b) { return b - a; }),
      b = boiteMm.map(function (v, i) { return { v: v, i: i }; }).sort(function (x, y) { return y.v - x.v; }), pos = [0, 0, 0];
    for (var k = 0; k < 3; k++) pos[b[k].i] = o[k];
    return pos;
  }
  function colonne(titre, sous, dessin, bl, cls) {
    return '<div class="air__col' + (cls ? ' ' + cls : '') + '"><p class="air__col-t"><b>' + titre + '</b><span>' + sous + '</span></p>' +
      '<div class="air__dessin trame">' + dessin + '</div>' +
      '<dl class="air__chiffres">' +
      '<div><dt>Poids volumétrique</dt><dd>' + kg(bl.pv) + '</dd></div>' +
      '<div><dt>Poids taxé</dt><dd><b>' + kg(bl.taxe) + '</b></dd></div>' +
      '<div><dt>Vide à combler</dt><dd>' + nb(bl.vide, 1) + ' L <small>' + Math.round(bl.air * 100) + ' % d’air</small></dd></div>' +
      '</dl></div>';
  }
  function rendre() {
    var objMm = etat.obj.map(function (v) { return Math.round(v * 10); }), cMm = etat.carton.map(function (v) { return Math.round(v * 10); }),
      marge = etat.fragile ? 30 : 10, tri = function (l) { return l.slice().sort(function (a, b) { return b - a; }); },
      oT = tri(objMm), cT = tri(cMm);
    if (oT[0] > cT[0] || oT[1] > cT[1] || oT[2] > cT[2]) {
      zone.innerHTML = '<div class="taille__vide"><h3 class="t3">L’objet ne rentre pas dans ce carton</h3><p>Vérifiez les mesures&nbsp;: elles se saisissent en centimètres, l’objet d’abord, le carton ensuite.</p></div>';
      return;
    }
    var res = B.chercherBoite(objMm, marge), now = bilan(etat.carton, etat.obj);
    if (!res.length) {
      zone.innerHTML = '<div class="taille__vide"><h3 class="t3">Aucun format standard plus ajusté</h3><p>Avec ce calage, l’objet dépasse nos boîtes. Un format sur mesure se chiffre sur devis.</p>' +
        '<div class="taille__actions"><button type="button" class="btn btn--encre" data-air-devis>Demander un format sur mesure</button></div></div>';
      return;
    }
    var r = res[0], f = r.f, m = r.m, adj = bilan(boiteCm(f), etat.obj),
      pos1 = placer(cMm, objMm), pos2 = r.obj,
      o = { w: 360, h: 280 },
      k = Math.min(D.echelleSchema(cMm, pos1, o), D.echelleSchema(f.dims, pos2, o));
    var dejaBien = adj.cm[0] * adj.cm[1] * adj.cm[2] >= now.cm[0] * now.cm[1] * now.cm[2] * 0.92;
    var gainKg = Math.max(0, now.taxe - adj.taxe), metres = Math.max(0, (now.vide - adj.vide) / C.LITRES_PAR_METRE),
      mois = etat.mois;
    var verdict;
    if (dejaBien) verdict = '<p class="air__verdict"><b>Votre carton est déjà bien choisi.</b> La boîte la plus proche du catalogue ne ferait pas mieux&nbsp;: gardez-le.</p>';
    else if (gainKg >= 0.1) verdict = '<p class="air__verdict"><b>Vous payez ' + kg(gainKg) + ' d’air par colis.</b> En express et à l’international, votre colis est taxé ' + kg(now.taxe) + ' pour ' + kg(etat.kg) + ' sur la balance. Dans la boîte ajustée, ' + kg(adj.taxe) + '.' +
      (mois ? ' Sur ' + C.nombre(mois) + ' colis par mois, cela fait <b>' + C.nombre(Math.round(gainKg * mois)) + ' kg</b> taxés en moins.' : '') + '</p>';
    else verdict = '<p class="air__verdict"><b>Ici, le poids réel l’emporte&nbsp;:</b> votre colis est taxé à son poids de balance dans les deux cartons. L’air vous coûte en calage et en place, pas en kilos.</p>';
    zone.innerHTML = verdict +
      '<div class="air__duo">' +
      colonne('Aujourd’hui', etat.carton.map(function (v) { return nb(v, 0); }).join(' × ') + ' cm', D.schema(cMm, pos1, { w: 360, h: 280, k: k, titre: 'Objet dans le carton actuel de ' + etat.carton.join(' × ') + ' cm' }), now) +
      colonne(dejaBien ? 'Au catalogue' : 'Ajusté', f.ref + ' · ' + boiteCm(f).map(function (v) { return nb(v, 0); }).join(' × ') + ' cm', D.schema(f.dims, pos2, { w: 360, h: 280, k: k, titre: 'Objet dans la boîte ' + f.ref }), adj, dejaBien ? '' : 'air__col--ajuste') +
      '</div>' +
      (dejaBien ? '' : '<p class="air__papier">Vide en moins à combler&nbsp;: <b>' + nb(Math.max(0, now.vide - adj.vide), 1) + ' L</b> par colis, soit environ ' + nb(metres, 0) + ' m de papier de calage de 70&nbsp;cm (' + C.euro(metres * PRIX_METRE) + ').</p>') +
      '<div class="taille__actions">' +
      '<a class="btn btn--plein btn--petit" href="' + C.lien(f) + '">Voir la boîte ' + f.ref + B.ico('fleche', 'ico--fl') + '</a>' +
      '<button type="button" class="btn btn--petit" data-air-ajout="' + f.ref + '">Ajouter ' + f.lot + ' au panier</button></div>' +
      '<p class="air__note">Diviseur de 5&nbsp;000&nbsp;: la règle la plus courante des messageries express et des envois à l’international. Chaque transporteur publie la sienne, vérifiez votre contrat. Pour les colis taxés au seul poids réel, l’air coûte quand même&nbsp;: en carton, en calage et en place dans le camion.</p>';
  }
  function calculer() {
    var o = B.$$('[data-o]', form).map(function (i) { return lire(i.value); }),
      c = B.$$('[data-c]', form).map(function (i) { return lire(i.value); }),
      p = lire(B.$('[data-kg]', form).value), mo = Math.round(lire(B.$('[data-mois]', form).value));
    if (o.some(function (v) { return !v; }) || c.some(function (v) { return !v; })) { err.textContent = 'Indiquez les trois dimensions de l’objet et du carton, en centimètres.'; return; }
    if (o.concat(c).some(function (v) { return v > 300; })) { err.textContent = 'Les dimensions se saisissent en centimètres.'; return; }
    if (!p || p > 70) { err.textContent = 'Indiquez le poids du colis fermé, en kilos (70 kg au plus).'; return; }
    err.textContent = '';
    etat.obj = o; etat.carton = c; etat.kg = p; etat.mois = Math.min(mo, 999999); etat.fragile = B.$('[data-fragile]', form).checked;
    rendre();
  }
  form.addEventListener('submit', function (e) { e.preventDefault(); calculer(); });
  form.addEventListener('change', function (e) { if (e.target.hasAttribute('data-fragile')) calculer(); });
  form.addEventListener('input', function () { B.$$('[data-exemple]', form).forEach(function (p) { p.removeAttribute('aria-pressed'); }); });
  racine.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-exemple]'))) {
      var x = EXEMPLES[+b.getAttribute('data-exemple')];
      B.$$('[data-o]', form).forEach(function (i, k) { i.value = nb(x.obj[k], 0); });
      B.$$('[data-c]', form).forEach(function (i, k) { i.value = nb(x.carton[k], 0); });
      B.$('[data-kg]', form).value = nb(x.kg, 1);
      B.$('[data-fragile]', form).checked = x.fragile;
      calculer();
      B.$$('[data-exemple]', form).forEach(function (p) { p.setAttribute('aria-pressed', p === b ? 'true' : 'false'); });
      return;
    }
    if ((b = e.target.closest('[data-air-ajout]'))) { var f = C.format(b.getAttribute('data-air-ajout')); B.ajouter(f.ref, f.lot); return; }
    if ((b = e.target.closest('[data-air-devis]'))) { B.ouvrirDevis([], b, 'Format sur mesure pour un objet de ' + etat.obj.join(' × ').replace(/\./g, ',') + ' cm.'); }
  });
  rendre();
});
