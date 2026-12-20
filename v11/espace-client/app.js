/* Espace client TETU Industries (démonstration).
   Tout est simulé dans le navigateur : rien n'est envoyé, l'état vit dans sessionStorage (clé « ti-espace-demo »)
   et disparaît à la fermeture de l'onglet. Chaque bloc ci-dessous ne s'active que si la page contient ses éléments. */
(function () {
  'use strict';

  var d = document;
  var racine = d.documentElement;
  var CLE = 'ti-espace-demo';
  var NB = ' ';
  var page = d.body.getAttribute('data-page');
  var phase = racine.getAttribute('data-phase') === 'apres' ? 'apres' : 'avant';
  var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function $(s, c) { return (c || d).querySelector(s); }
  function $$(s, c) { return Array.prototype.slice.call((c || d).querySelectorAll(s)); }
  function el(tag, cls, txt) { var n = d.createElement(tag); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n; }
  function icone(nom, cls) { var s = el('span', 'ic ic-' + nom + (cls ? ' ' + cls : '')); s.setAttribute('aria-hidden', 'true'); return s; }
  function texte(sel, t, c) { $$(sel, c).forEach(function (n) { n.textContent = t; }); }

  /* ---------- État de la démonstration ---------- */
  function lire() {
    var base = { phase: 'avant', taches: {}, maq: {}, fichiers: {}, messages: [], demandes: [], lu: false, rdv: null };
    try { var s = JSON.parse(sessionStorage.getItem(CLE) || '{}') || {}; for (var k in s) base[k] = s[k]; } catch (e) { /* état de départ */ }
    return base;
  }
  var etat = lire();
  function garder() { try { sessionStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* sans stockage, l'état reste en mémoire */ } }
  function maquette() { return etat.maq.produit || (etat.maq.produit = { etat: 'a-valider', pins: [] }); }

  /* ---------- Dates (la démonstration est arrêtée au lundi 7 décembre 2026, puis au lundi 28 après la mise en ligne) ---------- */
  var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  var JOURS_C = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
  function date(iso) { var p = iso.split('-'); return new Date(+p[0], p[1] - 1, +p[2]); }
  function enIso(x) { return x.getFullYear() + '-' + ('0' + (x.getMonth() + 1)).slice(-2) + '-' + ('0' + x.getDate()).slice(-2); }
  function quantieme(x) { return x.getDate() === 1 ? '1er' : String(x.getDate()); }
  function jourLong(iso) { var x = date(iso); return JOURS[x.getDay()] + ' ' + quantieme(x) + NB + MOIS[x.getMonth()]; }
  function heure(h) { var p = h.split(':'); return (+p[0]) + NB + 'h' + (p[1] === '00' ? '' : NB + p[1]); }
  function majuscule(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  /* ---------- Messages brefs en bas d'écran ---------- */
  function toast(msg) {
    var zone = $('.toasts');
    if (!zone) return;
    var t = el('p', 'toast', msg);
    zone.appendChild(t);
    requestAnimationFrame(function () { requestAnimationFrame(function () { t.classList.add('vu'); }); });
    setTimeout(function () { t.classList.remove('vu'); setTimeout(function () { t.remove(); }, 350); }, 4200);
  }
  $$('[data-toast]').forEach(function (b) { b.addEventListener('click', function () { toast(b.getAttribute('data-toast')); }); });

  /* ---------- Pastilles de la navigation et étape en cours ---------- */
  function etapeCourante() { return maquette().etat === 'validee' ? 4 : 3; }
  function majNavigation() {
    var attendus = ['coffrets', 'mentions'].filter(function (k) { return !(etat.fichiers[k] || []).length; }).length;
    var n = { maquettes: maquette().etat === 'a-valider' ? 1 : 0, contenus: attendus, messages: etat.lu ? 0 : 1 };
    $$('[data-badge]').forEach(function (b) {
      var v = n[b.getAttribute('data-badge')];
      $('[data-n]', b).textContent = v;
      b.hidden = !v;
    });
    var e = etapeCourante();
    texte('[data-etape-court]', 'Étape' + NB + e + NB + 'sur' + NB + '6 · ' + (e === 4 ? 'Intégration' : 'Design'));
    texte('[data-etape-court-s]', 'étape' + NB + e + NB + 'sur' + NB + '6');
  }

  /* ---------- Menu : feuille qui monte du bas sur mobile ---------- */
  (function () {
    var cote = $('#menu'), voile = $('.voile');
    if (!cote || !voile) return;
    var etroit = window.matchMedia('(max-width: 959px)');
    var boutons = $$('[data-menu]');
    var dernier = null;
    var fond = $$('.main, .barre, .onglets');
    function ouvert() { return cote.classList.contains('ouvert'); }
    function ouvrir(source) {
      dernier = source;
      cote.classList.add('ouvert'); voile.classList.add('ouvert'); racine.classList.add('fige');
      cote.setAttribute('role', 'dialog'); cote.setAttribute('aria-modal', 'true');
      boutons.forEach(function (b) { b.setAttribute('aria-expanded', 'true'); });
      fond.forEach(function (n) { n.setAttribute('inert', ''); });
      var f = $('[data-menu-fermer]', cote);
      if (f) f.focus();
    }
    function fermer(sansFocus) {
      if (!ouvert()) return;
      cote.classList.remove('ouvert'); voile.classList.remove('ouvert'); racine.classList.remove('fige');
      cote.removeAttribute('role'); cote.removeAttribute('aria-modal');
      boutons.forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      fond.forEach(function (n) { n.removeAttribute('inert'); });
      if (dernier && sansFocus !== true) dernier.focus();
    }
    boutons.forEach(function (b) {
      b.setAttribute('role', 'button'); b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'menu');
      b.addEventListener('click', function (e) { if (!etroit.matches) return; e.preventDefault(); if (ouvert()) fermer(); else ouvrir(b); });
      b.addEventListener('keydown', function (e) { if (e.key === ' ') { e.preventDefault(); b.click(); } });
    });
    $$('[data-menu-fermer]').forEach(function (b) { b.addEventListener('click', function () { fermer(); }); });
    d.addEventListener('keydown', function (e) {
      if (!ouvert()) return;
      if (e.key === 'Escape') { fermer(); return; }
      if (e.key !== 'Tab') return;
      var f = $$('a[href], button:not([disabled])', cote).filter(function (n) { return n.offsetParent !== null; });
      if (!f.length) return;
      if (e.shiftKey && d.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    });
    var surChangement = function () { fermer(true); };
    if (etroit.addEventListener) etroit.addEventListener('change', surChangement); else if (etroit.addListener) etroit.addListener(surChangement);
  })();

  /* ---------- Interrupteur avant / après la mise en ligne ---------- */
  (function () {
    var b = $('[data-bascule]');
    if (!b) return;
    var apres = phase === 'apres';
    b.classList.remove('actif');
    b.setAttribute('role', 'switch');
    b.setAttribute('aria-checked', apres ? 'true' : 'false');
    b.setAttribute('href', apres ? 'index.html' : 'boutique.html');
    function basculer(e) {
      e.preventDefault();
      var vers = !apres;
      b.setAttribute('aria-checked', vers ? 'true' : 'false');
      etat.phase = vers ? 'apres' : 'avant';
      garder();
      setTimeout(function () { location.href = vers ? 'boutique.html' : 'index.html'; }, calme ? 0 : 280);
    }
    b.addEventListener('click', basculer);
    b.addEventListener('keydown', function (e) { if (e.key === ' ') basculer(e); });
  })();

  $$('[data-reset]').forEach(function (b) {
    b.setAttribute('aria-label', 'Recommencer la démonstration depuis le début');
    b.addEventListener('click', function () {
      try { sessionStorage.removeItem(CLE); } catch (e) { /* rien à effacer */ }
      location.href = 'index.html';
    });
  });

  /* Retour arrière du navigateur : on recharge pour refléter l'état à jour. */
  window.addEventListener('pageshow', function (e) { if (e.persisted) location.reload(); });

  /* ---------- Connexion (simulée) ---------- */
  (function () {
    var form = $('[data-connexion]');
    if (!form) return;
    var champ = $('#mail'), erreur = $('#mail-erreur');
    var e1 = $('[data-etape-connexion="1"]'), e2 = $('[data-etape-connexion="2"]');
    function valide(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = champ.value.trim();
      if (!valide(v)) {
        erreur.hidden = false;
        champ.setAttribute('aria-invalid', 'true');
        champ.setAttribute('aria-describedby', 'mail-erreur');
        champ.focus();
        return;
      }
      $('[data-mail-saisi]').textContent = v;
      e1.hidden = true; e2.hidden = false;
      $('[data-boite-titre]').focus();
    });
    champ.addEventListener('input', function () {
      if (erreur.hidden) return;
      if (valide(champ.value.trim())) { erreur.hidden = true; champ.removeAttribute('aria-invalid'); champ.setAttribute('aria-describedby', 'mail-aide'); }
    });
    $('[data-autre-adresse]').addEventListener('click', function () { e2.hidden = true; e1.hidden = false; champ.focus(); champ.select(); });
    /* On entre toujours dans la démonstration par le projet en cours. */
    $$('[data-entrer]').forEach(function (a) { a.addEventListener('click', function () { etat.phase = 'avant'; garder(); }); });
  })();

  /* ---------- Avancement ---------- */
  function majAvancement() {
    if (page !== 'avancement') return;
    var m = maquette();
    var valide = m.etat === 'validee', envoyee = m.etat === 'envoyee';
    var cases = $$('[data-tache]');
    cases.forEach(function (c) { c.checked = !!etat.taches[c.getAttribute('data-tache')]; });
    var restantes = cases.filter(function (c) { return !c.checked; }).length;
    texte('[data-compte]', restantes ? restantes + NB + (restantes > 1 ? 'actions' : 'action') : 'Rien à faire');
    var fin = $('[data-taches-fin]');
    if (fin) fin.hidden = restantes > 0;
    var tour = $('[data-tour]');
    if (tour) { tour.textContent = restantes ? 'Prochaine action de votre côté' : 'Prochaine action de mon côté'; tour.classList.toggle('moi', !restantes); }

    texte('[data-etape-lib]', 'Étape' + NB + (valide ? 4 : 3) + NB + 'sur' + NB + '6');
    texte('[data-etape-nom]', valide ? 'Intégration Shopify' : 'Design');
    texte('[data-resume]', valide
      ? 'Toutes les maquettes ont votre accord. J’intègre la fiche produit cette semaine, et nous testons ensemble à partir du lundi' + NB + '14.'
      : envoyee
        ? 'L’accueil est validé et déjà intégré. J’ai bien reçu vos remarques sur la fiche produit' + NB + ': je vous rends la version' + NB + '2 sous 48' + NB + 'h ouvrées.'
        : 'L’accueil est validé et déjà intégré. Il reste la maquette de la fiche produit' + NB + ': je la code dès que j’ai votre accord.');

    var f3 = $('[data-frise="3"]'), f4 = $('[data-frise="4"]');
    if (f3 && f4) {
      f3.className = valide ? 'fait' : 'cours';
      f4.className = valide ? 'cours' : 'debut';
      if (valide) { f3.removeAttribute('aria-current'); f4.setAttribute('aria-current', 'step'); }
      else { f4.removeAttribute('aria-current'); f3.setAttribute('aria-current', 'step'); }
      $('.quand', f3).textContent = valide ? 'Fait le 7' + NB + 'déc.' : (envoyee ? 'Version' + NB + '2 à venir' : 'En cours');
      $('.quand', f4).textContent = valide ? 'En cours' : 'Commencée';
    }
    var c3 = $('[data-chip="3"]'), c4 = $('[data-chip="4"]');
    if (c3 && c4) {
      c3.className = 'chip ' + (valide ? 'fait' : 'action'); c3.textContent = valide ? 'Fait' : 'En cours';
      c4.className = 'chip ' + (valide ? 'action' : 'venir'); c4.textContent = valide ? 'En cours' : 'Commencée';
    }
    texte('[data-ici="3"]', valide
      ? 'Accueil validé le jeudi 3' + NB + 'décembre, fiche produit validée le lundi' + NB + '7. Toutes les maquettes ont votre accord.'
      : 'Accueil déposé le 30' + NB + 'novembre, retouché une fois, validé le jeudi 3' + NB + 'décembre. Fiche produit déposée le vendredi' + NB + '4' + NB + ': elle attend votre accord, avant le mercredi' + NB + '9.');
    var fiche = $('[data-apercu-fiche]');
    if (fiche) { fiche.className = valide ? 'encours' : ''; fiche.textContent = valide ? 'Fiche produit' : 'Fiche produit, après votre accord'; }

    /* Prochain rendez-vous : le point d'étape du 10, ou l'appel réservé s'il arrive avant. */
    var r = etat.rdv && etat.rdv.ph === 'avant' ? etat.rdv : null;
    var bloc = $('[data-rdv]');
    if (bloc) {
      var ancien = $('[data-rdv-autre]');
      if (ancien) ancien.remove();
      if (r) {
        var avant = (r.d + 'T' + r.h) < '2026-12-10T09:30';
        var x = date(r.d);
        var phrase = majuscule(jourLong(r.d)) + ' à ' + heure(r.h) + ', 30' + NB + 'min en visio';
        if (avant) {
          texte('[data-rdv-j]', JOURS_C[x.getDay()]); texte('[data-rdv-n]', String(x.getDate())); texte('[data-rdv-m]', MOIS_C[x.getMonth()]);
          texte('[data-rdv-t]', 'Appel avec Maxence'); texte('[data-rdv-h]', phrase); texte('[data-rdv-s]', 'Sujet' + NB + ': ' + r.sujet.toLowerCase() + '.');
          var apresLui = el('p', 'note', 'Puis le point d’étape, jeudi 10' + NB + 'décembre à 9' + NB + 'h' + NB + '30.');
          apresLui.setAttribute('data-rdv-autre', '');
          bloc.parentNode.insertBefore(apresLui, bloc.nextSibling);
        } else {
          var aussi = el('p', 'note', 'Et aussi' + NB + ': ' + jourLong(r.d) + ' à ' + heure(r.h) + ', l’appel que vous avez réservé.');
          aussi.setAttribute('data-rdv-autre', '');
          bloc.parentNode.insertBefore(aussi, bloc.nextSibling);
        }
      }
    }
  }
  $$('[data-tache]').forEach(function (c) {
    c.addEventListener('change', function () {
      var cle = c.getAttribute('data-tache');
      etat.taches[cle] = c.checked;
      /* Cocher « Valider la maquette » vaut validation : l'étape avance, comme depuis la page Maquettes. */
      if (cle === 'maquette') {
        var m = maquette();
        if (c.checked && m.etat !== 'validee') { m.etat = 'validee'; toast('Maquette validée. Je commence à coder la fiche produit.'); }
        else if (!c.checked && m.etat === 'validee') { m.etat = 'a-valider'; m.pins.forEach(function (p) { p.etat = 'brouillon'; }); }
      }
      garder();
      majNavigation();
      majAvancement();
    });
  });

  /* ---------- Maquettes : onglets, remarques posées sur l'image, validation ---------- */
  (function () {
    var zone = $('#maq-produit');
    if (!zone || phase === 'apres') return;
    var panneaux = $$('.maq');
    var onglets = $$('.maq-onglet');

    function choisir(i, focus) {
      onglets.forEach(function (o, j) {
        o.setAttribute('aria-selected', j === i ? 'true' : 'false');
        o.tabIndex = j === i ? 0 : -1;
        d.getElementById(o.getAttribute('aria-controls')).hidden = j !== i;
      });
      if (focus) onglets[i].focus();
    }
    onglets.forEach(function (o, i) {
      o.addEventListener('click', function () { choisir(i); });
      o.addEventListener('keydown', function (e) {
        var n = onglets.length, vers = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') vers = (i + 1) % n;
        else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') vers = (i + n - 1) % n;
        else if (e.key === 'Home') vers = 0;
        else if (e.key === 'End') vers = n - 1;
        if (vers !== null) { e.preventDefault(); choisir(vers, true); }
      });
    });
    panneaux.forEach(function (p) { p.setAttribute('role', 'tabpanel'); });
    choisir(0);

    /* Survol ou focus d'une épingle : la remarque correspondante s'éclaire, et inversement. */
    panneaux.forEach(function (p) {
      function eclairer(id) {
        $$('.vif', p).forEach(function (n) { n.classList.remove('vif'); });
        if (id) $$('[data-pin="' + id + '"]', p).forEach(function (n) { n.classList.add('vif'); });
      }
      ['mouseover', 'focusin'].forEach(function (ev) {
        p.addEventListener(ev, function (e) { var c = e.target.closest && e.target.closest('[data-pin]'); eclairer(c ? c.getAttribute('data-pin') : null); });
      });
      p.addEventListener('mouseleave', function () { eclairer(null); });
      p.addEventListener('click', function (e) {
        var pin = e.target.closest && e.target.closest('.epingle[data-pin]');
        if (!pin) return;
        var li = $('.rq li[data-pin="' + pin.getAttribute('data-pin') + '"]', p);
        if (li) { eclairer(pin.getAttribute('data-pin')); li.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' }); }
      });
    });

    var m = maquette();
    var toile = $('[data-toile]', zone), liste = $('[data-rq]', zone), form = $('[data-compose]', zone), champ = $('#rq-texte');
    var actions = $('[data-actions]', zone), bValider = $('[data-valider]', zone), bEnvoyer = $('[data-envoyer]', zone);
    var aide = $('[data-aide]', zone), libre = $('[data-libre-zone]', zone), histo = $('[data-histo]');
    var projet = null;      // remarque en cours de saisie : { x, y } ou { libre: true }
    var neuves = {};        // remarques à animer à leur premier affichage
    var SEMEES = 1;         // la remarque d'exemple, déjà dans la page

    function aEnvoyer() { return m.pins.filter(function (p) { return p.etat === 'brouillon'; }).length; }

    function rendre() {
      $$('[data-dyn]', zone).forEach(function (n) { n.remove(); });
      if (histo) $$('[data-dyn]', histo).forEach(function (n) { n.remove(); });

      m.pins.forEach(function (p, i) {
        var num = i + 1 + SEMEES, id = 'u' + i;
        if (p.x != null) {
          var b = el('button', 'epingle' + (neuves[id] ? ' pose' : ''), String(num));
          b.type = 'button';
          b.setAttribute('data-pin', id); b.setAttribute('data-dyn', ''); b.setAttribute('aria-label', 'Remarque ' + num);
          b.style.left = p.x + '%'; b.style.top = p.y + '%';
          toile.appendChild(b);
        }
        var li = el('li', (p.x == null ? 'libre' : '') + (neuves[id] ? ' entre' : ''));
        li.setAttribute('data-pin', id); li.setAttribute('data-dyn', '');
        var n = el('span', 'n', String(num)); n.setAttribute('aria-hidden', 'true');
        var bloc = el('div');
        bloc.appendChild(el('p', 't', p.t));
        var meta = el('p', 'meta');
        meta.appendChild(el('span', '', 'Vous · aujourd’hui' + (p.x == null ? ' · remarque générale' : '')));
        if (p.etat === 'brouillon') {
          meta.appendChild(el('span', 'chip action', 'À envoyer'));
          if (m.etat === 'a-valider') {
            var s = el('button', 'discret', 'Supprimer');
            s.type = 'button'; s.setAttribute('aria-label', 'Supprimer la remarque ' + num);
            s.addEventListener('click', function () { m.pins.splice(i, 1); garder(); rendre(); });
            meta.appendChild(s);
          }
        } else {
          meta.appendChild(el('span', 'chip venir', 'Envoyée'));
        }
        bloc.appendChild(meta); li.appendChild(n); li.appendChild(bloc);
        liste.appendChild(li);
      });
      neuves = {};

      if (projet && projet.x != null) {
        var e = el('span', 'epingle attente', String(m.pins.length + 1 + SEMEES));
        e.setAttribute('data-dyn', ''); e.setAttribute('aria-hidden', 'true');
        e.style.left = projet.x + '%'; e.style.top = projet.y + '%';
        toile.appendChild(e);
      }

      texte('[data-rq-n]', String(SEMEES + m.pins.length), zone);
      var n = aEnvoyer(), ouverte = m.etat === 'a-valider';
      toile.classList.toggle('ouverte', ouverte);
      aide.hidden = !ouverte; libre.hidden = !ouverte || !!projet; actions.hidden = !ouverte;
      bEnvoyer.disabled = !n;
      bEnvoyer.textContent = 'Envoyer mes remarques' + (n ? ' (' + n + ')' : '');

      var libelle = { 'a-valider': ['action', 'À valider'], 'validee': ['fait', 'Validée'], 'envoyee': ['venir', 'Remarques envoyées'] }[m.etat];
      $$('[data-maq-chip="produit"]').forEach(function (c) { c.className = 'chip ' + libelle[0]; c.textContent = libelle[1]; });

      if (!ouverte) {
        var bilan = el('div', 'maq-etat');
        bilan.setAttribute('data-dyn', '');
        bilan.appendChild(icone(m.etat === 'validee' ? 'check' : 'clock'));
        var txt = el('span');
        txt.appendChild(el('b', '', m.etat === 'validee' ? 'Validée par vous aujourd’hui, lundi 7' + NB + 'décembre.' : 'Remarques envoyées aujourd’hui.'));
        txt.appendChild(d.createTextNode(m.etat === 'validee'
          ? 'Je commence à coder la fiche produit. Elle sera visible sur le lien de prévisualisation jeudi. '
          : 'Je vous rends la version' + NB + '2 sous 48' + NB + 'h ouvrées. Vous pourrez alors la valider ici. '));
        var annuler = el('button', 'discret', 'Annuler');
        annuler.type = 'button';
        annuler.addEventListener('click', function () {
          m.etat = 'a-valider';
          m.pins.forEach(function (p) { p.etat = 'brouillon'; });
          etat.taches.maquette = false;
          garder(); rendre(); bValider.focus();
        });
        txt.appendChild(annuler);
        bilan.appendChild(txt);
        actions.parentNode.insertBefore(bilan, actions);
      }

      /* Compteur d'allers-retours et historique */
      var pris = m.etat === 'envoyee' ? 2 : 1;
      texte('[data-ar-n]', String(pris));
      $$('[data-ar-2]').forEach(function (i) { i.classList.toggle('pris', pris === 2); });
      if (histo && m.etat !== 'a-valider') {
        var h = el('li', 'entre');
        h.setAttribute('data-dyn', '');
        var t = el('time', '', 'aujourd’hui'); t.setAttribute('datetime', '2026-12-07');
        h.appendChild(t);
        h.appendChild(el('span', '', m.etat === 'validee'
          ? 'Vous validez la fiche produit. Toutes les maquettes ont votre accord.'
          : 'Vos remarques sur la fiche produit. Deuxième aller-retour sur 2.'));
        histo.insertBefore(h, histo.firstChild);
      }
      majNavigation();
    }

    function ouvrirSaisie(p) {
      projet = p;
      form.hidden = false;
      texte('[data-compose-n]', p.libre ? '+' : String(m.pins.length + 1 + SEMEES), form);
      texte('[data-compose-l]', p.libre ? 'Votre remarque générale' : 'Votre remarque', form);
      rendre();
      champ.focus({ preventScroll: true });
      var r = form.getBoundingClientRect();
      if (r.bottom > window.innerHeight || r.top < 60) form.scrollIntoView({ block: 'center', behavior: calme ? 'auto' : 'smooth' });
    }
    function fermerSaisie() { projet = null; form.hidden = true; champ.value = ''; champ.removeAttribute('aria-invalid'); rendre(); }

    toile.addEventListener('click', function (e) {
      if (m.etat !== 'a-valider' || (e.target.closest && e.target.closest('.epingle'))) return;
      var r = toile.getBoundingClientRect();
      var x = Math.round((e.clientX - r.left) / r.width * 1000) / 10;
      var y = Math.round((e.clientY - r.top) / r.height * 1000) / 10;
      ouvrirSaisie({ x: Math.min(98, Math.max(2, x)), y: Math.min(98, Math.max(2, y)) });
    });
    $('[data-libre]', zone).addEventListener('click', function () { ouvrirSaisie({ libre: true }); });
    $('[data-compose-annuler]', zone).addEventListener('click', function () { fermerSaisie(); });
    form.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { e.preventDefault(); fermerSaisie(); }
      if (e.key === 'Enter' && !e.shiftKey && e.target === champ) { e.preventDefault(); ajouter(); }
    });
    form.addEventListener('submit', function (e) { e.preventDefault(); ajouter(); });
    function ajouter() {
      var t = champ.value.trim();
      if (!t) { champ.setAttribute('aria-invalid', 'true'); champ.focus(); return; }
      var p = { t: t.slice(0, 400), etat: 'brouillon' };
      if (projet && projet.x != null) { p.x = projet.x; p.y = projet.y; }
      m.pins.push(p);
      neuves['u' + (m.pins.length - 1)] = true;
      garder();
      fermerSaisie();
      bEnvoyer.focus({ preventScroll: true });
    }

    function retirerAlerte() { var a = $('[data-alerte]', zone); if (a) a.remove(); }
    function valider() {
      retirerAlerte();
      m.etat = 'validee';
      etat.taches.maquette = true;
      garder(); rendre();
      toast('Maquette validée. Je commence à coder la fiche produit.');
    }
    function envoyer() {
      retirerAlerte();
      m.pins.forEach(function (p) { p.etat = 'envoyee'; });
      m.etat = 'envoyee';
      garder(); rendre();
      toast('Remarques envoyées. Démonstration\u00a0: rien n’est réellement transmis.');
    }
    bValider.addEventListener('click', function () {
      var n = aEnvoyer();
      if (!n) { valider(); return; }
      retirerAlerte();
      var a = el('div', 'alerte');
      a.setAttribute('data-alerte', ''); a.setAttribute('role', 'alert');
      a.appendChild(el('p', '', 'Vous avez ' + n + NB + (n > 1 ? 'remarques' : 'remarque') + ' en attente. Valider maintenant, c’est accepter la maquette telle quelle.'));
      var choix = el('div');
      var b1 = el('button', 'btn btn-ink btn-s', 'Envoyer mes remarques'); b1.type = 'button'; b1.addEventListener('click', envoyer);
      var b2 = el('button', 'btn btn-s', 'Valider telle quelle'); b2.type = 'button';
      b2.addEventListener('click', function () { m.pins = m.pins.filter(function (p) { return p.etat !== 'brouillon'; }); valider(); });
      choix.appendChild(b1); choix.appendChild(b2); a.appendChild(choix);
      actions.insertBefore(a, actions.firstChild);
      b1.focus();
    });
    bEnvoyer.addEventListener('click', envoyer);

    rendre();
  })();

  /* ---------- Demandes de retouche (après la mise en ligne) ---------- */
  (function () {
    var form = $('[data-demande]'), liste = $('[data-demandes]');
    if (!form || !liste) return;
    var champ = $('#d-texte'), erreur = $('#d-erreur');
    function ligne(dm, neuve) {
      var li = el('li', 'demande' + (neuve ? ' entre' : ''));
      li.appendChild(el('h3', '', dm.t));
      li.appendChild(el('p', '', (neuve ? 'Reçue à l’instant' : 'Reçue aujourd’hui') + ' · ' + dm.page + ' · ' + (dm.type === 'Support' ? 'Support, sans décompte' : 'Accompagnement, je vous donne le temps avant de commencer')));
      li.appendChild(el('span', 'chip action', 'Reçue'));
      liste.insertBefore(li, liste.firstChild);
    }
    etat.demandes.forEach(function (dm) { ligne(dm, false); });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var t = champ.value.trim();
      if (!t) { erreur.hidden = false; champ.setAttribute('aria-invalid', 'true'); champ.focus(); return; }
      erreur.hidden = true; champ.removeAttribute('aria-invalid');
      var dm = { t: t.slice(0, 300), page: $('#d-page').value, type: ($('input[name="d-type"]:checked', form) || {}).value || 'Support' };
      etat.demandes.push(dm); garder();
      ligne(dm, true);
      champ.value = '';
      toast('Demande ajoutée. Démonstration\u00a0: rien n’est réellement envoyé.');
    });
  })();

  /* ---------- Contenus : dépôt de fichiers simulé ---------- */
  (function () {
    var zones = $$('[data-contenu]');
    if (!zones.length) return;
    var neufs = {};
    function taille(o) {
      if (o >= 1048576) return (Math.round(o / 104857.6) / 10).toString().replace('.', ',') + NB + 'Mo';
      return Math.max(1, Math.round(o / 1024)) + NB + 'Ko';
    }
    function rendre() {
      zones.forEach(function (z) {
        var k = z.getAttribute('data-contenu'), L = etat.fichiers[k] || [], liste = $('[data-fichiers]', z);
        liste.textContent = '';
        L.forEach(function (f, i) {
          var li = el('li', 'fichier' + (neufs[k + i] ? ' entre' : ''));
          li.appendChild(icone('file'));
          li.appendChild(el('b', '', f.n));
          li.appendChild(el('span', '', taille(f.s) + ' · déposé aujourd’hui'));
          var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', 'Retirer ' + f.n); b.appendChild(icone('close', 'ic-s'));
          b.addEventListener('click', function () { L.splice(i, 1); if (k === 'coffrets' && !L.length) etat.taches.photos = false; garder(); rendre(); });
          li.appendChild(b);
          liste.appendChild(li);
        });
        var chip = $('[data-chip]', z);
        if (chip) {
          if (!chip.hasAttribute('data-depart')) chip.setAttribute('data-depart', chip.textContent);
          chip.className = 'chip ' + (L.length ? 'fait' : 'action');
          chip.textContent = L.length ? 'Déposé aujourd’hui' : chip.getAttribute('data-depart');
          z.classList.toggle('attendu', !L.length);
        }
      });
      neufs = {};
      var manque = ['coffrets', 'mentions'].filter(function (k) { return !(etat.fichiers[k] || []).length; });
      var recus = 6 - manque.length;
      texte('[data-recus]', String(recus));
      texte('[data-recus-txt]', manque.length === 2 ? 'contenus reçus. Il manque les photos des coffrets et les mentions légales.'
        : manque.length === 1 ? 'contenus reçus. Il manque encore ' + (manque[0] === 'coffrets' ? 'les photos des coffrets.' : 'les mentions légales.')
          : 'contenus reçus. J’ai tout ce qu’il me faut, merci.');
      var barre = $('[data-recus-barre]');
      if (barre) barre.className = recus === 6 ? 'w-100' : recus === 5 ? 'w-83' : 'w-67';
      majNavigation();
    }
    function ajouter(k, fichiers) {
      var L = etat.fichiers[k] || (etat.fichiers[k] = []);
      var avant = L.length;
      Array.prototype.slice.call(fichiers, 0, 12).forEach(function (f) { if (L.length < 20) { neufs[k + L.length] = true; L.push({ n: f.name, s: f.size }); } });
      var n = L.length - avant;
      if (!n) return;
      if (k === 'coffrets') etat.taches.photos = true;
      garder(); rendre();
      toast((n > 1 ? n + ' fichiers ajoutés' : 'Fichier ajouté') + '. Démonstration\u00a0: rien ne quitte votre appareil.');
    }
    ['dragover', 'drop'].forEach(function (ev) { window.addEventListener(ev, function (e) { e.preventDefault(); }); });
    zones.forEach(function (z) {
      var k = z.getAttribute('data-contenu'), depot = $('[data-depot]', z), input = $('input[type="file"]', z), niveau = 0;
      function survol(oui) { depot.classList.toggle('survol', oui); z.classList.toggle('survol', oui); }
      input.addEventListener('change', function () { if (input.files && input.files.length) ajouter(k, input.files); input.value = ''; });
      z.addEventListener('dragenter', function (e) { e.preventDefault(); niveau++; survol(true); });
      z.addEventListener('dragleave', function () { niveau = Math.max(0, niveau - 1); if (!niveau) survol(false); });
      z.addEventListener('drop', function (e) {
        e.preventDefault(); niveau = 0; survol(false);
        if (e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files.length) ajouter(k, e.dataTransfer.files);
      });
    });
    rendre();
  })();

  /* ---------- Messages ---------- */
  (function () {
    var fil = $('[data-msgs]'), form = $('[data-ecrire]');
    if (!fil || !form) return;
    if (etat.lu) $$('[data-neuf-t]').forEach(function (n) { n.remove(); });
    else { etat.lu = true; garder(); }
    var champ = $('#m-texte'), sujet = $('#m-sujet');
    $$('option', sujet).forEach(function (o) { if (o.classList.contains(phase === 'apres' ? 'avant' : 'apres')) o.remove(); });
    if (phase === 'avant' && etapeCourante() === 4) $$('option', sujet)[0].remove();
    sujet.selectedIndex = 0;
    var dernierJalon = '';
    $$('.jalon', fil).forEach(function (j) { if (j.offsetParent !== null) dernierJalon = j.textContent.replace(/ /g, ' '); });
    function afficher(msg, neuf) {
      if (msg.sujet !== dernierJalon && msg.sujet !== 'Autre sujet') { fil.appendChild(el('p', 'jalon', msg.sujet)); dernierJalon = msg.sujet; }
      var m = el('div', 'msg moi' + (neuf ? ' entre' : '')), b = el('div');
      b.appendChild(el('p', 'bulle', msg.t));
      var meta = el('p', 'msg-meta');
      meta.appendChild(el('b', '', 'Vous'));
      meta.appendChild(el('span', '', neuf ? 'à l’instant' : 'aujourd’hui'));
      meta.appendChild(el('span', '', '· Maxence répond sous 48' + NB + 'h ouvrées'));
      b.appendChild(meta); m.appendChild(b); fil.appendChild(m);
      if (neuf) m.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
    }
    etat.messages.filter(function (m) { return m.ph === phase; }).forEach(function (m) { afficher(m, false); });
    function ajuster() { champ.style.height = 'auto'; champ.style.height = Math.min(260, champ.scrollHeight) + 'px'; }
    champ.addEventListener('input', ajuster);
    function envoyer() {
      var t = champ.value.trim();
      if (!t) { champ.focus(); return; }
      var msg = { t: t.slice(0, 1200), sujet: sujet.value, ph: phase };
      etat.messages.push(msg); garder();
      afficher(msg, true);
      champ.value = ''; ajuster(); champ.focus({ preventScroll: true });
    }
    form.addEventListener('submit', function (e) { e.preventDefault(); envoyer(); });
    champ.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter' || e.shiftKey || e.isComposing) return;
      if (e.ctrlKey || e.metaKey || window.matchMedia('(hover: hover) and (pointer: fine)').matches) { e.preventDefault(); envoyer(); }
    });
  })();

  /* ---------- Rendez-vous : choix d'un créneau ---------- */
  (function () {
    var zone = $('[data-appel]');
    if (!zone) return;
    var grille = $('[data-grille]', zone), jours = $('[data-jours]', zone), titre = $('[data-semaine]', zone);
    var bPrec = $('[data-prec]', zone), bSuiv = $('[data-suiv]', zone), pied = $('[data-choix]', zone);
    var form = $('[data-confirmer]', zone), bConf = $('[data-confirmer-b]', zone), sujet = $('#a-sujet');
    var bloc = $('[data-creneaux]', zone), carte = $('[data-confirme]', zone);
    var apres = phase === 'apres';
    var lundis = apres ? ['2026-12-28', '2027-01-04'] : ['2026-12-07', '2026-12-14'];
    var aujourdhui = apres ? '2026-12-28' : '2026-12-07';
    var feries = { '2027-01-01': 'Jour de l’an' };
    var mien = apres ? null : { d: '2026-12-10', h: '09:30' };
    var si = 0, ji = 1, choix = null;
    var PIED = pied.innerHTML;

    $$('option', sujet).forEach(function (o) { if (o.classList.contains(apres ? 'avant' : 'apres')) o.remove(); });
    sujet.selectedIndex = 0;

    function heures(jour) { return jour === 6 ? ['10:00', '10:30', '11:00', '11:30'] : ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30']; }
    /* Créneaux déjà pris : tirage fixe, pour que la démonstration soit la même à chaque visite. */
    function pris(iso, h) { var s = iso + h, n = 7; for (var i = 0; i < s.length; i++) n = (n * 31 + s.charCodeAt(i)) % 9973; return n % 10 < 4; }

    function rendre() {
      var lundi = date(lundis[si]);
      var samedi = new Date(lundi); samedi.setDate(lundi.getDate() + 5);
      titre.textContent = 'Semaine du ' + quantieme(lundi) + (lundi.getMonth() !== samedi.getMonth() ? NB + MOIS[lundi.getMonth()] : '') + ' au ' + quantieme(samedi) + NB + MOIS[samedi.getMonth()];
      bPrec.disabled = si === 0; bSuiv.disabled = si === lundis.length - 1;
      grille.textContent = ''; jours.textContent = '';
      for (var i = 0; i < 6; i++) (function (i) {
        var x = new Date(lundi); x.setDate(lundi.getDate() + i);
        var iso = enIso(x), nom = JOURS_C[x.getDay()];
        var o = el('button', 'cr-jour'); o.type = 'button'; o.id = 'cr-o-' + i;
        o.setAttribute('role', 'tab'); o.setAttribute('aria-selected', i === ji ? 'true' : 'false'); o.setAttribute('aria-controls', 'cr-c-' + i);
        o.setAttribute('aria-label', majuscule(jourLong(iso)));
        o.tabIndex = i === ji ? 0 : -1;
        o.appendChild(d.createTextNode(nom)); o.appendChild(el('b', '', String(x.getDate())));
        o.addEventListener('click', function () { ji = i; rendre(); var b = $('#cr-o-' + i); if (b) b.focus(); });
        o.addEventListener('keydown', function (e) {
          var vers = e.key === 'ArrowRight' ? (i + 1) % 6 : e.key === 'ArrowLeft' ? (i + 5) % 6 : null;
          if (vers === null) return;
          e.preventDefault(); ji = vers; rendre(); var b = $('#cr-o-' + vers); if (b) b.focus();
        });
        jours.appendChild(o);

        var col = el('div', 'cr-col' + (i === ji ? ' choisi' : '')); col.id = 'cr-c-' + i;
        var h3 = el('h3'); h3.appendChild(d.createTextNode(nom + ' ')); h3.appendChild(el('b', '', quantieme(x) + (i === 0 || x.getDate() === 1 ? NB + MOIS_C[x.getMonth()] : '')));
        col.appendChild(h3);
        if (feries[iso]) { col.appendChild(el('p', 'cr-info', feries[iso] + '\u00a0: pas d’appel.')); grille.appendChild(col); return; }
        if (iso === aujourdhui) col.appendChild(el('p', 'cr-info', 'Aujourd’hui\u00a0: complet.'));
        var ul = el('ul');
        heures(x.getDay()).forEach(function (h) {
          var li = el('li'), b = el('button', 'slot', heure(h));
          b.type = 'button';
          var estMien = mien && mien.d === iso && mien.h === h;
          if (estMien) { b.classList.add('mien'); b.disabled = true; b.setAttribute('aria-label', heure(h) + ', votre point d’étape'); }
          else if (iso === aujourdhui || pris(iso, h)) { b.disabled = true; b.setAttribute('aria-label', heure(h) + ', déjà pris'); }
          else {
            b.setAttribute('aria-label', majuscule(jourLong(iso)) + ' à ' + heure(h));
            b.setAttribute('aria-pressed', choix && choix.d === iso && choix.h === h ? 'true' : 'false');
            b.addEventListener('click', function () {
              choix = { d: iso, h: h };
              $$('.slot[aria-pressed="true"]', grille).forEach(function (s) { s.setAttribute('aria-pressed', 'false'); });
              b.setAttribute('aria-pressed', 'true');
              majPied();
            });
          }
          li.appendChild(b); ul.appendChild(li);
        });
        col.appendChild(ul);
        grille.appendChild(col);
      })(i);
      majPied();
    }
    function majPied() {
      if (!choix) { pied.innerHTML = PIED; bConf.disabled = true; return; }
      pied.textContent = majuscule(jourLong(choix.d)) + ' à ' + heure(choix.h);
      pied.appendChild(el('small', '', '30' + NB + 'min en visio avec Maxence'));
      bConf.disabled = false;
    }
    function confirmer() {
      var r = etat.rdv;
      bloc.hidden = true; carte.hidden = false;
      $('[data-confirme-t]', carte).textContent = majuscule(jourLong(r.d)) + ' à ' + heure(r.h) + ', 30' + NB + 'min en visio. Sujet' + NB + ': ' + r.sujet.toLowerCase() + '. Vous recevez le lien de visio par e-mail la veille.';
    }
    bPrec.addEventListener('click', function () { if (si > 0) { si--; ji = 0; rendre(); } });
    bSuiv.addEventListener('click', function () { if (si < lundis.length - 1) { si++; ji = 0; rendre(); } });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!choix) return;
      etat.rdv = { d: choix.d, h: choix.h, sujet: sujet.value, ph: phase };
      garder(); confirmer();
      carte.focus({ preventScroll: true });
      carte.scrollIntoView({ block: 'nearest', behavior: calme ? 'auto' : 'smooth' });
    });
    $('[data-changer]', zone).addEventListener('click', function () {
      etat.rdv = null; choix = null; garder();
      carte.hidden = true; bloc.hidden = false; rendre();
      titre.setAttribute('tabindex', '-1'); titre.focus({ preventScroll: true });
    });
    rendre();
    if (etat.rdv && etat.rdv.ph === phase) confirmer();
  })();

  /* ---------- Copier (lien de parrainage, brouillon d'avis) ---------- */
  $$('[data-copier]').forEach(function (b) {
    b.addEventListener('click', function () {
      var source = d.getElementById(b.getAttribute('data-copier'));
      var libelle = $('span', b), depart = libelle.textContent;
      function fait() { libelle.textContent = b.getAttribute('data-copie-ok'); setTimeout(function () { libelle.textContent = depart; }, 2000); }
      function repli() {
        source.focus(); source.select();
        try { if (d.execCommand('copy')) fait(); else toast('Le texte est sélectionné\u00a0: copiez-le avec votre clavier.'); }
        catch (e) { toast('Le texte est sélectionné\u00a0: copiez-le avec votre clavier.'); }
      }
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(source.value).then(fait, repli);
      else repli();
    });
  });

  /* ---------- Avis : trois questions, un brouillon ---------- */
  (function () {
    var zone = $('[data-assist]');
    if (!zone) return;
    var form = $('[data-assist-f]', zone), questions = $$('fieldset', form);
    var bSuite = $('[data-suite]', zone), bRetour = $('[data-retour]', zone);
    var brouillon = $('[data-brouillon]', zone), champ = $('#avis-texte');
    var pas = $$('[data-pas]', zone), pasTexte = $('[data-pas-t]', zone), barre = $('.assist-p', zone);
    var i = 0, fini = false;
    function reponses(n) { return $$('input:checked', questions[n]); }
    function rendre() {
      questions.forEach(function (q, j) { q.hidden = fini || j !== i; });
      form.hidden = fini; brouillon.hidden = !fini; barre.hidden = fini;
      pas.forEach(function (p, j) { p.classList.toggle('ok', j <= i); });
      pasTexte.textContent = 'Question' + NB + (i + 1) + NB + 'sur' + NB + '3';
      bRetour.hidden = i === 0;
      bSuite.disabled = !reponses(i).length;
      bSuite.textContent = i === 2 ? 'Préparer mon brouillon' : 'Continuer';
    }
    function composer() {
      var q1 = reponses(0)[0], q2 = reponses(1).map(function (x) { return x.value; }), q3 = reponses(2)[0];
      var refonte = questions[0].querySelectorAll('input')[2] === q1;
      return q1.value + ' J’ai confié ' + (refonte ? 'sa refonte' : 'la création de ma boutique Shopify') + ' à Maxence, de TETU Industries. '
        + 'Ce que j’ai le plus apprécié' + NB + ': ' + q2.join(', et ') + '. ' + q3.value;
    }
    form.addEventListener('change', function (e) {
      if (e.target.name === 'q2' && reponses(1).length > 2) { e.target.checked = false; toast('Deux réponses au plus\u00a0: gardez ce qui a le plus compté.'); }
      rendre();
    });
    bSuite.addEventListener('click', function () {
      if (i < 2) { i++; rendre(); var premier = $('input', questions[i]); if (premier) premier.focus(); return; }
      fini = true; champ.value = composer(); rendre(); champ.focus();
    });
    bRetour.addEventListener('click', function () { if (i > 0) { i--; rendre(); } });
    $('[data-refaire]', zone).addEventListener('click', function () { fini = false; i = 0; rendre(); var premier = $('input', questions[0]); if (premier) premier.focus(); });
    rendre();
  })();

  majNavigation();
  majAvancement();
})();
