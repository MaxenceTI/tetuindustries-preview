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
  zp.addEventListener('change', function (e) { pot = +e.target.value; poser(); });
  btn.addEventListener('click', function () { SL.panier.ajouter(p.id, pot); SL.dire(p.nom + ' ajoutée au panier.'); SL.panier.ouvrir(); });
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
    ['Taille adulte', toise, SL.hauteur(p.adulte), 'En intérieur, après plusieurs années. La silhouette mesure 1,70&nbsp;m.'],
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
