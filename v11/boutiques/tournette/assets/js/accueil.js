/* =========================================================================
   Tournette : accueil
   Prochaines séances, ateliers phares, phrase de recherche, bon en vitrine.
   ========================================================================= */
(function () {
  'use strict';
  var T = window.TRN, $ = T.$, $$ = T.$$;

  /* ---------- Les trois prochaines séances où il reste de la place ---------- */
  var zone = $('[data-prochaines]');
  if (zone) {
    var suivants = T.ATELIERS.map(function (a) { return { a: a, c: T.prochain(a) }; })
      .filter(function (x) { return x.c; })
      .sort(function (x, y) { return (x.c.date + x.c.h) < (y.c.date + y.c.h) ? -1 : 1; })
      .slice(0, 3);
    zone.innerHTML = suivants.map(function (x, i) {
      var d = T.date(x.c.date), r = T.reste(x.c);
      return '<li class="seance" data-apparait style="--retard:' + (i * 0.08) + 's">' +
        '<div class="seance__date teinte-' + x.a.teinte + '"><span>' + T.JOURS_C[d.getDay()] + '</span><b>' + d.getDate() + '</b><span>' + T.MOIS_C[d.getMonth()] + '</span></div>' +
        '<div><h3><a href="' + T.lienAtelier(x.a, x.c) + '">' + x.a.nom + '</a></h3>' +
        '<p class="seance__h">' + (x.a.jours === 2 ? 'Deux jours, ' : '') + T.horaire(x.a, x.c.h) + '</p>' +
        '<p class="places' + (r <= 3 ? ' places--peu' : '') + '">' + T.jauge(x.c.cap, r) + '<span>' + T.placesTxt(x.a, r) + '</span></p></div></li>';
    }).join('');
    T.observer($$('[data-apparait]', zone));
  }

  /* ---------- Geste d'arrivée : la paroi monte, puis la pastille compte jusqu'à dix ---------- */
  var compteur = $('[data-compteur]');
  if (compteur && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var dix = +compteur.getAttribute('data-compteur'), t0 = 0;
    compteur.textContent = '1';
    var pas = function (t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0 - 500) / 700);
      if (k > 0) compteur.textContent = Math.max(1, Math.round(dix * (1 - Math.pow(1 - k, 3))));
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }

  /* ---------- Où en est ma pièce : le parcours de la terre jusqu'au retrait, daté pour une séance donnée ---------- */
  var fiche = $('[data-piece]');
  if (fiche && T.cuissons) {
    var selA = $('#piece-atelier', fiche), champD = $('#piece-date', fiche), etat = $('[data-piece-etat]', fiche), zEt = $('[data-piece-etapes]', fiche);
    var NOMS = { seance: 'La séance', sechage: 'Séchage', biscuit: 'Biscuit', email: 'Émail', 'grand-feu': 'Grand feu', pretes: 'Prêtes' };
    var NOTES = { seance: 'Vous façonnez', sechage: 'Lent, à l’air, pour ne pas fendre', biscuit: '980\u00a0°C', email: 'Trempé dans l’émail choisi', 'grand-feu': '1\u00a0240\u00a0°C, puis deux jours pour refroidir', pretes: 'Mercredi et samedi, 14\u00a0h à 18\u00a0h' };
    selA.innerHTML = T.ATELIERS.map(function (a) { return '<option value="' + a.id + '">' + a.nom + '</option>'; }).join('');
    var p = {}; location.search.replace(/^\?/, '').split('&').forEach(function (x) { var k = x.split('='); if (k[0]) p[k[0]] = decodeURIComponent(k[1] || ''); });
    if (p.a && T.atelier(p.a) && T.atelier(p.a).id === p.a) selA.value = p.a; else selA.value = 'initiation-tour';
    champD.min = T.cle(T.plus(T.AUJ, -150)); champD.max = T.cle(T.plus(T.AUJ, 90));
    champD.value = /^\d{4}-\d{2}-\d{2}$/.test(p.seance || '') ? p.seance : T.cle(T.plus(T.AUJ, -12));
    var court = function (d) { return T.dateCourte(d); };
    var long = function (d) { return T.dateLongue(d); };
    var avant = function (x, y) { return T.ecart(x, y) > 0; }; /* x avant y */
    var peindrePiece = function () {
      var a = T.atelier(selA.value) || T.ATELIERS[0];
      if (!/^\d{4}-\d{2}-\d{2}$/.test(champD.value)) { etat.textContent = 'Indiquez la date de votre séance.'; return; }
      var d = T.date(champD.value), et = T.cuissons(a, d), auj = T.AUJ, k = -1;
      et.forEach(function (x, i) { if (!avant(auj, x.date)) k = i; }); /* dernière étape commencée */
      var get = function (c) { return et.filter(function (x) { return x.cle === c; })[0]; };
      var pr = get('pretes').date, gf = get('grand-feu').date, bis = get('biscuit'), em = get('email');
      var msg;
      if (k < 0) msg = 'Votre séance n’a pas encore eu lieu. Après le ' + long(d) + ', vos pièces seront prêtes à partir du ' + long(pr) + '.';
      else {
        var c = et[k].cle, jour = T.ecart(et[k].date, auj) === 0;
        if (c === 'seance') msg = a.id === 'emaillage' ? 'Vos pièces sont émaillées aujourd’hui. Elles passent au grand feu le ' + long(gf) + ' et seront prêtes le ' + long(pr) + '.' : 'C’est aujourd’hui. Ce soir, vos pièces rejoignent l’étagère de séchage. Elles seront prêtes le ' + long(pr) + '.';
        else if (c === 'sechage') msg = 'Vos pièces sèchent sur l’étagère du fond. Elles entrent au four le ' + long(bis.date) + ', pour le biscuit.';
        else if (c === 'biscuit') msg = jour ? 'Vos pièces sont au four aujourd’hui, pour le biscuit à 980\u00a0°C.' : 'Biscuitées le ' + long(bis.date) + ', elles attendent leur émail, posé le ' + long(em.date) + '.';
        else if (c === 'email') msg = (jour ? 'Vos pièces prennent leur émail aujourd’hui.' : 'Émaillées le ' + long(em.date) + ', elles attendent le grand feu.') + ' Il a lieu le ' + long(gf) + '.';
        else if (c === 'grand-feu') msg = jour ? 'Grand feu aujourd’hui : le four monte à 1\u00a0240\u00a0°C. Vos pièces seront prêtes le ' + long(pr) + '.' : (T.ecart(gf, auj) >= 2 ? 'Défournées, elles vous attendent à partir du ' : 'Le four refroidit, porte fermée. Vos pièces seront prêtes le ') + long(pr) + '.';
        else msg = T.ecart(pr, auj) > 60 ? 'Prêtes depuis le ' + long(pr) + '. Deux mois ont passé : écrivez-nous avant de venir, nous les avons rangées à part.' : 'Prêtes. Elles vous attendent depuis le ' + long(pr) + ', le mercredi et le samedi de 14\u00a0h à 18\u00a0h, jusqu’au ' + T.dateSimple(T.plus(pr, 60)) + '.';
      }
      etat.textContent = msg.replace(/ :/g, '\u00a0:');
      etat.classList.toggle('est-prete', k === et.length - 1);
      zEt.innerHTML = et.map(function (x, i) {
        var quand = x.jusqua ? (T.ecart(x.date, x.jusqua) > 0 ? 'Du ' + T.dateSimple(x.date) + ' au ' + T.dateSimple(x.jusqua) : court(x.date)) : court(x.date);
        if (x.cle === 'seance' && a.jours === 2) quand = T.quand(a, T.cle(d), '10:00', true);
        var cls = i < k ? 'est-fait' : i === k ? 'est-encours' : '';
        return '<li class="' + cls + '"><b>' + NOMS[x.cle] + '</b><time datetime="' + T.cle(x.date) + '">' + quand + '</time><small>' + NOTES[x.cle] + '</small></li>';
      }).join('');
    };
    fiche.addEventListener('change', peindrePiece);
    fiche.addEventListener('input', peindrePiece);
    fiche.addEventListener('submit', function (e) { e.preventDefault(); peindrePiece(); });
    peindrePiece();
  }

  /* ---------- Quatre ateliers pour commencer ---------- */
  var phares = $('[data-phares]');
  if (phares) {
    phares.innerHTML = ['initiation-tour', 'modelage', 'atelier-duo', 'stage-week-end'].map(function (id) { return T.carte(T.atelier(id)); }).join('');
    /* les quatre cartes arrivent en cascade */
    $$('.carte', phares).forEach(function (c, i) { c.setAttribute('data-apparait', ''); c.style.setProperty('--retard', (i * 0.09) + 's'); });
    T.observer($$('.carte', phares));
  }

  /* ---------- La phrase : compte en direct, puis envoi vers la liste filtrée ---------- */
  var phrase = $('[data-phrase]');
  if (phrase) {
    var n = $('[data-phrase-n]', phrase), bouton = $('button[type="submit"]', phrase);
    var compter = function () {
      var f = {
        niveau: [phrase.niveau.value], duree: [],
        jour: phrase.jour.value === '' ? [] : [+phrase.jour.value],
        budget: phrase.budget.value ? [phrase.budget.value] : []
      };
      var nb = T.ATELIERS.filter(function (a) { return T.correspond(a, f); }).length;
      if (n.textContent) { n.classList.remove('rebond'); void n.offsetWidth; n.classList.add('rebond'); }
      n.textContent = nb === 0 ? 'Aucun atelier ne coche ces trois cases.' : nb === 1 ? 'Un atelier vous correspond.' : nb + ' ateliers vous correspondent.';
      bouton.firstChild.nodeValue = nb === 0 ? 'Voir tous les ateliers' : nb === 1 ? 'Voir cet atelier' : 'Voir ces ' + nb + ' ateliers';
      return nb;
    };
    /* chaque liste prend la largeur du mot choisi, pour que la phrase reste une phrase */
    var regle = document.createElement('span');
    regle.style.cssText = 'position:absolute;visibility:hidden;white-space:nowrap;left:-9999px;top:0';
    var ajuster = function () {
      $$('select', phrase).forEach(function (s) {
        var cs = getComputedStyle(s);
        regle.style.fontFamily = cs.fontFamily; regle.style.fontSize = cs.fontSize; regle.style.fontWeight = cs.fontWeight;
        regle.style.fontVariationSettings = cs.fontVariationSettings; regle.style.letterSpacing = cs.letterSpacing;
        regle.textContent = s.options[s.selectedIndex].text;
        s.style.width = Math.ceil(regle.getBoundingClientRect().width + parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight) + 6) + 'px';
      });
    };
    phrase.appendChild(regle);
    ajuster();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(ajuster);
    window.addEventListener('resize', ajuster);
    phrase.addEventListener('change', function () { ajuster(); compter(); });
    phrase.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!compter()) { location.href = 'collection.html'; return; }
      var q = ['niveau=' + phrase.niveau.value];
      if (phrase.jour.value !== '') q.push('jour=' + phrase.jour.value);
      if (phrase.budget.value) q.push('budget=' + phrase.budget.value);
      location.href = 'collection.html?' + q.join('&');
    });
    compter();
  }

  /* ---------- Ouverture : l'arche suit le pointeur, la pastille part à l'opposé ---------- */
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)');
  var hero = $('.hero'), arche = $('.hero__arche'), girelle = $('.hero__girelle'), pastille = $('.hero__pastille');
  if (hero && arche && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
    var vx = 0, vy = 0, cx = 0, cy = 0, rafH = 0;
    var suivre = function () {
      cx += (vx - cx) * 0.08; cy += (vy - cy) * 0.08;
      arche.style.translate = (cx * 12).toFixed(2) + 'px ' + (cy * 9).toFixed(2) + 'px';
      if (girelle) girelle.style.translate = (cx * 7).toFixed(2) + 'px ' + (cy * 4).toFixed(2) + 'px';
      if (pastille) pastille.style.translate = (cx * -20).toFixed(2) + 'px ' + (cy * -16).toFixed(2) + 'px';
      rafH = Math.abs(vx - cx) + Math.abs(vy - cy) > 0.002 ? requestAnimationFrame(suivre) : 0;
    };
    hero.addEventListener('pointermove', function (e) {
      if (calme.matches) return;
      var r = hero.getBoundingClientRect();
      vx = (e.clientX - r.left) / r.width * 2 - 1; vy = (e.clientY - r.top) / r.height * 2 - 1;
      if (!rafH) rafH = requestAnimationFrame(suivre);
    });
    hero.addEventListener('pointerleave', function () { vx = 0; vy = 0; if (!rafH) rafH = requestAnimationFrame(suivre); });
  }

  /* ---------- De la motte au buffet : la scène se raconte au défilement ----------
     Grand écran : la section se fixe, la terre avance d'étape en étape, le four monte à 1 240 °C.
     Ailleurs : chaque étape apparaît à son tour et le thermomètre grimpe une fois. */
  var temps = $('.temps'), liste = temps && $('.temps__liste', temps);
  if (liste) {
    var etapes = $$('li', liste), rondFour = $('[data-dessin="four"]', liste);
    var degres = document.createElement('span');
    degres.className = 'temps__degres'; degres.setAttribute('aria-hidden', 'true');
    degres.innerHTML = '<b>1\u00a0240</b>\u00a0°C';
    if (rondFour) rondFour.appendChild(degres);
    var chiffre = degres.firstChild, ecrit = -1;
    /* la lueur du four et le fil sont de vrais éléments : on ne touche que leur opacité et leur transform */
    var lueur = document.createElement('span'); lueur.className = 'temps__lueur'; lueur.setAttribute('aria-hidden', 'true');
    if (rondFour) rondFour.insertBefore(lueur, rondFour.firstChild);
    var fil = document.createElement('span'); fil.className = 'temps__fil'; fil.setAttribute('aria-hidden', 'true');
    liste.appendChild(fil);
    var ecrire = function (v) {
      v = Math.round(v / 10) * 10;
      if (v === ecrit) return; ecrit = v;
      chiffre.textContent = v >= 1000 ? Math.floor(v / 1000) + '\u00a0' + ('00' + (v % 1000)).slice(-3) : String(v);
      var c = (v - 20) / 1220;
      lueur.style.opacity = c.toFixed(3); lueur.style.transform = 'scale(' + (.8 + c * .25).toFixed(3) + ')';
    };
    ecrire(1240);
    var grand = window.matchMedia('(min-width: 1024px) and (min-height: 640px) and (hover: hover)');
    var scene = false, prevuS = 0, dernier = -1, dejaP = '', haut = 76, hauteur = 0;
    var prendreMesures = function () { haut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--entete')) || 76; hauteur = temps.offsetHeight; };
    var mesurer = function () {
      prevuS = 0;
      if (!scene) return;
      var r = temps.getBoundingClientRect(), course = hauteur - (window.innerHeight - haut);
      var p = Math.min(1, Math.max(0, (haut - r.top) / Math.max(1, course)));
      var pf = Math.min(1, p * 4 / 3).toFixed(3);
      if (pf !== dejaP) { dejaP = pf; fil.style.transform = 'scaleX(' + pf + ')'; }
      var k = Math.min(3, Math.floor(p * 4));
      ecrire(k < 2 ? 20 : k > 2 ? 1240 : 20 + (p * 4 - 2) * 1220);
      if (k !== dernier) {
        dernier = k;
        etapes.forEach(function (li, i) { li.classList.toggle('est-actif', i === k); li.classList.toggle('est-fait', i < k); });
      }
    };
    var auDefilement = function () { if (!prevuS) prevuS = requestAnimationFrame(mesurer); };
    var auRedimensionnement = function () { prendreMesures(); auDefilement(); };
    var regler = function () {
      var oui = grand.matches && !calme.matches;
      if (oui === scene) return;
      scene = oui;
      temps.classList.toggle('est-scene', oui);
      if (oui) {
        etapes.forEach(function (li) { li.removeAttribute('data-apparait'); li.classList.add('est-visible'); });
        dernier = -1; prendreMesures(); mesurer();
        window.addEventListener('scroll', auDefilement, { passive: true });
        window.addEventListener('resize', auRedimensionnement);
      } else {
        window.removeEventListener('scroll', auDefilement);
        window.removeEventListener('resize', auRedimensionnement);
        etapes.forEach(function (li) { li.classList.remove('est-actif', 'est-fait'); });
        fil.style.transform = ''; dejaP = '';
        ecrire(1240);
      }
    };
    regler();
    if (grand.addEventListener) { grand.addEventListener('change', regler); calme.addEventListener('change', regler); }
    /* hors scène : le thermomètre grimpe quand l'étape du four arrive à l'écran */
    if (!scene && !calme.matches && 'IntersectionObserver' in window && rondFour) {
      ecrire(20);
      var vu = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting || scene) return;
        vu.disconnect();
        var t0 = performance.now();
        (function monter(t) {
          var k = Math.min(1, (t - t0) / 1600), e = 1 - Math.pow(1 - k, 3);
          if (!scene) ecrire(20 + e * 1220);
          if (k < 1) requestAnimationFrame(monter);
        })(t0);
      }, { threshold: 0.6 });
      vu.observe(rondFour);
    }
  }

  /* ---------- Le bon cadeau en vitrine ---------- */
  var vitrine = $('[data-bon-vitrine]');
  if (vitrine) {
    var fin = new Date(T.AUJ.getFullYear() + 1, T.AUJ.getMonth(), T.AUJ.getDate());
    vitrine.innerHTML = T.bonSVG({
      theme: 'faience', pour: 'Camille', de: 'Léa',
      message: 'Depuis le temps que tu dis «\u00a0un jour, je m’y mets\u00a0». Ce jour est arrivé, et le tablier est fourni.',
      valeur: T.euros(80), sous: 'sur tous les ateliers', code: 'TRN-7KQ2-M4XD',
      validite: 'Valable 12 mois, jusqu’au ' + T.dateSimple(fin, true),
      alt: 'Un bon cadeau Tournette de 80 euros, pour Camille, de la part de Léa.'
    });
  }
})();
