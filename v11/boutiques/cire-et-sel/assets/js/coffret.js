/* =========================================================================
   Cire et Sel : le composeur de coffret
   Au clic, au doigt, au clavier ou en glissant à la souris.
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS, D = CS.dessin, $ = CS.$, $$ = CS.$$, esc = CS.esc, euro = CS.euro;
  var vue = $('[data-coffret-vue]');
  if (!vue) return;
  var scene = $('[data-scene]'), zSlots = $('[data-slots]'), zEtat = $('[data-etat]'), zChoix = $('[data-choix]'), zRecap = $('[data-recap]');
  var zAide = $('[data-recap-aide]'), btns = $$('[data-ajouter-coffret]'), vider = $('[data-vider]');

  /* ---------- État, conservé le temps de la session ---------- */
  var CLE = 'cire-et-sel:coffret:v1';
  var e = { bougies: [null, null, null], format: 120, boite: 'kraft', soie: 'sel' };
  var cible = null, neuf = null;
  try {
    var brut = JSON.parse(sessionStorage.getItem(CLE) || 'null');
    if (brut && Array.isArray(brut.bougies) && brut.bougies.length === 3) {
      e.bougies = brut.bougies.map(function (id) { return CS.parId[id] ? id : null; });
      if (CS.coffret[brut.format]) e.format = +brut.format;
      if (CS.boites[brut.boite]) e.boite = brut.boite;
      if (CS.soies[brut.soie]) e.soie = brut.soie;
    }
  } catch (err) { /* stockage indisponible */ }
  function sauver() { try { sessionStorage.setItem(CLE, JSON.stringify(e)); } catch (err) { /* idem */ } }

  function nombre() { return e.bougies.filter(Boolean).length; }
  function premierVide() { return e.bougies.indexOf(null); }
  function nomDe(i) { return e.bougies[i] ? CS.parId[e.bougies[i]].nom : ''; }

  /* ---------- Actions ---------- */
  function deposer(id, ou) {
    var i = ou;
    if (i == null) i = cible != null ? cible : premierVide();
    if (i < 0 || i == null) {
      zEtat.textContent = 'Le coffret est complet. Sélectionnez un emplacement pour échanger une bougie.';
      scene.classList.remove('est-secouee'); void scene.offsetWidth; scene.classList.add('est-secouee');
      CS.dire('Le coffret est complet. Choisissez un emplacement pour échanger une bougie.');
      return;
    }
    var avant = nomDe(i), b = CS.parId[id];
    e.bougies[i] = id; cible = null; neuf = i;
    sauver(); peindre();
    var n = nombre();
    CS.dire((avant ? b.nom + ' remplace ' + avant + '. ' : b.nom + ' déposée, emplacement ' + (i + 1) + '. ') + message(n));
    neuf = null;
  }
  function retirer(i) {
    var avant = nomDe(i);
    e.bougies[i] = null; if (cible === i) cible = null;
    sauver(); peindre();
    CS.dire(avant + ' retirée. ' + message(nombre()));
  }
  function cibler(i) {
    cible = cible === i ? null : i;
    peindre();
  }
  function message(n) {
    if (cible != null && e.bougies[cible]) return 'Choisissez la bougie qui remplacera ' + nomDe(cible) + '.';
    return n === 0 ? 'Choisissez trois bougies.' : n === 1 ? 'Encore deux bougies.' : n === 2 ? 'Encore une bougie.' : 'Votre coffret est complet.';
  }

  /* ---------- Rendu ---------- */
  zChoix.innerHTML = CS.bougies.map(function (b) {
    return '<li class="choix" data-id="' + b.id + '" style="--c:' + b.couleur + '">' +
      '<button type="button" class="choix__btn" data-deposer="' + b.id + '">' +
        '<span class="choix__pot">' + D.bougie(b, { taille: 120, cadre: 'pot' }) + '</span>' +
        '<span class="choix__texte"><span class="choix__nom">' + esc(b.nom) + '</span>' +
        '<span class="choix__notes">' + esc(b.tete[0] + ', ' + b.coeur[0].toLowerCase() + ', ' + b.fond[0].toLowerCase()) + '</span>' +
        '<span class="choix__meta">' + D.intensite(b.intensite) + '<span class="choix__dans" data-dans></span></span></span>' +
        '<span class="choix__plus" aria-hidden="true">' + D.ic('plus') + '</span>' +
        '<span class="sr">. Déposer dans le coffret</span>' +
      '</button></li>';
  }).join('');

  function peindre() {
    var n = nombre(), complet = n === 3;
    var prixU = CS.formats[e.format].prix, prixC = CS.coffret[e.format], plus = CS.boites[e.boite].plus;
    var prochaine = cible != null ? cible : premierVide();

    vue.innerHTML = D.coffret({ bougies: e.bougies, format: e.format, boite: e.boite, soie: e.soie, cible: prochaine >= 0 ? prochaine : null, neuf: neuf });
    scene.classList.toggle('est-complete', complet);

    zSlots.innerHTML = e.bougies.map(function (id, i) {
      var b = id && CS.parId[id], estCible = cible === i;
      if (!b) return '<li class="slot est-vide' + (prochaine === i ? ' est-cible' : '') + '"><button type="button" class="slot__nom" data-cibler="' + i + '" aria-pressed="' + (estCible ? 'true' : 'false') + '" aria-label="Emplacement ' + (i + 1) + ', vide"><i></i><span>Emplacement ' + (i + 1) + '</span></button></li>';
      return '<li class="slot est-plein' + (estCible ? ' est-cible' : '') + '" style="--c:' + b.couleur + '">' +
        '<button type="button" class="slot__nom" data-cibler="' + i + '" aria-pressed="' + (estCible ? 'true' : 'false') + '" aria-label="Emplacement ' + (i + 1) + ' : ' + esc(b.nom) + '. Échanger"><i></i><span>' + esc(b.nom) + '</span></button>' +
        '<button type="button" class="slot__x" data-retirer-slot="' + i + '" aria-label="Retirer ' + esc(b.nom) + ' du coffret">' + D.ic('fermer') + '</button></li>';
    }).join('');

    zEtat.textContent = message(n);

    /* cartes : combien de fois dans la boîte */
    $$('.choix', zChoix).forEach(function (li) {
      var id = li.getAttribute('data-id'), k = e.bougies.filter(function (x) { return x === id; }).length;
      li.classList.toggle('est-dedans', k > 0);
      $('[data-dans]', li).textContent = k === 0 ? '' : k === 1 ? 'Dans le coffret' : k + ' fois dans le coffret';
    });

    /* prix */
    zRecap.innerHTML =
      '<div><dt>' + (n ? CS.pluriel(n, 'bougie', 'bougies') + ' de ' + e.format + ' g, à l’unité' : 'Trois bougies de ' + e.format + ' g, à l’unité') + '</dt><dd' + (complet ? ' class="est-barre"' : '') + '>' + euro((n || 3) * prixU) + '</dd></div>' +
      '<div><dt>Le coffret de trois</dt><dd>' + euro(prixC) + '</dd></div>' +
      (plus ? '<div><dt>Boîte ' + CS.boites[e.boite].nom.toLowerCase() + '</dt><dd>+ ' + euro(plus) + '</dd></div>' : '') +
      '<div class="recap__eco' + (complet ? ' est-acquise' : '') + '"><dt>' + (complet ? 'Vous économisez' : 'Économie à la troisième bougie') + '</dt><dd>' + euro(3 * prixU - prixC - plus) + '</dd></div>' +
      '<div class="recap__total"><dt>Total</dt><dd>' + euro(prixC + plus) + '</dd></div>';

    btns.forEach(function (bt) {
      bt.setAttribute('aria-disabled', complet ? 'false' : 'true');
      if (!bt.hasAttribute('data-principal')) { bt.hidden = !complet; bt.innerHTML = 'Ajouter au panier, ' + euro(prixC + plus) + D.ic('fleche'); }
    });
    zAide.textContent = complet ? (CS.panier.etat.cadeau.actif ? 'Avec carte manuscrite, envoi direct et colis sans prix.' : 'Pour l’offrir, cochez «\u00a0C’est un cadeau\u00a0» à l’étape 3.') : message(n);
    vider.hidden = n === 0;

    $$('input[name="format"]').forEach(function (r) { r.checked = +r.value === e.format; });
    $$('input[name="boite"]').forEach(function (r) { r.checked = r.value === e.boite; });
    $$('input[name="soie"]').forEach(function (r) { r.checked = r.value === e.soie; });
  }

  /* ---------- Clics ---------- */
  var dragFini = 0;
  document.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if ((b = t.closest('[data-deposer]'))) { if (Date.now() - dragFini < 250) return; deposer(b.getAttribute('data-deposer')); return; }
    if ((b = t.closest('[data-retirer-slot]'))) {
      var i = +b.getAttribute('data-retirer-slot'); retirer(i);
      var s = $('[data-cibler="' + i + '"]'); if (s) s.focus({ preventScroll: true });
      return;
    }
    if ((b = t.closest('[data-cibler]'))) {
      var j = +b.getAttribute('data-cibler'); cibler(j);
      var s2 = $('[data-cibler="' + j + '"]'); if (s2) s2.focus({ preventScroll: true });
      return;
    }
    if ((b = t.closest('[data-ajouter-coffret]'))) {
      if (nombre() < 3) {
        zAide.textContent = message(nombre()); CS.dire(message(nombre()));
        scene.classList.remove('est-secouee'); void scene.offsetWidth; scene.classList.add('est-secouee');
        return;
      }
      CS.panier.ajouter({ type: 'coffret', bougies: e.bougies.slice(), format: e.format, boite: e.boite, soie: e.soie, q: 1 });
      CS.dire('Coffret de trois ajouté au panier.');
      return;
    }
    if (t.closest('[data-vider]')) { e.bougies = [null, null, null]; cible = null; sauver(); peindre(); CS.dire('Coffret vidé.'); $('[data-deposer]').focus({ preventScroll: true }); return; }
    if (t.closest('[data-coffret-vue]')) {
      /* clic dans le dessin : on vise l'emplacement touché */
      var r = vue.getBoundingClientRect(), k = Math.max(0, Math.min(2, Math.floor((ev.clientX - r.left) / r.width * 3)));
      cibler(k);
    }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.name === 'format') e.format = +t.value;
    else if (t.name === 'boite') e.boite = t.value;
    else if (t.name === 'soie') e.soie = t.value;
    else return;
    sauver(); peindre();
    CS.dire('Total du coffret : ' + euro(CS.coffret[e.format] + CS.boites[e.boite].plus) + '.');
  });
  document.addEventListener('cs:cadeau', function () { if (nombre() === 3) zAide.textContent = CS.panier.etat.cadeau.actif ? 'Avec carte manuscrite, envoi direct et colis sans prix.' : 'Pour l’offrir, cochez «\u00a0C’est un cadeau\u00a0» à l’étape 3.'; });

  /* ---------- Glisser à la souris (le doigt, lui, touche) ---------- */
  var glisse = null;
  function slotSous(x, y) {
    var r = vue.getBoundingClientRect();
    if (x < r.left - 30 || x > r.right + 30 || y < r.top - 40 || y > r.bottom + 40) return -1;
    return Math.max(0, Math.min(2, Math.floor((x - r.left) / r.width * 3)));
  }
  zChoix.addEventListener('pointerdown', function (ev) {
    if (ev.pointerType === 'touch' || ev.button !== 0) return;
    var li = ev.target.closest('.choix'); if (!li) return;
    glisse = { id: li.getAttribute('data-id'), x: ev.clientX, y: ev.clientY, actif: false, fantome: null, li: li };
  });
  document.addEventListener('pointermove', function (ev) {
    if (!glisse) return;
    if (!glisse.actif) {
      if (Math.abs(ev.clientX - glisse.x) + Math.abs(ev.clientY - glisse.y) < 9) return;
      glisse.actif = true;
      var f = document.createElement('div');
      f.className = 'fantome'; f.setAttribute('aria-hidden', 'true');
      f.innerHTML = D.bougie(CS.parId[glisse.id], { taille: 120, cadre: 'pot' });
      document.body.appendChild(f); glisse.fantome = f;
      document.documentElement.classList.add('est-en-glisse'); glisse.li.classList.add('est-prise');
    }
    glisse.fantome.style.transform = 'translate(' + (ev.clientX - 36) + 'px,' + (ev.clientY - 46) + 'px) rotate(-4deg)';
    var k = slotSous(ev.clientX, ev.clientY);
    scene.classList.toggle('est-survolee', k >= 0);
    scene.setAttribute('data-vise', k);
    ev.preventDefault();
  });
  function finGlisse(ev) {
    if (!glisse) return;
    var g = glisse; glisse = null;
    if (!g.actif) return;
    dragFini = Date.now();
    g.fantome.remove(); g.li.classList.remove('est-prise');
    document.documentElement.classList.remove('est-en-glisse');
    scene.classList.remove('est-survolee'); scene.removeAttribute('data-vise');
    if (ev.type === 'pointercancel') return;
    var k = slotSous(ev.clientX, ev.clientY);
    if (k >= 0) deposer(g.id, e.bougies[k] && premierVide() >= 0 && cible == null ? premierVide() : k);
  }
  document.addEventListener('pointerup', finGlisse);
  document.addEventListener('pointercancel', finGlisse);
  zChoix.addEventListener('dragstart', function (ev) { ev.preventDefault(); });

  /* ---------- Option cadeau ---------- */
  var zCadeau = $('[data-cadeau-page]');
  if (zCadeau) { zCadeau.innerHTML = CS.cadeau.html('page'); CS.cadeau.lier($('[data-cadeau]', zCadeau)); }

  /* ---------- Arrivée depuis une fiche : ?ajout=identifiant ---------- */
  var ajout = new URLSearchParams(location.search).get('ajout');
  if (ajout && CS.parId[ajout] && e.bougies.indexOf(ajout) < 0 && premierVide() >= 0) { e.bougies[premierVide()] = ajout; sauver(); }
  peindre();
})();
