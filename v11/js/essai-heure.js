/* =========================================================
   Essai F8 (22/12) : heure de Paris et délai de réponse, calculés dans le navigateur.
   Chargé seulement par essai-rdv-heure.html et essai-prix-ecrit.html.
   Rien n'est envoyé, rien n'est mesuré : c'est un simple calcul à partir des horaires ci-dessous.

   À MODIFIER ICI, ET NULLE PART AILLEURS :
   - JOURS : jours travaillés (0 = dimanche, 1 = lundi ... 6 = samedi)
   - DEBUT, FIN : heures de travail, heure de Paris (9 et 19 = de 9 h à 19 h)
   - FERIES : true pour compter les jours fériés français comme fermés
   - FERMETURES : congés, du premier au dernier jour fermé inclus, au format AAAA-MM-JJ
     exemple : [['2026-12-24', '2027-01-01']]

   Usage dans une page : <p data-heure-paris data-heure-mot="message" hidden></p>
   Le texte est réécrit toutes les 30 secondes. data-heure-mot : « message » ou « demande ».
   Pour revoir un cas précis : ajouter ?quand=2026-12-25T22:10 à l'adresse (heure de Paris).
   ========================================================= */
(function () {
  'use strict';
  var JOURS = [1, 2, 3, 4, 5];
  var DEBUT = 9;
  var FIN = 19;
  var FERIES = true;
  var FERMETURES = [];

  var NOMS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var NB = ' ';

  /* L'heure de Paris, quel que soit le fuseau du visiteur */
  var fmt = null;
  try {
    fmt = new Intl.DateTimeFormat('fr-FR', { timeZone: 'Europe/Paris', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
  } catch (e) { fmt = null; }

  function paris(date) {
    if (!fmt || !fmt.formatToParts) return null;
    var o = {};
    fmt.formatToParts(date).forEach(function (p) { o[p.type] = p.value; });
    var y = +o.year, m = +o.month, d = +o.day;
    return { y: y, m: m, d: d, h: +o.hour % 24, min: +o.minute, wd: new Date(Date.UTC(y, m - 1, d)).getUTCDay() };
  }

  /* Paramètre d'essai ?quand=AAAA-MM-JJTHH:MM, lu comme une heure de Paris */
  function forcee() {
    var m = /[?&]quand=(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(window.location.search);
    if (!m) return null;
    var y = +m[1], mo = +m[2], d = +m[3];
    return { y: y, m: mo, d: d, h: +m[4], min: +m[5], wd: new Date(Date.UTC(y, mo - 1, d)).getUTCDay() };
  }

  /* Jours fériés français : fixes, et ceux qui suivent Pâques (lundi de Pâques, Ascension, lundi de Pentecôte) */
  function paques(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4,
      f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3), h = (19 * a + b - d - g + 15) % 30,
      i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
      mois = Math.floor((h + l - 7 * m + 114) / 31), jour = ((h + l - 7 * m + 114) % 31) + 1;
    return Date.UTC(y, mois - 1, jour);
  }
  function cle(y, m, d) { return y + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d; }
  var cacheFeries = {};
  function feries(y) {
    if (cacheFeries[y]) return cacheFeries[y];
    var l = {}, p = paques(y), jour = 864e5;
    ['01-01', '05-01', '05-08', '07-14', '08-15', '11-01', '11-11', '12-25'].forEach(function (md) { l[y + '-' + md] = 1; });
    [1, 39, 50].forEach(function (n) { var t = new Date(p + n * jour); l[cle(t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate())] = 1; });
    return (cacheFeries[y] = l);
  }
  function estFerie(j) { return FERIES && !!feries(j.y)[cle(j.y, j.m, j.d)]; }
  function estFerme(j) {
    var k = cle(j.y, j.m, j.d);
    for (var i = 0; i < FERMETURES.length; i++) if (k >= FERMETURES[i][0] && k <= FERMETURES[i][1]) return true;
    return false;
  }
  function ouvre(j) { return JOURS.indexOf(j.wd) > -1 && !estFerie(j) && !estFerme(j); }
  function lendemain(j) {
    var t = new Date(Date.UTC(j.y, j.m - 1, j.d) + 864e5);
    return { y: t.getUTCFullYear(), m: t.getUTCMonth() + 1, d: t.getUTCDate(), wd: t.getUTCDay() };
  }
  /* Prochain jour ouvré strictement après j (au plus 60 jours, au cas où FERMETURES serait longue) */
  function prochain(j) {
    var t = lendemain(j);
    for (var n = 0; n < 60 && !ouvre(t); n++) t = lendemain(t);
    return t;
  }
  function ecart(a, b) { return Math.round((Date.UTC(b.y, b.m - 1, b.d) - Date.UTC(a.y, a.m - 1, a.d)) / 864e5); }
  /* « demain », « lundi », ou « lundi 4 janvier » au-delà d'une semaine */
  function quand(depuis, j) {
    var n = ecart(depuis, j);
    if (n === 0) return 'aujourd’hui';
    if (n === 1) return 'demain';
    if (n < 7) return NOMS[j.wd];
    return NOMS[j.wd] + ' ' + j.d + (j.d === 1 ? 'er' : '') + ' ' + ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'][j.m - 1];
  }
  function heure(h, min) { return h + NB + 'h' + (min ? NB + (min < 10 ? '0' : '') + min : ''); }

  /* Le calcul. Renvoie { maintenant, contexte, suite, limite } :
     - maintenant : « 22 h 10 »
     - contexte : « un samedi », « jour férié », ou ''
     - suite : la phrase sur la lecture du message
     - limite : la réponse au plus tard, en 1 jour ouvré (« demain 19 h », « lundi 16 h ») */
  function calcul(date, mot) {
    var j = forcee() || paris(date || new Date());
    if (!j) return null;
    mot = mot || 'message';
    var r = { maintenant: heure(j.h, j.min), contexte: '', suite: '', limite: '' };
    var jourOuvre = ouvre(j);
    if (!jourOuvre) r.contexte = estFerie(j) ? 'jour férié' : (estFerme(j) ? 'atelier fermé' : 'un ' + NOMS[j.wd]);
    if (jourOuvre && j.h >= DEBUT && j.h < FIN) {
      /* Pendant les heures : réponse au plus tard le prochain jour ouvré, à la même heure (arrondie à l'heure suivante) */
      var hh = j.min ? j.h + 1 : j.h, p = prochain(j);
      if (hh > FIN) hh = FIN;
      r.suite = 'je suis au travail';
      r.limite = quand(j, p) + ' ' + heure(hh, 0);
      r.phrase = 'Il est ' + r.maintenant + ' à Paris, je suis au travail' + NB + ': réponse au plus tard ' + r.limite + '.';
    } else {
      /* Hors des heures : lu à l'ouverture suivante, réponse dans la journée */
      var o = (jourOuvre && j.h < DEBUT) ? j : prochain(j);
      var moment = (ecart(j, o) === 0 ? 'ce matin' : quand(j, o) + ' matin');
      r.suite = 'je lis votre ' + mot + ' ' + moment + ', dès ' + heure(DEBUT, 0);
      r.limite = quand(j, o) + ' ' + heure(FIN, 0);
      r.phrase = 'Il est ' + r.maintenant + ' à Paris' + (r.contexte ? ', ' + r.contexte : '') + NB + ': ' + r.suite + ', et je vous réponds dans la journée.';
    }
    return r;
  }

  function remplir() {
    var els = document.querySelectorAll('[data-heure-paris]');
    Array.prototype.forEach.call(els, function (el) {
      var r = calcul(new Date(), el.getAttribute('data-heure-mot'));
      if (!r) return;
      var t = el.querySelector('[data-heure-txt]') || el;
      if (t.textContent !== r.phrase) t.textContent = r.phrase;
      el.hidden = false;
    });
  }

  window.TIheure = { calcul: calcul, remplir: remplir, horaires: { jours: JOURS, debut: DEBUT, fin: FIN } };
  remplir();
  window.setInterval(remplir, 30000);
})();
