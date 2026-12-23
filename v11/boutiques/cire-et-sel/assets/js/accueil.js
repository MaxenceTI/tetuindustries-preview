/* =========================================================================
   Cire et Sel : accueil. Le bon format pour la pièce.
   La surface donne le pot (une mèche jusqu'à 28 m², deux au-delà), le rythme
   des soirées donne la durée, la première combustion se règle sur le diamètre.
   Trois senteurs que nous allumons dans cette pièce, à la bonne intensité.
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS, $ = CS.$, $$ = CS.$$, D = CS.dessin;
  var form = $('[data-taille-form]'), zone = $('[data-taille-res]');
  if (!form || !zone) return;
  var NB = ' ';
  var m2 = $('[data-taille-m2]', form), curseur = form.querySelector('input[name="surface"]');
  /* première combustion : jusqu'à ce que toute la surface soit liquide, environ une heure par 2,5 cm de diamètre */
  var PREMIERE = { 120: 2, 220: 3, 400: 3 };
  var DIAMETRE = { 120: 7, 220: 8.5, 400: 11 };
  var CHIFFRES = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit', 'neuf', 'dix', 'onze', 'douze'];
  var LIEU = { entree: 'une entrée', salon: 'un salon', cuisine: 'une cuisine', chambre: 'une chambre', bain: 'une salle de bain', bureau: 'un bureau' };
  var dernier = '';

  function lire(nom) { var el = form.querySelector('input[name="' + nom + '"]:checked'); return el ? +el.value || el.value : ''; }
  function format(surface) { return surface <= 12 ? 120 : surface <= 28 ? 220 : 400; }
  function semaines(heures, parSemaine) {
    var n = heures / parSemaine;
    if (n < 1) return 'moins d’une semaine';
    if (n >= 9) { var mo = Math.round(n / 4.35); return 'environ ' + CHIFFRES[mo] + NB + 'mois'; }
    var a = Math.floor(n), b = Math.ceil(n);
    if (n - a < .25) b = a; else if (b - n < .25) a = b;
    return a === b ? 'environ ' + CHIFFRES[a] + ' semaine' + (a > 1 ? 's' : '') : CHIFFRES[a] + ' à ' + CHIFFRES[b] + ' semaines';
  }
  function heures(n) { return CHIFFRES[n] + ' heure' + (n > 1 ? 's' : ''); }

  function dessiner() {
    var piece = lire('piece') || 'salon', surface = +curseur.value, soirs = lire('soirs') || 4, duree = lire('duree') || 2;
    var g = format(surface), f = CS.formats[g], p = CS.pieces[piece];
    m2.textContent = surface + NB + 'm²';
    /* l'intensité qui convient à la surface, puis les senteurs que nous allumons dans cette pièce */
    var cible = surface <= 12 ? 2 : surface <= 28 ? 3 : 4;
    var choix = CS.bougies.filter(function (b) { return b.pieces.indexOf(piece) >= 0; })
      .sort(function (a, b) { return Math.abs(a.intensite - cible) - Math.abs(b.intensite - cible) || a.n - b.n; }).slice(0, 3);
    var tete = choix[0];
    var cle = g + '|' + tete.id;

    var h = '<div class="taille__pots" aria-hidden="true">';
    [120, 220, 400].forEach(function (t) {
      h += '<div class="taille__pot' + (t === g ? ' est-choisi' : '') + '">' + D.bougie(tete, { taille: t, allumee: t === g }) + '<p>' + t + NB + 'g</p></div>';
    });
    h += '</div>';
    h += '<div class="taille__fiche">';
    h += '<p class="taille__sur">Pour ' + LIEU[piece] + ' de ' + surface + NB + 'm²</p>';
    h += '<p class="taille__nom">' + f.nom + ', ' + g + NB + 'g</p>';
    h += '<dl class="taille__l">';
    h += '<div><dt>Mèche</dt><dd>' + (f.meches > 1 ? 'Deux mèches, pour que la cire fonde d’un bord à l’autre' : 'Une seule mèche suffit à cette surface') + '</dd></div>';
    h += '<div><dt>Durée</dt><dd>Environ ' + f.heures + NB + 'heures de flamme, soit ' + semaines(f.heures, soirs * duree) + ' à votre rythme</dd></div>';
    h += '<div><dt>Premier allumage</dt><dd>' + (duree < PREMIERE[g]
      ? 'Laissez-la ' + heures(PREMIERE[g]) + ' la première fois, même si vos soirées sont plus courtes&nbsp;: toute la surface doit fondre, sinon la cire se creuse en puits.'
      : heures(PREMIERE[g]).charAt(0).toUpperCase() + heures(PREMIERE[g]).slice(1) + ', jusqu’à ce que toute la surface soit liquide (' + String(DIAMETRE[g]).replace('.', ',') + NB + 'cm de diamètre).') + '</dd></div>';
    h += '<div><dt>Prix</dt><dd>' + CS.euro(f.prix) + ' le pot garni, ' + CS.euro(f.recharge) + ' la recharge quand il est vide</dd></div>';
    h += '</dl>';
    h += '<p class="taille__mot">' + p.mot + '</p>';
    h += '<ul class="taille__senteurs">' + choix.map(function (b) {
      return '<li><a href="produit.html?bougie=' + b.id + '&amp;taille=' + g + '" style="--c:' + b.couleur + '"><span class="taille__pastille" aria-hidden="true"></span><span><strong>' + CS.esc(b.nom) + '</strong><small>' + CS.intensites[b.intensite] + '</small></span></a></li>';
    }).join('') + '</ul>';
    h += '<button type="button" class="btn btn--plein btn--petit" data-taille-ajout="' + tete.id + '" data-g="' + g + '">Ajouter ' + CS.esc(tete.nom) + ', ' + g + NB + 'g<span class="sr"> au panier</span></button>';
    h += '</div>';
    zone.innerHTML = h;
    if (cle !== dernier) { zone.classList.remove('est-change'); void zone.offsetWidth; zone.classList.add('est-change'); dernier = cle; }
  }

  zone.addEventListener('click', function (e) {
    var b = e.target.closest('[data-taille-ajout]');
    if (!b) return;
    var id = b.getAttribute('data-taille-ajout'), g = +b.getAttribute('data-g');
    CS.panier.ajouter({ type: 'bougie', id: id, taille: g, recharge: false, q: 1 });
    CS.dire(CS.parId[id].nom + ', ' + g + ' g, ajoutée au panier.');
  });
  form.addEventListener('input', dessiner);
  form.addEventListener('change', dessiner);
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  dessiner();
})();

