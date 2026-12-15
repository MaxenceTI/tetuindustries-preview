/* reponses.js - Max coche, la page ecrit le resume, il le copie.
   Rien ne part nulle part : pas de formulaire, pas de requete.
   Les reponses sont gardees dans le navigateur pour qu'il puisse
   fermer la page en cours de route. */
(function () {
  'use strict';

  var CLE = 'ti-reponses-v1';

  function tous(sel, hote) { return Array.prototype.slice.call((hote || document).querySelectorAll(sel)); }

  var sortie = document.querySelector('[data-rp-out]');
  if (!sortie) { return; }

  var cptN = document.querySelector('[data-rp-n]');
  var cptT = document.querySelector('[data-rp-tot]');
  var btnCop = document.querySelector('[data-rp-cop]');
  var btnRaz = document.querySelector('[data-rp-raz]');

  var etat = {};

  /* ----------------------------------------------------------
     Lire la page : chaque groupe de boutons et chaque champ,
     avec le titre de sa question et le titre de sa section.
     ---------------------------------------------------------- */
  function titreSection(el) {
    var s = el.closest('section');
    if (!s) { return 'Divers'; }
    /* un nom court ecrit sur la section, sinon le titre de la page */
    var court = s.getAttribute('data-rp-sec');
    if (court) { return court; }
    var k = s.querySelector('.mq-l');
    var h = s.querySelector('h2');
    var t = h ? h.textContent.replace(/\s+/g, ' ').trim() : '';
    t = t.replace(/[,.]$/, '');
    return (k ? k.textContent.replace(/\s+/g, ' ').trim() + ' · ' : '') + t;
  }

  function titreQuestion(el) {
    var li = el.closest('.rp-q') || el.closest('.rp-pr');
    if (!li) { return '?'; }
    var t = li.querySelector('.rp-qt') || li.querySelector('.rp-pr-q');
    return t ? t.textContent.replace(/\s+/g, ' ').trim().replace(/\s*\?$/, ' ?') : '?';
  }

  function libelle(b) {
    var c = b.cloneNode(true);
    var cs = c.querySelector('.rp-cs');
    if (cs) { cs.parentNode.removeChild(cs); }
    return c.textContent.replace(/\s+/g, ' ').trim();
  }

  var groupes = {};
  tous('[data-rp-o]').forEach(function (b) {
    var g = b.getAttribute('data-rp-o');
    if (!groupes[g]) {
      groupes[g] = {
        cle: g,
        section: titreSection(b),
        question: titreQuestion(b),
        boutons: []
      };
    }
    groupes[g].boutons.push(b);
  });

  var champs = tous('[data-rp-t]').map(function (c) {
    return {
      cle: c.getAttribute('data-rp-t'),
      section: titreSection(c),
      question: titreQuestion(c),
      el: c
    };
  });

  var ordre = Object.keys(groupes);
  var total = ordre.length + champs.length;
  if (cptT) { cptT.textContent = String(total); }

  /* ----------------------------------------------------------
     Ecrire le resume.
     ---------------------------------------------------------- */
  function resume() {
    var sections = [];
    var par = {};

    function pousse(sec, ligne) {
      if (!par[sec]) { par[sec] = []; sections.push(sec); }
      par[sec].push(ligne);
    }

    ordre.forEach(function (g) {
      var inf = groupes[g];
      var v = etat[g];
      if (!v) { return; }
      var b = inf.boutons.filter(function (x) { return x.getAttribute('data-rp-v') === v; })[0];
      pousse(inf.section, '  ' + inf.question + ' : ' + (b ? libelle(b) : v));
    });

    champs.forEach(function (c) {
      var v = (etat['t:' + c.cle] || '').trim();
      if (!v) { return; }
      pousse(c.section, '  ' + c.question + ' : ' + v.replace(/\s*\n\s*/g, ' / '));
    });

    var n = ordre.filter(function (g) { return etat[g]; }).length +
            champs.filter(function (c) { return (etat['t:' + c.cle] || '').trim(); }).length;

    if (cptN) { cptN.textContent = String(n); }
    var cptMot = document.querySelector('[data-rp-mot]');
    if (cptMot) { cptMot.textContent = n > 1 ? 'réponses' : 'réponse'; }

    if (!n) {
      sortie.textContent =
        'Coche une première réponse : le résumé s’écrit ici, ' +
        'prêt à être copié.';
      return '';
    }

    var l = ['REPONSES DE MAX', ''];
    sections.forEach(function (s) {
      l.push(s.toUpperCase());
      par[s].forEach(function (x) { l.push(x); });
      l.push('');
    });

    var manque = total - n;
    if (manque > 0) {
      l.push('(' + manque + ' question' + (manque > 1 ? 's' : '') + ' sans réponse, ' +
             'fais au mieux, je relancerai sur le reste)');
    }

    var t = l.join('\n');
    sortie.textContent = t;
    return t;
  }

  /* ----------------------------------------------------------
     Memoire du navigateur.
     ---------------------------------------------------------- */
  function garde() {
    try { window.localStorage.setItem(CLE, JSON.stringify(etat)); } catch (e) { /* mode prive */ }
  }

  function relit() {
    try {
      var b = window.localStorage.getItem(CLE);
      if (b) { etat = JSON.parse(b) || {}; }
    } catch (e) { etat = {}; }
  }

  function peint() {
    ordre.forEach(function (g) {
      groupes[g].boutons.forEach(function (b) {
        b.setAttribute('aria-pressed', String(b.getAttribute('data-rp-v') === etat[g]));
      });
      var li = groupes[g].boutons[0].closest('.rp-q');
      if (li) { li.classList.toggle('est-repondu', !!etat[g]); }
    });
    champs.forEach(function (c) {
      var v = etat['t:' + c.cle];
      if (v !== undefined && c.el.value !== v) { c.el.value = v; }
    });
  }

  /* ----------------------------------------------------------
     Les gestes.
     ---------------------------------------------------------- */
  tous('[data-rp-o]').forEach(function (b) {
    b.addEventListener('click', function () {
      var g = b.getAttribute('data-rp-o');
      var v = b.getAttribute('data-rp-v');
      etat[g] = (etat[g] === v) ? '' : v;  /* recliquer annule */
      if (!etat[g]) { delete etat[g]; }
      peint();
      garde();
      resume();
    });
  });

  champs.forEach(function (c) {
    c.el.addEventListener('input', function () {
      etat['t:' + c.cle] = c.el.value;
      garde();
      resume();
    });
  });

  if (btnCop) {
    btnCop.addEventListener('click', function () {
      var t = resume();
      if (!t) { return; }
      var fini = function () {
        btnCop.textContent = 'Copié, colle-le-moi';
        btnCop.classList.add('est-fait');
        setTimeout(function () {
          btnCop.textContent = 'Copier le résumé';
          btnCop.classList.remove('est-fait');
        }, 2600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(t).then(fini, fini);
      } else {
        fini();
      }
    });
  }

  if (btnRaz) {
    btnRaz.addEventListener('click', function () {
      etat = {};
      try { window.localStorage.removeItem(CLE); } catch (e) { /* rien */ }
      defauts();
      peint();
      resume();
    });
  }

  /* ----------------------------------------------------------
     Au depart, ce que je conseille est deja coche : s'il est
     d'accord avec tout, il n'a rien a toucher.
     ---------------------------------------------------------- */
  function defauts() {
    ordre.forEach(function (g) {
      if (etat[g]) { return; }
      var c = groupes[g].boutons.filter(function (b) {
        return b.classList.contains('est-conseille');
      })[0];
      if (c) { etat[g] = c.getAttribute('data-rp-v'); }
    });
  }

  relit();
  defauts();
  peint();
  resume();

}());
