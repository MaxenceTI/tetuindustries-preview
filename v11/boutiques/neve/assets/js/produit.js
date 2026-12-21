/* Névé, la fiche d'un article : prix par jour et sur la durée retenue,
   taille conseillée selon la stature et le niveau, disponibilité jour par jour. */
(function () {
  'use strict';
  var NV = window.NV, $ = NV.$, $$ = NV.$$;

  var q = NV.params();
  var a = NV.art(q.a) || NV.MATERIEL[1];
  var s = NV.sejour();
  var fam = NV.famille(a.famille);
  var moi = NV.groupe()[0];
  var tailleChoisie = 0;

  document.title = a.nom + ' · Névé';
  $('#fil-nom').textContent = a.nom;
  $('#a-ref').textContent = a.code;
  $('#a-saison').textContent = 'Saison ' + NV.saisonDe(a.saisons);
  $('#a-sur').innerHTML = a.cats.map(function (c) { return NV.de(NV.ACTIVITES, c).nom; }).join(' · ') + ' · ' + fam.nom;
  $('#a-nom').textContent = a.nom;
  $('#a-acc').textContent = a.accroche;
  $('#a-prixj').innerHTML = NV.euros(a.prixJ);
  $('#a-unite').textContent = fam.unite;
  $('#a-texte').innerHTML = a.texte;
  $('#a-usure').textContent = a.usure;
  $('#a-caution').innerHTML = NV.euros(a.caution);
  $('#a-legend').textContent = a.famille === 'chaussures' ? 'Pointure' : a.famille === 'skis' ? 'Longueur de ski' : a.famille === 'batons' ? 'Longueur de bâton' : 'Taille';
  $('#a-fourni').innerHTML = a.fourni.map(function (f) { return '<li>' + NV.picto('coche') + '<span>' + f + '</span></li>'; }).join('');
  $('#a-detail').innerHTML = a.detail.map(function (d) { return '<tr><th scope="row">' + d[0] + '</th><td>' + d[1] + '</td></tr>'; }).join('')
    + '<tr><th scope="row">Niveau</th><td>' + (a.niveaux[0] === a.niveaux[1] ? NV.NIVEAUX[a.niveaux[0] - 1].nom : NV.NIVEAUX[a.niveaux[0] - 1].nom + ' à ' + NV.NIVEAUX[a.niveaux[1] - 1].nom.toLowerCase()) + '</td></tr>'
    + '<tr><th scope="row">État</th><td>' + NV.hivers(a.saisons) + '</td></tr>'
    + '<tr><th scope="row">Révision</th><td>Après chaque location</td></tr>';

  /* ---------- Quatre vues du même dessin ----------
     Le dessin est défini une fois (symbole) et repris par chaque vue : entière, détail,
     à l'échelle d'une personne, posé sur la photo de montagne. Ce sont des dessins, légendés comme tels. */
  var DETAIL = { skis: '82 180 156 156', chaussures: '60 100 200 200', batons: '86 8 148 148', casque: '50 80 220 220', raquettes: '70 40 180 180', securite: '50 70 220 220', sac: '60 60 200 200' };
  var LONG = { chaussures: 32, casque: 24, raquettes: 62, securite: 45, sac: 52 };
  var vue = 'entiere';
  (function () {
    var sym = NV.dessin(a.id).replace(/^<svg[^>]*>/, '<symbol id="v-obj" viewBox="0 0 320 400">').replace(/<\/svg>$/, '</symbol>');
    document.body.insertAdjacentHTML('beforeend', '<svg class="sr" aria-hidden="true" focusable="false"><defs>' + sym + '</defs></svg>');
  })();
  function use(vb, cls) { return '<svg class="objet' + (cls ? ' ' + cls : '') + '" viewBox="' + vb + '" aria-hidden="true" focusable="false"><use href="#v-obj" width="320" height="400"/></svg>'; }
  function longueur() { return a.famille === 'skis' || a.famille === 'batons' ? (tailleChoisie || a.tailles[0].v) : (LONG[a.famille] || 40); }
  function echelle() {
    var st = moi.taille, L = longueur(), k = 372 / 210, sol = 388, hS = st * k, hO = L * k, wO = hO * .8;
    var tete = hS * .066, x = 96;
    var silh = '<g class="vue__silh"><circle cx="' + x + '" cy="' + (sol - hS + tete) + '" r="' + tete + '"/>'
      + '<path d="M' + (x - hS * .1) + ' ' + sol + 'L' + (x - hS * .07) + ' ' + (sol - hS * .5) + 'L' + (x - hS * .12) + ' ' + (sol - hS * .8) + 'Q' + x + ' ' + (sol - hS * .86) + ' ' + (x + hS * .12) + ' ' + (sol - hS * .8)
      + 'L' + (x + hS * .07) + ' ' + (sol - hS * .5) + 'L' + (x + hS * .1) + ' ' + sol + 'Z"/></g>';
    return '<svg class="objet vue__echelle" viewBox="0 0 320 400" aria-hidden="true" focusable="false">'
      + '<path class="vue__sol" d="M14 ' + sol + 'H306"/>' + silh
      + '<use href="#v-obj" x="' + (214 - wO / 2) + '" y="' + (sol - hO) + '" width="' + wO + '" height="' + hO + '"/>'
      + '<text class="vue__cote" x="' + x + '" y="' + (sol - hS - 8) + '">' + st + NV.ESP + 'cm</text>'
      + '<text class="vue__cote" x="214" y="' + Math.max(16, sol - hO - 8) + '">' + L + NV.ESP + 'cm</text></svg>';
  }
  var VUES = {
    entiere: { n: 'Vue entière', h: function () { return use('0 0 320 400'); }, leg: function () { return 'Dessin de la référence ' + a.code + ', vue entière.'; } },
    detail: { n: 'Détail', h: function () { return use(DETAIL[a.famille] || '60 60 200 200', 'vue__zoom'); }, leg: function () { return 'Vue de détail : le même dessin, agrandi.'; } },
    echelle: { n: 'À l’échelle', h: echelle, leg: function () { return 'À l’échelle : ' + longueur() + NV.ESP + 'cm à côté d’une personne de ' + moi.taille + NV.ESP + 'cm.'; } },
    situation: { n: 'En situation', h: function () { return '<div class="vue__situ">' + use('0 0 320 400') + '</div>'; }, leg: function () { return 'Mise en situation : le dessin posé sur une photo de montagne.'; } }
  };
  function peindreVue() {
    var z = $('#a-dessin');
    z.innerHTML = VUES[vue].h();
    z.setAttribute('role', 'img');
    z.setAttribute('aria-label', a.nom + ', ' + fam.nom + '. ' + VUES[vue].leg());
    $('#a-vue-leg').textContent = VUES[vue].leg();
    NV.$$('button', $('#a-vues')).forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-vue') === vue ? 'true' : 'false'); });
  }
  $('#a-vues').innerHTML = Object.keys(VUES).map(function (k) {
    var v = k === 'echelle' ? '<span class="vues__ico">' + NV.picto('regle') + '</span>' : k === 'situation' ? '<span class="vues__ico vues__ico--situ"></span>' : use(k === 'detail' ? (DETAIL[a.famille] || '60 60 200 200') : '0 0 320 400');
    return '<button type="button" data-vue="' + k + '" aria-pressed="false">' + v + '<span>' + VUES[k].n + '</span></button>';
  }).join('');
  $('#a-vues').addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b) return;
    vue = b.getAttribute('data-vue'); peindreVue();
  });

  /* ---------- Prix sur la durée ---------- */
  function peindrePrix() {
    var p = NV.prixArt(a, s.n), pa = NV.palier(s.n);
    $('#a-prixp').innerHTML = NV.euros(p);
    $('#a-palier').innerHTML = pa.nom + ', soit ' + NV.euros(Math.round(p / s.n * 100) / 100) + ' par jour';
  }

  /* ---------- Disponibilité jour par jour ---------- */
  function peindreDispo() {
    var e = NV.etatDispo(a, s), h = '', js = e.d.jours, pas = Math.ceil(js.length / 10), i;
    for (i = 0; i < js.length; i += pas) {
      var j = js[i], cl = j.reste === 0 ? ' est-complet' : j.reste <= 2 ? ' est-juste' : '';
      h += '<span class="ligne-jours__j' + cl + '"><span>' + NV.JOURS_C[j.d.getDay()] + ' ' + j.d.getDate() + '</span><b>' + j.reste + '</b></span>';
    }
    $('#a-jours').innerHTML = h;
    var bloc = $('#a-dispo');
    bloc.className = 'dispo dispo--bloc dispo--' + e.rang;
    bloc.innerHTML = NV.picto(e.rang === 'complet' ? 'alerte' : 'coche') + '<span>' + e.texte
      + (e.rang === 'complet' && e.suite ? ' <a class="lien lien--petit" href="reserver.html">Décaler mes dates</a>' : '') + '</span>';
    $('#a-ajouter').disabled = e.rang === 'complet';
    $('#a-ajouter').textContent = e.rang === 'complet' ? 'Complet sur cette période' : 'Ajouter à ma réservation';
  }

  /* ---------- Tailles et conseil ---------- */
  function peindreTailles() {
    var c = NV.conseilTaille(a, moi);
    if (c.taille && !tailleChoisie) tailleChoisie = c.taille.v;
    $('#a-tailles').innerHTML = a.tailles.map(function (t, i) {
      var id = 't-' + i;
      return '<span class="taille-c"><input type="radio" name="taille" id="' + id + '" value="' + t.v + '"' + (t.v === tailleChoisie ? ' checked' : '') + '>'
        + '<label for="' + id + '">' + t.l + '</label></span>';
    }).join('');
    var p = $('#a-conseil-p');
    if (c.taille) {
      $('#a-conseil-t').innerHTML = 'Conseillé pour vous : ' + c.taille.l;
      p.textContent = c.pourquoi;
    } else {
      $('#a-conseil-t').textContent = 'Taille conseillée';
      p.textContent = c.pourquoi;
    }
    if (vue === 'echelle') peindreVue();
    if (a.tailles.length < 2) {
      $('#a-tailles-b').hidden = true;
      $('#a-stature').closest('span').hidden = true;
    }
  }

  $('#a-stature').value = moi.taille;
  $('#a-niveau').innerHTML = NV.NIVEAUX.map(function (x) { return '<option value="' + x.n + '"' + (x.n === moi.niveau ? ' selected' : '') + '>' + x.nom + '</option>'; }).join('');
  $('#a-stature').addEventListener('change', function () {
    var v = Math.max(120, Math.min(205, +this.value || 175));
    this.value = v; moi.taille = v;
    var g = NV.groupe(); g[0] = moi; NV.majGroupe(g);
    tailleChoisie = 0; peindreTailles();
  });
  $('#a-niveau').addEventListener('change', function () {
    moi.niveau = +this.value;
    var g = NV.groupe(); g[0] = moi; NV.majGroupe(g);
    tailleChoisie = 0; peindreTailles();
  });
  $('#a-tailles').addEventListener('change', function (e) {
    if (e.target.name === 'taille') { tailleChoisie = +e.target.value; if (vue === 'echelle') peindreVue(); }
  });

  /* ---------- Ajouter ---------- */
  $('#a-ajouter').addEventListener('click', function () {
    if (this.disabled) return;
    var qui = NV.groupe().length ? 0 : -1;
    if (NV.panier.a(a.id, qui)) { NV.panier.taille(a.id, qui, tailleChoisie); NV.dire('Déjà dans la réservation, taille mise à jour.'); return; }
    NV.panier.ajouter(a.id, tailleChoisie, qui);
    NV.envol($('#a-dessin svg'), NV.panier.ouvrir);
  });

  /* ---------- Souvent pris ensemble ---------- */
  var voisins = NV.MATERIEL.filter(function (x) {
    return x.id !== a.id && x.cats.some(function (c) { return a.cats.indexOf(c) >= 0; });
  }).sort(function (x, y) {
    var dx = Math.abs(x.niveaux[0] - a.niveaux[0]) + (x.famille === a.famille ? 2 : 0);
    var dy = Math.abs(y.niveaux[0] - a.niveaux[0]) + (y.famille === a.famille ? 2 : 0);
    return dx - dy;
  }).slice(0, 4);
  var g = $('#a-voisins');
  voisins.forEach(function (v, i) { g.appendChild(NV.carteArticle(v, i)); });

  peindrePrix();
  peindreDispo();
  peindreTailles();
  peindreVue();
  NV.observer(g);
})();
