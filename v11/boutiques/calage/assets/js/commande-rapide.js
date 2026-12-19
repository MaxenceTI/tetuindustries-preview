/* =========================================================================
   Calage : commande rapide. Un tableau de toutes les références,
   saisie des quantités, palier atteint, total en direct, ajout groupé.
   ========================================================================= */
document.addEventListener('DOMContentLoaded', function () {
  'use strict';
  var C = window.Calage, D = window.Dessins, B = window.Boutique, $ = B.$, $$ = B.$$;
  var corps = $('[data-cr-corps]'); if (!corps) return;
  var CLE = 'calage.saisie', saisie = {}, filtre = { fam: '', q: '', saisies: false };
  try { var brut = JSON.parse(sessionStorage.getItem(CLE) || '{}'); Object.keys(brut).forEach(function (r) { if (C.format(r) && brut[r] > 0) saisie[r] = brut[r]; }); } catch (e) { saisie = {}; }
  function garder() { try { sessionStorage.setItem(CLE, JSON.stringify(saisie)); } catch (e) { /* stockage indisponible */ } }
  function norme(s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[×x]/g, ' '); }

  /* familles */
  $('[data-cr-fam]').innerHTML = '<button type="button" class="puce" data-fam="" aria-pressed="true">Tout<small>' + C.LISTE.length + '</small></button>' +
    C.FAMILLES.map(function (fa) {
      var n = C.LISTE.filter(function (f) { return C.modele(f.modele).famille === fa.id; }).length;
      return '<button type="button" class="puce" data-fam="' + fa.id + '" aria-pressed="false">' + fa.nom + '<small>' + n + '</small></button>';
    }).join('');

  /* lignes */
  function mini(f, q) {
    var m = C.modele(f.modele), i = q ? C.prix(f.ref, q).index : -1;
    return '<div class="mini">' + m.paliers.map(function (min, k) { return '<span' + (k === i ? ' class="est-actif"' : '') + '><small>' + C.nombre(min) + ' +</small>' + f.prix[k].toFixed(2).replace('.', ',') + '</span>'; }).join('') + '</div>';
  }
  var h = '';
  C.FAMILLES.forEach(function (fa) {
    var l = C.LISTE.filter(function (f) { return C.modele(f.modele).famille === fa.id; });
    h += '<tr class="tab__fam" data-groupe="' + fa.id + '"><th colspan="7" scope="colgroup">' + fa.nom + '<small>' + l.length + ' références</small></th></tr>';
    l.forEach(function (f) {
      var m = C.modele(f.modele), q = saisie[f.ref] || 0, nom = m.court + ', ' + f.label;
      h += '<tr data-ref="' + f.ref + '" data-fam="' + fa.id + '" data-txt="' + B.esc(norme(f.ref + ' ' + f.ref.replace('-', '') + ' ' + m.nom + ' ' + m.court + ' ' + f.label + ' ' + (f.note || '') + ' ' + fa.nom)) + '">' +
        '<td class="c-v">' + D.produit(m, f, { w: 104, h: 84, px: 6, py: 6 }) + '</td>' +
        '<th scope="row" class="c-r">' + f.ref + '</th>' +
        '<td class="c-d"><a href="' + C.lien(f) + '">' + B.esc(m.court) + '</a><small><b>' + f.ref + '</b> ' + B.esc(f.label) + (f.note && f.dims ? ' · ' + f.note : '') + '<span class="c-lot"> · par ' + f.lot + '</span></small></td>' +
        '<td class="c-c">' + (f.lot > 1 ? f.lot + ' ' + m.unite[1] : '1 ' + m.unite[0]) + '</td>' +
        '<td class="c-p">' + mini(f, q) + '</td>' +
        '<td class="c-q">' + B.qteHtml(f, q, { nom: nom }) + '</td>' +
        '<td class="c-t"></td></tr>';
    });
  });
  corps.innerHTML = h + '<tr class="tab__vide" hidden><td colspan="7">Aucune référence ne correspond. Vérifiez la saisie ou changez de famille.</td></tr>';
  var rangs = {}; $$('tr[data-ref]', corps).forEach(function (tr) { rangs[tr.getAttribute('data-ref')] = tr; });

  function majLigne(ref) {
    var tr = rangs[ref], f = C.format(ref), q = saisie[ref] || 0, t = $('.c-t', tr), p = q ? C.prix(ref, q) : null;
    tr.classList.toggle('est-saisi', q > 0);
    $('.qte input', tr).value = q;
    $('.c-p', tr).innerHTML = mini(f, q);
    t.textContent = p ? C.euro(p.total) : C.euro(0); t.classList.toggle('est-vide', !p);
  }
  function majBarre() {
    var refs = Object.keys(saisie), total = 0, pan = B.totaux().sous;
    refs.forEach(function (r) { total += C.prix(r, saisie[r]).total; });
    total = C.arrondi(total);
    $('[data-cr-nb]').textContent = refs.length;
    $('[data-cr-total]').textContent = C.euro(total);
    var z = $('[data-cr-franco]'), tout = total + pan;
    z.innerHTML = B.francoHtml(tout).replace('</p>', (pan ? ' Panier en cours compris.' : '') + '</p>');
    var b = $('[data-cr-ajouter]');
    b.disabled = !refs.length;
    b.textContent = refs.length ? 'Ajouter ' + refs.length + ' référence' + (refs.length > 1 ? 's' : '') + ' au panier' : 'Ajouter au panier';
    $('[data-cr-effacer]').hidden = !refs.length;
  }
  function fixer(ref, q) { if (q > 0) saisie[ref] = q; else delete saisie[ref]; garder(); majLigne(ref); majBarre(); if (filtre.saisies) filtrer(); }
  function filtrer() {
    var mots = norme(filtre.q).split(/\s+/).filter(Boolean), vus = {}, n = 0;
    $$('tr[data-ref]', corps).forEach(function (tr) {
      var txt = tr.getAttribute('data-txt'), ok = (!filtre.fam || tr.getAttribute('data-fam') === filtre.fam) &&
        mots.every(function (m) { return txt.indexOf(m) > -1; }) && (!filtre.saisies || saisie[tr.getAttribute('data-ref')] > 0);
      tr.hidden = !ok; if (ok) { vus[tr.getAttribute('data-fam')] = 1; n++; }
    });
    $$('tr.tab__fam', corps).forEach(function (tr) { tr.hidden = !vus[tr.getAttribute('data-groupe')]; });
    $('.tab__vide', corps).hidden = n > 0;
  }

  Object.keys(rangs).forEach(majLigne); majBarre();
  B.surChangement(majBarre);

  corps.addEventListener('click', function (e) {
    var b = e.target.closest('[data-pas]'); if (!b) return;
    var ref = b.closest('[data-qte]').getAttribute('data-qte'), f = C.format(ref);
    fixer(ref, Math.max(0, (saisie[ref] || 0) + (+b.getAttribute('data-pas')) * f.lot));
  });
  corps.addEventListener('change', function (e) {
    var q = e.target.closest('[data-qte]'); if (!q || e.target.tagName !== 'INPUT') return;
    var ref = q.getAttribute('data-qte'); fixer(ref, B.auLot(C.format(ref), e.target.value, 0));
  });
  corps.addEventListener('focusin', function (e) { if (e.target.tagName === 'INPUT' && e.target.select) e.target.select(); });
  /* Entrée et flèches : passer d'une ligne à l'autre comme dans un tableur */
  corps.addEventListener('keydown', function (e) {
    if (e.target.tagName !== 'INPUT' || ['Enter', 'ArrowDown', 'ArrowUp'].indexOf(e.key) < 0) return;
    e.preventDefault();
    var ref = e.target.closest('[data-qte]').getAttribute('data-qte');
    fixer(ref, B.auLot(C.format(ref), e.target.value, 0));
    var l = $$('tr[data-ref]', corps).filter(function (tr) { return !tr.hidden; }), i = l.indexOf(rangs[ref]) + (e.key === 'ArrowUp' ? -1 : 1);
    if (l[i]) $('.qte input', l[i]).focus();
  });

  $('[data-cr-rech]').addEventListener('input', function (e) { filtre.q = e.target.value; filtrer(); });
  $('[data-cr-saisies]').addEventListener('change', function (e) { filtre.saisies = e.target.checked; filtrer(); });
  $('[data-cr-fam]').addEventListener('click', function (e) {
    var b = e.target.closest('[data-fam]'); if (!b) return;
    filtre.fam = b.getAttribute('data-fam');
    $$('[data-fam]', e.currentTarget).forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    filtrer();
  });
  $('[data-cr-effacer]').addEventListener('click', function () {
    var refs = Object.keys(saisie); saisie = {}; garder(); refs.forEach(majLigne); majBarre(); filtrer(); B.annoncer('Saisie effacée.');
  });
  $('[data-cr-ajouter]').addEventListener('click', function () {
    var refs = Object.keys(saisie); if (!refs.length) return;
    refs.forEach(function (r, i) { B.ajouter(r, saisie[r], i < refs.length - 1); });
    saisie = {}; garder(); refs.forEach(majLigne); majBarre(); filtrer();
    B.annoncer(refs.length + ' référence' + (refs.length > 1 ? 's ajoutées' : ' ajoutée') + ' au panier.');
  });

  /* coller une liste */
  var bc = $('[data-cr-coller]'), pc = $('#cr-coller');
  bc.addEventListener('click', function () { pc.hidden = !pc.hidden; bc.setAttribute('aria-expanded', pc.hidden ? 'false' : 'true'); if (!pc.hidden) $('[data-cr-liste]').focus(); });
  $('[data-cr-importer]').addEventListener('click', function () {
    var ok = 0, ko = [];
    $('[data-cr-liste]').value.split(/\n/).forEach(function (l) {
      l = l.trim(); if (!l) return;
      var x = l.match(/^([A-Za-z]{2}-?[A-Za-z0-9]+)[\s;,:\t×x*]+(\d[\d\s]*)/), ref, f;
      if (x) { ref = x[1].toUpperCase(); if (ref.indexOf('-') < 0) ref = ref.slice(0, 2) + '-' + ref.slice(2); f = C.format(ref); }
      if (f) { fixer(ref, B.auLot(f, x[2], 0)); ok++; } else ko.push(l.split(/[\s;,]/)[0].slice(0, 14));
    });
    $('[data-cr-rapport]').textContent = (ok ? ok + ' ligne' + (ok > 1 ? 's reportées' : ' reportée') + ' dans le tableau.' : 'Aucune ligne reconnue.') +
      (ko.length ? ' Non reconnu : ' + ko.join(', ') + '.' : '');
    if (ok) { $('[data-cr-saisies]').checked = true; filtre.saisies = true; filtrer(); }
  });

  /* dernière commande */
  var d = C.DERNIERE;
  $('[data-reprise-detail]').textContent = d.numero + ' du ' + d.date + ' · ' + d.lignes.length + ' références';
  $('[data-reprise-saisie]').addEventListener('click', function () {
    d.lignes.forEach(function (x) { fixer(x.ref, x.qte); });
    $('[data-cr-saisies]').checked = true; filtre.saisies = true; filtrer();
    B.annoncer('Commande ' + d.numero + ' reportée dans le tableau.');
  });
  $('[data-reprise-panier]').addEventListener('click', function () { B.recommander(); });
});
