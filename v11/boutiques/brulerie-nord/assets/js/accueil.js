/* =========================================================================
   Brûlerie Nord : accueil
   Cafés mis en avant, assistant de consommation, questionnaire en trois questions.
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN, D = BN.dessin, $ = BN.$;

  /* ---------- Quatre cafés de la carte ---------- */
  var zone = $('[data-cafes-accueil]');
  if (zone) {
    zone.innerHTML = ['estaminet', 'beffroi', 'pave', 'ducasse'].map(function (id) { return D.carteCafe(BN.cafe(id)); }).join('');
  }

  /* ---------- Haut de page : les sachets suivent un peu la souris, la fiche part à l'opposé ---------- */
  var heroBN = $('.hero'), sacsBN = $('.etagere__sacs'), ficheBN = $('.fiche-torref');
  if (heroBN && sacsBN && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    var prevuH = 0, px = 0, py = 0;
    var bougerH = function () { prevuH = 0; sacsBN.style.translate = (px * 10).toFixed(1) + 'px ' + (py * 6).toFixed(1) + 'px'; if (ficheBN) ficheBN.style.translate = (px * -8).toFixed(1) + 'px ' + (py * -5).toFixed(1) + 'px'; };
    heroBN.addEventListener('pointermove', function (e) {
      var r = heroBN.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1;
      if (!prevuH) prevuH = requestAnimationFrame(bougerH);
    });
    heroBN.addEventListener('pointerleave', function () { px = 0; py = 0; if (!prevuH) prevuH = requestAnimationFrame(bougerH); });
  }

  /* ---------- Assistant ---------- */
  var assist = $('[data-assistant="accueil"]');
  if (assist) {
    BN.assistant(assist, {
      tasses: 3,
      surChange: function (c) { BN.dernierConseil = c; if (BN.rythmeConseille) BN.rythmeConseille(c.rythme); },
      action: function (c, tasses) {
        return '<a class="btn btn--encre" href="abonnement.html?taille=' + c.taille + '&amp;rythme=' + c.rythme + '&amp;tasses=' + tasses + '">Composer avec ces réglages' + BN.ico('fleche', 'ico--fl') + '</a>';
      }
    });
  }

  /* ---------- La semaine : le banc raconte un lot, du dimanche minuit au café au meilleur ----------
     Grand écran : la section se fixe et le défilement fait avancer la semaine, étape par étape.
     Ailleurs : le banc joue la semaine une fois, seul, quand il arrive à l'écran.
     Tout part des vraies dates (prochaine torréfaction) et des rythmes de l'abonnement. */
  var banc = $('[data-banc]'), secSem = $('.semaine-sec');
  if (banc && secSem) {
    var NS = ' xmlns="http://www.w3.org/2000/svg"';
    var semBN = BN.prochaineSemaine(), tor = semBN.torref, env = semBN.envoi;
    var jours = [semBN.cloture, tor, env, semBN.livraison, BN.plus(tor, 7)], finBon = BN.plus(tor, 35);
    var sem = BN.semaineIso(tor), lotTxt = 'L' + String(sem.an).slice(-2) + ('0' + sem.sem).slice(-2);
    var cafeSem = BN.cafeSelection(env);
    var maj1 = function (s) { return s.charAt(0).toUpperCase() + s.slice(1); };
    var TETES = [maj1(BN.dateLongue(jours[0])) + ', minuit', maj1(BN.dateLongue(tor)), maj1(BN.dateLongue(env)), maj1(BN.dateLongue(jours[3])),
      'Du ' + BN.dateMoyenne(jours[4]) + ' au ' + BN.dateMoyenne(finBon)];
    var LEGENDES = [
      'Minuit sonne&nbsp;: la liste de la semaine est close.',
      (semBN.decale ? 'Le lundi est férié : le feu passe au mardi. ' : '') + 'Café par café, le grain passe du vert au brun.',
      'Une nuit de repos, la mouture à la demande, le sachet, le carton.',
      'Chez vous ou en point relais, deux jours après le départ.',
      'Au meilleur jusqu’au ' + BN.dateMoyenne(finBon) + '. Avec l’abonnement, le sachet suivant arrive avant.'
    ];
    var sachetIn = function (x, y, l) {
      return D.sachet(cafeSem, { mini: true, deco: true, torref: tor }).replace('<svg ', '<svg x="' + x + '" y="' + y + '" width="' + l + '" height="' + Math.round(l * 1.4) + '" ');
    };

    /* 0. Clôture : l'horloge va à minuit, le bon de la semaine est tamponné */
    var t0 = '<g transform="translate(112 124)"><circle r="84" fill="#FCF7EB" stroke="#1F1A17" stroke-width="3"/><circle r="75" fill="none" stroke="#1F1A17" stroke-opacity=".2"/>';
    for (var i = 0; i < 12; i++) t0 += '<path d="M0 -' + (i % 3 ? 70 : 64) + 'V-76" stroke="#1F1A17" stroke-width="' + (i % 3 ? 1.6 : 3.2) + '" transform="rotate(' + i * 30 + ')"/>';
    t0 += '<path data-aiguille="h" d="M0 8V-40" stroke="#1F1A17" stroke-width="6" stroke-linecap="round"/><path data-aiguille="m" d="M0 12V-62" stroke="#A4241D" stroke-width="3.2" stroke-linecap="round"/><circle r="5.5" fill="#1F1A17"/></g>';
    t0 += '<g transform="translate(236 34) rotate(2)"><rect width="196" height="188" fill="#FCF7EB" stroke="#1F1A17" stroke-width="1.6"/><text x="16" y="28" class="banc__mono" font-size="11">COMMANDES DE LA SEMAINE</text><path d="M16 40H180" stroke="#1F1A17" stroke-dasharray="3 3"/>';
    ['estaminet', 'beffroi', 'pave', 'ducasse', 'carillon'].forEach(function (id, j) {
      var c = BN.cafe(id);
      t0 += '<rect x="16" y="' + (54 + j * 24) + '" width="10" height="13" fill="' + c.sac + '" stroke="#1F1A17" stroke-width="1"/><text x="34" y="' + (65 + j * 24) + '" font-size="14" class="banc__nom">' + D.esc(c.nom) + '</text><path d="M' + (44 + c.nom.length * 8) + ' ' + (63 + j * 24) + 'H180" stroke="#1F1A17" stroke-opacity=".3" stroke-dasharray="1 4"/>';
    });
    t0 += '<g class="banc__clos" transform="translate(128 150) rotate(-12)"><g class="banc__clos-in"><rect x="-52" y="-19" width="104" height="38" rx="4" fill="none" stroke="#A4241D" stroke-width="3"/><text text-anchor="middle" y="7" class="banc__mono" font-size="19" fill="#A4241D" font-weight="600">CLOS</text></g></g></g>';

    /* 1. Torréfaction : le bac de refroidissement, le grain change de couleur, le lot est tamponné */
    var graines = [], s = 11, essais = 0;
    var hasard = function () { s = (s * 9301 + 49297) % 233280; return s / 233280; };
    while (graines.length < 34 && essais++ < 3000) {
      var a = hasard() * 6.2832, r = Math.sqrt(hasard()) * 76, gx = Math.cos(a) * r, gy = Math.sin(a) * r;
      if (graines.some(function (g) { return Math.abs(g[0] - gx) < 17 && Math.abs(g[1] - gy) < 14; })) continue;
      graines.push([gx, gy, Math.round(hasard() * 180)]);
    }
    var jeu = function (forme) { return graines.map(function (g) { return '<g transform="translate(' + g[0].toFixed(1) + ' ' + g[1].toFixed(1) + ') rotate(' + g[2] + ')">' + forme + '</g>'; }).join(''); };
    var grain = jeu('<ellipse rx="9" ry="6.4"/>');
    var COULEURS = [['#7F8F52', 'Vert'], ['#CDA84E', 'Jaune'], ['#A5652F', 'Cannelle'], ['#5B3622', 'Brun']];
    var t1 = '<g class="banc__fumee" fill="none" stroke="#1F1A17" stroke-opacity=".35" stroke-width="2.4" stroke-linecap="round"><path d="M86 30c-8-8 8-14 0-24"/><path d="M118 24c-8-8 8-14 0-24"/><path d="M150 30c-8-8 8-14 0-24"/></g>';
    t1 += '<g transform="translate(118 140)"><circle r="96" fill="#2A2421" stroke="#1F1A17" stroke-width="3"/><circle r="88" fill="#3B332E"/>';
    COULEURS.forEach(function (c, j) { t1 += '<g fill="' + c[0] + '"' + (j ? ' data-couleur="' + j + '" opacity="0"' : '') + '>' + grain + '</g>'; });
    t1 += '<g fill="none" stroke="#1F1A17" stroke-opacity=".55" stroke-width="1.3">' + jeu('<path d="M-6 0q3-2.4 6 0t6 0"/>') + '</g>';
    t1 += '<g data-bras><path d="M0 0V-84" stroke="#C9C1B4" stroke-width="5" stroke-linecap="round"/><rect x="-15" y="-90" width="30" height="9" rx="3" fill="#C9C1B4" stroke="#1F1A17" stroke-width="1.2"/></g><circle r="9" fill="#C9C1B4" stroke="#1F1A17" stroke-width="1.6"/></g>';
    t1 += '<text x="262" y="44" class="banc__mono" font-size="11">LA COULEUR DU GRAIN</text>';
    COULEURS.forEach(function (c, j) {
      t1 += '<g class="banc__nuance" data-nuance="' + j + '" transform="translate(262 ' + (70 + j * 32) + ')"><circle cx="11" cy="0" r="10" fill="' + c[0] + '" stroke="#1F1A17" stroke-width="1.4"/><text x="32" y="5" font-size="16" class="banc__nom">' + c[1] + '</text></g>';
    });
    t1 += '<g transform="translate(372 214) rotate(-9)"><g class="banc__lot"><rect x="-62" y="-20" width="124" height="40" rx="3" fill="#FCF7EB" stroke="#A4241D" stroke-width="2.6"/><text text-anchor="middle" y="7" class="banc__mono" font-size="17" fill="#A4241D" font-weight="600">LOT ' + lotTxt + '</text></g></g>';

    /* 2. Expédition : le sachet descend dans le carton, l'étiquette se colle */
    var t2 = '<g transform="translate(-52 0)"><path d="M112 128L94 92L226 92L240 128Z" fill="#B88A55" stroke="#1F1A17" stroke-width="2"/>';
    t2 += '<g class="banc__sac">' + sachetIn(131, 4, 90) + '</g>';
    t2 += '<path d="M90 128H262V236H90Z" fill="#C99A62" stroke="#1F1A17" stroke-width="2.4"/><path d="M90 128L64 104L66 140L90 160ZM262 128L292 100L290 138L262 160Z" fill="#B88A55" stroke="#1F1A17" stroke-width="2"/>';
    t2 += '<g transform="translate(176 190) rotate(-3)"><g class="banc__etiq-in"><rect x="-72" y="-28" width="144" height="54" fill="#FCF7EB" stroke="#1F1A17" stroke-width="1.4"/><text x="-62" y="-8" class="banc__mono" font-size="9">BRÛLERIE NORD, TOURCOING</text><text x="-62" y="14" class="banc__mono" font-size="13" font-weight="600">' + D.esc(BN.dateCourte(env).toUpperCase()) + '</text></g></g></g>';
    ['Une nuit de repos', 'Moulu à la demande', 'Mis en sachet', 'Posté'].forEach(function (l, j) {
      t2 += '<g transform="translate(264 ' + (62 + j * 38) + ')"><g class="banc__coche" style="--j:' + j + '"><circle cx="9" r="9" fill="#A4241D"/><path d="M4.5 0.5l3 3 6-6.5" fill="none" stroke="#FCF7EB" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><text x="26" y="5" font-size="15" class="banc__nom">' + l + '</text></g></g>';
    });

    /* 3. Chez vous : le sachet ouvert, la tasse qui fume */
    var t3 = sachetIn(84, 54, 112);
    t3 += '<g class="banc__vapeur" fill="none" stroke="#1F1A17" stroke-opacity=".4" stroke-width="2.6" stroke-linecap="round"><path d="M262 84c-10-10 10-18 0-30"/><path d="M290 78c-10-10 10-18 0-30"/><path d="M318 84c-10-10 10-18 0-30"/></g>';
    t3 += '<g transform="translate(224 104)"><ellipse cx="68" cy="122" rx="104" ry="12" fill="#1F1A17" opacity=".14"/><path d="M0 0h136v46a48 48 0 0 1-48 48h-40a48 48 0 0 1-48-48z" fill="#FCF7EB" stroke="#1F1A17" stroke-width="3"/><path d="M6 8h124" stroke="#5B3622" stroke-width="9"/><path d="M136 14h12a20 20 0 0 1 0 40h-18" fill="none" stroke="#1F1A17" stroke-width="3"/><path d="M-20 108h176" stroke="#1F1A17" stroke-width="3" stroke-linecap="round"/></g>';

    /* 4. Au meilleur : une semaine de repos, quatre semaines au mieux, et le sachet suivant qui arrive avant */
    var X = function (d) { return 30 + d * 10.9; };
    var t4 = '<text x="26" y="30" class="banc__mono" font-size="10.5">LE SACHET SUIVANT, SELON VOTRE RYTHME</text>';
    BN.RYTHMES.forEach(function (rr, j) {
      var x = X(3 + 7 * rr);
      t4 += '<g transform="translate(' + x.toFixed(1) + ' 0)"><g class="banc__suivant" data-rythme="' + rr + '" style="--j:' + j + '"><path d="M0 110V150" stroke="#1F1A17" stroke-dasharray="2 3"/><path class="banc__sac-s" d="M-11 54h22l2 32h-26z" fill="#FCF7EB" stroke="#1F1A17" stroke-width="1.4"/><text text-anchor="middle" y="103" font-size="12.5" class="banc__nom">' + rr + '&#160;sem.</text></g></g>';
    });
    t4 += '<rect class="banc__bande" x="' + X(7) + '" y="114" width="' + (X(35) - X(7)) + '" height="26" fill="#E3A92B" stroke="#1F1A17" stroke-width="1.6"/><text x="' + (X(7) + 10) + '" y="132" font-size="14" class="banc__nom" font-style="italic">Au meilleur</text>';
    t4 += '<path d="M' + X(0) + ' 156H' + X(38) + '" stroke="#1F1A17" stroke-width="2"/>';
    for (var w = 0; w <= 5; w++) t4 += '<path d="M' + X(w * 7) + ' 150V162" stroke="#1F1A17" stroke-width="2"/><text x="' + X(w * 7) + '" y="182" text-anchor="' + (w ? 'middle' : 'start') + '" class="banc__mono" font-size="9.5">' + D.esc(BN.dateCourte(BN.plus(tor, w * 7))) + '</text>';
    t4 += '<circle cx="' + X(0) + '" cy="156" r="6" fill="#A4241D" stroke="#1F1A17" stroke-width="1.4"/><circle cx="' + X(3) + '" cy="156" r="6" fill="#FCF7EB" stroke="#1F1A17" stroke-width="1.6"/>';
    t4 += '<g transform="translate(' + X(0) + ' 216)"><circle cx="6" cy="-4" r="5" fill="#A4241D" stroke="#1F1A17" stroke-width="1.2"/><text x="18" y="0" class="banc__mono" font-size="10.5">TORRÉFIÉ</text><circle cx="112" cy="-4" r="5" fill="#FCF7EB" stroke="#1F1A17" stroke-width="1.4"/><text x="124" y="0" class="banc__mono" font-size="10.5">CHEZ VOUS</text><path d="M222 -11h10l1 13h-12z" fill="#FCF7EB" stroke="#1F1A17" stroke-width="1.1"/><text x="242" y="0" class="banc__mono" font-size="10.5">SACHET SUIVANT, REÇU</text></g>';

    var tab = [t0, t1, t2, t3, t4].map(function (t, j) { return '<svg class="banc__t" data-t="' + j + '" viewBox="0 0 460 250"' + NS + ' focusable="false">' + t + '</svg>'; }).join('');
    banc.innerHTML = '<p class="banc__tete"><span>Lot ' + lotTxt + '</span><b data-banc-jour></b></p><div class="banc__scene">' + tab + '</div><p class="banc__leg" data-banc-leg></p>';

    var vues = BN.$$('.banc__t', banc), jourEl = $('[data-banc-jour]', banc), legEl = $('[data-banc-leg]', banc);
    var aigH = $('[data-aiguille="h"]', banc), aigM = $('[data-aiguille="m"]', banc), bras = $('[data-bras]', banc);
    var couches = BN.$$('[data-couleur]', banc), nuances = BN.$$('[data-nuance]', banc);
    var etapesSem = BN.$$('.semaine li', secSem);
    var kBanc = -1, qBanc = -1;
    var relancer = function (el) { el.classList.remove('bouge'); void el.offsetWidth; el.classList.add('bouge'); };
    var poserBanc = function (k, q) {
      if (k !== kBanc) {
        kBanc = k;
        banc.setAttribute('data-k', k);
        vues.forEach(function (v, j) { v.classList.toggle('est-actif', j === k); });
        jourEl.textContent = TETES[k]; legEl.innerHTML = LEGENDES[k];
        relancer(jourEl); relancer(legEl);
        etapesSem.forEach(function (li, j) { li.classList.toggle('est-actif', j === k); li.classList.toggle('est-fait', j < k); });
      }
      q = Math.round(q * 100) / 100;
      if (q === qBanc) return; qBanc = q;
      /* l'horloge : de 23 h à minuit */
      if (k === 0) { aigM.setAttribute('transform', 'rotate(' + (q * 360).toFixed(1) + ')'); aigH.setAttribute('transform', 'rotate(' + (330 + q * 30).toFixed(1) + ')'); }
      banc.classList.toggle('est-clos', k > 0 || q > .86);
      /* le grain : trois couches qui montent l'une après l'autre */
      if (k === 1) {
        couches.forEach(function (c, j) { c.setAttribute('opacity', Math.min(1, Math.max(0, q * 3.4 - (j - 1) * 1.05)).toFixed(2)); });
        var n = Math.min(3, Math.floor(q * 3.4 + .3));
        nuances.forEach(function (el, j) { el.classList.toggle('est-la', j === n); });
        bras.setAttribute('transform', 'rotate(' + (q * 300).toFixed(1) + ')');
        banc.classList.toggle('est-tamponne', q > .9);
      }
    };
    /* le rythme proposé par l'assistant passe en rouge sur la frise */
    BN.rythmeConseille = function (rr) { BN.$$('.banc__suivant', banc).forEach(function (g) { g.classList.toggle('est-choisi', +g.getAttribute('data-rythme') === rr); }); };
    if (BN.dernierConseil) BN.rythmeConseille(BN.dernierConseil.rythme);

    var calmeSem = window.matchMedia('(prefers-reduced-motion: reduce)');
    var grandSem = window.matchMedia('(min-width: 1024px) and (min-height: 680px) and (hover: hover) and (pointer: fine)');
    var enScene = false, prevuSem = 0, hautSem = 75, hauteurSem = 0, fil = null;
    var finale = function () { couches.forEach(function (c) { c.setAttribute('opacity', '1'); }); poserBanc(4, 1); };
    var mesurerSem = function () {
      prevuSem = 0;
      if (!enScene) return;
      var r = secSem.getBoundingClientRect(), course = hauteurSem - (window.innerHeight - hautSem);
      var p = Math.min(1, Math.max(0, (hautSem - r.top) / Math.max(1, course)));
      if (fil) fil.style.transform = 'scaleX(' + p.toFixed(3) + ')';
      var x = Math.min(4.999, p * 5.4), k = Math.floor(x);
      poserBanc(k, Math.min(1, (x - k) * 1.15));
    };
    var auDefilSem = function () { if (!prevuSem) prevuSem = requestAnimationFrame(mesurerSem); };
    var auRedimSem = function () { hautSem = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--entete-h')) || 72) + 3; hauteurSem = secSem.offsetHeight; auDefilSem(); };
    var reglerSem = function () {
      var oui = grandSem.matches && !calmeSem.matches;
      if (oui === enScene) return;
      enScene = oui;
      secSem.classList.toggle('est-scene', oui);
      if (oui) {
        if (!fil) { fil = document.createElement('span'); fil.className = 'semaine__fil'; fil.setAttribute('aria-hidden', 'true'); $('.semaine', secSem).appendChild(fil); }
        kBanc = -1; auRedimSem();
        window.addEventListener('scroll', auDefilSem, { passive: true });
        window.addEventListener('resize', auRedimSem);
      } else {
        window.removeEventListener('scroll', auDefilSem);
        window.removeEventListener('resize', auRedimSem);
        etapesSem.forEach(function (li) { li.classList.remove('est-actif', 'est-fait'); });
        if (fil) fil.style.transform = '';
        finale();
        etapesSem.forEach(function (li) { li.classList.remove('est-actif', 'est-fait'); });
      }
    };
    reglerSem();
    if (grandSem.addEventListener) { grandSem.addEventListener('change', reglerSem); calmeSem.addEventListener('change', reglerSem); }
    /* hors scène : la semaine se joue une fois, seule, quand le banc arrive à l'écran */
    if (!enScene) {
      finale();
      etapesSem.forEach(function (li) { li.classList.remove('est-actif', 'est-fait'); });
      if (!calmeSem.matches && 'IntersectionObserver' in window) {
        poserBanc(0, 0);
        var vuSem = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting || enScene) return;
          vuSem.disconnect();
          var t0s = performance.now(), PAS = 1700;
          (function jouer(t) {
            if (enScene) return;
            var x = Math.min(4.999, (t - t0s) / PAS), k = Math.floor(x);
            poserBanc(k, Math.min(1, (x - k) * 1.25));
            if (x < 4.999) requestAnimationFrame(jouer);
            else etapesSem.forEach(function (li) { li.classList.remove('est-actif', 'est-fait'); });
          })(t0s);
        }, { threshold: 0.6 });
        vuSem.observe(banc);
      }
    }
  }

  /* ---------- Trouver son café ---------- */
  var form = $('[data-quiz]'), sortie = $('[data-quiz-resultat]');
  if (!form || !sortie) return;

  var LIB = {
    cafetiere: { filtre: 'au filtre', piston: 'au piston', italienne: 'à l’italienne', expresso: 'en expresso' },
    gout: { gourmand: 'le chocolat et la noisette', fruite: 'les fruits rouges et les agrumes', floral: 'les fleurs et le thé', corse: 'les cafés qui ont du corps' },
    moment: { matin: 'le matin', midi: 'après le déjeuner', aprem: 'l’après-midi', soir: 'le soir' }
  };

  function valeur(nom) {
    var el = form.querySelector('input[name="q-' + nom + '"]:checked');
    return el ? el.value : null;
  }

  function classer(r) {
    var liste = BN.CAFES.map(function (c) {
      var s = 0;
      if (c.profils[0] === r.gout) s += 4; else if (c.profils.indexOf(r.gout) > -1) s += 3;
      if (c.cafetieres.indexOf(r.cafetiere) > -1) s += 3; else s -= 2;
      if (c.moments.indexOf(r.moment) > -1) s += 2;
      if (r.moment === 'soir') s += c.id === 'dimanche' ? 20 : -20;
      else if (c.id === 'dimanche') s -= 20;
      return { c: c, s: s };
    });
    liste.sort(function (a, b) { return b.s - a.s || (+a.c.n) - (+b.c.n); });
    return liste;
  }

  function attente(manque) {
    sortie.classList.remove('est-pret');
    sortie.innerHTML = D.sachet(BN.SELECTION) +
      '<p class="mono">' + (manque === 3 ? 'Trois réponses' : manque === 2 ? 'Encore deux réponses' : 'Encore une réponse') + '</p>' +
      '<h3>Votre café vous attend derrière le comptoir.</h3>' +
      '<p>Répondez aux trois questions\u00a0: la recommandation s’affiche ici, avec la mouture qui convient à votre cafetière.</p>';
  }

  function resultat(r) {
    var liste = classer(r), c = liste[0].c, second = liste[1].c;
    var h = D.sachet(c, { mouture: r.cafetiere });
    h += '<p class="mono">Notre recommandation</p>';
    h += '<h3>N° ' + c.n + ' ' + D.esc(c.nom) + '</h3>';
    h += '<p class="quiz__notes">' + D.esc(c.notes.join(', ')) + '</p>';
    if (r.moment === 'soir') {
      h += '<p>Pour le soir, un seul candidat\u00a0: notre décaféiné. ' + D.esc(c.phrase) + ' Moulu pour un café ' + LIB.cafetiere[r.cafetiere] + '.</p>';
    } else {
      h += '<p>Parce que vous le préparez ' + LIB.cafetiere[r.cafetiere] + ', que vous aimez ' + LIB.gout[r.gout] + ' et que vous le buvez ' + LIB.moment[r.moment] + '. ' + D.esc(c.phrase) + '</p>';
    }
    h += '<div class="quiz__actions">';
    h += '<a class="btn btn--creme" href="produit.html?cafe=' + c.id + '&amp;mouture=' + r.cafetiere + '">Voir la fiche' + BN.ico('fleche', 'ico--fl') + '</a>';
    h += '<a class="btn btn--bord-clair" href="abonnement.html?cafe=' + c.id + '&amp;mouture=' + r.cafetiere + '">L’avoir en abonnement</a>';
    h += '</div>';
    if (r.moment !== 'soir') h += '<p>Vous hésitez\u00a0? Le <a href="produit.html?cafe=' + second.id + '&amp;mouture=' + r.cafetiere + '">N° ' + second.n + ' ' + D.esc(second.nom) + '</a> vous irait bien aussi.</p>';
    sortie.innerHTML = h;
    sortie.classList.remove('est-pret');
    void sortie.offsetWidth;
    sortie.classList.add('est-pret');
  }

  function maj() {
    var r = { cafetiere: valeur('cafetiere'), gout: valeur('gout'), moment: valeur('moment') };
    var manque = (r.cafetiere ? 0 : 1) + (r.gout ? 0 : 1) + (r.moment ? 0 : 1);
    if (manque) attente(manque); else resultat(r);
  }

  form.addEventListener('change', maj);
  form.addEventListener('submit', function (e) { e.preventDefault(); });
  maj();
})();

