/* Essai rendez-vous (19/12). Sans JS, tout fonctionne : lien Calendly, adresse en clair, lien mailto.
   Avec JS : bouton « Copier l'adresse » (le copier-coller marche partout, le mailto non),
   et le résumé de l'estimation ou du diagnostic (TI.resume, v12.js) suit dans la réservation et l'e-mail. */
(function () {
  var d = document, MAIL = 'contact@tetuindustries.com';
  var btn = d.querySelector('[data-er-copy]'), etat = d.querySelector('[data-er-copy-etat]');

  /* Copie de l'adresse */
  if (btn) {
    btn.hidden = false;
    var timer;
    var fin = function (ok) {
      btn.textContent = ok ? 'Adresse copiée' : 'Copie impossible';
      btn.classList.toggle('is-done', ok);
      if (etat) etat.textContent = ok ? 'Collez-la dans votre messagerie habituelle, puis écrivez-moi.' : 'Sélectionnez l’adresse ci-dessus, puis copiez-la.';
      clearTimeout(timer);
      timer = setTimeout(function () { btn.textContent = 'Copier l’adresse'; btn.classList.remove('is-done'); }, 4000);
    };
    var ancien = function () {
      var t = d.createElement('textarea'); t.value = MAIL; t.setAttribute('readonly', '');
      t.style.position = 'fixed'; t.style.top = '0'; t.style.left = '0'; t.style.opacity = '0';
      d.body.appendChild(t); t.select(); var ok = false;
      try { ok = d.execCommand('copy'); } catch (e) { ok = false; }
      d.body.removeChild(t); btn.focus(); fin(ok);
    };
    btn.addEventListener('click', function () {
      if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
        navigator.clipboard.writeText(MAIL).then(function () { fin(true); }, ancien);
      } else ancien();
    });
  }

  /* Objet demandé par le lien (?objet=audit), et résumé laissé par l'estimation ou le diagnostic
     (TI.resume, v12.js, gardé dans l'onglet) : ils suivent dans l'e-mail prérempli et dans la
     réservation Calendly, qui préremplit la première question du formulaire avec a1. */
  var OBJ = (window.TI && TI.objets) || {}, resume = window.TI && TI.resume ? TI.resume.lire() : null;
  var lien = ''; try { lien = OBJ[new URLSearchParams(window.location.search).get('objet') || ''] || ''; } catch (e) { }
  var objet = lien || (resume ? OBJ[resume.objet] : '');
  var mailto = d.querySelector('[data-er-mailto]'), cal = d.querySelector('[data-er-cal]');
  var CAL = cal ? cal.getAttribute('href').split('?')[0] : '';
  function poser() {
    var r = resume ? resume.lignes : [];
    if (mailto) {
      var sujet = 'Rendez-vous 30 minutes' + (objet ? '\u00a0: ' + objet : '');
      var corps = ['Bonjour Maxence,', '', 'Je souhaite réserver un appel de 30 minutes.', 'Le jour et l’heure qui m’arrangent\u00a0: ']
        .concat(objet ? ['Objet\u00a0: ' + objet + '.'] : [], r, ['', 'Ce que je vends\u00a0: ', 'Ce que je cherche\u00a0: ', '', 'Bonne journée,']).join('\n');
      mailto.setAttribute('href', 'mailto:' + MAIL + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corps));
    }
    /* a1 : réponse à la première question personnalisée de l'événement, encodée en %20 comme
       dans l'aide Calendly (« Pre-fill invitee information »). Sans résumé ni objet, lien nu. */
    if (cal) {
      var a1 = (objet ? 'Objet\u00a0: ' + objet + '. ' : '') + r.join(' ');
      cal.setAttribute('href', a1.trim() ? CAL + '?a1=' + encodeURIComponent(a1.trim()) : CAL);
    }
  }
  if (resume) {
    var note = d.createElement('p'), txt = d.createElement('span'), b = d.createElement('b'), x = d.createElement('button');
    note.className = 'rdv-est';
    b.textContent = resume.titre;
    txt.appendChild(b); txt.appendChild(d.createTextNode((resume.de === 'diag' ? ' Repris' : ' Reprise') + ' dans votre réservation.'));
    x.type = 'button'; x.className = 'rdv-est-x'; x.textContent = 'Effacer';
    x.setAttribute('aria-label', 'Effacer ' + ({ est: 'l’estimation', diag: 'le diagnostic', compo: 'la sélection' }[resume.de] || 'le résumé') + ' de la réservation');
    x.addEventListener('click', function () {
      TI.resume.effacer(); resume = null; objet = lien;
      note.parentNode.removeChild(note); if (cal) cal.focus();
      poser();
    });
    note.appendChild(txt); note.appendChild(x);
    var bloc = d.querySelector('.er-go-bloc');
    if (bloc) bloc.insertBefore(note, bloc.firstChild);
  }
  if (objet || resume) poser();
})();
