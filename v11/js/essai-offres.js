/* essai-offres.js : pages d'essai de l'Offre (essai-offre-a, essai-offre-b, essai-composeur).
   1. Onglets accessibles (situation ou métier) : flèches, Début, Fin.
   2. Le composeur : une case cochée = l'élément apparaît dans la boutique, le total s'anime.
   Aucun gestionnaire inline (CSP). Sans JS : tout reste lisible, les cases se cochent. */
(function (d) {
  'use strict';
  var reduit = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------------- 1. ONGLETS ---------------- */
  function onglets(racine, selTab, attrTab, selPanel, attrPanel) {
    var tabs = [].slice.call(racine.querySelectorAll(selTab));
    var panels = [].slice.call(racine.querySelectorAll(selPanel));
    if (!tabs.length) return;
    racine.classList.add('eo-js');
    function choisir(i, focus) {
      tabs.forEach(function (t, j) {
        var on = j === i;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        var p = racine.querySelector('[' + attrPanel + '="' + t.getAttribute(attrTab) + '"]');
        if (p) p.hidden = !on;
      });
      if (focus) tabs[i].focus();
      var p = racine.querySelector('[' + attrPanel + '="' + tabs[i].getAttribute(attrTab) + '"]');
      if (p && !reduit) { p.classList.remove('eo-in'); void p.offsetWidth; p.classList.add('eo-in'); }
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { choisir(i, false); });
      t.addEventListener('keydown', function (e) {
        var n = tabs.length, k = e.key, j = -1;
        if (k === 'ArrowRight' || k === 'ArrowDown') j = (i + 1) % n;
        else if (k === 'ArrowLeft' || k === 'ArrowUp') j = (i - 1 + n) % n;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = n - 1;
        if (j < 0) return;
        e.preventDefault();
        choisir(j, true);
      });
    });
    panels.forEach(function (p) { p.hidden = true; });
    choisir(0, false);
  }
  var A = d.querySelector('[data-eo-tabs]');
  if (A) onglets(A, '[data-eo-tab]', 'data-eo-tab', '[data-eo-panel]', 'data-eo-panel');
  var B = d.querySelector('[data-eo-metiers]');
  if (B) onglets(B, '[data-eo-chip]', 'data-eo-chip', '[data-eo-mp]', 'data-eo-mp');

  /* ---------------- 2. LE COMPOSEUR ---------------- */
  var cz = d.querySelector('[data-cz]');
  if (!cz) return;
  var BASE = 2900;
  var win = cz.querySelector('[data-cz-win]');
  var page = cz.querySelector('[data-cz-page]');
  var form = cz.querySelector('[data-cz-devis]');
  var cases = [].slice.call(cz.querySelectorAll('[data-cz-opt]'));
  var elTotal = cz.querySelector('[data-cz-total]');
  var elDelta = cz.querySelector('[data-cz-delta]');
  var elDetail = cz.querySelector('[data-cz-detail]');
  var elGo = cz.querySelector('[data-cz-go-t]');
  var elLive = cz.querySelector('[data-cz-live]');
  var elRaz = cz.querySelector('[data-cz-raz]');
  var affiche = BASE, anim = 0, liveT = 0;
  cz.classList.add('cz-js');
  if (form) form.addEventListener('submit', function (e) { e.preventDefault(); });

  function euro(n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; }
  function nom(c) { var b = c.parentNode.querySelector('.cz-o-t b'); return b ? b.textContent : c.value; }

  function compter() {
    var n = 0, s = 0;
    cases.forEach(function (c) { if (c.checked) { n++; s += +c.getAttribute('data-prix'); } });
    return { n: n, s: s };
  }

  function animerTotal(vers) {
    cancelAnimationFrame(anim);
    var de = affiche, t0 = 0, duree = 520;
    if (reduit || de === vers) { affiche = vers; elTotal.textContent = euro(vers); return; }
    function pas(t) {
      if (!t0) t0 = t;
      var k = Math.min(1, (t - t0) / duree);
      var e = 1 - Math.pow(1 - k, 3);
      affiche = Math.round(de + (vers - de) * e);
      elTotal.textContent = euro(k < 1 ? Math.round(affiche / 10) * 10 : vers);
      if (k < 1) anim = requestAnimationFrame(pas); else affiche = vers;
    }
    anim = requestAnimationFrame(pas);
  }

  function delta(v) {
    if (!elDelta || reduit) return;
    elDelta.textContent = (v > 0 ? '+' : '−') + euro(Math.abs(v));
    elDelta.classList.toggle('is-moins', v < 0);
    elDelta.classList.remove('is-on'); void elDelta.offsetWidth; elDelta.classList.add('is-on');
  }

  /* fait defiler la petite fenetre jusqu'a l'element qui vient d'apparaitre */
  function montrer(k) {
    if (!page) return;
    var cibles = [].slice.call(page.querySelectorAll('[data-cz-hot="' + k + '"]'));
    var el = cibles[cibles.length - 1];
    if (!el) return;
    cibles.forEach(function (c) {
      c.classList.remove('cz-flash'); void c.offsetWidth; c.classList.add('cz-flash');
    });
    var pr = page.getBoundingClientRect(), r = el.getBoundingClientRect();
    var haut = r.top - pr.top + page.scrollTop;
    var visible = r.top >= pr.top + 8 && r.bottom <= pr.bottom - 8;
    if (!visible) page.scrollTo({ top: Math.max(0, haut - page.clientHeight / 3), behavior: reduit ? 'auto' : 'smooth' });
  }

  function rendre(changee) {
    var c = compter();
    var tot = BASE + c.s;
    if (changee) delta(changee.checked ? +changee.getAttribute('data-prix') : -changee.getAttribute('data-prix'));
    animerTotal(tot);
    elDetail.textContent = c.n === 0 ? 'Signature seule, sans option.'
      : c.n === cases.length ? 'Signature et les six options.'
      : 'Signature et ' + c.n + (c.n > 1 ? ' options, ' : ' option, ') + euro(c.s) + '.';
    elGo.textContent = 'pour un devis de ' + euro(tot);
    elRaz.hidden = c.n === 0;
    cases.forEach(function (x) {
      var k = x.getAttribute('data-cz-opt');
      win.classList.toggle('avec-' + k, x.checked);
      x.closest('.cz-o').classList.toggle('is-on', x.checked);
    });
    if (changee) {
      clearTimeout(liveT);
      var msg = nom(changee) + (changee.checked ? ' ajouté. ' : ' retiré. ') + 'Total ' + euro(tot) + '.';
      liveT = setTimeout(function () { elLive.textContent = msg; }, 250);
    }
  }

  cases.forEach(function (c) {
    c.addEventListener('change', function () {
      rendre(c);
      if (c.checked) montrer(c.getAttribute('data-cz-opt'));
    });
  });

  /* un clic dans la boutique coche la case correspondante */
  [].slice.call(cz.querySelectorAll('[data-cz-hot]')).forEach(function (h) {
    h.addEventListener('click', function () {
      var c = cz.querySelector('[data-cz-opt="' + h.getAttribute('data-cz-hot') + '"]');
      if (!c) return;
      c.checked = !c.checked;
      c.dispatchEvent(new Event('change'));
    });
  });

  elRaz.addEventListener('click', function () {
    var avant = compter().s;
    cases.forEach(function (c) { c.checked = false; });
    rendre(null);
    if (avant) delta(-avant);
    elLive.textContent = 'Options retirées. Total ' + euro(BASE) + '.';
    if (page) page.scrollTo({ top: 0, behavior: reduit ? 'auto' : 'smooth' });
  });

  rendre(null);

  /* pour les captures : window.__cz('logo,avis') coche ces options */
  window.__cz = function (liste) {
    var l = String(liste || '').split(',');
    cases.forEach(function (c) { c.checked = l.indexOf(c.getAttribute('data-cz-opt')) > -1 || liste === 'tout'; });
    rendre(null);
    cancelAnimationFrame(anim); affiche = BASE + compter().s; elTotal.textContent = euro(affiche);
    return { total: elTotal.textContent, detail: elDetail.textContent, go: elGo.textContent };
  };
})(document);