/* =========================================================================
   Brûlerie Nord : la clôture de la semaine et le dos du sachet
   En haut de page, le temps qui reste avant la clôture du dimanche minuit.
   Plus bas, un numéro de lot lu comme le ferait l'atelier : la semaine du feu,
   le café, le repos, la fenêtre où il est au meilleur. Tout part du calendrier
   de la maison (BN.semaine), lundis fériés compris.
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN, D = BN.dessin, $ = BN.$, $$ = BN.$$, esc = D.esc;
  var NB = ' ';

  /* l'heure qu'il est, posée sur le jour du site (le jour peut être forcé par ?jour=) */
  function maintenant() {
    var a = BN.aujourdhui(), n = new Date();
    return new Date(a.getFullYear(), a.getMonth(), a.getDate(), n.getHours(), n.getMinutes(), n.getSeconds());
  }

  /* ---------- Clôture des commandes ---------- */
  var cl = $('[data-cloture-txt]');
  if (cl) {
    var tic = function () {
      var sem = BN.prochaineSemaine(), l = sem.lundi;
      var ms = new Date(l.getFullYear(), l.getMonth(), l.getDate(), 0, 0, 0) - maintenant();
      if (ms < 0) ms = 0;
      var j = Math.floor(ms / 864e5), h = Math.floor(ms % 864e5 / 36e5), m = Math.floor(ms % 36e5 / 6e4);
      var reste = j ? j + NB + 'j ' + h + NB + 'h' : h ? h + NB + 'h ' + ('0' + m).slice(-2) + NB + 'min' : m + NB + 'min';
      var txt = 'Semaine ' + BN.semaineIso(sem.torref).sem + NB + ': clôture des commandes dans ' + reste;
      if (cl.textContent !== txt) cl.textContent = txt;
    };
    tic();
    setInterval(tic, 20000);
  }

  /* ---------- Le dos du sachet ---------- */
  var form = $('[data-lot-form]'), res = $('[data-lot-res]');
  if (!form || !res) return;
  var champ = $('input', form);
  var REPOS = 7, MIEUX = 35, FIN = 49;

  function lundiDeSemaine(an, sem) { return BN.plus(BN.lundi(new Date(an, 0, 4, 12)), (sem - 1) * 7); }
  function semainesDans(an) { return BN.semaineIso(new Date(an, 11, 28, 12)).sem; }
  function code(d, c) { var s = BN.semaineIso(d); return 'L' + String(s.an).slice(-2) + ('0' + s.sem).slice(-2) + (c ? '-' + c.n : ''); }
  function maj1(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function an(d) { return BN.dateLongue(d) + ' ' + d.getFullYear(); }
  function jours(n) { return n + NB + (n > 1 ? 'jours' : 'jour'); }

  /* « L2652-03 », « l2652 3 », « 2652-03 » : la semaine est obligatoire, le café facultatif */
  function lire(v) {
    var m = /^\s*L?\s*(\d{2})\s*(\d{2})\s*(?:[-\s/.]\s*)?(\d{1,2})?\s*$/i.exec(v || '');
    if (!m) return { erreur: 'Un lot s’écrit L, deux chiffres pour l’année, deux pour la semaine du feu, puis le numéro du café. Par exemple L2652-03.' };
    var a = 2000 + +m[1], s = +m[2];
    if (s < 1 || s > semainesDans(a)) return { erreur: 'L’année ' + a + ' compte ' + semainesDans(a) + ' semaines. Vérifiez les deux chiffres qui suivent l’année.' };
    var c = null;
    if (m[3]) {
      BN.CAFES.forEach(function (x) { if (+x.n === +m[3]) c = x; });
      if (!c) return { erreur: 'Il n’y a pas de café N° ' + ('0' + +m[3]).slice(-2) + ' à la carte. Les numéros vont de 01 à 08.' };
    }
    return { sem: BN.semaine(lundiDeSemaine(a, s)), cafe: c };
  }

  function verdict(r) {
    var auj = BN.aujourdhui(), tor = r.sem.torref, age = BN.ecartJours(tor, auj);
    var debut = BN.plus(tor, REPOS), fin = BN.plus(tor, MIEUX);
    if (age < 0) {
      var prochain = BN.ecartJours(BN.prochaineTorref(), tor) <= 0;
      return { cle: 'avenir', t: prochain ? 'Pas encore torréfié.' : 'Ce lot n’existe pas encore.',
        p: prochain ? 'Il passe au feu le ' + BN.dateLongue(tor) + '. Commandé avant dimanche minuit, il part le ' + BN.dateLongue(r.sem.envoi) + '.'
          : 'Cette semaine-là passera au feu le ' + an(tor) + '. Un numéro de sachet se lit toujours au passé.' };
    }
    if (age < REPOS) {
      var attente = REPOS - age;
      return { cle: 'repos', t: 'Au repos.', p: 'Torréfié il y a ' + (age ? jours(age) : 'quelques heures') + '. Le grain rend encore son gaz : au filtre, il se boit déjà, pour l’expresso attendez encore ' + jours(attente) + ', jusqu’au ' + BN.dateLongue(debut) + '.' };
    }
    if (age <= MIEUX) {
      var reste = MIEUX - age;
      return { cle: 'mieux', t: 'Au meilleur.', p: reste ? 'Encore ' + jours(reste) + ', jusqu’au ' + BN.dateLongue(fin) + '. Gardez le sachet bien fermé, valve en haut, loin de la plaque de cuisson.' : 'C’est son dernier jour au sommet. Demain, il commence doucement à s’aplatir.' };
    }
    if (age <= 120) {
      return { cle: 'apres', t: 'Passé son meilleur.', p: 'Depuis ' + jours(age - MIEUX) + '. Il ne se périme pas, il s’aplatit : au piston ou à l’italienne, plus indulgents, il fera encore de bonnes tasses.' };
    }
    return { cle: 'apres', t: 'Bien au-delà.', p: 'Torréfié il y a plus de quatre mois. Rien de dangereux, mais les arômes sont partis. Il est temps d’ouvrir un sachet neuf.' };
  }

  function rendre(texte, anime) {
    var r = lire(texte);
    if (r.erreur) {
      champ.setAttribute('aria-invalid', 'true');
      res.innerHTML = '<p class="lot__erreur">' + esc(r.erreur) + '</p>';
      return;
    }
    champ.removeAttribute('aria-invalid');
    var c = r.cafe, tor = r.sem.torref, v = verdict(r), age = BN.ecartJours(tor, BN.aujourdhui());
    var h = '<div class="dos' + (anime ? ' est-neuf' : '') + '"' + (c ? ' style="--c:' + c.sac + '"' : '') + '>';
    h += '<p class="dos__tete"><span>Brûlerie Nord</span><span>Tourcoing</span></p>';
    h += '<dl class="dos__l">';
    h += '<div><dt>Lot</dt><dd>' + code(tor, c) + '</dd></div>';
    if (c) {
      h += '<div><dt>Café</dt><dd>N° ' + c.n + ' ' + esc(c.nom) + '</dd></div>';
      h += '<div><dt>Origine</dt><dd>' + esc(c.pays) + (c.region ? ', ' + esc(c.region) : '') + '</dd></div>';
      if (c.altitude) h += '<div><dt>Altitude</dt><dd>' + esc(c.altitude) + '</dd></div>';
      if (c.procede) h += '<div><dt>Procédé</dt><dd>' + esc(c.procede) + '</dd></div>';
    }
    h += '<div><dt>Torréfié le</dt><dd>' + maj1(an(tor)) + (r.sem.decale ? ' <small>(' + esc(r.sem.decale) + ' férié)</small>' : '') + '</dd></div>';
    h += '<div><dt>Au meilleur</dt><dd>Du ' + BN.dateCourte(BN.plus(tor, REPOS)) + ' au ' + BN.dateCourte(BN.plus(tor, MIEUX)) + '</dd></div>';
    h += '</dl>';
    /* la frise : sept jours de repos, quatre semaines au meilleur, puis la suite */
    var p = Math.max(0, Math.min(FIN, age)) / FIN * 100;
    h += '<div class="frise" data-etat="' + v.cle + '" aria-hidden="true"><div class="frise__piste"><i class="frise__repos"></i><i class="frise__mieux"></i><i class="frise__apres"></i></div>';
    if (age >= 0) h += '<div class="frise__curseur' + (p > 72 ? ' frise__curseur--g' : p < 14 ? ' frise__curseur--d' : '') + '" style="transform:translateX(' + p.toFixed(1) + '%)"><b>' + (age === 0 ? 'Aujourd’hui' : 'J+' + age) + '</b></div>';
    h += '<p class="frise__grad"><span>Le feu</span><span>Au meilleur</span><span>Après</span></p></div>';
    h += '</div>';
    h += '<p class="lot__verdict" data-etat="' + v.cle + '"><strong>' + v.t + '</strong> ' + v.p + '</p>';
    if (c) h += '<a class="lien-fl" href="produit.html?cafe=' + c.id + '">La fiche du N° ' + c.n + ' ' + esc(c.nom) + BN.ico('fleche', 'ico--fl') + '</a>';
    res.innerHTML = h;
  }

  /* trois sachets pour essayer : un lot au repos, un au meilleur, un oublié */
  function lotEssai(n) {
    var auj = BN.aujourdhui(), cafes = { 1: 'beffroi', 3: 'estaminet', 7: 'pave' };
    var sem = BN.semaine(BN.plus(auj, n === 1 ? 0 : -7 * (n === 3 ? 2 : 9)));
    if (sem.torref > auj) sem = BN.semaine(BN.plus(auj, -7));
    return code(sem.torref, BN.cafe(cafes[n]));
  }

  form.addEventListener('submit', function (e) { e.preventDefault(); rendre(champ.value, true); });
  form.addEventListener('click', function (e) {
    var b = e.target.closest('[data-lot-essai]');
    if (!b) return;
    champ.value = lotEssai(+b.getAttribute('data-lot-essai'));
    rendre(champ.value, true);
  });
  champ.value = lotEssai(3);
  rendre(champ.value, false);
})();
