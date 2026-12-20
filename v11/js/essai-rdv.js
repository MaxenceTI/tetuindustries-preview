/* Essai rendez-vous (19/12). Sans JS, tout fonctionne : lien Calendly, adresse en clair, lien mailto.
   Avec JS : bouton « Copier l'adresse » (le copier-coller marche partout, le mailto non),
   et l'estimation apportée depuis la page Estimation (?objet=…&est=…) suit la demande. */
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

  /* Estimation venue de la page Estimation */
  var p; try { p = new URLSearchParams(window.location.search); } catch (e) { return; }
  var objet = (p.get('objet') || '').slice(0, 60), est = (p.get('est') || '').slice(0, 120);
  if (!objet && !est) return;
  var mailto = d.querySelector('[data-er-mailto]'), cal = d.querySelector('[data-er-cal]');
  var resume = (objet ? 'Objet\u00a0: ' + objet + '.' : '') + (est ? (objet ? ' ' : '') + 'Estimation faite sur votre site\u00a0: ' + est + '.' : '');
  if (mailto) {
    var sujet = 'Rendez-vous 30 minutes' + (objet ? '\u00a0: ' + objet : '');
    var corps = ['Bonjour Maxence,', '', 'Je souhaite réserver un appel de 30 minutes.', 'Le jour et l’heure qui m’arrangent\u00a0: ', resume, '', 'Ce que je vends\u00a0: ', 'Ce que je cherche\u00a0: ', '', 'Bonne journée,'].join('\n');
    mailto.setAttribute('href', 'mailto:' + MAIL + '?subject=' + encodeURIComponent(sujet) + '&body=' + encodeURIComponent(corps));
  }
  /* Calendly préremplit la première question du formulaire de réservation avec a1 (ignoré si elle n'existe pas). */
  if (cal) {
    try { var u = new URL(cal.getAttribute('href')); u.searchParams.set('a1', resume); cal.setAttribute('href', u.toString()); } catch (e) { /* lien laissé tel quel */ }
  }
  if (est) {
    var note = d.createElement('p');
    note.className = 'er-est';
    note.textContent = 'Votre estimation\u00a0: ' + est + '. Citez-la en début d’appel, elle part aussi avec l’e-mail prérempli.';
    var bloc = d.querySelector('.er-go-bloc');
    if (bloc) bloc.insertBefore(note, bloc.firstChild);
  }
})();
