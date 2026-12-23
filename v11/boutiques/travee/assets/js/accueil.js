/* Travée : accueil.
   Le plan du hero se règle en direct, les cartes et les échantillons sont tracés par le même moteur. */
(function () {
  'use strict';
  var T = window.Travee;
  var $ = function (s) { return document.querySelector(s); };

  /* ---------- Hero : un plan vivant ---------- */
  var svg = $('#hero-svg'), boite = $('#hero-dessin'), regle = $('#hero-l');
  var base = { l: 240, h: 220, p: 32, t: 3, n: 5, e: 19, m: 'bouleau', po: 1, fo: 1, pl: 1 };
  var cfg = T.normaliser(base).cfg;
  var vue = { l: cfg.l }, taille = { w: 0, h: 0 }, premier = true, image = 0;

  function tracer() {
    if (!taille.w) return;
    var c = T.copie(cfg); c.l = vue.l;
    var etroit = taille.w < 560;
    T.dessiner(svg, c, {
      w: taille.w, h: taille.h, cotes: 'completes', silhouette: true, livres: true,
      profil: !etroit, etiquettes: !etroit, echelleMax: 2.3, bord: etroit ? 4 : 16, ancrage: .3, entree: premier
    });
    premier = false;
  }
  function animer() {
    if (T.calme) { vue.l = cfg.l; tracer(); return; }
    cancelAnimationFrame(image);
    var pas = function () {
      var d = cfg.l - vue.l;
      if (Math.abs(d) < .15) { vue.l = cfg.l; tracer(); return; }
      vue.l += d * .26; tracer();
      image = requestAnimationFrame(pas);
    };
    image = requestAnimationFrame(pas);
  }
  function lire() {
    var l = +regle.value;
    /* une travée tous les 80 cm environ, puis les garde-fous de l'atelier décident */
    cfg = T.normaliser({ l: l, h: base.h, p: base.p, t: Math.max(1, Math.round(l / 80)), n: base.n, e: 19, m: base.m, po: 1, fo: 1, pl: 1 }).cfg;
    var g = T.geometrie(cfg), ch = T.chiffrer(cfg);
    $('#hero-val').textContent = cfg.l + ' cm';
    var num = $('#hero-num'); if (num) num.textContent = 'B-' + cfg.l;
    $('#hero-detail').textContent = T.pluriel(cfg.t, 'travée', 'travées') + ' de ' + T.nb(g.w) + ' cm';
    $('#hero-prix').textContent = T.euros(ch.prix);
    $('#hero-delai').textContent = T.pluriel(ch.semaines, 'semaine', 'semaines');
    $('#hero-suite').href = 'produit.html?' + T.versURL(cfg);
    svg.setAttribute('aria-label', T.decrire(cfg));
  }
  if (svg && regle) {
    lire();
    T.surTaille(boite, function (w, h) { taille.w = w; taille.h = h; tracer(); });
    var prixHero = $('#hero-prix'), tempo = 0;
    regle.addEventListener('input', function () {
      lire(); animer();
      if (demo.en) return;
      clearTimeout(tempo);
      tempo = setTimeout(function () { prixHero.classList.remove('maj'); void prixHero.offsetWidth; prixHero.classList.add('maj'); }, 160);
    });

    /* ---------- L'essai se fait seul, une fois : le curseur part à 150 cm, file à 330, revient à 240 ----------
       Un repère rond montre le geste. Au premier contact (souris, doigt, clavier), il s'arrête et rend la main. */
    var demo = { en: false, fini: false, raf: 0 };
    var fantome = document.createElement('span');
    fantome.className = 'essai__fantome'; fantome.setAttribute('aria-hidden', 'true');
    regle.parentNode.appendChild(fantome);
    var sortie = $('#hero-val');
    var geo = null;
    var placer = function () {
      /* la géométrie du curseur est lue une fois par démonstration : rien ne force la mise en page à chaque image */
      if (!geo) geo = { l: regle.offsetLeft, w: regle.offsetWidth, y: regle.offsetTop + regle.offsetHeight / 2 + 2 };
      var min = +regle.min, max = +regle.max, f = (+regle.value - min) / (max - min);
      var x = geo.l + 10 + f * (geo.w - 20), y = geo.y;
      fantome.style.transform = 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)';
    };
    var arreter = function () {
      if (demo.fini) return;
      demo.fini = true; demo.en = false; cancelAnimationFrame(demo.raf);
      fantome.classList.remove('est-la');
      if (sortie) sortie.removeAttribute('aria-live');
    };
    ['pointerdown', 'keydown', 'focus', 'touchstart'].forEach(function (ev) { regle.addEventListener(ev, arreter, { passive: true }); });
    /* si l'on quitte le haut de page pendant la démonstration, elle s'arrête et le curseur revient à sa valeur de départ */
    var y0 = window.scrollY, initiale = regle.value;
    window.addEventListener('scroll', function quitter() {
      if (demo.fini) { window.removeEventListener('scroll', quitter); return; }
      if (!demo.en || Math.abs(window.scrollY - y0) < 160) return;
      window.removeEventListener('scroll', quitter);
      arreter();
      if (regle.value !== initiale) { regle.value = initiale; lire(); animer(); }
    }, { passive: true });
    var lancer = function () {
      if (demo.fini || T.calme) return;
      /* une seule démonstration par visite : au retour sur l'accueil, le curseur attend sagement */
      try { if (sessionStorage.getItem('travee-essai-vu')) { demo.fini = true; return; } } catch (e) { /* stockage fermé : on montre */ }
      /* déjà parti plus bas dans la page : pas de démonstration dans le dos du visiteur */
      var rr = regle.getBoundingClientRect();
      if (rr.bottom < 0 || rr.top > window.innerHeight) { demo.fini = true; return; }
      demo.en = true; y0 = window.scrollY; geo = null;
      try { sessionStorage.setItem('travee-essai-vu', '1'); } catch (e) { /* rien */ }
      if (sortie) sortie.setAttribute('aria-live', 'off');
      placer(); fantome.classList.add('est-la');
      /* étapes : [valeur d'arrivée, durée en ms] */
      var etapes = [[150, 1100], [330, 1500], [240, 900]], i = 0, depart = +regle.value, t0 = 0;
      var pas = function (t) {
        if (demo.fini) return;
        if (!t0) t0 = t;
        var e = etapes[i], k = Math.min(1, (t - t0) / e[1]), s = k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        var v = Math.round(depart + (e[0] - depart) * s);
        if (v !== +regle.value) { regle.value = v; lire(); animer(); }
        placer();
        if (k >= 1) { i++; depart = e[0]; t0 = t; if (i >= etapes.length) { demo.fini = true; demo.en = false; setTimeout(function () { fantome.classList.remove('est-la'); if (sortie) sortie.removeAttribute('aria-live'); }, 500); return; } }
        demo.raf = requestAnimationFrame(pas);
      };
      setTimeout(function () { if (!demo.fini) demo.raf = requestAnimationFrame(pas); }, 450);
    };
    /* elle part quand le plan est monté et que la feuille est bien à l'écran */
    if (!T.calme && 'IntersectionObserver' in window) {
      var vue0 = new IntersectionObserver(function (en) {
        if (!en[0].isIntersecting) return;
        vue0.disconnect();
        setTimeout(lancer, 1500);
      }, { threshold: 0.7 });
      vue0.observe(regle.closest('.feuille'));
    }
  }

  /* ---------- Fabrication : le ruban suit la lecture ---------- */
  var ruban = $('.ruban'), etapesF = $('.etapes');
  if (ruban && etapesF && !T.calme) {
    var lesEtapes = Array.prototype.slice.call(etapesF.children), curseur = $('.ruban__curseur', ruban);
    curseur.innerHTML = '<span></span>';
    var etiquette = curseur.firstChild, large = window.matchMedia('(min-width: 1101px)'), prevuR = 0, derniere = -2, dejaP = '', largeur = 0;
    var suivreRuban = function () {
      prevuR = 0;
      if (!large.matches) return;
      var r = etapesF.getBoundingClientRect(), vh = window.innerHeight;
      /* 0 quand le haut des étapes passe aux trois quarts de l'écran, 1 quand leur bas arrive à mi-hauteur */
      var p = Math.min(1, Math.max(0, (vh * .78 - r.top) / Math.max(1, r.height + vh * .28)));
      var pf = p.toFixed(4);
      if (pf === dejaP) return;
      dejaP = pf;
      if (!largeur) { largeur = ruban.offsetWidth; ruban.style.setProperty('--w', largeur + 'px'); }
      ruban.style.setProperty('--p', pf);
      var k = p <= 0 ? -1 : Math.min(lesEtapes.length - 1, Math.floor(p * lesEtapes.length * .999));
      curseur.classList.toggle('a-droite', p > .82);
      if (k !== derniere) {
        derniere = k;
        lesEtapes.forEach(function (li, i) { li.classList.toggle('est-atteinte', i <= k); });
        var q = lesEtapes[Math.max(0, k)].querySelector('.etape__quand');
        etiquette.textContent = q ? q.textContent : '';
      }
    };
    var regler = function () { etapesF.classList.toggle('ruban-actif', large.matches); if (!large.matches) lesEtapes.forEach(function (li) { li.classList.remove('est-atteinte'); }); else suivreRuban(); };
    window.addEventListener('scroll', function () { if (!prevuR) prevuR = requestAnimationFrame(suivreRuban); }, { passive: true });
    window.addEventListener('resize', function () { largeur = 0; dejaP = ''; if (!prevuR) prevuR = requestAnimationFrame(suivreRuban); });
    if (large.addEventListener) large.addEventListener('change', regler);
    regler();
  }

  /* ---------- Le relevé : trois mesures, la hauteur sous plafond, et les cotes que l'atelier retiendrait ----------
     Entre deux murs, la plus petite mesure moins un centimètre de jeu. Contre un seul mur, la plus petite mesure.
     Un meuble se monte à plat puis se redresse : sa diagonale (hauteur et profondeur) doit passer sous le plafond. */
  var ro = $('#releve-outil');
  if (ro) {
    var champ = function (id) { var v = parseFloat(String($(id).value).replace(',', '.')); return isFinite(v) && v > 0 ? v : null; };
    var cm = function (v) { return T.nb(v) + '\u00a0cm'; };
    var P = 32, L = T.LIM;
    var calculer = function () {
      var m = [champ('#ro-haut'), champ('#ro-mi'), champ('#ro-bas')], plaf = champ('#ro-plafond');
      var pose = (ro.querySelector('input[name="ro-pose"]:checked') || {}).value || 'niche';
      var note = $('#ro-note'), sortieL = $('#ro-l'), sortieH = $('#ro-h');
      if (m.some(function (x) { return x === null; }) || plaf === null) {
        sortieL.textContent = '…'; sortieH.textContent = '…';
        note.textContent = 'Il manque une mesure\u00a0: les trois largeurs et la hauteur sous plafond, en centimètres.';
        return;
      }
      var mini = Math.min.apply(null, m), ecart = Math.max.apply(null, m) - mini;
      var l = Math.floor(pose === 'niche' ? mini - 1 : mini);
      var hMax = Math.floor(Math.sqrt(Math.max(0, Math.pow(plaf - 1, 2) - P * P)));
      var h = Math.min(L.h[1], hMax);
      var phrases = [];
      if (l < L.l[0]) phrases.push('Moins de ' + L.l[0] + ' cm de large : c’est trop étroit pour une travée.');
      else if (l > L.l[1]) phrases.push('Au-delà de ' + L.l[1] + ' cm, nous fabriquons deux meubles qui se touchent : tracez le premier, nous vous proposerons le second.');
      else phrases.push(pose === 'niche'
        ? 'La plus petite mesure, ' + cm(mini) + ', moins un centimètre de jeu pour glisser le meuble.'
        : 'Contre un seul mur, rien à retirer : la plus petite mesure, ' + cm(mini) + ', suffit.');
      if (pose === 'niche' && ecart >= 1.5) phrases.push('Votre mur a ' + cm(ecart) + ' d’écart entre ses mesures : nous joignons deux fileurs à recouper sur place pour fermer le jour.');
      if (h < L.h[0]) phrases.push('Sous ' + (L.h[0] + 2) + ' cm de plafond, nous ne pouvons pas redresser un meuble.');
      else if (hMax <= L.h[1]) phrases.push('Monté à plat puis redressé, un meuble de ' + P + ' cm de profondeur passe sous votre plafond jusqu’à ' + cm(h) + ' de haut.');
      else phrases.push('Votre plafond laisse toute la hauteur que nous fabriquons, ' + L.h[1] + ' cm.');
      var lOk = Math.min(L.l[1], Math.max(L.l[0], l)), hOk = Math.min(L.h[1], Math.max(L.h[0], h));
      [[sortieL, cm(lOk)], [sortieH, cm(hOk)]].forEach(function (x) {
        if (x[0].textContent === x[1]) return;
        x[0].textContent = x[1];
        if (!T.calme) { x[0].classList.remove('maj'); void x[0].offsetWidth; x[0].classList.add('maj'); }
      });
      note.textContent = phrases.join(' ').replace(/ (cm|kg)\b/g, '\u00a0$1').replace(/ :/g, '\u00a0:');
      $('#ro-in-l').value = lOk; $('#ro-in-h').value = hOk;
    };
    ro.addEventListener('input', calculer);
    ro.addEventListener('change', calculer);
    calculer();
  }

  /* ---------- Quatre modèles de départ ---------- */
  var grille = $('#modeles-accueil');
  if (grille) {
    ['grand-mur', 'alcove', 'enfilade', 'colonne'].forEach(function (id) {
      var mo = T.modele(id);
      grille.appendChild(T.carteModele(mo, T.MODELES.indexOf(mo) + 1));
    });
  }

  /* ---------- Matières ---------- */
  var liste = $('#matieres-liste');
  if (liste) {
    T.MATIERES.forEach(function (m) {
      var li = document.createElement('li');
      li.className = 'matiere';
      li.setAttribute('data-apparait', '');
      li.innerHTML = '<div class="matiere__ech">' + T.echantillon(m) + '</div>'
        + '<div class="matiere__txt"><h3>' + m.nom + '</h3><p class="matiere__detail">' + m.detail + '</p><p>' + m.texte + '</p></div>'
        + '<p class="matiere__prix">' + m.prix + ' € <span>le m²</span></p>';
      liste.appendChild(li);
    });
  }
  var pastilles = $('#coffret-pastilles');
  if (pastilles) {
    T.MATIERES.forEach(function (m, i) {
      var s = document.createElement('span');
      s.style.background = m.teinte;
      s.style.setProperty('--r', [-7, 4, -3, 6, -4][i] + 'deg');
      pastilles.appendChild(s);
    });
  }
})();

/* gamme : le plan de la Colonne */
(function () {
  var T = window.Travee, svg = document.getElementById('cinquante-plan');
  if (!T || !svg) return;
  var mo = T.modele('colonne');
  if (mo) T.dessiner(svg, T.normaliser(mo.cfg).cfg, { w: 560, h: 560, cotes: 'simples', silhouette: true, livres: true });
})();
