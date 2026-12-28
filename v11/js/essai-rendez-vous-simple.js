/* Rendez-vous simple : resume partage (extrait de v12.js) puis formulaire (rdv-objet.js). Genere. */
(function () {
  var w = window, TI = w.TI = w.TI || {};
  TI.objets = { creation: 'Nouvelle boutique', refonte: 'Refonte ou migration', audit: 'Audit de boutique', accompagnement: 'Accompagnement', autre: 'Autre chose' };
  TI.resume = {
    lire: function () {
      try {
        var o = JSON.parse(w.sessionStorage.getItem('ti-rdv') || 'null');
        return o && typeof o.titre === 'string' && Array.isArray(o.lignes) && (o.objet === '' || TI.objets[o.objet]) ? o : null;
      } catch (e) { return null; }
    },
    /* Le résumé à reprendre sur un rendez-vous dont le lien demande cet objet (?objet=, code ou libellé).
       Il ne suit que s'il parle du même objet : un appel « Accompagnement » ne reprend pas une estimation
       de refonte. Le diagnostic suit aussi un audit ou une refonte. Sans objet dans le lien, il suit toujours.
       Celui qui ne suit pas reste gardé dans la session pour une autre page. */
    pour: function (objet) {
      var r = TI.resume.lire(), code = objet;
      for (var k in TI.objets) if (TI.objets[k] === objet) code = k;
      if (!r || !TI.objets[code]) return r;
      return r.objet === code || (r.de === 'diag' && (code === 'audit' || code === 'refonte')) ? r : null;
    },
    /* Selon l'origine : ce que « Effacer » retire du message, et l'accord de « Repris » avec le titre */
    noms: { est: ['l’estimation', 'Reprise'], diag: ['le diagnostic', 'Repris'], compo: ['la sélection', 'Reprise'], pf: ['le portfolio', 'Repris'] },
    garder: function (o) { try { w.sessionStorage.setItem('ti-rdv', JSON.stringify(o)); } catch (e) { } },
    effacer: function () { try { w.sessionStorage.removeItem('ti-rdv'); } catch (e) { } }
  };
})();
/* Rendez-vous (v12, 12/12 ; mission A3, 23/12) : le visiteur choisit la raison de l'appel, le format (téléphone ou
   visio), puis propose un jour et une heure parmi les plages d'appel. L'estimation, le diagnostic ou la sélection
   d'options faits avant suivent : raison présélectionnée, résumé dans le message (TI.resume, v12.js).
   Le bouton ouvre sa messagerie avec la demande déjà rédigée ; le créneau est confirmé par e-mail sous 24 h ouvrées.
   Agenda en ligne : renseigner data-cal-url sur .rdv-card (adresse https://cal.com/...), et data-cal-audit pour
   un type d'appel propre à l'audit si besoin. Une fois la raison et le format choisis, « Voir les créneaux libres »
   ouvre l'agenda à la place des jours proposés ; la raison, le format, le numéro et la recommandation lui sont
   passés (questions de réservation Cal.com d'identifiants raison, format, telephone, recommande).
   Sans JS, le bouton reste un lien e-mail simple. */
