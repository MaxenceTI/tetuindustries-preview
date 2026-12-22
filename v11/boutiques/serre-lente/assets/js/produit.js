/* Serre Lente : la fiche d'une plante.
   Choix de la taille du pot (le dessin et la toise suivent), fiche d'entretien en cinq jauges dessinées. */
(function () {
  'use strict';
  var SL = window.SL, $ = SL.$, $$ = SL.$$;
  var q = SL.params(), p = SL.plante(q.p) || SL.PLANTES[0];
  var pot = +q.pot >= 0 && p.pots[+q.pot] ? +q.pot : 1;

  document.title = p.nom + ' (' + p.latin + '), Serre Lente';
  $('#fil-nom').textContent = p.nom;
  $('#f-planche').textContent = SL.planche(p);
  $('#f-famille').textContent = p.famille;
  $('#f-origine').textContent = p.famille + ' · ' + p.origine;
  $('#f-nom').textContent = p.nom;
  $('#f-latin').textContent = p.latin;
  $('#f-legende').textContent = p.latin;
  $('#f-accroche').innerHTML = p.accroche;
  $('#f-texte').innerHTML = p.texte;
  $('#f-dessin').innerHTML = SL.photo(p.id, { titre: p.nom + ', ' + p.latin + ', en pot', sizes: '(max-width: 900px) 92vw, 44vw', urgent: true });

  /* ---------- Taille du pot ---------- */
  var zp = $('#f-pots'), noms = ['Petit', 'Moyen', 'Grand'];
  p.pots.forEach(function (po, i) {
    var e = [.62, .8, 1][i];
    zp.insertAdjacentHTML('beforeend', '<div class="pot-choix"><input type="radio" name="pot" id="pot-' + i + '" value="' + i + '"' + (i === pot ? ' checked' : '') + '>'
      + '<label for="pot-' + i + '"><svg viewBox="0 0 40 44" aria-hidden="true"><g transform="translate(20 44) scale(' + e + ') translate(-20 -44)" fill="#CC8D6B" stroke="#2E2731" stroke-width="' + (1.3 / e).toFixed(2) + '" stroke-linejoin="round"><path d="M8 18l3.500 24a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2L32 18z"/><rect x="5" y="10" width="30" height="8" rx="1.500" fill="#DBA688"/></g></svg>'
      + '<b>' + noms[i] + '</b><small>Pot ' + po.d + '&nbsp;cm</small><small>Plante ' + SL.hauteur(po.h) + '</small></label></div>');
  });
  var g = $('#f-dessin .plante__g') || $('#f-dessin .plante-photo'), btn = $('#f-ajouter'), maxi = p.pots[p.pots.length - 1].h;
  function poser() {
    var po = p.pots[pot];
    $('#f-prix').innerHTML = SL.euros(po.prix);
    btn.innerHTML = 'Ajouter au panier, ' + SL.euros(po.prix);
    if (g) g.style.transform = 'scale(' + (g.classList.contains('plante-photo') ? [.86, .93, 1][pot] : [.7, .85, 1][pot]) + ')';
    var t = $('#f-toise');
    t.innerHTML = '≈ ' + SL.hauteur(po.h);
    var haut = 40; try { haut = g.getBBox().y; }  catch (e) { /* dessin pas encore mesurable */ }
    t.style.setProperty('--h', Math.round((368 - haut) * [.7, .85, 1][pot] / 368 * 100));
    try { history.replaceState(null, '', location.pathname + '?p=' + p.id + '&pot=' + pot); } catch (e) { /* ouvert en fichier local */ }
  }
  zp.addEventListener('change', function (e) { pot = +e.target.value; poser(); if (vue === 'echelle') montrer('echelle'); });
  btn.addEventListener('click', function () {
    SL.panier.ajouter(p.id, pot); SL.dire(p.nom + ' ajoutée au panier.');
    SL.voler(vue === 'photo' ? g : $('.vue.est-active'), SL.panier.ouvrir);
  });

  /* ---------- Galerie : la photo, puis trois vues qui n'en sont pas, et le disent ---------- */
  var dessinBox = $('.fiche__dessin'), legende = $('#f-legende'), vue = 'photo';
  var SIL = 'M25.4 21.8C25.4 25 22.5 26.4 17 27.5C12 28.5 9.5 32 9 38L6.5 70C6 78 5.5 86 5 93C4.8 97 6.5 100 8.5 99.5C10.5 99 11 95 11.2 91L13.5 68L15.6 47C17 60 17.5 72 16.5 84C15.5 96 15.8 104 16.5 112L19 150L20 166C19 169 14.5 171 14 173.5L14 175L26.5 175L26.5 168L27.2 140L28 99L28.8 140L29.5 168L29.5 175L42 175L42 173.5C41.5 171 37 169 36 166L37 150L39.5 112C40.2 104 40.5 96 39.5 84C38.5 72 39 60 40.4 47L42.5 68L44.8 91C45 95 45.5 99 47.5 99.5C49.5 100 51.2 97 51 93C50.5 86 50 78 49.5 70L47 38C46.5 32 44 28.5 39 27.5C33.5 26.4 30.6 25 30.6 21.8Z';
  var photoSrc = 'assets/img/' + p.id + '-1280.webp';
  var VUES = {
    photo: ['Photo', p.latin],
    echelle: ['À l’échelle', 'À l’échelle, à côté d’une silhouette de 1,70\u00a0m'],
    planche: ['Planche', 'Planche dessinée, ' + p.latin],
    detail: ['Détail', 'Détail du feuillage, photo agrandie']
  };
  function echelle() {
    var po = p.pots[pot], k = po.h / 328, w = 320 * k, x = 205 - w / 2;
    return '<svg class="echelle" viewBox="0 0 300 205" role="img" aria-label="Silhouette de 1,70 mètre à côté de la plante, ' + SL.hauteur(po.h) + ' environ">'
      + '<path class="echelle__sol" d="M6 196H294"/>'
      + '<g class="echelle__sil" transform="translate(42 ' + (196 - 170) + ') scale(' + (170 / 175).toFixed(3) + ')"><ellipse cx="28" cy="10.6" rx="7.3" ry="10"/><path d="' + SIL + '"/></g>'
      + '<text x="69" y="' + (196 - 174) + '" text-anchor="middle">1,70 m</text>'
      + SL.dessin(p.id).replace('<svg class="plante"', '<svg x="' + x.toFixed(1) + '" y="' + (196 - 368 * k).toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + (400 * k).toFixed(1) + '"')
      + '<path class="echelle__cote" d="M' + (x + w + 6).toFixed(1) + ' 196V' + (196 - po.h).toFixed(1) + 'M' + (x + w + 2).toFixed(1) + ' ' + (196 - po.h).toFixed(1) + 'h8"/>'
      + '<text x="' + (x + w + 12).toFixed(1) + '" y="' + (199 - po.h / 2).toFixed(1) + '">' + SL.hauteur(po.h) + '</text></svg>';
  }
  function contenu(v) {
    if (v === 'echelle') return echelle();
    if (v === 'planche') return SL.dessin(p.id, { titre: 'Planche dessinée, ' + p.nom });
    return '<img class="vue__detail" src="' + photoSrc + '" alt="' + p.nom + ', détail du feuillage" width="800" height="1000" decoding="async">';
  }
  function montrer(v) {
    vue = v;
    dessinBox.setAttribute('data-vue', v);
    $$('.vue', dessinBox).forEach(function (e) { e.remove(); });
    if (v !== 'photo') dessinBox.insertAdjacentHTML('beforeend', '<div class="vue est-active">' + contenu(v) + '</div>');
    legende.textContent = VUES[v][1];
    $$('.vues button').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vue') === v)); });
  }
  var mini = '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="M3 36h34"/><circle cx="11" cy="9" r="3"/><path d="M11 12v12M11 24l-4 12M11 24l4 12M6 17h10"/><path d="M24 36l1.5-8h8L35 36zM29.5 28c0-6-3-9-6-11M29.5 28c0-5 2-9 6-10"/></svg>';
  var vh = '<div class="vues" role="group" aria-label="Vues de la plante">';
  Object.keys(VUES).forEach(function (k) {
    var vis = k === 'photo' ? '<img src="assets/img/' + p.id + '-480.webp" alt="" width="480" height="600" loading="lazy" decoding="async">'
      : k === 'detail' ? '<img class="vue__detail" src="assets/img/' + p.id + '-480.webp" alt="" width="480" height="600" loading="lazy" decoding="async">'
      : k === 'echelle' ? mini : SL.dessin(p.id);
    vh += '<button type="button" data-vue="' + k + '" aria-pressed="' + (k === 'photo') + '"><span class="vues__vis">' + vis + '</span>' + VUES[k][0] + '</button>';
  });
  legende.insertAdjacentHTML('afterend', vh + '</div>');
  $('.vues').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) montrer(b.getAttribute('data-vue')); });
  dessinBox.setAttribute('data-vue', 'photo');
  poser();

  /* ---------- Les cinq jauges ---------- */
  function crans(nb, fn) { var h = ''; for (var i = 1; i <= nb; i++) h += fn(i); return h; }
  var fen = function (i) {
    var cls = i === p.ideal ? ' est-ideale' : (i >= p.lum[0] && i <= p.lum[1] ? ' est-toleree' : '');
    var niv = [30, 22, 12, 4][i - 1];
    return '<svg class="cran' + cls + '" viewBox="0 0 34 42" aria-hidden="true"><path d="M3 41V16a14 14 0 0 1 28 0v25z"/><path d="M17 2v39M3 21h28" opacity=".4"/>'
      + (cls ? '<path class="plein" d="M4 ' + (niv + 8) + 'h26v' + (32 - niv) + 'H4z"/>' : '') + (i === 4 ? '<circle cx="17" cy="12" r="3.200"/>' : '') + '</svg>';
  };
  var gte = function (i) { return '<svg class="cran' + (i <= p.eau ? ' est-pleine' : '') + '" viewBox="0 0 34 42" aria-hidden="true"><path d="M17 4c7 9.500 12 15.500 12 22a12 12 0 0 1-24 0c0-6.500 5-12.500 12-22z"/></svg>'; };
  var fle = function (i) { return '<svg class="cran' + (i <= p.diff ? ' est-pleine' : '') + '" viewBox="0 0 34 42" aria-hidden="true"><path d="M5 38C5 20 14 8 30 5c1 17-8 31-25 33zM5 38l15-19"/></svg>'; };
  var toise = (function () {
    var H = 70, k = H / 240, hp = Math.max(4, p.adulte * k), hh = 170 * k;
    return '<svg width="110" height="74" viewBox="0 0 110 74" aria-hidden="true" fill="none" stroke="#2E2731" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round">'
      + '<path d="M2 72h106" opacity=".5"/>'
      + '<g opacity=".45"><circle cx="24" cy="' + (72 - hh + 6) + '" r="5.500"/><path d="M24 ' + (72 - hh + 12) + 'v' + (hh * .42) + 'M24 ' + (72 - hh + 12 + hh * .42) + 'l-6 ' + (hh * .58 - 12) + 'M24 ' + (72 - hh + 12 + hh * .42) + 'l6 ' + (hh * .58 - 12) + 'M14 ' + (72 - hh + 30) + 'l10-10 10 10"/></g>'
      + '<path d="M58 72V' + (72 - hp).toFixed(1) + 'h22V72" fill="#F1DFE3" stroke="#7A2E4F"/>'
      + '<path d="M88 ' + (72 - hp).toFixed(1) + 'h8M92 ' + (72 - hp).toFixed(1) + 'V72" stroke="#7A2E4F" stroke-dasharray="2 3"/></svg>';
  })();
  var surete = '<svg width="74" height="74" viewBox="0 0 74 74" aria-hidden="true" fill="none" stroke="' + (p.sure ? '#3F7352' : '#7A2E4F') + '" stroke-width="1.500" stroke-linecap="round" stroke-linejoin="round">'
    + '<circle cx="37" cy="37" r="33" fill="' + (p.sure ? '#DCE7D6' : '#F1DFE3') + '"/><circle cx="24" cy="30" r="4"/><circle cx="34" cy="22" r="4"/><circle cx="45" cy="24" r="4"/><circle cx="52" cy="33" r="4"/><path d="M27 47c0-7 5-12 11-12s11 4 11 11c0 5-3.500 7-7 7-2.200 0-3-1.200-5-1.200s-3 1.400-5 1.400c-3 0-5-2.200-5-6.200z"/>'
    + (p.sure ? '<path d="M50 54l5 5 9-10" stroke-width="2.600"/>' : '<path d="M12 12l50 50" stroke-width="2.600"/>') + '</svg>';
  var L = SL.LUMIERES;
  var j = [
    ['Lumière', '<span class="sr">Tolère de ' + L[p.lum[0] - 1].nom.toLowerCase() + ' à ' + L[p.lum[1] - 1].nom.toLowerCase() + ', idéal&nbsp;: ' + L[p.ideal - 1].nom.toLowerCase() + '.</span>' + crans(4, fen), L[p.ideal - 1].nom, p.lumTxt],
    ['Arrosage', '<span class="sr">Besoin en eau&nbsp;: ' + p.eau + ' sur 3.</span>' + crans(3, gte), SL.EAUX[p.eau - 1].rythme, p.eauTxt],
    ['Toxicité', surete, p.sure ? 'Sans danger' : 'À tenir à distance', p.toxTxt],
    ['Taille adulte', toise, SL.hauteur(p.adulte), 'En intérieur, après plusieurs années. À côté, une silhouette de 1,70&nbsp;m donne l’échelle.'],
    ['Difficulté', '<span class="sr">Difficulté&nbsp;: ' + p.diff + ' sur 3.</span>' + crans(3, fle), SL.NIVEAUX[p.diff - 1].plante, ['Elle pardonne presque tout. Idéale pour une première plante.', 'Quelques repères à suivre, et elle se débrouille.', 'Elle demande de la régularité et un œil attentif.'][p.diff - 1]]
  ];
  var h = '';
  j.forEach(function (x, i) {
    h += '<div class="jauge" data-apparait style="--i:' + i + '"><div class="jauge__dessin">' + x[1] + '</div><div><p class="etq">' + x[0] + '</p><h3>' + x[2] + '</h3></div><p>' + x[3] + '</p></div>';
  });
  $('#f-entretien').innerHTML = h;
  var s = '';
  p.signes.forEach(function (x, i) { s += '<li data-apparait style="--i:' + i + '"><span class="etq etq--prune">Si vous voyez</span><b>' + x[0] + '</b><span>' + x[1] + '</span></li>'; });
  $('#f-signes').innerHTML = s;

  /* ---------- Voisines : celles qui acceptent la même lumière ---------- */
  var v = SL.PLANTES.filter(function (x) { return x.id !== p.id && p.ideal >= x.lum[0] && p.ideal <= x.lum[1]; })
    .sort(function (a, b) { return (b.sure === p.sure) - (a.sure === p.sure); }).slice(0, 4);
  v.forEach(function (x, i) { $('#f-voisines').appendChild(SL.carte(x, i)); });
})();
