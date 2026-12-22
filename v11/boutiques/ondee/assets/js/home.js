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
    var SKIN = { sensible: 'Pour une peau qui rougit vite, on mise sur l’eau de rose et l’avoine, sans frottement.', seche: 'Pour une peau qui tiraille, on superpose\u202f: eau, sérum, puis un corps gras qui scelle.', mixte: 'Pour une peau mixte, des textures légères qui ne laissent aucun film.', inconnue: 'Sans certitude sur votre type de peau, on choisit les formules les plus tolérantes de la gamme.' };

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

  O.reveal();
})();

/* ====== Nuit du 22/12 : ouverture orchestrée, la consigne racontée au défilement ======
   Uniquement transform et opacity. L'état final de chaque animation est l'état de base :
   si ce script ne part pas, la page reste exactement celle d'avant. */
(function () {
  'use strict';
  var O = window.Ondee;
  if (!O) return;
  var $ = O.$, $$ = O.$$, calme = O.reduceMotion, NN = O.NNBSP;
  var souris = window.matchMedia('(hover: hover) and (pointer: fine)');

  /* ---------- Ouverture ---------- */
  var hero = $('.hero');
  if (hero && !calme.matches) {
    /* 1. Le titre monte mot à mot (le texte lu reste le même). */
    var titre = $('.hero__title', hero), m = 0;
    if (titre) {
      $$('.hero__line', titre).forEach(function (ligne) {
        var morceaux = [];
        Array.prototype.slice.call(ligne.childNodes).forEach(function (n) {
          if (n.nodeType === 3) {
            n.textContent.split(/(\s+)/).forEach(function (bout) {
              if (!bout) return;
              if (/^\s+$/.test(bout)) { morceaux.push(document.createTextNode(bout)); return; }
              var s = document.createElement('span');
              s.className = 'mot'; s.textContent = bout; s.style.setProperty('--m', m++);
              morceaux.push(s);
            });
          } else {
            if (n.classList) { n.classList.add('mot'); n.style.setProperty('--m', m++); }
            morceaux.push(n);
          }
        });
        ligne.textContent = '';
        morceaux.forEach(function (x) { ligne.appendChild(x); });
        ligne.classList.remove('hero__in');
      });
      titre.classList.add('hero__mots');
    }

    /* 2. Une goutte tombe dans l'eau de la photo, et l'eau s'ouvre en ondes. */
    var arche = $('.hero__arch', hero);
    if (arche && arche.animate) {
      var chute = document.createElement('span');
      chute.className = 'chute'; chute.setAttribute('aria-hidden', 'true');
      chute.innerHTML = '<svg class="chute__goutte" viewBox="0 0 12 16"><path d="M6 1c2.4 3.2 4.5 5.6 4.5 8.2a4.5 4.5 0 0 1-9 0C1.5 6.6 3.6 4.2 6 1z"/></svg>' +
        '<span class="chute__onde"></span><span class="chute__onde"></span><span class="chute__onde"></span>';
      arche.appendChild(chute);
      var goutte = chute.firstChild, ondes = $$('.chute__onde', chute);
      var hauteur = goutte.getBoundingClientRect().top - arche.getBoundingClientRect().top;
      goutte.animate([
        { transform: 'translate(-50%, ' + (-hauteur - 20) + 'px) scaleY(1.15)', opacity: 0 },
        { opacity: 1, offset: 0.1 },
        { transform: 'translate(-50%, -14px) scaleY(1.25)', opacity: 1, offset: 0.96 },
        { transform: 'translate(-50%, -6px) scale(1.4, .3)', opacity: 0 }
      ], { duration: 760, delay: 1350, easing: 'cubic-bezier(.55, 0, .85, .4)', fill: 'both' });
      ondes.forEach(function (o, i) {
        o.animate([
          { transform: 'translate(-50%, -50%) scale(.06)', opacity: 0 },
          { opacity: 1, offset: 0.08 },
          { opacity: .85, offset: 0.45 },
          { transform: 'translate(-50%, -50%) scale(1)', opacity: 0 }
        ], { duration: 1700, delay: 2080 + i * 260, easing: 'cubic-bezier(.2, .7, .3, 1)', fill: 'both' });
      });
      /* la photo reçoit la goutte : un frisson à peine visible */
      var photo = $('img', arche);
      if (photo) photo.animate([{ translate: '0 0' }, { translate: '0 2px' }, { translate: '0 -1px' }, { translate: '0 0' }],
        { duration: 600, delay: 2080, easing: 'ease-out' });
    }

    /* 3. Les trois repères se posent l'un après l'autre, le 98 % se compte. */
    var faits = $$('.hero__facts .fact', hero);
    if (faits.length) {
      $$('.hero__facts', hero).forEach(function (u) { u.classList.remove('hero__in'); u.classList.add('faits--pose'); });
      faits.forEach(function (f, i) { f.style.setProperty('--f', i); });
      var fort = $('strong', faits[0]), lu = fort && /^(\d+)(.*)$/.exec(fort.textContent);
      if (lu) {
        var cible = +lu[1], reste = lu[2], t0 = null;
        fort.textContent = '0' + reste;
        var compter = function (t) {
          if (t0 === null) t0 = t;
          var k = Math.min(1, Math.max(0, (t - t0 - 700) / 1100)), e = 1 - Math.pow(1 - k, 3);
          fort.textContent = Math.round(cible * e) + reste;
          if (k < 1) requestAnimationFrame(compter);
        };
        requestAnimationFrame(compter);
      }
    }

    /* 4. Sur souris, l'arche et la carte du coffret suivent un peu le pointeur, en sens contraires. */
    var carte = $('.hero__pebble', hero), vis = $('.hero__visual', hero);
    if (souris.matches && arche && vis) {
      var vx = 0, vy = 0, cx = 0, cy = 0, raf = 0;
      var suivre = function () {
        cx += (vx - cx) * 0.12; cy += (vy - cy) * 0.12;
        arche.style.translate = (cx * 8).toFixed(2) + 'px ' + (cy * 6).toFixed(2) + 'px';
        if (carte) carte.style.translate = (cx * -12).toFixed(2) + 'px ' + (cy * -8).toFixed(2) + 'px';
        raf = (Math.abs(vx - cx) > 0.002 || Math.abs(vy - cy) > 0.002) ? requestAnimationFrame(suivre) : 0;
      };
      hero.addEventListener('pointermove', function (e) {
        var r = vis.getBoundingClientRect();
        vx = Math.max(-1, Math.min(1, (e.clientX - (r.left + r.width / 2)) / (r.width / 2 + 200)));
        vy = Math.max(-1, Math.min(1, (e.clientY - (r.top + r.height / 2)) / (r.height / 2 + 200)));
        if (!raf) raf = requestAnimationFrame(suivre);
      });
      hero.addEventListener('pointerleave', function () { vx = 0; vy = 0; if (!raf) raf = requestAnimationFrame(suivre); });
    }
  }

  /* ---------- Un flacon, dix vies : le flacon fait le tour de la consigne ----------
     Grand écran : la section se fixe et le défilement mène le flacon d'étape en étape.
     Ailleurs : il fait le tour une fois, seul, quand le cercle arrive à l'écran.
     Le flacon est un vrai produit du catalogue (nom, format, couleur), le montant vient du cercle. */
  var consigne = $('#consigne'), cycle = consigne && $('.cycle', consigne), svg = cycle && $('svg', cycle);
  var produit = O.byHandle && O.byHandle('serum-rosee');
  if (svg && produit) {
    var NS = 'http://www.w3.org/2000/svg';
    var v = O.variantOf(produit, '30') || produit.variants[0];
    var montant = ($('.cycle__big', svg) || {}).textContent || '';
    montant = montant.replace(/\s+/g, ' ').trim();
    var noeuds = $$('.cycle__node', svg), arcs = $$('.cycle__arc', svg), centre = $('.cycle__center', svg);
    var lignes = $$('.cycle-list li', consigne);
    var g = document.createElementNS(NS, 'g');
    g.setAttribute('class', 'voyage');
    g.innerHTML =
      '<defs><clipPath id="voyage-verre"><path d="M-13 -4q0-7 7-9v-5h12v5q7 2 7 9v27q0 5-5 5h-16q-5 0-5-5z"/></clipPath></defs>' +
      '<g class="voyage__gouttes"><path d="M0 34c2 3 3.4 4.6 3.4 6.4a3.4 3.4 0 0 1-6.8 0c0-1.8 1.4-3.4 3.4-6.4z"/><path d="M0 34c2 3 3.4 4.6 3.4 6.4a3.4 3.4 0 0 1-6.8 0c0-1.8 1.4-3.4 3.4-6.4z"/></g>' +
      '<g clip-path="url(#voyage-verre)"><rect class="voyage__jus" x="-14" y="-6" width="28" height="34"/><rect class="voyage__reflet" x="-4" y="-22" width="5" height="52" transform="rotate(14)"/></g>' +
      '<path class="voyage__verre" d="M-13 -4q0-7 7-9v-5h12v5q7 2 7 9v27q0 5-5 5h-16q-5 0-5-5z"/>' +
      '<path class="voyage__lueur" d="M-8 0v18"/>' +
      '<rect class="voyage__bague" x="-7" y="-23" width="14" height="6" rx="1.5"/><path class="voyage__poire" d="M-4.5 -23v-6a4.5 4.5 0 0 1 9 0v6z"/>' +
      '<g class="voyage__bulles"><circle r="3.2"/><circle r="2.2"/><circle r="2.8"/><circle r="1.8"/></g>' +
      '<g class="voyage__colis"><rect x="-21" y="-36" width="42" height="63" rx="3"/><path class="voyage__scotch" d="M-21 -26h42"/><rect class="voyage__etiquette" x="-13" y="-8" width="26" height="17" rx="1.5"/><path class="voyage__lignes" d="M-9 -3h18M-9 2h12"/></g>';
    svg.appendChild(g);
    var jus = $('.voyage__jus', g), reflet = $('.voyage__reflet', g), colis = $('.voyage__colis', g);
    var gouttes = $$('.voyage__gouttes path', g), bulles = $$('.voyage__bulles circle', g);
    jus.style.fill = produit.color;
    $$('.voyage__gouttes path', g).forEach(function (p) { p.style.fill = produit.color; });

    var legende = document.createElement('p');
    legende.className = 'cycle__legende'; legende.setAttribute('aria-hidden', 'true');
    cycle.appendChild(legende);
    var phrases = [
      'Un flacon de ' + produit.name + ', ' + v.label.replace(' ', NN) + ', jusqu’à la dernière goutte.',
      'Vide, il repart dans le colis, étiquette prépayée.',
      'À l’atelier de Crest, lavé à la vapeur.',
      'Rempli à nouveau, et ' + montant + ' pour vous.'
    ];

    var adoucir = function (x) { return x < 0 ? 0 : x > 1 ? 1 : x * x * (3 - 2 * x); };
    var etat = { seg: -1, ici: -2, rendu: false, passes: -1 };
    var poser = function (p) {
      p = Math.min(1, Math.max(0, p));
      var seg = Math.min(3, Math.floor(p * 4)), t = p * 4 - seg;
      var surPlace = t < 0.55, u = surPlace ? t / 0.55 : 1, w = surPlace ? 0 : adoucir((t - 0.55) / 0.45);
      var angle = (-90 + (seg + w) * 90) * Math.PI / 180;
      g.setAttribute('transform', 'translate(' + (210 + 150 * Math.cos(angle)).toFixed(2) + ' ' + (210 + 150 * Math.sin(angle)).toFixed(2) + ') scale(1.2)');
      /* niveau : se vide à l'usage, se remplit au retour */
      var niveau = seg === 0 ? 1 - adoucir(u) : seg === 3 ? (surPlace ? adoucir(u) : 1) : 0;
      jus.setAttribute('transform', 'translate(0 ' + ((1 - niveau) * 34).toFixed(2) + ')');
      /* gouttes, pendant l'usage */
      gouttes.forEach(function (d, i) {
        var f = (u * 2.4 + i * 0.5) % 1, on = seg === 0 && surPlace && u > 0.05 && u < 0.98;
        d.setAttribute('transform', 'translate(' + (i ? 5 : -4) + ' ' + (f * 22).toFixed(2) + ')');
        d.style.opacity = on ? Math.sin(f * Math.PI).toFixed(3) : 0;
      });
      /* le colis se referme au départ, s'ouvre au lavage */
      var c = seg === 1 ? (surPlace ? adoucir(u * 1.5) : 1) : seg === 2 && surPlace ? 1 - adoucir(u * 2) : 0;
      colis.setAttribute('transform', 'translate(0 27) scale(1 ' + c.toFixed(3) + ') translate(0 -27)');
      colis.style.opacity = c > 0.01 ? 1 : 0;
      /* lavage : bulles et reflet */
      bulles.forEach(function (b, i) {
        var f = (u * 1.6 + i * 0.27) % 1, on = seg === 2 && surPlace && u > 0.2;
        b.setAttribute('transform', 'translate(' + [-17, 15, -9, 19][i] + ' ' + (14 - f * 46).toFixed(2) + ')');
        b.style.opacity = on ? (Math.sin(f * Math.PI) * 0.9).toFixed(3) : 0;
      });
      reflet.setAttribute('transform', 'translate(' + (seg === 2 && surPlace ? (-26 + adoucir(u) * 52).toFixed(2) : 40) + ' 0) rotate(14)');
      /* repères : noeud occupé, étape de la liste, arcs parcourus, montant rendu */
      var ici = surPlace ? seg : -1;
      if (ici !== etat.ici) { etat.ici = ici; noeuds.forEach(function (n, i) { n.classList.toggle('est-ici', i === ici); }); }
      if (seg !== etat.seg) {
        etat.seg = seg;
        lignes.forEach(function (li, i) { li.classList.toggle('est-actif', i === seg); });
        legende.textContent = phrases[seg];
      }
      var passes = seg + (w > 0.7 ? 1 : 0);
      if (passes !== etat.passes) { etat.passes = passes; arcs.forEach(function (a, i) { a.classList.toggle('est-passe', i < passes); }); }
      var rendu = seg === 3 && !surPlace;
      if (rendu !== etat.rendu) { etat.rendu = rendu; if (centre) centre.classList.toggle('est-rendu', rendu); }
    };

    if (calme.matches) {
      poser(0);
      cycle.classList.add('cycle--calme');
    } else {
      cycle.classList.add('cycle--vivant');
      poser(0);
      var grand = window.matchMedia('(min-width: 1024px) and (min-height: 720px) and (hover: hover)');
      var scene = false, prevu = 0, haut = 72, course = 1;
      var entete = $('.site-header');
      var mesures = function () { haut = entete ? entete.offsetHeight : 72; course = Math.max(1, consigne.offsetHeight - (window.innerHeight - haut)); };
      var lire = function () {
        prevu = 0;
        var r = consigne.getBoundingClientRect();
        /* un peu de marge en tête et en fin : le flacon est plein au début, revenu à la fin */
        poser(((haut - r.top) / course - 0.06) / 0.86);
      };
      var auDefilement = function () { if (!prevu) prevu = requestAnimationFrame(lire); };
      var auRedim = function () { mesures(); auDefilement(); };
      var joue = false;
      var jouerUneFois = function () {
        if (joue || scene) return;
        joue = true;
        var t0 = null;
        (function pas(t) {
          if (scene) return;
          if (t0 === null) t0 = t;
          var k = Math.min(1, (t - t0) / 7200);
          poser(k);
          if (k < 1) requestAnimationFrame(pas);
        })(performance.now());
      };
      var regler = function () {
        var oui = grand.matches;
        if (oui === scene) return;
        scene = oui;
        consigne.classList.toggle('est-scene', oui);
        consigne.style.setProperty('--entete', (entete ? entete.offsetHeight : 72) + 'px');
        if (oui) {
          mesures(); lire();
          window.addEventListener('scroll', auDefilement, { passive: true });
          window.addEventListener('resize', auRedim);
        } else {
          window.removeEventListener('scroll', auDefilement);
          window.removeEventListener('resize', auRedim);
          poser(joue ? 1 : 0);
        }
      };
      regler();
      if (grand.addEventListener) grand.addEventListener('change', regler);
      if ('IntersectionObserver' in window) {
        var vu = new IntersectionObserver(function (en) {
          if (en[0].isIntersecting && !scene) { vu.disconnect(); jouerUneFois(); }
        }, { threshold: 0.8 });
        vu.observe(svg);
      }
    }
  }

  /* ---------- Rituels : le prix roule quand on change d'onglet ---------- */
  var panneau = $('#ritual-panel');
  if (panneau && !calme.matches && window.MutationObserver) {
    new MutationObserver(function () {
      var prix = $('.ritual__now', panneau);
      if (prix && prix.animate) prix.animate([{ transform: 'translateY(.35em)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 520, delay: 160, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
    }).observe(panneau, { childList: true });
  }
})();
