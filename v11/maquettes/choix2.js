/* Fait vivre la deuxieme passe des maquettes.
   Chaque cadre defile pour lui-meme : rien ici ne depend du defilement de la page. */
(function () {
  'use strict';
  var doux = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function cadreDe(cle) { return document.querySelector('[data-mq="' + cle + '"] .mq-scroll'); }

  /* se replie au defilement du cadre, et rend l'avancement en 0 -> 1 */
  function replie(cle, barre, suite) {
    var cadre = cadreDe(cle);
    if (!cadre) return null;
    cadre.addEventListener('scroll', function () {
      if (barre) barre.classList.toggle('est-reduite', cadre.scrollTop > 40);
      if (suite) {
        var course = cadre.scrollHeight - cadre.clientHeight;
        suite(course > 0 ? Math.min(1, cadre.scrollTop / course) : 0, cadre);
      }
    }, { passive: true });
    return cadre;
  }

  /* ---------- B : les trois versions de la pastille ----------
     cle   : le cadre
     plein : vrai si le bouton doit se remplir (P2, P3)
     lue   : vrai si la barre change d'etat une fois tout lu (P3) */
  function pastille(cle, plein, lue) {
    var barre = document.querySelector('[data-nav-' + cle + ']');
    if (!barre) return;
    var ou = barre.querySelector('[data-nav-' + cle + '-ou]'),
        jus = barre.querySelector('[data-nav-' + cle + '-jus]'),
        cta = barre.querySelector('[data-nav-' + cle + '-cta]'),
        txt = barre.querySelector('[data-nav-' + cle + '-t]'),
        secs = [].slice.call(document.querySelectorAll('[data-mq="' + cle + '"] .mq-faux-i section')),
        dernier = '', etaitPlein = false;

    replie(cle, barre, function (part, cadre) {
      barre.style.setProperty('--p', (part * 100).toFixed(1));
      if (jus) jus.style.width = (part * 100).toFixed(1) + '%';

      var fini = part > .985;
      if (fini !== etaitPlein) {
        etaitPlein = fini;
        if (cta) cta.classList.toggle('est-plein', fini);
        if (txt && cta) txt.innerHTML = cta.getAttribute(fini ? 'data-t2' : 'data-t1');
        if (lue) barre.classList.toggle('est-lue', fini);
      }

      if (!secs.length) return;
      var haut = cadre.getBoundingClientRect().top + 78, vu = secs[0];
      secs.forEach(function (s) { if (s.getBoundingClientRect().top <= haut) vu = s; });
      var titre = vu.getAttribute('data-sec');
      if (titre === dernier) return;
      dernier = titre;
      barre.style.setProperty('--c', vu.getAttribute('data-ton'));
      if (ou) ou.textContent = titre;
    });

    void plein;
  }

  pastille('b1', false, false);
  pastille('b2', true, false);
  pastille('b3', true, true);

  /* ---------- C2 : l'engagement qui montre sa contrepartie ---------- */
  var eg2 = document.querySelector('[data-eg2]');
  if (eg2) {
    [].slice.call(eg2.querySelectorAll('.eg2-c')).forEach(function (c) {
      c.addEventListener('click', function () {
        var ouvert = c.classList.toggle('est-ouvert');
        c.setAttribute('aria-expanded', ouvert ? 'true' : 'false');
      });
    });
  }

  /* ---------- E1 : la ligne qui s'ouvre sur son exemple ---------- */
  var opL = document.querySelector('[data-op-liste]');
  if (opL) {
    [].slice.call(opL.querySelectorAll('.op-bt')).forEach(function (bt) {
      bt.addEventListener('click', function () {
        var vol = bt.nextElementSibling, ouvre = bt.getAttribute('aria-expanded') !== 'true';
        [].slice.call(opL.querySelectorAll('.op-bt')).forEach(function (a) {
          a.setAttribute('aria-expanded', 'false');
          if (a.nextElementSibling) a.nextElementSibling.hidden = true;
        });
        bt.setAttribute('aria-expanded', ouvre ? 'true' : 'false');
        if (vol) vol.hidden = !ouvre;
      });
    });
  }

  /* ---------- E2 : la meme liste, l'exemple dans une vitrine qui reste ----------
     Les textes ne sont ecrits qu'une fois : E2 recopie ceux de E1. */
  var op2 = document.querySelector('[data-op2]');
  if (op2 && opL) {
    var liste2 = op2.querySelector('[data-op2-liste]'),
        vit = op2.querySelector('[data-op2-vitrine]'),
        boutons2 = [];

    [].slice.call(opL.querySelectorAll('.op-bt')).forEach(function (bt) {
      var ex = bt.nextElementSibling ? bt.nextElementSibling.querySelector('.op-ex') : null;
      if (!ex) return;
      var li = document.createElement('li');
      var b2 = document.createElement('button');
      b2.type = 'button';
      b2.className = 'op2-bt';
      b2.setAttribute('aria-pressed', 'false');
      b2.innerHTML = '<span class="op-t">' + bt.querySelector('.op-t').innerHTML + '</span>' +
                     '<span class="op-p">' + bt.querySelector('.op-p').innerHTML + '</span>';
      b2.addEventListener('click', function () {
        boutons2.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b2.setAttribute('aria-pressed', 'true');
        vit.textContent = '';
        vit.appendChild(ex.cloneNode(true));
      });
      boutons2.push(b2);
      li.appendChild(b2);
      liste2.appendChild(li);
    });

    if (boutons2.length > 1) boutons2[1].click();
  }

  /* ---------- D1 : le nom qui se remplit sur le dernier tiers ---------- */
  var fpv = document.querySelector('[data-fp-v] .fpV-pl');
  if (fpv) {
    replie('d1', null, function (part) {
      var p = Math.max(0, Math.min(1, (part - .42) / .5));
      fpv.style.setProperty('--fpv', (p * 100).toFixed(1) + '%');
    });
  }

  /* ---------- D3 : la photo qui bouge doucement derriere les lettres ---------- */
  var fpx = document.querySelector('[data-fp-x]');
  if (fpx && !doux) {
    replie('d3', null, function (part) {
      fpx.style.setProperty('--fpx', (22 - part * 44).toFixed(1) + 'px');
    });
  }
})();
