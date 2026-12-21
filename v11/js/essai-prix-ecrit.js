/* =========================================================
   Essai F1 (22/12) : recevoir un prix par écrit, sans appel. Chargé seulement par essai-prix-ecrit.html.
   Le formulaire NE FAIT RIEN PARTIR : à l'envoi, il vérifie les champs puis affiche
   l'écran de confirmation tel qu'il serait. Aucun service tiers, aucune requête.

   ---------------------------------------------------------------------------
   BRANCHER L'ENVOI PLUS TARD (webhook n8n sur le serveur Hetzner) :
   1. Dans n8n : un nœud « Webhook » (méthode POST, réponse « 200 + JSON {ok:true} »),
      puis l'alerte Telegram, l'accusé de réception par e-mail, et la ligne de suivi.
   2. Coller son adresse dans ENVOI ci-dessous, par exemple
      'https://n8n.tetuindustries.com/webhook/prix-ecrit'.
   3. Ajouter ce domaine à connect-src dans la balise Content-Security-Policy de la page
      (sinon le navigateur bloque la requête), et une ligne dans confidentialite.html.
   4. Le code d'envoi est déjà écrit plus bas (fonction envoyer) : il ne part que si ENVOI
      n'est pas vide, et garde l'écran de confirmation si le serveur répond 2xx.
   Données envoyées : adresse, ce que vous vendez, délai, e-mail, résumé de l'estimation
   s'il est joint, date. Le champ caché « site_web » sert de piège à robots : s'il est rempli,
   on affiche la confirmation sans rien envoyer.
   ---------------------------------------------------------------------------
   ========================================================= */
