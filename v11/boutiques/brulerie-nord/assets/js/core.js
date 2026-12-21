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
    var torref = BN.prochaineTorref();
    var reperes = { cloture: -1, torref: 0, envoi: 1, livraison: 3, repos: 7, fin: 35 };
    $$('[data-date]', racine).forEach(function (el) {
      var d = BN.plus(torref, reperes[el.getAttribute('data-date')] || 0);
      var f = el.getAttribute('data-format');
      el.textContent = f === 'courte' ? BN.dateCourte(d) : f === 'moyenne' ? BN.dateMoyenne(d) : BN.dateLongue(d);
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
      var m = '<div class="tiroir__merci">' + D.cachet('COMMANDE NOTÉE · BRÛLERIE NORD · ROUBAIX ·', 'Merci') + '<h3>C’est noté.</h3>';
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
    corps.innerHTML = (abos ? '<p class="tiroir__groupe">Abonnement</p>' + abos : '') + (unite ? '<p class="tiroir__groupe">Achat à l’unité</p>' + unite : '');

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
