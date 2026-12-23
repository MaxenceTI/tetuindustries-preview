/* Essai « Combien coûte vraiment une boutique Shopify » (23/12/2026) : calculateur de première année.
   Tous les prix viennent de l'article (sources en bas de page, relevés le 23/12/2026) ; rien n'est envoyé ni enregistré.
   Sans script, le calculateur reste caché et le texte « Trois budgets » ([data-cs-sans]) le remplace. */
(function () {
  'use strict';
  var d = document, app = d.querySelector('[data-cs]');
  if (!app) return;
  var form = app.querySelector('[data-cs-form]');
  if (!form) return;

  /* ---------- Prix (sources dans la page) ---------- */
  var USD = 1.069; /* BCE, 22/12/2026 : 1 € = 1,0690 $ */
  var FORFAITS = {
    basic: { nom: 'Basic', annuel: 27, mensuel: 36, taux: 0.015 },
    grow: { nom: 'Grow', annuel: 79, mensuel: 105, taux: 0.013 },
    advanced: { nom: 'Advanced', annuel: 289, mensuel: 384, taux: 0.011 }
  };
  var DOMAINES = { fr: { nom: 'En .fr', an1: 5.99, ensuite: 9.35 }, com: { nom: 'En .com', an1: 10.19, ensuite: 17.15 } };
  var APPS = {
    avis: { nom: 'avis clients', dollarsAn: 15 * 12 },
    emails: { nom: 'e-mails et SMS', dollarsAn: 20 * 12 },
    cookies: { nom: 'bandeau cookies', dollarsAn: 100 }
  };
  var CREATION = {
    vous: { nom: 'Vous-même', prix: 0 },
    agence: { nom: 'Agence, budget médian publié', prix: 15000 },
    signature: { nom: 'Signature, TETU Industries', prix: 2900, tetu: 'Signature comprend' },
    'signature-plus': { nom: 'Signature+, TETU Industries', prix: 3500, tetu: 'Signature+ comprend tout Signature, soit' }
  };
  var CAS = {
    'seul': { forfait: 'basic', paiement: 'annuel', domaine: 'fr', theme: 'gratuit', app: [], createur: 'vous' },
    'seul-plus': { forfait: 'basic', paiement: 'annuel', domaine: 'fr', theme: '100', app: ['avis', 'cookies'], createur: 'vous' },
    'signature': { forfait: 'basic', paiement: 'annuel', domaine: 'fr', theme: 'compris', app: [], createur: 'signature' }
  };

  /* ---------- Format français ---------- */
  var nf0 = new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 0 });
  var nf2 = new Intl.NumberFormat('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
  function euros(v, exact) {
    var r = Math.round(v * 100) / 100;
    var s = (exact && r < 100 && r % 1 !== 0) ? nf2.format(r) : nf0.format(Math.round(r));
    return s.replace(/ /g, ' ') + ' €';
  }
  function nombre(name, def, min, max) {
    var el = form.elements[name], v = el ? parseFloat(String(el.value).replace(',', '.')) : NaN;
    if (!isFinite(v)) v = def;
    return Math.min(max, Math.max(min, v));
  }
  function choix(name) { var el = form.querySelector('input[name="' + name + '"]:checked'); return el ? el.value : ''; }
  function q(sel) { return app.querySelector(sel); }
  function ecrire(sel, txt) { var el = q(sel); if (el && el.textContent !== txt) el.textContent = txt; return el; }

  var themeCompris = form.querySelector('input[name="theme"][value="compris"]');
  var themesAchat = form.querySelectorAll('input[name="theme"]:not([value="compris"])');
  var freelance = q('[data-cs-freelance]'), freelanceAide = q('[data-cs-freelance-aide]');
  var noteTetu = q('[data-cs-tetu]'), noteTetuT = q('[data-cs-tetu-t]');
  var dernierTheme = 'gratuit', reduit = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Avec Signature ou Signature+, le thème est construit sur mesure : il est compris, les thèmes à acheter sont grisés. */
  function regleTheme(createur) {
    var tetu = createur === 'signature' || createur === 'signature-plus';
    themeCompris.disabled = !tetu;
    Array.prototype.forEach.call(themesAchat, function (x) { x.disabled = tetu; });
    if (tetu) {
      var c = choix('theme'); if (c && c !== 'compris') dernierTheme = c;
      themeCompris.checked = true;
    } else if (themeCompris.checked) {
      var r = form.querySelector('input[name="theme"][value="' + dernierTheme + '"]') || themesAchat[0];
      r.checked = true;
    }
  }

  function calculer() {
    var f = FORFAITS[choix('forfait')] || FORFAITS.basic, annuel = choix('paiement') !== 'mensuel';
    var dom = DOMAINES[choix('domaine')] || DOMAINES.fr, createur = choix('createur') || 'vous';
    regleTheme(createur);
    var theme = choix('theme');

    var abo = (annuel ? f.annuel : f.mensuel) * 12;
    var themeD = theme === '100' ? 100 : theme === '500' ? 500 : 0;
    var appsD = 0, nomsApps = [];
    Array.prototype.forEach.call(form.querySelectorAll('input[name="app"]:checked'), function (x) {
      var a = APPS[x.value]; if (a) { appsD += a.dollarsAn; nomsApps.push(a.nom); }
    });
    var autresN = Math.round(nombre('autresN', 0, 0, 30)), autresP = nombre('autresP', 15, 0, 500);
    if (autresN > 0) { appsD += autresN * autresP * 12; nomsApps.push(autresN + (autresN > 1 ? ' autres' : ' autre')); }
    var apps = appsD / USD, themeE = themeD / USD;

    var crea = 0, creaD = '';
    if (createur === 'freelance') {
      var j = nombre('jours', 10, 0, 200), t = nombre('tjm', 150, 0, 2000);
      crea = j * t; creaD = 'Freelance : ' + nf0.format(j).replace(/ /g, ' ') + (j > 1 ? ' jours' : ' jour') + ' à ' + euros(t) + ' par jour';
    } else {
      var c = CREATION[createur] || CREATION.vous; crea = c.prix; creaD = c.nom;
    }
    if (freelance) freelance.hidden = createur !== 'freelance';
    if (freelanceAide) freelanceAide.hidden = createur !== 'freelance';
    var ct = CREATION[createur];
    if (noteTetu) noteTetu.hidden = !(ct && ct.tetu);
    if (noteTetuT && ct && ct.tetu) noteTetuT.textContent = ct.tetu;

    var an1 = abo + dom.an1 + themeE + apps + crea;
    var ensuite = abo + dom.ensuite + apps;

    /* Frais de carte standard sur les ventes */
    var ca = nombre('ca', 2000, 0, 1000000), panier = nombre('panier', 45, 1, 10000);
    var frais = ca > 0 ? ca * f.taux + (ca / panier) * 0.25 : 0;

    var tot = ecrire('[data-cs-total]', euros(an1));
    ecrire('[data-cs-colle]', euros(an1));
    ecrire('[data-cs-ensuite]', euros(ensuite));
    ecrire('[data-cs-l="abonnement"]', euros(abo));
    ecrire('[data-cs-d="abonnement"]', f.nom + ', paiement ' + (annuel ? 'annuel (' + f.annuel : 'mensuel (' + f.mensuel) + ' € par mois)');
    ecrire('[data-cs-l="domaine"]', euros(dom.an1, true));
    ecrire('[data-cs-d="domaine"]', dom.nom + ', puis ' + nf2.format(dom.ensuite) + ' € par an');
    ecrire('[data-cs-l="theme"]', euros(themeE));
    ecrire('[data-cs-d="theme"]', theme === 'compris' ? 'Construit sur mesure, compris dans l’offre' : themeD ? 'Thème payant, ' + themeD + ' $, une fois' : 'Thème gratuit');
    ecrire('[data-cs-l="apps"]', euros(apps));
    ecrire('[data-cs-d="apps"]', nomsApps.length ? nomsApps.join(', ').replace(/^./, function (m) { return m.toUpperCase(); }) + ' : ' + nf0.format(Math.round(appsD)).replace(/ /g, ' ') + ' $ par an' : 'Aucune application payante');
    ecrire('[data-cs-l="creation"]', euros(crea));
    ecrire('[data-cs-d="creation"]', creaD);
    ecrire('[data-cs-ventes]', ca > 0 ? 'environ ' + euros(frais) + ' par mois' : '0 €');

    if (tot && !reduit && tot.getAttribute('data-v') !== String(Math.round(an1))) {
      tot.classList.remove('is-maj'); void tot.offsetWidth; tot.classList.add('is-maj');
    }
    if (tot) tot.setAttribute('data-v', String(Math.round(an1)));
  }

  /* ---------- Cas de départ ---------- */
  var presets = app.querySelectorAll('[data-cs-preset]');
  function marquer(nom) { Array.prototype.forEach.call(presets, function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-cs-preset') === nom)); }); }
  function appliquer(nom) {
    var c = CAS[nom]; if (!c) return;
    ['forfait', 'paiement', 'domaine', 'createur'].forEach(function (k) {
      var r = form.querySelector('input[name="' + k + '"][value="' + c[k] + '"]'); if (r) r.checked = true;
    });
    regleTheme(c.createur);
    if (c.theme !== 'compris') { var t = form.querySelector('input[name="theme"][value="' + c.theme + '"]'); if (t) t.checked = true; dernierTheme = c.theme; }
    Array.prototype.forEach.call(form.querySelectorAll('input[name="app"]'), function (x) { x.checked = c.app.indexOf(x.value) > -1; });
    form.elements.autresN.value = '0';
    marquer(nom); calculer();
  }
  Array.prototype.forEach.call(presets, function (b) {
    b.addEventListener('click', function () { appliquer(b.getAttribute('data-cs-preset')); });
  });
  form.addEventListener('change', function () { marquer(''); calculer(); });
  form.addEventListener('input', function (e) { if (e.target && e.target.type === 'number') { marquer(''); calculer(); } });
  form.addEventListener('submit', function (e) { e.preventDefault(); });


  app.hidden = false;
  var sans = d.querySelector('[data-cs-sans]'); if (sans) sans.hidden = true;
  calculer();
})();