(function () {
  'use strict';
  var ENVOI = ''; /* adresse du webhook n8n : vide = rien ne part (page d'essai) */

  var d = document, w = window;
  var form = d.querySelector('[data-px-form]'), conf = d.querySelector('[data-px-conf]');
  if (!form || !conf) return;
  var statut = d.querySelector('[data-px-statut]');
  /* le titre et le chapeau du formulaire se retirent avec lui à la confirmation */
  var bloc = d.querySelector('[data-px-bloc]') || form;

  /* ---------- Le résumé de l'estimation ou du diagnostic, s'il existe (sessionStorage, js/v12.js) ---------- */
  var joint = form.querySelector('[data-px-joint]'), resume = null;
  if (joint && w.TI && TI.resume) {
    resume = TI.resume.lire();
    if (resume) {
      joint.querySelector('[data-px-joint-t]').textContent = resume.titre;
      joint.hidden = false;
      joint.querySelector('[data-px-joint-x]').addEventListener('click', function () {
        resume = null;
        joint.hidden = true;
        dire('Le résumé est retiré de votre demande.');
        var e = form.querySelector('#px-vend'); if (e) e.focus();
      });
    }
  }

  function dire(t) { if (!statut) return; statut.textContent = ''; w.setTimeout(function () { statut.textContent = t; }, 30); }

  /* ---------- Vérification, champ par champ ---------- */
  var CHAMPS = [
    { id: 'px-vend', test: function (v) { return v.trim().length >= 3; }, msg: 'Dites en quelques mots ce que vous vendez.' },
    { id: 'px-mail', test: function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()); }, msg: 'Indiquez une adresse e-⁠mail complète, par exemple vous@votremarque.fr.' },
    { id: 'px-ok', test: function (v, el) { return el.checked; }, msg: 'Cochez la case pour que je puisse vous répondre.' }
  ];
  function erreur(c, on) {
    var el = d.getElementById(c.id), err = d.getElementById(c.id + '-err');
    if (!el || !err) return;
    el.setAttribute('aria-invalid', on ? 'true' : 'false');
    err.textContent = on ? c.msg : '';
    err.hidden = !on;
    var bloc = el.closest('.px-f');
    if (bloc) bloc.classList.toggle('is-err', on);
  }
  function verifier() {
    var premier = null;
    CHAMPS.forEach(function (c) {
      var el = d.getElementById(c.id); if (!el) return;
      var ok = c.test(el.value || '', el);
      erreur(c, !ok);
      if (!ok && !premier) premier = el;
    });
    return premier;
  }
  /* L'erreur s'efface dès que le champ devient bon, sans attendre un nouvel envoi */
  CHAMPS.forEach(function (c) {
    var el = d.getElementById(c.id); if (!el) return;
    el.addEventListener(el.type === 'checkbox' ? 'change' : 'input', function () {
      if (el.getAttribute('aria-invalid') === 'true' && c.test(el.value || '', el)) {
        erreur(c, false);
        /* plus aucune erreur : le message « il manque une information » s'efface aussi */
        if (statut && !form.querySelector('[aria-invalid="true"]')) statut.textContent = '';
      }
    });
  });

  function valeur(name) {
    var el = form.querySelector('[name="' + name + '"]:checked') || form.querySelector('[name="' + name + '"]:not([type="radio"])');
    return el ? (el.value || '').trim() : '';
  }
  function donnees() {
    return {
      adresse: valeur('adresse'),
      vend: valeur('vend'),
      delai: valeur('delai'),
      email: valeur('email'),
      resume: resume ? { titre: resume.titre, lignes: resume.lignes } : null,
      page: w.location.pathname,
      date: new Date().toISOString()
    };
  }

  /* Le futur envoi. Avec ENVOI vide, cette fonction n'est jamais appelée. */
  function envoyer(o) {
    return w.fetch(ENVOI, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(o),
      credentials: 'omit',
      mode: 'cors'
    }).then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r; });
  }

  /* ---------- L'écran de confirmation ---------- */
  function ligneRecap(dl, k, v) {
    if (!v) return;
    var dt = d.createElement('dt'), dd = d.createElement('dd');
    dt.textContent = k; dd.textContent = v;
    dl.appendChild(dt); dl.appendChild(dd);
  }
  function confirmer(o) {
    var lim = w.TIheure ? w.TIheure.calcul(new Date(), 'demande') : null;
    conf.querySelector('[data-px-c-mail]').textContent = o.email;
    var l = conf.querySelector('[data-px-c-lim]');
    l.textContent = lim ? lim.limite : 'sous 1 jour ouvré';
    var dl = conf.querySelector('[data-px-c-recap]');
    dl.innerHTML = '';
    ligneRecap(dl, 'Boutique ou projet', o.adresse || 'Pas encore d’adresse');
    ligneRecap(dl, 'Ce que vous vendez', o.vend);
    ligneRecap(dl, 'Délai souhaité', o.delai || 'Non précisé');
    ligneRecap(dl, 'Joint', o.resume ? o.resume.titre : '');
    bloc.hidden = true;
    conf.hidden = false;
    var h = conf.querySelector('h2');
    h.setAttribute('tabindex', '-1');
    h.focus({ preventScroll: true });
    var top = conf.getBoundingClientRect().top + (w.scrollY || 0) - 110;
    if (conf.getBoundingClientRect().top < 80) w.scrollTo(0, Math.max(0, top));
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var faux = verifier();
    if (faux) {
      dire('Il manque une information avant l’envoi.');
      faux.focus();
      return;
    }
    var o = donnees();
    var piege = form.querySelector('[name="site_web"]');
    if (piege && piege.value) { confirmer(o); return; } /* robot : on fait semblant, rien ne part */
    if (!ENVOI) { confirmer(o); return; }               /* page d'essai : rien ne part */
    var b = form.querySelector('[type="submit"]');
    b.disabled = true;
    dire('Envoi en cours…');
    envoyer(o).then(function () {
      confirmer(o);
    }, function () {
      b.disabled = false;
      dire('L’envoi n’a pas abouti. Réessayez, ou écrivez directement à contact@tetuindustries.com.');
    });
  });

  /* « Modifier ma demande » : retour au formulaire, les réponses sont gardées */
  var modif = conf.querySelector('[data-px-modif]');
  if (modif) modif.addEventListener('click', function () {
    conf.hidden = true;
    bloc.hidden = false;
    var e = form.querySelector('#px-vend'); if (e) e.focus();
  });
})();
