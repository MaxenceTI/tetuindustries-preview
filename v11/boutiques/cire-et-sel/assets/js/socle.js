/* =========================================================================
   Cire et Sel : socle commun
   Panier (sessionStorage), tiroir, option cadeau, menu, apparitions.
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS, D = CS.dessin, esc = CS.esc, euro = CS.euro;
  function $(s, r) { return (r || document).querySelector(s); }
  function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
  CS.$ = $; CS.$$ = $$;

  document.body.insertAdjacentHTML('afterbegin', D.defs());

  /* ---------- Dessins déclarés dans le HTML ---------- */
  CS.hydrater = function (racine) {
    $$('[data-bougie]', racine).forEach(function (el) {
      var b = CS.parId[el.getAttribute('data-bougie')];
      if (!b || el.getAttribute('data-fait')) return;
      el.innerHTML = D.bougie(b, {
        taille: +el.getAttribute('data-taille') || 220,
        allumee: el.hasAttribute('data-allumee'),
        cadre: el.getAttribute('data-cadre') || 'plein',
        detail: el.getAttribute('data-detail') !== 'non',
        titre: el.getAttribute('data-titre')
      });
      el.setAttribute('data-fait', '1');
    });
    $$('[data-coffret]', racine).forEach(function (el) {
      if (el.getAttribute('data-fait')) return;
      el.innerHTML = D.coffret({
        bougies: el.getAttribute('data-coffret').split(','),
        format: +el.getAttribute('data-format') || 120,
        boite: el.getAttribute('data-boite') || 'kraft',
        soie: el.getAttribute('data-soie') || 'sel',
        titre: el.getAttribute('data-titre')
      });
      el.setAttribute('data-fait', '1');
    });
    $$('[data-ic]', racine).forEach(function (el) {
      if (el.getAttribute('data-fait')) return;
      el.innerHTML = D.ic(el.getAttribute('data-ic')); el.setAttribute('data-fait', '1');
    });
  };

  /* ---------- Panier ---------- */
  var CLE = 'cire-et-sel:panier:v1';
  var etat = { lignes: [], cadeau: { actif: false, pour: '', de: '', message: '', date: '' } };
  (function charger() {
    try {
      var brut = JSON.parse(sessionStorage.getItem(CLE) || 'null');
      if (!brut || !Array.isArray(brut.lignes)) return;
      etat.lignes = brut.lignes.filter(function (l) {
        if (!l || !(l.q > 0)) return false;
        if (l.type === 'coffret') return Array.isArray(l.bougies) && l.bougies.length === 3 && l.bougies.every(function (id) { return CS.parId[id]; }) && CS.coffret[l.format] && CS.boites[l.boite] && CS.soies[l.soie];
        return l.type === 'bougie' && CS.parId[l.id] && CS.formats[l.taille];
      });
      var c = brut.cadeau || {};
      etat.cadeau = { actif: !!c.actif, pour: String(c.pour || '').slice(0, 24), de: String(c.de || '').slice(0, 24), message: String(c.message || '').slice(0, CS.MESSAGE_MAX), date: String(c.date || '') };
    } catch (e) { /* stockage indisponible : panier en mémoire */ }
  })();
  function sauver() { try { sessionStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* idem */ } }
  function cle(l) {
    return l.type === 'coffret' ? ['c', l.format, l.boite, l.soie, l.bougies.join('+')].join('|') : ['b', l.id, l.taille, l.recharge ? 'r' : 'p'].join('|');
  }
  function prix(l) {
    if (l.type === 'coffret') return CS.coffret[l.format] + CS.boites[l.boite].plus;
    var f = CS.formats[l.taille]; return l.recharge ? f.recharge : f.prix;
  }
  function emettre(nom) { document.dispatchEvent(new CustomEvent(nom)); }
  var neuf = null, francoAvant = 0;   /* ligne tout juste ajoutée ; remplissage précédent de la barre */

  var P = CS.panier = {
    etat: etat, cle: cle, prix: prix,
    nombre: function () { return etat.lignes.reduce(function (n, l) { return n + l.q; }, 0); },
    sousTotal: function () { return etat.lignes.reduce(function (n, l) { return n + l.q * prix(l); }, 0); },
    port: function () { var s = P.sousTotal(); return s === 0 || s >= CS.FRANCO ? 0 : CS.PORT; },
    ajouter: function (l, silencieux) {
      l.q = l.q || 1;
      var k = cle(l), deja = etat.lignes.filter(function (x) { return cle(x) === k; })[0];
      if (deja) deja.q = Math.min(12, deja.q + l.q); else etat.lignes.push(l);
      neuf = k;
      sauver(); emettre('cs:panier');
      if (!silencieux) ouvrir();
    },
    changer: function (k, delta) {
      neuf = null;
      etat.lignes.forEach(function (l) { if (cle(l) === k) l.q = Math.max(1, Math.min(12, l.q + delta)); });
      sauver(); emettre('cs:panier');
    },
    retirer: function (k) {
      neuf = null;
      etat.lignes = etat.lignes.filter(function (l) { return cle(l) !== k; });
      P.etat.lignes = etat.lignes;
      sauver(); emettre('cs:panier');
    },
    cadeau: function (maj, source) {
      Object.keys(maj).forEach(function (c) { etat.cadeau[c] = maj[c]; });
      sauver();
      document.dispatchEvent(new CustomEvent('cs:cadeau', { detail: { source: source } }));
    }
  };

  /* ---------- Annonces pour lecteurs d'écran ---------- */
  var annonce = document.createElement('div');
  annonce.className = 'sr'; annonce.setAttribute('role', 'status'); annonce.setAttribute('aria-live', 'polite');
  document.body.appendChild(annonce);
  CS.dire = function (t) { annonce.textContent = ''; setTimeout(function () { annonce.textContent = t; }, 60); };

  /* ---------- Option cadeau : formulaire et carte, liés à l'état commun ---------- */
  var DATE_MIN = CS.isoDans(3), DATE_MAX = CS.isoDans(120);
  var nCadeau = 0;
  function carteMot() {
    return '<div class="mot" aria-hidden="true"><div class="mot__enveloppe"></div><div class="mot__carte">' +
      '<svg class="mot__sceau" viewBox="0 0 20 24" focusable="false"><path d="M10 2C6 8 4.5 11 4.5 14.5a5.5 5.5 0 0 0 11 0C15.5 11 14 8 10 2z"/><rect x="8.4" y="13" width="3.2" height="3.2" transform="rotate(45 10 14.6)"/></svg>' +
      '<p class="mot__pour" data-c-v-pour></p><p class="mot__texte" data-c-v-message></p><p class="mot__de" data-c-v-de></p>' +
      '</div></div>';
  }
  CS.carteMot = carteMot;

  CS.cadeau = {
    /* mode 'page' : formulaire et carte côte à côte ; mode 'tiroir' : résumé repliable */
    html: function (mode) {
      var p = 'cadeau' + (++nCadeau);
      var form =
        '<div class="cadeau__champs">' +
          '<div class="champ"><label for="' + p + '-pour">Pour</label><input id="' + p + '-pour" type="text" maxlength="24" autocomplete="off" placeholder="Son prénom" data-c="pour"></div>' +
          '<div class="champ"><label for="' + p + '-de">De la part de</label><input id="' + p + '-de" type="text" maxlength="24" autocomplete="off" placeholder="Votre prénom" data-c="de"></div>' +
          '<div class="champ champ--large"><div class="champ__tete"><label for="' + p + '-msg">Votre message</label><span class="champ__compte" data-c-compte aria-hidden="true"></span></div>' +
            '<textarea id="' + p + '-msg" rows="3" maxlength="' + CS.MESSAGE_MAX + '" placeholder="Quelques mots, que nous recopions à la plume" aria-describedby="' + p + '-aide" data-c="message"></textarea>' +
            '<p class="champ__aide" id="' + p + '-aide">' + CS.MESSAGE_MAX + ' caractères au plus\u00a0: la carte est petite, l’écriture soignée.</p></div>' +
          '<div class="champ"><label for="' + p + '-date">Arrivée souhaitée</label><input id="' + p + '-date" type="date" min="' + DATE_MIN + '" max="' + DATE_MAX + '" aria-describedby="' + p + '-dateaide" data-c="date">' +
            '<p class="champ__aide" id="' + p + '-dateaide" data-c-dateaide></p></div>' +
        '</div>';
      var promesses = '<ul class="cadeau__promesses"><li>' + D.ic('coche') + 'Le colis part directement chez la personne.</li><li>' + D.ic('coche') + 'Aucun prix dans le colis\u00a0: la facture vous arrive par courriel.</li><li>' + D.ic('coche') + 'Son adresse vous est demandée à la commande.</li></ul>';
      var tete = '<label class="coche"><input type="checkbox" data-c-actif><span class="coche__case">' + D.ic('coche') + '</span><span class="coche__texte"><strong>C’est un cadeau</strong><small>Carte manuscrite offerte, colis sans prix, envoi à la date choisie.</small></span></label>';
      if (mode === 'tiroir') {
        return '<div class="cadeau cadeau--tiroir" data-cadeau="tiroir">' + tete +
          '<div class="cadeau__suite" data-c-suite hidden>' +
            '<ul class="cadeau__resume" data-c-resume></ul>' +
            '<button type="button" class="lien-btn" data-c-editer aria-expanded="false" aria-controls="' + p + '-form">Écrire ou modifier la carte</button>' +
            '<div class="cadeau__form" id="' + p + '-form" data-c-form hidden>' + carteMot() + form + '</div>' +
          '</div></div>';
      }
      return '<div class="cadeau cadeau--page" data-cadeau="page">' + tete +
        '<div class="cadeau__suite" data-c-suite hidden><div class="cadeau__duo"><div>' + form + promesses + '</div>' + carteMot() + '</div></div></div>';
    },
    lier: function (racine) {
      var c = etat.cadeau, mode = racine.getAttribute('data-cadeau');
      var actif = $('[data-c-actif]', racine), suite = $('[data-c-suite]', racine);
      var champs = $$('[data-c]', racine), compte = $('[data-c-compte]', racine), dateAide = $('[data-c-dateaide]', racine);
      var resume = $('[data-c-resume]', racine), editer = $('[data-c-editer]', racine), form = $('[data-c-form]', racine);

      function peindre(source) {
        actif.checked = c.actif; suite.hidden = !c.actif;
        champs.forEach(function (ch) { var n = ch.getAttribute('data-c'); if (document.activeElement !== ch && ch.value !== c[n]) ch.value = c[n]; });
        compte.textContent = c.message.length + ' / ' + CS.MESSAGE_MAX;
        compte.classList.toggle('est-plein', c.message.length >= CS.MESSAGE_MAX - 20);
        var long = CS.dateLongue(c.date);
        dateAide.textContent = long ? 'Livré le ' + long + ', expédié le ' + CS.dateLongue(CS.expedition(c.date)) + '.' : 'Au plus tôt le ' + CS.dateLongue(DATE_MIN) + '. Sans date, nous expédions sous 48\u00a0heures.';
        $$('[data-c-v-pour]', racine).forEach(function (el) { el.textContent = c.pour.trim() ? 'Pour ' + c.pour.trim() + ',' : ''; });
        $$('[data-c-v-message]', racine).forEach(function (el) {
          var m = c.message.trim();
          el.textContent = m || 'Vos mots s’écrivent ici, recopiés à la plume sur une carte de coton.';
          el.classList.toggle('est-vide', !m);
          el.setAttribute('data-long', m.length > 120 ? '3' : m.length > 60 ? '2' : '1');
        });
        $$('[data-c-v-de]', racine).forEach(function (el) { el.textContent = c.de.trim(); });
        if (resume) {
          var m = c.message.trim();
          resume.innerHTML =
            '<li><span>Carte</span><strong>' + (m ? '« ' + esc(m.length > 64 ? m.slice(0, 62).trim() + '…' : m) + ' »' : 'Sans message pour l’instant') + '</strong></li>' +
            '<li><span>Pour</span><strong>' + (c.pour.trim() ? esc(c.pour.trim()) : 'Prénom à préciser') + (c.de.trim() ? ', de la part de ' + esc(c.de.trim()) : '') + '</strong></li>' +
            '<li><span>Arrivée</span><strong>' + (long ? 'Le ' + long : 'Dès que possible') + '</strong></li>' +
            '<li><span>Colis</span><strong>Envoi direct, sans prix</strong></li>';
        }
      }
      actif.addEventListener('change', function () {
        P.cadeau({ actif: actif.checked }, racine);
        if (mode === 'tiroir' && actif.checked && !c.message) ouvrirForm(true);
        CS.dire(actif.checked ? 'Option cadeau activée.' : 'Option cadeau retirée.');
      });
      champs.forEach(function (ch) {
        ch.addEventListener('input', function () {
          var n = ch.getAttribute('data-c'), v = ch.value, maj = {};
          if (n === 'date') {
            if (v && (v < DATE_MIN || v > DATE_MAX)) { ch.setAttribute('aria-invalid', 'true'); v = ''; } else ch.removeAttribute('aria-invalid');
          }
          if (n === 'message') v = v.replace(/\s*\n+\s*/g, ' ').slice(0, CS.MESSAGE_MAX);
          maj[n] = v; P.cadeau(maj, racine);
        });
      });
      function ouvrirForm(oui) { if (!form) return; form.hidden = !oui; editer.setAttribute('aria-expanded', oui ? 'true' : 'false'); editer.textContent = oui ? 'Replier la carte' : 'Écrire ou modifier la carte'; }
      if (editer) editer.addEventListener('click', function () { ouvrirForm(form.hidden); });
      document.addEventListener('cs:cadeau', function () { peindre(); });
      peindre();
    }
  };

  /* ---------- Tiroir du panier ---------- */
  document.body.insertAdjacentHTML('beforeend',
    '<div class="voile" data-fermer-panier hidden></div>' +
    '<aside class="tiroir" id="panier" role="dialog" aria-modal="true" aria-labelledby="panier-titre" tabindex="-1" hidden>' +
      '<header class="tiroir__tete"><h2 id="panier-titre">Votre panier</h2><button type="button" class="rond" data-fermer-panier aria-label="Fermer le panier">' + D.ic('fermer') + '</button></header>' +
      '<div class="tiroir__corps"><div data-panier-lignes></div><div data-panier-cadeau>' + CS.cadeau.html('tiroir') + '</div></div>' +
      '<footer class="tiroir__pied" data-panier-pied></footer>' +
    '</aside>');
  var voile = $('.voile'), tiroir = $('.tiroir'), zLignes = $('[data-panier-lignes]'), zCadeau = $('[data-panier-cadeau]'), zPied = $('[data-panier-pied]');
  var retour = null, etape = 'panier', minuterie = null;
  CS.cadeau.lier($('[data-cadeau]', zCadeau));

  function miniCoffret(l) {
    return '<span class="mini-coffret">' + l.bougies.map(function (id) { return D.bougie(CS.parId[id], { taille: 120, cadre: 'pot', detail: false }); }).join('') + '</span>';
  }
  function ligneHtml(l) {
    var k = esc(cle(l)), titre, sous, vignette, lien;
    if (l.type === 'coffret') {
      var sep = 3 * CS.formats[l.format].prix, eco = sep - CS.coffret[l.format] - CS.boites[l.boite].plus;
      titre = 'Coffret de trois'; lien = 'coffret.html';
      vignette = miniCoffret(l);
      sous = '<ul class="ligne__contenu">' + l.bougies.map(function (id) { var b = CS.parId[id]; return '<li><i style="background:' + b.couleur + '"></i>' + esc(b.nom) + '</li>'; }).join('') + '</ul>' +
        '<p class="ligne__detail">Pots de ' + l.format + ' g. Boîte ' + CS.boites[l.boite].nom.toLowerCase() + ', papier de soie ' + CS.soies[l.soie].nom.toLowerCase() + '.</p>' +
        '<p class="ligne__eco">' + euro(eco) + ' de moins qu’à l’unité</p>';
    } else {
      var b = CS.parId[l.id];
      titre = b.nom; lien = 'produit.html?bougie=' + b.id;
      vignette = D.bougie(b, { taille: l.taille, cadre: 'pot', detail: false, recharge: l.recharge });
      sous = '<p class="ligne__detail">' + (l.recharge ? 'Recharge de ' + l.taille + ' g, sans le pot' : 'Pot en grès garni, ' + l.taille + ' g') + '. ' + CS.formats[l.taille].heures + '\u00a0heures.</p>';
    }
    return '<li class="ligne' + (l.type === 'coffret' ? ' ligne--coffret' : '') + (cle(l) === neuf ? ' est-neuf' : '') + '">' +
      '<div class="ligne__vignette">' + vignette + '</div>' +
      '<div class="ligne__corps">' +
        '<div class="ligne__haut"><h3><a href="' + lien + '">' + esc(titre) + '</a></h3><span class="ligne__prix">' + euro(prix(l) * l.q) + '</span></div>' + sous +
        '<div class="ligne__bas"><span class="pas" role="group" aria-label="Quantité, ' + esc(titre) + '">' +
          '<button type="button" data-moins="' + k + '" aria-label="Retirer une unité"' + (l.q <= 1 ? ' disabled' : '') + '>' + D.ic('moins') + '</button><span aria-live="polite">' + l.q + '</span>' +
          '<button type="button" data-plus="' + k + '" aria-label="Ajouter une unité"' + (l.q >= 12 ? ' disabled' : '') + '>' + D.ic('plus') + '</button></span>' +
          '<button type="button" class="lien-btn" data-retirer="' + k + '">Retirer<span class="sr">, ' + esc(titre) + '</span></button></div>' +
      '</div></li>';
  }

  function dessinerPanier() {
    var n = P.nombre();
    $$('[data-panier-n]').forEach(function (el) { el.textContent = n; el.classList.toggle('est-plein', n > 0); });
    $$('[data-ouvrir-panier]').forEach(function (el) { el.setAttribute('aria-label', 'Panier, ' + CS.pluriel(n, 'article', 'articles')); });
    $('#panier-titre').textContent = etape === 'fin' ? 'Commande confirmée' : 'Votre panier';

    if (etape === 'fin') {
      zCadeau.hidden = true;
      zLignes.innerHTML = '<div class="tiroir__fin"><div class="tiroir__fin-bougie">' + D.bougie(CS.bougies[6], { taille: 220, allumee: true, cadre: 'serre', detail: false }) + '</div>' +
        '<p class="cote">C’est confirmé</p><h3>Merci, votre commande est enregistrée.</h3>' +
        '<p>Vous recevez le récapitulatif par courriel. Les bougies partent de l’atelier sous 48\u00a0heures.</p>' +
        '<p class="cote">Le paiement n’est pas ouvert sur cette boutique&nbsp;: rien n’est débité, rien n’est expédié.</p>' +
        '<div class="tiroir__fin-liens"><button type="button" class="btn btn--trait" data-retour-panier>Revenir au panier</button><a class="btn btn--plein" href="../../index.html">Découvrir le studio' + D.ic('fleche') + '</a></div></div>';
      zPied.innerHTML = ''; zPied.hidden = true;
      return;
    }
    zPied.hidden = false;
    if (!n) {
      zCadeau.hidden = true;
      zLignes.innerHTML = '<div class="tiroir__vide"><div class="tiroir__vide-bougie">' + D.bougie(CS.bougies[4], { taille: 220, cadre: 'serre', detail: false }) + '</div>' +
        '<h3>Rien d’allumé pour l’instant.</h3><p>Choisissez une bougie dans la gamme, ou composez un coffret de trois.</p>' +
        '<div class="tiroir__vide-liens"><a class="btn btn--plein" href="coffret.html">Composer un coffret' + D.ic('fleche') + '</a><a class="btn btn--trait" href="collection.html">Voir la gamme</a></div></div>';
      zPied.innerHTML = ''; zPied.hidden = true; francoAvant = 0;
      return;
    }
    zCadeau.hidden = false;
    zLignes.innerHTML = '<ul class="lignes">' + etat.lignes.map(ligneHtml).join('') + '</ul>' + suggestion();
    dessinerPied();
  }
  /* Une seule suggestion : un petit pot de la même famille que la dernière bougie, pas encore au panier */
  function suggestion() {
    var der = etat.lignes.filter(function (l) { return l.type === 'bougie'; }).pop();
    if (!der) return '';
    var pris = {}; etat.lignes.forEach(function (l) { if (l.type === 'bougie') pris[l.id] = 1; });
    var fam = CS.parId[der.id].famille;
    var s = CS.bougies.filter(function (x) { return x.famille === fam && !pris[x.id]; })[0];
    if (!s) return '';
    return '<div class="sugg"><span class="sugg__vis">' + D.bougie(s, { taille: 120, cadre: 'pot', detail: false }) + '</span>'
      + '<p><span class="sugg__etq">Même famille</span><strong>' + esc(s.nom) + '</strong>120 g · ' + euro(CS.formats[120].prix) + '</p>'
      + '<button type="button" class="btn btn--trait sugg__btn" data-suggerer="' + s.id + '" aria-label="Ajouter ' + esc(s.nom) + ', 120 g, au panier">Ajouter</button></div>';
  }
  function dessinerPied() {
    if (etape === 'fin' || !P.nombre()) return;
    var st = P.sousTotal(), port = P.port(), reste = CS.FRANCO - st, c = etat.cadeau, franco = Math.min(100, Math.round(st / CS.FRANCO * 100));
    zPied.innerHTML =
      '<div class="franco"><p>' + (reste > 0 ? 'Plus que <strong>' + euro(reste) + '</strong> pour la livraison offerte.' : 'La livraison vous est offerte.') + '</p>' +
        '<span class="franco__barre"><i style="width:' + francoAvant + '%"></i></span></div>' +
      '<dl class="totaux">' +
        '<div><dt>Sous-total</dt><dd>' + euro(st) + '</dd></div>' +
        (c.actif ? '<div><dt>Carte manuscrite, colis sans prix</dt><dd>Offert</dd></div>' : '') +
        '<div><dt>Livraison' + (c.actif && CS.dateLongue(c.date) ? ', le ' + CS.dateLongue(c.date) : '') + '</dt><dd>' + (port ? euro(port) : 'Offerte') + '</dd></div>' +
        '<div class="totaux__total"><dt>Total</dt><dd>' + euro(st + port) + '</dd></div>' +
      '</dl>' +
      '<p class="tiroir__date">' + (c.actif && CS.dateLongue(c.date) ? 'Livraison prévue le ' + CS.dateLongue(c.date) + '.' : 'Expédiée de l’atelier au plus tard le ' + CS.dateLongue(CS.isoDans(2)) + '.') + '</p>' +
      '<button type="button" class="btn btn--plein btn--bloc" data-commander>' + (c.actif ? 'Commander ce cadeau' : 'Commander') + ' · ' + euro(st + port) + D.ic('fleche') + '</button>' +
      '<p class="tiroir__note">' + D.ic('cadenas') + 'Paiement sécurisé · Prix TVA incluse</p>';
    var barre = $('.franco__barre i', zPied);
    void barre.offsetWidth; barre.style.width = franco + '%';
    francoAvant = franco;
  }

  function focusables() { return $$('a[href], button:not([disabled]), input:not([disabled]), textarea, select, [tabindex="0"]', tiroir).filter(function (el) { return el.offsetParent !== null; }); }
  function ouvrir() {
    if (!tiroir.hidden && tiroir.classList.contains('est-ouvert')) { dessinerPanier(); return; }
    clearTimeout(minuterie);
    retour = document.activeElement; etape = 'panier';
    dessinerPanier();
    voile.hidden = false; tiroir.hidden = false;
    document.documentElement.classList.add('est-fige');
    requestAnimationFrame(function () { requestAnimationFrame(function () { voile.classList.add('est-ouvert'); tiroir.classList.add('est-ouvert'); tiroir.focus({ preventScroll: true }); }); });
  }
  function fermer() {
    neuf = null;
    voile.classList.remove('est-ouvert'); tiroir.classList.remove('est-ouvert');
    document.documentElement.classList.remove('est-fige');
    minuterie = setTimeout(function () { voile.hidden = true; tiroir.hidden = true; }, 420);
    if (retour && retour.focus) retour.focus({ preventScroll: true });
  }
  CS.ouvrirPanier = ouvrir;

  /* Retour d'ajout : la bougie file vers le bouton Panier, le compteur rebondit, puis le tiroir s'ouvre.
     Sous mouvement réduit, ou si la source n'est pas à l'écran, le tiroir s'ouvre aussitôt. */
  P.voler = function (source) {
    var cible = $('.panier-btn'), r1 = source && source.getBoundingClientRect(), r2 = cible && cible.getBoundingClientRect();
    var visible = r1 && r1.width && r1.bottom > 0 && r1.top < window.innerHeight;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !visible || !r2 || !document.body.animate) { ouvrir(); return; }
    var v = source.cloneNode(true);
    v.classList.add('vol'); v.setAttribute('aria-hidden', 'true');
    v.style.left = r1.left + 'px'; v.style.top = r1.top + 'px'; v.style.width = r1.width + 'px';
    document.body.appendChild(v);
    var dx = r2.left + r2.width / 2 - (r1.left + r1.width / 2), dy = r2.top + r2.height / 2 - (r1.top + r1.height / 2);
    v.animate([{ transform: 'none' }, { transform: 'translate(' + dx + 'px,' + dy + 'px) scale(' + (36 / r1.width) + ')', opacity: .6 }],
      { duration: 440, easing: 'cubic-bezier(.5, 0, .75, .25)' }).onfinish = function () {
      v.remove();
      $$('[data-panier-n]').forEach(function (n) { n.classList.remove('est-rebond'); void n.offsetWidth; n.classList.add('est-rebond'); });
      setTimeout(ouvrir, 180);
    };
  };

  document.addEventListener('click', function (ev) {
    var t = ev.target;
    if (t.closest('[data-ouvrir-panier]')) { ouvrir(); return; }
    if (t.closest('[data-fermer-panier]')) { fermer(); return; }
    var b;
    if ((b = t.closest('[data-plus]'))) { P.changer(b.getAttribute('data-plus'), 1); refocus('data-plus', b.getAttribute('data-plus'), 'data-moins'); return; }
    if ((b = t.closest('[data-moins]'))) { P.changer(b.getAttribute('data-moins'), -1); refocus('data-moins', b.getAttribute('data-moins'), 'data-plus'); return; }
    if ((b = t.closest('[data-suggerer]'))) { P.ajouter({ type: 'bougie', id: b.getAttribute('data-suggerer'), taille: 120, recharge: false, q: 1 }, true); CS.dire('Ajoutée au panier.'); tiroir.focus({ preventScroll: true }); return; }
    if ((b = t.closest('[data-retirer]'))) { P.retirer(b.getAttribute('data-retirer')); CS.dire('Article retiré du panier.'); tiroir.focus({ preventScroll: true }); return; }
    if (t.closest('[data-commander]')) { etape = 'fin'; dessinerPanier(); $('.tiroir__corps').scrollTop = 0; tiroir.focus({ preventScroll: true }); return; }
    if (t.closest('[data-retour-panier]')) { etape = 'panier'; dessinerPanier(); tiroir.focus({ preventScroll: true }); return; }
  });
  function refocus(attr, k, autre) {
    var el = $$('[' + attr + ']', tiroir).filter(function (x) { return x.getAttribute(attr) === k; })[0];
    if (el && el.disabled) el = $$('[' + autre + ']', tiroir).filter(function (x) { return x.getAttribute(autre) === k; })[0];
    if (el) el.focus({ preventScroll: true });
  }
  document.addEventListener('keydown', function (ev) {
    if (tiroir.hidden) return;
    if (ev.key === 'Escape') { ev.preventDefault(); fermer(); return; }
    if (ev.key !== 'Tab') return;
    var f = focusables(); if (!f.length) { ev.preventDefault(); return; }
    var premier = f[0], dernier = f[f.length - 1], a = document.activeElement;
    if (ev.shiftKey && (a === premier || a === tiroir)) { ev.preventDefault(); dernier.focus(); }
    else if (!ev.shiftKey && a === dernier) { ev.preventDefault(); premier.focus(); }
    else if (!tiroir.contains(a)) { ev.preventDefault(); premier.focus(); }
  });
  document.addEventListener('cs:panier', dessinerPanier);
  document.addEventListener('cs:cadeau', dessinerPied);

  /* ---------- Pied de page : colonnes ouvertes sur grand écran, repliées sur téléphone ---------- */
  var accs = $$('.pied__acc'), pLarge = window.matchMedia('(min-width: 721px)');
  if (accs.length) {
    var reglerPied = function () { accs.forEach(function (d) { d.open = pLarge.matches; }); };
    reglerPied();
    if (pLarge.addEventListener) pLarge.addEventListener('change', reglerPied);
    accs.forEach(function (d) { d.querySelector('summary').addEventListener('click', function (e) { if (pLarge.matches) e.preventDefault(); }); });
  }

  /* ---------- Menu mobile ---------- */
  var burger = $('[data-ouvrir-menu]'), nav = $('#menu');
  if (burger && nav) {
    var basculer = function (oui) {
      burger.setAttribute('aria-expanded', oui ? 'true' : 'false');
      burger.setAttribute('aria-label', oui ? 'Fermer le menu' : 'Ouvrir le menu');
      document.body.classList.toggle('menu-ouvert', oui);
    };
    burger.addEventListener('click', function () { basculer(burger.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (ev) { if (ev.target.closest('a')) basculer(false); });
    document.addEventListener('keydown', function (ev) { if (ev.key === 'Escape' && burger.getAttribute('aria-expanded') === 'true') { basculer(false); burger.focus(); } });
    window.addEventListener('resize', function () { if (window.innerWidth > 900) basculer(false); });
  }

  /* ---------- Apparitions au défilement ---------- */
  CS.observer = function (racine) {
    var cibles = $$('[data-vu]:not(.est-vu)', racine);
    if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      cibles.forEach(function (el) { el.classList.add('est-vu'); }); return;
    }
    /* les blocs ne se cachent qu'une fois l'observateur en marche : sans lui, tout reste lisible */
    document.documentElement.classList.add('io');
    var io = new IntersectionObserver(function (entrees) {
      entrees.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('est-vu'); io.unobserve(e.target); } });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    cibles.forEach(function (el) { io.observe(el); });
  };

  /* ---------- Carte de bougie (gamme, suggestions, guide) ---------- */
  CS.carteBougie = function (b, o) {
    o = o || {};
    var f = CS.formats[220];
    return '<article class="carte" style="--c:' + b.couleur + '" data-id="' + b.id + '">' +
      '<a class="carte__niche" href="produit.html?bougie=' + b.id + '" tabindex="-1" aria-hidden="true">' + D.bougie(b, { taille: 220, allumee: true }) + '</a>' +
      '<div class="carte__texte">' +
        '<p class="carte__famille"><span>N° ' + b.n + '</span>' + CS.familles[b.famille] + '</p>' +
        '<h3 class="carte__nom"><a href="produit.html?bougie=' + b.id + '">' + esc(b.nom) + '</a></h3>' +
        '<p class="carte__notes">' + esc(b.tete[0] + ', ' + b.coeur[0].toLowerCase() + ', ' + b.fond[0].toLowerCase()) + '</p>' +
        (o.raison ? '<p class="carte__raison">' + esc(o.raison) + '</p>' : '') +
        '<div class="carte__meta">' + D.intensite(b.intensite) + '<span class="carte__amb">' + b.ambiances.map(function (a) { return '<span title="' + CS.ambiances[a] + '">' + D.ic(a) + '<span class="sr">' + CS.ambiances[a] + '</span></span>'; }).join('') + '</span></div>' +
        '<div class="carte__bas"><p class="carte__prix">' + euro(f.prix) + ' <small>le pot de 220 g</small></p>' +
          '<button type="button" class="btn btn--trait btn--petit" data-ajout-rapide="' + b.id + '">Ajouter<span class="sr"> ' + esc(b.nom) + ', 220 g, au panier</span></button></div>' +
      '</div></article>';
  };
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-ajout-rapide]');
    if (!b) return;
    var id = b.getAttribute('data-ajout-rapide');
    P.ajouter({ type: 'bougie', id: id, taille: 220, recharge: false, q: 1 });
    CS.dire(CS.parId[id].nom + ', 220 g, ajoutée au panier.');
  });

  CS.hydrater(document);
  dessinerPanier();
  CS.observer(document);
  if (/[?&]panier=1\b/.test(location.search)) ouvrir();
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
