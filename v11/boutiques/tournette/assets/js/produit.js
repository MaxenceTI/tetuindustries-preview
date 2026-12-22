/* =========================================================================
   Tournette : fiche d'atelier et réservation
   L'atelier vient de l'adresse (produit.html?a=initiation-tour). Calendrier
   du mois, créneaux avec places restantes, participants, ajout au panier.
   ========================================================================= */
(function () {
  'use strict';
  var T = window.TRN, $ = T.$, $$ = T.$$;
  var params = new URLSearchParams(location.search);
  var a = T.atelier(params.get('a')) || T.ATELIERS[0];
  var personne = a.unite === 'personne';

  /* ---------- Contenu de la fiche ---------- */
  function poser(cle, html) { $$('[data-f="' + cle + '"]').forEach(function (el) { el.innerHTML = html; }); }
  document.title = a.nom + '\u00a0: réserver une séance, Tournette';
  var meta = $('meta[name="description"]'); if (meta) meta.setAttribute('content', a.accroche + ' ' + T.dureeTxt(a) + ', ' + T.euros(a.prix) + ' ' + a.parUnite + '. Réservez votre créneau en ligne.');
  poser('nom', T.nomHTML(a)); poser('nom-court', a.nom);
  poser('accroche', a.accroche);
  poser('prix', T.euros(a.prix)); poser('par', a.parUnite + (a.cuisson ? ', terre et cuissons comprises' : ', terre comprise'));
  poser('etiquettes',
    '<span class="etiquette etiquette--plein">' + T.niveauTxt(a) + '</span>' +
    '<span class="etiquette">' + T.picto('horloge') + T.dureeTxt(a) + '</span>' +
    '<span class="etiquette">' + T.picto('groupe') + a.places + ' ' + a.unites + ' au plus</span>' +
    '<span class="etiquette">' + a.age + '</span>');
  /* Galerie : la séance en photo (ou son dessin s'il n'y a pas de photo), le tour en marche, des pièces sorties du four. */
  var illuPieces = a.illu === 'etagere' ? 'bol' : 'etagere';
  var aPhoto = !!T.PHOTOS[a.id];
  var PIECES = T.PIECES ? '<img class="fiche__photo" src="assets/img/' + T.PIECES[0] + '-800.webp" alt="' + T.PIECES[1] + '" width="800" height="600" decoding="async">' : '';
  var image = $('[data-f="image"]'), VUES = [
    ['illu', 'La séance', aPhoto ? T.PHOTOS[a.id][1] : 'La séance, à l’atelier'],
    ['photo', 'Le tour', 'Un tour en marche, la terre qui tourne'],
    ['pieces', 'Vos pièces', T.PIECES ? T.PIECES[1] : 'Des pièces à la sortie du four']
  ];
  function vueHTML(v) {
    if (v === 'photo') return '<img class="fiche__photo" src="assets/img/tour-1280.webp" alt="Un tour de potier en marche, la terre qui tourne" width="1280" height="427" decoding="async">';
    if (v === 'illu' && aPhoto) return T.photo(a, 'fiche__photo', true).replace('sizes="(max-width: 640px) 92vw, 340px"', 'sizes="(max-width: 900px) 92vw, 480px"');
    if (v === 'pieces' && PIECES) return PIECES;
    return T.dessin(v === 'pieces' ? illuPieces : a.illu);
  }
  function montrer(v) {
    image.className = 'fiche__image teinte-' + (v === 'pieces' ? 'ocre' : a.teinte) + ' fiche__image--' + v + ((v === 'illu' && aPhoto) || (v === 'pieces' && PIECES) ? ' fiche__image--seance' : '');
    image.innerHTML = vueHTML(v);
    $('[data-f="legende"]').textContent = VUES.filter(function (x) { return x[0] === v; })[0][2];
    $$('[data-vue]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vue') === v)); });
  }
  image.insertAdjacentHTML('afterend', '<p class="fiche__legende" data-f="legende"></p><div class="vues" role="group" aria-label="Vues de l’atelier">'
    + VUES.map(function (x) {
      return '<button type="button" data-vue="' + x[0] + '" aria-pressed="false"><span class="vues__vis teinte-' + (x[0] === 'pieces' ? 'ocre' : a.teinte) + '">'
        + (x[0] === 'photo' ? '<img src="assets/img/tour-480.webp" alt="" width="480" height="160" loading="lazy" decoding="async">'
          : x[0] === 'illu' && aPhoto ? '<img src="assets/img/' + T.PHOTOS[a.id][0] + '-480.webp" alt="" width="480" height="360" loading="lazy" decoding="async">'
          : x[0] === 'pieces' && PIECES ? '<img src="assets/img/' + T.PIECES[0] + '-480.webp" alt="" width="480" height="360" loading="lazy" decoding="async">'
          : T.dessin(x[0] === 'pieces' ? illuPieces : a.illu)) + '</span>' + x[1] + '</button>';
    }).join('') + '</div>');
  $('.vues').addEventListener('click', function (e) { var b = e.target.closest('[data-vue]'); if (b) montrer(b.getAttribute('data-vue')); });
  montrer('illu');
  poser('intro', a.intro); poser('suite', a.suite); poser('repart', a.repart);
  poser('offrir', 'Vous préférez l’offrir\u00A0? <a href="bon-cadeau.html?a=' + a.id + '">Composer un bon cadeau pour cet atelier</a>');
  poser('combien', personne ? 'Combien serez-vous\u00A0?' : 'Combien de ' + a.unites + '\u00A0?');
  poser('deroule', a.jours ? 'Le déroulé du week-end' : 'Le déroulé de la séance');
  poser('programme', a.programme.map(function (p, i) {
    var d = p[2] >= 60 ? Math.floor(p[2] / 60) + ' h' + (p[2] % 60 ? ' ' + (p[2] % 60) : '') : p[2] + ' min';
    return '<li><span class="programme__n" aria-hidden="true">' + (i + 1) + '</span><div><h3>' + p[0].replace('après-midi', '<span style="white-space:nowrap">après-midi</span>') + '<small>' + d + '</small></h3><p>' + p[1] + '</p></div></li>';
  }).join(''));

  var fourni = a.id === 'tour-libre'
    ? 'Trois kilos de grès, les outils et le tablier sont compris. L’émail et les cuissons se règlent au poids, à la sortie du four : 9 € le kilo.'
    : 'La terre, les outils, le tablier, les émaux et les cuissons sont compris dans le prix. Vous n’avez rien à apporter.' +
      (a.id === 'stage-week-end' ? ' Prévoyez seulement votre déjeuner pour les deux jours : café, thé et gâteau sont pour nous.' : '') +
      (a.id === 'petites-mains' ? ' Le goûter des enfants est offert.' : '');
  var pieces = !a.cuisson
    ? 'Vos pièces sèchent sur une étagère à votre nom. Elles sont cuites à la fournée suivante, puis vous attendent deux mois à l’atelier, le mercredi et le samedi de 14 h à 18 h.'
    : (a.cuisson <= 10
      ? 'Comptez une dizaine de jours : vos pièces sont déjà biscuitées, il ne leur reste qu’une cuisson à passer.'
      : 'Comptez ' + (a.cuisson >= 28 ? 'quatre' : 'trois') + ' semaines : séchage, première cuisson, émaillage, puis grand feu à 1 240 °C.') +
      ' Nous vous écrivons à la sortie du four. Le retrait se fait à l’atelier, le mercredi et le samedi de 14 h à 18 h, pendant deux mois.';
  var savoir = [
    ['Ce qui est fourni', fourni],
    ['La tenue conseillée', 'Des vêtements qui ne craignent rien et des manches qui se retroussent. ' + (a.illu === 'tour' || a.illu === 'pichet' || a.illu === 'etagere' || a.illu === 'duo' || a.illu === 'outils' ? 'Ongles courts pour le tour, cheveux attachés, bagues et bracelets au vestiaire. ' : 'Cheveux attachés, bagues et bracelets au vestiaire. ') + 'La terre part au lavage, sans laisser de trace.'],
    ['Vos pièces, après cuisson', pieces],
    ['Report et annulation', 'Vous pouvez reporter gratuitement jusqu’à 48 h avant la séance, depuis le lien de votre e-mail de confirmation. Passé ce délai, la place reste due, mais vous pouvez la céder à la personne de votre choix. Une séance est maintenue à partir de trois inscrits : si nous devons l’annuler, vous choisissez entre une autre date et le remboursement.']
  ];
  poser('savoir', savoir.map(function (s, i) {
    return '<details class="question"' + (i === 0 ? ' open' : '') + '><summary>' + s[0] + '<span class="rond">' + T.picto('plus') + '</span></summary><p>' + s[1] + '</p></details>';
  }).join(''));

  var rang = T.ATELIERS.indexOf(a);
  $('[data-autres]').innerHTML = [1, 2, 3].map(function (k) { return T.carte(T.ATELIERS[(rang + k) % T.ATELIERS.length]); }).join('');

  /* ---------- Réservation ---------- */
  var zoneCal = $('[data-cal]'), zoneCreneaux = $('[data-creneaux]'), zoneCombien = $('[data-combien]'), vocal = $('[data-annonce-resa]');
  var moisMin = T.DEBUT.getFullYear() * 12 + T.DEBUT.getMonth();
  var moisMax = T.FIN.getFullYear() * 12 + T.FIN.getMonth();
  var premier = T.prochain(a);
  var depart = premier ? T.date(premier.date) : T.DEBUT;
  var etat = { an: depart.getFullYear(), mois: depart.getMonth(), date: null, h: null, qte: 1, attente: null };

  function infoJour(d) {
    if (d < T.DEBUT) return { etat: 'passe' };
    if (d > T.FIN) return { etat: 'hors' };
    if (T.ferme(d)) return { etat: 'ferme' };
    var cs = T.creneaux(a, T.cle(d));
    if (!cs.length) return { etat: 'aucun' };
    var reste = cs.reduce(function (s, c) { return s + T.reste(c); }, 0);
    if (!reste) return { etat: 'complet', cs: cs };
    return { etat: reste <= 3 ? 'peu' : 'dispo', cs: cs, reste: reste };
  }
  function choisissable(i) { return i.etat === 'dispo' || i.etat === 'peu' || i.etat === 'complet'; }
  function creneauChoisi() {
    if (!etat.date || !etat.h) return null;
    return T.creneaux(a, etat.date).filter(function (c) { return c.h === etat.h; })[0] || null;
  }
  function unites(n) { return personne ? (n > 1 ? 'places' : 'place') : (n > 1 ? a.unites : a.unite); }

  /* Lien direct depuis une carte : produit.html?a=...&d=2026-12-19&h=1000 */
  (function () {
    var d = params.get('d'), h = params.get('h');
    if (!d || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return;
    var jour = T.date(d), i = infoJour(jour);
    if (!choisissable(i)) return;
    etat.an = jour.getFullYear(); etat.mois = jour.getMonth(); etat.date = d;
    var hh = h && h.length === 4 ? h.slice(0, 2) + ':' + h.slice(2) : null;
    var c = i.cs.filter(function (x) { return x.h === hh && T.reste(x) > 0; })[0];
    if (c) etat.h = c.h; else choisirSeul(i.cs);
  })();
  function choisirSeul(cs) {
    var libres = cs.filter(function (c) { return T.reste(c) > 0; });
    etat.h = libres.length === 1 ? libres[0].h : null;
  }

  /* ----- Calendrier ----- */
  function rendreCal(sens, focusCle) {
    var debut = new Date(etat.an, etat.mois, 1);
    var decalage = (debut.getDay() + 6) % 7;
    var nb = new Date(etat.an, etat.mois + 1, 0).getDate();
    var courant = etat.an * 12 + etat.mois;
    var jours = [], fetes = false, i;
    for (i = 1; i <= nb; i++) {
      var d = new Date(etat.an, etat.mois, i);
      var inf = infoJour(d); inf.d = d; inf.cle = T.cle(d);
      if (T.ferme(d) === 'fetes') fetes = true;
      jours.push(inf);
    }
    /* un seul jour dans l'ordre de tabulation : le jour choisi, sinon le premier jour ouvert */
    var actif = focusCle || (etat.date && T.date(etat.date).getMonth() === etat.mois ? etat.date : null);
    if (!actif) {
      var ouvert = jours.filter(choisissable)[0] || jours.filter(function (j) { return j.etat !== 'passe'; })[0] || jours[0];
      actif = ouvert.cle;
    }
    var suite = a.jours === 2 && etat.date ? T.cle(T.plus(T.date(etat.date), 1)) : null;

    var h = '<div class="cal__tete"><p class="cal__mois" id="cal-mois" aria-live="polite">' + T.MOIS[etat.mois] + ' ' + etat.an + '</p>' +
      '<div class="cal__nav">' +
      '<button type="button" class="rond" data-mois="-1" aria-label="Mois précédent"' + (courant <= moisMin ? ' disabled' : '') + '>' + T.picto('gauche') + '</button>' +
      '<button type="button" class="rond" data-mois="1" aria-label="Mois suivant"' + (courant >= moisMax ? ' disabled' : '') + '>' + T.picto('droite') + '</button>' +
      '</div></div>';
    h += '<table aria-labelledby="cal-mois"><thead><tr>';
    ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'].forEach(function (j) {
      h += '<th scope="col"><abbr title="' + j + '" style="text-decoration:none">' + j.slice(0, 3) + '</abbr></th>';
    });
    h += '</tr></thead><tbody' + (sens ? ' class="glisse-' + (sens > 0 ? 'd' : 'g') + '"' : '') + '><tr>';
    for (i = 0; i < decalage; i++) h += '<td></td>';
    jours.forEach(function (j, k) {
      if (k && (k + decalage) % 7 === 0) h += '</tr><tr>';
      var ok = choisissable(j), cls = 'jour', dit = T.dateLongue(j.d);
      if (j.etat === 'dispo') { cls += ' jour--dispo'; dit += ' : ' + j.reste + ' ' + unites(j.reste) + (j.reste > 1 ? ' restantes' : ' restante'); }
      else if (j.etat === 'peu') { cls += ' jour--dispo jour--peu'; dit += ' : ' + (j.reste > 1 ? 'plus que ' + j.reste + ' ' + unites(j.reste) : 'dernière ' + unites(1)); }
      else if (j.etat === 'complet') { cls += ' jour--complet'; dit += '\u00a0: complet, liste d’attente ouverte'; }
      else if (j.etat === 'ferme') { cls += ' jour--ferme'; dit += '\u00a0: atelier fermé'; }
      else if (j.etat === 'passe') dit += '\u00a0: date passée';
      else dit += '\u00a0: pas de séance';
      if (j.cle === T.cle(T.AUJ)) cls += ' jour--auj';
      if (j.cle === suite) cls += ' jour--suite';
      h += '<td><button type="button" class="' + cls + '" data-date="' + j.cle + '" tabindex="' + (j.cle === actif ? '0' : '-1') + '"' +
        (ok ? ' aria-pressed="' + (j.cle === etat.date ? 'true' : 'false') + '"' : ' aria-disabled="true"') +
        ' aria-label="' + dit + '">' + j.d.getDate() + '</button></td>';
    });
    h += '</tr></tbody></table>';
    h += '<p class="cal__legende"><span><i></i>Places libres</span><span><i class="l-peu"></i>Dernières places</span><span><i class="l-complet"></i>Complet</span></p>';
    if (fetes) h += '<p class="cal__note">L’atelier ferme du 24 décembre au 1er janvier : le temps d’une grande cuisson, et d’un peu de repos.</p>';
    if (!jours.some(choisissable)) h += '<p class="cal__note">Pas de séance de cet atelier ce mois-ci.</p>';
    zoneCal.innerHTML = h;
    if (focusCle) { var b = $('[data-date="' + focusCle + '"]', zoneCal); if (b) b.focus(); }
  }
  function changerMois(pas, focusCle) {
    var cible = etat.an * 12 + etat.mois + pas;
    if (cible < moisMin || cible > moisMax) return false;
    etat.an = Math.floor(cible / 12); etat.mois = cible % 12;
    rendreCal(pas, focusCle);
    return true;
  }
  function choisirDate(cle, garderFocus) {
    var i = infoJour(T.date(cle));
    if (!choisissable(i)) return;
    etat.date = cle; etat.qte = 1; etat.attente = null;
    choisirSeul(i.cs);
    var d = T.date(cle);
    if (d.getMonth() !== etat.mois || d.getFullYear() !== etat.an) { etat.an = d.getFullYear(); etat.mois = d.getMonth(); }
    rendreCal(0, garderFocus ? cle : null);
    rendreCreneaux(true); rendreCombien();
    vocal.textContent = T.dateLongue(d) + ' : ' + (i.etat === 'complet' ? 'complet' : i.cs.length + (i.cs.length > 1 ? ' créneaux' : ' créneau'));
  }

  zoneCal.addEventListener('click', function (e) {
    var m = e.target.closest('[data-mois]');
    if (m) {
      var pas = +m.getAttribute('data-mois');
      changerMois(pas);
      var again = $('[data-mois="' + pas + '"]', zoneCal);
      (again && !again.disabled ? again : $('[data-mois]:not(:disabled)', zoneCal)).focus();
      return;
    }
    var j = e.target.closest('.jour');
    if (j && j.getAttribute('aria-disabled') !== 'true') choisirDate(j.getAttribute('data-date'), true);
  });
  zoneCal.addEventListener('keydown', function (e) {
    var j = e.target.closest('.jour'); if (!j) return;
    var d = T.date(j.getAttribute('data-date')), cible = null;
    var lundi = (d.getDay() + 6) % 7;
    switch (e.key) {
      case 'ArrowLeft': cible = T.plus(d, -1); break;
      case 'ArrowRight': cible = T.plus(d, 1); break;
      case 'ArrowUp': cible = T.plus(d, -7); break;
      case 'ArrowDown': cible = T.plus(d, 7); break;
      case 'Home': cible = T.plus(d, -lundi); break;
      case 'End': cible = T.plus(d, 6 - lundi); break;
      case 'PageUp': cible = new Date(d.getFullYear(), d.getMonth() - 1, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth(), 0).getDate())); break;
      case 'PageDown': cible = new Date(d.getFullYear(), d.getMonth() + 1, Math.min(d.getDate(), new Date(d.getFullYear(), d.getMonth() + 2, 0).getDate())); break;
      default: return;
    }
    e.preventDefault();
    var borneMin = new Date(Math.floor(moisMin / 12), moisMin % 12, 1);
    if (cible < borneMin) cible = borneMin;
    if (cible > T.FIN) cible = T.FIN;
    var cle = T.cle(cible);
    var ecart = (cible.getFullYear() * 12 + cible.getMonth()) - (etat.an * 12 + etat.mois);
    if (ecart) { changerMois(ecart, cle); return; }
    $$('.jour', zoneCal).forEach(function (b) { b.tabIndex = b.getAttribute('data-date') === cle ? 0 : -1; });
    var b = $('[data-date="' + cle + '"]', zoneCal); if (b) b.focus();
  });

  /* ----- Créneaux du jour ----- */
  function rendreCreneaux(arrive) {
    if (!etat.date) {
      var p = T.prochain(a);
      zoneCreneaux.innerHTML = '<div class="resa__vide">Les créneaux s’affichent dès qu’une date est choisie.' +
        (p ? '<button type="button" data-aller="' + p.date + '">Prochaine date libre : ' + T.quand(a, p.date, p.h, true) + '</button>' : '') + '</div>';
      return;
    }
    var cs = T.creneaux(a, etat.date);
    var h = '<p class="resa__jour">' + T.quand(a, etat.date, cs[0].h) + '</p><div class="creneaux" role="radiogroup" aria-label="Créneaux du ' + T.dateLongue(T.date(etat.date)) + '">';
    cs.forEach(function (c) {
      var r = T.reste(c), horaire = T.horaire(a, c.h), mien = T.panier.qteCle(c.cle);
      if (r > 0) {
        h += '<label class="creneau"><input type="radio" name="creneau" value="' + c.h + '"' + (c.h === etat.h ? ' checked' : '') + '>' +
          '<span class="creneau__rond" aria-hidden="true"></span>' +
          '<span class="creneau__h">' + horaire + '<span class="creneau__avec">' + (a.jours === 2 ? 'les deux jours, ' : '') + 'avec ' + a.avec + '</span></span>' +
          '<span class="places' + (r <= 3 ? ' places--peu' : '') + '">' + T.jauge(c.cap, r) + '<span>' + T.placesTxt(a, r) + '</span></span></label>';
      } else {
        h += '<div class="creneau creneau--complet"><span class="creneau__h"><s>' + horaire + '</s><span class="creneau__avec">avec ' + a.avec + '</span></span>' +
          '<span class="creneau__complet">Complet</span><div class="attente">';
        if (mien) h += '<p class="attente__ok">' + T.picto('coche') + '<span>Les dernières ' + unites(2) + ' de ce créneau sont dans votre panier.</span></p>';
        else if (T.attente.a(c.cle)) h += '<p class="attente__ok" role="status">' + T.picto('coche') + '<span>Vous êtes sur la liste d’attente. Si une place se libère, vous serez la première personne prévenue.</span></p>';
        else if (etat.attente === c.cle) {
          h += '<form data-attente="' + c.cle + '" novalidate><label for="attente-mail">Votre e-mail, pour être prévenu si une place se libère</label>' +
            '<input id="attente-mail" type="email" autocomplete="email" inputmode="email" placeholder="prenom@courriel.fr" aria-describedby="attente-err" required>' +
            '<button type="submit" class="btn btn--petit">M’inscrire</button>' +
            '<p class="erreur" id="attente-err" role="alert"></p>' +
            '<small>Votre adresse ne sert qu’à vous prévenir pour ce créneau.</small></form>';
        } else h += '<button type="button" class="attente__ouvrir" data-ouvrir-attente="' + c.cle + '">M’inscrire sur la liste d’attente</button>';
        h += '</div></div>';
      }
    });
    zoneCreneaux.innerHTML = h + '</div>';
    /* les créneaux du jour choisi arrivent l'un après l'autre */
    if (arrive) { var liste = $('.creneaux', zoneCreneaux); if (liste) liste.classList.add('arrive'); }
  }
  zoneCreneaux.addEventListener('change', function (e) {
    if (e.target.name !== 'creneau') return;
    etat.h = e.target.value; etat.qte = 1;
    rendreCombien();
  });
  zoneCreneaux.addEventListener('click', function (e) {
    var aller = e.target.closest('[data-aller]');
    if (aller) { choisirDate(aller.getAttribute('data-aller'), true); return; }
    var o = e.target.closest('[data-ouvrir-attente]');
    if (o) { etat.attente = o.getAttribute('data-ouvrir-attente'); rendreCreneaux(); $('#attente-mail').focus(); }
  });
  zoneCreneaux.addEventListener('submit', function (e) {
    var f = e.target.closest('[data-attente]'); if (!f) return;
    e.preventDefault();
    var champ = $('input', f), err = $('.erreur', f), v = champ.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v)) {
      champ.setAttribute('aria-invalid', 'true');
      err.textContent = v ? 'Cette adresse semble incomplète. Vérifiez qu’elle contient bien un @ et un point.' : 'Indiquez votre adresse e-mail pour être prévenu.';
      champ.focus(); return;
    }
    T.attente.inscrire(f.getAttribute('data-attente')); etat.attente = null;
    rendreCreneaux();
    vocal.textContent = 'Vous êtes sur la liste d’attente de ce créneau.';
  });

  /* ----- Participants, total, ajout ----- */
  function retrait(c) {
    if (!a.cuisson) return '';
    var d = T.plus(T.date(c.date), a.cuisson + (a.jours === 2 ? 1 : 0));
    while (d.getDay() !== 3 && d.getDay() !== 6) d = T.plus(d, 1);
    return 'Pièces à retirer à partir du ' + T.dateLongue(d) + '.';
  }
  function rendreCombien(annoncer) {
    var c = creneauChoisi();
    var max = c ? T.reste(c) : 0;
    if (c && !max) { c = null; etat.h = null; }
    if (c) etat.qte = Math.max(1, Math.min(etat.qte, max));
    var q = c ? etat.qte : 1;
    var lib = personne ? 'Participants' : (a.unite === 'duo' ? 'Duos, deux personnes par duo' : 'Binômes, un adulte et un enfant');
    var h = '<div class="combien"><div><p class="champ__lib" id="lib-qte">' + lib + '</p><p class="combien__aide">' +
      (c ? (max === 1 ? 'Il reste ' + (personne ? 'une seule place' : 'un seul ' + a.unite) + ' sur ce créneau' : 'Jusqu’à ' + max + ' ' + unites(max) + ' sur ce créneau') : 'Selon les places du créneau choisi') + '</p></div>' +
      '<div class="pas" role="group" aria-labelledby="lib-qte">' +
      '<button type="button" class="rond" data-pas="-1" aria-label="Retirer ' + (personne ? 'un participant' : 'un ' + a.unite) + '"' + (!c || q <= 1 ? ' disabled' : '') + '>' + T.picto('moins') + '</button>' +
      '<output>' + q + '</output>' +
      '<button type="button" class="rond" data-pas="1" aria-label="Ajouter ' + (personne ? 'un participant' : 'un ' + a.unite) + '"' + (!c || q >= max ? ' disabled' : '') + '>' + T.picto('plus') + '</button>' +
      '</div></div>';
    if (c) {
      h += '<p class="recap"><strong>' + T.quand(a, c.date, c.h) + '</strong>' + (a.jours === 2 ? 'Les deux jours, de ' : 'De ') + T.horaire(a, c.h) + ', avec ' + a.avec + '. ' + retrait(c) + '</p>';
      h += '<p class="resa__total"><span>' + q + ' ' + (personne ? (q > 1 ? 'participants' : 'participant') : (q > 1 ? a.unites : a.unite)) + ' × ' + T.euros(a.prix) + '</span><b>' + T.euros(q * a.prix) + '</b></p>';
      h += '<button type="button" class="btn btn--plein" data-ajouter>Ajouter au panier</button>';
    } else {
      h += '<p class="resa__total"><span>À partir de</span><b>' + T.euros(a.prix) + '</b></p>';
      h += '<button type="button" class="btn btn--plein" data-ajouter aria-disabled="true" aria-describedby="aide-ajout">Ajouter au panier</button>';
    }
    h += '<p class="resa__aide" id="aide-ajout">' + (c ? 'Report gratuit jusqu’à 48 h avant la séance.' : (etat.date ? 'Choisissez un créneau pour continuer.' : 'Choisissez d’abord une date, puis un créneau.')) + '</p>';
    var avant = zoneCombien.getAttribute('data-pret') === '1';
    zoneCombien.innerHTML = h;
    zoneCombien.setAttribute('data-pret', c ? '1' : '0');
    /* les étapes faites passent au bleu, le bouton s'éveille quand tout est choisi */
    var blocs = $$('.resa__bloc', $('[data-resa]'));
    if (blocs[0]) blocs[0].classList.toggle('est-fait', !!etat.date);
    if (blocs[1]) blocs[1].classList.toggle('est-fait', !!c);
    if (c && !avant) { var bt = $('[data-ajouter]', zoneCombien); if (bt) bt.classList.add('eveil'); }
    if (annoncer && c) { var tot = $('.resa__total b', zoneCombien); if (tot) tot.classList.add('change'); }
    if (annoncer && c) vocal.textContent = q + ' ' + (personne ? (q > 1 ? 'participants' : 'participant') : (q > 1 ? a.unites : a.unite)) + ', total ' + T.euros(q * a.prix);
  }
  zoneCombien.addEventListener('click', function (e) {
    var p = e.target.closest('[data-pas]');
    if (p) {
      var pas = +p.getAttribute('data-pas');
      etat.qte += pas; rendreCombien(true);
      var sortie = $('output', zoneCombien); sortie.classList.add('change');
      var again = $('[data-pas="' + pas + '"]', zoneCombien);
      (again.disabled ? $('[data-pas]:not(:disabled)', zoneCombien) || $('[data-ajouter]', zoneCombien) : again).focus();
      return;
    }
    var b = e.target.closest('[data-ajouter]'); if (!b) return;
    var c = creneauChoisi();
    if (!c) {
      var aide = $('#aide-ajout'); aide.style.color = 'var(--terre)'; aide.style.fontWeight = '600';
      vocal.textContent = aide.textContent;
      var cible = etat.date ? $('input[name="creneau"]', zoneCreneaux) : $('.jour[tabindex="0"]', zoneCal);
      if (cible) cible.focus();
      return;
    }
    var q = etat.qte, d = T.date(c.date);
    etat.qte = 1;
    T.marquerAjout();
    T.panier.ajouterSeance(c, q);          /* déclenche trn:panier, donc un nouveau rendu */
    var bouton = $('[data-ajouter]', zoneCombien);
    T.voler(bouton, '<div class="seance__date teinte-' + a.teinte + '"><span>' + T.JOURS_C[d.getDay()] + '</span><b>' + d.getDate() + '</b><span>' + T.MOIS_C[d.getMonth()] + '</span></div>',
      function () { T.ouvrirPanier(bouton); });
  });

  /* Le panier change (ici ou dans le tiroir) : les places restantes aussi. */
  document.addEventListener('trn:panier', function () {
    rendreCal(0); rendreCreneaux(); rendreCombien();
  });

  rendreCal(0); rendreCreneaux(); rendreCombien();

  /* Le bloc de réservation suit le défilement. S'il est plus haut que l'écran,
     il se cale par le bas pour que le bouton d'ajout reste toujours atteignable. */
  var resa = $('[data-resa]');
  function caler() {
    var entete = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--entete')) || 76;
    resa.style.top = Math.min(entete + 20, window.innerHeight - resa.offsetHeight - 16) + 'px';
  }
  if ('ResizeObserver' in window) new ResizeObserver(caler).observe(resa);
  window.addEventListener('resize', caler);
  caler();
})();
