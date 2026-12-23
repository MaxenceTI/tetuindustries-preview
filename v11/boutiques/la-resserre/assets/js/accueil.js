/* La Resserre : l'accueil. Les arrivages, quatre défauts vus de près,
   une sélection de lots, et la réservation que l'on peut essayer dès le haut de page. */
(function () {
  'use strict';
  var LR = window.LR, $ = LR.$;

  document.addEventListener('DOMContentLoaded', function () {
    /* ---------- Les arrivages de la semaine ---------- */
    var zA = $('#grille-arrivages');
    LR.LOTS.filter(function (l) { return l.neuf; }).slice(0, 4).forEach(function (l, i) { zA.appendChild(LR.carte(l, i)); });

    /* ---------- Quatre défauts, de près ---------- */
    var choix = [
      { id: 'buffet-compas', d: 0, t: 'L’auréole du vase', p: 'Sur le plateau du buffet, à gauche. Le ponçage l’a atténuée sans l’effacer&nbsp;: le placage est trop fin pour insister.' },
      { id: 'fauteuil-cognac', d: 0, t: 'Le vernis usé', p: 'Dix centimètres sur l’accoudoir droit, là où se posait la main. Ciré, pas reverni\u00a0: la patine reste.' },
      { id: 'miroir-pareclose', d: 0, t: 'Le tain piqué', p: 'Une bande de trois centimètres en bas du miroir. C’est ce qui fait qu’il a cent vingt ans.' },
      { id: 'gueridon-marbre', d: 1, t: 'La rouille ancienne', p: 'Sous la cire, au pied du guéridon. Stabilisée, elle ne tache pas le sol et ne progresse plus.' }
    ];
    var h = '';
    choix.forEach(function (c, i) {
      var l = LR.lot(c.id), df = l.defauts[c.d];
      h += '<div class="preuve" data-apparait style="--i:' + i + '">' + LR.defaut(df.d, c.t + ', vue rapprochée du défaut')
        + '<p class="etq etq--vert">Lot ' + l.lot + '</p><h3>' + c.t + '</h3><p>' + c.p + '</p>'
        + '<a class="lien" href="piece.html?p=' + l.id + '">Voir la pièce<span class="sr"> : ' + l.nom + '</span></a></div>';
    });
    $('#preuves').innerHTML = h;

    /* ---------- Une sélection de lots ---------- */
    var zI = $('#grille-accueil');
    ['chaises-bistrot', 'commode-noyer', 'table-ferme', 'lampe-architecte', 'miroir-pareclose', 'service-faience'].forEach(function (id, i) {
      zI.appendChild(LR.carte(LR.lot(id), i));
    });

    /* ---------- Le mur d'inventaire du hero ----------
       Une pièce en vente, et une pièce retenue dans un panier dont le compte à rebours tourne. */
    LR.$$('[data-mur]').forEach(function (el) {
      var l = LR.lot(el.getAttribute('data-mur')), ex = el.classList.contains('mur__exemple');
      var h3 = '<span class="etiquette feuille__num">Lot <b>' + l.lot + '</b></span><span class="mur__vis">' + LR.visuel(l, { sizes: '(max-width: 900px) 36vw, 16vw' }) + '</span>';
      if (ex) {
        el.innerHTML = h3 + '<p class="mur__ex"><span class="etq">Retenue dans un panier</span>'
          + '<span class="compte"><b data-exemple>19 min 42</b></span><span class="jauge" aria-hidden="true"><span data-exemple-j></span></span></p>';
        el.setAttribute('role', 'img');
        el.setAttribute('aria-label', 'Pièce retenue dans un panier\u00a0: ' + l.nom + ', lot ' + l.lot + ', avec son compte à rebours de vingt minutes.');
      } else {
        el.href = 'piece.html?p=' + l.id;
        el.innerHTML = h3 + '<span class="mur__leg"><span class="sr">' + l.nom + ', </span>' + LR.euros(l.prix) + '</span>';
      }
    });
    (function () {
      var t = 19 * 60 + 42, b = $('[data-exemple]'), j = $('[data-exemple-j]');
      if (!b) return;
      function tic() {
        t = t > 0 ? t - 1 : LR.RESERVE.minutes * 60;
        b.textContent = LR.texteCompte(t * 1000);
        j.style.transform = 'scaleX(' + (t / (LR.RESERVE.minutes * 60)).toFixed(3) + ')';
      }
      tic();
      setInterval(tic, 1000);
    })();

    /* ---------- L'essai de réservation, dans le hero ---------- */
    var essai = $('#hero-essai'), lot = LR.lot('fauteuil-cognac');
    function peindre() {
      var e = LR.etat(lot), r = LR.reste(lot.id);
      var h2 = '<p class="etq etq--vert">' + (e === 'mienne' ? 'Votre réservation' : e === 'vendue' ? 'Vendu' : 'Réserver une pièce') + '</p>';
      if (e === 'mienne') {
        h2 += '<p class="compte">Réservée pour vous encore <b data-compte="' + lot.id + '">' + LR.texteCompte(r) + '</b></p>'
          + '<span class="jauge" aria-hidden="true"><span data-jauge="' + lot.id + '" style="width:100%"></span></span>'
          + '<p class="cote">Personne d’autre ne peut l’acheter pendant ce temps.</p>'
          + '<button type="button" class="btn btn--trait btn--petit" data-voir>Voir ma liste</button>';
      } else if (e === 'expiree') {
        h2 += '<p class="cote">Le temps est écoulé&nbsp;: le fauteuil est reparti en vente.</p>'
          + '<button type="button" class="btn btn--vert btn--petit" data-reserver>Le réserver à nouveau</button>';
      } else if (e === 'vendue') {
        h2 += '<p class="cote">Ce fauteuil est parti. C’était le seul.</p>'
          + '<a class="btn btn--trait btn--petit" href="piece.html?p=' + lot.id + '">Voir la fiche</a>';
      } else {
        h2 += '<p class="cote">' + lot.nom + ', ' + LR.euros(lot.prix) + '. Un seul exemplaire.</p>'
          + '<button type="button" class="btn btn--vert btn--petit" data-reserver>Réserver ' + LR.RESERVE.minutes + ' minutes</button>';
      }
      essai.innerHTML = h2;
    }
    essai.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-reserver')) {
        if (LR.panier.reserver(lot.id)) {
          LR.dire('Le lot ' + lot.lot + ' est à vous pendant ' + LR.RESERVE.minutes + ' minutes.');
          LR.envol($('.mur__grand img, .mur__grand svg'), LR.panier.ouvrir);
        }
        return;
      }
      if (b.hasAttribute('data-voir')) LR.panier.ouvrir();
    });
    LR.surChangement(function () {
      peindre();
      LR.$$('[data-carte]').forEach(function (el) {
        var l = LR.lot(el.getAttribute('data-carte')), e = LR.etat(l);
        el.className = 'carte est-vu' + (e === 'vendue' ? ' carte--partie' : e === 'autre' ? ' carte--retenue' : '');
        var z = LR.$('.carte__etat', el);
        var neuve = LR.pastille(e, true);
        if (z && z.innerHTML !== neuve) { z.innerHTML = neuve; if (z.firstChild) z.firstChild.classList.add('est-neuve'); }
      });
    });
    peindre();
    LR.observer(document);
  });
})();