(function () {
  var d = document, card = d.querySelector('[data-rdv]'), link = d.getElementById('cal-link');
  if (!card || !link) return;
  var RE_CAL = /^https:\/\/(app\.)?cal\.com\/[\w\-./]+$/;
  var cal = (card.getAttribute('data-cal-url') || '').trim(), calAudit = (card.getAttribute('data-cal-audit') || '').trim();
  if (!RE_CAL.test(cal)) cal = '';
  if (!RE_CAL.test(calAudit)) calAudit = '';

  var status = d.getElementById('cal-status'), btn = card.querySelector('[data-rdv-btn]');
  var radios = card.querySelectorAll('input[name="objet"]'), formats = card.querySelectorAll('input[name="format"]');
  var tel = card.querySelector('[data-rdv-tel]'), telIn = tel && tel.querySelector('input'), formatD = card.querySelector('[data-rdv-format-d]');
  var slot = card.querySelector('[data-slot]'), daysEl = card.querySelector('[data-slot-days]'), timesEl = card.querySelector('[data-slot-times]');
  var agenda = card.querySelector('[data-rdv-agenda]'), agendaBtn = card.querySelector('[data-rdv-agenda-btn]'), calBox = card.querySelector('[data-rdv-cal]'), mailBox = card.querySelector('[data-rdv-mail]');
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var COURT = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOISC = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  var state = { objet: '', format: '', tel: '', day: null, time: '', reco: '' };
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
  /* Le format : en visio, Max partage son écran (pas de caméra demandée) ; au téléphone, il appelle au numéro donné. */
  var AIDE = {
    '': 'En visio, je partage mon écran, vous n’avez pas besoin de caméra. Au téléphone, je vous appelle à l’heure choisie.',
    'Visio': 'Je partage mon écran, vous n’avez pas besoin de caméra. Le lien de la visio arrive avec la confirmation.',
    'Téléphone': 'Je vous appelle à l’heure choisie, au numéro que vous indiquez ici.'
  };
  function majFormat() {
    if (formatD) formatD.textContent = AIDE[state.format] || AIDE[''];
    if (tel) tel.hidden = state.format !== 'Téléphone';
  }
  if (telIn) {
    var lireTel = function () { state.tel = telIn.value.replace(/[^\d+ .()-]/g, '').replace(/\s+/g, ' ').trim().slice(0, 20); };
    lireTel();
    telIn.addEventListener('input', function () { lireTel(); update(); });
  }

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
    if (state.objet) lines.push('Raison de l’appel\u00a0: ' + state.objet + '.');
    if (state.format === 'Visio') lines.push('Format\u00a0: en visio.');
    if (state.format === 'Téléphone') lines.push('Format\u00a0: au téléphone' + (state.tel ? ', au ' + state.tel : '') + '.');
    if (resume) lines = lines.concat(resume.lignes);
    if (state.reco) lines.push('Recommandé par\u00a0: ' + state.reco + '.');
    lines.push('', 'Ce que je vends\u00a0: ', 'Ce que je cherche\u00a0: ', '', 'Merci,');
    link.setAttribute('href', 'mailto:contact@tetuindustries.com?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(lines.join('\n')));
    message = 'À\u00a0: contact@tetuindustries.com\nObjet\u00a0: ' + subject + '\n\n' + lines.join('\n');
    var parts = [];
    if (state.objet) parts.push(state.objet);
    if (state.format) parts.push(state.format === 'Visio' ? 'en visio' : 'au téléphone');
    /* « à 8 h » ne quitte jamais la date : insécables dans le résumé affiché */
    if (state.day && state.time) parts.push(longDate(state.day).replace(/ (\S+)$/, ' $1') + ' à ' + state.time.replace(/ /g, ' '));
    if (status) status.textContent = parts.length ? 'Votre demande\u00a0: ' + parts.join(', ') + '.' : '';
    if (btn) btn.textContent = state.day && state.time ? 'Envoyer ma demande' : (cal ? 'Ou écrire plutôt' : 'Demander un créneau');
    dire('objet', state.objet);
    dire('format', state.format === 'Visio' ? 'En visio' : state.format === 'Téléphone' ? 'Au téléphone' : '');
    if (cal) dire('quand', 'Dans l’agenda');
    else if (state.day) { var j = longDate(state.day); dire('quand', j.charAt(0).toUpperCase() + j.slice(1) + (state.time ? ' à ' + state.time.replace(/ /g, '\u00a0') : '')); }
    majAgenda();
  }
  /* Récapitulatif à côté du formulaire (PC) : même contenu que la ligne « Votre demande », lue par les lecteurs d'écran. */
  function dire(cle, texte) {
    var e = d.querySelector('[data-recap] [data-r="' + cle + '"]');
    if (!e || e.textContent === (texte || 'À choisir')) return;
    e.textContent = texte || 'À choisir';
    e.classList.remove('est-dit');
    if (texte) { void e.offsetWidth; e.classList.add('est-dit'); }
  }
  /* L'agenda en ligne (si data-cal-url est renseignée) : il remplace les jours proposés une fois la raison et le
     format choisis, et reçoit ces réponses. Le lien e-mail reste en dessous, pour qui préfère écrire. */
  function calSrc() {
    var base = state.objet === 'Audit de boutique' && calAudit ? calAudit : cal, p = ['embed=true', 'theme=light'];
    if (state.objet) p.push('raison=' + encodeURIComponent(state.objet));
    if (state.format) p.push('format=' + encodeURIComponent(state.format));
    if (state.tel) p.push('telephone=' + encodeURIComponent(state.tel));
    if (state.reco) p.push('recommande=' + encodeURIComponent(state.reco));
    return base + (base.indexOf('?') > -1 ? '&' : '?') + p.join('&');
  }
  function majAgenda() {
    if (!cal || !agenda) return;
    var pret = !!(state.objet && state.format);
    agenda.hidden = !pret;
    if (agendaBtn) agendaBtn.disabled = !pret;
    if (!pret && calBox) { calBox.hidden = true; calBox.textContent = ''; }
  }
  if (cal && agendaBtn && calBox) {
    if (slot) slot.remove();
    slot = null;
    agendaBtn.addEventListener('click', function () {
      calBox.textContent = '';
      var fr = d.createElement('iframe');
      fr.src = calSrc();
      fr.title = 'Agenda de réservation, appel de 30 minutes';
      fr.loading = 'lazy';
      calBox.appendChild(fr); calBox.hidden = false;
      agendaBtn.querySelector('.btn-txt span').textContent = 'Recharger l’agenda avec mes choix';
      if (mailBox) mailBox.classList.add('rdv-mail-sec');
    });
    var intro = card.querySelector('[data-rdv-intro]');
    if (intro) intro.innerHTML = 'Trente minutes, gratuites et sans engagement. Choisissez la raison et le format, puis un créneau libre dans l’agenda&nbsp;: la confirmation arrive par e-&#8288;mail.';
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
  if (slot && daysEl && timesEl && !cal) {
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
  Array.prototype.forEach.call(formats, function (r) {
    r.addEventListener('change', function () { if (r.checked) { state.format = r.value; majFormat(); update(); } });
    if (r.checked) state.format = r.value;
  });
  majFormat();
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
