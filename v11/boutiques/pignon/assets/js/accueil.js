/* Pignon : l'accueil.
   Le vélo du hero qui change de couleur et de guidon, la gamme, les vignettes du composeur,
   le guide des tailles, le simulateur de paiement et la demande d'essai. */
(function () {
  'use strict';
  var P = window.Pignon, $ = P.$, $$ = P.$$;

  function init() {
    /* ---------- Hero ---------- */
    var svg = $('#hero-velo');
    if (svg) {
      var cfg = P.composition('faubourg');
      var teintes = $('#hero-teintes'), guidons = $('#hero-guidons'), prix = $('#hero-prix'), suite = $('#hero-suite');
      teintes.innerHTML = P.COULEURS.map(function (c) {
        return '<label class="teinte" title="' + c.nom + '"><input type="radio" name="hero-c" value="' + c.id + '"' + (c.id === cfg.c ? ' checked' : '') + '>'
          + '<span style="--t:' + c.hex + '"></span><span class="sr">' + c.nom + '</span></label>';
      }).join('');
      guidons.innerHTML = P.GUIDONS.map(function (g) {
        return '<label><input type="radio" name="hero-g" value="' + g.id + '"' + (g.id === cfg.g ? ' checked' : '') + '><span>' + g.nom + '</span></label>';
      }).join('');
      var rendre = function (nouveau) {
        P.dessiner(svg, cfg, { nouveau: nouveau || [] });
        svg.setAttribute('aria-label', P.decrire(cfg));
        prix.textContent = P.euros(P.chiffrer(cfg).prix);
        suite.href = 'produit.html?' + P.versURL(cfg);
      };
      rendre();
      teintes.addEventListener('change', function (e) { cfg.c = e.target.value; rendre(); P.rouler(svg); });
      guidons.addEventListener('change', function (e) { cfg.g = e.target.value; rendre(['g']); P.rouler(svg); });
    }

    /* ---------- Gamme ---------- */
    var gamme = $('#gamme');
    if (gamme) P.MODELES.forEach(function (m) { var c = P.carteModele(m); c.setAttribute('data-apparait', ''); gamme.appendChild(c); });

    /* ---------- Vignettes des cinq choix ---------- */
    var vues = {
      cadre: ['cadre', {}],
      transmission: ['transmission', { tr: 'derailleur', c: 'bouteille' }],
      guidon: ['guidon', { g: 'course', c: 'nuit' }],
      options: ['pb', { o: ['pb', 'gb', 'dy'], c: 'ocre' }]
    };
    $$('[data-vignette]').forEach(function (img) {
      var v = vues[img.getAttribute('data-vignette')];
      if (v) img.src = P.vignette(P.composition('faubourg', v[1]), v[0]);
    });
    var nuancier = $('#pas-teintes');
    if (nuancier) nuancier.innerHTML = P.COULEURS.map(function (c) { return '<span style="background:' + c.hex + '"></span>'; }).join('');

    /* ---------- Guide des tailles ---------- */
    var guide = $('#guide');
    if (guide) P.guideTaille(guide, { choixModele: true });

    /* ---------- Trio à comparer ---------- */
    $$('[data-trio]').forEach(function (fig) {
      var m = P.modele(fig.getAttribute('data-trio')), c = P.composition(m.id);
      fig.innerHTML = '<svg role="img" aria-label="' + P.esc(P.decrire(c)) + '"></svg><figcaption><span>' + P.esc(m.nom) + '</span><span>' + P.euros(m.prix) + '</span></figcaption>';
      P.dessiner($('svg', fig), c, { mini: true });
    });

    /* ---------- Paiement ---------- */
    var simu = $('#simu');
    if (simu) P.simulateur(simu, { reglable: true, montant: 1860, min: 1190, max: 2600 });

    /* ---------- Essai en atelier ---------- */
    var form = $('#essai-form');
    if (form) {
      var selM = $('#essai-modele'), selJ = $('#essai-jour');
      selM.innerHTML = P.MODELES.map(function (m) { return '<option value="' + m.id + '">' + P.esc(m.nom) + '</option>'; }).join('');
      var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
      var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
      var d = new Date(), options = '';
      d.setDate(d.getDate() + 1);
      for (var n = 0; n < 8;) {
        d.setDate(d.getDate() + 1);
        if (d.getDay() >= 2) {                       /* atelier ouvert du mardi au samedi */
          var txt = JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + MOIS[d.getMonth()];
          options += '<option>' + txt + '</option>'; n++;
        }
      }
      selJ.innerHTML = options;
      var memo = P.memo.lire('taille', null);
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true, premier = null;
        $$('[required]', form).forEach(function (ch) {
          var valide = ch.type === 'email' ? /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(ch.value.trim()) : ch.value.trim().length > 1;
          ch.setAttribute('aria-invalid', String(!valide));
          var er = $('#' + ch.id + '-err'); if (er) er.hidden = valide;
          if (!valide) { ok = false; premier = premier || ch; }
        });
        if (!ok) { premier.focus(); return; }
        var prenom = $('#essai-prenom').value.trim(), m = P.modele(selM.value);
        var heure = ($('input[name="essai-heure"]:checked', form) || {}).value || '10 h';
        var boite = $('#essai-confirmation');
        memo = P.memo.lire('taille', null);
        var taille = memo ? (m.cadre === 'ouvert' ? memo.ouvert : memo.ferme) : null;
        boite.innerHTML = '<svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#FF5A2E" stroke="#0F231D" stroke-width="1.5"/><path d="M19 33l9 9 17-19" fill="none" stroke="#0F231D" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
          + '<h3 tabindex="-1">C’est noté, ' + P.esc(prenom) + '.</h3>'
          + '<p>Un ' + P.esc(m.nom) + (taille ? ' en taille ' + taille : '') + ' vous attendra, réglé à votre hauteur de selle. Comptez une demi-heure, tour du quartier compris.</p>'
          + '<dl><div><dt>Quand</dt><dd>' + P.esc(selJ.value) + ', ' + P.esc(heure) + '</dd></div>'
          + '<div><dt>Où</dt><dd>Atelier Pignon, 31 rue du Vélodrome, Roubaix</dd></div>'
          + '<div><dt>À apporter</dt><dd>Les chaussures avec lesquelles vous roulez</dd></div></dl>'
          + '<p class="essai__note">Pignon est une marque fictive : rien n’a été envoyé ni enregistré.</p>'
          + '<button type="button" class="btn btn--trait btn--petit" id="essai-autre">Choisir un autre créneau</button>';
        form.hidden = true; boite.hidden = false;
        $('h3', boite).focus();
        $('#essai-autre').addEventListener('click', function () { boite.hidden = true; form.hidden = false; selJ.focus(); });
      });
      form.addEventListener('input', function (e) {
        if (e.target.getAttribute('aria-invalid') === 'true') {
          e.target.setAttribute('aria-invalid', 'false');
          var er = $('#' + e.target.id + '-err'); if (er) er.hidden = true;
        }
      });
    }
    P.observer(document);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
