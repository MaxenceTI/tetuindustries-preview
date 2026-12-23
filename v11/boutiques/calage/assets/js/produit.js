/* =========================================================================
   Calage : fiche produit. Choix du format, grille de prix par quantité,
   total en direct, palier suivant, échantillon, devis, outil de taille.
   ========================================================================= */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var C = window.Calage, D = window.Dessins, B = window.Boutique, $ = B.$, $$ = B.$$;
  var achat = $('[data-achat]'); if (!achat) return;

  var qs = new URLSearchParams(location.search);
  var m = C.modele(qs.get('p')) || C.modele('boite-postale-kraft');
  var f = C.format(qs.get('f') || ''); if (!f || f.modele !== m.id) f = D.vedette(m);
  var fam = C.famille(m.famille), qte = m.paliers[0] * 2 < m.paliers[1] ? m.paliers[0] * 2 : m.paliers[0];
  var q0 = parseInt(qs.get('q'), 10); if (q0 > 0) qte = B.auLot(f, q0, f.lot);

  document.title = m.nom + ', prix par quantité, Calage';
  var md = $('meta[name=description]'); if (md) md.setAttribute('content', m.accroche + ' ' + m.formats.length + ' format' + (m.formats.length > 1 ? 's' : '') + ', prix par quantité dès ' + m.paliers[0] + ' ' + C.unite(m, m.paliers[0]) + '.');
  $('[data-fil]').insertAdjacentHTML('beforeend', '<li><a href="collection.html?famille=' + fam.id + '">' + fam.nom + '</a></li><li aria-current="page">' + m.court + '</li>');

  var larges = !m.formats[0].dims;
  achat.innerHTML =
    '<div class="achat__tete">' +
    '<p class="achat__ref"><b data-ref></b><span>' + fam.nom + '</span><span class="stock" data-stock></span></p>' +
    '<h1 class="t2">' + m.nom + '</h1>' +
    '<p class="achat__acc">' + m.accroche + '</p></div>' +
    '<div class="bloc"><p class="bloc__l"><span class="legende" id="l-format">Format' + (m.boite ? ' intérieur' : '') + '</span><small>' + (m.formats[0].dims ? (m.formats[0].dims.length === 3 ? 'L × l × h, en mm' : 'l × L, en mm') : (m.formats.length > 1 ? m.formats.length + ' au choix' : 'format unique')) + '</small></p>' +
    '<div class="formats' + (larges ? ' formats--large' : '') + '" role="radiogroup" aria-labelledby="l-format">' +
    m.formats.map(function (x) {
      return '<label class="format"><input type="radio" name="format" value="' + x.ref + '"' + (x === f ? ' checked' : '') + '><b>' + (x.dims ? x.dims.join(' × ') : x.label) + '</b><small>' + x.ref + (x.note ? ' · ' + x.note : '') + '</small><i>' + C.euro(x.prix[0]) + ' l’unité</i></label>';
    }).join('') + '</div></div>' +
    '<div class="bloc"><p class="bloc__l"><span class="legende" id="l-prix">Prix par quantité</span><small>prix pro, par ' + m.unite[0] + '</small></p>' +
    '<div class="paliers" style="--n:' + m.paliers.length + '" role="group" aria-labelledby="l-prix" data-paliers></div></div>' +
    '<div class="bloc"><label class="legende" for="qte">Quantité</label>' +
    '<div class="achat__q">' + B.qteHtml(f, qte, { grand: true, id: 'qte', nom: m.court }) + '<p data-colis></p></div></div>' +
    '<dl class="achat__tot" aria-live="polite"><div><dt>Prix unitaire</dt><dd data-unit></dd></div><div><dt>Total, TVA incluse</dt><dd data-total></dd></div></dl>' +
    '<div data-pouce aria-live="polite"></div>' +
    '<div class="achat__devis" data-devis-bloc hidden><p><b data-devis-t></b>À ce volume, le prix se discute : nous vous répondons sous une demi-journée ouvrée.</p><button type="button" class="btn btn--clair btn--petit" data-dev>Demander un devis</button></div>' +
    '<div class="achat__cta"><button type="button" class="btn btn--plein" data-ajouter></button>' +
    '<div class="achat__2"><button type="button" class="btn" data-ech>Recevoir un échantillon</button><button type="button" class="btn" data-dev>Demander un devis</button></div></div>' +
    '<ul class="achat__gar"><li>' + D.picto('camion') + '<span>Livraison offerte dès ' + C.euro(C.FRANCO) + ' d’achat, ' + C.euro(C.PORT) + ' en dessous</span></li>' +
    '<li>' + D.picto('paliers') + '<span>Le palier s’applique dès la quantité atteinte, sans code</span></li>' +
    '<li>' + D.picto('devis') + '<span>' + C.PAIEMENT + ', facture jointe à chaque commande</span></li></ul>';

  var champ = $('#qte'), vUnit = $('[data-unit]', achat), vTotal = $('[data-total]', achat), dernier = null;

  /* Trois vues du même dessin : le format coté, un détail agrandi, et, pour les boîtes,
     le plus grand objet de référence qui y entre (dessins, légendés comme tels). */
  var vue = 'format', vuesZ = document.createElement('div');
  vuesZ.className = 'vues'; vuesZ.setAttribute('role', 'group'); vuesZ.setAttribute('aria-label', 'Vues du dessin');
  $('.fiche__planche').insertAdjacentElement('afterend', vuesZ);
  function objetPour() {
    var ok = (B.OBJETS || []).filter(function (o) {
      var a = o.d.map(function (v) { return v * 10 + 2 * +o.c; }).sort(function (x, y) { return y - x; }), b = f.dims.slice().sort(function (x, y) { return y - x; });
      return a[0] <= b[0] && a[1] <= b[1] && a[2] <= b[2];
    });
    return ok.sort(function (x, y) { return y.d[0] * y.d[1] * y.d[2] - x.d[0] * x.d[1] * x.d[2]; })[0];
  }
  function dessiner() {
    var obj = m.boite && f.dims && f.dims.length === 3 ? objetPour() : null, h;
    if (vue === 'objet' && !obj) vue = 'format';
    var VUES = [['format', 'Le format'], ['detail', 'Détail']].concat(obj ? [['objet', 'Avec un objet']] : []);
    if (vue === 'objet') {
      var od = obj.d.map(function (v) { return v * 10; }).sort(function (x, y) { return y - x; }), bd = f.dims.map(function (v, i) { return { v: v, i: i }; }).sort(function (x, y) { return y.v - x.v; }), pos = [0, 0, 0];
      bd.forEach(function (x, k) { pos[x.i] = od[k]; });
      h = D.schema(f.dims, pos, { titre: obj.nom + ' dans une boîte de ' + f.dims.join(' × ') + ' mm' });
    } else {
      h = D.produit(m, f, {
        w: 560, h: 420, commun: true, fondu: true, detail: true, cotes: m.boite, px: m.boite ? 84 : 44, py: m.boite ? 46 : 40,
        titre: m.nom + ', ' + f.label
      });
      if (vue === 'detail') h = h.replace('viewBox="0 0 560 420"', 'viewBox="140 70 280 210"').replace('class="dessin', 'class="dessin dessin--zoom');
    }
    $('[data-dessin]').innerHTML = h;
    vuesZ.innerHTML = VUES.map(function (v) { return '<button type="button" class="puce" data-vue="' + v[0] + '" aria-pressed="' + (v[0] === vue) + '">' + v[1] + '</button>'; }).join('')
      + '<p class="vues__leg">' + (vue === 'detail' ? 'Vue de détail : le même dessin, agrandi deux fois.' : vue === 'objet' ? 'À l’échelle : ' + obj.nom.toLowerCase() + ' (' + obj.d.map(function (v) { return v * 10; }).join(' × ') + ' mm) dans ce format.' : 'Dessin coté du format choisi.') + '</p>';
    $('[data-coin]').textContent = f.ref;
    $('[data-coin-d]').textContent = m.boite ? 'Proportions réelles, cotes intérieures en mm' : 'Proportions réelles';
    $('[data-cartouche]').innerHTML = '<b>' + m.court + '</b> · ' + f.label + (f.note ? ' · ' + f.note : '');
    $('[data-ref]', achat).textContent = f.ref;
    var cb = $('.fiche__cart .barres'); if (cb) cb.innerHTML = B.codeBarres(f.ref, { h: 22, deco: true });
  }
  function specs() {
    var l = [['Référence', f.ref], [m.boite ? 'Dimensions intérieures' : 'Format', f.label]], ext = C.exterieur(f), pds = C.poids(f);
    if (ext) l.push(['Dimensions extérieures', ext.join(' × ') + ' mm']);
    if (pds) l.push(['Poids unitaire', 'Environ ' + pds + ' g']);
    if (f.note) l.push(['Repère', f.note]);
    l = l.concat(m.specs);
    l.push(['Couleur', f.blanc ? 'Blanc' : (m.formats.some(function (x) { return x.blanc; }) ? 'Kraft brun' : m.couleur)]);
    l.push(['Vendu par', f.lot > 1 ? f.lot + ' ' + m.unite[1] : 'À l’unité']);
    return '<table class="specs"><caption>Caractéristiques</caption><tbody>' + l.map(function (x) { return '<tr><th scope="row">' + x[0] + '</th><td>' + x[1] + '</td></tr>'; }).join('') + '</tbody></table>';
  }
  function detail() {
    $('[data-detail]').innerHTML = '<div class="detail__texte"><p class="sur-titre">Description</p>' +
      '<h2 class="t2">' + (m.boite ? 'Faite pour voyager.' : 'Fait pour l’expédition.') + '</h2>' +
      '<p class="chapo">' + m.description + '</p>' +
      '<ul class="detail__pts">' + m.points.map(function (p, i) { return '<li><span>0' + (i + 1) + '</span>' + p + '</li>'; }).join('') + '</ul></div>' +
      '<div>' + specs() + '</div>';
  }
  function maj(anime) {
    var p = C.prix(f.ref, qte), po = B.pouce(f, qte), z = $('[data-pouce]', achat), seuil = C.seuilDevis(f.ref), bd = $('[data-devis-bloc]', achat), n = qte / f.lot;
    champ.value = qte;
    $('[data-paliers]', achat).innerHTML = B.paliersHtml(f, qte);
    vUnit.innerHTML = C.euro(p.unit) + (p.pourcent ? '<small>−' + p.pourcent + ' %</small>' : '');
    vTotal.textContent = C.euro(p.total);
    if (anime && dernier !== p.index) { vUnit.classList.remove('a-change'); void vUnit.offsetWidth; vUnit.classList.add('a-change'); }
    dernier = p.index;
    z.className = 'pouce' + (po.max ? ' pouce--max' : ''); z.innerHTML = po.html;
    $('[data-colis]', achat).innerHTML = f.lot > 1
      ? '<b>' + C.nombre(n) + ' paquet' + (n > 1 ? 's' : '') + ' de ' + f.lot + '</b><br>Vendu par paquets de ' + f.lot + ' ' + m.unite[1]
      : '<b>' + C.nombre(qte) + ' ' + C.unite(m, qte) + '</b><br>Vendu à l’unité';
    bd.hidden = !(qte >= seuil || p.total >= C.SEUIL_DEVIS);
    var st = B.etatStock(f, qte), zs = $('[data-stock]', achat); zs.className = st.cls; zs.textContent = st.txt;
    $('[data-devis-t]', achat).textContent = qte >= seuil ? 'Plus de ' + C.nombre(seuil) + ' ' + m.unite[1] + '\u00a0?' : 'Plus de ' + C.euro(C.SEUIL_DEVIS) + ' sur une référence ?';
    $('[data-ajouter]', achat).innerHTML = 'Ajouter au panier, ' + C.euro(p.total) + B.ico('fleche', 'ico--fl');
  }
  function choisir(ref, defile) {
    var x = C.format(ref); if (!x || x.modele !== m.id) return;
    f = x;
    $$('input[name=format]', achat).forEach(function (i) { i.checked = i.value === ref; });
    qte = B.auLot(f, qte, f.lot);
    dessiner(); detail(); maj(false);
    try { history.replaceState(null, '', location.pathname + '?p=' + m.id + '&f=' + encodeURIComponent(ref)); } catch (e) { /* file:// */ }
    if (defile) { $('.fiche').scrollIntoView({ block: 'start' }); B.annoncer('Format ' + f.label + ' sélectionné.'); }
  }

  vuesZ.addEventListener('click', function (e) {
    var b = e.target.closest('[data-vue]');
    if (!b) return;
    vue = b.getAttribute('data-vue'); dessiner();
    var n = $('[data-vue="' + vue + '"]', vuesZ); if (n) n.focus();
  });
  achat.addEventListener('change', function (e) {
    if (e.target.name === 'format') { choisir(e.target.value); return; }
    if (e.target === champ) { qte = B.auLot(f, champ.value, f.lot); maj(true); }
  });
  champ.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowUp') { e.preventDefault(); qte += f.lot; maj(true); }
    else if (e.key === 'ArrowDown') { e.preventDefault(); qte = Math.max(f.lot, qte - f.lot); maj(true); }
    else if (e.key === 'Enter') { e.preventDefault(); qte = B.auLot(f, champ.value, f.lot); maj(true); }
  });
  achat.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-pas]'))) { qte = Math.max(f.lot, B.auLot(f, champ.value, f.lot) + (+b.getAttribute('data-pas')) * f.lot); maj(true); return; }
    if ((b = e.target.closest('[data-palier]'))) { qte = +b.getAttribute('data-palier'); maj(true); $('[data-palier="' + qte + '"]', achat).focus(); return; }
    if (e.target.closest('[data-ajouter]')) { B.ajouter(f.ref, qte, true); B.envol($('[data-dessin] svg'), function () { B.ouvrirPanier(); }); return; }
    if ((b = e.target.closest('[data-ech]'))) { B.ouvrirEchantillons(m.formats.map(function (x) { return x.ref; }), f.ref, b); return; }
    if ((b = e.target.closest('[data-dev]'))) { B.ouvrirDevis([{ ref: f.ref, qte: Math.max(qte, C.seuilDevis(f.ref)) }], b); }
  });

  dessiner(); detail(); maj(false);

  /* outil de taille : seulement pour les boîtes */
  if (m.boite) {
    $('[data-sec-taille]').hidden = false;
    B.taille($('[data-taille]'), { modele: m.id, surChoix: function (ref) { choisir(ref, true); } });
  }
  $('[data-complements]').innerHTML = m.complements.map(function (id) { return B.carte(C.modele(id)); }).join('');
});
