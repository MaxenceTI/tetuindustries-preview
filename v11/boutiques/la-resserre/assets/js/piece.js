/* La Resserre : la fiche d'un lot.
   La réservation et son compte à rebours, les défauts vus de près,
   le gabarit à l'échelle et le transport calculé par encombrement. */
(function () {
  'use strict';
  var LR = window.LR, $ = LR.$, $$ = LR.$$;
  var NOMS = { aureole: 'Auréole', eclat: 'Éclat', piqure: 'Piqûres', usure: 'Usure', rayure: 'Rayures', fente: 'Fente', manque: 'Manque', oxydation: 'Rouille' };

  document.addEventListener('DOMContentLoaded', function () {
    var q = LR.params(), l = LR.lot(q.p) || LR.LOTS[0];
    var ep = LR.de(LR.EPOQUES, l.epoque), pi = LR.de(LR.PIECES, l.piece), et = LR.de(LR.ETATS, l.etat);

    document.title = l.nom + ' (lot ' + l.lot + '), La Resserre';
    $('#fil-nom').textContent = 'Lot ' + l.lot;
    $('#p-lot').innerHTML = 'Lot <b>' + l.lot + '</b>';
    $('#p-coin').textContent = ep.nom;
    $('#p-nom').textContent = l.nom;
    $('#p-accroche').textContent = l.accroche;
    $('#p-prix').innerHTML = LR.euros(l.prix);
    $('#p-histoire').textContent = l.histoire;
    $('#p-histoire2').textContent = l.histoire2;
    $('#p-note').textContent = l.note;
    $('#p-etat-txt').textContent = et.detail + (l.defauts.length ? ' Chaque marque est située et dessinée de près, pour que vous sachiez ce que vous recevez.' : '');

    /* ---------- Ce qu'il faut savoir ---------- */
    var releve = [
      ['Époque', ep.nom],
      ['Provenance', l.provenance],
      ['Plutôt pour', pi.nom],
      ['État', et.nom],
      ['Dimensions', l.dim.l + ' × ' + l.dim.p + ' × ' + l.dim.h + ' cm'],
      ['Entrée à l’atelier', l.neuf ? 'Jeudi ' + LR.dateCourte(LR.jeudi(false)) : 'Il y a quelques semaines']
    ];
    $('#p-releve').innerHTML = releve.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('');

    /* ---------- Passé sur l'établi ---------- */
    $('#p-repare').innerHTML = l.repare.map(function (x) { return '<li><span>' + LR.picto('outil') + '</span><span>' + x + '</span></li>'; }).join('');

    /* ---------- Les défauts, de près ---------- */
    if (l.defauts.length) {
      $('#p-defauts').innerHTML = l.defauts.map(function (d, i) {
        return '<article class="defaut" id="defaut-' + i + '" data-apparait style="--i:' + i + '">'
          + LR.defaut(d.d, (NOMS[d.d] || 'Défaut') + ', vue rapprochée')
          + '<div><p class="etq etq--vert">' + (NOMS[d.d] || 'Défaut') + '</p><h3>' + d.ou + '</h3><p>' + d.txt + '</p></div></article>';
      }).join('');
      $('#p-vignettes').innerHTML = l.defauts.map(function (d, i) {
        return '<a class="defaut-vign" href="#defaut-' + i + '">' + LR.defaut(d.d) + '<span>' + (NOMS[d.d] || 'Défaut') + '<br>' + d.ou.split(',')[0] + '</span></a>';
      }).join('');
    } else {
      $('#p-etat-titre').innerHTML = 'Rien à cacher <em>sur celle-ci.</em>';
      $('#p-defauts').innerHTML = '<div class="sans-defaut">' + LR.picto('coche')
        + '<div><h3>Aucun défaut à signaler</h3><p>C’est rare, et nous ne l’écrivons que lorsque c’est vrai. La pièce a sa patine, rien de plus.</p></div></div>';
      $('#p-vignettes').innerHTML = '<p class="cote">' + LR.picto('coche') + ' Aucun défaut relevé sur ce lot.</p>';
    }

    /* ---------- Les vues : la photo, un détail, l'échelle, le défaut dessiné ----------
       Une seule photo par pièce : le détail est la même photo agrandie, l'échelle et le défaut sont des dessins. */
    var photo = function (cl) { return LR.visuel(l, { titre: l.nom + ', photo prise à l’atelier', sizes: '(max-width: 900px) 92vw, 46vw', urgent: true }).replace('class="piece-photo"', 'class="piece-photo' + (cl ? ' ' + cl : '') + '"'); };
    var d0 = l.defauts[0];
    var VUES = [
      { id: 'photo', n: 'Photo', h: function () { return photo(); }, leg: 'Photo de la pièce, prise à l’atelier.' },
      { id: 'detail', n: 'Détail', h: function () { return '<div class="vue__zoom">' + photo() + '</div>'; }, leg: 'Vue de détail : la même photo, agrandie deux fois.' },
      { id: 'echelle', n: 'À l’échelle', h: function () { return '<div class="vue__dessin">' + LR.gabarit(l) + '</div>'; }, leg: 'À l’échelle : gabarit dessiné à côté d’une silhouette de 1,70 m.' }
    ];
    if (d0) VUES.push({ id: 'defaut', n: NOMS[d0.d] || 'Défaut', h: function () { return '<div class="vue__dessin vue__dessin--loupe">' + LR.defaut(d0.d) + '</div>'; }, leg: 'Défaut dessiné de près : ' + d0.ou.charAt(0).toLowerCase() + d0.ou.slice(1) + '.' });
    function vueChoisie(id) {
      var v = VUES.filter(function (x) { return x.id === id; })[0];
      $('#p-dessin').innerHTML = v.h();
      $('#p-vue-leg').textContent = v.leg;
      $$('#p-vues button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-vue') === id ? 'true' : 'false'); });
    }
    $('#p-vues').innerHTML = VUES.map(function (v) {
      var ico = v.id === 'photo' ? '<span class="vues__ico vues__ico--photo" style="background-image:url(assets/img/' + l.id + '-480.webp)"></span>'
        : v.id === 'detail' ? '<span class="vues__ico vues__ico--photo vues__ico--zoom" style="background-image:url(assets/img/' + l.id + '-480.webp)"></span>'
        : '<span class="vues__ico">' + LR.picto(v.id === 'echelle' ? 'regle' : 'loupe') + '</span>';
      return '<button type="button" data-vue="' + v.id + '" aria-pressed="false">' + ico + '<span>' + v.n + '</span></button>';
    }).join('');
    $('#p-vues').addEventListener('click', function (e) { var b = e.target.closest('button'); if (b) vueChoisie(b.getAttribute('data-vue')); });
    vueChoisie('photo');

    /* ---------- Le gabarit et les cotes ---------- */
    $('#p-gabarit').innerHTML = LR.gabarit(l);
    var vol = LR.volume(l);
    var cotes = [['Largeur', l.dim.l + ' cm'], ['Profondeur', l.dim.p + ' cm'], ['Hauteur', l.dim.h + ' cm']];
    if (l.assise) cotes.push(['Hauteur d’assise', l.assise + ' cm']);
    cotes.push(['Poids', l.poids + ' kg']);
    cotes.push(['Encombrement', String(vol).replace('.', ',') + '&nbsp;m³']);
    $('#p-cotes').innerHTML = cotes.map(function (x) { return '<div><dt>' + x[0] + '</dt><dd>' + x[1] + '</dd></div>'; }).join('');

    /* ---------- Le transport ---------- */
    var cat = LR.port(l), P = LR.PORTS[cat];
    $('#p-calc').innerHTML = 'Encombrement <b>' + String(vol).replace('.', ',') + ' m³</b>'
      + '<span>Poids <b>' + l.poids + ' kg</b></span>'
      + '<span>Catégorie <b>' + P.nom + '</b></span>';
    var modes = [
      { id: 'retrait', nom: 'Retrait à l’atelier', prix: 0, picto: 'atelier', dispo: true, detail: 'Bordeaux rive droite, du mardi au samedi. Nous chargeons avec vous.' },
      { id: 'relais', nom: 'Point relais', prix: LR.PORTS.colis.local, picto: 'relais', dispo: cat === 'colis', detail: cat === 'colis' ? LR.PORTS.colis.detail : 'Impossible : ' + String(vol).replace('.', ',') + ' m³, c’est trop encombrant pour un colis.' },
      { id: 'transporteur', nom: P.nom, prix: P.local, france: P.france, picto: 'camion', dispo: cat !== 'colis', detail: cat !== 'colis' ? P.detail : 'Inutile pour un objet de cette taille, le point relais suffit.' }
    ];
    var defaut = cat === 'colis' ? 'relais' : 'transporteur';
    $('#p-ports').innerHTML = modes.map(function (m) {
      return '<div class="port-choix"><input type="radio" name="port" id="port-' + m.id + '" value="' + m.id + '"'
        + (m.id === defaut ? ' checked' : '') + (m.dispo ? '' : ' disabled') + '>'
        + '<label for="port-' + m.id + '">' + LR.picto(m.picto) + '<b>' + m.nom + '</b><small>' + m.detail + '</small>'
        + '<span class="pr">' + (!m.prix ? 'Gratuit' : m.france && m.france !== m.prix ? LR.euros(m.prix) + ' en Gironde<br>' + LR.euros(m.france) + ' ailleurs en France' : LR.euros(m.prix)) + '</span></label></div>';
    }).join('');
    function noteTransport() {
      var ch = $('#p-ports input:checked'), m = null, i;
      for (i = 0; i < modes.length; i++) if (ch && modes[i].id === ch.value) m = modes[i];
      if (!m) { $('#p-port-note').textContent = ''; return; }
      var eur = function (v) { return LR.euros(v).replace('&nbsp;', '\u00a0'); };
      var txt = m.id === 'retrait'
        ? 'Retrait gratuit\u00a0: le lot ' + l.lot + ' vous revient à ' + eur(l.prix) + '.'
        : m.id === 'transporteur'
          ? 'Avec ce mode, le lot ' + l.lot + ' vous revient à ' + eur(l.prix + m.prix) + ' livré en Gironde (transport ' + eur(m.prix) + '), ' + eur(l.prix + m.france) + ' ailleurs en France (transport ' + eur(m.france) + ').'
          : 'Avec ce mode, le lot ' + l.lot + ' vous revient à ' + eur(l.prix + m.prix) + ' livré, même prix partout en France.';
      $('#p-port-note').textContent = txt;
    }
    $('#p-ports').addEventListener('change', noteTransport);
    noteTransport();

    /* ---------- D'autres pièces ---------- */
    var voisines = LR.LOTS.filter(function (x) { return x.id !== l.id && (x.piece === l.piece || x.epoque === l.epoque); });
    if (voisines.length < 3) voisines = voisines.concat(LR.LOTS.filter(function (x) { return x.id !== l.id && voisines.indexOf(x) < 0; }));
    voisines.slice(0, 3).forEach(function (x, i) { $('#p-voisines').appendChild(LR.carte(x, i)); });

    /* ================= LA RÉSERVATION ================= */
    var zone = $('#p-reserve'), tete = $('#p-tete');
    function formAvertir(quoi) {
      return '<form class="avertir" id="p-avertir" novalidate>'
        + '<h3>Prévenez-moi si une pièce comme celle-ci arrive</h3>'
        + '<p>' + quoi + ' Nous déballons le jeudi&nbsp;: si un lot du même genre entre à l’atelier, vous recevez un message. Rien d’autre.</p>'
        + '<div class="champ"><label for="av-mail">Votre adresse</label><input type="email" id="av-mail" name="mail" autocomplete="email" placeholder="prenom@mail.fr" required></div>'
        + '<div class="champ"><label for="av-quoi">Ce que vous cherchez</label><select id="av-quoi" name="quoi">'
        + LR.PIECES.map(function (x) { return '<option value="' + x.id + '"' + (x.id === l.piece ? ' selected' : '') + '>Une pièce pour ' + x.art + '</option>'; }).join('')
        + '</select></div>'
        + '<p class="depot__err" id="av-err" hidden>Il manque une adresse valable pour vous écrire.</p>'
        + '<button type="submit" class="btn btn--vert btn--large">Me prévenir</button>'
        + '<p class="cote">Votre adresse ne sert qu’à cette alerte.</p></form>';
    }
    function peindre() {
      var e = LR.etat(l), r = LR.reste(l.id), h = '';
      tete.innerHTML = LR.pastille(e) + '<span class="etq">' + ep.nom + ' · ' + pi.nom + '</span>';
      $('.fiche__vis').classList.toggle('est-partie', e === 'vendue');
      $('#p-nom').classList.toggle('est-barre', e === 'vendue');
      if (e === 'mienne') {
        var tot = (LR.RESERVE.minutes + (LR.panier.prolongee(l.id) ? LR.RESERVE.prolonge : 0)) * 60000;
        h = '<div class="reserve-bloc"><div class="reserve-bloc__tete"><p class="etq etq--vert">Elle est à vous</p>'
          + '<p class="compte">Réservée pour vous encore <b data-compte="' + l.id + '">' + LR.texteCompte(r) + '</b></p></div>'
          + '<span class="jauge' + (r < 5 * 60000 ? ' jauge--fin' : '') + '" aria-hidden="true"><span data-jauge="' + l.id + '" style="width:' + Math.max(0, Math.min(100, r / tot * 100)).toFixed(1) + '%"></span></span>'
          + '<p>Personne d’autre ne peut l’acheter pendant ce temps. Passé le délai, elle repart en vente et nous vous le disons.</p>'
          + '<div class="reserve-bloc__actions"><button type="button" class="btn btn--vert" data-voir>Voir ma liste</button>'
          + (LR.panier.prolongee(l.id)
            ? '<button type="button" class="btn btn--trait" data-liberer>Libérer la pièce</button>'
            : '<button type="button" class="btn btn--trait" data-prolonger>Prolonger de ' + LR.RESERVE.prolonge + ' min</button>')
          + '</div>'
          + (LR.panier.prolongee(l.id) ? '<p class="cote">Réservation déjà prolongée une fois, c’est le maximum.</p>' : '<p class="cote"><button type="button" class="ligne__lien" data-liberer>Libérer la pièce tout de suite</button></p>')
          + '</div>';
      } else if (e === 'expiree') {
        h = '<div class="reserve-bloc reserve-bloc--gris"><p class="etq">Réservation terminée</p>'
          + '<p><b>Le temps est écoulé.</b> La pièce est repartie en vente, elle n’est plus à vous. Elle est encore là pour l’instant&nbsp;: vous pouvez la reprendre.</p>'
          + '<div class="reserve-bloc__actions"><button type="button" class="btn btn--vert" data-reserver>La réserver à nouveau</button></div></div>';
      } else if (e === 'autre') {
        h = '<div class="reserve-bloc reserve-bloc--gris"><p class="etq">Retenue</p>'
          + '<p><b>Réservée par un autre visiteur.</b> Quelqu’un l’a mise de côté avant vous. Si la personne ne confirme pas, elle revient en vente d’ici une vingtaine de minutes.</p>'
          + '<p class="cote">Vous pouvez revenir voir, ou nous laisser votre adresse pour la prochaine du même genre.</p></div>'
          + formAvertir('Celle-ci est retenue par quelqu’un d’autre.');
      } else if (e === 'vendue') {
        h = '<div class="reserve-bloc reserve-bloc--noir"><p class="etq">Vendue</p>'
          + '<p style="color:#fff"><b>Cette pièce est partie.</b> Il n’y en avait qu’une, et nous ne pouvons pas la recommander&nbsp;: elle venait d’une maison, pas d’un catalogue.</p></div>'
          + formAvertir('Celle-ci est vendue.');
      } else {
        h = '<div class="reserve-bloc"><p class="etq etq--vert">En vente, un seul exemplaire</p>'
          + '<p>La mettre de côté la retient <b>' + LR.RESERVE.minutes + ' minutes</b>, pour vous seul. Le temps de mesurer, de demander un avis, de vérifier que ça passe dans l’escalier. Vous ne payez rien maintenant.</p>'
          + '<div class="reserve-bloc__actions"><button type="button" class="btn btn--vert" data-reserver>Réserver cette pièce ' + LR.RESERVE.minutes + ' minutes</button></div></div>';
      }
      zone.innerHTML = h;
      var f = $('#p-avertir');
      if (f) f.addEventListener('submit', surEnvoi);
    }
    function surEnvoi(ev) {
      ev.preventDefault();
      var f = ev.currentTarget, mail = $('#av-mail', f), err = $('#av-err', f);
      if (!mail.value || mail.value.indexOf('@') < 1 || mail.value.indexOf('.', mail.value.indexOf('@')) < 0) {
        err.hidden = false; mail.setAttribute('aria-invalid', 'true'); mail.focus(); return;
      }
      var quoi = $('#av-quoi', f), pc = LR.de(LR.PIECES, quoi.value);
      f.innerHTML = '<div class="reponse" tabindex="-1" id="av-ok"><b>C’est noté.</b> Nous vous écrirons dès qu’une pièce pour ' + (pc ? pc.art : 'chez vous') + ' du même genre entrera à l’atelier, un jeudi matin.</div>'
        + '<p class="cote">Votre adresse ne sert qu’à cette alerte.</p>';
      $('#av-ok').focus();
    }
    zone.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b || b.type === 'submit') return;
      if (b.hasAttribute('data-reserver')) {
        if (LR.panier.reserver(l.id)) { LR.dire('Le lot ' + l.lot + ' est à vous pendant ' + LR.RESERVE.minutes + ' minutes.'); LR.envol($('#p-dessin img') || $('#p-dessin svg'), LR.panier.ouvrir); }
        return;
      }
      if (b.hasAttribute('data-prolonger')) { LR.panier.prolonger(l.id); LR.dire('Réservation prolongée de ' + LR.RESERVE.prolonge + ' minutes. C’est la seule fois.'); return; }
      if (b.hasAttribute('data-liberer')) { LR.panier.liberer(l.id); LR.dire('La pièce est repartie en vente.'); return; }
      if (b.hasAttribute('data-voir')) { LR.panier.ouvrir(); return; }
    });
    LR.surChangement(function () {
      peindre();
      $$('[data-carte]').forEach(function (el) {
        var x = LR.lot(el.getAttribute('data-carte')), e2 = LR.etat(x);
        el.className = 'carte est-vu' + (e2 === 'vendue' ? ' carte--partie' : e2 === 'autre' ? ' carte--retenue' : '');
        var z = $('.carte__etat', el);
        if (z) z.innerHTML = LR.pastille(e2, true);
      });
    });
    peindre();
    LR.observer(document);
  });
})();

