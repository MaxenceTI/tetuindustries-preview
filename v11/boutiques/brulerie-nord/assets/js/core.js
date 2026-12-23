/* =========================================================================
   Brûlerie Nord : socle commun
   Dessins déclarés dans la page, dates calculées, menu, apparitions,
   panier en tiroir (conservé le temps de la visite).
   ========================================================================= */
(function () {
  'use strict';

  var BN = window.BN;
  var D = BN.dessin;
  var esc = D.esc;

  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  BN.$ = $; BN.$$ = $$;

  /* ---------- Mémoire de visite ---------- */
  BN.memoire = {
    lire: function (cle, defaut) {
      try { var v = sessionStorage.getItem(cle); return v ? JSON.parse(v) : defaut; } catch (e) { return defaut; }
    },
    ecrire: function (cle, v) { try { sessionStorage.setItem(cle, JSON.stringify(v)); } catch (e) { /* stockage indisponible */ } },
    oter: function (cle) { try { sessionStorage.removeItem(cle); } catch (e) { /* idem */ } }
  };

  /* ---------- Dessins et dates posés dans le HTML ---------- */
  BN.hydrater = function (racine) {
    $$('[data-sachet]', racine).forEach(function (el) {
      var c = BN.cafe(el.getAttribute('data-sachet'));
      if (c) el.innerHTML = D.sachet(c, { mini: el.hasAttribute('data-mini') });
    });
    $$('[data-cafetiere]', racine).forEach(function (el) { el.innerHTML = D.cafetiere(el.getAttribute('data-cafetiere')); });
    $$('[data-ico]', racine).forEach(function (el) { el.outerHTML = BN.ico(el.getAttribute('data-ico'), el.getAttribute('data-classe') || ''); });
    $$('[data-cachet]', racine).forEach(function (el) {
      var p = el.getAttribute('data-cachet').split('|');
      el.innerHTML = D.cachet(p[0], p[1], p[2]);
    });
    var sem = BN.prochaineSemaine(), torref = sem.torref;
    var reperes = { cloture: sem.cloture, torref: torref, envoi: sem.envoi, livraison: sem.livraison, repos: BN.plus(torref, 7), fin: BN.plus(torref, 35) };
    $$('[data-date]', racine).forEach(function (el) {
      var d = reperes[el.getAttribute('data-date')] || torref;
      var f = el.getAttribute('data-format');
      el.textContent = f === 'jourc' ? BN.jour(d).charAt(0).toUpperCase() + BN.jour(d).slice(1, 3) + '.\u00a0' + (d.getDate() === 1 ? '1er' : d.getDate()) : f === 'courte' ? BN.dateCourte(d) : f === 'moyenne' ? BN.dateMoyenne(d) : BN.dateLongue(d);
    });
    /* semaine à lundi férié : on le dit là où la date s'affiche */
    $$('[data-ferie]', racine).forEach(function (el) {
      el.textContent = !sem.decale ? '' : el.getAttribute('data-ferie') === 'court' ? ', le lundi est férié' : ' (' + sem.decale + ', jour férié)';
      el.hidden = !sem.decale;
    });
    $$('[data-lot]', racine).forEach(function (el) {
      var s = BN.semaineIso(torref);
      el.textContent = 'L' + String(s.an).slice(-2) + ('0' + s.sem).slice(-2);
    });
  };

  /* ---------- Message bref, lu par les lecteurs d'écran ---------- */
  var annonceEl, annonceT;
  BN.annonce = function (texte) {
    if (!annonceEl) {
      annonceEl = document.createElement('div');
      annonceEl.className = 'annonce';
      annonceEl.setAttribute('role', 'status');
      annonceEl.setAttribute('aria-live', 'polite');
      document.body.appendChild(annonceEl);
    }
    annonceEl.textContent = texte;
    void annonceEl.offsetWidth;
    annonceEl.classList.add('vue');
    clearTimeout(annonceT);
    annonceT = setTimeout(function () { annonceEl.classList.remove('vue'); }, 3200);
  };

  /* ---------- Fenêtres : ouverture, fermeture animée, clic sur le fond ---------- */
  BN.ouvrir = function (dlg) {
    if (dlg.open) return;
    dlg.classList.remove('sort');
    var sb = window.innerWidth - document.documentElement.clientWidth;
    dlg.showModal();
    if (sb > 0) document.documentElement.style.paddingRight = sb + 'px';
    document.documentElement.classList.add('est-fige');
  };
  BN.fermer = function (dlg) {
    if (!dlg.open) return;
    var fini = false;
    function fin() {
      if (fini) return; fini = true;
      dlg.classList.remove('sort');
      dlg.close();
      if (!$('dialog[open]')) { document.documentElement.classList.remove('est-fige'); document.documentElement.style.paddingRight = ''; }
    }
    if (dlg.classList.contains('tiroir')) {
      dlg.classList.add('sort');
      setTimeout(fin, 230);
    } else { fin(); }
  };
  BN.brancherFenetre = function (dlg) {
    dlg.addEventListener('cancel', function (e) { e.preventDefault(); BN.fermer(dlg); });
    dlg.addEventListener('click', function (e) {
      if (e.target === dlg || e.target.closest('[data-fermer]')) BN.fermer(dlg);
    });
  };

  /* ---------- Panier ---------- */
  var CLE = 'bn-panier';
  var P = BN.panier = {
    lignes: function () { return BN.memoire.lire(CLE, []); },
    ecrire: function (l) { BN.memoire.ecrire(CLE, l); majCompteur(true); },
    cle: function (l) { return [l.type, l.cafe, l.mouture, l.taille, l.rythme || 0].join('|'); },
    prix: function (l) {
      var c = BN.cafe(l.cafe);
      return l.type === 'abo' ? BN.prixAbo(c, l.taille) : BN.prixUnite(c, l.taille);
    },
    ajouter: function (l, options) {
      var lignes = P.lignes(), k = P.cle(l), trouve = false;
      l.qte = l.qte || 1;
      lignes.forEach(function (x) { if (P.cle(x) === k) { x.qte = Math.min(12, x.qte + l.qte); trouve = true; } });
      if (!trouve) lignes.push(l);
      P.ecrire(lignes);
      etat = 'panier';
      rendre(k);
      if (!options || options.ouvrir !== false) BN.ouvrir(tiroir);
    },
    totaux: function () {
      var lignes = P.lignes(), sous = 0, abo = 0, nb = 0, aAbo = false;
      lignes.forEach(function (l) {
        var m = P.prix(l) * l.qte;
        sous += m; nb += l.qte;
        if (l.type === 'abo') { aAbo = true; abo += m; }
      });
      var port = !lignes.length ? 0 : (aAbo || sous >= BN.FRANCO ? 0 : BN.LIVRAISON);
      return { sous: sous, abo: abo, nb: nb, aAbo: aAbo, port: port, total: sous + port };
    }
  };

  var tiroir, etat = 'panier', dernierAbo = null;

  function majCompteur(anime) {
    var nb = P.totaux().nb;
    $$('[data-panier-nb]').forEach(function (el) {
      el.textContent = nb;
      if (anime) { el.classList.remove('saute'); void el.offsetWidth; el.classList.add('saute'); }
    });
    $$('[data-panier-ouvrir]').forEach(function (b) {
      b.setAttribute('aria-label', 'Ouvrir le panier, ' + (nb ? BN.pluriel(nb, 'article', 'articles').replace(' ', ' ') : 'vide'));
    });
  }

  function detail(l) {
    var t = BN.taille(l.taille).nom, m = BN.mouture(l.mouture);
    return t + ', ' + (m.id === 'grains' ? 'en grains' : 'moulu ' + m.court.toLowerCase());
  }

  function ligneHtml(l, i, neuve) {
    var c = BN.cafe(l.cafe), abo = l.type === 'abo';
    var nom = c.nomLong || c.nom;
    var s = '<article class="ligne' + (abo ? ' ligne--abo' : '') + (neuve ? ' entre' : '') + '" style="--c:' + c.sac + '">';
    s += '<div class="ligne__vis">' + D.sachet(c, { mini: true }) + '</div>';
    s += '<div><h3 class="ligne__nom">' + esc(nom) + '</h3><p class="ligne__det">' + detail(l) + '</p></div>';
    s += '<p class="ligne__prix">' + BN.euro(P.prix(l) * l.qte) + '</p>';
    s += '<div class="ligne__bas"><div class="pas" role="group" aria-label="Quantité, ' + esc(nom) + '">';
    s += '<button type="button" data-qte="-1" data-i="' + i + '" aria-label="Retirer un sachet"' + (l.qte <= 1 ? ' disabled' : '') + '>' + BN.ico('moins') + '</button>';
    s += '<output aria-live="polite">' + l.qte + '</output>';
    s += '<button type="button" data-qte="1" data-i="' + i + '" aria-label="Ajouter un sachet"' + (l.qte >= 12 ? ' disabled' : '') + '>' + BN.ico('plus') + '</button></div>';
    s += '<button type="button" class="ligne__sup" data-sup="' + i + '">Retirer<span class="sr"> ' + esc(nom) + ' du panier</span></button></div>';
    if (abo) {
      s += '<div class="ligne__abo"><strong>Abonnement, ' + BN.rythmeTexte(l.rythme) + '</strong>';
      s += '<span>Premier envoi le ' + BN.dateLongue(BN.prochainEnvoi()) + ', puis ' + BN.euro(P.prix(l) * l.qte) + ' par envoi.</span>';
      s += '<span>Livraison offerte. Arrêt en un clic.</span></div>';
    }
    s += '</article>';
    return s;
  }

  function rendre(cleNeuve) {
    if (!tiroir) return;
    var corps = $('[data-corps]', tiroir), pied = $('[data-pied]', tiroir), titreNb = $('[data-nb]', tiroir);
    var lignes = P.lignes(), t = P.totaux();
    titreNb.textContent = etat === 'panier' && t.nb ? BN.pluriel(t.nb, 'sachet', 'sachets') : '';

    if (etat === 'merci') {
      var m = '<div class="tiroir__merci">' + D.cachet('COMMANDE NOTÉE · BRÛLERIE NORD · TOURCOING ·', 'Merci') + '<h3>C’est noté.</h3>';
      m += '<p>Le paiement n’est pas ouvert sur cette boutique\u00a0: rien n’est débité, rien n’est expédié.</p>';
      if (dernierAbo) {
        m += '<p>Votre abonnement vous attend dans votre espace. Vous pouvez déjà le décaler, le mettre en pause ou l’arrêter.</p>';
        m += '<a class="btn btn--plein" href="mon-abonnement.html">Voir mon abonnement' + BN.ico('fleche', 'ico--fl') + '</a>';
      } else {
        m += '<button type="button" class="btn btn--encre" data-fermer>Continuer la visite</button>';
      }
      m += '</div>';
      corps.innerHTML = m; pied.hidden = true;
      return;
    }

    if (!lignes.length) {
      corps.innerHTML = '<div class="tiroir__vide">' + D.sachet(BN.SELECTION, { mini: true }) + '<h3>Votre panier est vide.</h3><p>Huit cafés à la carte, torréfiés le lundi. À l’unité ou par abonnement.</p><div><a class="btn btn--encre btn--petit" href="collection.html">Voir les cafés</a><a class="btn btn--petit" href="abonnement.html">Composer un abonnement</a></div></div>';
      pied.hidden = true;
      return;
    }

    var unite = '', abos = '';
    lignes.forEach(function (l, i) {
      var h = ligneHtml(l, i, cleNeuve && P.cle(l) === cleNeuve);
      if (l.type === 'abo') abos += h; else unite += h;
    });
    corps.innerHTML = (abos ? '<p class="tiroir__groupe">Abonnement</p>' + abos : '') + (unite ? '<p class="tiroir__groupe">Achat à l’unité</p>' + unite : '') + quand() + suggestion(lignes);

    var p = '';
    if (!t.aAbo && t.sous < BN.FRANCO) {
      p += '<div class="tiroir__franco">Plus que <strong>' + BN.euro(BN.FRANCO - t.sous) + '</strong> pour la livraison offerte.<div class="tiroir__jauge" aria-hidden="true"><i style="width:' + Math.round(t.sous / BN.FRANCO * 100) + '%"></i></div></div>';
    }
    p += '<dl><div><dt>Sous-total</dt><dd>' + BN.euro(t.sous) + '</dd></div>';
    p += '<div><dt>Livraison' + (t.aAbo ? ' (abonnement)' : '') + '</dt><dd>' + (t.port ? BN.euro(t.port) : 'Offerte') + '</dd></div>';
    p += '<div class="total"><dt>À régler aujourd’hui</dt><dd>' + BN.euro(t.total) + '</dd></div></dl>';
    if (t.aAbo) {
      var rythmes = lignes.filter(function (l) { return l.type === 'abo'; }).map(function (l) { return l.rythme; });
      var meme = rythmes.every(function (r) { return r === rythmes[0]; });
      p += '<p class="tiroir__renouv">Ensuite, ' + BN.euro(t.abo) + (meme ? ' ' + BN.rythmeTexte(rythmes[0]) : ' à chaque envoi') + ' pour l’abonnement, tant que vous ne l’arrêtez pas.</p>';
    }
    p += '<button type="button" class="btn btn--plein btn--large" data-valider>Valider la commande' + BN.ico('fleche', 'ico--fl') + '</button>';
    pied.innerHTML = p; pied.hidden = false;
  }

  /* Le calendrier de la maison : torréfié le lundi, expédié le mardi, chez vous sous 48 h. */
  function quand() {
    var s = BN.prochaineSemaine();
    return '<p class="tiroir__quand">' + BN.ico('colis') + '<span>Torréfié le <b>' + BN.dateLongue(s.torref) + '</b>' + (s.decale ? ' (le lundi est férié)' : '') + ', expédié le lendemain, chez vous vers le <b>' + BN.dateLongue(s.livraison) + '</b>.</span></p>';
  }
  /* Un café de la carte qui n'est pas encore dans le panier, en sachet de 250 g. */
  function suggestion(lignes) {
    var pris = lignes.map(function (l) { return l.cafe; }), c = null;
    ['estaminet', 'beffroi', 'pave', 'ducasse'].concat(BN.CAFES.map(function (x) { return x.id; })).some(function (id) { if (pris.indexOf(id) < 0) { c = BN.cafe(id); return true; } return false; });
    if (!c) return '';
    return '<div class="propose"><p class="tiroir__groupe">Pour la semaine, aussi</p><div class="propose__l" style="--c:' + c.sac + '"><div class="ligne__vis">' + D.sachet(c, { mini: true, deco: true }) + '</div>'
      + '<div><h3 class="ligne__nom"><a href="produit.html?cafe=' + c.id + '">' + esc(c.nom) + '</a></h3><p class="ligne__det">' + esc(c.notes.join(', ')) + '</p></div>'
      + '<button type="button" class="btn btn--petit" data-ajout-rapide="' + c.id + '">Ajouter<span class="sr"> ' + esc(c.nom) + ', 250 g en grains,</span> ' + BN.euro(BN.prixUnite(c, 250)) + '</button></div></div>';
  }

  /* Le sachet file vers le panier avant l'ouverture du tiroir (sauf mouvement réduit). */
  var calme = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  BN.envol = function (source, fin) {
    var cible = $$('[data-panier-ouvrir]').filter(function (b) { return b.offsetParent !== null; })[0];
    if (calme || !source || !cible || !source.animate) { fin(); return; }
    var a = source.getBoundingClientRect(), b = cible.getBoundingClientRect();
    if (!a.width || a.bottom < 0 || a.top > window.innerHeight) { fin(); return; }
    var v = source.cloneNode(true);
    v.setAttribute('aria-hidden', 'true'); v.removeAttribute('role'); v.removeAttribute('aria-label');
    v.setAttribute('class', 'sachet envol');
    v.style.cssText = 'left:' + a.left + 'px;top:' + a.top + 'px;width:' + a.width + 'px;height:' + a.height + 'px';
    document.body.appendChild(v);
    var dx = b.left + b.width / 2 - (a.left + a.width / 2), dy = b.top + b.height / 2 - (a.top + a.height / 2);
    v.animate([{ transform: 'none', opacity: 1 }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + Math.min(.3, 50 / a.width) + ')', opacity: .4 }],
      { duration: 460, easing: 'cubic-bezier(.5,0,.2,1)' }).onfinish = function () { document.body.removeChild(v); fin(); };
  };

  function creerTiroir() {
    tiroir = document.createElement('dialog');
    tiroir.className = 'tiroir';
    tiroir.id = 'panier';
    tiroir.setAttribute('aria-labelledby', 'panier-t');
    tiroir.innerHTML = '<div class="tiroir__tete"><h2 id="panier-t">Votre panier<span data-nb></span></h2><button type="button" class="ferme" data-fermer aria-label="Fermer le panier">' + BN.ico('croix') + '</button></div><div class="tiroir__corps" data-corps></div><div class="tiroir__pied" data-pied></div>';
    document.body.appendChild(tiroir);
    BN.brancherFenetre(tiroir);

    tiroir.addEventListener('click', function (e) {
      var b = e.target.closest('button');
      if (!b) return;
      var lignes = P.lignes();
      if (b.hasAttribute('data-qte')) {
        var i = +b.getAttribute('data-i');
        if (!lignes[i]) return;
        lignes[i].qte = Math.max(1, Math.min(12, lignes[i].qte + (+b.getAttribute('data-qte'))));
        P.ecrire(lignes); rendre();
        var cible = $('[data-i="' + i + '"][data-qte="' + b.getAttribute('data-qte') + '"]', tiroir);
        if (cible && !cible.disabled) cible.focus(); else { var autre = $('[data-i="' + i + '"]:not([disabled])', tiroir); if (autre) autre.focus(); }
      } else if (b.hasAttribute('data-sup')) {
        var nom = BN.cafe(lignes[+b.getAttribute('data-sup')].cafe);
        lignes.splice(+b.getAttribute('data-sup'), 1);
        P.ecrire(lignes); rendre();
        BN.annonce((nom.nomLong || nom.nom) + ' retiré du panier.');
        $('.ferme', tiroir).focus();
      } else if (b.hasAttribute('data-valider')) {
        dernierAbo = null;
        lignes.forEach(function (l) { if (l.type === 'abo' && !dernierAbo) dernierAbo = l; });
        if (dernierAbo) BN.memoire.ecrire('bn-abo-nouveau', dernierAbo);
        P.ecrire([]);
        etat = 'merci';
        rendre();
        $('.ferme', tiroir).focus();
      }
    });
    tiroir.addEventListener('close', function () { if (etat === 'merci') { etat = 'panier'; rendre(); } });
  }

  /* ---------- Démarrage ---------- */
  function demarrer() {
    BN.hydrater(document);
    creerTiroir();
    rendre();
    majCompteur(false);

    document.addEventListener('click', function (e) {
      var o = e.target.closest('[data-panier-ouvrir]');
      if (o) { rendre(); BN.ouvrir(tiroir); return; }
      var r = e.target.closest('[data-ajout-rapide]');
      if (r) {
        P.ajouter({ type: 'unite', cafe: r.getAttribute('data-ajout-rapide'), mouture: 'grains', taille: 250, qte: 1 });
      }
    });

    /* pied de page : colonnes ouvertes sur grand écran, repliées (et fermées) sur téléphone */
    var accs = $$('.pied__acc'), pLarge = window.matchMedia('(min-width: 721px)');
    if (accs.length) {
      var reglerPied = function () { accs.forEach(function (d) { d.open = pLarge.matches; }); };
      reglerPied();
      if (pLarge.addEventListener) pLarge.addEventListener('change', reglerPied);
      accs.forEach(function (d) { d.querySelector('summary').addEventListener('click', function (e) { if (pLarge.matches) e.preventDefault(); }); });
    }

    /* menu mobile */
    var bMenu = $('[data-menu]'), menu = $('#menu-mobile');
    if (bMenu && menu) {
      bMenu.addEventListener('click', function () {
        var ouvert = bMenu.getAttribute('aria-expanded') === 'true';
        bMenu.setAttribute('aria-expanded', String(!ouvert));
        bMenu.setAttribute('aria-label', ouvert ? 'Ouvrir le menu' : 'Fermer le menu');
        bMenu.innerHTML = BN.ico(ouvert ? 'menu' : 'croix');
        menu.hidden = ouvert;
      });
      menu.addEventListener('click', function (e) {
        if (e.target.closest('a')) { menu.hidden = true; bMenu.setAttribute('aria-expanded', 'false'); bMenu.innerHTML = BN.ico('menu'); }
      });
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'Escape' || bMenu.getAttribute('aria-expanded') !== 'true') return;
        bMenu.click(); bMenu.focus();
      });
    }

    /* apparitions au défilement */
    var revs = $$('.rev');
    if ('IntersectionObserver' in window && revs.length) {
      /* les blocs ne se cachent qu'une fois l'observateur en marche : sans lui, tout reste lisible */
      document.documentElement.classList.add('io');
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (en) { if (en.isIntersecting) { en.target.classList.add('vu'); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -6% 0px', threshold: 0.05 });
      revs.forEach(function (el) { io.observe(el); });
    } else {
      revs.forEach(function (el) { el.classList.add('vu'); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', demarrer); else demarrer();
})();

/* ---------- Typographie française, y compris dans ce que les scripts écrivent ----------
   Espace insécable avant : ; ! ? », après «, dans 1 000, entre un nombre et son unité. */
(function () {
  'use strict';
  function typoTxt(s) {
    return s
      .replace(/([^\s  (]) ([;:!?»])/g, '$1 $2')
      .replace(/« /g, '« ')
      .replace(/(\d) (\d{3})(?!\d)/g, '$1 $2')
      .replace(/(\d) (h|min|€|g|kg|cm|mm|m|km|heures|jours|semaines|ans|%)(?![\wÀ-ÿ])/g, '$1 $2')
      .replace(/(\d h) (\d)/g, '$1 $2');
  }
  function typo(racine) {
    var w = document.createTreeWalker(racine, NodeFilter.SHOW_TEXT, null), n;
    while ((n = w.nextNode())) {
      var p = n.parentNode && n.parentNode.nodeName;
      if (p === 'SCRIPT' || p === 'STYLE' || p === 'TEXTAREA') continue;
      var t = typoTxt(n.nodeValue); if (t !== n.nodeValue) n.nodeValue = t;
    }
    if (racine.querySelectorAll) Array.prototype.forEach.call(racine.querySelectorAll('[alt],[aria-label],[title]'), function (el) {
      ['alt', 'aria-label', 'title'].forEach(function (at) { var v = el.getAttribute(at); if (v) { var t = typoTxt(v); if (t !== v) el.setAttribute(at, t); } });
    });
  }
  function lancer() {
    typo(document.body);
    if (!('MutationObserver' in window)) return;
    var aRevoir = [], prevu = 0;
    new MutationObserver(function (ms) {
      ms.forEach(function (m) { for (var i = 0; i < m.addedNodes.length; i++) aRevoir.push(m.addedNodes[i]); });
      if (!prevu) prevu = requestAnimationFrame(function () {
        prevu = 0;
        aRevoir.splice(0).forEach(function (x) { if (!x.isConnected) return; if (x.nodeType === 3) { var t = typoTxt(x.nodeValue); if (t !== x.nodeValue) x.nodeValue = t; } else if (x.nodeType === 1) typo(x); });
      });
    }).observe(document.body, { childList: true, subtree: true });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lancer); else lancer();
})();
