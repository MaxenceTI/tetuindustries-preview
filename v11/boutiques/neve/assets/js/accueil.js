/* Névé, accueil : la sortie (du retrait au retour), le tableau du barème
   et la fiche de réglage des fixations. Tout lit le même barème que la page Réserver. */
(function () {
  'use strict';
  var NV = window.NV, $ = NV.$, $$ = NV.$$, ESP = NV.ESP;

  /* ---------- Les packs montrés dans le premier écran ---------- */
  var MONTRE = {
    ski: { ids: ['arolle', 'aplomb', 'aiguille', 'dome'], leg: 'Pack toutes pistes' + ESP + ': skis, chaussures, bâtons, casque' },
    rando: { ids: ['vire', 'cheminee', 'sente', 'trilogie'], leg: 'Pack randonnée' + ESP + ': skis et peaux, chaussures, bâtons, détecteur, pelle et sonde, sac' },
    raquettes: { ids: ['empreinte', 'sente', 'combe'], leg: 'Pack raquettes' + ESP + ': raquettes, bâtons télescopiques, sac de 30 litres' }
  };
  function prixPack(act, n) {
    var t = 0;
    NV.pack({ niveau: 2 }, act).forEach(function (id) { t += NV.prixArt(NV.art(id), n); });
    return Math.round(t * 100) / 100;
  }
  /* « sam. 26 déc. » : le jour en gras, la date en clair. */
  function dateCase(d) { var c = NV.dateCourte(d), i = c.indexOf(' '); return '<b>' + c.slice(0, i) + '</b>' + c.slice(i); }
  function heure(x) { return x + ESP + 'h'; }

  /* ---------- La sortie : du retrait au retour, jour par jour ---------- */
  var etat = { quand: 0, quoi: 'ski', n: 2 };
  var zQuand = $('#sortie-quand'), zQuoi = $('#sortie-quoi'), zN = $('#sortie-n'), zFrise = $('#sortie-frise');
  var zTotal = $('#sortie-total'), zDetail = $('#sortie-detail'), zNote = $('#sortie-note'), zObj = $('#depart-objets');
  var raccourcis = NV.raccourcis();

  /* Le retour : le dernier jour avant 19 h ; dimanche ou jour férié, le jour ouvert suivant avant 10 h. */
  function jourRetour(fin) {
    var d = fin, sauts = [];
    if (fin.getDay() !== 0 && !NV.ferie(fin)) return { d: fin, meme: true, sauts: sauts };
    d = NV.plus(fin, 1);
    while (d.getDay() === 0 || NV.ferie(d)) { sauts.push(d); d = NV.plus(d, 1); }
    return { d: d, meme: false, sauts: sauts };
  }
  function pourquoiFerme(d) { return NV.ferie(d) ? 'Jour férié' : 'Dimanche'; }

  function cellule(cls, d, quoi, detail, compte) {
    return '<li class="frise__j frise__j--' + cls + '"><span class="frise__d">' + dateCase(d) + '</span>'
      + '<span class="frise__q">' + quoi + '</span><span class="frise__x">' + detail + '</span>'
      + '<span class="frise__c' + (compte ? ' est-compte' : '') + '">' + (compte ? 'Compté' : 'Non compté') + '</span></li>';
  }

  function peindreSortie() {
    if (!zFrise) return;
    var r = raccourcis[etat.quand], debut = r.debut, fin = r.fin, n = NV.duree(debut, fin);
    var auj = NV.aujourdhui(), veille = NV.jourCreneau(debut, -1), soir = NV.ecart(auj, veille) >= 0;
    var ret = jourRetour(fin), html = '', i, d, k;
    if (soir) {
      html += cellule('atelier', veille, NV.picto('atelier') + 'Retrait à l’atelier', 'De ' + heure(17) + ' à ' + heure(19) + ', fixations réglées', false);
      for (d = NV.plus(veille, 1); NV.ecart(d, debut) > 0; d = NV.plus(d, 1)) html += cellule('pause', d, 'Atelier fermé', pourquoiFerme(d) + ', le matériel est chez vous', false);
    }
    for (i = 0; i < n; i++) {
      d = NV.plus(debut, i);
      k = (i === 0 && !soir) ? 'Retrait dès ' + heure(7) + ', puis la montagne'
        : (i === n - 1 && ret.meme) ? 'Retour avant ' + heure(19) + ' à l’atelier'
          : 'Jour ' + (i + 1) + ' sur ' + n;
      html += cellule('neige', d, NV.picto(etat.quoi === 'raquettes' ? 'raquette' : etat.quoi === 'rando' ? 'rando' : 'ski') + 'Sur la neige', k, true);
    }
    if (!ret.meme) {
      ret.sauts.forEach(function (x) { html += cellule('pause', x, 'Atelier fermé', pourquoiFerme(x) + ', gardez le matériel', false); });
      html += cellule('atelier', ret.d, NV.picto('atelier') + 'Retour à l’atelier', 'Avant ' + heure(10) + ', sans journée en plus', false);
    }
    zFrise.innerHTML = html;
    zFrise.style.setProperty('--n', zFrise.children.length);

    var p1 = prixPack(etat.quoi, n), tot = p1 * etat.n, pal = NV.palier(n);
    zTotal.innerHTML = NV.euros(tot);
    zDetail.innerHTML = NV.jours(n) + ' facturé' + (n > 1 ? 's' : '') + ', ' + (etat.n > 1 ? etat.n + ' personnes, ' : '1 personne, ') + 'palier ' + pal.nom.toLowerCase();
    var note = [];
    if (soir) note.push('Le retrait de la veille n’est pas compté.');
    if (!ret.meme) note.push('Le retour du ' + NV.dateLongue(ret.d).split(' ')[0] + ' matin non plus.');
    if (n >= 7) note.push('Le tarif semaine s’applique&nbsp;: ' + NV.euros(Math.round(p1 / n * 100) / 100) + ' par jour et par personne.');
    zNote.innerHTML = note.join(' ').replace(/ :/g, ESP + ':');
    peindreTable(n);
  }

  function peindreObjets() {
    var m = MONTRE[etat.quoi], cap = $('#pack-l');
    if (!zObj) return;
    var rendre = function () {
      zObj.innerHTML = m.ids.map(function (id) { return '<span>' + NV.dessin(id) + '</span>'; }).join('');
      zObj.style.setProperty('--n', m.ids.length);
      if (cap) cap.innerHTML = m.leg;
    };
    if (NV.calme || !zObj.animate) { rendre(); return; }
    var a = zObj.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'translateY(10px)' }], { duration: 160, easing: 'ease-in', fill: 'forwards' });
    a.onfinish = function () {
      rendre();
      zObj.animate([{ opacity: 0, transform: 'translateY(-8px)' }, { opacity: 1, transform: 'none' }], { duration: 300, easing: 'cubic-bezier(.2,.7,.2,1)' });
      a.cancel();
    };
  }

  function presser(zone, attr, val) {
    $$('button', zone).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute(attr) === String(val) ? 'true' : 'false'); });
  }

  if (zQuand) {
    zQuand.innerHTML = raccourcis.map(function (r, i) {
      return '<button type="button" data-quand="' + i + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '">' + r.nom + '<small>' + NV.plageCourte(r.debut, r.fin) + '</small></button>';
    }).join('');
    zQuand.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      etat.quand = +b.getAttribute('data-quand'); presser(zQuand, 'data-quand', etat.quand); peindreSortie();
    });
    zQuoi.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.getAttribute('data-quoi') === etat.quoi) return;
      etat.quoi = b.getAttribute('data-quoi'); presser(zQuoi, 'data-quoi', etat.quoi); peindreSortie(); peindreObjets();
    });
    $('#sortie').addEventListener('click', function (e) {
      var b = e.target.closest('[data-n]'); if (!b) return;
      etat.n = Math.max(1, Math.min(6, etat.n + +b.getAttribute('data-n')));
      zN.textContent = etat.n;
      $$('[data-n]', $('#sortie')).forEach(function (x) { x.disabled = (+x.getAttribute('data-n') < 0 && etat.n === 1) || (+x.getAttribute('data-n') > 0 && etat.n === 6); });
      peindreSortie();
    });
    /* « Réserver ces dates » : la période et le groupe passent à la page Réserver. */
    $('#sortie-go').addEventListener('click', function () {
      var r = raccourcis[etat.quand], g = NV.groupe().slice(0, etat.n);
      while (g.length < etat.n) g.push({ nom: '', taille: 175, pointure: 42, niveau: 2, activite: etat.quoi });
      g = g.map(function (p) { var q = {}; for (var k in p) q[k] = p[k]; q.activite = etat.quoi; return q; });
      NV.majSejour(NV.iso(r.debut), NV.iso(r.fin));
      NV.majGroupe(g);
    });
  }

  /* ---------- Le tableau du barème ---------- */
  var corps = $('#bareme-t') ? $('#bareme-t').querySelector('tbody') : null;
  function peindreTable(actif) {
    if (!corps) return;
    var plein = 0, html = '', i, p, eco;
    NV.pack({ niveau: 2 }, 'ski').forEach(function (id) { plein += NV.art(id).prixJ; });
    for (i = 1; i <= 7; i++) {
      p = prixPack('ski', i); eco = Math.round((plein * i - p) * 100) / 100;
      html += '<tr' + (i === actif ? ' class="est-la"' : '') + '>'
        + '<th scope="row">' + NV.jours(i) + '<span class="etq" style="display:block;margin-top:3px">' + NV.palier(i).nom + '</span></th>'
        + '<td class="n">' + NV.euros(p) + '</td>'
        + '<td class="n">' + NV.euros(Math.round(p / i * 100) / 100)
        + '<span class="bareme__jauge" aria-hidden="true"><span style="transform:scaleX(' + (Math.round(p / i / plein * 1000) / 1000) + ')"></span></span></td>'
        + '<td class="n">' + (eco > 0 ? NV.euros(eco) : 'Référence') + '</td></tr>';
    }
    corps.innerHTML = html;
  }

  /* ---------- La fiche de réglage ---------- */
  var F = $('#fiche-f');
  function lireFiche() {
    var t = $('input[name="ff-type"]:checked', F);
    return {
      nom: $('#ff-nom').value.trim().slice(0, 18),
      taille: +$('#ff-taille').value, poids: +$('#ff-poids').value, age: +$('#ff-age').value,
      pointure: +$('#ff-pointure').value, type: t ? +t.value : 2
    };
  }
  var avant = {};
  function ligne(cle, k, v) {
    var change = avant[cle] !== undefined && avant[cle] !== v;
    avant[cle] = v;
    return '<div' + (change ? ' class="a-change"' : '') + '><dt>' + k + '</dt><dd>' + v + '</dd></div>';
  }
  function peindreFiche() {
    if (!F) return;
    var f = lireFiche(), pers = { nom: f.nom, taille: f.taille, pointure: f.pointure, niveau: f.type };
    $('#ff-taille-v').innerHTML = f.taille + ESP + 'cm';
    $('#ff-poids-v').innerHTML = f.poids + ESP + 'kg';
    $('#ff-age-v').innerHTML = f.age + ESP + 'ans';
    $('#ff-pointure-v').innerHTML = String(f.pointure);
    $('#etq-qui').textContent = f.nom ? 'Fiche de ' + f.nom : 'Votre fiche';
    $('#etq-mesures').innerHTML = ligne('t', 'Taille', f.taille + ESP + 'cm') + ligne('p', 'Poids', f.poids + ESP + 'kg')
      + ligne('a', 'Âge', f.age + ESP + 'ans') + ligne('s', 'Type', 'Type ' + f.type + ', ' + ['prudent', 'régulier', 'engagé'][f.type - 1]);
    var mat = '';
    NV.pack(pers, 'ski').forEach(function (id) {
      var a = NV.art(id), c = NV.conseilTaille(a, pers), fam = NV.famille(a.famille).nom;
      var val = a.nom + (c.taille ? ', ' + (a.famille === 'chaussures' ? 'pointure ' + c.taille.l : c.taille.l) : '');
      mat += ligne('m-' + a.famille, fam, val);
    });
    $('#etq-mat').innerHTML = mat;
    var ag = $('#etq-age');
    if (f.age < 10 || f.age >= 50) {
      ag.hidden = false;
      ag.innerHTML = (f.age < 10 ? 'Moins de 10' + ESP + 'ans' : '50' + ESP + 'ans ou plus') + ESP + ': la norme prévoit un réglage plus souple, l’atelier en tient compte.';
    } else ag.hidden = true;
    NV.ecrire('neve-fiche', f);
  }
  if (F) {
    var g0 = NV.groupe()[0] || {}, sv = NV.lire('neve-fiche', null) || {};
    var borne = function (v, a, b, d) { v = +v; return isNaN(v) || !v ? d : Math.max(a, Math.min(b, Math.round(v))); };
    $('#ff-nom').value = typeof sv.nom === 'string' ? sv.nom.slice(0, 18) : (g0.nom || '');
    $('#ff-taille').value = borne(sv.taille || g0.taille, 120, 205, 170);
    $('#ff-poids').value = borne(sv.poids, 22, 125, 65);
    $('#ff-age').value = borne(sv.age, 6, 85, 35);
    $('#ff-pointure').value = borne(sv.pointure || g0.pointure, 30, 48, 41);
    var ty = borne(sv.type, 1, 3, 2), r = $('input[name="ff-type"][value="' + ty + '"]', F);
    if (r) r.checked = true;
    F.addEventListener('input', peindreFiche);
    F.addEventListener('change', peindreFiche);
    F.addEventListener('submit', function (e) { e.preventDefault(); });
    $('#fiche-go').addEventListener('click', function () {
      var f = lireFiche(), g = NV.groupe().slice();
      g[0] = { nom: f.nom, taille: f.taille, pointure: f.pointure, niveau: f.type, activite: 'ski' };
      NV.majGroupe(g);
      location.href = 'reserver.html';
    });
  }

  function init() { peindreSortie(); peindreFiche(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
