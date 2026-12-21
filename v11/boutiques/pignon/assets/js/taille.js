/* Pignon : le guide des tailles.
   Deux mesures (taille debout, entrejambe), une taille de cadre conseillée, un schéma coté
   tracé par le même moteur que le reste, et une phrase qui dit pourquoi. */
(function () {
  'use strict';
  var P = window.Pignon;
  var NB = ' ';
  var MARGE_MIN = 2;                         /* cm entre l'entrejambe et le dessus du tube */

  function geo(idModele, i, ej) {
    return P.geometrie({ m: idModele, t: P.TAILLES[i].id, c: 'minium', tr: 'mono', g: 'droit', o: [] }, { ej: ej });
  }
  function parStature(s) { return s < 167 ? 0 : s < 178 ? 1 : s < 188 ? 2 : 3; }

  /* La règle : l'entrejambe choisit le cadre, puis on vérifie qu'on l'enjambe avec de la marge. */
  P.conseiller = function (stature, ej, idModele) {
    var m = P.modele(idModele), ouvert = m.cadre === 'ouvert';
    var seuils = [78, 83.5, 89];
    var i = ej < seuils[0] ? 0 : ej < seuils[1] ? 1 : ej < seuils[2] ? 2 : 3;
    var g = geo(m.id, i, ej);
    while (i > 0 && ej * 10 - g.enj < MARGE_MIN * 10) { i--; g = geo(m.id, i, ej); }
    var marge = Math.round((ej * 10 - g.enj) / 10);
    var r = {
      taille: P.TAILLES[i].id, selle: Math.round(ej * 8.83) / 10, enj: Math.round(g.enj / 10), marge: marge,
      alerte: null, note: '', ouvert: ouvert, modele: m
    };
    var nom = P.le(m) + ' en taille ' + r.taille;
    if (!ouvert && marge < 1) {
      var rc = P.conseiller(stature, ej, 'canal');
      r.alerte = 'canal'; r.canal = rc.taille;
      r.phrase = 'Avec ' + P.cm(ej) + ' d’entrejambe, nos cadres fermés sont trop hauts pour vous : le plus petit s’enjambe à ' + P.cm(r.enj)
        + '. Le Canal, à cadre ouvert, s’enjambe à ' + P.cm(rc.enj) + ' et vous ira en taille ' + rc.taille + '.';
      return r;
    }
    if (ouvert && ej < 64) {
      r.alerte = 'petit';
      r.phrase = 'Notre plus petit cadre se règle à partir de 64' + NB + 'cm d’entrejambe. Le mieux est de venir l’essayer à l’atelier : nous vérifierons ensemble.';
      return r;
    }
    r.phrase = 'Avec ' + P.cm(ej) + ' d’entrejambe, ' + nom + ' vous laisse ' + P.cm(marge) + ' de marge au-dessus du cadre, et votre selle se règle à '
      + P.cm(r.selle, true) + ' de l’axe du pédalier.';
    var iS = parStature(stature);
    if (!ouvert && marge < MARGE_MIN) r.note = 'La marge est juste : essayez-le à l’atelier avant de commander, ou regardez le Canal, à cadre ouvert.';
    else if (iS > i) r.note = 'Votre taille seule aurait donné un ' + P.TAILLES[iS].id + '. Vos jambes sont plutôt courtes pour votre stature, et c’est l’entrejambe qui décide : un cadre trop haut ne s’enjambe pas.';
    else if (iS < i) r.note = 'Votre taille seule aurait donné un ' + P.TAILLES[iS].id + '. Vous avez de grandes jambes : le cadre ' + r.taille + ' vous évite une tige de selle trop sortie.';
    return r;
  };

  var nGuide = 0;
  P.guideTaille = function (racine, o) {
    o = o || {};
    var id = 'gt' + (++nGuide);
    var mes = P.memo.lire('mesures', { s: 172, ej: 80 });
    var idModele = o.modele ? o.modele() : 'faubourg';
    racine.classList.add('guide');
    racine.innerHTML = '<form class="guide__saisie" novalidate>'
      + (o.choixModele ? '<div class="champ"><label for="' + id + '-m">Pour quel modèle ?</label><select id="' + id + '-m" data-modele>'
        + P.MODELES.map(function (m) { return '<option value="' + m.id + '">' + P.esc(m.nom) + ', ' + P.esc(m.usage.toLowerCase()) + '</option>'; }).join('') + '</select></div>' : '')
      + '<div class="guide__champs">'
      + '<div class="champ"><label for="' + id + '-s">Votre taille</label><div class="champ__unite"><input id="' + id + '-s" data-s type="number" inputmode="numeric" min="140" max="210" step="1" value="' + mes.s + '" aria-describedby="' + id + '-err"><span>cm</span></div></div>'
      + '<div class="champ"><label for="' + id + '-e">Votre entrejambe</label><div class="champ__unite"><input id="' + id + '-e" data-e type="number" inputmode="numeric" min="60" max="100" step="1" value="' + mes.ej + '" aria-describedby="' + id + '-err"><span>cm</span></div></div>'
      + '</div>'
      + '<details class="guide__aide"><summary>Comment mesurer son entrejambe ?</summary>'
      + '<p>Pieds nus, dos au mur, glissez un livre entre vos jambes, tranche vers le haut, et remontez-le sans forcer. Mesurez du sol jusqu’au dessus du livre.</p></details>'
      + '<p class="champ__erreur" id="' + id + '-err" role="alert" hidden></p>'
      + '<div data-resultat aria-live="polite"></div>'
      + '<div class="guide__actions" data-actions></div>'
      + '</form>'
      + '<div class="guide__schema"><svg role="img" data-schema></svg>'
      + '<ul class="guide__legende" data-legende></ul></div>';

    var $ = function (s) { return racine.querySelector(s); };
    var champS = $('[data-s]'), champE = $('[data-e]'), err = $('.champ__erreur'), svg = $('[data-schema]');
    var res = $('[data-resultat]'), actions = $('[data-actions]'), legende = $('[data-legende]'), sel = $('[data-modele]');
    var dernier = null, largeur = 0;

    function cfgCourante(taille) {
      var c = o.cfg ? o.cfg() : P.composition(idModele);
      c = P.composition(c.m, c); c.t = taille;
      return c;
    }
    function tracer() {
      if (!dernier) return;
      var l = svg.getBoundingClientRect().width || 600;
      largeur = l;
      var c = cfgCourante(dernier.taille);
      P.dessiner(svg, c, { ej: dernier.ej, cotes: { ej: dernier.ej }, texte: 15 * P.VUE.w / l });
      svg.setAttribute('aria-label', 'Schéma coté ' + P.du(P.modele(c.m)) + ' en taille ' + dernier.taille + '\u00a0: hauteur de selle ' + P.cm(dernier.selle, true)
        + ', enjambement du cadre ' + P.cm(dernier.enj) + ', votre entrejambe ' + P.cm(dernier.ej) + '.');
    }
    function calculer(annonce) {
      if (o.modele) idModele = o.modele();
      if (sel) idModele = sel.value;
      var s = parseFloat(champS.value), ej = parseFloat(champE.value), message = '';
      if (!(s >= 140 && s <= 210)) message = 'Indiquez votre taille en centimètres, entre 140 et 210.';
      else if (!(ej >= 60 && ej <= 100)) message = 'Indiquez votre entrejambe en centimètres, entre 60 et 100.';
      else if (ej / s < 0.4 || ej / s > 0.54) message = 'Ces deux mesures ne vont pas ensemble : l’entrejambe fait d’habitude 44 à 50\u00a0% de la taille. Vérifiez-les.';
      champS.setAttribute('aria-invalid', String(!(s >= 140 && s <= 210)));
      champE.setAttribute('aria-invalid', String(!!message && s >= 140 && s <= 210));
      err.hidden = !message; err.textContent = message;
      if (message) return;
      var r = P.conseiller(s, ej, idModele);
      r.ej = ej; r.s = s; dernier = r;
      P.memo.ecrire('mesures', { s: s, ej: ej });
      /* La taille conseillée est gardée pour la session : la fiche d'un modèle la reprend à l'ouverture. */
      var rf = P.conseiller(s, ej, 'faubourg'), ro = P.conseiller(s, ej, 'canal');
      P.memo.ecrire('taille', { ej: ej, ferme: rf.alerte ? null : rf.taille, ouvert: ro.alerte ? null : ro.taille });
      var m = r.modele;
      res.innerHTML = '<div class="resultat' + (r.alerte ? ' resultat--alerte' : '') + '">'
        + '<p class="resultat__taille">' + (r.alerte === 'canal' ? r.canal : r.taille) + '</p>'
        + '<p class="resultat__lib">' + (r.alerte === 'canal' ? 'Taille conseillée, sur le Canal' : r.alerte ? 'À vérifier à l’atelier' : 'Taille de cadre conseillée') + '</p>'
        + '<p class="resultat__phrase">' + r.phrase + '</p>'
        + (r.note ? '<p class="resultat__note">' + r.note + '</p>' : '') + '</div>';
      if (r.alerte === 'canal') {
        actions.innerHTML = '<a class="btn" href="produit.html?modele=canal&amp;taille=' + r.canal + '">Voir le Canal en taille ' + r.canal + P.FLECHE + '</a>';
      } else if (r.alerte) {
        actions.innerHTML = '<a class="btn" href="index.html#essai">Réserver un essai' + P.FLECHE + '</a>';
      } else if (o.surChoix) {
        var deja = o.cfg && o.cfg().t === r.taille;
        actions.innerHTML = deja
          ? '<p class="report">La taille ' + r.taille + ' est déjà sélectionnée sur la fiche.</p>'
          : '<button type="button" class="btn" data-reporter>Choisir la taille ' + r.taille + ' pour mon ' + P.esc(m.nom) + P.FLECHE + '</button>';
      } else {
        actions.innerHTML = '<a class="btn" href="produit.html?modele=' + m.id + '&amp;taille=' + r.taille + '">Composer un ' + P.esc(m.nom) + ' en taille ' + r.taille + P.FLECHE + '</a>';
      }
      legende.innerHTML = '<li><b>A</b><span>Hauteur de selle <strong>' + P.cm(r.selle, true) + '</strong></span></li>'
        + '<li><b>B</b><span>Enjambement <strong>' + P.cm(r.enj) + '</strong></span></li>'
        + '<li><b>C</b><span>Votre entrejambe <strong>' + P.cm(ej) + '</strong></span></li>';
      tracer();
      if (annonce) P.rouler(svg);
    }

    racine.addEventListener('input', function (ev) { if (ev.target.matches('[data-s], [data-e]')) calculer(false); });
    racine.addEventListener('change', function (ev) { if (ev.target.matches('[data-modele], [data-s], [data-e]')) calculer(true); });
    racine.querySelector('form').addEventListener('submit', function (ev) { ev.preventDefault(); calculer(true); });
    racine.addEventListener('click', function (ev) {
      if (ev.target.closest('[data-reporter]') && dernier && o.surChoix) o.surChoix(dernier.taille, dernier);
    });
    if ('ResizeObserver' in window) {
      new ResizeObserver(function () {
        var l = svg.getBoundingClientRect().width;
        if (l && Math.abs(l - largeur) > 8) tracer();
      }).observe(svg);
    }
    if (sel && o.modeleInitial) sel.value = o.modeleInitial;
    calculer(false);
    return { rafraichir: function () { calculer(false); } };
  };
})();
