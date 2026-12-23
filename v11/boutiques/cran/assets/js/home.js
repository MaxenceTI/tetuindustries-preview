/* CRAN/ · accueil : compte à rebours, grille du drop, lookbook, code-barres */
(function () {
  'use strict';
  var C = window.CRAN, $ = C.$, $$ = C.$$;

  /* ---------- Compte à rebours vers le prochain samedi 19:00 (Paris) ---------- */
  var cd = $('#countdown');
  if (cd) {
    var target = C.nextDrop();
    var units = ['d', 'h', 'm', 's'].map(function (u) { return $('[data-u="' + u + '"]', cd); });
    var prev = '';
    var label = $('#cd-sr');
    var openState = $('#drop-open'), closedState = $('#drop-closed');
    var lastSr = -1;
    var tick = function () {
      var ms = target - Date.now();
      if (ms <= 0) {
        // DROP OUVERT : on affiche l'état ouvert pendant 1 h, puis on vise la semaine suivante
        if (ms > -3600e3) {
          cd.classList.remove('is-final');
          units.forEach(function (u) { u.innerHTML = '<span>0</span><span>0</span>'; });
          if (openState) { openState.hidden = false; closedState.hidden = true; }
          return;
        }
        target = C.nextDrop();
        if (openState) { openState.hidden = true; closedState.hidden = false; }
        return;
      }
      var s = Math.floor(ms / 1000);
      var parts = [Math.floor(s / 86400), Math.floor(s % 86400 / 3600), Math.floor(s % 3600 / 60), s % 60].map(function (n) { return C.pad(n); });
      var str = parts.join('');
      parts.forEach(function (p, i) {
        var el = units[i];
        if (!el.children.length) { el.innerHTML = '<span>' + p[0] + '</span><span>' + p[1] + '</span>'; return; }
        for (var k = 0; k < 2; k++) {
          var sp = el.children[k];
          if (sp.textContent !== p[k]) {
            sp.textContent = p[k];
            if (!C.reduced) { sp.classList.remove('flip'); void sp.offsetWidth; sp.classList.add('flip'); }
          }
        }
      });
      cd.classList.toggle('is-final', s <= 10);
      // Lecteurs d'écran : annonce à la minute seulement
      var mins = Math.floor(s / 60);
      if (label && mins !== lastSr) { lastSr = mins; label.textContent = 'Drop 05, samedi 19 heures, heure de Paris, dans ' + +parts[0] + ' jours, ' + +parts[1] + ' heures et ' + +parts[2] + ' minutes.'; }
      prev = str;
    };
    tick(); setInterval(tick, 250);
    // Date affichée en clair
    var dd = $('#drop-date');
    if (dd) {
      var f = new Intl.DateTimeFormat('fr-FR', { weekday: 'short', day: '2-digit', month: '2-digit', timeZone: 'Europe/Paris' });
      dd.textContent = f.format(target).toUpperCase().replace(/\./g, '.') + ' · 19 H, PARIS';
    }
  }

  /* ---------- Grille du drop (rendu client depuis le catalogue) ---------- */
  var grid = $('#drop-grid');
  if (grid) {
    var picks = ['hoodie-lourd-480', 'cargo-periph', 'tee-cran-04', 'veste-nuit'].map(C.byHandle);
    var remplir = function () { grid.innerHTML = picks.map(function (p) { return C.cardHTML(p, { cls: 'span-2 d-2' }); }).join(''); };
    remplir();

    /* ---------- Replay de l'ouverture : les jauges repartent du plein et descendent en 10 s jusqu'aux stocks du moment ---------- */
    var simBtn = $('[data-sim]'), simEtat = $('[data-sim-etat]'), simT = $('[data-sim-t]');
    if (simBtn) simBtn.addEventListener('click', function () {
      var S = C.settings, pas = 0, PAS = 20;
      var cartes = $$('.card', grid).map(function (el, i) {
        var fin = C.stockTotal(picks[i]);
        return { el: el, n: S.dropSize, fin: fin, vite: (S.dropSize - fin) / PAS };
      });
      simBtn.disabled = true;
      grid.classList.add('is-sim');
      simEtat.textContent = 'OUVERTURE DU DROP 04, EN ACCÉLÉRÉ.';
      var minuterie = setInterval(function () {
        pas++;
        cartes.forEach(function (k, i) {
          k.n = pas >= PAS ? k.fin : Math.max(k.fin, Math.round(S.dropSize - k.vite * pas - ((pas + i) % 3) * 2));
          var st = $('.card__stock', k.el);
          st.innerHTML = '<span class="tnum">' + (k.n ? C.pad(k.n, 3) + '/' + S.dropSize : 'ÉPUISÉ') + '</span>' + C.ascii(k.n / S.dropSize, 10);
        });
        simT.textContent = '00:' + C.pad(Math.ceil((PAS - pas) / 2));
        if (pas < PAS) return;
        clearInterval(minuterie);
        remplir();
        grid.classList.remove('is-sim');
        simBtn.disabled = false;
        simBtn.textContent = 'REVOIR L’OUVERTURE DU DROP';
        simT.textContent = '';
        simEtat.textContent = 'FIN DE LA REDIFFUSION. LES STOCKS AFFICHÉS SONT CEUX DU MOMENT.';
      }, 500);
    });
  }

  /* ---------- Lookbook : légendes surlignées au passage du centre ---------- */
  var caps = $$('.cap');
  if (caps.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { en.target.classList.toggle('is-active', en.isIntersecting); });
    }, { rootMargin: '-50% 0px -50% 0px' });
    caps.forEach(function (c) { io.observe(c); });
  }

  /* ---------- Code-barres (Code 39 simplifié, généré) ---------- */
  var bc = $('#barcode');
  if (bc) {
    var text = bc.dataset.code;
    var C39 = { '0': 'nnnwwnwnn', '1': 'wnnwnnnnw', '2': 'nnwwnnnnw', '3': 'wnwwnnnnn', '4': 'nnnwwnnnw', '5': 'wnnwwnnnn', '6': 'nnwwwnnnn', '7': 'nnnwnnwnw', '8': 'wnnwnnwnn', '9': 'nnwwnnwnn', 'A': 'wnnnnwnnw', 'B': 'nnwnnwnnw', 'C': 'wnwnnwnnn', 'D': 'nnnnwwnnw', 'E': 'wnnnwwnnn', 'F': 'nnwnwwnnn', 'G': 'nnnnnwwnw', 'H': 'wnnnnwwnn', 'I': 'nnwnnwwnn', 'J': 'nnnnwwwnn', 'K': 'wnnnnnnww', 'L': 'nnwnnnnww', 'M': 'wnwnnnnwn', 'N': 'nnnnwnnww', 'O': 'wnnnwnnwn', 'P': 'nnwnwnnwn', 'Q': 'nnnnnnwww', 'R': 'wnnnnnwwn', 'S': 'nnwnnnwwn', 'T': 'nnnnwnwwn', 'U': 'wwnnnnnnw', 'V': 'nwwnnnnnw', 'W': 'wwwnnnnnn', 'X': 'nwnnwnnnw', 'Y': 'wwnnwnnnn', 'Z': 'nwwnwnnnn', '-': 'nwnnnnwnw', '*': 'nwnnwnwnn' };
    var seq = ('*' + text + '*').split('');
    var x = 0, rects = '';
    seq.forEach(function (ch) {
      var pat = C39[ch] || C39['-'];
      for (var i = 0; i < 9; i++) {
        var w = pat[i] === 'w' ? 3 : 1;
        if (i % 2 === 0) rects += '<rect x="' + x + '" y="0" width="' + w + '" height="60"/>';
        x += w;
      }
      x += 1;
    });
    $('svg', bc).setAttribute('viewBox', '0 0 ' + x + ' 60');
    $('svg', bc).innerHTML = rects;
    bc.addEventListener('click', function () { C.copy(text); });
  }

  C.typewriter($('#early-input'), ['06 12 34 56 78', 'toi@mail.fr', '+33 7 00 00 00 04']);
})();
