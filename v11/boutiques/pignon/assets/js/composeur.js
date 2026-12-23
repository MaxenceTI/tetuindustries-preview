/* Pignon : la fiche et son composeur.
   Cinq choix (cadre, couleur, transmission, guidon, options). À chaque changement : le vélo est
   redessiné, les roues font un quart de tour, le prix, le poids et le délai sont recalculés,
   et l'adresse de la page garde la composition. */
(function () {
  'use strict';
  var P = window.Pignon, $ = P.$, $$ = P.$$;

  function init() {
    var form = $('#composeur');
    if (!form) return;
    var lu = P.depuisURL(location.search), cfg = lu.cfg, m = P.modele(cfg.m);
    var svg = $('#velo'), report = $('#report');
    var guide, simu;

    /* Taille reportée depuis le guide, si l'adresse n'en impose pas une */
    var memo = P.memo.lire('taille', null);
    if (!lu.tailleDonnee && memo) {
      var t = m.cadre === 'ouvert' ? memo.ouvert : memo.ferme;
      if (P.existe(P.TAILLES, t)) {
        cfg.t = t;
        report.hidden = false;
        report.textContent = 'Taille ' + t + ' reportée depuis le guide des tailles, pour ' + P.cm(memo.ej) + ' d’entrejambe.';
      }
    }

    /* ---------- Textes du modèle ---------- */
    document.title = m.nom + '\u00a0: vélo ' + m.usage.toLowerCase() + ' à composer | Pignon';
    $('#fiche-nom').textContent = m.nom;
    $('#fil-nom').textContent = m.nom;
    $('#fiche-usage').textContent = m.usage;
    $('#fiche-accroche').textContent = m.accroche;
    $('#fiche-texte').textContent = m.texte;
    $$('[data-nom]').forEach(function (e) { e.textContent = m.nom; });
    $('#modeles-nav').innerHTML = P.MODELES.map(function (x) {
      return '<a href="produit.html?modele=' + x.id + '"' + (x.id === m.id ? ' aria-current="true"' : '') + '>' + P.esc(x.nom) + '</a>';
    }).join('');
    $('#specs').innerHTML = [
      ['Usage', m.usage + ', ' + m.terrain.toLowerCase()],
      ['Distance', m.distance],
      ['Cadre et fourche', 'Acier au chrome-molybdène, ' + (m.cadre === 'ouvert' ? 'cadre ouvert' : 'cadre fermé') + ', peinture poudre'],
      ['Roues', '700C, jantes aluminium double paroi, 28 rayons'],
      ['Pneus', m.pneu + ' mm' + (m.flanc ? ', flancs beiges' : '') + ', renfort anti-crevaison'],
      ['Freins', 'Sur jante, à tirage direct'],
      ['Pédalier', 'Plateau unique de 44 dents, manivelles de 170 mm'],
      ['Charge au porte-bagages', m.charge + ' kg'],
      ['Tailles', 'S, M, L, XL'],
      ['Garantie', 'Cadre et fourche 10 ans, composants 2 ans']
    ].map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + P.esc(r[1]) + '</dd></div>'; }).join('');

    /* ---------- Les cinq choix ---------- */
    function delta(n) { return n ? '+ ' + P.euros(n) : 'Inclus'; }
    function tuile(type, nom, groupe, x, zone, sur) {
      return '<label class="tuile"><input type="' + type + '" name="' + groupe + '" value="' + x.id + '">'
        + '<span class="tuile__in"><span class="tuile__vue"><img alt="" width="96" height="64" data-zone="' + zone + '" data-sur="' + sur + '" data-id="' + x.id + '"></span>'
        + '<span class="tuile__nom">' + P.esc(nom) + '</span><span class="tuile__txt">' + P.esc(x.txt) + '</span>'
        + '<span class="tuile__prix">' + delta(x.prix) + '</span></span><span class="tuile__marque" aria-hidden="true"></span></label>';
    }
    $('#c-taille').innerHTML = P.TAILLES.map(function (x) {
      return '<label class="tuile tuile--taille"><input type="radio" name="t" value="' + x.id + '"><span class="tuile__in">'
        + '<span class="tuile__nom">' + x.id + '</span><span class="tuile__txt">' + x.stature[0] + ' à ' + x.stature[1] + '<span class="unite"> cm</span></span></span><span class="tuile__marque" aria-hidden="true"></span></label>';
    }).join('');
    $('#c-couleur').innerHTML = P.COULEURS.map(function (x) {
      return '<label class="teinte" title="' + x.nom + '"><input type="radio" name="c" value="' + x.id + '"><span style="--t:' + x.hex + '"></span><span class="sr">' + x.nom + '</span></label>';
    }).join('');
    $('#c-transmission').innerHTML = P.TRANSMISSIONS.map(function (x) { return tuile('radio', x.nom, 'tr', x, 'transmission', 'tr'); }).join('');
    $('#c-guidon').innerHTML = P.GUIDONS.map(function (x) { return tuile('radio', x.nom, 'g', x, 'guidon', 'g'); }).join('');
    $('#c-options').innerHTML = P.OPTIONS.map(function (x) { return tuile('checkbox', x.nom, 'o', x, x.id, 'o'); }).join('');

    function cocher() {
      $$('input', form).forEach(function (i) {
        if (i.name === 'o') i.checked = cfg.o.indexOf(i.value) > -1;
        else if (i.type === 'radio') i.checked = cfg[i.name] === i.value;
      });
    }
    /* Les vignettes sont des recadrages du vrai dessin : elles suivent la couleur choisie. */
    function vignettes() {
      $$('img[data-zone]', form).forEach(function (img) {
        var s = { t: cfg.t, c: cfg.c, tr: cfg.tr, g: cfg.g, o: [] }, sur = img.getAttribute('data-sur'), id = img.getAttribute('data-id');
        if (sur === 'o') s.o = id === 'pb' ? ['pb', 'gb'] : [id]; else s[sur] = id;
        img.src = P.vignette(P.composition(cfg.m, s), img.getAttribute('data-zone'));
      });
    }

    /* ---------- Chiffres ---------- */
    var avant = {};
    function poser(id, texte) {
      var e = $(id);
      if (e.textContent === texte) return;
      e.textContent = texte;
      if (avant[id] !== undefined && !P.calme) { e.classList.remove('bat'); void e.offsetWidth; e.classList.add('bat'); }
      avant[id] = texte;
    }
    function chiffres() {
      var ch = P.chiffrer(cfg), tr = P.transmission(cfg.tr), gu = P.guidon(cfg.g), co = P.couleur(cfg.c);
      poser('#v-prix', P.euros(ch.prix));
      poser('#v-poids', P.kg(ch.poids));
      poser('#v-delai', P.jours(ch.jours));
      $('#val-taille').textContent = 'Taille ' + cfg.t;
      $('#val-couleur').textContent = co.nom;
      $('#val-transmission').textContent = tr.nom;
      $('#val-guidon').textContent = gu.nom;
      $('#val-options').textContent = cfg.o.length ? P.pluriel(cfg.o.length, 'option', 'options') : 'Aucune';
      var lignes = [['Cadre', m.nom + ', taille ' + cfg.t + ', ' + co.nom.toLowerCase(), P.euros(m.prix)],
        ['Transmission', tr.nom, delta(tr.prix)], ['Guidon', gu.nom, delta(gu.prix)]];
      cfg.o.forEach(function (id, i) { var o = P.option(id); lignes.push([i ? '' : 'Options', o.nom, delta(o.prix)]); });
      $('#recap-liste').innerHTML = lignes.map(function (l) { return '<div><dt>' + l[0] + '</dt><dd>' + P.esc(l[1]) + '</dd><dd>' + l[2] + '</dd></div>'; }).join('');
      $('#recap-total').textContent = P.euros(ch.prix);
      var e = P.echeancier(ch.prix, 4);
      $('#recap-fois').innerHTML = 'Ou 4 paiements de ' + P.euros(e.mensualite, e.mensualite % 1 !== 0) + ' sans frais. <a href="#paiement">Choisir un autre rythme</a>';
      $('#recap-delai').textContent = 'Assemblé à Strasbourg en ' + P.jours(ch.jours) + ', puis 2 à 4 jours de transport';
      $('#annonce').textContent = m.nom + '\u00a0: ' + P.euros(ch.prix) + ', ' + P.kg(ch.poids) + ', assemblage en ' + P.jours(ch.jours) + '.';
      if (simu) simu.fixer(ch.prix);
    }
    function dessiner(nouveau) {
      P.dessiner(svg, cfg, { nouveau: nouveau || [] });
      svg.setAttribute('aria-label', P.decrire(cfg));
    }
    function adresse() {
      try { history.replaceState(null, '', '?' + P.versURL(cfg) + location.hash); } catch (err) { /* adresse locale */ }
    }

    form.addEventListener('change', function (e) {
      var i = e.target, nouveau = [];
      if (i.name === 'o') {
        cfg.o = P.OPTIONS.map(function (o) { return o.id; }).filter(function (id) { return $('input[name="o"][value="' + id + '"]', form).checked; });
        if (i.checked) nouveau = [i.value];
      } else if (i.type === 'radio' && cfg[i.name] !== undefined) {
        cfg[i.name] = i.value;
        if (i.name === 'tr' || i.name === 'g') nouveau = [i.name];
        if (i.name === 't') { report.hidden = true; if (guide) guide.rafraichir(); }
      } else return;
      dessiner(nouveau);
      P.rouler(svg);
      chiffres();
      adresse();
      if (i.name === 'c' || i.name === 't') { vignettes(); if (guide) guide.rafraichir(); }
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      P.Panier.ajouter(cfg);
      P.Panier.envoyer(svg, $('#ajouter'));
    });

    /* ---------- Guide des tailles, sur la fiche ---------- */
    guide = P.guideTaille($('#guide'), {
      modele: function () { return cfg.m; },
      cfg: function () { return cfg; },
      surChoix: function (taille, r) {
        cfg.t = taille;
        cocher(); dessiner(); P.rouler(svg); chiffres(); adresse(); vignettes(); guide.rafraichir();
        report.hidden = false;
        report.textContent = 'Taille ' + taille + ' reportée depuis le guide des tailles, pour ' + P.cm(r.ej) + ' d’entrejambe.';
        P.dire('Taille ' + taille + ' reportée sur votre ' + m.nom + '.');
        var cible = $('#etape-cadre');
        cible.scrollIntoView({ behavior: P.calme ? 'auto' : 'smooth', block: 'center' });
        var coche = $('input[name="t"]:checked', form); if (coche) coche.focus({ preventScroll: true });
      }
    });
    simu = P.simulateur($('#simu'), { montant: P.chiffrer(cfg).prix, libelle: 'Votre ' + m.nom });

    cocher(); dessiner(); chiffres(); vignettes();
    P.rouler(svg);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
