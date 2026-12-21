/* Essai : trois modèles de la liste des options (essai-options-a, -b, -c).
   Un seul état (option -> nombre de lots), un seul rendu : devis, totaux, cases, groupes, aperçu de boutique,
   carte de l'espace client. Sans JS, la liste et les prix restent lisibles. */
(function () {
  'use strict';
  var d = document, racine = d.querySelector('[data-eo]');
  if (!racine) return;
  var BASE = 2900, LOT_MAX = 5, BASE_PIECES = 20;
  var $$ = function (s, el) { return Array.prototype.slice.call((el || racine).querySelectorAll(s)); };
  var reduit = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var eur = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0€'; };

  /* catalogue lu dans le HTML, dans l'ordre d'affichage du modèle A (le même partout) */
  var ordre = [], opt = {};
  $$('[data-eo-opt]').forEach(function (el) {
    var id = el.getAttribute('data-eo-opt');
    if (opt[id]) return;
    ordre.push(id);
    opt[id] = { id: id, nom: el.getAttribute('data-nom'), prix: +el.getAttribute('data-prix'), unite: el.getAttribute('data-unite'),
      lotN: +el.getAttribute('data-lot-n') || 0, lotU: el.getAttribute('data-lot-u') || '' };
  });
  var ORDRE_REF = ['produits', 'textes', 'photos', 'scene', 'logo', 'pages', 'blog', 'anglais', 'avis', 'mail'];
  ordre.sort(function (a, b) { return ORDRE_REF.indexOf(a) - ORDRE_REF.indexOf(b); });

  var sel = {}; // id -> lots (absent = non choisi)
  var live = d.createElement('p');
  live.className = 'sr-only'; live.setAttribute('aria-live', 'polite');
  racine.appendChild(live);
  $$('output').forEach(function (o) { o.setAttribute('aria-live', 'off'); });

  function prixDe(id) { var o = opt[id]; return o.prix * (o.lotN ? sel[id] : 1); }
  function total() { var t = BASE; for (var k in sel) t += prixDe(k); return t; }
  function nb() { return Object.keys(sel).length; }
  function quantite(id) { var o = opt[id]; return (o.lotN * sel[id]) + '\u00a0' + o.lotU; }
  function dire(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 40); }

  /* ---------- rendu ---------- */
  var avant = {};
  function rendre(neuf) {
    var t = total(), n = nb(), opts = t - BASE;
    $$('[data-eo-total]').forEach(function (el) { el.textContent = eur(t); });
    $$('[data-eo-opttot]').forEach(function (el) { el.textContent = eur(opts); });
    $$('[data-eo-resume]').forEach(function (el) {
      var barreA = el.closest('.eo-a-barre');
      el.textContent = n ? (barreA ? '+ ' : 'Signature + ') + n + ' option' + (n > 1 ? 's' : '') : (barreA ? 'sans option' : 'Signature seule');
    });
    $$('[data-eo-vide]').forEach(function (el) { el.hidden = n > 0; });
    $$('[data-eo-lignes]').forEach(function (ul) {
      $$('li:not(.est-base)', ul).forEach(function (li) { li.remove(); });
      ordre.forEach(function (id) {
        if (!sel[id]) return;
        var o = opt[id], li = d.createElement('li'), s = d.createElement('span'), sm = d.createElement('small'), b = d.createElement('b');
        s.textContent = o.nom;
        sm.textContent = o.lotN ? quantite(id) : o.unite;
        s.appendChild(sm); b.textContent = eur(prixDe(id));
        li.appendChild(s); li.appendChild(b);
        if (id === neuf && !reduit) li.className = 'est-neuf';
        ul.appendChild(li);
      });
    });
    ordre.forEach(function (id) {
      var on = !!sel[id];
      $$('[data-eo-opt="' + id + '"]').forEach(function (el) { el.classList.toggle('est-on', on); });
      $$('[data-eo-add="' + id + '"]').forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('[data-eo-check="' + id + '"]').forEach(function (c) { c.checked = on; });
      $$('[data-eo-lots="' + id + '"]').forEach(function (l) { l.hidden = !on; });
      if (on && opt[id].lotN) {
        $$('[data-eo-n="' + id + '"]').forEach(function (o) { o.textContent = quantite(id); });
        $$('[data-eo-moins="' + id + '"]').forEach(function (b) { b.disabled = sel[id] <= 1; });
        $$('[data-eo-plus="' + id + '"]').forEach(function (b) { b.disabled = sel[id] >= LOT_MAX; });
      }
      $$('[data-eo-esp-b="' + id + '"]').forEach(function (b) { b.classList.toggle('est-choisi', on); });
    });
    $$('[data-eo-grp-tout]').forEach(function (c) {
      var m = c.getAttribute('data-membres').split(' '), k = m.filter(function (id) { return sel[id]; }).length;
      c.checked = k === m.length; c.indeterminate = k > 0 && k < m.length;
      var art = c.closest('.eo-grp');
      if (art) { art.classList.toggle('est-on', k === m.length); art.classList.toggle('est-part', k > 0 && k < m.length); }
    });
    var shop = racine.querySelector('[data-eo-shop]');
    if (shop) {
      ordre.forEach(function (id) { shop.classList.toggle('a-' + id, !!sel[id]); });
      var lp = sel.produits || 0;
      $$('[data-eo-nbp]', shop).forEach(function (el) { el.textContent = BASE_PIECES + 10 * lp; });
      $$('[data-eo-nbplus]', shop).forEach(function (el) { el.textContent = 10 * (lp || 1); });
      if (neuf && sel[neuf] && !reduit && !avant[neuf]) {
        $$('.on-' + neuf, shop).forEach(function (el) {
          el.classList.remove('eo-flash'); void el.offsetWidth; el.classList.add('eo-flash');
          setTimeout(function () { el.classList.remove('eo-flash'); }, 1800);
        });
        amener(shop, neuf);
      }
    }
    if (neuf && !reduit) {
      $$('.eo-a-barre, .eo-colle').forEach(function (b) { b.classList.remove('bat'); void b.offsetWidth; b.classList.add('bat'); });
    }
    avant = {}; for (var k in sel) avant[k] = true;
  }

  /* dans l'aperçu (colonne qui défile), amène à l'écran l'élément qui vient d'arriver */
  function amener(shop, id) {
    var corps = shop.closest('.eo-colle-corps');
    if (!corps || !corps.offsetParent || corps.scrollHeight <= corps.clientHeight + 4) return;
    var el = $$('.on-' + id, shop).filter(function (x) { return x.offsetParent; })[0];
    if (!el) return;
    var r = el.getBoundingClientRect(), rc = corps.getBoundingClientRect();
    if (r.top >= rc.top && r.bottom <= rc.bottom) return;
    var y = corps.scrollTop + r.top - rc.top - rc.height / 3;
    try { corps.scrollTo({ top: y, behavior: reduit ? 'auto' : 'smooth' }); } catch (e) { corps.scrollTop = y; }
  }

  /* ---------- actions ---------- */
  function poser(id, on, quiet) {
    var avait = !!sel[id];
    if (on && !avait) sel[id] = 1;
    if (!on && avait) delete sel[id];
    rendre(on && !avait ? id : null);
    if (on && !avait) montrerEspace(id);
    if (!quiet && avait !== on) dire(opt[id].nom + (on ? ' ajouté au devis. ' : ' retiré du devis. ') + 'Total ' + eur(total()) + '.');
  }
  function lots(id, delta) {
    if (!sel[id]) return;
    var v = Math.max(1, Math.min(LOT_MAX, sel[id] + delta));
    if (v === sel[id]) return;
    sel[id] = v; rendre(null);
    dire(opt[id].nom + ' : ' + quantite(id) + ', ' + eur(prixDe(id)) + '. Total ' + eur(total()) + '.');
  }

  racine.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-eo-add]'))) { var id = b.getAttribute('data-eo-add'); poser(id, !sel[id]); return; }
    if ((b = e.target.closest('[data-eo-moins]'))) { lots(b.getAttribute('data-eo-moins'), -1); return; }
    if ((b = e.target.closest('[data-eo-plus]'))) { lots(b.getAttribute('data-eo-plus'), 1); return; }
    if ((b = e.target.closest('[data-eo-filtre]'))) { filtrer(b); return; }
    if ((b = e.target.closest('[data-eo-esp-b]'))) { montrerEspace(b.getAttribute('data-eo-esp-b')); return; }
    if ((b = e.target.closest('.eo-colle-b'))) {
      var aside = b.closest('.eo-colle'), ouvert = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      aside.classList.toggle('ouvert', ouvert);
    }
  });
  racine.addEventListener('change', function (e) {
    var c = e.target;
    if (c.hasAttribute('data-eo-check')) { poser(c.getAttribute('data-eo-check'), c.checked); return; }
    if (c.hasAttribute('data-eo-grp-tout')) {
      var m = c.getAttribute('data-membres').split(' '), tous = m.every(function (id) { return sel[id]; });
      var on = !tous, dernier = null;
      m.forEach(function (id) { if (on && !sel[id]) { sel[id] = 1; dernier = id; } if (!on) delete sel[id]; });
      rendre(dernier);
      if (dernier) montrerEspace(m[0]);
      dire((on ? 'Groupe ajouté : ' : 'Groupe retiré : ') + m.map(function (id) { return opt[id].nom; }).join(', ') + '. Total ' + eur(total()) + '.');
    }
  });

  /* ---------- A : filtres ---------- */
  var filtreLive = racine.querySelector('[data-eo-filtre-live]');
  function filtrer(btn) {
    var f = btn.getAttribute('data-eo-filtre'), n = 0;
    $$('[data-eo-filtre]').forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
    $$('[data-eo-carte]').forEach(function (c) {
      var ok = f === 'tout' || c.getAttribute('data-obj').split(' ').indexOf(f) > -1;
      c.hidden = !ok;
      if (ok) n++;
      if (ok && !reduit) { c.classList.remove('vient'); void c.offsetWidth; c.classList.add('vient'); c.style.animationDelay = Math.min(n - 1, 6) * 45 + 'ms'; }
    });
    if (filtreLive) filtreLive.textContent = n + ' options affichées' + (f === 'tout' ? '.' : ' : ' + btn.firstChild.textContent + '.');
  }

  /* ---------- espace client ---------- */
  function montrerEspace(id) {
    var vu = false;
    $$('[data-eo-vig]').forEach(function (v) { var ok = v.getAttribute('data-eo-vig') === id; v.hidden = !ok; if (ok) vu = true; });
    if (!vu) return;
    $$('[data-eo-esp-b]').forEach(function (b) {
      var ok = b.getAttribute('data-eo-esp-b') === id, rang = b.parentNode;
      b.setAttribute('aria-pressed', ok ? 'true' : 'false');
      /* sur téléphone la rangée défile de côté : la pastille choisie revient dans le champ, sans bouger la page */
      if (ok && rang.scrollWidth > rang.clientWidth + 2) rang.scrollLeft = Math.max(0, b.offsetLeft - 20);
    });
  }

  /* l'aperçu n'anime que ce qui arrive après le chargement */
  var shop0 = racine.querySelector('[data-eo-shop]');
  if (shop0 && !reduit) requestAnimationFrame(function () { shop0.classList.add('anime'); });
  rendre(null);
})();
