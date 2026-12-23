/* Névé, la réservation.
   Cinq étapes sur une page : la période, le groupe, le matériel de chacun,
   le retrait, la caution. Chaque choix recalcule le tarif dégressif,
   la disponibilité réelle et le récapitulatif. */
(function () {
  'use strict';
  var NV = window.NV, $ = NV.$, $$ = NV.$$;
  var ESP = NV.ESP;

  var dDebut = $('#d-debut'), dFin = $('#d-fin'), dN = $('#d-n'), dNl = $('#d-nl');
  var zRacc = $('#d-raccourcis'), zTarif = $('#d-tarif');
  var zGens = $('#gens'), zKits = $('#kits'), zRecap = $('#recap'), zBarre = $('#barre');
  var zModes = $('#modes'), zCre = $('#creneaux'), zAdresse = $('#adresse-b'), vive = $('#vive');
  var PACK_REF = ['arolle', 'aplomb', 'aiguille', 'dome'];

  /* ======================= 01 LES DATES ======================= */
  var h = NV.aujourdhui();
  dDebut.min = dFin.min = NV.iso(h);
  dDebut.max = dFin.max = NV.iso(NV.plus(h, 365));

  NV.raccourcis().forEach(function (r) {
    zRacc.insertAdjacentHTML('beforeend', '<button type="button" class="raccourci" data-d="' + NV.iso(r.debut) + '" data-f="' + NV.iso(r.fin)
      + '" aria-pressed="false"><b>' + r.nom + '</b><span>' + NV.plageCourte(r.debut, r.fin) + ', ' + NV.jours(NV.duree(r.debut, r.fin)) + '</span></button>');
  });
  zRacc.addEventListener('click', function (e) {
    var b = e.target.closest('.raccourci');
    if (!b) return;
    NV.majSejour(b.getAttribute('data-d'), b.getAttribute('data-f'));
    peindreTout();
    dire('Période mise à jour.');
  });

  function surDate() {
    var a = NV.deIso(dDebut.value), b = NV.deIso(dFin.value), s = NV.sejour();
    if (!a) { a = s.debut; dDebut.value = NV.iso(a); }
    if (NV.ecart(h, a) < 0) { a = h; dDebut.value = NV.iso(a); }
    if (!b || NV.ecart(a, b) < 0) { b = a; dFin.value = NV.iso(b); }
    if (NV.ecart(a, b) > 29) { b = NV.plus(a, 29); dFin.value = NV.iso(b); dire('Trente jours au maximum par réservation.'); }
    NV.majSejour(NV.iso(a), NV.iso(b));
    peindreTout();
  }
  dDebut.addEventListener('change', surDate);
  dFin.addEventListener('change', surDate);

  function prixSelection(n) {
    var t = 0;
    NV.lignes().forEach(function (l) { t += NV.prixArt(NV.art(l.id), n) * l.q; });
    return Math.round(t * 100) / 100;
  }
  function prixPackRef(n) { var t = 0; PACK_REF.forEach(function (id) { t += NV.prixArt(NV.art(id), n); }); return Math.round(t * 100) / 100; }

  function peindreDates() {
    var s = NV.sejour(), p = NV.palier(s.n);
    dDebut.value = s.iso.debut; dFin.value = s.iso.fin;
    dN.textContent = s.n; dNl.textContent = s.n > 1 ? 'jours de location' : 'jour de location';
    $$('.raccourci', zRacc).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-f') === s.iso.fin && b.getAttribute('data-d') === s.iso.debut ? 'true' : 'false');
    });
    var lignes = NV.lignes(), txt = '';
    var pSel = prixSelection(s.n), pleinSel = 0;
    lignes.forEach(function (l) { pleinSel += NV.art(l.id).prixJ * s.n * l.q; });

    txt = '<div class="tarif-b__h"><b>' + p.nom + '</b><span>' + NV.jours(s.n) + ', ' + NV.plage(s.debut, s.fin) + '</span></div>';
    if (s.n === 1) txt += '<p>Une journée se paie plein tarif. Dès deux jours, la remise s’applique sans rien demander.</p>';
    else txt += '<p>Chaque journée est facturée à ' + Math.round(NV.coef(s.n) / s.n * 100) + ' % du tarif journée.</p>';
    if (lignes.length) {
      txt += '<p>Votre sélection : <b>' + NV.euros(pSel) + '</b>'
        + (pleinSel - pSel > .5 ? ' au lieu de ' + NV.euros(pleinSel) + ', soit ' + NV.euros(Math.round((pleinSel - pSel) * 100) / 100) + ' économisés' : '')
        + ', <b>' + NV.euros(Math.round(pSel / s.n * 100) / 100) + ' par jour</b>.</p>';
    } else {
      txt += '<p>Ajoutez du matériel ci-dessous pour voir le montant. À titre de repère, un pack toutes pistes revient à <b>' + NV.euros(prixPackRef(s.n)) + '</b> sur cette durée.</p>';
    }
    if (s.n === 6) {
      var base = lignes.length ? pSel - prixSelection(7) : prixPackRef(6) - prixPackRef(7);
      base = Math.round(base * 100) / 100;
      if (base > 0) txt += '<p><b>6 jours au lieu de 7 : ' + NV.euros(base) + ' de plus pour une journée de moins.</b> Le tarif semaine démarre au septième jour.</p>';
    }
    if (s.n >= 8) txt += '<p>Au-delà de sept jours, chaque journée en plus est facturée à la moitié du tarif journée.</p>';
    zTarif.innerHTML = txt;
  }

  /* ======================= 02 LE GROUPE ======================= */
  function pointures() {
    var o = '', i;
    for (i = 30; i <= 48; i++) o += '<option value="' + i + '">' + i + '</option>';
    return o;
  }
  function peindreGens() {
    var g = NV.groupe();
    zGens.innerHTML = g.map(function (p, i) {
      return '<article class="pers">'
        + '<div class="pers__t"><h3>' + NV.picto('personne') + (p.nom || 'Personne ' + (i + 1)) + '</h3>'
        + (g.length > 1 ? '<button type="button" class="pers__sup" data-sup="' + i + '">Retirer cette personne</button>' : '<span class="etq">Vous</span>')
        + '</div>'
        + '<div class="pers__ch">'
        + '<label class="champ"><span>Prénom</span><input type="text" maxlength="18" data-ch="nom" data-i="' + i + '" value="' + p.nom.replace(/"/g, '&quot;') + '" placeholder="Prénom"></label>'
        + '<label class="champ"><span>Taille en cm</span><input type="number" min="120" max="205" step="1" inputmode="numeric" data-ch="taille" data-i="' + i + '" value="' + p.taille + '"></label>'
        + '<label class="champ"><span>Pointure</span><span class="sel" style="width:100%"><select data-ch="pointure" data-i="' + i + '">' + pointures() + '</select></span></label>'
        + '<label class="champ"><span>Activité</span><span class="sel" style="width:100%"><select data-ch="activite" data-i="' + i + '">'
        + NV.ACTIVITES.map(function (A) { return '<option value="' + A.id + '">' + A.nom + '</option>'; }).join('') + '</select></span></label>'
        + '</div>'
        + '<fieldset class="pers__niv"><legend class="etq">Niveau</legend><div class="segments">'
        + NV.NIVEAUX.map(function (N) {
          return '<span class="segment"><input type="radio" name="niv' + i + '" id="niv' + i + '-' + N.n + '" value="' + N.n + '" data-ch="niveau" data-i="' + i + '"' + (p.niveau === N.n ? ' checked' : '') + '>'
            + '<label for="niv' + i + '-' + N.n + '"><b>' + NV.pente(N.n) + N.nom + '</b><small>' + N.detail + '</small></label></span>';
        }).join('')
        + '</div></fieldset></article>';
    }).join('');
    g.forEach(function (p, i) {
      var sp = zGens.querySelector('select[data-ch="pointure"][data-i="' + i + '"]');
      if (sp) sp.value = p.pointure;
      var sa = zGens.querySelector('select[data-ch="activite"][data-i="' + i + '"]');
      if (sa) sa.value = p.activite;
    });
  }
  zGens.addEventListener('input', function (e) {
    var el = e.target, ch = el.getAttribute && el.getAttribute('data-ch');
    if (!ch) return;
    var i = +el.getAttribute('data-i'), g = NV.groupe();
    if (ch === 'nom') { g[i].nom = el.value.slice(0, 18); majTitre(i, g[i].nom || 'Personne ' + (i + 1)); }
    else if (ch === 'taille') { g[i].taille = Math.max(120, Math.min(205, +el.value || 175)); }
    else if (ch === 'pointure') { g[i].pointure = +el.value; }
    else if (ch === 'niveau') { g[i].niveau = +el.value; }
    else if (ch === 'activite') { g[i].activite = el.value; }
    NV.majGroupe(g);
    if (ch !== 'nom' && ch !== 'taille') peindreKits();
    peindreRecap(); peindreDates();
  });
  zGens.addEventListener('change', function (e) {
    var el = e.target, ch = el.getAttribute && el.getAttribute('data-ch');
    if (ch === 'taille') { el.value = NV.groupe()[+el.getAttribute('data-i')].taille; peindreKits(); }
  });
  function majTitre(i, nom) {
    var t = zGens.querySelectorAll('.pers__t h3')[i];
    if (t) t.innerHTML = NV.picto('personne') + nom;
    var k = zKits.querySelectorAll('.kit__t h3')[i];
    if (k) k.innerHTML = NV.picto('personne') + nom;
    peindreRecap();
  }
  zGens.addEventListener('click', function (e) {
    var b = e.target.closest('[data-sup]');
    if (!b) return;
    var i = +b.getAttribute('data-sup'), g = NV.groupe();
    if (g.length < 2) return;
    g.splice(i, 1);
    /* les lignes de cette personne partent avec elle, les suivantes se décalent */
    var l = NV.lignes(), k;
    for (k = l.length - 1; k >= 0; k--) {
      if (l[k].qui === i) l.splice(k, 1);
      else if (l[k].qui > i) l[k].qui -= 1;
    }
    NV.ecrire('neve-panier', l);
    NV.majGroupe(g);
    peindreTout();
    dire('Personne retirée.');
    $('#ajout-p').focus();
  });
  $('#ajout-p').addEventListener('click', function () {
    var g = NV.groupe();
    if (g.length >= 6) { dire('Six personnes au maximum par réservation.'); return; }
    var modele = g[g.length - 1];
    g.push({ nom: '', taille: modele.taille, pointure: modele.pointure, niveau: modele.niveau, activite: modele.activite });
    NV.majGroupe(g);
    peindreGens(); peindreKits(); peindreRecap(); peindreDates();
    var champs = zGens.querySelectorAll('input[data-ch="nom"]');
    if (champs.length) champs[champs.length - 1].focus();
    dire('Personne ajoutée. Indiquez son prénom, sa taille et son niveau.');
  });

  /* ======================= 03 LE MATÉRIEL ======================= */
  function demandeDe(id) {
    var t = 0;
    NV.lignes().forEach(function (l) { if (l.id === id) t += l.q; });
    return t;
  }
  function ligneArticle(a, i, p) {
    var s = NV.sejour(), e = NV.etatDispo(a, s), pris = NV.panier.a(a.id, i);
    var c = NV.conseilTaille(a, p), dem = demandeDe(a.id);
    var hors = !NV.pourNiveau(a, p.niveau);
    var complet = e.reste === 0;
    var trop = !complet && dem > e.reste;
    var meta = NV.famille(a.famille).nom + ' · ' + a.code + ' · ' + (complet ? 'complet' : e.reste <= 3 ? 'il en reste ' + e.reste : 'disponible');
    var html = '<div class="art' + (pris ? ' est-pris' : '') + (hors ? ' est-hors' : '') + '" data-art="' + a.id + '" data-qui="' + i + '">'
      + '<span class="art__vis" aria-hidden="true">' + NV.dessin(a.id) + '</span>'
      + '<div class="art__txt">'
      + '<p class="art__nom"><a href="produit.html?a=' + a.id + '">' + a.nom + '</a></p>'
      + '<p class="art__meta">' + meta + '</p>'
      + (hors ? '<p class="art__note">' + NV.noteNiveau(a, p.niveau) + '</p>' : '')
      + (c.taille ? '<p class="art__conseil">' + (a.tailles.length > 1 ? 'Conseillé : ' + c.taille.l + '. ' : '') + c.pourquoi + '</p>' : '')
      + (complet ? '<p class="art__note" style="color:var(--alerte)">' + e.texte + '</p>' : '')
      + (trop ? '<p class="art__note" style="color:var(--alerte)">Il n’en reste que ' + e.reste + ' sur cette période et le groupe en demande ' + dem + '.</p>' : '')
      + '</div>'
      + '<div class="art__act">'
      + '<p class="art__prix">' + NV.euros(NV.prixArt(a, s.n)) + '<small>' + NV.euros(a.prixJ) + ' par jour</small></p>';
    if (pris && a.tailles.length > 1) {
      html += '<span class="art__t"><label class="sr" for="t-' + a.id + '-' + i + '">Taille pour ' + NV.nomDe(i) + '</label>'
        + '<select id="t-' + a.id + '-' + i + '" data-taille="' + a.id + '" data-qui="' + i + '">'
        + a.tailles.map(function (t) { return '<option value="' + t.v + '"' + (t.v === pris.taille ? ' selected' : '') + '>' + t.l + '</option>'; }).join('')
        + '</select></span>';
    }
    html += '<button type="button" class="mini' + (pris ? ' mini--pris' : '') + '" data-bascule="' + a.id + '" data-qui="' + i + '"'
      + (!pris && complet ? ' disabled' : '') + '>'
      + (pris ? NV.picto('coche') + 'Réservé' : complet ? 'Complet' : NV.picto('plus') + 'Ajouter') + '</button>'
      + '</div></div>';
    return html;
  }
  function peindreKits() {
    var g = NV.groupe(), s = NV.sejour();
    zKits.innerHTML = g.map(function (p, i) {
      var act = p.activite, lesIds = NV.pack(p, act);
      var conseilles = NV.MATERIEL.filter(function (a) { return a.cats.indexOf(act) >= 0 && NV.pourNiveau(a, p.niveau); });
      var autres = NV.MATERIEL.filter(function (a) { return conseilles.indexOf(a) < 0; });
      var manque = lesIds.filter(function (id) { return !NV.panier.a(id, i); });
      var nomsPack = lesIds.map(function (id) { return NV.art(id).nom; });
      return '<section class="kit">'
        + '<div class="kit__t"><h3>' + NV.picto('personne') + (p.nom || 'Personne ' + (i + 1)) + '</h3>'
        + '<span class="etq">' + p.taille + ESP + 'cm · pointure ' + p.pointure + ' · ' + NV.NIVEAUX[p.niveau - 1].nom + ' · ' + NV.de(NV.ACTIVITES, act).nom + '</span></div>'
        + '<div class="kit__pack"><p><b>' + NV.nomPack(p, act) + '</b>, conseillé pour ce niveau : ' + NV.liste(nomsPack) + '.</p>'
        + '<button type="button" class="mini" data-pack="' + i + '"' + (manque.length ? '' : ' disabled') + '>'
        + (manque.length ? NV.picto('plus') + 'Ajouter le pack' : NV.picto('coche') + 'Pack au complet') + '</button></div>'
        + '<div class="art-l">' + conseilles.map(function (a) { return ligneArticle(a, i, p); }).join('') + '</div>'
        + '<details class="autres"><summary>Le reste de l’atelier (' + autres.length + ')</summary>'
        + '<div class="art-l">' + autres.map(function (a) { return ligneArticle(a, i, p); }).join('') + '</div></details>'
        + '</section>';
    }).join('');
  }
  zKits.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    var g = NV.groupe();
    if (b.hasAttribute('data-pack')) {
      var i = +b.getAttribute('data-pack'), p = g[i], n = 0;
      NV.pack(p, p.activite).forEach(function (id) {
        if (NV.panier.a(id, i)) return;
        var a = NV.art(id), c = NV.conseilTaille(a, p);
        if (NV.etatDispo(a, NV.sejour()).reste === 0) return;
        NV.panier.ajouter(id, c.taille ? c.taille.v : 0, i); n++;
      });
      peindreKits(); peindreRecap(); peindreDates();
      var rendu = zKits.querySelector('[data-pack="' + i + '"]');
      if (rendu) rendu.focus();
      dire(n ? n + (n > 1 ? ' articles ajoutés' : ' article ajouté') + ' pour ' + NV.nomDe(i) + '.' : 'Rien à ajouter : le reste est complet sur cette période.');
      return;
    }
    if (b.hasAttribute('data-bascule')) {
      var id = b.getAttribute('data-bascule'), qui = +b.getAttribute('data-qui');
      if (NV.panier.a(id, qui)) { NV.panier.retirerDe(id, qui); dire(NV.art(id).nom + ' retiré.'); }
      else {
        var art = NV.art(id), co = NV.conseilTaille(art, g[qui]);
        NV.panier.ajouter(id, co.taille ? co.taille.v : 0, qui);
        dire(art.nom + ' ajouté pour ' + NV.nomDe(qui) + '.');
      }
      peindreKits(); peindreRecap(); peindreDates();
      var neuf = zKits.querySelector('[data-bascule="' + id + '"][data-qui="' + qui + '"]');
      if (neuf) neuf.focus();
    }
  });
  zKits.addEventListener('change', function (e) {
    var sel = e.target;
    if (!sel.hasAttribute || !sel.hasAttribute('data-taille')) return;
    NV.panier.taille(sel.getAttribute('data-taille'), +sel.getAttribute('data-qui'), +sel.value);
    peindreRecap();
    dire('Taille mise à jour.');
  });

  /* ======================= 04 RETRAIT ======================= */
  /* Un séjour qui commence un jour férié : seulement les créneaux de la veille. */
  function creneaux() {
    var cs = NV.options().mode === 'livraison' ? NV.CRENEAUX_LIVRAISON : NV.CRENEAUX_RETRAIT, debut = NV.sejour().debut;
    return cs.filter(function (c) { return c.quand < 0 || !NV.ferie(debut); });
  }
  function peindreRetrait() {
    var o = NV.options(), s = NV.sejour();
    var liv = NV.comptes().livraison;
    zModes.innerHTML = [
      { id: 'retrait', nom: 'Retrait à l’atelier', detail: NV.ATELIER.lieu + '. Gratuit, et la veille au soir si vous voulez.', picto: 'atelier' },
      { id: 'livraison', nom: 'Livraison à l’hébergement', detail: 'Dans un rayon de ' + NV.LIVRAISON.rayon + '. ' + NV.euros(NV.LIVRAISON.prix) + ', offerte dès ' + NV.euros(NV.LIVRAISON.seuil) + ' de location.', picto: 'camion' }
    ].map(function (m) {
      return '<span class="segment"><input type="radio" name="mode" id="mode-' + m.id + '" value="' + m.id + '"' + (o.mode === m.id ? ' checked' : '') + '>'
        + '<label for="mode-' + m.id + '"><b>' + NV.picto(m.picto) + m.nom + '</b><small>' + m.detail + '</small></label></span>';
    }).join('');
    zAdresse.hidden = o.mode !== 'livraison';
    $('#adresse').value = o.adresse;
    $('#adresse-n').textContent = liv ? 'Livraison facturée ' + NV.euros(NV.LIVRAISON.prix).replace(/ /g, ' ') + ' sur ce montant de location.' : 'Livraison offerte sur ce montant de location.';
    var cs = creneaux();
    if (!NV.de(cs, o.creneau)) { o.creneau = cs[0].id; NV.majOptions(o); }
    $('#cre-legend').textContent = o.mode === 'livraison' ? 'Quand vous livrer' : 'Quand passer le prendre';
    zCre.innerHTML = cs.map(function (c) {
      var d = NV.jourCreneau(s.debut, c.quand);
      return '<span class="segment"><input type="radio" name="creneau" id="cre-' + c.id + '" value="' + c.id + '"' + (o.creneau === c.id ? ' checked' : '') + '>'
        + '<label for="cre-' + c.id + '"><b>' + NV.picto('horloge') + NV.dateCourte(d) + ', ' + c.nom + '</b><small>' + c.detail + '</small></label></span>';
    }).join('');
  }
  zModes.addEventListener('change', function (e) {
    if (e.target.name !== 'mode') return;
    var o = NV.options(); o.mode = e.target.value;
    var cs = o.mode === 'livraison' ? NV.CRENEAUX_LIVRAISON : NV.CRENEAUX_RETRAIT;
    o.creneau = cs[0].id;
    NV.majOptions(o); peindreRetrait(); peindreRecap();
  });
  zCre.addEventListener('change', function (e) {
    if (e.target.name !== 'creneau') return;
    var o = NV.options(); o.creneau = e.target.value; NV.majOptions(o); peindreRecap();
  });
  $('#adresse').addEventListener('input', function () {
    var o = NV.options(); o.adresse = this.value.slice(0, 80); NV.majOptions(o); peindreRecap();
  });

  /* ======================= 05 CAUTION ET ASSURANCE ======================= */
  function peindreOptions() {
    var o = NV.options(), c = NV.comptes(), s = NV.sejour();
    $('#assur').checked = o.assurance;
    $('#assur-t').textContent = NV.ASSURANCE.nom;
    $('#assur-d').innerHTML = NV.euros(NV.ASSURANCE.parJour) + ' par personne et par jour, plafonnés à ' + NV.euros(NV.ASSURANCE.plafond)
      + '. Sur ' + NV.jours(s.n) + ', cela fait ' + NV.euros(Math.min(NV.ASSURANCE.parJour * s.n, NV.ASSURANCE.plafond)) + ' par personne. Hors perte et hors vol sans dépôt de plainte.';
    $('#caution-b').innerHTML = NV.picto('carte') + '<span><b>Caution de ' + NV.euros(c.caution) + '</b>' + NV.CAUTION.texte
      + ' Elle couvre la valeur du matériel que vous emportez, pas davantage.</span>';
  }
  $('#assur').addEventListener('change', function () {
    var o = NV.options(); o.assurance = this.checked; NV.majOptions(o);
    peindreOptions(); peindreRecap();
  });

  /* ======================= LE RÉCAPITULATIF ======================= */
  function peindreRecap() {
    var s = NV.sejour(), c = NV.comptes(), o = NV.options(), lignes = NV.lignes(), g = NV.groupe();
    var cre = NV.de(creneaux(), o.creneau) || creneaux()[0];
    var corps = '';
    if (!lignes.length) {
      corps = '<p class="recap__rien">Rien de choisi pour l’instant. Ajoutez le pack conseillé d’une personne, ou piochez article par article.</p>';
    } else {
      g.forEach(function (p, i) {
        var l = NV.panier.pour(i);
        if (!l.length) return;
        corps += '<div class="recap__qui"><h3>' + NV.picto('personne') + (p.nom || 'Personne ' + (i + 1)) + '</h3><ul>'
          + l.map(function (x) {
            var a = NV.art(x.id), t = x.taille ? NV.libTaille(a, x.taille) : '';
            return '<li><span>' + a.nom + (t && a.tailles.length > 1 ? ', ' + t : '') + '</span><b>' + NV.euros(NV.prixArt(a, s.n)) + '</b></li>';
          }).join('') + '</ul></div>';
      });
      var comm = NV.panier.pour(-1);
      if (comm.length) {
        corps += '<div class="recap__qui"><h3>' + NV.picto('groupe') + 'Pour le groupe</h3><ul>'
          + comm.map(function (x) {
            var a = NV.art(x.id);
            return '<li><span>' + a.nom + (x.q > 1 ? ' ×' + x.q : '') + '</span><b>' + NV.euros(NV.prixArt(a, s.n) * x.q) + '</b></li>';
          }).join('') + '</ul></div>';
      }
      corps += '<div class="recap__qui"><h3>' + NV.picto(o.mode === 'livraison' ? 'camion' : 'atelier') + (o.mode === 'livraison' ? 'Livraison' : 'Retrait') + '</h3><ul>'
        + '<li><span>' + NV.dateCourte(NV.jourCreneau(s.debut, cre.quand)) + ', ' + cre.nom + '</span><b>' + (o.mode === 'livraison' ? (c.livraison ? NV.euros(c.livraison) : 'Offerte') : 'Gratuit') + '</b></li>'
        + (o.mode === 'livraison' && o.adresse ? '<li><span>' + o.adresse.replace(/</g, '&lt;') + '</span><b></b></li>' : '')
        + '</ul></div>';
    }
    var eco = Math.round((c.plein - c.sous) * 100) / 100;
    zRecap.innerHTML = '<div class="recap__t"><h2 id="recap-t">Votre réservation</h2><p>' + NV.plage(s.debut, s.fin) + ' · ' + NV.jours(s.n) + ' · ' + NV.palier(s.n).nom + '</p></div>'
      + '<div class="recap__corps">' + corps + '</div>'
      + '<div class="recap__pied">'
      + (eco > .5 ? '<p class="gain">' + NV.picto('coche') + 'Le barème dégressif vous fait gagner ' + NV.euros(eco) + ' sur le tarif journée.</p>' : '')
      + '<dl class="comptes">'
      + '<div><dt>Location, ' + NV.jours(s.n) + '</dt><dd>' + NV.euros(c.sous) + '</dd></div>'
      + (c.assurance ? '<div><dt>' + NV.ASSURANCE.nom + '</dt><dd>' + NV.euros(c.assurance) + '</dd></div>' : '')
      + '<div><dt>' + (o.mode === 'livraison' ? 'Livraison' : 'Retrait à l’atelier') + '</dt><dd>' + (o.mode === 'livraison' ? (c.livraison ? NV.euros(c.livraison) : 'Offerte') : 'Gratuit') + '</dd></div>'
      + '<div class="comptes__total"><dt>Total à payer</dt><dd>' + NV.euros(c.total) + '</dd></div>'
      + '</dl>'
      + '<p class="caution">' + NV.picto('carte') + '<span><b>Caution de ' + NV.euros(c.caution) + '</b>Empreinte bancaire, jamais débitée.</span></p>'
      + '<button type="button" class="btn btn--glacier btn--large" id="valider"' + (lignes.length ? '' : ' disabled') + '>Valider la réservation</button>'
      + '<p class="note-demo" id="note-demo" hidden><b>Réservation confirmée.</b> Vous recevez le récapitulatif par e-mail : le matériel vous attend à la date choisie, déjà réglé à vos mesures.</p>'
      + '</div>';
    var bouton = $('#valider');
    if (bouton) bouton.addEventListener('click', function () {
      var n = $('#note-demo'); n.hidden = false; n.setAttribute('role', 'status');
    });
    peindreBarre(c, lignes.length);
  }
  function peindreBarre(c, nb) {
    var s = NV.sejour();
    zBarre.hidden = false;
    zBarre.innerHTML = '<p><b>' + NV.euros(c.total) + '</b><span>' + NV.jours(s.n) + ' · ' + (nb ? nb + (nb > 1 ? ' articles' : ' article') : 'rien de choisi') + '</span></p>'
      + '<a class="btn btn--glacier btn--petit" href="#recap">Récapitulatif</a>';
  }

  function dire(t) { NV.dire(t); vive.textContent = t; }

  function peindreTout() {
    peindreDates(); peindreKits(); peindreRetrait(); peindreOptions(); peindreRecap();
  }

  peindreGens();
  peindreTout();
})();
