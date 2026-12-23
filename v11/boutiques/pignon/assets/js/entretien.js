/* Pignon : le carnet d'entretien.
   À partir de la transmission et des kilomètres par semaine, place sur deux ans chaque passage
   à l'atelier (rodage, chaîne, pneu, révision annuelle, huile du moyeu) avec sa date et son prix.
   Ce sont des repères d'atelier : la chaîne se vérifie au calibre, l'usage réel décide. */
(function () {
  'use strict';
  var P = window.Pignon, $ = P.$, $$ = P.$$, NB = ' ';
  var racine = $('#carnet');
  if (!racine) return;

  var MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  var HORIZON = 24;          /* mois */
  var CHAINE = { mono: 6000, moyeu: 5000, derailleur: 3500 };
  var PRIX_CHAINE = { mono: 29, moyeu: 29, derailleur: 45 };
  var TXT_CHAINE = {
    mono: 'Une chaîne large qui travaille bien droite&nbsp;: elle dure longtemps.',
    moyeu: 'Les vitesses passent dans le moyeu, la chaîne reste droite et s’use lentement.',
    derailleur: 'Une chaîne fine sur onze pignons&nbsp;: la changer à temps épargne la cassette.'
  };

  function km(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, NB) + NB + 'km'; }
  function quand(debut, mois) {
    var d = new Date(debut.getFullYear(), debut.getMonth() + Math.round(mois), 1);
    var m = MOIS[d.getMonth()];
    return m.charAt(0).toUpperCase() + m.slice(1) + ' ' + d.getFullYear();
  }

  /* Les passages pour une transmission et un kilométrage mensuel */
  function passages(tr, parMois) {
    var l = [];
    var rodage = Math.min(500 / parMois, 3);
    l.push({ m: rodage, titre: 'Révision de rodage', prix: 0, n: 1, offert: true,
      txt: 'Les câbles neufs se détendent et les rayons se posent&nbsp;: on retend, on resserre, on vérifie les freins.',
      km: rodage === 3 ? null : 500 });
    if (tr === 'moyeu' && 1000 / parMois < HORIZON) {
      l.push({ m: 1000 / parMois, titre: 'Bain d’huile du moyeu', prix: 35, n: 1, km: 1000,
        txt: 'Recommandé par le fabricant après les 1' + NB + '000 premiers kilomètres. Ensuite, il est compris dans la révision annuelle.' });
    }
    var ctrl = 1500 / parMois;
    if (ctrl < HORIZON) l.push({ m: ctrl, titre: 'Contrôle de la chaîne', prix: 0, n: 1, km: 1500,
      txt: 'Deux minutes au calibre, sans rendez-vous. Puis tous les 1' + NB + '500' + NB + 'km.' });
    var c = CHAINE[tr], nc = Math.floor(HORIZON * parMois / c);
    if (nc > 0) l.push({ m: c / parMois, titre: 'Chaîne neuve', prix: PRIX_CHAINE[tr], n: nc, km: c,
      txt: TXT_CHAINE[tr] + (nc > 1 ? ' Ensuite tous les ' + km(c) + '.' : '') });
    var np = Math.floor(HORIZON * parMois / 5000);
    if (np > 0) l.push({ m: 5000 / parMois, titre: 'Pneu arrière', prix: 49, n: np, km: 5000,
      txt: 'Il porte l’essentiel du poids et s’use le premier. Posé et gonflé, chambre neuve comprise.' });
    l.push({ m: 12, titre: 'Révision annuelle', prix: tr === 'moyeu' ? 89 : 69, n: 2, km: null,
      txt: 'Freins, câbles, jeu de direction, voile des roues, serrages au couple' + (tr === 'moyeu' ? ', bain d’huile du moyeu' : '') + '. Puis chaque année.' });
    l.sort(function (a, b) { return a.m - b.m; });
    var tard = [];
    if (nc === 0) tard.push('la première chaîne neuve (vers ' + km(c) + ')');
    if (np === 0) tard.push('le premier pneu arrière (vers ' + km(5000) + ')');
    return { liste: l, tard: tard };
  }

  var curseur = $('#carnet-km'), sortie = $('#carnet-km-v'), an = $('#carnet-an');
  var frise = $('#carnet-frise'), liste = $('#carnet-liste'), total = $('#carnet-total');
  var debut = new Date(); debut.setDate(debut.getDate() + 14);   /* livraison dans deux semaines environ */

  /* La frise : 24 mois, un repère par mois, une étiquette tous les six mois */
  var graduations = '';
  for (var i = 0; i <= HORIZON; i++) graduations += '<i class="carnet__mois' + (i % 6 === 0 ? ' carnet__mois--six' : '') + '" style="--x:' + (i / HORIZON) + '"></i>';
  var etiquettes = ['Livraison', '6\u00a0mois', '1\u00a0an', '18\u00a0mois', '2\u00a0ans'].map(function (t, k) {
    return '<span class="carnet__etq" style="--x:' + (k / 4) + '">' + t + '</span>';
  }).join('');
  frise.innerHTML = '<div class="carnet__rail">' + graduations + '<div class="carnet__points"></div></div><div class="carnet__etqs">' + etiquettes + '</div>';
  var points = $('.carnet__points', frise);

  function rendre(anime) {
    var tr = ($('input[name="carnet-tr"]:checked', racine) || {}).value || 'moyeu';
    var parSemaine = +curseur.value, parMois = parSemaine * 52 / 12;
    sortie.innerHTML = parSemaine + NB + 'km';
    an.innerHTML = 'Soit environ ' + km(Math.round(parSemaine * 52 / 10) * 10) + ' par an.';
    var r = passages(tr, parMois), somme = 0;
    var avant = -1, decale = false;
    points.innerHTML = r.liste.map(function (p, k) {
      /* deux passages trop proches sur la frise : le second se pose au-dessus du rail */
      decale = avant >= 0 && (p.m - avant) / HORIZON < .05 ? !decale : false;
      avant = p.m;
      return '<span class="carnet__point' + (p.prix ? '' : ' carnet__point--libre') + (decale ? ' carnet__point--decale' : '') + '" style="--x:' + Math.min(p.m / HORIZON, 1) + '">' + (k + 1) + '</span>';
    }).join('');
    liste.innerHTML = r.liste.map(function (p, k) {
      somme += p.prix * p.n;
      var prix = p.prix ? P.euros(p.prix) + (p.n > 1 ? '<small>× ' + p.n + ' sur deux ans</small>' : '') : (p.offert ? 'Offerte' : 'Gratuit');
      return '<li class="carnet__ligne"><span class="carnet__n" aria-hidden="true">' + (k + 1) + '</span>'
        + '<p class="carnet__quand">' + quand(debut, p.m) + (p.km ? '<small>vers ' + km(p.km) + '</small>' : '') + '</p>'
        + '<div class="carnet__quoi"><h3>' + p.titre + '</h3><p>' + p.txt + '</p></div>'
        + '<p class="carnet__prix">' + prix + '</p></li>';
    }).join('');
    total.innerHTML = 'Sur deux ans, l’entretien à l’atelier revient à environ <b>' + P.euros(somme) + '</b>, soit ' + P.euros(Math.round(somme / 24)) + ' par mois.'
      + (r.tard.length ? ' À ce rythme, rien avant deux ans pour ' + P.liste(r.tard) + '.' : '');
    if (anime && !P.calme) {
      $$('.carnet__point', points).forEach(function (pt, k) {
        if (pt.animate) pt.animate([{ opacity: 0, transform: 'translate(-50%, -50%) scale(.4)' }, { opacity: 1, transform: 'translate(-50%, -50%) scale(1)' }], { duration: 320, delay: k * 40, easing: 'cubic-bezier(.2,.7,.2,1)', fill: 'backwards' });
      });
    }
  }
  racine.addEventListener('change', function (e) { if (e.target.name === 'carnet-tr') rendre(true); });
  var attente = 0;
  curseur.addEventListener('input', function () {
    sortie.innerHTML = curseur.value + NB + 'km';
    clearTimeout(attente); attente = setTimeout(function () { rendre(false); }, 90);
  });
  curseur.addEventListener('change', function () { rendre(true); });
  racine.classList.add('carnet--vivant');
  rendre(false);
})();
