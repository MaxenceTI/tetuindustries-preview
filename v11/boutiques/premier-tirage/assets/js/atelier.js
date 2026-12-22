/* =========================================================================
   Premier Tirage : l'atelier (éditeur d'affiche en direct)
   ========================================================================= */
(function () {
  'use strict';
  var PT = window.PT, $ = PT.$, $$ = PT.$$, esc = PT.util.esc;
  var form = $('[data-editeur]');
  if (!form) return;

  var boiteSvg = $('[data-epreuve-svg]'), epreuve = $('[data-epreuve]'), vuePres = $('[data-vue-pres]'), vuePiece = $('[data-vue-piece]'), vueDetail = $('[data-vue-detail]');
  var alerte = $('[data-alerte]'), ref = $('[data-ref]'), onglets = $('[data-onglets]');
  var vue = 'pres', pretes = false, dernier = null, minuterieMini = null, image = false;

  /* ---------- État initial, lu dans l'adresse ---------- */
  function valide(liste, id) { for (var i = 0; i < liste.length; i++) if (liste[i].id === id) return id; return null; }
  function lireAdresse() {
    var p = new URLSearchParams(location.search), idm = p.get('modele'), m = PT.MODELES[0], i, v = {};
    m = PT.modele(idm) || m; /* PT.modele connaît aussi les anciens noms (relief devenu globe) */
    PT.TYPES[m.type].champs.forEach(function (c) {
      if (!p.has(c.cle)) return;
      var val = p.get(c.cle);
      if (c.type === 'liste') val = val.split('|').slice(0, c.maxN).map(function (s) { return s.slice(0, c.max); }).join('|');
      else if (c.type === 'text') val = val.slice(0, c.max);
      v[c.cle] = val;
    });
    return PT.etat(m.id, { palette: valide(PT.PALETTES, p.get('palette')), typo: valide(PT.TYPOS, p.get('typo')), format: valide(PT.FORMATS, p.get('format')), cadre: valide(PT.CADRES, p.get('cadre')), v: v });
  }
  var etat = lireAdresse();
  function val(cle) { return etat.v[etat.type][cle]; }

  /* ---------- Construction du formulaire ---------- */
  function groupe(n, titre, contenu, choix) {
    return '<fieldset class="groupe"><legend><span class="groupe__n">' + n + '</span>' + titre + (choix ? '<span class="groupe__choix" data-choix="' + choix + '"></span>' : '') + '</legend>' + contenu + '</fieldset>';
  }
  function champHtml(c) {
    var v = val(c.cle), id = 'c-' + c.cle, h;
    if (c.type === 'liste') {
      var noms = String(v || '').split('|');
      if (!noms.length || (noms.length === 1 && !noms[0])) noms = [''];
      h = '<div class="champ" data-champ="' + c.cle + '"><div class="champ__tete"><span class="champ__nom" id="' + id + '-nom">' + esc(c.nom) + '</span><span class="champ__compte">' + c.max + ' caractères par prénom</span></div><div class="liste-prenoms" data-liste role="group" aria-labelledby="' + id + '-nom">';
      noms.forEach(function (nom, i) {
        h += '<div class="liste-prenoms__rang"><span aria-hidden="true">' + (i + 1) + '</span><input type="text" maxlength="' + c.max + '" value="' + esc(nom) + '" data-rang="' + i + '" aria-label="Prénom ' + (i + 1) + '" autocapitalize="words" spellcheck="false">' +
          '<button type="button" data-oter="' + i + '" aria-label="Retirer le prénom ' + (i + 1) + '"' + (noms.length < 2 ? ' disabled' : '') + '>' + PT.IC.fermer + '</button></div>';
      });
      h += '</div><button type="button" class="ajout" data-ajout' + (noms.length >= c.maxN ? ' disabled' : '') + '>' + (noms.length >= c.maxN ? 'Six prénoms au maximum' : '+ Ajouter un prénom') + '</button><p class="champ__alerte" data-msg hidden></p></div>';
      return h;
    }
    h = '<div class="champ' + (c.demi ? ' champ--demi' : '') + '" data-champ="' + c.cle + '"><div class="champ__tete"><label for="' + id + '">' + esc(c.nom) + '</label>' +
      (c.type === 'text' ? '<span class="champ__compte" data-compte aria-hidden="true"></span>' : '') + '</div><div class="champ__boite">';
    h += '<input id="' + id + '" data-cle="' + c.cle + '" type="' + c.type + '" value="' + esc(v == null ? '' : v) + '"';
    if (c.type === 'text') h += ' maxlength="' + c.max + '" spellcheck="false" autocapitalize="sentences"';
    if (c.type === 'number') h += ' min="' + c.min + '" max="' + c.max + '" step="' + c.pas + '" inputmode="decimal"' + (c.unite ? ' style="padding-right:' + (c.unite.length * 9 + 24) + 'px"' : '');
    h += ' aria-describedby="' + id + '-msg">';
    if (c.unite) h += '<span class="champ__unite" aria-hidden="true">' + esc(c.unite) + '</span>';
    h += '</div><p class="champ__alerte" id="' + id + '-msg" data-msg hidden></p></div>';
    return h;
  }
  function coinCadre(c) {
    if (!c.larg) return '<svg class="cadre__dessin" viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" fill="#D9D9D2"/><rect x="12" y="12" width="40" height="40" fill="#F6F2E9"/><path d="M12 2v6M2 12h6" stroke="#15161B"/></svg>';
    var l = c.larg * 0.62;
    return '<svg class="cadre__dessin" viewBox="0 0 46 46" aria-hidden="true"><rect width="46" height="46" fill="#D9D9D2"/><rect x="5" y="5" width="46" height="46" fill="' + c.teinte + '"/><path d="M5 5l' + l + ' ' + l + '" stroke="' + c.fonce + '"/><rect x="' + (5 + l) + '" y="' + (5 + l) + '" width="40" height="40" fill="#F6F2E9" stroke="' + c.fonce + '"/></svg>';
  }
  function construire() {
    var T = PT.TYPES[etat.type], h = '';
    /* 1. texte */
    var champs = '<div class="champs">' + T.champs.map(champHtml).join('') + '</div>';
    if (etat.type === 'lieu') {
      champs += '<p class="aide">Nord et est en positif, sud et ouest en négatif. Ou partez d’une ville :</p><div class="villes" role="group" aria-label="Remplir les coordonnées avec une ville">' +
        PT.VILLES.map(function (v, i) { return '<button type="button" data-ville="' + i + '">' + esc(v[0]) + '</button>'; }).join('') + '</div>';
    }
    if (etat.type === 'naissance') champs += '<p class="aide" data-aide-echelle></p>';
    if (etat.type === 'ciel') champs += '<p class="aide">Changez la date, l’heure ou le lieu : chaque étoile reprend la place qu’elle avait dans le ciel ce soir-là.</p>';
    h += groupe('01', 'Votre texte', champs);
    /* 2. mise en page */
    h += groupe('02', 'Mise en page', '<div class="choix choix--3 mise">' + T.mises.map(function (m) {
      return '<label><input type="radio" name="mise" value="' + m.id + '"' + (m.id === etat.mise ? ' checked' : '') + '><span class="choix__face"><span class="mise__apercu" data-mini="' + m.id + '"></span><span class="choix__nom">' + esc(m.nom) + '</span></span></label>';
    }).join('') + '</div>', 'mise');
    /* 3. palette */
    h += groupe('03', 'Palette', '<div class="choix choix--6 palette">' + PT.PALETTES.map(function (p) {
      return '<label><input type="radio" name="palette" value="' + p.id + '"' + (p.id === etat.palette ? ' checked' : '') + '><span class="choix__face"><span class="palette__aplat" style="background:' + p.papier + ';color:' + p.encre + '" aria-hidden="true">Aa</span><span class="choix__nom">' + esc(p.nom) + '</span></span></label>';
    }).join('') + '</div>', 'palette');
    /* 4. caractère */
    h += groupe('04', 'Caractère', '<div class="choix typo">' + PT.TYPOS.map(function (t) {
      return '<label><input type="radio" name="typo" value="' + t.id + '"' + (t.id === etat.typo ? ' checked' : '') + '><span class="choix__face"><span class="typo__essai" data-essai-typo style="font-family:\'' + t.fam + '\',serif;font-weight:' + t.w + '" aria-hidden="true"></span><span class="typo__nom"><b>' + esc(t.nom) + '</b>' + esc(t.note) + '</span></span></label>';
    }).join('') + '</div>', 'typo');
    /* 5. format */
    h += groupe('05', 'Format', '<div class="choix choix--2 format">' + PT.FORMATS.map(function (f) {
      return '<label><input type="radio" name="format" value="' + f.id + '"' + (f.id === etat.format ? ' checked' : '') + '><span class="choix__face"><span class="format__dessin" aria-hidden="true"><i style="width:' + Math.round(f.l / 700 * 32) + 'px;height:' + Math.round(f.h / 1000 * 44) + 'px"></i></span><span><span class="choix__nom">' + esc(f.nom) + '</span><br><span class="choix__prix" data-prix-format="' + f.id + '"></span></span></span></label>';
    }).join('') + '</div><p class="aide" data-aide-format></p>', 'format');
    /* 6. cadre */
    h += groupe('06', 'Cadre', '<div class="choix cadre">' + PT.CADRES.map(function (c) {
      return '<label><input type="radio" name="cadre" value="' + c.id + '"' + (c.id === etat.cadre ? ' checked' : '') + '><span class="choix__face">' + coinCadre(c) + '<span style="flex:1"><span class="choix__nom">' + esc(c.nom) + '</span><br><span class="choix__detail">' + esc(c.detail) + '</span></span><span class="choix__prix" data-prix-cadre="' + c.id + '" style="margin:0 14px 0 0"></span></span></label>';
    }).join('') + '</div>', 'cadre');
    /* devis */
    h += '<div class="devis"><dl class="devis__lignes" data-devis></dl><p class="devis__total"><span>Total, TVA incluse</span><strong data-total></strong></p><div class="devis__delai" data-delai></div>' +
      '<button type="button" class="btn btn--plein btn--bloc" data-bat>Relire et signer le bon à tirer' + PT.IC.fleche + '</button><p class="devis__note">Rien n’est imprimé avant votre signature.</p></div>';
    form.innerHTML = h;

    onglets.innerHTML = Object.keys(PT.TYPES).map(function (t) {
      return '<button type="button" data-type="' + t + '" aria-pressed="' + (t === etat.type) + '">' + esc(PT.TYPES[t].court) + '</button>';
    }).join('');
  }

  /* ---------- Messages ---------- */
  function messageLong(cle) {
    var mise = PT.TYPES[etat.type].mises.filter(function (m) { return m.id === etat.mise; })[0].nom;
    if (cle === 'prenom') return '«\u00a0' + val('prenom') + '\u00a0» est long pour la mise en page ' + mise + '\u00a0: il sera composé en plus petit corps.';
    if (cle === 'titre') return 'Cette phrase est longue : elle sera composée en plus petit corps pour tenir sur une ligne.';
    if (cle === 'prenoms') return 'Ces prénoms sont nombreux ou longs pour la mise en page ' + mise + '\u00a0: le corps est réduit pour tenir dans la feuille.';
    if (cle === 'nom') return 'Ce nom de lieu est long : il sera composé en plus petit corps.';
    return 'Cette légende est longue : elle sera composée en petit corps.';
  }
  function manques() {
    var m = [], v = etat.v[etat.type], d = /^\d{4}-\d{2}-\d{2}$/;
    if (etat.type === 'naissance') {
      if (!String(v.prenom || '').trim()) m.push(['prenom', 'Indiquez le prénom.']);
      if (!d.test(v.date || '')) m.push(['date', 'Indiquez la date de naissance.']);
      var t = parseFloat(String(v.taille).replace(',', '.'));
      if (etat.mise === 'toise' && !(t >= 25 && t <= 65)) m.push(['taille', 'Indiquez une taille entre 25 et 65 cm.']);
    } else if (etat.type === 'ciel') {
      if (!d.test(v.date || '')) m.push(['date', 'Indiquez la date : c’est elle qui compose le ciel.']);
    } else if (etat.type === 'famille') {
      if (!String(v.prenoms || '').split('|').filter(function (s) { return s.trim(); }).length) m.push(['prenoms', 'Indiquez au moins un prénom.']);
    } else {
      if (!String(v.nom || '').trim()) m.push(['nom', 'Indiquez le nom du lieu.']);
      var la = parseFloat(String(v.lat).replace(',', '.')), lo = parseFloat(String(v.lon).replace(',', '.'));
      if (!(la >= -90 && la <= 90)) m.push(['lat', 'Latitude entre -90 et 90.']);
      if (!(lo >= -180 && lo <= 180)) m.push(['lon', 'Longitude entre -180 et 180.']);
    }
    return m;
  }

  /* ---------- Rendu ---------- */
  function mettreAJour() {
    if (image) return;
    image = true;
    requestAnimationFrame(function () { image = false; rendre(); });
  }
  function rendre() {
    var m = PT.modelePour(etat.type, etat.mise), T = PT.TYPES[etat.type], f = PT.format(etat.format), c = PT.cadre(etat.cadre);
    var res = PT.svg(etat, { cadre: true, titre: 'Aperçu de votre affiche ' + m.nom + '\u00a0: ' + PT.resume(etat) });
    boiteSvg.innerHTML = res.svg;
    epreuve.style.setProperty('--ratio', res.ratio.toFixed(4));
    epreuve.classList.toggle('reperes', !c.larg);
    $('[data-cote-l]').textContent = f.l + ' mm';
    $('[data-cote-h]').textContent = f.h + ' mm';
    if (vue === 'piece') vuePiece.innerHTML = PT.piece(etat);
    if (vue === 'detail') vueDetail.innerHTML = '<div class="detail__loupe" aria-hidden="true">' + PT.svg(etat, { titre: '' }).svg + '</div><p class="detail__leg">Vue de détail&nbsp;: le haut de la feuille, agrandi, pour juger la lettre et le papier.</p>';
    dernier = res;

    /* en-tête du panneau */
    $('[data-nom]').textContent = m.nom;
    $('[data-type-nom]').textContent = T.nom;
    $('[data-fil]').textContent = T.court;
    $('[data-accroche]').textContent = m.accroche;
    var note = $('[data-note]');
    if (etat.type === 'ciel') { note.hidden = false; note.textContent = 'Le ciel est calculé pour ' + (res.info.lieuCiel ? res.info.lieuCiel : 'le centre de la France, faute de reconnaître le lieu saisi') + ', à l’heure de Paris\u00a0: le nord en haut, l’est à gauche, comme quand on lève les yeux.' + (res.info.lune ? ' Phase de la Lune\u00a0: ' + res.info.lune.toLowerCase() + '.' : ''); }
    else if (etat.type === 'lieu' && etat.mise === 'globe') { note.hidden = false; note.textContent = 'Le globe est centré sur vos coordonnées\u00a0: le repère marque exactement le lieu, les traits fins sont les méridiens et les parallèles, tous les quinze degrés.'; }
    else note.hidden = true;
    var prix = PT.prix(etat);
    $('[data-prix]').textContent = PT.euro(prix);
    ref.innerHTML = esc(m.nom) + ' · ' + esc(f.nom) + '<br>' + esc(c.nom.toLowerCase()) + (res.info.echelle ? ' · échelle 1:' + res.info.echelle : '');
    document.title = m.nom + '\u00a0: ' + T.nom.toLowerCase() + ' à personnaliser | Premier Tirage';

    /* compteurs et alertes par champ */
    var longs = res.avert, trous = manques(), premier = null;
    T.champs.forEach(function (ch) {
      var boite = $('[data-champ="' + ch.cle + '"]', form); if (!boite) return;
      var cpt = $('[data-compte]', boite), msg = $('[data-msg]', boite), texte = '';
      if (cpt) { var n = String(val(ch.cle) || '').length; cpt.textContent = n > ch.max ? n + ' caractères, ' + ch.max + ' conseillés' : n + '/' + ch.max; cpt.classList.toggle('est-limite', n >= ch.max); }
      if (longs.indexOf(ch.cle) > -1) texte = messageLong(ch.cle);
      trous.forEach(function (t) { if (t[0] === ch.cle && boite.classList.contains('a-visite')) texte = t[1]; });
      boite.classList.toggle('a-alerte', !!texte);
      msg.hidden = !texte; msg.textContent = texte;
      if (texte && !premier && longs.indexOf(ch.cle) > -1) premier = texte;
    });
    if (premier) { alerte.hidden = false; alerte.innerHTML = '<span><strong>Texte long.</strong> <span class="scene__alerte-court">Corps réduit pour tenir dans la page.</span><span class="scene__alerte-detail">' + esc(premier) + '</span></span>'; }
    else alerte.hidden = true;

    /* choix courants, prix, aides */
    var mise = T.mises.filter(function (x) { return x.id === etat.mise; })[0];
    var choix = { mise: mise.nom, palette: PT.palette(etat.palette).nom, typo: PT.typo(etat.typo).nom, format: f.nom, cadre: c.nom };
    $$('[data-choix]', form).forEach(function (el) { el.textContent = choix[el.getAttribute('data-choix')]; });
    $$('[data-prix-format]', form).forEach(function (el) { el.textContent = PT.euro(PT.format(el.getAttribute('data-prix-format')).prix + T.supplement); });
    $$('[data-prix-cadre]', form).forEach(function (el) { var p = PT.cadre(el.getAttribute('data-prix-cadre')).prix[f.id]; el.textContent = p ? '+ ' + PT.euro(p) : 'Inclus'; });
    var essai = PT.resume(etat).split(/[,|]/)[0].trim() || 'Premier Tirage';
    $$('[data-essai-typo]', form).forEach(function (el) { el.textContent = essai; });
    var aideE = $('[data-aide-echelle]', form), aideF = $('[data-aide-format]', form);
    if (aideE) aideE.textContent = etat.mise === 'toise' ? 'La toise reprend la taille saisie, au demi-centimètre.' : 'La mise en page Toise dessine cette taille sur une règle graduée.';
    if (aideF) {
      if (res.info.echelle && res.info.echelle > 1) aideF.textContent = 'En ' + f.court + ', la toise est imprimée à l’échelle 1:' + res.info.echelle + '. Choisissez 50 × 70 ou 70 × 100 pour la voir à taille réelle.';
      else if (res.info.echelle === 1) aideF.textContent = 'À ce format, la toise est imprimée à taille réelle, échelle 1:1.';
      else aideF.textContent = 'La composition s’adapte à chaque format : mêmes proportions, mêmes marges.';
    }

    /* devis */
    var jours = PT.joursAtelier(etat);
    $('[data-devis]', form).innerHTML = '<div><dt>' + esc(m.nom) + ', ' + esc(f.nom) + '</dt><dd>' + PT.euro(f.prix + T.supplement) + '</dd></div>' +
      '<div><dt>' + esc(c.nom) + '</dt><dd>' + (c.larg ? PT.euro(c.prix[f.id]) : 'Inclus') + '</dd></div>';
    $('[data-total]', form).textContent = PT.euro(prix);
    $('[data-delai]', form).innerHTML = '<span><b>Atelier : ' + jours + ' jours ouvrés.</b> ' + (c.larg ? 'Tirage puis montage du cadre à la main.' : 'Tirage, massicot, contrôle.') + '</span><span>Expédition estimée le <b>' + PT.expedition(jours) + '</b>.</span>';

    /* miniatures des mises en page, un peu différées */
    clearTimeout(minuterieMini);
    minuterieMini = setTimeout(miniatures, 140);

    try { history.replaceState(null, '', PT.lien(etat)); } catch (err) { /* adresse non modifiable (fichier local) */ }
  }
  function miniatures() {
    $$('[data-mini]', form).forEach(function (el) {
      var e = { type: etat.type, mise: el.getAttribute('data-mini'), palette: etat.palette, typo: etat.typo, format: etat.format, cadre: 'sans', v: etat.v };
      el.innerHTML = PT.svg(e, { titre: 'Mise en page ' + el.getAttribute('data-mini'), px: el.getBoundingClientRect().width }).svg;
      el.firstChild.setAttribute('aria-hidden', 'true');
    });
  }
  function changeVue(v) {
    vue = v;
    $$('[data-vue]').forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-vue') === v)); });
    vuePres.hidden = v !== 'pres'; vuePiece.hidden = v !== 'piece'; vueDetail.hidden = v !== 'detail';
    var cible = v === 'pres' ? vuePres : v === 'detail' ? vueDetail : vuePiece;
    cible.classList.remove('change'); void cible.offsetWidth; cible.classList.add('change');
    rendre();
  }

  /* ---------- Événements ---------- */
  function lireListe() {
    return $$('[data-liste] input', form).map(function (i) { return i.value.replace(/\|/g, ''); }).join('|');
  }
  form.addEventListener('input', function (ev) {
    var t = ev.target;
    if (t.hasAttribute('data-cle')) etat.v[etat.type][t.getAttribute('data-cle')] = t.value;
    else if (t.hasAttribute('data-rang')) etat.v[etat.type].prenoms = lireListe();
    else return;
    mettreAJour();
  });
  form.addEventListener('change', function (ev) {
    var t = ev.target;
    if (t.type === 'radio') { etat[t.name] = t.value; mettreAJour(); }
  });
  form.addEventListener('focusout', function (ev) {
    var b = ev.target.closest && ev.target.closest('[data-champ]');
    if (b) { b.classList.add('a-visite'); mettreAJour(); }
  });
  form.addEventListener('submit', function (ev) { ev.preventDefault(); });
  form.addEventListener('click', function (ev) {
    var t, liste;
    if ((t = ev.target.closest('[data-ajout]'))) {
      liste = lireListe().split('|'); liste.push('');
      etat.v.famille.prenoms = liste.join('|'); construire(); rendre();
      var entrees = $$('[data-liste] input', form); entrees[entrees.length - 1].focus();
      return;
    }
    if ((t = ev.target.closest('[data-oter]'))) {
      liste = lireListe().split('|'); liste.splice(+t.getAttribute('data-oter'), 1);
      etat.v.famille.prenoms = liste.join('|'); construire(); rendre();
      var reste = $$('[data-liste] input', form); reste[Math.min(+t.getAttribute('data-oter'), reste.length - 1)].focus();
      return;
    }
    if ((t = ev.target.closest('[data-ville]'))) {
      var v = PT.VILLES[+t.getAttribute('data-ville')];
      etat.v.lieu.nom = v[0]; etat.v.lieu.lat = String(v[1]); etat.v.lieu.lon = String(v[2]);
      $('#c-nom').value = v[0]; $('#c-lat').value = v[1]; $('#c-lon').value = v[2];
      mettreAJour(); return;
    }
    if ((t = ev.target.closest('[data-bat]'))) ouvrirBat(t);
  });
  onglets.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-type]'); if (!b || b.getAttribute('data-type') === etat.type) return;
    var type = b.getAttribute('data-type'), defaut = null, i;
    for (i = 0; i < PT.MODELES.length; i++) if (PT.MODELES[i].type === type) { defaut = PT.MODELES[i]; break; }
    etat.type = type; etat.mise = defaut.mise; etat.palette = defaut.palette; etat.typo = defaut.typo;
    construire(); rendre();
    $('[data-type="' + type + '"]', onglets).focus();
  });
  $$('[data-vue]').forEach(function (b) { b.addEventListener('click', function () { changeVue(b.getAttribute('data-vue')); }); });

  /* ---------- Bon à tirer ---------- */
  var bat = document.createElement('div');
  bat.className = 'bat'; bat.hidden = true; bat.tabIndex = -1;
  bat.setAttribute('role', 'dialog'); bat.setAttribute('aria-modal', 'true'); bat.setAttribute('aria-labelledby', 'bat-titre');
  document.body.appendChild(bat);
  bat.addEventListener('click', function (ev) {
    if (ev.target === bat) { PT.fermer(); return; }
    if (ev.target.closest('[data-signer]')) {
      var origine = $('[data-ouvrir-panier]'), vis = $('.bat__visuel svg', bat);
      PT.Panier.ajouter(etat);
      PT.fermer(true);
      PT.envoyerAuPanier(vis, origine);
    }
  });
  bat.addEventListener('change', function (ev) {
    if (ev.target.id === 'bat-coche') $('[data-signer]', bat).disabled = !ev.target.checked;
  });
  function valeurImprimee(c) {
    var v = val(c.cle);
    if (c.type === 'date') return PT.fr.dateLongue(v);
    if (c.type === 'time') return PT.fr.heure(v);
    if (c.cle === 'poids') return PT.fr.poids(v);
    if (c.cle === 'taille') return PT.fr.taille(v);
    if (c.cle === 'lat') return PT.fr.coord(v, 'N', 'S');
    if (c.cle === 'lon') return PT.fr.coord(v, 'E', 'O');
    if (c.type === 'liste') return String(v || '').split('|').map(function (s) { return s.trim(); }).filter(Boolean).join(', ');
    return String(v || '').trim();
  }
  function ouvrirBat(origine) {
    var trous = manques();
    if (trous.length) {
      $$('[data-champ]', form).forEach(function (b) { b.classList.add('a-visite'); });
      rendre();
      var boite = $('[data-champ="' + trous[0][0] + '"]', form), entree = boite && $('input', boite);
      if (entree) { entree.focus(); boite.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
      return;
    }
    var m = PT.modelePour(etat.type, etat.mise), T = PT.TYPES[etat.type], f = PT.format(etat.format), c = PT.cadre(etat.cadre);
    var lignes = T.champs.map(function (ch) {
      var v = valeurImprimee(ch);
      return '<div><dt>' + esc(ch.nom) + '</dt><dd>' + (v ? esc(v) : '<span style="color:var(--gris);font-style:italic">Laissé vide</span>') + '</dd></div>';
    }).join('');
    bat.innerHTML = '<div class="bat__feuille"><button type="button" class="fermer" data-fermer aria-label="Fermer le bon à tirer">' + PT.IC.fermer + '</button>' +
      '<div class="bat__visuel">' + PT.svg(etat, { cadre: true, titre: 'Votre affiche ' + m.nom }).svg + '</div>' +
      '<div><p class="cote">Dernière relecture</p><h2 id="bat-titre">Bon à tirer</h2><p class="bat__intro">Relisez chaque ligne comme si elle était déjà au mur. Ce qui est écrit ici sera imprimé tel quel.</p>' +
      '<dl class="bat__lignes">' + lignes + '<div><dt>Tirage</dt><dd class="petit">' + esc(m.nom) + ', ' + esc(f.nom) + ', ' + esc(c.nom.toLowerCase()) + '<br>' + esc(PT.typo(etat.typo).nom) + ', palette ' + esc(PT.palette(etat.palette).nom.toLowerCase()) + '</dd></div></dl>' +
      '<label class="coche" for="bat-coche"><input type="checkbox" id="bat-coche"><span>Je confirme l’orthographe, les dates et les chiffres. Je signe le bon à tirer.</span></label>' +
      '<div class="bat__actions"><button type="button" class="btn btn--trait" data-fermer>Corriger</button><button type="button" class="btn btn--plein" data-signer disabled>Ajouter au panier · ' + PT.euro(PT.prix(etat)) + '</button></div></div></div>';
    PT.ouvrir(bat, origine);
  }

  /* la scène occupe toute la hauteur visible, bandeau compris ou non */
  var bandeau = $('.bandeau'), scene = $('.scene');
  function caleScene() { var h = bandeau ? Math.max(0, bandeau.offsetHeight - window.scrollY) : 0; scene.style.setProperty('--decal', h + 'px'); }
  window.addEventListener('scroll', caleScene, { passive: true });
  window.addEventListener('resize', caleScene);
  caleScene();

  /* ---------- Démarrage ---------- */
  construire();
  document.addEventListener('pt:pret', function () { pretes = true; rendre(); });
})();
