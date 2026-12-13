/* Faufil : la bibliothèque du client. Fichiers par format, version à jour, pas-à-pas cochable. */
(function () {
  'use strict';
  var FF = window.FF, $ = FF.$, $$ = FF.$$, esc = FF.esc;
  document.addEventListener('DOMContentLoaded', function () {
    var q = new URLSearchParams(location.search), liste, actif;
    var onglets = $('#onglets'), detail = $('#detail');
    function pas() { var o = FF.lire('faufil-pas', {}); return o && typeof o === 'object' ? o : {}; }
    function faits(a) { var o = pas(); return Array.isArray(o[a.id]) ? o[a.id] : (a.faits || []); }
    function peindreOnglets() {
      liste = FF.biblio.liste();
      if (!actif || !liste.some(function (a) { return a.id === actif; })) actif = liste[0].id;
      var h = '';
      liste.forEach(function (a) {
        var p = FF.patron(a.id), f = faits(a).length, sel = a.id === actif;
        h += '<button type="button" role="tab" id="o-' + a.id + '" class="onglet" aria-selected="' + sel + '" aria-controls="detail" tabindex="' + (sel ? 0 : -1) + '" data-id="' + a.id + '">'
          + '<span class="onglet__vis t-' + p.teinte + '">' + FF.plat(p, a.choix || {}) + '</span>'
          + '<span class="onglet__txt"><b>' + esc(p.nom) + '</b><span>' + esc(p.genre) + ' · v' + p.version + '</span>'
          + '<span class="mono">' + f + ' / ' + p.etapes.length + ' étapes</span></span>' + (a.exemple ? '' : '<span class="onglet__neuf">Nouveau</span>') + '</button>';
      });
      onglets.innerHTML = h;
      $('#biblio-nb').textContent = liste.length + ' patrons dans votre bibliothèque';
    }
    function peindreDetail() {
      var a = liste.filter(function (x) { return x.id === actif; })[0], p = FF.patron(a.id), f = faits(a);
      detail.setAttribute('aria-labelledby', 'o-' + a.id);
      var fich = '';
      FF.FORMATS.forEach(function (fo) {
        var info = fo.id === 'a4' ? p.pages + ' pages' : fo.id === 'a0' ? p.planches + (p.planches > 1 ? ' planches' : ' planche') : '1 fichier calibré';
        fich += '<li class="fichier' + (fo.id === a.format ? ' est-prefere' : '') + '"><span class="fichier__ext" aria-hidden="true">PDF</span>'
          + '<p><b>' + esc(fo.nom) + '</b><span class="mono">faufil-' + p.id + '-' + fo.fichier + '-v' + p.version + '.pdf · ' + info + (fo.id === a.format ? ' · votre format' : '') + '</span></p>'
          + '<button type="button" class="btn btn--petit btn--trait" data-dl="' + esc(fo.nom) + '">Télécharger<span class="sr"> le format ' + esc(fo.nom) + '</span></button></li>';
      });
      fich += '<li class="fichier"><span class="fichier__ext" aria-hidden="true">PDF</span><p><b>Livret illustré</b><span class="mono">faufil-' + p.id + '-livret-v' + p.version + '.pdf · ' + p.etapes.length + ' étapes</span></p>'
        + '<button type="button" class="btn btn--petit btn--trait" data-dl="Livret illustré">Télécharger<span class="sr"> le livret</span></button></li>';
      var et = '';
      p.etapes.forEach(function (e, i) {
        var ok = f.indexOf(i) >= 0;
        et += '<li class="etape' + (ok ? ' est-faite' : '') + '"><label><input type="checkbox" data-etape="' + i + '"' + (ok ? ' checked' : '') + '><span class="etape__case" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span>'
          + '<span class="etape__vis">' + FF.vignette(e.ill) + '</span>'
          + '<span class="etape__txt"><span class="mono">Étape ' + (i + 1) + (e.si ? ' · ' + esc(e.si) : '') + '</span><b>' + esc(e.t) + '</b><span>' + esc(e.d) + '</span></span></label></li>';
      });
      var choix = '';
      if (a.choix) {
        var c = FF.calcul(p.id, a.choix);
        choix = '<p class="fiche-tissu"><span class="mono">Votre liste de tissu</span>Taille ' + c.taille.t + ', ' + esc(FF.nomVersion(p, c.o).toLowerCase()) + ' : <b>' + FF.metres(c.metres) + '</b> en ' + c.laize + ' cm de laize.</p>';
      }
      detail.innerHTML = '<header class="detail__tete"><div><p class="mono">Commande ' + esc(a.commande) + ' · acheté le ' + esc(a.date) + '</p>'
        + '<h2>' + esc(p.genre + ' ' + p.nom) + '</h2></div>'
        + '<p class="ajour"><span class="ajour__pt" aria-hidden="true"></span><span><b>Version ' + p.version + ', à jour</b><small>' + (a.ancienne ? 'Vous aviez la ' + a.ancienne + ' : la mise à jour est gratuite. ' : '') + esc(p.note) + '</small></span></p></header>'
        + choix
        + '<section aria-labelledby="t-fich"><h3 id="t-fich">Vos fichiers</h3><ul class="fichiers">' + fich + '</ul>'
        + '<p class="dl-note" id="dl-note" role="status" aria-live="polite" hidden></p></section>'
        + '<section aria-labelledby="t-pas"><div class="pas__tete"><h3 id="t-pas">Le montage, pas à pas</h3><p class="mono" id="pas-nb"></p></div>'
        + '<div class="jauge" role="progressbar" aria-labelledby="t-pas" aria-valuemin="0" aria-valuemax="' + p.etapes.length + '" aria-valuenow="' + f.length + '"><span></span></div>'
        + '<ol class="etapes">' + et + '</ol></section>';
      jauge(p, f.length);
    }
    function jauge(p, nb) {
      var j = $('.jauge', detail);
      j.setAttribute('aria-valuenow', nb);
      j.firstChild.style.width = Math.round(nb / p.etapes.length * 100) + '%';
      $('#pas-nb').textContent = nb === p.etapes.length ? 'Terminé, bravo' : nb + ' étape' + (nb > 1 ? 's' : '') + ' sur ' + p.etapes.length;
    }
    function choisir(id, focus) { actif = id; peindreOnglets(); peindreDetail(); if (focus) $('#o-' + id).focus(); }
    onglets.addEventListener('click', function (e) { var b = e.target.closest('.onglet'); if (b) choisir(b.getAttribute('data-id')); });
    onglets.addEventListener('keydown', function (e) {
      var i = liste.map(function (a) { return a.id; }).indexOf(actif), k = e.key;
      if (k === 'ArrowDown' || k === 'ArrowRight') i = (i + 1) % liste.length;
      else if (k === 'ArrowUp' || k === 'ArrowLeft') i = (i - 1 + liste.length) % liste.length;
      else if (k === 'Home') i = 0; else if (k === 'End') i = liste.length - 1; else return;
      e.preventDefault(); choisir(liste[i].id, true);
    });
    detail.addEventListener('click', function (e) {
      var b = e.target.closest('[data-dl]'); if (!b) return;
      var n = $('#dl-note'); n.hidden = false;
      n.textContent = 'Démonstration : aucun fichier n’est fourni. Dans une vraie boutique, « ' + b.getAttribute('data-dl') + ' » se téléchargerait ici.';
    });
    detail.addEventListener('change', function (e) {
      var i = e.target; if (!i.hasAttribute || !i.hasAttribute('data-etape')) return;
      var a = liste.filter(function (x) { return x.id === actif; })[0], p = FF.patron(actif), f = faits(a).slice(), k = +i.getAttribute('data-etape');
      f = f.filter(function (x) { return x !== k; }); if (i.checked) f.push(k);
      var o = pas(); o[actif] = f; FF.ecrire('faufil-pas', o);
      i.closest('.etape').classList.toggle('est-faite', i.checked);
      jauge(p, f.length);
      $('#o-' + actif + ' .mono').textContent = f.length + ' / ' + p.etapes.length + ' étapes';
    });
    $('#raz').addEventListener('click', function () { FF.biblio.vider(); actif = null; peindreOnglets(); peindreDetail(); FF.dire('Bibliothèque de démonstration remise à zéro.'); });
    document.addEventListener('ff:biblio', function () { peindreOnglets(); peindreDetail(); });
    actif = q.get('p');
    peindreOnglets(); peindreDetail();
  });
})();
