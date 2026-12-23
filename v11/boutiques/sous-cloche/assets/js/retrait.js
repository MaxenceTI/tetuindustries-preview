/* Sous Cloche : le plateau à retirer.
   Convives, style, fromages remplaçables un par un, puis boutique, jour et créneau.
   Les quantités et le prix suivent le nombre de convives ; aucun créneau avant 24 h. */
(function () {
  'use strict';
  var SC = window.SC, $ = SC.$, $$ = SC.$$, esc = SC.esc;
  document.addEventListener('DOMContentLoaded', function () {
    var quand = SC.maintenant();
    var e = { n: Math.min(12, Math.max(2, +SC.param('n') || 6)), moment: 'fin', style: SC.STYLES[SC.param('style')] ? SC.param('style') : 'mixte', pres: 'papier', b: SC.param('b') === 'ch' ? 'ch' : 'hp', jour: '', m: 0, ouvert: -1 };
    e.ids = SC.composer(e.n, e.style);
    var avec = SC.fromage(SC.param('avec'));
    if (avec && e.ids.indexOf(avec.id) < 0) e.ids[0] = avec.id;
    var zN = $('#n-range'), zVal = $('#n-val'), zPlat = $('#plateau'), zNote = $('#plateau-note'), zJours = $('#jours'), zCre = $('#creneaux'), zRecap = $('#recap'), zBarre = $('#barre'), zVive = $('#vive');

    function g() { return SC.part(e.n, e.moment, e.ids.length); }
    function total() { return SC.prixPlateau(e.ids, g()) + SC.PRESENTATIONS[e.pres].prix; }
    function choix(nom, val, coche, dedans, extra) {
      return '<label class="choix ' + (extra || '') + '"><input type="radio" name="' + nom + '" value="' + val + '"' + (coche ? ' checked' : '') + '><span class="choix__in">' + dedans + '</span></label>';
    }

    /* ---------- Rendus fixes ---------- */
    $('#moments').innerHTML = Object.keys(SC.MOMENTS).map(function (k) { var m = SC.MOMENTS[k]; return choix('moment', k, k === e.moment, '<b>' + esc(m.nom) + '</b><small>' + esc(m.txt) + '</small>'); }).join('');
    $('#styles').innerHTML = Object.keys(SC.STYLES).map(function (k) {
      var s = SC.STYLES[k];
      return choix('style', k, k === e.style, '<span class="choix__trio" aria-hidden="true">' + s.ordre.slice(0, 3).map(function (id) { return SC.dessin(id); }).join('') + '</span><b>' + esc(s.nom) + '</b><small>' + esc(s.txt) + '</small>', 'choix--style');
    }).join('');
    $('#presentations').innerHTML = Object.keys(SC.PRESENTATIONS).map(function (k) { var p = SC.PRESENTATIONS[k]; return choix('pres', k, k === e.pres, '<b>' + esc(p.nom) + '<span class="mono">' + (p.prix ? '+ ' + SC.euros(p.prix) : 'Offert') + '</span></b><small>' + esc(p.txt) + '</small>'); }).join('');
    $('#boutiques').innerHTML = SC.BOUTIQUES.map(function (b) {
      return choix('boutique', b.id, b.id === e.b, '<b>' + esc(b.nom) + '</b><small>' + esc(b.adresse) + ', ' + esc(b.ville) + '</small><small>' + b.lignes.map(function (l) { return esc(l[0]) + '\u00a0: ' + esc(l[1] === 'Fermé' ? 'fermé' : l[1]); }).join('<br>') + '</small>', 'choix--boutique');
    }).join('');
    $('#delai').innerHTML = 'Nous sommes ' + esc(SC.jourLong(quand)) + ', ' + SC.heure(quand.getHours() * 60 + quand.getMinutes()) + '. Il nous faut ' + SC.DELAI_H + ' heures pour couper et préparer : aucun créneau n’est proposé avant.';

    /* ---------- Le plateau ---------- */
    function peindrePlateau() {
      var gr = g(), h = '';
      zN.value = e.n; zVal.textContent = e.n;
      zN.setAttribute('aria-valuetext', e.n + ' personnes');
      $('[data-n-moins]').disabled = e.n <= 2; $('[data-n-plus]').disabled = e.n >= 12;
      e.ids.forEach(function (id, i) {
        var f = SC.fromage(id), ouvert = e.ouvert === i;
        h += '<li class="rang' + (ouvert ? ' est-ouvert' : '') + '"><span class="rang__vis">' + SC.dessin(id) + '</span>'
          + '<div class="rang__txt"><h3>' + esc(f.nom) + '</h3><p>' + esc(f.type) + '</p><p class="mono">' + esc(SC.LAITS[f.lait].nom + ' · ' + SC.CARACTERES[f.caractere].nom) + '</p></div>'
          + '<p class="rang__qte"><b>' + SC.poids(gr) + '</b><span class="mono">' + SC.euros(SC.prix(f, gr)) + '</span></p>'
          + '<button type="button" class="btn btn--petit btn--trait" data-remplacer="' + i + '" aria-expanded="' + ouvert + '" aria-controls="rempl-' + i + '">' + (ouvert ? 'Fermer' : 'Remplacer') + '<span class="sr"> ' + esc(f.nom) + '</span></button>';
        if (ouvert) {
          h += '<div class="rempl" id="rempl-' + i + '"><p class="mono">Remplacer ' + esc(f.nom) + ' par :</p><ul>';
          SC.FROMAGES.filter(function (x) { return e.ids.indexOf(x.id) < 0; }).forEach(function (x) {
            var d = SC.prix(x, gr) - SC.prix(f, gr);
            h += '<li><button type="button" data-prendre="' + x.id + '">' + SC.dessin(x.id) + '<span><b>' + esc(x.nom) + '</b><small>' + esc(SC.LAITS[x.lait].nom + ', ' + SC.CARACTERES[x.caractere].nom.toLowerCase()) + '</small></span><span class="mono">' + (d >= 0 ? '+ ' : '− ') + SC.euros(Math.abs(d)) + '</span></button></li>';
          });
          h += '</ul></div>';
        }
        h += '</li>';
      });
      zPlat.innerHTML = h;
      var tot = gr * e.ids.length, pp = Math.round(tot / e.n);
      zNote.innerHTML = '<b>' + e.ids.length + ' fromages, ' + SC.poids(gr) + ' de chaque</b> : ' + SC.poids(tot) + ' en tout, soit environ ' + pp + ' g par personne.'
        + (gr === SC.PART_MIN && pp > SC.MOMENTS[e.moment].g + 10 ? ' Nous ne coupons pas en dessous de ' + SC.PART_MIN + ' g : le plateau est un peu plus généreux.' : '');
      peindreCarte();
    }

    /* ---------- La carte du plateau : l'ordre de dégustation, du plus doux au plus fort ----------
       Elle est glissée sous la cloche avec la commande. À force égale, le lait le plus doux passe d'abord. */
    function ordre() {
      var lait = { vache: 0, chevre: 1, brebis: 2 };
      return e.ids.map(function (id, i) { return { f: SC.fromage(id), i: i }; })
        .sort(function (a, b) { return a.f.force - b.f.force || lait[a.f.lait] - lait[b.f.lait] || a.i - b.i; })
        .map(function (x) { return x.f; });
    }
    function sortir(f) {
      return /^À servir frais/.test(f.sortir) ? 'Se sert bien frais' : ('Sortir du frais ' + f.sortir.replace(/ de servir$/, '')).replace(/(\d) (minutes|heures?)/, '$1\u00a0$2');
    }
    function peindreCarte() {
      var z = $('#carte-plateau'); if (!z) return;
      var l = ordre();
      z.innerHTML = '<div class="carte-plateau__tete"><p class="mono">La carte du plateau</p><p>Glissée sous la cloche avec votre commande&nbsp;: on goûte dans cet ordre, du plus doux au plus fort, pour ne pas écraser les premiers.</p></div><ol>'
        + l.map(function (f, i) { return '<li><span class="carte-plateau__n mono" aria-hidden="true">' + (i + 1) + '</span><b>' + esc(f.nom) + '</b>' + SC.jauge(f) + '<small>' + esc(sortir(f)) + '</small></li>'; }).join('')
        + '</ol>';
    }

    /* ---------- Jours et créneaux ---------- */
    var liste = [];
    function peindreJours() {
      liste = SC.jours(e.b, quand);
      if (!liste.some(function (j) { return j.cle === e.jour && j.etat === 'ok'; })) { e.jour = ''; e.m = 0; liste.some(function (j) { if (j.etat === 'ok') { e.jour = j.cle; return true; } return false; }); }
      zJours.innerHTML = liste.map(function (j) {
        var d = j.date, txt = { ferie: 'Férié', ferme: 'Fermé', tot: 'Trop tôt', complet: 'Complet', ok: j.libres + (j.libres > 1 ? ' créneaux' : ' créneau') }[j.etat];
        return '<label class="choix choix--jour"><input type="radio" name="jour" value="' + j.cle + '"' + (j.cle === e.jour ? ' checked' : '') + (j.etat !== 'ok' ? ' disabled' : '') + '>'
          + '<span class="choix__in"><span class="mono">' + SC.JOURS_C[d.getDay()] + '</span><b>' + d.getDate() + '</b><span class="mono">' + SC.MOIS_C[d.getMonth()] + '</span><small>' + txt + '</small></span></label>';
      }).join('');
      peindreCreneaux();
    }
    function peindreCreneaux() {
      var j = liste.filter(function (x) { return x.cle === e.jour; })[0];
      if (!j) { zCre.innerHTML = '<p>Aucun jour disponible pour le moment dans cette boutique.</p>'; return; }
      if (!j.creneaux.some(function (c) { return c.m === e.m && c.etat === 'libre'; })) e.m = 0;
      var h = '', coupe = false;
      j.creneaux.forEach(function (c, i) {
        if (i && c.m - j.creneaux[i - 1].m > 30 && !coupe) { h += '<span class="creneaux__pause mono">Pause de midi</span>'; coupe = true; }
        var off = c.etat !== 'libre';
        h += '<label class="choix choix--creneau' + (off ? ' est-' + c.etat : '') + '"><input type="radio" name="creneau" value="' + c.m + '"' + (c.m === e.m ? ' checked' : '') + (off ? ' disabled' : '') + '>'
          + '<span class="choix__in"><b>' + SC.heure(c.m) + '</b>' + (off ? '<small>' + (c.etat === 'complet' ? 'Complet' : 'Trop tôt') + '</small>' : '') + '</span></label>';
      });
      zCre.innerHTML = h;
      $('#creneaux-titre').textContent = 'Créneaux du ' + SC.jourLong(j.date);
    }

    /* ---------- Le bon de retrait ---------- */
    function peindreRecap(msg) {
      var gr = g(), b = SC.boutique(e.b), p = SC.PRESENTATIONS[e.pres], d = e.jour ? SC.deCle(e.jour) : null, t = total();
      var h = '<p class="mono recap__tete">Sous Cloche · bon de retrait</p><h2 id="recap-titre">Plateau ' + esc(SC.STYLES[e.style].nom.toLowerCase()) + ', ' + e.n + ' personnes</h2><ul class="recap__l">';
      e.ids.forEach(function (id) { var f = SC.fromage(id); h += '<li><span>' + esc(f.nom) + '</span><span class="mono">' + SC.poids(gr) + '</span><span class="mono">' + SC.euros(SC.prix(f, gr)) + '</span></li>'; });
      h += '<li><span>' + esc(p.nom) + '</span><span></span><span class="mono">' + (p.prix ? SC.euros(p.prix) : 'Offert') + '</span></li></ul>'
        + (msg === 'ok' ? '<div class="recap__ancre"><p class="recap__visa">Coupé le matin même, étiqueté à votre nom, avec la carte du plateau.</p><p class="recap__tampon" aria-hidden="true">Réservé<span class="mono">' + SC.heure(e.m) + ' · ' + esc(b.nom) + '</span></p></div>' : '')
        + '<dl class="recap__d"><div><dt>Poids</dt><dd>' + SC.poids(gr * e.ids.length) + '</dd></div><div><dt>Boutique</dt><dd>' + esc(b.nom) + '<small>' + esc(b.adresse) + '</small></dd></div>'
        + '<div><dt>Jour</dt><dd>' + (d ? esc(SC.jourLong(d)) : '<em>À choisir</em>') + '</dd></div><div><dt>Heure</dt><dd>' + (e.m ? SC.heure(e.m) + ' à ' + SC.heure(e.m + 30) : '<em>À choisir</em>') + '</dd></div></dl>'
        + '<p class="recap__total"><span>Total TTC, à régler en boutique</span><b>' + SC.euros(t) + '</b></p>'
        + '<button type="button" class="btn btn--large" data-valider>Valider le retrait</button>';
      if (msg === 'manque') h += '<p class="recap__msg recap__msg--err" role="alert">Il manque l’heure de retrait : choisissez un créneau libre à l’étape 4.</p>';
      if (msg === 'ok') h += '<div class="recap__msg" role="status"><b>Retrait confirmé.</b> Votre plateau sera prêt ' + esc(SC.jourLong(d)) + ' à ' + SC.heure(e.m) + ' ' + esc(b.aux) + ', et vous recevez un rappel la veille.</div>';
      /* ce qui change sur le bon tressaute : une ligne remplacée, le jour, l'heure, le total */
      var lire = function (s) { return Array.prototype.map.call(zRecap.querySelectorAll(s), function (x) { return x.textContent; }); };
      var avant = { l: lire('.recap__l li'), d: lire('.recap__d dd'), t: lire('.recap__total b') };
      zRecap.innerHTML = h;
      if (avant.t.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        [['.recap__l li', avant.l], ['.recap__d dd', avant.d], ['.recap__total b', avant.t]].forEach(function (c) {
          Array.prototype.forEach.call(zRecap.querySelectorAll(c[0]), function (x, i) { if (c[1][i] !== undefined && c[1][i] !== x.textContent) x.classList.add('maj'); });
        });
      }
      zBarre.innerHTML = '<p><span class="mono">' + e.n + ' pers. · ' + (e.m ? SC.heure(e.m) : 'heure à choisir') + '</span><b>' + SC.euros(t) + '</b></p>' + (e.m ? '<a class="btn btn--petit" href="#recap">Voir le bon</a>' : '<a class="btn btn--petit" href="#e4">Choisir l’heure</a>');
    }
    function tout() { peindrePlateau(); peindreRecap(); }

    /* ---------- Gestes ---------- */
    function poserN(n) { n = Math.min(12, Math.max(2, n)); if (n === e.n) return; var nb = SC.nbFromages(n); e.n = n; e.ouvert = -1;
      if (nb < e.ids.length) e.ids = e.ids.slice(0, nb);
      else SC.STYLES[e.style].ordre.concat(SC.FROMAGES.map(function (f) { return f.id; })).forEach(function (id) { if (e.ids.length < nb && e.ids.indexOf(id) < 0) e.ids.push(id); });
      tout();
    }
    zN.addEventListener('input', function () { poserN(+zN.value); });
    $('[data-n-moins]').addEventListener('click', function () { poserN(e.n - 1); });
    $('[data-n-plus]').addEventListener('click', function () { poserN(e.n + 1); });
    $('#compo').addEventListener('change', function (ev) {
      var c = ev.target, v = c.value;
      if (c.name === 'moment') { e.moment = v; tout(); }
      else if (c.name === 'style') { e.style = v; e.ids = SC.composer(e.n, v); e.ouvert = -1; tout(); zVive.textContent = 'Plateau ' + SC.STYLES[v].nom.toLowerCase() + '\u00a0: ' + e.ids.length + ' fromages proposés.'; }
      else if (c.name === 'pres') { e.pres = v; peindreRecap(); }
      else if (c.name === 'boutique') { e.b = v; peindreJours(); peindreRecap(); }
      else if (c.name === 'jour') { e.jour = v; e.m = 0; peindreCreneaux(); peindreRecap(); }
      else if (c.name === 'creneau') { e.m = +v; peindreRecap(); }
    });
    zPlat.addEventListener('click', function (ev) {
      var b = ev.target.closest('button'); if (!b) return;
      if (b.hasAttribute('data-remplacer')) { var i = +b.getAttribute('data-remplacer'); e.ouvert = e.ouvert === i ? -1 : i; peindrePlateau(); $('[data-remplacer="' + i + '"]', zPlat).focus(); return; }
      if (b.hasAttribute('data-prendre')) {
        var k = e.ouvert, ancien = SC.fromage(e.ids[k]), neuf = SC.fromage(b.getAttribute('data-prendre'));
        e.ids[k] = neuf.id; e.ouvert = -1; tout();
        $('[data-remplacer="' + k + '"]', zPlat).focus();
        zVive.textContent = neuf.nom + ' remplace ' + ancien.nom + '.';
      }
    });
    zRecap.addEventListener('click', function (ev) {
      if (!ev.target.closest('[data-valider]')) return;
      if (!e.jour || !e.m) { peindreRecap('manque'); $('#e4').focus(); return; }
      peindreRecap('ok'); $('[data-valider]', zRecap).focus();
    });

    peindrePlateau(); peindreJours(); peindreRecap();
    SC.observer(document);
  });
})();
