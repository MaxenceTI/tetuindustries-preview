/* Où en êtes-vous ? (nouvelle version) : estimation en quatre questions et diagnostic en six (vingt au total).
   Tout se calcule dans la page, rien n'est envoyé. Les prix viennent de la page Offre.
   Le résumé suit vers le rendez-vous dans sessionStorage « ti-rdv » (même forme que js/essai-rendez-vous-simple.js).
   Sans ce script, les deux séries de questions restent lisibles. */
(function () {
  'use strict';
  var d = document, w = window, N = '\u00a0';
  var $ = function (s, c) { return (c || d).querySelector(s); }, $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  function garder(o) { try { w.sessionStorage.setItem('ti-rdv', JSON.stringify(o)); } catch (e) { } }
  function euros(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, N) + N + '€'; }
  function liste(t) { return t.length > 1 ? t.slice(0, -1).join(', ') + ' et ' + t[t.length - 1] : t.join(''); }
  var FL = '<svg aria-hidden="true"><use href="#fl"/></svg>', RDV = 'essai-rendez-vous-simple.html';
  function bouton(h, t) { return '<a class="bouton" href="' + h + '">' + t + FL + '</a>'; }
  /* n'écrit que si le texte change ; le grand chiffre s'anime quand sa valeur change */
  function poser(z, html) {
    var a = $('.geant', z), v = a && a.textContent; z.innerHTML = html;
    var b = $('.geant', z); if (b && b.textContent !== v) b.classList.add('maj');
  }

  /* ---------- Barre du téléphone : elle porte le résultat en cours ---------- */
  var barB = $('.barre b'), barA = $('.barre a'), bar = { estimer: null, diagnostic: null }, ici = 'estimer';
  function barre() {
    var r = bar[ici]; if (!barB) return;
    barB.textContent = r ? r.t : 'Appel gratuit'; barA.setAttribute('href', r ? r.h : RDV);
  }

  /* ---------- Les deux parcours ---------- */
  var parcs = $$('.parc'), ongs = $$('.ongs a');
  function montrer(id) {
    ici = id;
    parcs.forEach(function (s) { s.classList.toggle('on', s.id === id); });
    ongs.forEach(function (a) { if (a.hash === '#' + id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    barre();
  }
  function adresse() { var h = w.location.hash.slice(1); if (h === 'estimer' || h === 'diagnostic') montrer(h); }
  ongs.forEach(function (a) {
    a.addEventListener('click', function (e) {
      e.preventDefault(); montrer(a.hash.slice(1));
      if (w.history.replaceState) w.history.replaceState(null, '', a.hash);
    });
  });
  w.addEventListener('hashchange', adresse); adresse();

  /* ---------- Estimation ---------- */
  var est = $('#est'), estR = $('#est-r'), estL = $('#est-l'), pris = {};
  var SITUATION = {
    neuve: { offre: 'Signature', bas: 2900, haut: 2900, delai: '3' + N + 'semaines', objet: 'creation', dit: 'Une boutique neuve, dessinée pour vous.', page: ['essai-creation-simple.html', 'Comment se passe une création'] },
    refonte: { offre: 'Signature+', bas: 3500, haut: 3500, delai: '4' + N + 'semaines', objet: 'refonte', dit: 'Votre boutique actuelle reste en ligne pendant le travail.', page: ['essai-refonte-simple.html', 'Comment se passe une refonte'] },
    migration: { offre: 'Signature+', bas: 3500, haut: 3500, delai: '4' + N + 'semaines', objet: 'refonte', dit: 'Vos produits et vos clients sont repris, vos anciennes adresses redirigées.', page: ['essai-migration-simple.html', 'Ce qui passe sur Shopify'] },
    doute: { offre: 'Audit de boutique', bas: 390, haut: 390, delai: '5' + N + 'jours ouvrés après l’accès', objet: 'audit', dit: 'Un rapport écrit et 30' + N + 'minutes ensemble. Les 390' + N + '€ sont déduits si vous signez une refonte dans les 30' + N + 'jours.', page: ['essai-audit-simple.html', 'Voir ce que contient l’audit'] }
  };
  var DIT = { neuve: 'pas encore de boutique', refonte: 'une boutique Shopify à refaire', migration: 'une boutique sur une autre plateforme', doute: 'j’hésite à refaire ma boutique', petit: '20 produits ou moins', moyen: 'de 21 à 100 produits', grand: 'plus de 100 produits', logo: 'un logo', photos: 'des photos', textes: 'les textes des fiches' };
  var VENTE = { simple: 'rien de particulier', catalogue: 'un grand catalogue', surmesure: 'du sur-mesure', abo: 'des abonnements ou des lots', retrait: 'du retrait ou des créneaux', unique: 'des pièces uniques', location: 'de la location', conseil: 'du conseil avant achat' };
  var CONCEPT = { simple: ['cire-et-sel', 'Cire et Sel'], catalogue: ['ouvree', 'Ouvrée'], surmesure: ['pignon', 'Pignon'], abo: ['brulerie-nord', 'Brûlerie Nord'], retrait: ['tournette', 'Tournette'], unique: ['la-resserre', 'La Resserre'], location: ['neve', 'Névé'], conseil: ['serre-lente', 'Serre Lente'] };
  function lu(n) { return $$('[name="' + n + '"]:checked', est).map(function (i) { return i.value; }); }
  function estimer() {
    var e = lu('etat')[0], t = lu('taille')[0], deja = lu('deja'), v = lu('vente')[0];
    if (!e) {
      bar.estimer = null; barre();
      estR.innerHTML = '<p class="t3">Votre estimation</p><p class="doux">Elle s’affiche dès la première réponse.</p>'; return;
    }
    var s = SITUATION[e], opts = [], plus = 0, noms = [];
    if (e !== 'doute') {
      if (deja.indexOf('logo') < 0) opts.push(['logo', 'Logo et déclinaisons', 290]);
      if (deja.indexOf('textes') < 0) opts.push(['textes', 'Rédaction de 10' + N + 'fiches', 150]);
      if (deja.indexOf('photos') > -1) opts.push(['retouche', 'Retouche de 10' + N + 'photos', 140]);
      if (e !== 'neuve') { opts.push(['pages', 'Pages de l’ancien site, jusqu’à 10', 290]); opts.push(['avis', 'Avis de l’ancien site', 190]); }
    }
    opts.forEach(function (o) { if (pris[o[0]]) { plus += o[2]; noms.push(o[1].toLowerCase()); } });
    var prix = euros(s.bas + plus), href = RDV + '?objet=' + s.objet;
    poser(estR, '<p class="t3">' + s.offre + '</p><p class="geant">' + prix + '</p><p><b>' + s.delai + '.</b> ' + s.dit + '</p>'
      + (e !== 'doute' && t && t !== 'petit' ? '<p>Les 20' + N + 'premières fiches produits sont comprises, puis 130' + N + '€ les dix suivantes.</p>' : '')
      + (opts.length ? '<p class="opts-t">À ajouter si besoin</p><div class="opts">' + opts.map(function (o) {
        return '<label class="opt"><input type="checkbox" data-o="' + o[0] + '"' + (pris[o[0]] ? ' checked' : '') + '><span>' + o[1] + '</span><span>+' + N + euros(o[2]) + '</span></label>';
      }).join('') + '</div>' : '')
      + (v ? '<p>À essayer avant l’appel' + N + ': <a href="essai-portfolio-simple.html#' + CONCEPT[v][0] + '">' + CONCEPT[v][1] + '</a>, boutique concept.</p>' : '')
      + bouton(href, 'En parler, 30' + N + 'min gratuites') + '<a class="lien" href="' + s.page[0] + '">' + s.page[1] + '</a>'
      + '<p class="note">Estimation indicative, le devis fixe le prix. TVA non applicable, art. 293 B du CGI.</p>');
    estL.textContent = s.offre + ', ' + prix + '.';
    bar.estimer = { t: prix, h: href }; barre();
    var rep = [DIT[e]]; if (t) rep.push(DIT[t]);
    if (deja.length) rep.push('j’ai déjà ' + liste(deja.map(function (k) { return DIT[k]; })));
    if (v) rep.push('ma façon de vendre' + N + ': ' + VENTE[v]);
    garder({ de: 'est', objet: s.objet, titre: 'Votre estimation' + N + ': ' + s.offre + ', ' + prix,
      lignes: ['Estimation faite sur votre site' + N + ': ' + s.offre + ', ' + prix + '.'].concat(noms.length ? ['Options cochées' + N + ': ' + liste(noms) + '.'] : [], ['Mes réponses' + N + ': ' + rep.join(N + '; ') + '.']) });
  }
  est.addEventListener('change', estimer);
  estR.addEventListener('change', function (ev) {
    var k = ev.target.getAttribute('data-o'); if (!k) return;
    pris[k] = ev.target.checked; estimer();
    var r = $('[data-o="' + k + '"]', estR); if (r) r.focus({ preventScroll: true });
  });

  /* ---------- Diagnostic : la note porte sur les questions répondues ---------- */
  var diag = $('#diag'), diagR = $('#diag-r'), diagL = $('#diag-l'), qs = $$('.q', diag), jauge = 0;
  var PALIERS = [[88, 'Votre boutique tient la route.'], [68, 'Une bonne base, quelques points à reprendre.'], [45, 'Plusieurs points gênent l’achat.'], [0, 'Le parcours d’achat est à reprendre.']];
  function noter() {
    var pts = 0, n = 0, m = [];
    qs.forEach(function (q, i) {
      var c = $('input:checked', q); if (!c) return;
      var p = +c.getAttribute('data-p'); n++; pts += p;
      if (p < 2) m.push({ p: p, i: i, r: q.getAttribute('data-r') });
    });
    if (!n) { diagR.innerHTML = '<p class="t3">Votre note</p><p class="doux">Elle s’affiche dès la première réponse.</p>'; return; }
    var note = Math.round(pts / (n * 2) * 100), pal = PALIERS.filter(function (x) { return note >= x[0]; })[0], bas = note < 68;
    m.sort(function (a, b) { return a.p - b.p || a.i - b.i; });
    var trois = m.slice(0, 3), href = RDV + (bas ? '?objet=audit' : '');
    poser(diagR, '<p class="t3">Votre note</p><p class="geant">' + note + '<i>/100</i></p><div class="jauge" aria-hidden="true"><i style="transform:scaleX(' + jauge + ')"></i></div><p><b>' + pal[1] + '</b> ' + (n < 6 ? 'Sur ' + n + ' réponse' + (n > 1 ? 's' : '') + ' pour l’instant.' : 'Sur ' + n + ' réponses.') + '</p>'
      + (trois.length ? '<p class="opts-t">À corriger en premier</p><ol class="reco">' + trois.map(function (x) { return '<li>' + x.r + '</li>'; }).join('') + '</ol>' : '')
      + bouton(href, 'En parler, 30' + N + 'min gratuites') + (bas ? '<a class="lien" href="essai-audit-simple.html">Voir l’audit complet, 390' + N + '€</a><p class="note">TVA non applicable, art. 293 B du CGI.</p>' : ''));
    jauge = note / 100; var j = $('.jauge i', diagR); j.offsetWidth; j.style.transform = 'scaleX(' + jauge + ')';
    diagL.textContent = 'Note' + N + ': ' + note + ' sur 100. ' + pal[1];
    bar.diagnostic = { t: note + '/100', h: href }; barre();
    garder({ de: 'diag', objet: bas ? 'audit' : '', titre: 'Votre diagnostic' + N + ': ' + note + '/100',
      lignes: ['Diagnostic fait sur votre site' + N + ': ' + note + '/100, sur ' + n + ' réponse' + (n > 1 ? 's' : '') + '.'].concat(trois.length ? ['À corriger en premier' + N + ':'].concat(trois.map(function (x, i) { return (i + 1) + '. ' + x.r; })) : []) });
  }
  diag.addEventListener('change', noter);
  [est, diag].forEach(function (f) { f.addEventListener('submit', function (e) { e.preventDefault(); }); });
  /* le retour en arrière du navigateur garde les cases : on recalcule */
  if (lu('etat').length) estimer();
  if ($('input:checked', diag)) noter();
})();