/* « Ça passe ? » : la porte, le couloir et le virage, comparés aux cotes du lot.
   À la porte, on présente la plus petite section de la pièce (épaisseur × largeur intermédiaire),
   avec deux centimètres de marge. Au virage à angle droit, une pièce d'épaisseur a et de longueur L
   tourne dans deux couloirs de largeur w si L ≤ w (elle glisse sans pivoter) ou si L ≤ 2(√2·w − a). */
(function () {
  'use strict';
  var LR = window.LR;
  var MARGE = 2, PLAFOND = 250;

  function tourne(L, a, w) { return L + MARGE <= w || L + MARGE <= 2 * (Math.SQRT2 * w - a); }
  function couloirMin(L, a) { return Math.min(L + MARGE, Math.ceil(((L + MARGE) / 2 + a) / Math.SQRT2)); }
  function nb(v) { return String(Math.round(v)).replace('.', ','); }
  function cm(v) { return nb(v) + ' cm'; }

  document.addEventListener('DOMContentLoaded', function () {
    var bloc = document.querySelector('[data-passe]');
    if (!bloc) return;
    var l = LR.lot(LR.params().p) || LR.LOTS[0];
    var d = [l.dim.l, l.dim.p, l.dim.h].sort(function (x, y) { return x - y; });
    var a = d[0], b = d[1], c = d[2];
    var form = bloc.querySelector('[data-passe-form]'), dessin = bloc.querySelector('[data-passe-dessin]'), verdict = bloc.querySelector('[data-passe-verdict]');
    var virage = form.querySelector('[data-passe-virage]'), champC = bloc.querySelector('[data-passe-c]');
    var demonte = /d[ée]monte/i.test(l.note || '');

    function lire(nom) { var v = parseFloat(String(form.elements[nom].value).replace(',', '.')); return isFinite(v) && v > 0 ? v : 0; }

    function peindre(W, H, large, haut, ok) {
      var k = Math.min(200 / Math.max(H, haut), 220 / Math.max(W, large)), x0 = 160, sol = 236;
      var pw = W * k, ph = H * k, mw = large * k, mh = haut * k;
      var s = '<svg viewBox="0 0 320 262" role="img" aria-label="Le passage de ' + cm(W) + ' sur ' + cm(H) + ' et la section de la pièce, ' + cm(large) + ' sur ' + cm(haut) + '">';
      s += '<line class="passe__sol" x1="16" y1="' + sol + '" x2="304" y2="' + sol + '"/>';
      s += '<rect class="passe__baie" x="' + (x0 - pw / 2).toFixed(1) + '" y="' + (sol - ph).toFixed(1) + '" width="' + pw.toFixed(1) + '" height="' + ph.toFixed(1) + '"/>';
      s += '<rect class="passe__piece' + (ok ? '' : ' est-bloque') + '" x="' + (x0 - mw / 2).toFixed(1) + '" y="' + (sol - mh).toFixed(1) + '" width="' + mw.toFixed(1) + '" height="' + mh.toFixed(1) + '"/>';
      s += '<text class="passe__txt" x="' + x0 + '" y="' + (sol - ph - 8).toFixed(1) + '" text-anchor="middle">passage ' + nb(W) + ' × ' + nb(H) + '</text>';
      s += '<text class="passe__txt passe__txt--piece" x="' + x0 + '" y="' + (sol + 18) + '" text-anchor="middle">pièce ' + nb(large) + ' × ' + nb(haut) + '</text>';
      dessin.innerHTML = s + '</svg>';
    }

    function calculer() {
      champC.hidden = !virage.checked;
      var W = lire('l'), H = lire('h'), C = lire('c');
      if (W < 20 || H < 40) { verdict.innerHTML = '<p class="passe__verdict">Entrez la largeur et la hauteur du passage, en centimètres.</p>'; dessin.innerHTML = ''; return; }
      /* deux façons de la présenter à la porte : à plat ou sur le chant */
      var o1 = { large: a, haut: b, m: Math.min(W - a, H - b) }, o2 = { large: b, haut: a, m: Math.min(W - b, H - a) };
      var o = o1.m >= o2.m ? o1 : o2, porte = o.m >= MARGE;
      var lignes = [], titre, cls;
      if (porte) {
        titre = o.m < 6 ? 'Elle passe la porte, de justesse.' : 'Elle passe la porte.';
        cls = o.m < 6 ? 'est-juste' : 'est-ok';
        lignes.push('Passée sur ' + cm(o.large) + ' de large et ' + cm(o.haut) + ' de haut, il reste ' + cm(o.m) + ' de marge.' + (o.m < 6 ? ' Démonter le battant de ses gonds fait gagner trois ou quatre centimètres.' : ''));
      } else {
        titre = 'Elle ne passe pas cette porte.';
        cls = 'est-non';
        var manque = Math.ceil(Math.min(Math.max(a + MARGE - W, b + MARGE - H, 0) || Infinity, Math.max(b + MARGE - W, a + MARGE - H, 0) || Infinity));
        lignes.push('Il manque ' + cm(manque) + '. Sa plus petite section mesure ' + cm(a) + ' sur ' + cm(b) + '.');
        lignes.push(demonte ? 'Bonne nouvelle : ' + l.note.charAt(0).toLowerCase() + l.note.slice(1) : 'Les deux porteurs peuvent passer par une fenêtre ou un balcon : dites-le-nous en réservant, nous venons voir avant.');
      }
      if (virage.checked) {
        if (C < 20) lignes.push('Entrez la largeur du couloir au virage.');
        else if (tourne(c, a, C)) lignes.push('Au virage, elle tourne à plat, portée sur sa longueur de ' + cm(c) + '.');
        else if (c + MARGE <= PLAFOND && tourne(b, a, C)) lignes.push('Au virage, à plat elle bloque ; debout, sur sa longueur de ' + cm(c) + ', elle tourne.');
        else {
          if (porte) { titre = 'La porte, oui. Le virage, non.'; cls = 'est-non'; }
          lignes.push('Au virage, elle ne tourne pas dans ' + cm(C) + ' : il faudrait un couloir de ' + cm(couloirMin(c, a)) + '.');
        }
      }
      peindre(W, H, o.large, o.haut, porte);
      verdict.innerHTML = '<p class="passe__verdict ' + cls + '">' + titre + '</p>' + lignes.map(function (t) { return '<p>' + t + '</p>'; }).join('')
        + '<p class="passe__cotes">Lot ' + l.lot + ' · ' + nb(l.dim.l) + ' × ' + nb(l.dim.p) + ' × ' + nb(l.dim.h) + ' cm</p>';
    }
    form.addEventListener('input', calculer);
    form.addEventListener('change', calculer);
    form.addEventListener('submit', function (e) { e.preventDefault(); calculer(); });
    calculer();
  });
})();
