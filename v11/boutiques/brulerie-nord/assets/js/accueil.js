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

  /* ---------- Assistant ---------- */
  var assist = $('[data-assistant="accueil"]');
  if (assist) {
    BN.assistant(assist, {
      tasses: 3,
      action: function (c, tasses) {
        return '<a class="btn btn--encre" href="abonnement.html?taille=' + c.taille + '&amp;rythme=' + c.rythme + '&amp;tasses=' + tasses + '">Composer avec ces réglages' + BN.ico('fleche', 'ico--fl') + '</a>';
      }
    });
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
