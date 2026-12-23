/* Serre Lente : le carnet d'arrosage de la fiche.
   Rythme moyen de la plante selon la saison, les six prochaines semaines en calendrier,
   un conseil pour les vacances, et les rappels d'une année à ajouter à son agenda (fichier .ics). */
(function () {
  'use strict';
  var SL = window.SL, $ = SL.$, $$ = SL.$$, NB = ' ';
  var bloc = $('#arrosage');
  if (!bloc) return;
  var p = SL.plante(SL.params().p) || SL.PLANTES[0];
  if (!p.rythme) return;

  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var JOURS = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];
  var HUMIDE = { calathea: 1, fougere: 1 };
  var auj = new Date(); auj.setHours(12, 0, 0, 0);

  /* Printemps et été : d'avril à septembre */
  function saisonDe(d) { var m = d.getMonth(); return m >= 3 && m <= 8 ? 'ete' : 'hiver'; }
  function intervalle(s) { return p.rythme[s === 'ete' ? 0 : 1]; }
  function plus(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function meme(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function date(d) { return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()]; }

  var saison = saisonDe(auj);
  var coche = $('input[name="saison"][value="' + saison + '"]', bloc);
  if (coche) coche.checked = true;

  var cal = $('#a-calendrier'), lecture = $('#a-lecture'), rythme = $('#a-rythme'), eau = $('#a-eau');
  var curseur = $('#a-jours'), sortie = $('#a-jours-v'), conseil = $('#a-conseil');
  eau.innerHTML = p.eauTxt;

  function rendre() {
    var n = intervalle(saison);
    rythme.innerHTML = 'Environ tous les ' + n + NB + 'jours' + '<small>' + (saison === 'ete' ? 'au printemps et en été' : 'en automne et en hiver') + '</small>';
    /* six semaines, du lundi de cette semaine */
    var debut = plus(auj, -((auj.getDay() + 6) % 7)), arrose = [], h = '';
    for (var k = 0; k * n < 49; k++) arrose.push(plus(auj, k * n));
    h += '<div class="calendrier__tete">' + JOURS.map(function (j) { return '<span>' + j + '</span>'; }).join('') + '</div><div class="calendrier__grille">';
    for (var i = 0; i < 42; i++) {
      var d = plus(debut, i), passe = d < auj && !meme(d, auj), a = arrose.some(function (x) { return meme(x, d); });
      var mois = d.getDate() === 1 || i === 0 ? '<i>' + MOIS[d.getMonth()].slice(0, 4) + (MOIS[d.getMonth()].length > 4 ? '.' : '') + '</i>' : '';
      h += '<span class="jour' + (passe ? ' jour--passe' : '') + (meme(d, auj) ? ' jour--auj' : '') + (a ? ' jour--eau' : '') + '"' + (a && !passe ? ' style="--k:' + arrose.findIndex(function (x) { return meme(x, d); }) + '"' : '') + '>'
        + mois + '<b>' + d.getDate() + '</b>' + (a ? SL.picto('goutte') : '') + '</span>';
    }
    cal.innerHTML = h + '</div>';
    var suivants = arrose.slice(1, 4).map(date);
    lecture.innerHTML = 'Si vous l’arrosez aujourd’hui, les suivants tombent ' + SL.liste(suivants.map(function (d) { return 'le ' + d; })) + '. Touchez la terre avant&nbsp;: si elle est encore fraîche, attendez deux jours.';
    vacances();
  }

  function vacances() {
    var d = +curseur.value, n = intervalle(saison), t;
    sortie.innerHTML = d + NB + 'jours';
    if (d < n) t = p.eau === 1 ? 'Ne l’arrosez pas exprès avant de partir&nbsp;: elle préfère avoir soif que les pieds dans l’eau.' : 'Arrosez-la la veille du départ, comme d’habitude&nbsp;: elle ne s’apercevra pas de votre absence.';
    else if (d <= n * 2) t = 'Arrosez à fond la veille, videz la soucoupe, puis éloignez-la d’un mètre de la fenêtre&nbsp;: moins de lumière, moins de soif. Elle tiendra jusqu’à votre retour.';
    else t = 'C’est trop long pour elle seule. Confiez-la à un voisin avec ce carnet, ou installez une mèche de coton qui plonge d’un côté dans une bouteille d’eau et de l’autre dans la terre&nbsp;: elle boira à son rythme.';
    if (HUMIDE[p.id] && d >= n) t += ' Posez aussi le pot sur une soucoupe de billes d’argile mouillées&nbsp;: elle a besoin d’air humide autant que d’eau.';
    conseil.innerHTML = t;
  }

  /* ---------- Rappels pour l'agenda ---------- */
  function texte(s) { return String(s).replace(/&nbsp;| /g, ' ').replace(/<[^>]+>/g, '').replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1'); }
  function jourIcs(d) { return d.getFullYear() + ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2); }
  function plier(l) { var o = ''; while (l.length > 74) { o += l.slice(0, 74) + '\r\n '; l = l.slice(74); } return o + l; }
  function ics() {
    var fin = plus(auj, 365), d = new Date(auj), dates = [];
    while (true) { d = plus(d, intervalle(saisonDe(d))); if (d > fin) break; dates.push(d); }
    var maintenant = new Date(), stamp = maintenant.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
    var l = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Serre Lente//Carnet d arrosage//FR', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH'];
    dates.forEach(function (x, i) {
      l.push('BEGIN:VEVENT', 'UID:' + p.id + '-' + jourIcs(x) + '-' + i + '@serre-lente', 'DTSTAMP:' + stamp,
        'DTSTART;VALUE=DATE:' + jourIcs(x), 'DTEND;VALUE=DATE:' + jourIcs(plus(x, 1)),
        plier('SUMMARY:' + texte('Arrosage : ' + p.nom)),
        plier('DESCRIPTION:' + texte('Touchez la terre d’abord. ' + p.eauTxt)),
        'TRANSP:TRANSPARENT', 'BEGIN:VALARM', 'ACTION:DISPLAY', plier('DESCRIPTION:' + texte('Arrosage : ' + p.nom)), 'TRIGGER;RELATED=START:PT9H', 'END:VALARM', 'END:VEVENT');
    });
    l.push('END:VCALENDAR');
    return l.join('\r\n') + '\r\n';
  }
  var bouton = $('#a-agenda'), note = $('#a-note');
  if (window.Blob && window.URL && URL.createObjectURL) {
    bouton.hidden = false; note.hidden = false;
    bouton.addEventListener('click', function () {
      var url = URL.createObjectURL(new Blob([ics()], { type: 'text/calendar;charset=utf-8' }));
      var a = document.createElement('a');
      a.href = url; a.download = 'arrosage-' + p.id + '.ics';
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
      if (SL.dire) SL.dire('Rappels prêts&nbsp;: ouvrez le fichier pour les ajouter à votre agenda.');
    });
  }

  bloc.addEventListener('change', function (e) { if (e.target.name === 'saison') { saison = e.target.value; rendre(); } });
  curseur.addEventListener('input', vacances);
  rendre();
})();
