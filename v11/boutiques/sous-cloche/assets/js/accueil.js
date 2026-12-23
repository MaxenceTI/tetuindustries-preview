/* Sous Cloche : l'accueil. La sélection de la semaine et l'état des deux boutiques. */
(function () {
  'use strict';
  var SC = window.SC, $ = SC.$, esc = SC.esc;
  document.addEventListener('DOMContentLoaded', function () {
    var g = $('#selection');
    $('#hero-cloche').innerHTML = SC.cloche();
    ['grand-pre', 'cendree', 'nuage', 'caveau'].forEach(function (id) { g.appendChild(SC.carte(SC.fromage(id))); });
    var z = $('#boutiques-liste'), quand = SC.maintenant(), h = '';
    SC.BOUTIQUES.forEach(function (b) {
      var e = SC.etat(b.id, quand), pr = SC.premier(b.id, quand);
      h += '<article class="boutique" data-apparait>' + (b.photo ? '<figure class="boutique__photo"><img src="assets/img/' + b.photo[0] + '-800.webp" srcset="assets/img/' + b.photo[0] + '-480.webp 480w, assets/img/' + b.photo[0] + '-800.webp 800w" sizes="(max-width: 900px) 92vw, 560px" alt="' + esc(b.photo[1]) + '" width="800" height="450" loading="lazy" decoding="async"></figure>' : '') + '<p class="mono boutique__etat' + (e.ouvert ? ' est-ouverte' : '') + '"><i aria-hidden="true"></i>' + (e.ouvert ? 'Ouverte' : 'Fermée') + ', ' + esc(e.txt) + '</p>'
        + '<h3>' + esc(b.nom) + '</h3><p class="boutique__adr">' + esc(b.adresse) + '<br>' + esc(b.ville) + '</p><p>' + esc(b.note) + ' ' + esc(b.acces) + '</p>'
        + '<dl class="horaires">' + b.lignes.map(function (l) { return '<div><dt>' + esc(l[0]) + '</dt><dd>' + esc(l[1]) + '</dd></div>'; }).join('') + '</dl>'
        + '<p class="boutique__pr"><span class="mono">Premier retrait possible</span><b>' + esc(SC.direCreneau(pr)) + '</b></p>'
        + '<a class="btn btn--trait" href="retrait.html?b=' + b.id + '">Retirer ' + esc(b.aux) + '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg></a></article>';
    });
    z.innerHTML = h;
    SC.observer(document);

    /* ---------- L'ardoise du jour : l'arrivage, le fromage à point, l'état des deux boutiques ----------
       Le chèvre frais arrive de la ferme le mardi et le vendredi ; le fromage « à point » tourne chaque jour
       parmi les pâtes molles, celles qui se jouent à un jour près. */
    var ard = document.querySelector('.ardoise');
    if (ard) {
      var jourA = quand.getDay();
      var set = function (sel, txt) { var x = ard.querySelector(sel); if (x) x.textContent = txt; };
      set('[data-ardoise-jour]', 'du ' + SC.jourLong(quand));
      var frais = SC.fromage('tout-frais');
      var prochain = jourA === 2 || jourA === 5 ? 0 : (jourA < 2 ? 2 - jourA : jourA < 5 ? 5 - jourA : 9 - jourA);
      set('[data-ardoise-arrivage]', frais.nom + (prochain === 0 ? ', arrivé ce matin de la ferme' : ', de retour de la ferme ' + (prochain === 1 ? 'demain' : SC.JOURS[(jourA + prochain) % 7])));
      var tour = ['grand-blanc', 'rouquin', 'douce', 'nuage', 'cendree'];
      var n = Math.floor(Date.UTC(quand.getFullYear(), quand.getMonth(), quand.getDate()) / 864e5);
      var point = SC.fromage(tour[n % tour.length]);
      set('[data-ardoise-point]', point.nom + ', ' + point.type.charAt(0).toLowerCase() + point.type.slice(1));
      set('[data-ardoise-ouvert]', SC.BOUTIQUES.map(function (b) { var e = SC.etat(b.id, quand); return b.nom + ', ' + e.txt; }).join('. ') + '.');
      ard.querySelector('[data-ardoise-ouvert]').classList.toggle('est-ouverte', SC.BOUTIQUES.some(function (b) { return SC.etat(b.id, quand).ouvert; }));
    }

    /* ---------- Reflet sur le verre de la cloche du haut de page ---------- */
    var svgCl = $('#hero-cloche svg');
    if (svgCl) {
      var NS = 'http://www.w3.org/2000/svg';
      var defs = document.createElementNS(NS, 'defs'), clip = document.createElementNS(NS, 'clipPath'), forme = document.createElementNS(NS, 'path');
      clip.setAttribute('id', 'cloche-verre');
      forme.setAttribute('d', 'M14 162V98A96 86 0 0 1 206 98V162Z');
      clip.appendChild(forme); defs.appendChild(clip); svgCl.insertBefore(defs, svgCl.firstChild);
      var g = document.createElementNS(NS, 'g'), bande = document.createElementNS(NS, 'rect');
      g.setAttribute('clip-path', 'url(#cloche-verre)');
      bande.setAttribute('class', 'cloche__eclat'); bande.setAttribute('x', '0'); bande.setAttribute('y', '0'); bande.setAttribute('width', '26'); bande.setAttribute('height', '172'); bande.setAttribute('fill', '#fff'); bande.setAttribute('opacity', '1');
      g.appendChild(bande); svgCl.insertBefore(g, svgCl.children[2]);
    }

    /* ---------- Trois gestes : le bon de retrait se remplit au fil de la lecture ----------
       Grand écran : chaque geste qui passe le milieu de l'écran ajoute sa part au bon, collé à côté.
       Téléphone : le bon se remplit seul, en trois temps, quand il arrive à l'écran. */
    var scene = $('.bon-scene'), gestes = SC.$$('#retrait .pas li');
    if (scene && gestes.length) {
      var calme = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      var poser = function (k) {
        if (scene.getAttribute('data-etape') === String(k)) return;
        scene.setAttribute('data-etape', String(k));
        gestes.forEach(function (li, i) { li.classList.toggle('est-actif', large.matches && i === k - 1); });
      };
      var large = window.matchMedia('(min-width: 1000px)');
      if (calme || !('IntersectionObserver' in window)) scene.setAttribute('data-etape', '3');
      else {
        poser(0);
        var prevu = 0;
        var lire = function () {
          prevu = 0;
          if (!large.matches) return;
          var mi = window.innerHeight * .58, k = 0;
          gestes.forEach(function (li) { if (li.getBoundingClientRect().top < mi) k++; });
          poser(k);
        };
        window.addEventListener('scroll', function () { if (!prevu) prevu = requestAnimationFrame(lire); }, { passive: true });
        window.addEventListener('resize', function () { if (!prevu) prevu = requestAnimationFrame(lire); });
        lire();
        /* sur téléphone : trois temps automatiques */
        var vu = new IntersectionObserver(function (en) {
          if (!en[0].isIntersecting || large.matches) return;
          vu.disconnect();
          poser(1); setTimeout(function () { poser(2); }, 900); setTimeout(function () { poser(3); }, 1800);
        }, { threshold: .55 });
        vu.observe(scene);
        if (large.addEventListener) large.addEventListener('change', function () { if (!large.matches) poser(3); else lire(); });
      }
    }
  });
})();
