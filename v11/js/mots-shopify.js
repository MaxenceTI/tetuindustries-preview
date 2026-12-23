/* =========================================================
   TETU Industries : les mots de Shopify expliqués au survol (essai du 23/12/2026)
   Va avec assets/mots-shopify/mots-shopify.css. Aucune dépendance, réutilisable sur toute page.

   Utilisation : poser data-mots sur un bloc de texte. Le script y repère les mots de la liste MOTS
   (première apparition de chaque mot dans le bloc ; data-mots="tous" pour toutes) et les transforme en
   boutons discrets. L'explication s'affiche au survol, au focus clavier et au toucher ; Échap la ferme.
   Accessibilité : chaque mot porte aria-describedby vers sa définition (texte caché mais lu) ; la bulle
   visible est décorative (aria-hidden). La bulle reste ouverte quand la souris passe dessus.
   Ignoré : liens, boutons, champs, code, titres, et tout ce qui est dans [data-mots-non].
   Sans ce script : le texte reste tel quel.
   Pour ajouter un mot : une ligne dans MOTS (motif = expression régulière, sans les bornes de mot).
   ========================================================= */
(function () {
  'use strict';
  var d = document, w = window;
  var MOTS = [
    { cle: 'theme', mot: 'Thème', motif: 'thèmes?', def: 'L’habillage de la boutique : mise en page, couleurs, polices. Les produits n’en dépendent pas.' },
    { cle: 'modele', mot: 'Modèle de page', motif: 'modèles? de pages?', def: 'La mise en page partagée par toutes les pages d’un même type, comme les fiches.' },
    { cle: 'fiche', mot: 'Fiche produit', motif: 'fiches? produits?', def: 'La page d’un produit : photos, prix, description et bouton d’achat.' },
    { cle: 'variante', mot: 'Variante', motif: 'variantes?', def: 'Une version du même produit : une taille, une couleur, un parfum.' },
    { cle: 'collection', mot: 'Collection', motif: 'collections?', def: 'Un rayon de la boutique, qui regroupe des produits : « Tasses », « Nouveautés »…' },
    { cle: 'metachamp', mot: 'Métachamp', motif: 'métachamps?', def: 'Une case en plus sur la fiche, pour une information propre à votre métier.' },
    { cle: 'application', mot: 'Application', motif: 'applications?', def: 'Un module ajouté à Shopify pour une fonction en plus, souvent payant au mois.' },
    { cle: 'domaine', mot: 'Nom de domaine', motif: 'noms? de domaine', def: 'L’adresse de votre boutique sur internet, comme votre-nom.fr.' },
    { cle: 'payments', mot: 'Shopify Payments', motif: 'Shopify Payments', def: 'Le paiement par carte fourni par Shopify, sans autre prestataire à brancher.' },
    { cle: 'tunnel', mot: 'Tunnel de commande', motif: 'tunnels? de commande', def: 'Les écrans entre le panier et la commande payée : adresse, livraison, paiement.' },
    { cle: 'abonnement', mot: 'Abonnement Shopify', motif: 'abonnements? Shopify', def: 'Ce que vous payez chaque mois à Shopify pour que la boutique reste en ligne.' },
    { cle: 'collaborateur', mot: 'Accès collaborateur', motif: '(?:accès|invitation) collaborateur(?: Shopify)?', def: 'Un accès limité pour un prestataire, sans votre mot de passe, retirable à tout moment.' },
    { cle: 'redirection', mot: 'Redirection d’URL', motif: 'redirections? d[’\']URL', def: 'L’ancienne adresse d’une page renvoie vers la nouvelle : aucun lien ne tombe dans le vide.' },
    { cle: 'administration', mot: 'Administration', motif: 'administration', def: 'L’espace réservé où vous gérez produits, commandes et réglages de la boutique.' },
    { cle: 'migration', mot: 'Migration', motif: 'migrations?', def: 'Le déménagement d’une boutique vers Shopify, avec ses produits, ses clients et ses commandes.' }
  ];
  var TI = (w.TI = w.TI || {});
  TI.motsShopify = { mots: MOTS };
  if (!d.querySelector || !d.createTreeWalker) return;

  /* espaces fines insécables avant : ; ? ! comme dans le reste du site */
  function typo(s) { return s.replace(/ ([:;?!»])/g, ' $1').replace(/« /g, '« '); }

  var re;
  try {
    re = new RegExp('(^|[^\\p{L}\\p{N}])(?:' + MOTS.map(function (m) { return '(' + m.motif + ')'; }).join('|') + ')(?![\\p{L}\\p{N}])', 'giu');
  } catch (e) { return; }
  var IGNORE = 'a, button, input, select, textarea, label, code, pre, script, style, h1, h2, h3, h4, h5, h6, .mot, [data-mots-non], [aria-hidden="true"]';

  /* définitions lues par les lecteurs d'écran, une par mot */
  var defs = d.createElement('div');
  defs.hidden = true;
  defs.className = 'mot-defs';
  MOTS.forEach(function (m) {
    var s = d.createElement('span');
    s.id = 'mot-d-' + m.cle;
    s.textContent = typo(m.def);
    defs.appendChild(s);
  });

  /* bulle visible, partagée */
  var bulle = d.createElement('div');
  bulle.className = 'mot-bulle';
  bulle.setAttribute('aria-hidden', 'true');
  bulle.innerHTML = '<b class="mot-bulle-t"></b><span class="mot-bulle-d"></span>';
  var bT = bulle.firstChild, bD = bulle.lastChild;

  function marque(bloc) {
    var tous = bloc.getAttribute('data-mots') === 'tous';
    var vus = {};
    var walker = d.createTreeWalker(bloc, 4, {
      acceptNode: function (n) {
        if (!n.nodeValue || n.nodeValue.length < 4) return 2;
        var p = n.parentNode;
        if (p && p.closest && p.closest(IGNORE)) return 2;
        return 1;
      }
    });
    var textes = [], n;
    while ((n = walker.nextNode())) textes.push(n);
    textes.forEach(function (t) {
      var v = t.nodeValue, morceaux = [], dernier = 0, m;
      re.lastIndex = 0;
      while ((m = re.exec(v))) {
        var k = -1;
        for (var g = 2; g < m.length; g++) if (m[g] !== undefined) { k = g - 2; break; }
        if (k < 0) continue;
        var cle = MOTS[k].cle;
        if (!tous && vus[cle]) continue;
        vus[cle] = true;
        var debut = m.index + m[1].length, mot = m[k + 2];
        morceaux.push({ debut: debut, fin: debut + mot.length, mot: mot, k: k });
        if (re.lastIndex === m.index) re.lastIndex++;
      }
      if (!morceaux.length) return;
      var frag = d.createDocumentFragment();
      morceaux.forEach(function (o) {
        if (o.debut > dernier) frag.appendChild(d.createTextNode(v.slice(dernier, o.debut)));
        var b = d.createElement('button');
        b.type = 'button';
        b.className = 'mot';
        b.setAttribute('data-mot', String(o.k));
        b.setAttribute('aria-describedby', 'mot-d-' + MOTS[o.k].cle);
        b.textContent = o.mot;
        frag.appendChild(b);
        dernier = o.fin;
      });
      if (dernier < v.length) frag.appendChild(d.createTextNode(v.slice(dernier)));
      t.parentNode.replaceChild(frag, t);
    });
  }

  var cur = null, via = '', tHide = 0, tShow = 0, raf = 0;
  var reduit = w.matchMedia && w.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function place() {
    raf = 0;
    if (!cur) return;
    var r = cur.getBoundingClientRect();
    var vw = d.documentElement.clientWidth, vh = w.innerHeight;
    if (r.bottom < 0 || r.top > vh) { cache(); return; }
    var bw = bulle.offsetWidth, bh = bulle.offsetHeight;
    var hd = d.querySelector('.hd-fixe .hd-in');
    var plafond = (hd ? hd.getBoundingClientRect().bottom : 0) + 8;
    var dessous = r.top - bh - 12 < plafond;
    var x = Math.round(Math.max(8, Math.min(vw - bw - 8, r.left + r.width / 2 - bw / 2)));
    var y = Math.round(dessous ? r.bottom + 10 : r.top - bh - 10);
    var fl = Math.round(Math.max(14, Math.min(bw - 14, r.left + r.width / 2 - x)));
    bulle.classList.toggle('is-dessous', dessous);
    bulle.style.setProperty('--fl', fl + 'px');
    bulle.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
  }
  function montre(el, mode) {
    clearTimeout(tHide); clearTimeout(tShow);
    var k = parseInt(el.getAttribute('data-mot'), 10);
    if (cur && cur !== el) cur.classList.remove('is-ouvert');
    cur = el; via = mode;
    el.classList.add('is-ouvert');
    bT.textContent = MOTS[k].mot;
    bD.textContent = typo(MOTS[k].def);
    bulle.classList.add('is-on');
    place();
  }
  function cache() {
    clearTimeout(tHide); clearTimeout(tShow);
    if (cur) cur.classList.remove('is-ouvert');
    cur = null; via = '';
    bulle.classList.remove('is-on');
  }
  function cacheBientot() { clearTimeout(tHide); tHide = setTimeout(cache, 160); }
  function suit() { if (cur && !raf) raf = w.requestAnimationFrame(place); }

  function branche() {
    var blocs = d.querySelectorAll('[data-mots]');
    if (!blocs.length) return;
    Array.prototype.forEach.call(blocs, marque);
    d.documentElement.classList.add('mots-pret');
    d.body.appendChild(defs);
    d.body.appendChild(bulle);

    d.addEventListener('pointerover', function (e) {
      if (e.pointerType !== 'mouse') return;
      var t = e.target.closest && e.target.closest('.mot');
      if (t) {
        clearTimeout(tHide);
        if (t === cur) return;
        clearTimeout(tShow);
        tShow = setTimeout(function () { montre(t, 'survol'); }, cur ? 0 : 70);
      } else if (bulle.contains(e.target)) {
        clearTimeout(tHide);
      }
    });
    d.addEventListener('pointerout', function (e) {
      if (e.pointerType !== 'mouse') return;
      var t = e.target.closest && e.target.closest('.mot');
      var vers = e.relatedTarget;
      if (vers && (bulle.contains(vers) || (t && t.contains(vers)))) return;
      if (t || bulle.contains(e.target)) {
        clearTimeout(tShow);
        if (via === 'survol') cacheBientot();
      }
    });
    d.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('.mot');
      if (t) {
        if (cur === t && via === 'clic') cache(); else montre(t, 'clic');
        return;
      }
      if (cur && !bulle.contains(e.target)) cache();
    });
    d.addEventListener('focusin', function (e) {
      var t = e.target;
      if (!t.classList || !t.classList.contains('mot')) return;
      var clavier = true;
      try { clavier = t.matches(':focus-visible'); } catch (er) {}
      if (clavier) montre(t, 'focus');
    });
    d.addEventListener('focusout', function (e) {
      if (cur && e.target === cur && via !== 'survol') cache();
    });
    d.addEventListener('keydown', function (e) {
      if ((e.key === 'Escape' || e.key === 'Esc') && cur) cache();
    });
    w.addEventListener('scroll', suit, { passive: true });
    w.addEventListener('resize', suit, { passive: true });
    if (reduit) bulle.classList.add('is-reduit');
  }
  TI.motsShopify.applique = function (bloc) { if (bloc) marque(bloc); };
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', branche); else branche();
})();
