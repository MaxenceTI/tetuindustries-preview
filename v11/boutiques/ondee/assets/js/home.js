/* Ondée, accueil : rituels, produits phares, hotspots, diagnostic, geste, avis. */
(function () {
  'use strict';
  var O = window.Ondee, $ = O.$, $$ = O.$$, NN = O.NNBSP;

  function ritualPrices(id) {
    var r = O.RITUALS[id], full = 0, disc = 0;
    r.steps.forEach(function (s) { var v = O.variantOf(O.byHandle(s.handle), s.variant); full += v.price; disc += Math.round(v.price * 0.9); });
    return { full: full, disc: disc };
  }

  /* ---------- Produits phares ---------- */
  var feat = $('[data-featured]');
  if (feat) feat.innerHTML = ['serum-rosee', 'huile-lactee', 'baume-nuit', 'brume-ondee'].map(function (h, i) {
    return O.card(O.byHandle(h), { delay: i * 90, sizes: '(min-width: 1100px) 22vw, (min-width: 700px) 45vw, 80vw' });
  }).join('');

  /* ---------- Rituels (onglets) ---------- */
  var tabs = $$('[data-ritual-tab]'), panel = $('#ritual-panel');
  function renderRitual(id, animate) {
    var r = O.RITUALS[id], pr = ritualPrices(id);
    panel.setAttribute('aria-labelledby', 'tab-' + id);
    panel.setAttribute('data-ritual', id);
    panel.innerHTML =
      '<div class="ritual__aside">' +
        '<p class="ritual__duration">' + O.I.drop + '<span>' + r.duration.replace(' ', NN) + '</span></p>' +
        '<h3 class="ritual__title">Rituel <em>' + r.of + '</em></h3>' +
        '<p class="ritual__intro">' + r.intro + '</p>' +
        '<p class="ritual__price"><span class="ritual__now">' + O.money(pr.disc) + '</span><s>' + O.money(pr.full) + '</s></p>' +
        '<button type="button" class="btn btn--primary" data-add-ritual="' + id + '">Ajouter le rituel <span class="btn__pill">−10' + NN + '%</span></button>' +
        '<p class="ritual__note">Les trois soins en format standard, remise appliquée au panier.</p>' +
      '</div>' +
      '<div class="ritual__steps">' +
        '<svg class="ritual__line" viewBox="0 0 900 60" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M0 30 C 75 0, 150 0, 225 30 S 375 60, 450 30 S 600 0, 675 30 S 825 60, 900 30"/></svg>' +
        '<ol>' + r.steps.map(function (s, i) {
          var p = O.byHandle(s.handle), v = O.variantOf(p, s.variant);
          return '<li class="step" style="--i:' + i + '">' +
            '<span class="step__n" aria-hidden="true">' + (i + 1) + '</span>' +
            '<a class="step__img" href="produit.html?p=' + p.handle + '" tabindex="-1" aria-hidden="true">' + O.img(p.image, { sizes: '(min-width: 900px) 200px, 30vw', alt: '' }) + '</a>' +
            '<div class="step__txt"><h4><a href="produit.html?p=' + p.handle + '">' + p.name + '</a></h4><p>' + s.gesture + '</p><span class="step__price">' + O.money(v.price) + ' · ' + v.label + '</span></div>' +
          '</li>';
        }).join('') + '</ol>' +
      '</div>';
    if (animate && !O.reduceMotion.matches) { panel.classList.remove('is-swap'); void panel.offsetWidth; panel.classList.add('is-swap'); }
    else panel.classList.add('is-static');
  }
  if (panel) {
    tabs.forEach(function (t, idx) {
      t.addEventListener('click', function () { select(idx, true); });
      t.addEventListener('keydown', function (e) {
        var n = null;
        if (e.key === 'ArrowRight') n = (idx + 1) % tabs.length;
        if (e.key === 'ArrowLeft') n = (idx - 1 + tabs.length) % tabs.length;
        if (e.key === 'Home') n = 0;
        if (e.key === 'End') n = tabs.length - 1;
        if (n !== null) { e.preventDefault(); select(n, true); tabs[n].focus(); }
      });
    });
    function select(i, anim) {
      tabs.forEach(function (t, j) { t.setAttribute('aria-selected', j === i ? 'true' : 'false'); t.tabIndex = j === i ? 0 : -1; });
      $('.tabs__ink').style.setProperty('--x', i);
      renderRitual(tabs[i].getAttribute('data-ritual-tab'), anim);
    }
    select(0, false);
  }

  /* ---------- Hotspots ingrédients ---------- */
  var spots = $$('.hotspot__btn');
  function closeSpots(except) {
    spots.forEach(function (b) { if (b !== except) { b.setAttribute('aria-expanded', 'false'); b.parentNode.classList.remove('is-open'); } });
  }
  spots.forEach(function (b) {
    b.addEventListener('click', function (e) {
      e.stopPropagation();
      var on = b.getAttribute('aria-expanded') !== 'true';
      closeSpots(b);
      b.setAttribute('aria-expanded', on ? 'true' : 'false');
      b.parentNode.classList.toggle('is-open', on);
      var name = b.getAttribute('data-name');
      $$('[data-ingredient]').forEach(function (li) { li.classList.toggle('is-active', on && li.getAttribute('data-ingredient') === name); });
    });
  });
  $$('[data-ingredient]').forEach(function (li) {
    var btn = $('button', li);
    if (btn) btn.addEventListener('click', function (e) {
      e.stopPropagation();
      var target = $('.hotspot__btn[data-name="' + li.getAttribute('data-ingredient') + '"]');
      if (target) target.click();
    });
  });
  document.addEventListener('click', function (e) { if (!e.target.closest('.hotspot')) { closeSpots(); $$('[data-ingredient]').forEach(function (li) { li.classList.remove('is-active'); }); } });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { var open = $('.hotspot.is-open .hotspot__btn'); if (open) { closeSpots(); open.focus(); } } });

  /* ---------- Diagnostic ---------- */
  var quiz = $('[data-quiz]');
  if (quiz) {
    var Q = [
      { key: 'peau', q: 'Comment décririez-vous <em>votre peau</em>, ces jours-ci ?', a: [['sensible', 'Elle rougit vite'], ['seche', 'Elle tiraille'], ['mixte', 'Brillante au centre'], ['inconnue', 'Je ne sais pas trop']] },
      { key: 'moment', q: 'Quel moment voulez-vous <em>ralentir</em> ?', a: [['matin', 'Le matin'], ['soir', 'Le soir'], ['apres-bain', 'Après le bain']] },
      { key: 'sensation', q: 'Quelle sensation <em>recherchez-vous</em> ?', a: [['fraicheur', 'De la fraîcheur'], ['confort', 'Du confort'], ['eclat', 'Un teint reposé']] }
    ];
    var answers = {}, step = 0;
    var stage = $('.quiz__stage', quiz), bar = $('.quiz__bar span', quiz), count = $('.quiz__count', quiz), back = $('.quiz__back', quiz);
    var SENS = { fraicheur: 'une fraîcheur immédiate', confort: 'un confort qui dure', eclat: 'un teint reposé' };
    var SKIN = { sensible: 'Pour une peau qui rougit vite, on mise sur l’eau de rose et l’avoine, sans frottement.', seche: 'Pour une peau qui tiraille, on superpose : eau, sérum, puis un corps gras qui scelle.', mixte: 'Pour une peau mixte, des textures légères qui ne laissent aucun film.', inconnue: 'Sans certitude sur votre type de peau, on choisit les formules les plus tolérantes de la gamme.' };

    function swap(html, focusSel) {
      var go = function () {
        stage.innerHTML = html;
        stage.classList.remove('is-out');
        var f = focusSel ? $(focusSel, stage) : null; if (f) f.focus({ preventScroll: true });
      };
      if (O.reduceMotion.matches) return go();
      stage.classList.add('is-out');
      setTimeout(go, 380);
    }
    function renderQ(focus) {
      var q = Q[step];
      bar.style.width = ((step) / Q.length * 100 + 100 / Q.length / 2) + '%';
      count.textContent = 'Question ' + (step + 1) + ' sur ' + Q.length;
      back.hidden = step === 0;
      var html = '<fieldset class="quiz__q"><legend class="quiz__legend" tabindex="-1">' + q.q.replace(' ?', NN + '?') + '</legend><div class="quiz__opts">' +
        q.a.map(function (a) {
          return '<label class="pill-opt pill-opt--lg"><input type="radio" name="q-' + q.key + '" value="' + a[0] + '"' + (answers[q.key] === a[0] ? ' checked' : '') + '><span>' + a[1] + '</span></label>';
        }).join('') + '</div></fieldset>';
      swap(html, focus ? '.quiz__legend' : null);
    }
    function renderResult() {
      /* Une reponse manquante, par exemple deux clics rapides sur la meme question :
         on revient a la question restee vide plutot que de casser la page. */
      var id = answers.moment, r = O.RITUALS[id];
      if (!r) {
        for (var k = 0; k < Q.length; k++) { if (!answers[Q[k].key]) { step = k; renderQ(true); return; } }
        step = 0; renderQ(true); return;
      }
      var pr = ritualPrices(id);
      bar.style.width = '100%';
      count.textContent = 'Votre rituel';
      back.hidden = false;
      var html = '<div class="quiz__result">' +
        '<p class="eyebrow"><span class="eyebrow__dot"></span>Notre suggestion</p>' +
        '<h3 class="quiz__rtitle">Le rituel <em>' + r.of + '</em>, pour ' + SENS[answers.sensation] + '.</h3>' +
        '<p>' + SKIN[answers.peau] + '</p>' +
        '<ul class="quiz__products">' + r.steps.map(function (s, i) {
          var p = O.byHandle(s.handle);
          return '<li><span class="quiz__pimg">' + O.img(p.image, { sizes: '64px', alt: '' }) + '</span><span><small>Étape ' + (i + 1) + '</small>' + p.name + '</span></li>';
        }).join('') + '</ul>' +
        '<div class="quiz__cta"><button type="button" class="btn btn--primary" data-add-ritual="' + id + '">Ajouter · ' + O.money(pr.disc) + ' <s class="btn__s">' + O.money(pr.full) + '</s></button>' +
        '<button type="button" class="link-wave" data-quiz-restart>Recommencer' + O.waveSvg() + '</button></div>' +
      '</div>';
      swap(html, '.quiz__rtitle');
      var t = stage; setTimeout(function () { var h = $('.quiz__rtitle', t); if (h) { h.tabIndex = -1; h.focus({ preventScroll: true }); } }, O.reduceMotion.matches ? 0 : 400);
    }
    var enRoute = false;
    stage.addEventListener('change', function (e) {
      if (e.target.type !== 'radio' || enRoute) return;
      enRoute = true;
      answers[Q[step].key] = e.target.value;
      setTimeout(function () {
        enRoute = false;
        step++;
        if (step >= Q.length) renderResult(); else renderQ(true);
      }, O.reduceMotion.matches ? 0 : 260);
    });
    back.addEventListener('click', function () { if (step > 0) { step--; renderQ(true); } });
    quiz.addEventListener('click', function (e) { if (e.target.closest('[data-quiz-restart]')) { answers = {}; step = 0; renderQ(true); } });
    renderQ(false);
  }

  /* ---------- Le geste : mot à mot au rythme d'une respiration ---------- */
  var quote = $('[data-breath]');
  if (quote) {
    var words = quote.textContent.trim().split(/ +/);
    var per = 4000 / words.length;
    quote.setAttribute('aria-label', quote.textContent.trim());
    quote.innerHTML = words.map(function (w, i) { return '<span class="w" aria-hidden="true" style="--wd:' + Math.round(i * per) + 'ms">' + w + '</span>'; }).join(' ');
  }

  /* ---------- Avis : filtre par type de peau ---------- */
  var filters = $$('[data-review-filter]'), reviews = $$('[data-skin]'), rc = $('[data-review-count]');
  filters.forEach(function (f) {
    f.addEventListener('click', function () {
      var val = f.getAttribute('data-review-filter'), n = 0;
      filters.forEach(function (x) { x.setAttribute('aria-pressed', x === f ? 'true' : 'false'); });
      reviews.forEach(function (r) {
        var show = val === 'all' || r.getAttribute('data-skin') === val;
        r.hidden = !show; if (show) n++;
      });
      if (rc) rc.textContent = n + ' avis affiché' + (n > 1 ? 's' : '');
    });
  });

  O.reveal();
})();
