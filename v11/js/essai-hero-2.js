/* Essais de premier écran du 23/12 : « Je vends… » (.hm) et « À votre nom » (.hn).
   Sans ce script, le premier état s'affiche et les choix marchent quand même (CSS :has). */
(function () {
  'use strict';
  var d = document, w = window;
  var calme = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var econome = navigator.connection && navigator.connection.saveData;
  function $$(s, r) { return Array.prototype.slice.call((r || d).querySelectorAll(s)); }
  function apresChargement(f) {
    var go = function () { (w.requestIdleCallback || function (g) { w.setTimeout(g, 300); })(f, { timeout: 2500 }); };
    if (d.readyState === 'complete') go(); else w.addEventListener('load', go, { once: true });
  }
  function charger(img) {
    img.loading = 'eager';
    return img.decode ? img.decode().catch(function () { }) : Promise.resolve();
  }
  /* une image à la fois, après tout le reste */
  function enFile(imgs) { return imgs.reduce(function (p, i) { return p.then(function () { return charger(i); }); }, Promise.resolve()); }

  /* ---------- Version 1 : « Je vends… » ---------- */
  var hm = d.querySelector('[data-hm]');
  if (hm) {
    var radios = $$('input[name="hm"]', hm), dit = hm.querySelector('[data-hm-dit]'), minuteur = 0, tour = 0;
    var ecran = function (k) { return hm.querySelector('.hm-e[data-k="' + k + '"]'); };
    /* l'outil passe à son second état : la cote change, le prix suit */
    var jouer = function (e, delai) {
      var pic = e.querySelector('.hm-apres'), img = pic.querySelector('img'), moi = ++tour;
      w.clearTimeout(minuteur);
      pic.hidden = false;
      charger(img).then(function () {
        if (moi !== tour) return;
        minuteur = w.setTimeout(function () { if (img.naturalWidth) e.classList.add('est-apres'); }, calme ? 0 : delai);
      });
    };
    var montrer = function (k, parler) {
      var e = ecran(k);
      if (!e || e.classList.contains('is-on')) return;
      var moi = ++tour;
      charger(e.querySelector('img')).then(function () {
        if (moi !== tour) return;
        hm.classList.remove('pas-encore');
        $$('.is-on', hm).forEach(function (x) { x.classList.remove('is-on', 'est-apres'); });
        $$('[data-k="' + k + '"]', hm).forEach(function (x) { x.classList.add('is-on'); });
        if (parler) dit.textContent = e.querySelector('img').alt + ' ' + e.querySelector('.hm-leg').textContent + '.';
        jouer(e, 1100);
      });
    };
    radios.forEach(function (r) {
      r.addEventListener('change', function () { if (r.checked) montrer(r.value, true); });
      /* on prend de l'avance dès que le pointeur approche */
      ['pointerenter', 'focus'].forEach(function (t) { r.addEventListener(t, function () { charger(ecran(r.value).querySelector('img')); }); });
    });
    var coche = radios.filter(function (r) { return r.checked; })[0];
    if (coche && !ecran(coche.value).classList.contains('is-on')) montrer(coche.value, false);   /* retour arrière du navigateur */
    apresChargement(function () {
      var e = hm.querySelector('.hm-e.is-on');
      if (e && !e.classList.contains('est-apres')) jouer(e, 1400);
      if (!econome) w.setTimeout(function () { enFile($$('.hm-e > .h2-ecran > picture:first-child img', hm)); }, 2200);
    });
  }

  /* ---------- Version 2 : « À votre nom » ---------- */
  var hn = d.querySelector('[data-hn]');
  if (hn) {
    /* même clé et mêmes limites que boutiques/commun/votre-nom.js */
    var CLE = 'tetu:votre-nom', MIN = 2, MAX = 40, EXEMPLE = 'Atelier Margaux';
    var form = hn.querySelector('[data-hn-form]'), champ = form.querySelector('input'), msg = d.getElementById('hn-msg');
    var scenes = $$('.hn-s', hn), touche = false, frappe = 0;
    var lire = function () { try { return w.sessionStorage.getItem(CLE) || ''; } catch (e) { return ''; } };
    var ecrire = function (v) { try { if (v) w.sessionStorage.setItem(CLE, v); else w.sessionStorage.removeItem(CLE); } catch (e) { } };
    var propre = function (v) { return String(v || '').replace(/[\u0000-\u001f\u007f<>{}\[\]\\|]/g, '').replace(/'/g, '’').replace(/\s+/g, ' ').trim().slice(0, MAX).trim(); };
    var valable = function (v) { return v.replace(/[^\p{L}\p{N}]/gu, '').length >= MIN; };
    var FORMES = {
      ysaure: function (n) { return n.toLocaleUpperCase('fr-FR'); },
      ondee: function (n) { return n.toLocaleLowerCase('fr-FR'); },
      lundi: function (n) { return n; }
    };
    var active = function () { return hn.querySelector('.hn-s.is-on'); };
    /* un nom long rétrécit pour garder la place du menu, puis se coupe proprement */
    var ajuster = function (s) {
      var bloc = s.querySelector('.hn-nom'), mot = s.querySelector('[data-hn-mot]');
      bloc.style.setProperty('--k', 1);
      var place = parseFloat(w.getComputedStyle(bloc).maxWidth), dessin = bloc.querySelector('svg');
      var besoin = mot.scrollWidth + (dessin ? dessin.getBoundingClientRect().width * 1.3 : 0);
      if (place && besoin > place) bloc.style.setProperty('--k', Math.max(0.46, place / besoin * 0.985).toFixed(3));
    };
    var ecrireNom = function (n) {
      scenes.forEach(function (s) { s.querySelector('[data-hn-mot]').textContent = FORMES[s.dataset.k](n); });
      ajuster(active());
    };
    var suivre = function () {
      var v = propre(champ.value);
      hn.classList.toggle('a-un-nom', !!v);
      msg.textContent = '';
      ecrireNom(v || EXEMPLE);
    };
    champ.addEventListener('input', function () { touche = true; w.clearTimeout(frappe); suivre(); });
    champ.addEventListener('focus', function () { if (!touche) { touche = true; w.clearTimeout(frappe); suivre(); } });

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var v = propre(champ.value);
      if (v && !valable(v)) { msg.textContent = 'Écrivez un nom d’au moins deux lettres.'; champ.focus(); return; }
      ecrire(v);
      w.location.href = active().dataset.u;
    });

    $$('input[name="hn"]', hn).forEach(function (r) {
      var s = hn.querySelector('.hn-s[data-k="' + r.value + '"]');
      var voir = function () {
        charger(s.querySelector('img')).then(function () {
          if (!r.checked || s.classList.contains('is-on')) return;
          active().classList.remove('is-on', 'entre');
          s.classList.add('is-on', 'entre');
          form.action = s.dataset.u;
          ajuster(s);
          /* la police du logo arrive avec la scène */
          if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ajuster(s); });
        });
      };
      r.addEventListener('change', voir);
      ['pointerenter', 'focus'].forEach(function (t) { r.addEventListener(t, function () { charger(s.querySelector('img')); }); });
      if (r.checked) voir();
    });

    var garde = propre(lire());
    if (valable(garde) && !champ.value) champ.value = garde;
    if (propre(champ.value)) { touche = true; suivre(); }
    else if (calme) ecrireNom(EXEMPLE);
    else apresChargement(function () {
      /* une seule fois : le nom du concept s'efface, un autre s'écrit à sa place */
      if (touche) return;
      var texte = scenes[0].querySelector('[data-hn-mot]').textContent, phase = 'efface', i = texte.length;
      var pas = function () {
        if (touche) return;
        if (phase === 'efface') { i--; ecrireNom(texte.slice(0, i) || '\u00a0'); if (i <= 0) { phase = 'ecrit'; } frappe = w.setTimeout(pas, i <= 0 ? 260 : 60); return; }
        i++; ecrireNom(EXEMPLE.slice(0, i)); if (i < EXEMPLE.length) frappe = w.setTimeout(pas, 85);
      };
      frappe = w.setTimeout(pas, 1100);
    });
    if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { ajuster(active()); });
    var redim = 0;
    w.addEventListener('resize', function () { w.cancelAnimationFrame(redim); redim = w.requestAnimationFrame(function () { ajuster(active()); }); }, { passive: true });
    w.addEventListener('pageshow', function (e) { if (e.persisted) suivre(); });
    if (!econome) apresChargement(function () { w.setTimeout(function () { enFile($$('.hn-s img', hn)); }, 2500); });
  }
})();
