/* Pignon : ce qui est commun à toutes les pages.
   Menu mobile, apparitions, message bref, cartes de modèles, simulateur de paiement
   et panier en tiroir (conservé en sessionStorage). */
(function () {
  'use strict';
  var P = window.Pignon;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var calme = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  P.$ = $; P.$$ = $$; P.calme = calme;

  function esc(s) {
    return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; });
  }
  P.esc = esc;
  P.FLECHE = '<svg class="fl" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>';

  /* Quart de tour des roues, sans attendre si l'on préfère moins de mouvement */
  P.rouler = function (svg) {
    if (calme) return;
    requestAnimationFrame(function () { requestAnimationFrame(function () { P.tourner(svg); }); });
  };

  /* ---------- Message bref ---------- */
  var bulle, minuterie;
  P.dire = function (texte) {
    if (!bulle) {
      bulle = document.createElement('p');
      bulle.className = 'bulle'; bulle.setAttribute('role', 'status'); bulle.setAttribute('aria-live', 'polite');
      document.body.appendChild(bulle);
    }
    bulle.textContent = texte;
    bulle.classList.add('est-la');
    clearTimeout(minuterie);
    minuterie = setTimeout(function () { bulle.classList.remove('est-la'); }, 3200);
  };

  /* ---------- Carte de modèle ---------- */
  P.carteModele = function (m, o) {
    o = o || {};
    var c = P.composition(m.id);
    /* Les faits de la carte decrivent la version d'entree, celle du prix "a partir de". */
    var base = P.composition(m.id, { tr: 'mono', g: 'droit', o: [] }), ch = P.chiffrer(base);
    var a = document.createElement('article');
    a.className = 'carte';
    a.setAttribute('data-modele', m.id);
    a.innerHTML = '<a class="carte__lien" href="produit.html?modele=' + m.id + '">'
      + '<div class="carte__dessin"><span class="puce carte__usage">' + esc(m.usage) + '</span>'
      + '<svg role="img" aria-label="' + esc(P.decrire(c)) + '"></svg></div>'
      + '<div class="carte__corps"><h3 class="carte__nom">' + esc(m.nom) + '</h3>'
      + '<p class="carte__accroche">' + esc(m.accroche) + '</p></div>'
      + '<div class="carte__bas"><p class="carte__faits"><span>' + esc(P.transmission(base.tr).court) + '</span><span>' + P.kg(ch.poids) + '</span></p>'
      + '<p class="carte__prix"><small>à partir de</small><strong>' + P.euros(ch.prix) + '</strong></p></div></a>'
      + (o.comparer ? '<button type="button" class="coche carte__comparer" data-comparer="' + m.id + '" aria-pressed="false">Comparer<span class="sr"> ' + esc(P.le(m)) + '</span></button>' : '');
    var svg = $('svg', a);
    P.dessiner(svg, c, {});
    a.addEventListener('mouseenter', function () { P.rouler(svg); });
    return a;
  };

  /* ---------- Apparitions au défilement ---------- */
  var io;
  P.observer = function (racine) {
    var els = $$('[data-apparait]:not(.est-vu)', racine);
    if (calme || !('IntersectionObserver' in window)) { els.forEach(function (e) { e.classList.add('est-vu'); }); return; }
    if (!io) {
      io = new IntersectionObserver(function (entrees) {
        entrees.forEach(function (en) {
          if (en.isIntersecting) {
            en.target.classList.add('est-vu'); io.unobserve(en.target);
            var v = en.target.querySelector('svg.velo');
            if (v) P.rouler(v);                     /* les roues font un quart de tour en entrant dans l'écran */
          }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: .3 });
    }
    els.forEach(function (e) { io.observe(e); });
  };

  /* ---------- Simulateur de paiement en plusieurs fois ---------- */
  var nSimu = 0;
  P.simulateur = function (racine, o) {
    o = o || {};
    var id = 'simu' + (++nSimu), montant = o.montant || 1500, n = 4;
    racine.classList.add('simu');
    racine.innerHTML = (o.reglable
      ? '<div class="simu__montant"><div class="simu__ligne"><label class="reglage__lib" for="' + id + '-m">Prix du vélo</label><output for="' + id + '-m" data-montant></output></div>'
        + '<input type="range" id="' + id + '-m" min="' + (o.min || 1100) + '" max="' + (o.max || 3000) + '" step="10" value="' + montant + '"></div>'
      : '<div class="simu__ligne"><span class="reglage__lib">' + esc(o.libelle || 'Votre composition') + '</span><output data-montant></output></div>')
      + '<fieldset class="reglage"><legend class="reglage__lib">Nombre de paiements</legend><div class="segments">'
      + P.ECHEANCIERS.map(function (e) {
        return '<label><input type="radio" name="' + id + '-n" value="' + e.n + '"' + (e.n === n ? ' checked' : '') + '><span>' + e.nom + '</span></label>';
      }).join('') + '</div></fieldset>'
      + '<div class="simu__resultat" aria-live="polite" data-resultat></div>'
      + '<p class="simu__mention" data-mention></p>';
    function rendre() {
      var e = P.echeancier(montant, n), barres = '';
      for (var i = 0; i < e.n; i++) barres += '<span style="--i:' + i + '"></span>';
      $('[data-montant]', racine).textContent = P.euros(montant);
      var suite = e.n - 1;
      $('[data-resultat]', racine).innerHTML = '<p class="simu__phrase"><strong>' + P.euros(e.premiere, e.premiere % 1 !== 0) + '</strong> à la commande, puis '
        + suite + ' prélèvements de ' + P.euros(e.mensualite, e.mensualite % 1 !== 0) + ', un par mois.</p>'
        + '<div class="simu__barres" aria-hidden="true">' + barres + '</div>'
        + '<dl class="simu__detail"><div><dt>Frais</dt><dd>' + (e.frais ? P.euros(e.frais, true) + ' (2,9\u00a0% du prix)' : 'Aucun') + '</dd></div>'
        + '<div><dt>Coût total</dt><dd>' + P.euros(e.total, e.total % 1 !== 0) + '</dd></div></dl>';
      $('[data-mention]', racine).innerHTML = e.frais
        ? 'Sur dix mois, les frais sont fixes et annoncés avant de payer. <strong>Un crédit vous engage et doit être remboursé. Vérifiez vos capacités de remboursement avant de vous engager.</strong>'
        : 'Sans frais et sans dossier : une carte bancaire suffit. Le premier paiement part à la commande, les suivants à date fixe.';
    }
    racine.addEventListener('input', function (ev) {
      if (ev.target.type === 'range') { montant = +ev.target.value; rendre(); }
    });
    racine.addEventListener('change', function (ev) {
      if (ev.target.type === 'radio') { n = +ev.target.value; rendre(); }
    });
    rendre();
    return { fixer: function (m) { montant = m; rendre(); } };
  };

  /* ---------- Panier ---------- */
  var Panier = P.Panier = {
    lignes: [],
    lire: function () {
      var l = P.memo.lire('panier', []);
      this.lignes = (Array.isArray(l) ? l : []).filter(function (x) { return x && x.cfg && P.existe(P.MODELES, x.cfg.m); })
        .map(function (x) { return { cfg: P.composition(x.cfg.m, x.cfg) }; });
    },
    ecrire: function () { P.memo.ecrire('panier', this.lignes); },
    ajouter: function (cfg) { this.lignes.push({ cfg: P.composition(cfg.m, cfg) }); this.neuve = this.lignes.length - 1; this.ecrire(); this.rendre(); },
    /* Une option ajoutée depuis le tiroir passe par la composition et le chiffrage existants. */
    option: function (i, o) { var c = this.lignes[i].cfg, l = (c.o || []).concat([o]); this.lignes[i] = { cfg: P.composition(c.m, Object.assign({}, c, { o: l })) }; this.neuve = i; this.ecrire(); this.rendre(); },
    retirer: function (i) { this.lignes.splice(i, 1); this.ecrire(); this.rendre(); },
    nombre: function () { return this.lignes.length; },
    total: function () {
      var t = 0, jours = 0;
      this.lignes.forEach(function (l) { var ch = P.chiffrer(l.cfg); t += ch.prix; jours = Math.max(jours, ch.jours); });
      return { total: t, jours: jours };
    }
  };

  var tiroir, retour;
  function construireTiroir() {
    tiroir = document.createElement('div');
    tiroir.className = 'tiroir'; tiroir.id = 'panier'; tiroir.hidden = true;
    tiroir.innerHTML = '<div class="tiroir__voile" data-fermer-panier></div>'
      + '<aside class="tiroir__panneau" role="dialog" aria-modal="true" aria-labelledby="panier-titre" tabindex="-1">'
      + '<header class="tiroir__tete"><h2 id="panier-titre">Votre panier</h2>'
      + '<button type="button" class="rond" data-fermer-panier aria-label="Fermer le panier"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button></header>'
      + '<div class="tiroir__corps" data-panier-lignes></div>'
      + '<footer class="tiroir__pied" data-panier-pied></footer></aside>';
    document.body.appendChild(tiroir);
  }

  Panier.rendre = function () {
    var n = this.nombre();
    $$('[data-panier-nombre]').forEach(function (e) { e.textContent = n; });
    $$('[data-ouvrir-panier]').forEach(function (b) {
      b.setAttribute('aria-label', 'Panier, ' + (n ? P.pluriel(n, 'vélo', 'vélos') : 'vide'));
      b.classList.toggle('a-du-contenu', n > 0);
    });
    if (!tiroir) return;
    var corps = $('[data-panier-lignes]', tiroir), pied = $('[data-panier-pied]', tiroir);
    if (!this.lignes.length) {
      corps.innerHTML = '<div class="vide"><svg viewBox="0 0 150 80" aria-hidden="true">'
        + '<circle cx="34" cy="48" r="24"/><circle cx="116" cy="48" r="24"/><path class="sol" d="M2 74h146"/></svg>'
        + '<p class="vide__titre">Deux roues, et rien entre.</p>'
        + '<p>Votre panier attend son premier vélo. Partez d’un modèle, puis changez ce que vous voulez.</p>'
        + '<a class="btn" href="produit.html">Composer mon vélo' + P.FLECHE + '</a>'
        + '<a class="lien" href="collection.html">Voir les six modèles</a></div>';
      pied.innerHTML = ''; pied.hidden = true;
      return;
    }
    pied.hidden = false;
    corps.innerHTML = '';
    this.lignes.forEach(function (l, i) {
      var c = l.cfg, m = P.modele(c.m), ch = P.chiffrer(c), lien = 'produit.html?' + P.versURL(c);
      var art = document.createElement('article');
      art.className = 'ligne' + (i === Panier.neuve ? ' est-neuve' : '');
      art.innerHTML = '<div class="ligne__haut"><a class="ligne__dessin" href="' + lien + '" aria-label="Rouvrir cette composition"><svg aria-hidden="true"></svg></a>'
        + '<div><h3 class="ligne__nom">' + esc(m.nom) + '</h3>'
        + '<p class="ligne__usage">' + P.kg(ch.poids) + ', prêt en ' + P.jours(ch.jours) + '</p>'
        + '<p class="ligne__prix">' + P.euros(ch.prix) + '</p></div></div>'
        + '<dl class="ligne__recap">' + P.resume(c).map(function (r) { return '<div><dt>' + r[0] + '</dt><dd>' + esc(r[1]) + '</dd></div>'; }).join('') + '</dl>'
        + '<p class="ligne__actions"><a href="' + lien + '">Modifier</a><button type="button" data-retirer="' + i + '">Retirer<span class="sr"> ' + esc(P.le(m)) + '</span></button></p>';
      P.dessiner($('svg', art), c, { mini: true, sol: false });
      corps.appendChild(art);
    });
    this.neuve = -1;
    /* Une seule suggestion : la première option absente du dernier vélo ajouté */
    var der = this.lignes.length - 1, cd = this.lignes[der].cfg, opt = P.OPTIONS.filter(function (o) { return (cd.o || []).indexOf(o.id) < 0; })[0];
    if (opt) {
      var sug = document.createElement('div');
      sug.className = 'sugg';
      sug.innerHTML = '<img src="' + P.vignette(P.composition(cd.m, Object.assign({}, cd, { o: (cd.o || []).concat([opt.id]) })), opt.id) + '" alt="" width="96" height="64">'
        + '<p><span class="tiroir__sur">À ajouter à votre ' + esc(P.modele(cd.m).nom) + '</span><b>' + esc(opt.nom) + '</b><span>' + esc(opt.txt || '') + '</span></p>'
        + '<button type="button" class="btn btn--petit btn--trait" data-option="' + der + '|' + opt.id + '">+ ' + P.euros(opt.prix) + '</button>';
      corps.appendChild(sug);
    }
    var t = this.total(), e = P.echeancier(t.total, 4), pret = P.pretLe(t.jours);
    pied.innerHTML = '<p class="pret"><span class="tiroir__sur">Prêt à partir de l’atelier</span><b>' + esc(pret) + '</b><span>Puis livré monté, au jour que vous choisissez.</span></p><dl class="compte">'
      + '<div><dt>' + P.pluriel(n, 'vélo', 'vélos') + '</dt><dd>' + P.euros(t.total) + '</dd></div>'
      + '<div><dt>Livraison du vélo monté</dt><dd>Comprise</dd></div>'
      + '<div class="compte__total"><dt>Total TTC</dt><dd>' + P.euros(t.total) + '</dd></div></dl>'
      + '<p class="compte__fois">Ou 4 paiements de ' + P.euros(e.mensualite, e.mensualite % 1 !== 0) + ' sans frais. Assemblage en ' + P.jours(t.jours) + '.</p>'
      + '<button type="button" class="btn btn--minium btn--plein" data-commander>Valider la commande · ' + P.euros(t.total) + P.FLECHE + '</button>'
      + '<p class="compte__note" data-fin hidden></p>';
  };

  function focalisables() {
    return $$('a[href], button:not([disabled]), input, [tabindex]:not([tabindex="-1"])', tiroir).filter(function (e) { return e.offsetParent !== null; });
  }
  /* Date de fin d'assemblage, en jours ouvrés */
  P.pretLe = function (jours) {
    var d = new Date(), n = jours;
    while (n > 0) { d.setDate(d.getDate() + 1); if (d.getDay() !== 0 && d.getDay() !== 6) n--; }
    return d.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long' });
  };
  /* Retour d'ajout : le vélo dessiné roule jusqu'au panier, le compteur rebondit, puis le tiroir s'ouvre. */
  Panier.envoyer = function (svg, depuis) {
    var cible = $('.entete [data-panier-nombre]'), a = svg && svg.getBoundingClientRect(), b = cible && cible.getBoundingClientRect();
    function fin() { if (cible && !calme) { cible.classList.remove('rebond'); void cible.offsetWidth; cible.classList.add('rebond'); } Panier.ouvrir(depuis); }
    if (calme || !a || !a.width || !b || !b.width || !svg.animate || a.bottom < 0 || a.top > window.innerHeight) { fin(); return; }
    var v = svg.cloneNode(true);
    v.removeAttribute('id'); v.removeAttribute('role'); v.removeAttribute('aria-label'); v.setAttribute('aria-hidden', 'true'); v.classList.add('vol');
    v.style.left = a.left + 'px'; v.style.top = a.top + 'px'; v.style.width = a.width + 'px'; v.style.height = a.height + 'px';
    document.body.appendChild(v);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx * .5 + 'px,' + (dy * .5 - 40) + 'px) scale(.4)', opacity: 1, offset: .55 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(.06)', opacity: .3 }], { duration: 520, easing: 'cubic-bezier(.5,0,.3,1)' }).onfinish = function () { v.remove(); fin(); };
  };
  Panier.ouvrir = function (depuis) {
    if (!tiroir) return;
    retour = depuis || document.activeElement;
    tiroir.hidden = false;
    document.documentElement.style.setProperty('--barre', (window.innerWidth - document.documentElement.clientWidth) + 'px');
    document.documentElement.classList.add('est-fige');
    requestAnimationFrame(function () {
      tiroir.classList.add('est-ouvert');
      $('.tiroir__panneau', tiroir).focus();
    });
  };
  Panier.fermer = function () {
    if (!tiroir || tiroir.hidden) return;
    tiroir.classList.remove('est-ouvert');
    document.documentElement.classList.remove('est-fige');
    setTimeout(function () { tiroir.hidden = true; }, calme ? 0 : 320);
    if (retour && retour.focus) retour.focus();
  };

  /* ---------- Pied de page ----------
     Sur téléphone, les trois colonnes de liens se replient (fermées au départ) ; l'adresse et les horaires restent visibles.
     Sans script, tout reste déplié. L'atelier dit s'il est ouvert en ce moment. */
  function pied() {
    var f = $('.pied');
    if (!f) return;
    var ouvert = $('[data-ouvert]', f);
    if (ouvert) {
      var d = new Date(), j = d.getDay(), h = d.getHours() + d.getMinutes() / 60;
      var JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
      if (j >= 2 && !P.ferie(d) && h >= 10 && h < 18.5) ouvert.textContent = 'Ouvert jusqu’à 18\u00a0h\u00a030';
      else {
        var n = new Date(d); if (j >= 2 && h < 10 && !P.ferie(d)) n.setDate(n.getDate() - 1);
        do { n.setDate(n.getDate() + 1); } while (n.getDay() < 2 || P.ferie(n));
        var demain = new Date(d); demain.setDate(d.getDate() + 1);
        var memeJour = n.toDateString() === d.toDateString(), lendemain = n.toDateString() === demain.toDateString();
        ouvert.textContent = 'Fermé, réouverture ' + (memeJour ? 'à 10\u00a0h' : lendemain ? 'demain à 10\u00a0h' : JOURS[n.getDay()] + ' à 10\u00a0h');
      }
    }
    if (!window.matchMedia) return;
    var mq = window.matchMedia('(max-width: 640px)');
    var boutons = $$('[data-pli]', f).map(function (nav, i) {
      var h = $('h3', nav), corps = $('[data-pli-corps]', nav), b = document.createElement('button');
      corps.id = corps.id || 'pied-pli-' + (i + 1);
      b.type = 'button'; b.className = 'pied__pli'; b.setAttribute('aria-controls', corps.id);
      b.innerHTML = '<span>' + h.innerHTML + '</span><svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2v12M2 8h12"/></svg>';
      h.innerHTML = ''; h.appendChild(b);
      b.addEventListener('click', function () {
        var o = b.getAttribute('aria-expanded') !== 'true';
        b.setAttribute('aria-expanded', String(o));
        nav.classList.toggle('est-ouvert', o);
      });
      return b;
    });
    function regler() {
      boutons.forEach(function (b) {
        if (mq.matches) { b.disabled = false; b.setAttribute('aria-expanded', String(b.closest('[data-pli]').classList.contains('est-ouvert'))); }
        else { b.disabled = true; b.removeAttribute('aria-expanded'); }
      });
    }
    if (mq.addEventListener) mq.addEventListener('change', regler); else if (mq.addListener) mq.addListener(regler);
    regler();
    f.classList.add('pied--plie');
  }

  /* ---------- Mise en route ---------- */
  function init() {
    construireTiroir();
    Panier.lire();
    Panier.rendre();
    P.observer(document);
    $$('[data-annee]').forEach(function (e) { e.textContent = new Date().getFullYear(); });
    pied();

    /* Menu mobile */
    var bMenu = $('[data-menu]'), menu = $('#menu');
    function fermerMenu() {
      if (!bMenu) return;
      bMenu.setAttribute('aria-expanded', 'false');
      bMenu.setAttribute('aria-label', 'Ouvrir le menu');
      menu.classList.remove('est-ouvert');
    }
    if (bMenu && menu) {
      bMenu.addEventListener('click', function () {
        var ouvert = bMenu.getAttribute('aria-expanded') === 'true';
        if (ouvert) { fermerMenu(); return; }
        bMenu.setAttribute('aria-expanded', 'true');
        bMenu.setAttribute('aria-label', 'Fermer le menu');
        menu.classList.add('est-ouvert');
      });
      menu.addEventListener('click', function (e) { if (e.target.closest('a')) fermerMenu(); });
    }

    document.addEventListener('click', function (e) {
      var b = e.target.closest('[data-ouvrir-panier]');
      if (b) { fermerMenu(); Panier.ouvrir(b); return; }
      if (e.target.closest('[data-fermer-panier]')) { Panier.fermer(); return; }
      var r = e.target.closest('[data-retirer]');
      if (r) {
        Panier.retirer(+r.getAttribute('data-retirer'));
        P.dire('Vélo retiré du panier.');
        $('.tiroir__panneau', tiroir).focus();
        return;
      }
      var op = e.target.closest('[data-option]');
      if (op) {
        var v = op.getAttribute('data-option').split('|');
        Panier.option(+v[0], v[1]);
        P.dire('Option ajoutée à votre vélo\u00a0: ' + P.OPTIONS.filter(function (o) { return o.id === v[1]; })[0].nom.toLowerCase() + '.');
        $('.tiroir__panneau', tiroir).focus();
        return;
      }
      if (e.target.closest('[data-commander]')) {
        var fin = $('[data-fin]', tiroir);
        fin.hidden = false;
        fin.textContent = 'Commande confirmée. Vous recevez le récapitulatif par e-mail, puis un message à chaque étape de l’assemblage.';
        return;
      }
      /* un lien du tiroir vers la page courante : on ferme avant de suivre */
      if (tiroir && !tiroir.hidden && e.target.closest('.tiroir a')) Panier.fermer();
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') {
        if (tiroir && !tiroir.hidden) { Panier.fermer(); return; }
        if (bMenu && bMenu.getAttribute('aria-expanded') === 'true') { fermerMenu(); bMenu.focus(); }
      }
      if (e.key === 'Tab' && tiroir && !tiroir.hidden) {
        var f = focalisables();
        if (!f.length) return;
        var premier = f[0], dernier = f[f.length - 1], actif = document.activeElement;
        if (e.shiftKey && (actif === premier || actif === $('.tiroir__panneau', tiroir))) { e.preventDefault(); dernier.focus(); }
        else if (!e.shiftKey && actif === dernier) { e.preventDefault(); premier.focus(); }
      }
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
