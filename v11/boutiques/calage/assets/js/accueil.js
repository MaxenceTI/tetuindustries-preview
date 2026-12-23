/* =========================================================================
   Calage : accueil. Familles, simulateur de prix par quantité,
   dernière commande à recommander, outil de taille.
   ========================================================================= */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var C = window.Calage, D = window.Dessins, B = window.Boutique, $ = B.$, n;

  /* outil de taille */
  if ((n = $('[data-taille]'))) B.taille(n, {});

  /* relevé de stock du héros : quantités, prix à l'unité, prochaine palette */
  if ((n = $('[data-releve]'))) {
    var auj = new Date(), dateTxt = auj.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' }).replace(/ 1 /, ' 1er ');
    var corps = $('[data-releve-lignes]', n), rp = B.reassort(), pal = ('0' + rp.getDate()).slice(-2) + '/' + ('0' + (rp.getMonth() + 1)).slice(-2);
    corps.innerHTML = corps.getAttribute('data-releve-lignes').split(',').map(function (ref, i) {
      var f = C.format(ref), m = C.modele(f.modele), st = C.stock(f), etat = B.etatStock(f, 0);
      return '<tr' + (st.bas ? ' class="est-bas"' : '') + ' style="--l:' + i + '"><th scope="row"><a href="' + C.lien(f) + '"><span class="releve__ref">' + f.ref + '</span><span class="releve__nom">' + m.court + '<small>' + f.label + '</small>' + (st.bas ? '<small class="releve__alerte">Palette attendue le ' + B.jourCourt(rp) + '</small>' : '') + '</span></a></th>' +
        '<td class="releve__q">' + C.nombre(st.qte) + '<small>' + C.unite(m, st.qte) + '</small></td>' +
        '<td class="releve__p">' + C.euro(f.prix[0]) + '</td>' +
        '<td class="releve__e"><span class="' + etat.cls + '">' + (st.bas ? 'Palette le ' + pal : 'En stock') + '</span></td></tr>';
    }).join('');
    var dd = $('[data-releve-date]', n); if (dd) dd.textContent = 'Arrêté le ' + dateTxt;
  }

  /* familles */
  if ((n = $('[data-familles]'))) {
    n.innerHTML = C.FAMILLES.map(function (fam, i) {
      var mods = C.MODELES.filter(function (m) { return m.famille === fam.id; }), refs = 0, mini = Infinity, m = C.modele(fam.modele);
      mods.forEach(function (x) { refs += x.formats.length; mini = Math.min(mini, C.prixDepart(x)); });
      return '<a class="famille" href="collection.html?famille=' + fam.id + '"><span class="famille__no" aria-hidden="true">0' + (i + 1) + '</span>' +
        '<div class="famille__v">' + D.produit(m, D.vedette(m), {}) + '</div>' +
        '<div class="famille__t"><h3>' + fam.nom + '</h3><p>' + fam.court + '</p>' +
        '<span class="famille__n"><b>' + refs + '\u00a0réf.</b><span>dès ' + C.euro(mini) + ' l’unité</span></span></div></a>';
    }).join('');
  }

  /* simulateur de prix par quantité */
  if ((n = $('[data-simu]'))) {
    /* le simulateur garde sa propre reference : la variable n sert ensuite a un autre bloc */
    var s = n;
    var f = C.format('BP-201408'), m = C.modele(f.modele), q = 75;
    s.innerHTML = '<div class="simu__tete"><div>' + D.produit(m, f, { w: 160, h: 120, px: 8, py: 8 }) + '</div>' +
      '<div><h3>' + m.court + '</h3><p>' + f.ref + ' · ' + f.label + '</p></div><span class="barres">' + B.codeBarres(f.ref, { h: 22, deco: true }) + '</span></div>' +
      '<div class="simu__corps">' +
      '<div class="simu__q"><label for="simu-q">Quantité</label><output for="simu-q" data-s-q></output>' +
      '<input type="range" id="simu-q" min="' + f.lot + '" max="3000" step="' + f.lot + '" value="' + q + '"></div>' +
      '<div class="paliers" style="--n:' + m.paliers.length + '" role="group" aria-label="Prix par quantité" data-s-p></div>' +
      '<dl class="simu__tot"><div><dt>Prix unitaire</dt><dd data-s-u></dd></div><div><dt>Total</dt><dd data-s-t></dd></div><div class="est-gain"><dt>Économie</dt><dd data-s-e></dd></div></dl>' +
      '<div data-s-n aria-live="polite"></div>' +
      '<button type="button" class="btn btn--encre" data-s-a></button></div>';
    var r = $('#simu-q', s);
    var maj = function () {
      var p = C.prix(f.ref, q), po = B.pouce(f, q), z = $('[data-s-n]', s);
      r.style.setProperty('--p', ((q - r.min) / (r.max - r.min) * 100).toFixed(1) + '%');
      r.setAttribute('aria-valuetext', C.nombre(q) + ' pièces, ' + C.euro(p.unit) + ' l’unité');
      $('[data-s-q]', s).textContent = C.nombre(q) + ' pièces';
      $('[data-s-p]', s).innerHTML = B.paliersHtml(f, q);
      var u = $('[data-s-u]', s), nu = C.euro(p.unit);
      if (u.textContent && u.textContent !== nu) { u.classList.remove('est-tombe'); void u.offsetWidth; u.classList.add('est-tombe'); }
      u.textContent = nu;
      $('[data-s-t]', s).textContent = C.euro(p.total);
      $('[data-s-e]', s).textContent = p.economie ? '−' + C.euro(p.economie) : C.euro(0);
      z.className = 'pouce' + (po.max ? ' pouce--max' : ''); z.innerHTML = po.html;
      $('[data-s-a]', s).textContent = 'Ajouter ' + C.nombre(q) + ' pièces au panier';
    };
    r.addEventListener('input', function () { q = +r.value; maj(); });
    s.addEventListener('click', function (e) {
      var b = e.target.closest('[data-palier]');
      if (b) { q = +b.getAttribute('data-palier'); r.value = q; maj(); $('[data-palier="' + q + '"]', s).focus(); return; }
      if (e.target.closest('[data-s-a]')) B.ajouter(f.ref, q);
    });
    maj();
  }

  /* dernière commande */
  if ((n = $('[data-bon]'))) {
    var d = C.DERNIERE, total = 0;
    var lignes = d.lignes.map(function (x) {
      var ff = C.format(x.ref), mm = C.modele(ff.modele), p = C.prix(x.ref, x.qte);
      total += p.total;
      return '<li>' + D.produit(mm, ff, { w: 104, h: 84, px: 6, py: 6 }) + '<div><b>' + mm.court + '</b><small>' + x.ref + ' · ' + ff.label + '</small></div>' +
        '<span class="bon__q">' + C.nombre(x.qte) + ' ' + C.unite(mm, x.qte) + '</span><span class="bon__m">' + C.euro(p.total) + '</span></li>';
    }).join('');
    n.innerHTML = '<div class="bon__tete"><div><h3>Dernière commande</h3><p>' + d.numero + ' du ' + d.date + ' · compte de visite</p></div><span class="barres">' + B.codeBarres(d.numero, { h: 22, deco: true }) + '</span></div>' +
      '<ul class="bon__lignes">' + lignes + '</ul>' +
      '<div class="bon__pied"><p class="bon__total">Total aux prix du jour<b>' + C.euro(total) + '</b></p>' +
      '<button type="button" class="btn btn--plein" data-recommander>Recommander la même chose' + B.ico('fleche', 'ico--fl') + '</button></div>';
  }
});
