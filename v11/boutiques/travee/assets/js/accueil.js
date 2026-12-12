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
    $('#hero-detail').textContent = T.pluriel(cfg.t, 'travée', 'travées') + ' de ' + T.nb(g.w) + ' cm';
    $('#hero-prix').textContent = T.euros(ch.prix);
    $('#hero-delai').textContent = T.pluriel(ch.semaines, 'semaine', 'semaines');
    $('#hero-suite').href = 'produit.html?' + T.versURL(cfg);
    svg.setAttribute('aria-label', T.decrire(cfg));
  }
  if (svg && regle) {
    lire();
    T.surTaille(boite, function (w, h) { taille.w = w; taille.h = h; tracer(); });
    regle.addEventListener('input', function () { lire(); animer(); });
  }

  /* ---------- Quatre modèles de départ ---------- */
  var grille = $('#modeles-accueil');
  if (grille) {
    ['grand-mur', 'enfilade', 'colonne', 'discotheque'].forEach(function (id) {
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
