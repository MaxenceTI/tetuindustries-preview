/* =========================================================
   Essai F5 (22/12) : partager l'estimation. Chargé seulement par essai-estimation-partage.html.
   Sous le résultat, deux boutons :
   - « Envoyer le lien » : le lien rouvre la même estimation. Il ne contient que les quatre
     réponses (?e=&t=&d=&b=, déjà écrites dans l'adresse par js/v12.js), aucune donnée personnelle.
     Sur téléphone, la feuille de partage du système (Web Share API) ; sinon, le lien est copié.
   - « Imprimer ou PDF » : une feuille A4 aux couleurs du site, remplie juste avant l'impression
     (Ctrl+P compris). Le reste de la page est masqué à l'impression (essai-partage.css).
   Rien n'est envoyé, aucun service tiers.
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window;
  var out = d.querySelector('[data-est-out]'), form = d.querySelector('[data-est]');
  if (!out || !form) return;

  var ICO_LIEN = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1.2 1.2M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1.2-1.2" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  var ICO_PRINT = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true" focusable="false"><path d="M7 9V3.5h10V9M7 17H4.5A1.5 1.5 0 0 1 3 15.5v-5A1.5 1.5 0 0 1 4.5 9h15a1.5 1.5 0 0 1 1.5 1.5v5a1.5 1.5 0 0 1-1.5 1.5H17M7 14h10v6.5H7z" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/></svg>';

  /* Le bloc de partage, gardé sous le résultat même quand v12.js réécrit le panneau */
  var bloc = d.createElement('div');
  bloc.className = 'ep';
  bloc.setAttribute('data-ep', '');
  bloc.innerHTML = '<p class="ep-k">Pour en parler autour de vous</p>'
    + '<div class="ep-row">'
    + '<button type="button" class="ep-b" data-ep-lien>' + ICO_LIEN + '<span>Envoyer le lien</span></button>'
    + '<button type="button" class="ep-b" data-ep-print>' + ICO_PRINT + '<span>Imprimer ou PDF</span></button>'
    + '</div>'
    + '<p class="ep-s" data-ep-s role="status" aria-live="polite"></p>'
    + '<div class="ep-champ" data-ep-champ hidden><label class="sr-only" for="ep-url">Lien de votre estimation</label><input id="ep-url" type="text" readonly spellcheck="false"></div>'
    + '<p class="ep-fine">Le lien rouvre cette estimation. Il ne contient que vos quatre réponses&nbsp;: ni nom, ni e-&#8288;mail.</p>';
  var bLien = bloc.querySelector('[data-ep-lien]'), bPrint = bloc.querySelector('[data-ep-print]'),
    statut = bloc.querySelector('[data-ep-s]'), champ = bloc.querySelector('[data-ep-champ]'), inp = bloc.querySelector('#ep-url');

  function aUneEstimation() { return !!out.querySelector('.est-prix'); }
  function placer() {
    var ok = aUneEstimation();
    if (!ok) { if (bloc.parentNode) bloc.parentNode.removeChild(bloc); return; }
    /* juste après le bouton « Parler de mon estimation », avant les mentions */
    var go = out.querySelector('.est-go');
    if (go && go.nextSibling !== bloc) out.insertBefore(bloc, go.nextSibling);
    else if (!go && bloc.parentNode !== out) out.appendChild(bloc);
  }
  if ('MutationObserver' in w) new MutationObserver(placer).observe(out, { childList: true });
  placer();

  /* Le lien : seulement les réponses (déjà dans l'adresse), et l'ancre qui ouvre l'estimation */
  function lien() {
    var u = w.location.origin + w.location.pathname + w.location.search + '#estimer';
    return u;
  }
  function resumeCourt() {
    var o = out.querySelector('.est-offre'), p = out.querySelector('.est-prix');
    return 'Mon estimation pour une boutique Shopify' + (o ? ' : ' + o.textContent : '') + (p ? ', ' + p.textContent.replace(/\s+/g, ' ') : '') + '.';
  }
  function dire(t) { statut.textContent = ''; w.setTimeout(function () { statut.textContent = t; }, 30); }
  function montrerChamp(u) {
    inp.value = u;
    champ.hidden = false;
    inp.focus();
    inp.select();
  }
  function copier(u) {
    function repli() {
      var ok = false;
      try { montrerChamp(u); ok = d.execCommand && d.execCommand('copy'); } catch (e) { ok = false; }
      if (ok) dire('Lien copié. Collez-le dans un e-mail ou un message.');
      else dire('Copiez ce lien, puis collez-le dans un e-mail ou un message.');
    }
    if (w.navigator.clipboard && w.navigator.clipboard.writeText && w.isSecureContext) {
      w.navigator.clipboard.writeText(u).then(function () {
        inp.value = u; champ.hidden = false;
        bLien.classList.add('is-done');
        w.setTimeout(function () { bLien.classList.remove('is-done'); }, 2200);
        dire('Lien copié. Collez-le dans un e-mail ou un message.');
      }, repli);
    } else repli();
  }
  bLien.addEventListener('click', function () {
    var u = lien();
    /* Partage natif sur téléphone et tablette seulement : sur ordinateur, la copie est plus directe */
    var tactile = w.matchMedia && w.matchMedia('(pointer: coarse)').matches;
    if (tactile && w.navigator.share) {
      w.navigator.share({ title: 'Estimation · TETU Industries', text: resumeCourt(), url: u }).then(function () {
        dire('Lien envoyé.');
      }, function (err) {
        if (err && err.name === 'AbortError') return; /* partage annulé : rien à dire */
        copier(u);
      });
    } else copier(u);
  });

  /* ---------- La feuille d'impression ---------- */
  var feuille = d.createElement('section');
  feuille.className = 'ep-feuille';
  feuille.setAttribute('aria-hidden', 'true');
  d.body.appendChild(feuille);

  function esc(t) { return String(t).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function txt(el) { return el ? el.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function lignes(sel) {
    return Array.prototype.map.call(out.querySelectorAll(sel + ' .est-line'), function (l) {
      var s = l.children, nom = s[0], small = nom && nom.querySelector('small');
      var titre = nom ? txt({ textContent: small ? nom.textContent.replace(small.textContent, '') : nom.textContent }) : '';
      return '<tr><th scope="row">' + esc(titre) + (small ? '<small>' + esc(txt(small)) + '</small>' : '') + '</th><td>' + esc(txt(s[1])) + '</td></tr>';
    }).join('');
  }
  function reponses() {
    return Array.prototype.map.call(form.querySelectorAll('.est-f'), function (f) {
      var q = f.querySelector('legend'), n = q && q.querySelector('.est-n');
      var question = txt(q).replace(txt(n), '').trim();
      var rep = Array.prototype.filter.call(f.querySelectorAll('input'), function (i) { return i.checked; })
        .map(function (i, n) { var t = txt(i.parentNode.querySelector('span')); return n ? t.charAt(0).toLocaleLowerCase('fr-FR') + t.slice(1) : t; });
      return '<li><span>' + esc(question) + '</span><b>' + esc(rep.length ? rep.join(', ') : 'Sans réponse') + '</b></li>';
    }).join('');
  }
  function dateDuJour() {
    try { return new Date().toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }); } catch (e) { return ''; }
  }
  function remplirFeuille() {
    if (!aUneEstimation()) { feuille.innerHTML = ''; return false; }
    var voir = Array.prototype.map.call(out.querySelectorAll('.est-voir a'), function (a) { return esc(txt(a).replace(/\s*→$/, '')); });
    var opts = lignes('.est-sum-opt'), sous = out.querySelector('.est-sous span:last-child');
    feuille.innerHTML =
      '<header class="ef-h"><span class="ef-marque"><img src="assets/logo/logo-ti-noir.svg" width="26" height="28" alt="">TETU Industries</span>'
      + '<span class="ef-date">Estimation du ' + esc(dateDuJour()) + '</span></header>'
      + '<p class="ef-k">Votre boutique Shopify, estimée</p>'
      + '<h1 class="ef-offre">' + esc(txt(out.querySelector('.est-offre'))) + '</h1>'
      + '<p class="ef-why">' + esc(txt(out.querySelector('.est-why'))) + '</p>'
      + '<div class="ef-cols">'
      + '<div class="ef-col">'
      + '<h2>Ce qui est compris</h2>'
      + '<table class="ef-t"><tbody>' + lignes('.est-sum:not(.est-sum-opt)') + '</tbody></table>'
      + (opts ? '<h2>Options, pour ce qui vous manque</h2><table class="ef-t"><tbody>' + opts + '</tbody></table>'
        + (sous ? '<p class="ef-sous"><span>Sous-total options</span><span>' + esc(txt(sous)) + '</span></p>' : '') : '')
      + '<p class="ef-tot"><span>Estimation</span><b>' + esc(txt(out.querySelector('.est-prix'))) + '</b></p>'
      + '<p class="ef-delai">' + esc(txt(out.querySelector('.est-delai'))) + '</p>'
      + '</div>'
      + '<div class="ef-col ef-col-2">'
      + '<h2>Vos réponses</h2><ul class="ef-rep">' + reponses() + '</ul>'
      + (voir.length ? '<h2>Concepts à regarder</h2><p class="ef-voir">' + voir.join(' · ') + '</p>' : '')
      + '<h2>Revoir ou modifier</h2><p class="ef-url">' + esc(lien()) + '</p>'
      + '<h2>La suite</h2><p class="ef-suite">Un appel de 30 minutes, gratuit et sans engagement, ou un prix par écrit si vous préférez. Le devis à prix fixe s’écrit ensuite.</p>'
      + '</div>'
      + '</div>'
      + '<footer class="ef-pied"><p>Estimation indicative, calculée à partir de vos réponses. Seul le devis écrit après l’appel engage les deux parties. Prix nets en euros, TVA non applicable, art. 293 B du CGI.</p>'
      + '<p><b>TETU Industries</b> · Maxence Tetu, studio Shopify à Paris · contact@tetuindustries.com · tetuindustries.com</p></footer>';
    return true;
  }
  w.addEventListener('beforeprint', remplirFeuille);
  if (w.matchMedia) {
    var mq = w.matchMedia('print');
    var surPrint = function (e) { if (e.matches) remplirFeuille(); };
    if (mq.addEventListener) mq.addEventListener('change', surPrint); else if (mq.addListener) mq.addListener(surPrint);
  }
  bPrint.addEventListener('click', function () {
    remplirFeuille();
    d.documentElement.classList.add('ep-imprime');
    w.print();
  });
  w.addEventListener('afterprint', function () { d.documentElement.classList.remove('ep-imprime'); });

  /* Accès pour les contrôles et les captures */
  w.TIpartage = { remplirFeuille: remplirFeuille, lien: lien };
})();
