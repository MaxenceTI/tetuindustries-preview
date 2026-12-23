/* Page Offre (mission A3, 23/12) : « Chaque offre, en clair » en onglets, et les options avec leur devis.
   Le balisage est écrit par outils-site/v12/offre-a3.js. Sans JS : les quatre fiches se lisent l'une sous
   l'autre, les options et leurs prix restent lisibles, les commandes qui ne servent qu'au devis sont masquées
   (main.css, html:not(.js)). Rien n'est envoyé : le devis part seulement dans le message de rendez-vous,
   si le visiteur clique « Parler de ce devis » (TI.resume, js/v12.js). */
(function () {
  'use strict';
  var d = document, w = window;
  var reduit = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var eur = function (n) { return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €'; };
  function $$(s, el) { return Array.prototype.slice.call((el || d).querySelectorAll(s)); }

  /* ---------- 1. Chaque offre, en clair : onglets ---------- */
  (function () {
    var oc = d.querySelector('[data-oc]');
    if (!oc) return;
    var liste = oc.querySelector('[data-oc-tabs]'), tabs = $$('[data-oc-tab]', oc), ps = $$('[data-oc-p]', oc);
    if (!liste || !tabs.length) return;
    liste.hidden = false;
    liste.setAttribute('role', 'tablist');
    liste.setAttribute('aria-label', 'Choisir une offre');
    tabs.forEach(function (t) { t.setAttribute('role', 'tab'); });
    ps.forEach(function (p) {
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-labelledby', 'oc-tab-' + p.id.replace('clair-', ''));
      p.setAttribute('tabindex', '0');
    });
    function choisir(id, focus) {
      var ok = false;
      tabs.forEach(function (t) {
        var on = t.getAttribute('data-oc-tab') === id;
        if (on) ok = true;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        if (on && focus) t.focus();
      });
      if (!ok) return false;
      ps.forEach(function (p) { p.hidden = p.id !== 'clair-' + id; });
      return true;
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { choisir(t.getAttribute('data-oc-tab'), false); });
      t.addEventListener('keydown', function (e) {
        var k = e.key, j = -1;
        if (k === 'ArrowRight') j = (i + 1) % tabs.length;
        else if (k === 'ArrowLeft') j = (i - 1 + tabs.length) % tabs.length;
        else if (k === 'Home') j = 0;
        else if (k === 'End') j = tabs.length - 1;
        if (j < 0) return;
        e.preventDefault();
        choisir(tabs[j].getAttribute('data-oc-tab'), true);
      });
    });
    /* une adresse #clair-audit (ou un lien dans la page) ouvre directement le bon onglet */
    function depuisAdresse() {
      var m = /^#clair-([a-z]+)$/.exec(w.location.hash || '');
      if (m && choisir(m[1], false)) {
        var cible = d.getElementById('clair');
        if (cible) cible.scrollIntoView({ block: 'start', behavior: reduit ? 'auto' : 'smooth' });
        return true;
      }
      return false;
    }
    if (!depuisAdresse()) choisir(tabs[0].getAttribute('data-oc-tab'), false);
    w.addEventListener('hashchange', depuisAdresse);
  })();

  /* ---------- 2. Les options et leur devis ---------- */
  var racine = d.querySelector('[data-op]');
  if (!racine) return;
  var BASES = { sig: { nom: 'Signature', sous: 'Nouvelle boutique', prix: 2900, objet: 'creation' }, plus: { nom: 'Signature+', sous: 'Refonte ou migration', prix: 3500, objet: 'refonte' } };
  var LOT_MAX = 5;
  var base = 'sig', sel = {}, ordre = [], opt = {};
  $$('[data-op-opt]', racine).forEach(function (el) {
    var id = el.getAttribute('data-op-opt');
    if (opt[id]) return;
    ordre.push(id);
    opt[id] = { nom: el.getAttribute('data-nom').replace(/\u2060/g, ''), prix: +el.getAttribute('data-prix'), unite: el.getAttribute('data-unite'),
      lotN: +el.getAttribute('data-lot-n') || 0, lotU: el.getAttribute('data-lot-u') || '', refonte: el.hasAttribute('data-refonte') };
  });
  var msg = racine.querySelector('[data-op-msg]');
  var live = d.createElement('p');
  live.className = 'sr-only'; live.setAttribute('aria-live', 'polite');
  racine.appendChild(live);
  function dire(t) { live.textContent = ''; setTimeout(function () { live.textContent = t; }, 40); }
  function prixDe(id) { var o = opt[id]; return o.prix * (o.lotN ? sel[id] : 1); }
  function total() { var t = BASES[base].prix; for (var k in sel) t += prixDe(k); return t; }
  function quantite(id) { var o = opt[id]; return (o.lotN * sel[id]) + ' ' + o.lotU; }
  function noter(t) { if (!msg) return; msg.textContent = t; msg.hidden = !t; }

  function rendre(neuf) {
    var t = total(), n = Object.keys(sel).length;
    $$('[data-op-total]', racine).forEach(function (el) { el.textContent = eur(t); });
    $$('[data-op-resume]', racine).forEach(function (el) { el.textContent = BASES[base].nom + (n ? ' + ' + n + ' option' + (n > 1 ? 's' : '') : ' seule'); });
    $$('[data-op-vide]', racine).forEach(function (el) { el.hidden = n > 0; });
    $$('[data-op-base]', racine).forEach(function (r) { r.checked = r.value === base; });
    $$('[data-op-lignes]', racine).forEach(function (ul) {
      ul.textContent = '';
      ordre.forEach(function (id) {
        if (!sel[id]) return;
        var o = opt[id], li = d.createElement('li'), s = d.createElement('span'), sm = d.createElement('small'), b = d.createElement('b');
        s.textContent = o.nom.replace(/⁠/g, '');
        sm.textContent = o.lotN ? quantite(id) : o.unite;
        s.appendChild(sm); b.textContent = eur(prixDe(id));
        li.appendChild(s); li.appendChild(b);
        if (id === neuf && !reduit) li.className = 'op-neuf';
        ul.appendChild(li);
      });
    });
    ordre.forEach(function (id) {
      var on = !!sel[id];
      $$('[data-op-opt="' + id + '"]', racine).forEach(function (el) { el.classList.toggle('est-on', on); });
      $$('[data-op-add="' + id + '"]', racine).forEach(function (b) { b.setAttribute('aria-pressed', on ? 'true' : 'false'); });
      $$('[data-op-lots="' + id + '"]', racine).forEach(function (l) { l.hidden = !on; });
      if (on && opt[id].lotN) {
        $$('[data-op-n="' + id + '"]', racine).forEach(function (o) { o.textContent = quantite(id); });
        $$('[data-op-moins="' + id + '"]', racine).forEach(function (b) { b.disabled = sel[id] <= 1; });
        $$('[data-op-plus="' + id + '"]', racine).forEach(function (b) { b.disabled = sel[id] >= LOT_MAX; });
      }
      $$('[data-op-esp="' + id + '"]', racine).forEach(function (b) { b.classList.toggle('est-choisi', on); });
    });
    $$('[data-op-tout]', racine).forEach(function (c) {
      var m = c.getAttribute('data-membres').split(' '), k = m.filter(function (id) { return sel[id]; }).length;
      c.checked = k === m.length; c.indeterminate = k > 0 && k < m.length;
      var art = c.closest('.op-grp');
      if (art) { art.classList.toggle('est-on', k === m.length); art.classList.toggle('est-part', k > 0 && k < m.length); }
    });
    var go = racine.querySelector('[data-op-go]');
    if (go) go.setAttribute('href', 'rendez-vous.html?objet=' + BASES[base].objet);
    if (neuf && !reduit) {
      var cote = racine.querySelector('[data-op-cote]');
      if (cote) { cote.classList.remove('bat'); void cote.offsetWidth; cote.classList.add('bat'); }
    }
  }

  /* Les options d'une refonte vont avec Signature+ : le devis y passe, et le dit. */
  function poser(id, on) {
    var avait = !!sel[id];
    if (on === avait) return;
    if (on) {
      sel[id] = 1;
      if (opt[id].refonte && base !== 'plus') { base = 'plus'; noter('Cette option va avec une refonte\u00a0: le devis passe à Signature+.'); }
      else noter('');
    } else delete sel[id];
    rendre(on ? id : null);
    if (on) montrerEspace(id);
    dire(opt[id].nom.replace(/⁠/g, '') + (on ? ' ajouté au devis. ' : ' retiré du devis. ') + 'Total ' + eur(total()) + '.');
  }
  function changerBase(v) {
    if (!BASES[v] || v === base) return;
    base = v;
    var retire = [];
    if (v === 'sig') ordre.forEach(function (id) { if (sel[id] && opt[id].refonte) { delete sel[id]; retire.push(opt[id].nom); } });
    noter(retire.length ? 'Retiré du devis, car réservé à une refonte : ' + retire.join(', ') + '.' : '');
    rendre(null);
    dire(BASES[v].nom + '. Total ' + eur(total()) + '.');
  }
  function lots(id, delta) {
    if (!sel[id]) return;
    var v = Math.max(1, Math.min(LOT_MAX, sel[id] + delta));
    if (v === sel[id]) return;
    sel[id] = v; rendre(null);
    dire(opt[id].nom + ' : ' + quantite(id) + ', ' + eur(prixDe(id)) + '. Total ' + eur(total()) + '.');
  }

  racine.addEventListener('click', function (e) {
    var b;
    if ((b = e.target.closest('[data-op-add]'))) { var id = b.getAttribute('data-op-add'); poser(id, !sel[id]); return; }
    if ((b = e.target.closest('[data-op-moins]'))) { lots(b.getAttribute('data-op-moins'), -1); return; }
    if ((b = e.target.closest('[data-op-plus]'))) { lots(b.getAttribute('data-op-plus'), 1); return; }
    if ((b = e.target.closest('[data-op-esp]'))) { montrerEspace(b.getAttribute('data-op-esp')); return; }
    if ((b = e.target.closest('.op-barre-b'))) {
      var cote = b.closest('[data-op-cote]'), ouvert = b.getAttribute('aria-expanded') !== 'true';
      b.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      cote.classList.toggle('ouvert', ouvert);
    }
  });
  racine.addEventListener('change', function (e) {
    var c = e.target;
    if (c.hasAttribute('data-op-base')) { changerBase(c.value); return; }
    if (c.hasAttribute('data-op-tout')) {
      var m = c.getAttribute('data-membres').split(' '), tous = m.every(function (id) { return sel[id]; }), on = !tous, dernier = null;
      m.forEach(function (id) { if (on && !sel[id]) { sel[id] = 1; dernier = id; } if (!on) delete sel[id]; });
      if (on && m.some(function (id) { return opt[id].refonte; }) && base !== 'plus') { base = 'plus'; noter('Ces options vont avec une refonte : le devis passe à Signature+.'); }
      else noter('');
      rendre(dernier);
      if (dernier) montrerEspace(m[0]);
      dire((on ? 'Ajoutées au devis : ' : 'Retirées du devis : ') + m.map(function (id) { return opt[id].nom; }).join(', ') + '. Total ' + eur(total()) + '.');
    }
  });

  /* Le devis suit vers le rendez-vous, comme l'estimation : l'offre, les options, le total. */
  var go = racine.querySelector('[data-op-go]');
  if (go && w.TI && TI.resume) go.addEventListener('click', function () {
    var noms = [BASES[base].nom].concat(ordre.filter(function (id) { return sel[id]; }).map(function (id) { return opt[id].nom + (opt[id].lotN ? ' (' + quantite(id) + ')' : ''); }));
    var tot = eur(total());
    TI.resume.garder({ de: 'compo', objet: BASES[base].objet, titre: 'Votre sélection : ' + tot,
      lignes: ['Sélection faite sur la page Offre : ' + noms.join(', ') + ', soit ' + tot + '.'] });
  });

  /* ---------- Ce que l'option donne dans l'espace client ---------- */
  function montrerEspace(id) {
    var vu = false;
    $$('[data-op-vig]', racine).forEach(function (v) { var ok = v.getAttribute('data-op-vig') === id; v.hidden = !ok; if (ok) vu = true; });
    if (!vu) return;
    $$('[data-op-esp]', racine).forEach(function (b) {
      var ok = b.getAttribute('data-op-esp') === id, rang = b.parentNode;
      b.setAttribute('aria-pressed', ok ? 'true' : 'false');
      /* sur téléphone la rangée défile de côté : la pastille choisie revient dans le champ, sans bouger la page */
      if (ok && rang.scrollWidth > rang.clientWidth + 2) rang.scrollLeft = Math.max(0, b.offsetLeft - 20);
    });
  }
  rendre(null);
})();
