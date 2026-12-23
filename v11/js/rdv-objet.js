/* Rendez-vous (v12, 12/12) : le visiteur choisit l'objet, un jour et une heure parmi les plages d'appel.
   L'estimation ou le diagnostic faits avant suivent : objet présélectionné, résumé dans le message (TI.resume, v12.js).
   Le bouton ouvre sa messagerie avec la demande déjà rédigée ; le créneau est confirmé par e-mail.
   Réservation directe : renseigner data-cal-url sur .rdv-card (adresse https://cal.com/...) et l'agenda
   s'affiche à la place du choix de créneau. Sans JS, le bouton reste un lien e-mail simple. */
(function () {
  var d = document, card = d.querySelector('[data-rdv]'), link = d.getElementById('cal-link');
  if (!card || !link) return;

  /* Agenda en ligne, si une adresse est renseignée */
  var cal = (card.getAttribute('data-cal-url') || '').trim();
  if (/^https:\/\/(app\.)?cal\.com\/[\w\-./]+$/.test(cal)) {
    var box = card.querySelector('[data-rdv-cal]'), form = card.querySelector('[data-rdv-form]'), intro = card.querySelector('[data-rdv-intro]');
    var fr = d.createElement('iframe');
    fr.src = cal + (cal.indexOf('?') > -1 ? '&' : '?') + 'embed=true&theme=light';
    fr.title = 'Agenda de réservation, appel de 30 minutes';
    fr.loading = 'lazy';
    box.appendChild(fr); box.hidden = false;
    if (form) form.hidden = true;
    if (intro) intro.textContent = 'Choisissez un créneau dans l’agenda\u00a0: la confirmation arrive par e-mail. Gratuit et sans engagement.';
    return;
  }

  var status = d.getElementById('cal-status'), btn = card.querySelector('[data-rdv-btn]');
  var radios = card.querySelectorAll('input[name="objet"]');
  var slot = card.querySelector('[data-slot]'), daysEl = card.querySelector('[data-slot-days]'), timesEl = card.querySelector('[data-slot-times]');
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var COURT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOISC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var state = { objet: '', day: null, time: '', reco: '' };
  /* « Qui vous a recommandé ? » (facultatif) : le champ ne sert qu'avec ce script, il reste caché sans lui.
     La réponse part dans le message ; elle identifie un éventuel parrain (CGV, article 9). */
  var reco = card.querySelector('[data-rdv-reco]'), recoIn = reco && reco.querySelector('input');
  if (reco && recoIn) {
    reco.hidden = false;
    var lireReco = function () { state.reco = recoIn.value.replace(/\s+/g, ' ').trim().slice(0, 80); };
    lireReco(); /* bouton Retour du navigateur : champ déjà rempli */
    recoIn.addEventListener('input', function () { lireReco(); update(); });
  }
  /* Objet demandé par le lien (?objet=audit, ou le libellé complet), sinon celui du résumé
     laissé par l'estimation ou le diagnostic (TI.resume, v12.js) : il est présélectionné, et le
     résumé part dans le message. Rien n'est envoyé tant que le visiteur n'envoie pas son e-mail. */
  var OBJ = (window.TI && TI.objets) || {}, resume = null;
  function cocher(v) { Array.prototype.forEach.call(radios, function (x) { if (x.value === v) { x.checked = true; state.objet = v; } }); }
  (function () {
    var o = ''; try { o = new URLSearchParams(window.location.search).get('objet') || ''; } catch (e) { }
    resume = window.TI && TI.resume ? TI.resume.pour(o) : null; /* seulement s'il parle du même objet */
    cocher(OBJ[o] || o);
    if (!state.objet && resume) cocher(OBJ[resume.objet]);
    if (!resume) return;
    var note = d.createElement('p'), txt = d.createElement('span'), b = d.createElement('b'), x = d.createElement('button');
    note.className = 'rdv-est'; note.setAttribute('data-rdv-est', '');
    b.textContent = resume.titre;
    var nom = TI.resume.noms[resume.de] || ['le résumé', 'Repris'];
    txt.appendChild(b); txt.appendChild(d.createTextNode(' ' + nom[1] + ' dans votre message.'));
    x.type = 'button'; x.className = 'rdv-est-x'; x.textContent = 'Effacer';
    x.setAttribute('aria-label', 'Effacer ' + nom[0] + ' du message');
    x.addEventListener('click', function () {
      TI.resume.effacer(); resume = null;
      var r = card.querySelector('input[name="objet"]:checked') || radios[0];
      note.parentNode.removeChild(note); if (r) r.focus();
      update();
    });
    note.appendChild(txt); note.appendChild(x);
    var cible = card.querySelector('.rdv-objet');
    if (cible && cible.parentNode) cible.parentNode.insertBefore(note, cible);
  })();
  var message = '';

  function heures(day) {
    var sat = day.getDay() === 6, out = [], h = sat ? 10 : 8, end = sat ? 12 : 13;
    for (; h < end; h++) { out.push(h + ' h'); out.push(h + ' h 30'); }
    return out;
  }
  /* Jours fériés en France (métropole) : dates fixes, et dates mobiles calculées depuis Pâques
     (algorithme grégorien anonyme). Aucun créneau n'est proposé ces jours-là. */
  var feries = {};
  function ferie(day) {
    var y = day.getFullYear();
    if (!feries[y]) {
      var a = y % 19, b = Math.floor(y / 100), c = y % 100, dd = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25),
        g = Math.floor((b - f + 1) / 3), h = (19 * a + b - dd - g + 15) % 30, i = Math.floor(c / 4), k = c % 4,
        l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451),
        mo = Math.floor((h + l - 7 * m + 114) / 31) - 1, da = ((h + l - 7 * m + 114) % 31) + 1;
      var set = {}, add = function (mm, jj) { set[mm + '-' + jj] = 1; };
      [[0, 1], [4, 1], [4, 8], [6, 14], [7, 15], [10, 1], [10, 11], [11, 25]].forEach(function (x) { add(x[0], x[1]); });
      [1, 39, 50].forEach(function (off) { var p = new Date(y, mo, da + off, 12); add(p.getMonth(), p.getDate()); }); /* lundi de Pâques, Ascension, lundi de Pentecôte */
      feries[y] = set;
    }
    return !!feries[y][day.getMonth() + '-' + day.getDate()];
  }
  function longDate(day) { var n = day.getDate(); return JOURS[day.getDay()] + ' ' + (n === 1 ? '1er' : n) + ' ' + MOIS[day.getMonth()]; }
  function update() {
    var subject = 'Rendez-vous 30 minutes' + (state.objet ? '\u00a0: ' + state.objet : '');
    var lines = ['Bonjour Maxence,', ''];
    if (state.day && state.time) lines.push('Je vous propose un appel le ' + longDate(state.day) + ' à ' + state.time + ' (heure de Paris).');
    else lines.push('Je souhaite réserver un appel de 30 minutes.');
    if (state.objet) lines.push('Objet\u00a0: ' + state.objet + '.');
    if (resume) lines = lines.concat(resume.lignes);
    if (state.reco) lines.push('Recommandé par\u00a0: ' + state.reco + '.');
    lines.push('', 'Ce que je vends\u00a0: ', 'Ce que je cherche\u00a0: ', '', 'Merci,');
    link.setAttribute('href', 'mailto:contact@tetuindustries.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n')));
    message = 'À\u00a0: contact@tetuindustries.com\nObjet\u00a0: ' + subject + '\n\n' + lines.join('\n');
    var parts = [];
    if (state.objet) parts.push(state.objet);
    /* « à 8 h » ne quitte jamais la date : insécables dans le résumé affiché */
    if (state.day && state.time) parts.push(longDate(state.day).replace(/ (\S+)$/, ' $1') + ' à ' + state.time.replace(/ /g, ' '));
    if (status) status.textContent = parts.length ? 'Votre demande\u00a0: ' + parts.join(', ') + '.' : '';
    if (btn) btn.textContent = state.day && state.time ? 'Envoyer ma demande' : 'Demander un créneau';
  }
  function group(el, sel) {
    /* Flèches du clavier dans un groupe de boutons radio */
    el.addEventListener('keydown', function (e) {
      var k = e.key; if (k !== 'ArrowRight' && k !== 'ArrowLeft' && k !== 'ArrowDown' && k !== 'ArrowUp') return;
      var items = Array.prototype.slice.call(el.querySelectorAll(sel)), i = items.indexOf(d.activeElement); if (i < 0) return;
      e.preventDefault();
      var n = items[(i + (k === 'ArrowRight' || k === 'ArrowDown' ? 1 : items.length - 1)) % items.length];
      n.focus(); n.click();
    });
  }
  function check(el, sel, on) {
    Array.prototype.forEach.call(el.querySelectorAll(sel), function (b) { var is = b === on; b.setAttribute('aria-checked', is ? 'true' : 'false'); b.tabIndex = is ? 0 : -1; });
  }
  function renderTimes() {
    timesEl.textContent = '';
    var list = heures(state.day);
    if (list.indexOf(state.time) < 0) state.time = '';
    list.forEach(function (t, i) {
      var b = d.createElement('button'); b.type = 'button'; b.className = 'cren-t'; b.setAttribute('role', 'radio');
      b.setAttribute('aria-checked', t === state.time ? 'true' : 'false'); b.tabIndex = (state.time ? t === state.time : i === 0) ? 0 : -1; b.textContent = t;
      b.addEventListener('click', function () { state.time = t; check(timesEl, '.cren-t', b); update(); });
      timesEl.appendChild(b);
    });
  }
  if (slot && daysEl && timesEl) {
    var day = new Date(); day.setHours(12, 0, 0, 0);
    var n = 0;
    while (n < 12) {
      day = new Date(day.getTime() + 864e5);
      if (day.getDay() === 0 || ferie(day)) continue;
      (function (cur, first) {
        var b = d.createElement('button'); b.type = 'button'; b.className = 'cren-d'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.tabIndex = first ? 0 : -1;
        b.setAttribute('aria-label', longDate(cur));
        b.innerHTML = '<small>' + COURT[cur.getDay()] + '</small><b>' + cur.getDate() + '</b><small>' + MOISC[cur.getMonth()] + '</small>';
        b.addEventListener('click', function () { state.day = cur; check(daysEl, '.cren-d', b); renderTimes(); update(); });
        daysEl.appendChild(b);
      })(day, n === 0);
      n++;
    }
    group(daysEl, '.cren-d'); group(timesEl, '.cren-t');
    timesEl.innerHTML = '<p class="cren-empty">Choisissez d’abord un jour.</p>';
    slot.hidden = false;
  }
  Array.prototype.forEach.call(radios, function (r) {
    r.addEventListener('change', function () { if (r.checked) { state.objet = r.value; update(); } });
    if (r.checked) state.objet = r.value; /* bouton Retour du navigateur : choix déjà coché */
  });
  /* Secours : si la messagerie ne s'ouvre pas (pas de logiciel d'e-mail réglé sur l'appareil), le visiteur copie
     la demande déjà rédigée et la colle dans sa messagerie habituelle. */
  var copyBox = card.querySelector('[data-rdv-copy]'), copyBtn = card.querySelector('[data-rdv-copy-btn]'), copyTxt = card.querySelector('[data-rdv-copy-txt]'), direct = card.querySelector('[data-rdv-direct]');
  if (copyBox && copyBtn) {
    copyBox.hidden = false; if (direct) direct.hidden = true;
    var done = function (ok) {
      copyBtn.textContent = ok ? 'Message copié' : 'Copie impossible';
      copyBtn.classList.toggle('is-done', ok);
      if (copyTxt && ok) copyTxt.innerHTML = 'Collez-le dans un e-mail à <a href="mailto:contact@tetuindustries.com">contact@tetuindustries.com</a>, puis envoyez.';
      setTimeout(function () { copyBtn.textContent = 'Copier le message'; copyBtn.classList.remove('is-done'); }, 4000);
    };
    var legacy = function () {
      var t = d.createElement('textarea'); t.value = message; t.setAttribute('readonly', ''); t.style.cssText = 'position:fixed;top:0;left:0;opacity:0';
      d.body.appendChild(t); t.select(); var ok = false; try { ok = d.execCommand('copy'); } catch (e) {} d.body.removeChild(t); copyBtn.focus(); done(ok);
    };
    copyBtn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(message).then(function () { done(true); }, legacy);
      else legacy();
    });
  }
  update();
})();