/* =========================================================================
   Cire et Sel : accueil. L'ouverture et la coulée.
   La coulée : la mèche et le sel, la cire qui monte, deux semaines de repos,
   puis le départ, daté comme dans le panier. On choisit la senteur coulée.
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS, D = CS.dessin, $ = CS.$, $$ = CS.$$;
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Haut de page : les pots suivent un peu la souris ---------- */
  var hero = $('.hero'), pots = $('.hero__pots');
  if (hero && pots && window.matchMedia('(hover: hover) and (pointer: fine)').matches && !calme.matches) {
    var prevuH = 0, px = 0, py = 0;
    var bouger = function () { prevuH = 0; pots.style.translate = (px * 12).toFixed(1) + 'px ' + (py * 7).toFixed(1) + 'px'; };
    hero.addEventListener('pointermove', function (e) {
      var r = hero.getBoundingClientRect();
      px = (e.clientX - r.left) / r.width * 2 - 1; py = (e.clientY - r.top) / r.height * 2 - 1;
      if (!prevuH) prevuH = requestAnimationFrame(bouger);
    });
    hero.addEventListener('pointerleave', function () { px = 0; py = 0; if (!prevuH) prevuH = requestAnimationFrame(bouger); });
  }

  /* ---------- La coulée ---------- */
  var bloc = $('.coulee'), scene = $('[data-coulee]');
  if (!bloc || !scene || !D) return;
  var pas = $$('.coulee__pas li', bloc);
  var depart = CS.isoDans(2), auPlusTot = CS.isoDans(3);
  var departTxt = $('[data-coulee-depart]', bloc);
  if (departTxt) departTxt.textContent = 'Commandée aujourd’hui, elle quitte l’atelier au plus tard le ' + CS.dateLongue(depart) + '. Pour un cadeau, elle arrive le jour choisi, dès le ' + CS.dateLongue(auPlusTot) + '.';

  var b = CS.parId['maree-basse'];
  var CIRE = '#E7DAC0', TERRE = '#C6B59C';
  var sel = '';
  [[200, 300, 0], [214, 306, 1], [222, 298, 2], [206, 312, 3], [218, 316, 4], [196, 318, 5]].forEach(function (g) {
    sel += '<g transform="translate(' + g[0] + ' ' + g[1] + ')"><path class="cl-sel" style="--j:' + g[2] + '" d="M0 -4l4 4-4 4-4-4z" fill="#B9B4AC" stroke="#4A3F3A" stroke-width=".8"/></g>';
  });
  var jours = '';
  for (var i = 0; i < 14; i++) jours += '<g transform="translate(' + (340 + (i % 7) * 22) + ' ' + (226 + Math.floor(i / 7) * 22) + ')"><rect width="18" height="18" rx="2" fill="none" stroke="#F4EADB" stroke-opacity=".35"/><rect class="cl-jour" data-jour="' + i + '" x="3" y="3" width="12" height="12" rx="1" fill="#F5B35C" opacity="0"/></g>';

  var svg = '<svg class="cl-coupe" viewBox="0 0 520 400" aria-hidden="true" focusable="false">' +
    '<path d="M20 362H500" stroke="#F4EADB" stroke-opacity=".3" stroke-width="2"/>' +
    /* la verseuse et son filet de cire */
    '<rect class="cl-filet" x="240" y="99" width="6" height="241" rx="3" fill="#F0DDB8"/>' +
    '<g class="cl-verseuse"><g transform="translate(243 98) rotate(-52) translate(14 2)"><path d="M70 24C98 24 98 70 70 70" fill="none" stroke="#2A1B20" stroke-width="6" stroke-linecap="round"/><path d="M0 10V82Q0 92 10 92H60Q70 92 70 82V10Z" fill="#A19A93" stroke="#2A1B20" stroke-width="2.2"/><path d="M14 18V84M56 18V84" stroke="#FFF4E2" stroke-opacity=".18" stroke-width="4"/><path d="M2 6L-14 -2L-1 16Z" fill="#A19A93" stroke="#2A1B20" stroke-width="2" stroke-linejoin="round"/><ellipse cx="35" cy="10" rx="35" ry="7" fill="#6F6964" stroke="#2A1B20" stroke-width="2"/><ellipse cx="35" cy="11" rx="29" ry="4.5" fill="#F0DDB8"/></g></g>' +
    /* le pot en coupe : fond intérieur, cire, parois émaillées, pied brut */
    '<rect x="134" y="160" width="152" height="178" data-email-sombre fill="' + D.sombre(b.couleur, .58) + '"/>' +
    '<g class="cl-cire"><rect x="134" y="176" width="152" height="162" data-cire-liquide fill="' + D.clair(b.couleur, .55) + '"/><rect x="134" y="176" width="152" height="162" class="cl-fige" fill="' + CIRE + '" opacity="0"/><path d="M134 177H286" stroke="#FFF4E2" stroke-opacity=".7" stroke-width="2"/></g>' +
    sel +
    '<g class="cl-meche"><path d="M210 336V136" stroke="#2B1D16" stroke-width="3" stroke-linecap="round"/><rect x="202" y="331" width="16" height="7" rx="1.5" fill="#8E8A86" stroke="#2A1B20" stroke-width="1.2"/><rect x="104" y="148" width="212" height="8" rx="3" fill="#B98C5E" stroke="#2A1B20" stroke-width="1.4"/><rect x="206" y="148" width="8" height="8" fill="#2A1B20"/></g>' +
    '<path d="M120 160H134V338H286V160H300V346Q300 352 292 352H128Q120 352 120 346Z" data-email fill="' + b.couleur + '"/>' +
    '<path d="M120 327H134V338H286V327H300V346Q300 352 292 352H128Q120 352 120 346Z" fill="' + TERRE + '"/>' +
    '<path d="M120 160H134V338H286V160H300V346Q300 352 292 352H128Q120 352 120 346Z" fill="none" stroke="#2A1B20" stroke-width="2"/>' +
    /* deux semaines de repos */
    '<g class="cl-repos"><text x="340" y="212" class="cl-mono" font-size="11" fill="#CDBDAC">14 JOURS DE REPOS</text>' + jours + '</g>' +
    '</svg>';
  scene.innerHTML =
    '<div class="coulee__plateau">' + svg + '<div class="coulee__fin" aria-hidden="true"><div class="coulee__pot" data-coulee-pot></div>' +
      '<div class="coulee__ticket"><p class="cl-mono">Cire et Sel · <span class="insec">Batz-sur-Mer</span></p><p class="coulee__ticket-nom" data-coulee-nom></p>' +
      '<p>Part de l’atelier au plus tard le <strong>' + CS.dateLongue(depart) + '</strong>.</p></div></div></div>' +
    '<div class="coulee__senteurs" role="group" aria-label="Choisir la senteur coulée"><p class="cl-mono">Senteur coulée&nbsp;: <span data-coulee-choix></span></p><div class="coulee__pastilles">' +
      CS.bougies.map(function (x) { return '<button type="button" class="coulee__pastille" style="--c:' + x.couleur + '" data-senteur="' + x.id + '" aria-pressed="' + (x.id === b.id) + '" aria-label="' + CS.esc(x.nom) + '" title="' + CS.esc(x.nom) + '"></button>'; }).join('') +
    '</div></div>';

  var cire = $('.cl-cire', scene), fige = $('.cl-fige', scene), verseuse = $('.cl-verseuse', scene), cases = $$('.cl-jour', scene);
  var nomEl = $('[data-coulee-nom]', scene), choixEl = $('[data-coulee-choix]', scene), potEl = $('[data-coulee-pot]', scene);
  function teindre(x) {
    b = x;
    $('[data-email]', scene).setAttribute('fill', b.couleur);
    $('[data-email-sombre]', scene).setAttribute('fill', D.sombre(b.couleur, .58));
    $('[data-cire-liquide]', scene).setAttribute('fill', D.clair(b.couleur, .55));
    potEl.innerHTML = D.bougie(b, { taille: 220, cadre: 'serre', allumee: true });
    allumer();
    nomEl.textContent = 'N° ' + b.n + ' · ' + b.nom + ', 220 g';
    choixEl.textContent = b.nom;
    $$('[data-senteur]', scene).forEach(function (el) { el.setAttribute('aria-pressed', String(el.getAttribute('data-senteur') === b.id)); });
  }
  teindre(b);

  /* La bougie finale ne s'allume qu'à la dernière étape : une flamme qui danse sous un calque invisible coûte quand même. */
  function allumer() { var bg = $('.bougie', potEl); if (bg) bg.classList.toggle('est-allumee', kC === 3); }
  var kC = -1, qC = -1;
  function poser(k, q) {
    if (k !== kC) {
      kC = k; scene.setAttribute('data-k', k);
      allumer();
      pas.forEach(function (li, j) { li.classList.toggle('est-actif', j === k); li.classList.toggle('est-fait', j < k); });
    }
    q = Math.round(q * 100) / 100;
    if (q === qC) return; qC = q;
    /* la cire monte pendant la coulée, puis fige pendant le repos */
    var niveau = k < 1 ? 0.02 : k > 1 ? 1 : Math.max(0.02, Math.min(1, q * 1.1));
    cire.setAttribute('transform', 'translate(0 338) scale(1 ' + niveau.toFixed(3) + ') translate(0 -338)');
    verseuse.setAttribute('transform', 'rotate(' + (k === 1 ? 9 * (1 - Math.min(1, q * 5)) : 9).toFixed(1) + ' 300 60)');
    var repos = k < 2 ? 0 : k > 2 ? 1 : q;
    fige.setAttribute('opacity', repos.toFixed(2));
    var n = Math.round(repos * 14);
    cases.forEach(function (c, j) { c.setAttribute('opacity', j < n ? '1' : '0'); });
  }

  scene.addEventListener('click', function (e) {
    var bt = e.target.closest('[data-senteur]');
    if (!bt) return;
    teindre(CS.parId[bt.getAttribute('data-senteur')]);
    scene.classList.remove('vient-de-changer'); void scene.offsetWidth; scene.classList.add('vient-de-changer');
  });

  var grand = window.matchMedia('(min-width: 1024px) and (min-height: 680px) and (hover: hover) and (pointer: fine)');
  var enScene = false, prevu = 0, haut = 72, hauteur = 0;
  var mesurer = function () {
    prevu = 0;
    if (!enScene) return;
    var r = bloc.getBoundingClientRect(), course = hauteur - (window.innerHeight - haut);
    var p = Math.min(1, Math.max(0, (haut - r.top) / Math.max(1, course)));
    var x = Math.min(3.999, p * 4.3), k = Math.floor(x);
    poser(k, Math.min(1, (x - k) * 1.15));
  };
  var auDefil = function () { if (!prevu) prevu = requestAnimationFrame(mesurer); };
  var auRedim = function () { haut = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--entete')) || 72; hauteur = bloc.offsetHeight; auDefil(); };
  var finale = function () { poser(3, 1); pas.forEach(function (li) { li.classList.remove('est-actif', 'est-fait'); }); };
  var regler = function () {
    var oui = grand.matches && !calme.matches;
    if (oui === enScene) return;
    enScene = oui;
    bloc.classList.toggle('est-scene', oui);
    if (oui) {
      kC = -1; auRedim();
      window.addEventListener('scroll', auDefil, { passive: true });
      window.addEventListener('resize', auRedim);
    } else {
      window.removeEventListener('scroll', auDefil);
      window.removeEventListener('resize', auRedim);
      finale();
    }
  };
  finale();
  regler();
  if (grand.addEventListener) { grand.addEventListener('change', regler); calme.addEventListener('change', regler); }
  /* hors scène : la coulée se joue une fois, seule, quand elle arrive à l'écran */
  if (!enScene && !calme.matches && 'IntersectionObserver' in window) {
    poser(0, 0);
    var vu = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting || enScene) return;
      vu.disconnect();
      var t0 = performance.now(), PAS = 1900;
      (function jouer(t) {
        if (enScene) return;
        var x = Math.min(3.999, (t - t0) / PAS), k = Math.floor(x);
        poser(k, Math.min(1, (x - k) * 1.2));
        if (x < 3.999) requestAnimationFrame(jouer); else finale();
      })(t0);
    }, { threshold: 0.55 });
    vu.observe(scene);
  }
})();
