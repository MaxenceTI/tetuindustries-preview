/* =========================================================================
   Cire et Sel : la fiche. La bougie se choisit par ?bougie=identifiant
   ========================================================================= */
(function () {
  'use strict';
  var CS = window.CS, D = CS.dessin, $ = CS.$, $$ = CS.$$, esc = CS.esc, euro = CS.euro;
  var zone = $('[data-fiche]');
  if (!zone) return;
  var params = new URLSearchParams(location.search);
  var b = CS.parId[params.get('bougie')] || CS.bougies[0];
  var etat = { taille: CS.formats[params.get('taille')] ? +params.get('taille') : 220, recharge: params.get('recharge') === '1', q: 1, allumee: true };

  document.title = b.nom + ' : bougie parfumée ' + CS.familles[b.famille].toLowerCase() + ' | Cire et Sel';
  document.body.style.setProperty('--c', b.couleur);

  function prix() { var f = CS.formats[etat.taille]; return etat.recharge ? f.recharge : f.prix; }

  zone.style.setProperty('--c', b.couleur);
  zone.innerHTML =
    '<div class="fiche__visuel">' +
      '<div class="fiche__niche"><div class="fiche__bougie" data-f-bougie></div>' +
        '<button type="button" class="fiche__souffle" data-f-souffle aria-pressed="true"><span data-f-souffle-mot>Souffler la flamme</span></button></div>' +
      '<p class="fiche__legende" data-f-legende></p>' +
    '</div>' +
    '<div class="fiche__infos">' +
      '<nav class="fil" aria-label="Fil d’Ariane"><a href="collection.html">La gamme</a><span aria-hidden="true">/</span><a href="collection.html?famille=' + b.famille + '">' + CS.familles[b.famille] + '</a></nav>' +
      '<p class="cote">Bougie parfumée N° ' + b.n + '</p>' +
      '<h1 class="fiche__nom">' + esc(b.nom) + '</h1>' +
      '<p class="fiche__accroche">' + esc(b.accroche) + '</p>' +
      '<p class="fiche__texte">' + esc(b.texte) + '</p>' +
      '<ul class="fiche__traits">' +
        '<li><span>Intensité</span>' + D.intensite(b.intensite) + '<strong>' + CS.intensites[b.intensite] + '</strong></li>' +
        '<li><span>Ambiance</span><strong>' + b.ambiances.map(function (a) { return D.ic(a) + CS.ambiances[a]; }).join('</strong><strong>') + '</strong></li>' +
      '</ul>' +
      '<form class="achat" data-f-form>' +
        '<fieldset class="option"><legend>Le format</legend><div class="option__liste option__liste--3">' +
          [120, 220, 400].map(function (t) {
            var f = CS.formats[t];
            return '<label class="tuile"><input type="radio" name="taille" value="' + t + '"' + (t === etat.taille ? ' checked' : '') + '><span class="tuile__face"><strong>' + t + ' g</strong><small>' + f.heures + ' heures' + (f.meches === 2 ? ', deux mèches' : '') + '</small><b data-f-prix="' + t + '"></b></span></label>';
          }).join('') + '</div></fieldset>' +
        '<fieldset class="option"><legend>Avec ou sans le pot</legend><div class="option__liste option__liste--2">' +
          '<label class="tuile"><input type="radio" name="type" value="pot"' + (etat.recharge ? '' : ' checked') + '><span class="tuile__face"><strong>Dans son pot de grès</strong><small>Émaillé, rechargeable à vie</small></span></label>' +
          '<label class="tuile"><input type="radio" name="type" value="recharge"' + (etat.recharge ? ' checked' : '') + '><span class="tuile__face"><strong>La recharge seule</strong><small>Pour le pot que vous avez déjà</small><b data-f-eco></b></span></label>' +
        '</div><p class="option__aide" data-f-aide></p></fieldset>' +
        '<div class="achat__ligne">' +
          '<span class="pas pas--grand" role="group" aria-label="Quantité"><button type="button" data-f-moins aria-label="Retirer une unité">' + D.ic('moins') + '</button><span data-f-q aria-live="polite">1</span><button type="button" data-f-plus aria-label="Ajouter une unité">' + D.ic('plus') + '</button></span>' +
          '<button type="submit" class="btn btn--plein achat__btn"><span>Ajouter au panier</span><span class="achat__prix" data-f-total></span></button>' +
        '</div>' +
      '</form>' +
      '<a class="fiche__coffret" href="coffret.html?ajout=' + b.id + '">' + D.ic('cadeau') + '<span><strong>La glisser dans un coffret de trois</strong><small>Trois petits pots pour ' + euro(CS.coffret[120]) + ' au lieu de ' + euro(3 * CS.formats[120].prix) + '</small></span>' + D.ic('fleche') + '</a>' +
      '<ul class="fiche__gages"><li>Expédiée sous 48 heures</li><li>Livraison offerte dès ' + euro(CS.FRANCO) + '</li><li>Carte manuscrite si c’est un cadeau</li></ul>' +
    '</div>';

  var zBougie = $('[data-f-bougie]'), form = $('[data-f-form]');
  function dessinerBougie(anime) {
    zBougie.innerHTML = D.bougie(b, { taille: etat.taille, recharge: etat.recharge, allumee: etat.allumee, titre: b.nom + ', ' + (etat.recharge ? 'recharge de ' : 'pot de ') + etat.taille + ' g' });
    if (anime) { zBougie.classList.remove('est-change'); void zBougie.offsetWidth; zBougie.classList.add('est-change'); }
  }
  function peindre() {
    var f = CS.formats[etat.taille];
    [120, 220, 400].forEach(function (t) { $('[data-f-prix="' + t + '"]').textContent = euro(etat.recharge ? CS.formats[t].recharge : CS.formats[t].prix); });
    $('[data-f-eco]').textContent = euro(f.prix - f.recharge) + ' de moins';
    $('[data-f-aide]').textContent = etat.recharge
      ? 'Un pain de cire à sa mèche, au diamètre exact du pot de ' + etat.taille + ' g. Posez-le dans le pot propre, c’est tout.'
      : 'Le pot de ' + etat.taille + ' g se garde\u00a0: sa recharge coûte ' + euro(f.recharge) + ' au lieu de ' + euro(f.prix) + '.';
    $('[data-f-q]').textContent = etat.q;
    $('[data-f-moins]').disabled = etat.q <= 1; $('[data-f-plus]').disabled = etat.q >= 12;
    $('[data-f-total]').textContent = euro(prix() * etat.q);
    $('[data-f-legende]').textContent = (etat.recharge ? 'La recharge, ' : f.nom + ', ') + etat.taille + ' g. ' + f.heures + ' heures de combustion.';
  }
  form.addEventListener('change', function (ev) {
    if (ev.target.name === 'taille') etat.taille = +ev.target.value;
    if (ev.target.name === 'type') etat.recharge = ev.target.value === 'recharge';
    dessinerBougie(true); peindre();
  });
  $('[data-f-moins]').addEventListener('click', function () { etat.q = Math.max(1, etat.q - 1); peindre(); });
  $('[data-f-plus]').addEventListener('click', function () { etat.q = Math.min(12, etat.q + 1); peindre(); });
  form.addEventListener('submit', function (ev) {
    ev.preventDefault();
    CS.panier.ajouter({ type: 'bougie', id: b.id, taille: etat.taille, recharge: etat.recharge, q: etat.q });
    CS.dire(b.nom + ', ' + etat.taille + ' g, ajoutée au panier.');
  });
  $('[data-f-souffle]').addEventListener('click', function () {
    etat.allumee = !etat.allumee;
    this.setAttribute('aria-pressed', etat.allumee ? 'true' : 'false');
    $('[data-f-souffle-mot]').textContent = etat.allumee ? 'Souffler la flamme' : 'Rallumer';
    $('.bougie', zBougie).classList.toggle('est-allumee', etat.allumee);
  });
  dessinerBougie(false); peindre();

  /* ---------- Caractère : pyramide, intensité, pièces, durées ---------- */
  var zCar = $('[data-fiche-caractere]');
  zCar.style.setProperty('--c', b.couleur);
  zCar.innerHTML =
    '<div class="caractere__pyramide" data-vu>' + D.pyramideBloc(b) + '</div>' +
    '<dl class="caractere__faits" data-vu style="--d:120ms">' +
      '<div><dt>Intensité</dt><dd>' + D.intensite(b.intensite) + '<span>' + CS.intensites[b.intensite] + '\u00a0: ' +
        (b.intensite <= 2 ? 'elle se remarque en entrant, puis se fait oublier.' : b.intensite === 3 ? 'elle occupe la pièce sans passer la porte.' : 'elle remplit une grande pièce et gagne le couloir.') + '</span></dd></div>' +
      '<div><dt>Quand l’allumer</dt><dd><ul class="pictos">' + b.ambiances.map(function (a) { return '<li>' + D.ic(a) + CS.ambiances[a] + '</li>'; }).join('') + '</ul></dd></div>' +
      '<div><dt>Où la poser</dt><dd><span>' + b.pieces.map(function (p) { return CS.pieces[p].nom; }).join(', ') + '.</span></dd></div>' +
      '<div><dt>Durée de combustion</dt><dd><ul class="durees">' + [120, 220, 400].map(function (t) {
        var f = CS.formats[t];
        return '<li><span>' + t + ' g</span><i><b style="width:' + Math.round(f.heures / 70 * 100) + '%"></b></i><strong>' + f.heures + ' h</strong></li>';
      }).join('') + '</ul></dd></div>' +
    '</dl>';

  /* ---------- Voisines ---------- */
  var autres = CS.bougies.filter(function (x) { return x.id !== b.id; });
  function proximite(x) {
    var s = x.famille === b.famille ? 3 : 0;
    x.ambiances.forEach(function (a) { if (b.ambiances.indexOf(a) >= 0) s += 1; });
    return s - Math.abs(x.intensite - b.intensite) * 0.3;
  }
  autres.sort(function (x, y) { return proximite(y) - proximite(x) || x.n - y.n; });
  var trois = autres.slice(0, 3);
  $('[data-fiche-suite]').innerHTML = trois.map(function (x) { return CS.carteBougie(x); }).join('');
  var lien = $('[data-fiche-lien-coffret]');
  if (lien) lien.href = 'coffret.html?ajout=' + b.id;
  CS.observer(document);
})();