/* ---------- La pièce réservée : la scène de la réservation ----------
   Un vrai lot de l'inventaire (le buffet 108, ses cotes, son prix), la vraie durée de réservation
   et la vraie prolongation (LR.RESERVE). Deux écrans côte à côte : le vôtre, et celui d'un autre
   visiteur, qui voit la pièce se retirer de la vente à la seconde où vous la retenez.
   Sur grand écran, la scène suit le défilement ; ailleurs elle se joue une fois, à son arrivée.
   Si le script ne tourne pas, les trois étapes restent lisibles telles quelles. */
(function () {
  'use strict';
  var LR = window.LR;
  if (!LR) return;

  document.addEventListener('DOMContentLoaded', function () {
    var zone = LR.$('[data-resa]'), sec = LR.$('.resa-sec');
    var l = LR.lot('buffet-compas');
    if (!zone || !sec || !l) return;
    var MINU = LR.RESERVE.minutes, PROL = LR.RESERVE.prolonge;
    var photo = LR.visuel(l, { titre: l.nom, sizes: '(max-width: 1023px) 50vw, 22vw' });

    zone.setAttribute('aria-hidden', 'true');
    zone.innerHTML =
      '<div class="resa__plateau">'
      + '<div class="resa__ecran resa__ecran--vous">'
      +   '<p class="resa__qui etq">Votre écran</p>'
      +   '<div class="resa__fiche feuille">'
      +     '<span class="etiquette feuille__num">Lot <b>' + l.lot + '</b></span>'
      +     '<div class="resa__vis">' + photo + '</div>'
      +     '<div class="resa__metre"><span class="resa__ruban"></span><span class="resa__cote">' + l.dim.l + ' cm</span></div>'
      +   '</div>'
      +   '<div class="resa__bas">'
      +     '<p class="resa__nom">' + l.nom + '</p>'
      +     '<div class="resa__etats">'
      +       '<span class="pastille" data-e="0">En vente</span>'
      +       '<span class="pastille pastille--mienne" data-e="1">Réservée pour vous</span>'
      +       '<span class="pastille" data-e="2">Repartie en vente</span>'
      +       '<span class="pastille pastille--vendue" data-e="3">Vendue, elle est à vous</span>'
      +     '</div>'
      +     '<p class="resa__compte"><span class="resa__dit">Réservée pour vous encore</span> <b class="resa__reste"></b></p>'
      +     '<span class="jauge resa__jauge"><span></span></span>'
      +     '<div class="resa__boutons">'
      +       '<span class="resa__btn resa__btn--res">Réserver ' + MINU + ' minutes</span>'
      +       '<span class="resa__btn resa__btn--pro">Prolonger de ' + PROL + ' minutes</span>'
      +       '<span class="resa__btn resa__btn--deja">Déjà prolongée une fois</span>'
      +       '<span class="resa__btn resa__btn--re">La réserver à nouveau</span>'
      +     '</div>'
      +   '</div>'
      + '</div>'
      + '<div class="resa__fil"><i></i><i></i></div>'
      + '<div class="resa__ecran resa__ecran--autre">'
      +   '<p class="resa__qui etq">Chez un autre visiteur</p>'
      +   '<div class="resa__mini feuille"><span class="etiquette feuille__num">Lot <b>' + l.lot + '</b></span><div class="resa__vis">' + photo + '</div></div>'
      +   '<p class="resa__nom">' + l.nom + ', ' + LR.euros(l.prix) + '</p>'
      +   '<div class="resa__etats">'
      +     '<span class="pastille" data-e="0">En vente</span>'
      +     '<span class="pastille pastille--retenue" data-e="1">Retenue par un autre visiteur</span>'
      +     '<span class="pastille" data-e="2">En vente</span>'
      +     '<span class="pastille pastille--vendue" data-e="3">Vendue</span>'
      +   '</div>'
      + '</div>'
      + '<p class="resa__direct"><span class="resa__point"></span><span data-resa-direct></span></p>'
      + '</div>';

    var sc = zone.querySelector('.resa__plateau');
    var reste = zone.querySelector('.resa__reste'), dit = zone.querySelector('.resa__dit');
    var tReste = document.createTextNode(''), tDit = dit.firstChild;
    reste.appendChild(tReste);
    var jauge = zone.querySelector('.resa__jauge'), jb = jauge.firstChild;
    var ruban = zone.querySelector('.resa__ruban'), fil = zone.querySelectorAll('.resa__fil i');
    var pas = LR.$$('.resa .pas li');
    var direct = zone.querySelector('[data-resa-direct]');

    function compte(s) {
      s = Math.max(0, Math.round(s));
      var m = Math.floor(s / 60), r = s % 60;
      return m ? m + ' min ' + (r < 10 ? '0' : '') + r : r + ' s';
    }
    function lisse(a, b, x) { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); }

    var dernier = '';
    /* k : l'étape (0 retenue, 1 les vingt minutes, 2 retour en vente), q : où l'on en est dans l'étape. */
    function poser(k, q) {
      var etat, s, total = MINU * 60, bouton, f1 = 0, f2 = 0, presse = false, metre = 0;
      if (k === 0) {
        etat = q < 0.45 ? 0 : 1; s = total;
        bouton = etat === 0 ? 'res' : 'pro'; presse = q > 0.3 && q < 0.45;
        f1 = lisse(0.45, 0.75, q);
      } else if (k === 1) {
        etat = 1;
        metre = lisse(0.04, 0.36, q);
        if (q < 0.46) { s = total - lisse(0, 0.46, q) * 14 * 60; bouton = 'pro'; presse = q > 0.38; }
        else { total = (MINU + PROL) * 60; s = 6 * 60 + PROL * 60 - lisse(0.52, 1, q) * (16 * 60 - 30); bouton = 'deja'; }
        f1 = 1 - lisse(0, 0.15, q);
      } else {
        total = (MINU + PROL) * 60;
        etat = q < 0.36 ? 1 : 2; s = 30 * (1 - lisse(0, 0.3, q));
        bouton = etat === 2 ? 're' : 'deja';
        metre = 1 - lisse(0.36, 0.6, q);
        f2 = lisse(0.36, 0.66, q);
      }
      var cle = etat + bouton + (presse ? 'p' : '') + (total > MINU * 60 ? 'l' : '');
      if (cle !== dernier) {
        sc.setAttribute('data-etat', etat);
        sc.setAttribute('data-bouton', bouton);
        sc.classList.toggle('est-presse', presse);
        sc.classList.toggle('est-prolongee', total > MINU * 60);
        dernier = cle;
      }
      var txt = etat === 2 ? '' : compte(s);
      if (tReste.nodeValue !== txt) tReste.nodeValue = txt;
      var d = etat === 2 ? 'Le temps est écoulé.' : 'Réservée pour vous encore';
      if (tDit.nodeValue !== d) tDit.nodeValue = d;
      jb.style.transform = 'scaleX(' + (etat === 2 ? 0 : s / total).toFixed(4) + ')';
      jauge.classList.toggle('jauge--fin', etat !== 2 && s < 5 * 60);
      ruban.style.transform = 'scaleX(' + metre.toFixed(4) + ')';
      sc.classList.toggle('est-mesure', metre > 0.97);
      fil[0].style.transform = 'scaleX(' + f1.toFixed(4) + ')';
      fil[0].style.opacity = f1 > 0 && f1 < 1 ? 1 : f1 >= 1 && k === 0 ? 1 : 0;
      fil[1].style.transform = 'scaleX(' + f2.toFixed(4) + ')';
      fil[1].style.opacity = f2 > 0 && f2 < 1 ? 1 : 0;
      pas.forEach(function (li, i) { li.classList.toggle('est-actif', i === k); li.classList.toggle('est-fait', i < k); });
    }

    /* ---------- Le vrai statut du buffet ----------
       Si le visiteur a déjà retenu ce buffet (ou l'a acheté, ou laissé filer), la scène ne joue plus
       l'histoire : elle montre sa réservation à lui, avec le vrai temps qui reste. */
    var tic = 0;
    function reel() { var e = LR.etat(l); return e === 'mienne' || e === 'expiree' || e === 'vendue' ? e : ''; }
    function poserReel(e) {
      var prol = LR.panier.prolongee(l.id), total = (MINU + (prol ? PROL : 0)) * 60;
      var s = e === 'mienne' ? Math.max(0, LR.reste(l.id) / 1000) : 0;
      var etat = e === 'mienne' ? 1 : e === 'expiree' ? 2 : 3;
      var bouton = e === 'mienne' ? (prol ? 'deja' : 'pro') : e === 'expiree' ? 're' : 'aucun';
      var cle = 'r' + etat + bouton + (prol ? 'l' : '');
      if (cle !== dernier) {
        sc.setAttribute('data-etat', etat);
        sc.setAttribute('data-bouton', bouton);
        sc.classList.remove('est-presse');
        sc.classList.toggle('est-prolongee', prol);
        sc.classList.toggle('est-mesure', e === 'mienne');
        dernier = cle;
      }
      var txt = e === 'mienne' ? compte(s) : '';
      if (tReste.nodeValue !== txt) tReste.nodeValue = txt;
      var d = e === 'mienne' ? 'Réservée pour vous encore' : e === 'expiree' ? 'Le temps est écoulé.' : 'Commande passée.';
      if (tDit.nodeValue !== d) tDit.nodeValue = d;
      jb.style.transform = 'scaleX(' + (e === 'mienne' ? s / total : 0).toFixed(4) + ')';
      jauge.classList.toggle('jauge--fin', e === 'mienne' && s < 5 * 60);
      ruban.style.transform = 'scaleX(' + (e === 'mienne' ? 1 : 0) + ')';
      fil[0].style.transform = 'scaleX(' + (e === 'mienne' ? 1 : 0) + ')';
      fil[0].style.opacity = e === 'mienne' ? 1 : 0;
      fil[1].style.transform = 'scaleX(0)';
      fil[1].style.opacity = 0;
      direct.textContent = e === 'mienne' ? 'C’est votre réservation, en direct.' : e === 'expiree' ? 'Votre réservation est tombée : le buffet est de nouveau en vente.' : 'Vous l’avez acheté : il n’est plus en vente pour personne.';
      var k = e === 'mienne' ? 1 : e === 'expiree' ? 2 : 3;
      pas.forEach(function (li, i) { li.classList.toggle('est-actif', i === k); li.classList.toggle('est-fait', i < k); });
    }
    function suivreReel() {
      var e = reel();
      sc.classList.toggle('est-reel', !!e);
      if (e) {
        if (lecture) { cancelAnimationFrame(lecture); lecture = 0; }
        poserReel(e);
        if (e === 'mienne' && !tic) tic = setInterval(function () { var e2 = reel(); if (e2) poserReel(e2); if (e2 !== 'mienne') { clearInterval(tic); tic = 0; } }, 1000);
      } else {
        if (tic) { clearInterval(tic); tic = 0; }
        dernier = '';
        if (enScene) progres(); else poser(2, 1);
      }
      return !!e;
    }

    var mq = window.matchMedia('(min-width: 1024px) and (min-height: 800px) and (hover: hover) and (pointer: fine)');
    var enScene = false, prevu = 0, lecture = 0;

    function progres() {
      prevu = 0;
      if (reel()) return;
      var r = sec.getBoundingClientRect(), haut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--entete-h')) || 72;
      var course = sec.offsetHeight - (window.innerHeight - haut);
      var p = course > 0 ? Math.min(1, Math.max(0, (haut - r.top) / course)) : 0;
      var x = Math.min(3, p * 3.4), k = Math.min(2, Math.floor(x));
      poser(k, Math.min(1, x - k));
    }
    function auDefilement() { if (!prevu) prevu = requestAnimationFrame(progres); }

    function jouer() {
      if (reel()) return;
      var PAS = 2600, t0 = 0;
      sec.classList.add('est-joue');
      function image(t) {
        if (!t0) t0 = t;
        var x = Math.min(3, (t - t0) / PAS), k = Math.min(2, Math.floor(x));
        poser(k, Math.min(1, x - k));
        if (x < 3) lecture = requestAnimationFrame(image); else lecture = 0;
      }
      lecture = requestAnimationFrame(image);
    }

    function regler() {
      var veut = mq.matches && !LR.calme;
      if (veut === enScene) return;
      enScene = veut;
      sec.classList.toggle('est-scene', veut);
      if (veut) {
        if (lecture) { cancelAnimationFrame(lecture); lecture = 0; }
        window.addEventListener('scroll', auDefilement, { passive: true });
        window.addEventListener('resize', auDefilement);
        progres();
      } else {
        window.removeEventListener('scroll', auDefilement);
        window.removeEventListener('resize', auDefilement);
        if (!reel()) poser(2, 1);
      }
    }
    LR.surChangement(suivreReel);

    if (LR.calme) {
      /* Mouvement réduit : une seule image, la plus parlante, la pièce retenue et mesurée. */
      sec.classList.add('est-fixe');
      if (reel()) suivreReel(); else poser(1, 0.4);
      return;
    }
    poser(0, 0);
    regler();
    if (reel()) { suivreReel(); return; }
    if (mq.addEventListener) mq.addEventListener('change', regler); else if (mq.addListener) mq.addListener(regler);
    if (!enScene) {
      if ('IntersectionObserver' in window) {
        var vu = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting && !enScene) { vu.disconnect(); jouer(); }
        }, { threshold: 0.45 });
        vu.observe(zone);
      } else poser(2, 1);
    }
  });
})();
