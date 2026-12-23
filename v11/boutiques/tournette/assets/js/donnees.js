/* =========================================================================
   Tournette : données de l'atelier
   Les ateliers, le planning hebdomadaire, le calcul des créneaux et des
   places restantes, le panier (sessionStorage). Aucun accès au DOM ici.
   ========================================================================= */
(function () {
  'use strict';
  var T = window.TRN = window.TRN || {};

  /* ---------- Ateliers ----------
     regles : j = jour (0 dimanche ... 6 samedi), h = heure de début,
     sem = parité de semaine (0 ou 1) quand la séance n'a lieu qu'une semaine sur deux. */
  T.ATELIERS = [
    {
      id: 'initiation-tour', nom: 'Initiation au tour', illu: 'tour', teinte: 'ciel',
      prix: 65, unite: 'personne', unites: 'personnes', parUnite: 'par personne',
      duree: 150, niveaux: ['debutant'], places: 8, avec: 'Maud', age: 'Dès 16 ans', cuisson: 21,
      regles: [{ j: 3, h: '18:30' }, { j: 6, h: '10:00', sem: 1 }, { j: 6, h: '14:30', sem: 1 }, { j: 0, h: '10:00', sem: 1 }],
      accroche: 'Centrer, creuser, monter\u00A0: vos premiers bols sur un vrai tour de potier.',
      intro: 'Le tour impressionne, puis il apaise. Maud montre chaque geste sur son tour avant de vous laisser le vôtre\u00A0: centrer la balle, l’ouvrir, monter la paroi. On rate un bol, on rit, on recommence.',
      suite: 'À la fin de la séance, vous gardez vos deux plus belles pièces et vous choisissez la couleur de leur émail. Nous nous occupons des cuissons.',
      repart: 'Deux pièces tournées par vous, émaillées et cuites par nos soins.',
      programme: [
        ['Accueil et premier bol', 'Un café, un tablier, et Maud tourne un bol devant vous en détaillant chaque geste.', 20],
        ['Centrer et ouvrir', 'Vous posez votre balle de grès au milieu de la girelle et vous apprenez à la tenir tranquille.', 40],
        ['Monter vos pièces', 'Quatre ou cinq essais chacun, avec un coup de main dès que la terre fait des siennes.', 70],
        ['Choisir et signer', 'Vous gardez deux pièces, vous choisissez leur émail et vous gravez vos initiales dessous.', 20]
      ]
    },
    {
      id: 'modelage', nom: 'Modelage à la main', illu: 'colombin', teinte: 'pale',
      prix: 48, unite: 'personne', unites: 'personnes', parUnite: 'par personne',
      duree: 120, niveaux: ['debutant'], places: 10, avec: 'Lise', age: 'Dès 14 ans', cuisson: 21,
      regles: [{ j: 2, h: '18:30' }, { j: 6, h: '15:00' }],
      accroche: 'Pincé, colombin, plaque\u00A0: trois techniques sans tour, pour une tasse bien à vous.',
      intro: 'Pas de machine, pas de vitesse\u00A0: seulement vos mains, une boule de grès et trois techniques vieilles comme le monde. Lise vous guide du pincé au colombin, puis à la plaque.',
      suite: 'C’est l’atelier le plus doux pour commencer, et celui où chaque pièce garde la trace des doigts qui l’ont faite.',
      repart: 'Une tasse ou un bol et une petite coupelle, émaillés et cuits par nos soins.',
      programme: [
        ['Accueil et prise en main', 'On malaxe, on écoute la terre, on apprend à reconnaître la bonne consistance.', 15],
        ['Le bol pincé', 'Un pouce au centre de la boule, et la paroi monte entre vos doigts.', 35],
        ['Colombins et plaque', 'Vous montez une tasse en boudins de terre, puis vous découpez une coupelle dans une plaque.', 50],
        ['Finitions', 'Lissage à l’éponge, anse si vous le souhaitez, choix de l’émail.', 20]
      ]
    },
    {
      id: 'stage-week-end', nom: 'Stage week-end au tour', illu: 'etagere', teinte: 'ocre',
      prix: 240, unite: 'personne', unites: 'personnes', parUnite: 'par personne',
      duree: 420, jours: 2, niveaux: ['debutant'], places: 6, avec: 'Maud', age: 'Dès 16 ans', cuisson: 28,
      regles: [{ j: 6, h: '10:00', sem: 0 }],
      accroche: 'Deux jours pour tourner, tournasser et émailler une petite série de six pièces.',
      intro: 'Le format qui change tout\u00A0: deux journées entières, six personnes au maximum, et le temps de rater sans s’inquiéter. Le samedi, vous tournez. Le dimanche, vous tournassez, vous posez des anses et vous préparez vos émaux.',
      suite: 'Le déjeuner se prend ensemble à la grande table de l’atelier. Apportez votre repas, nous nous chargeons du café, du thé et du gâteau.',
      repart: 'Une série de six pièces tournées, tournassées et émaillées, cuites par nos soins.',
      programme: [
        ['Samedi matin\u00A0: les bases', 'Centrage, ouverture, premiers cylindres. On prend le temps que le geste s’installe.', 180],
        ['Samedi après-midi\u00A0: la série', 'Bols, tasses, petits vases\u00A0: vous tournez une dizaine de pièces et gardez les meilleures.', 210],
        ['Dimanche matin\u00A0: tournassage', 'Vos pièces ont raffermi dans la nuit. Vous creusez les pieds et vous posez les anses.', 180],
        ['Dimanche après-midi\u00A0: décor', 'Engobes, émaux, essais de couleurs sur des tessons avant de vous lancer.', 210]
      ]
    },
    {
      id: 'atelier-duo', nom: 'Atelier duo', illu: 'duo', teinte: 'terre',
      prix: 110, unite: 'duo', unites: 'duos', parUnite: 'pour deux',
      duree: 120, niveaux: ['debutant'], places: 4, avec: 'Lise', age: 'Dès 16 ans', cuisson: 21,
      regles: [{ j: 5, h: '19:00' }, { j: 0, h: '15:00', sem: 1 }],
      accroche: 'Deux tours côte à côte, quatre mains dans la terre, deux tasses à la sortie du four.',
      intro: 'À deux, on se moque gentiment du bol de l’autre, puis on lui demande comment il a fait. Deux tours installés côte à côte, un seul duo par poste, et Lise qui passe de l’un à l’autre.',
      suite: 'En couple, entre amis, avec votre mère ou votre frère\u00A0: le prix s’entend pour deux personnes, terre et cuissons comprises.',
      repart: 'Deux pièces chacun, émaillées et cuites par nos soins.',
      programme: [
        ['Accueil et premier bol', 'Deux tabliers, deux balles de grès, et Lise qui tourne un premier bol sous vos yeux.', 20],
        ['Chacun son tour', 'Vous centrez et vous ouvrez votre première balle, chacun à votre rythme.', 40],
        ['La pièce commune', 'L’un monte, l’autre guide\u00A0: une pièce se tourne à quatre mains, pour le plaisir.', 40],
        ['Choisir et signer', 'Vous gardez deux pièces chacun et vous choisissez vos émaux.', 20]
      ]
    },
    {
      id: 'emaillage', nom: 'Décor et émaillage', illu: 'pinceau', teinte: 'cobalt',
      prix: 38, unite: 'personne', unites: 'personnes', parUnite: 'par personne',
      duree: 90, niveaux: ['debutant', 'intermediaire', 'confirme'], places: 8, avec: 'Lise', age: 'Dès 12 ans', cuisson: 10,
      regles: [{ j: 4, h: '18:30' }, { j: 6, h: '17:30' }],
      accroche: 'Pinceau, poire, réserve à la cire\u00A0: décorez deux pièces biscuitées au bleu de cobalt.',
      intro: 'Vous arrivez devant deux pièces déjà tournées et biscuitées par l’atelier, une tasse et une assiette. À vous les oxydes, les engobes et les émaux\u00A0: filets au pinceau, pois à la poire, réserves à la cire.',
      suite: 'Aucun geste de tournage ici, seulement de la couleur. Une bonne porte d’entrée pour les plus jeunes et pour celles et ceux qui préfèrent le dessin.',
      repart: 'Une tasse et une assiette décorées par vous, cuites à 1 240 °C.',
      programme: [
        ['La palette', 'Tessons d’essai en main, vous découvrez ce que chaque émail devient après cuisson.', 15],
        ['Décor au pinceau', 'Filets, pois, feuillages\u00A0: le bleu de cobalt se pose comme une encre.', 40],
        ['Émaillage', 'Trempage, versage, retouches au doigt. Vos pièces partent au four.', 35]
      ]
    },
    {
      id: 'perfectionnement', nom: 'Tour\u00A0: cylindres et anses', illu: 'pichet', teinte: 'ciel',
      prix: 78, unite: 'personne', unites: 'personnes', parUnite: 'par personne',
      duree: 180, niveaux: ['intermediaire'], places: 6, avec: 'Maud', age: 'Dès 16 ans', cuisson: 21,
      regles: [{ j: 4, h: '18:30' }, { j: 5, h: '9:30' }],
      accroche: 'Monter plus haut, plus fin, plus droit, puis tirer une anse qui tient bien en main.',
      intro: 'Vous savez centrer et monter un bol. Il est temps d’aller plus haut\u00A0: le cylindre, forme mère de la tasse, du pichet et du vase. Maud corrige vos appuis et vous apprend à lire l’épaisseur d’une paroi.',
      suite: 'La seconde partie est consacrée à l’anse tirée, ce geste que l’on croit difficile et qui devient vite le préféré.',
      repart: 'Deux pièces abouties, avec ou sans anse, émaillées et cuites par nos soins.',
      programme: [
        ['Échauffement', 'Trois balles de 500 g pour retrouver le centrage et régler votre posture.', 30],
        ['Le cylindre', 'Monter droit, en trois passes, sans noyer la terre. On coupe les essais en deux pour regarder la paroi.', 75],
        ['L’anse tirée', 'Une carotte de terre, de l’eau, et un geste qui se répète jusqu’à tomber juste.', 55],
        ['Finitions', 'Collage des anses, choix des émaux, mise au séchage.', 20]
      ]
    },
    {
      id: 'petites-mains', nom: 'Petites mains', illu: 'escargot', teinte: 'ocre',
      prix: 42, unite: 'binôme', unites: 'binômes', parUnite: 'le binôme',
      duree: 90, niveaux: ['debutant'], places: 6, avec: 'Lise', age: 'Parent et enfant de 6 à 12 ans', cuisson: 21,
      regles: [{ j: 3, h: '14:30' }, { j: 0, h: '10:30' }],
      accroche: 'Un parent, un enfant, une boule de terre\u00A0: on modèle ensemble un bestiaire de poche.',
      intro: 'Un adulte et un enfant partagent la même table et la même motte de terre. Escargots en colombin, bols pincés, hérissons piqués à la fourchette\u00A0: Lise propose, les enfants décident.',
      suite: 'Le prix s’entend pour un binôme, un adulte et un enfant de 6 à 12 ans. Le goûter est offert, les taches aussi.',
      repart: 'Deux à trois petites pièces par binôme, émaillées et cuites par nos soins.',
      programme: [
        ['La terre, mode d’emploi', 'On tape, on roule, on écrase\u00A0: tout le monde se salit les mains d’entrée de jeu.', 15],
        ['Le bestiaire', 'Chaque binôme modèle ses animaux, avec des outils à la taille des petites mains.', 45],
        ['Couleurs et goûter', 'Engobes au pinceau, puis jus de pomme et sablés pendant que tout sèche.', 30]
      ]
    },
    {
      id: 'tour-libre', nom: 'Tour libre', illu: 'outils', teinte: 'pale',
      prix: 28, unite: 'personne', unites: 'personnes', parUnite: 'par personne',
      duree: 180, niveaux: ['confirme'], places: 8, avec: 'Maud', age: 'Dès 16 ans', cuisson: 0,
      regles: [{ j: 2, h: '18:30' }, { j: 5, h: '14:00' }],
      accroche: 'Un tour, 3 kg de grès et trois heures devant vous, en autonomie, parmi les habitués.',
      intro: 'Pour celles et ceux qui tournent déjà seuls\u00A0: un tour réservé pendant trois heures, 3 kg de grès, les outils de l’atelier et une étagère à votre nom pour le séchage.',
      suite: 'Maud reste dans les parages pour un conseil, mais la séance n’est pas un cours. Les cuissons se règlent au poids, à la sortie du four.',
      repart: 'Tout ce que vous aurez tourné. Cuisson et émail facturés au poids\u00A0: 9 € le kilo.',
      programme: [
        ['Installation', 'Votre tour, votre seau, vos outils. La terre est pesée et prête à pétrir.', 10],
        ['Pratique', 'Vous travaillez à votre rythme, sur vos propres projets.', 150],
        ['Rangement', 'Chaque tour est rendu propre, vos pièces sont étiquetées et mises à sécher.', 20]
      ]
    }
  ];

  T.NIVEAUX = { debutant: 'Débutant', intermediaire: 'Intermédiaire', confirme: 'Confirmé' };
  T.JOURS = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
  T.JOURS_C = ['dim.', 'lun.', 'mar.', 'mer.', 'jeu.', 'ven.', 'sam.'];
  T.MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  T.MOIS_C = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];

  T.atelier = function (id) {
    for (var i = 0; i < T.ATELIERS.length; i++) if (T.ATELIERS[i].id === id) return T.ATELIERS[i];
    return null;
  };
  /* Nom prêt pour un titre : « week-end » ne se coupe pas en fin de ligne. */
  T.nomHTML = function (a) { return a.nom.replace('week-end', '<span style="white-space:nowrap">week-end</span>'); };
  T.niveauTxt = function (a) {
    if (a.niveaux.length === 3) return 'Tous niveaux';
    return a.niveaux.map(function (n) { return T.NIVEAUX[n]; }).join(' et ').replace(' et I', ' et i');
  };

  /* ---------- Dates ---------- */
  function deuxChiffres(n) { return (n < 10 ? '0' : '') + n; }
  T.cle = function (d) { return d.getFullYear() + '-' + deuxChiffres(d.getMonth() + 1) + '-' + deuxChiffres(d.getDate()); };
  T.date = function (cle) { var p = cle.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); };
  T.plus = function (d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); };
  function joursUTC(d) { return Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5); }
  T.ecart = function (a, b) { return joursUTC(b) - joursUTC(a); };

  var maintenant = new Date();
  T.AUJ = new Date(maintenant.getFullYear(), maintenant.getMonth(), maintenant.getDate());
  T.DEBUT = T.plus(T.AUJ, 1);                                   /* on réserve jusqu'à la veille */
  T.FIN = new Date(T.AUJ.getFullYear(), T.AUJ.getMonth() + 3, 0); /* dernier jour du mois + 2 */

  /* « samedi 19 décembre », « sam. 19 déc. », « 19 décembre 2026 » */
  T.dateLongue = function (d, annee) {
    return T.JOURS[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + T.MOIS[d.getMonth()] + (annee ? ' ' + d.getFullYear() : '');
  };
  T.dateCourte = function (d) {
    return T.JOURS_C[d.getDay()] + ' ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + T.MOIS_C[d.getMonth()];
  };
  T.dateSimple = function (d, annee) {
    return (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + T.MOIS[d.getMonth()] + (annee ? ' ' + d.getFullYear() : '');
  };
  T.deMois = function (m) { return (/^[aeiouyéèêàâîôûh]/.test(T.MOIS[m]) && m !== 5 && m !== 6 ? 'd’' : 'de ') + T.MOIS[m]; };

  /* « 18 h 30 », « 10 h » */
  T.heure = function (min) { var h = Math.floor(min / 60), m = min % 60; return h + ' h' + (m ? ' ' + deuxChiffres(m) : ''); };
  T.minutes = function (hhmm) { var p = hhmm.split(':'); return +p[0] * 60 + +p[1]; };
  T.dureeTxt = function (a) {
    if (a.jours) return a.jours + ' jours';
    var h = Math.floor(a.duree / 60), m = a.duree % 60;
    return h + ' h' + (m ? ' ' + deuxChiffres(m) : '');
  };
  T.euros = function (n) {
    var s = (Math.round(n * 100) / 100).toFixed(2).replace('.', ',').replace(',00', '');
    return s.replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  };

  /* Horaire lisible d'une séance : « 10 h à 12 h 30 » ou, pour le stage, les deux journées. */
  T.horaire = function (a, hhmm) {
    var deb = T.minutes(hhmm);
    return T.heure(deb) + ' à ' + T.heure(deb + a.duree);
  };
  T.quand = function (a, cle, hhmm, court) {
    var d = T.date(cle);
    if (a.jours === 2) {
      var d2 = T.plus(d, 1);
      var memeMois = d.getMonth() === d2.getMonth();
      return (court
        ? T.JOURS_C[6] + ' ' + d.getDate() + (memeMois ? '' : ' ' + T.MOIS_C[d.getMonth()]) + ' et ' + T.dateCourte(d2)
        : 'samedi ' + (d.getDate() === 1 ? '1er' : d.getDate()) + (memeMois ? '' : ' ' + T.MOIS[d.getMonth()]) + ' et ' + T.dateLongue(d2, true));
    }
    return court ? T.dateCourte(d) : T.dateLongue(d, true);
  };

  /* ---------- Fermetures ---------- */
  T.ferme = function (d) {
    var m = d.getMonth() + 1, j = d.getDate();
    if (d.getDay() === 1) return 'lundi';
    if ((m === 12 && j >= 24) || (m === 1 && j === 1)) return 'fetes';
    if (m === 5 && j === 1) return 'ferie';
    return '';
  };

  /* ---------- Remplissage : stable d'une page à l'autre, plus serré à l'approche de la date ---------- */
  function alea(txt) {
    var h = 2166136261;
    for (var i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 13; h = Math.imul(h, 0x5bd1e995); h ^= h >>> 15;
    return (h >>> 0) / 4294967296;
  }
  function parite(d) { return Math.floor((joursUTC(d) + 3) / 7) % 2; }

  var cache = {};
  /* Créneaux d'un atelier pour un jour donné (hors panier). */
  T.creneaux = function (a, cle) {
    var k = a.id + '|' + cle;
    if (cache[k]) return cache[k];
    var d = T.date(cle), liste = [];
    var avant = T.ecart(T.AUJ, d);
    if (avant >= 1 && d <= T.FIN && !T.ferme(d) && !(a.jours === 2 && T.ferme(T.plus(d, 1)))) {
      a.regles.forEach(function (r) {
        if (r.j !== d.getDay()) return;
        if (r.sem !== undefined && parite(d) !== r.sem) return;
        var h = r.h.length === 4 ? '0' + r.h : r.h;
        var tirage = alea(a.id + '/' + cle + '/' + h);
        var pression = Math.max(0, 1 - avant / 30);
        var weekend = (d.getDay() === 6 || d.getDay() === 0) ? 0.1 : 0;
        var taux = tirage * 0.72 + pression * 0.5 + weekend;
        var pris = Math.max(0, Math.min(a.places, Math.floor(a.places * taux)));
        liste.push({ cle: a.id + '|' + cle + '|' + h, id: a.id, date: cle, h: h, cap: a.places, pris: pris });
      });
      liste.sort(function (x, y) { return x.h < y.h ? -1 : 1; });
    }
    cache[k] = liste;
    return liste;
  };
  /* Places encore libres, panier déduit. */
  T.reste = function (c) { return Math.max(0, c.cap - c.pris - T.panier.qteCle(c.cle)); };

  /* Prochain créneau disponible. options.jours : tableau de jours de semaine acceptés. */
  T.prochain = function (a, options) {
    var jours = options && options.jours && options.jours.length ? options.jours : null;
    for (var d = T.DEBUT; d <= T.FIN; d = T.plus(d, 1)) {
      if (jours && jours.indexOf(d.getDay()) < 0) continue;
      var liste = T.creneaux(a, T.cle(d));
      for (var i = 0; i < liste.length; i++) if (T.reste(liste[i]) > 0) return liste[i];
    }
    return null;
  };
  /* Jours de la semaine où l'atelier a lieu. */
  T.joursAtelier = function (a) {
    var vus = [];
    a.regles.forEach(function (r) { if (vus.indexOf(r.j) < 0) vus.push(r.j); });
    return vus;
  };

  /* ---------- Filtres : niveau, durée, jour, budget ---------- */
  T.classeDuree = function (a) { return a.jours ? 'long' : a.duree < 120 ? 'court' : 'moyen'; };
  T.classeBudget = function (a) { return a.prix < 50 ? 'b1' : a.prix <= 100 ? 'b2' : 'b3'; };
  T.correspond = function (a, f) {
    if (f.niveau.length && !f.niveau.some(function (n) { return a.niveaux.indexOf(n) >= 0; })) return false;
    if (f.duree.length && f.duree.indexOf(T.classeDuree(a)) < 0) return false;
    if (f.budget.length && f.budget.indexOf(T.classeBudget(a)) < 0) return false;
    if (f.jour.length) {
      var j = T.joursAtelier(a);
      if (!f.jour.some(function (x) { return j.indexOf(x) >= 0; })) return false;
    }
    return true;
  };

  /* ---------- Panier (sessionStorage) ---------- */
  var CLE_PANIER = 'tournette.panier.v1';
  var memoire = null;
  function lire() {
    if (memoire) return memoire;
    try { memoire = JSON.parse(sessionStorage.getItem(CLE_PANIER)) || []; } catch (e) { memoire = []; }
    /* ménage : séances passées ou atelier inconnu */
    memoire = memoire.filter(function (l) {
      if (l.type === 'seance') return T.atelier(l.id) && T.ecart(T.AUJ, T.date(l.date)) >= 1;
      return l.type === 'bon';
    });
    return memoire;
  }
  function ecrire() {
    try { sessionStorage.setItem(CLE_PANIER, JSON.stringify(memoire)); } catch (e) { /* stockage indisponible : le panier vit le temps de la page */ }
    document.dispatchEvent(new CustomEvent('trn:panier'));
  }
  T.panier = {
    lignes: function () { return lire(); },
    qteCle: function (cle) {
      var n = 0; lire().forEach(function (l) { if (l.type === 'seance' && l.cle === cle) n += l.qte; }); return n;
    },
    ajouterSeance: function (c, qte) {
      var l = lire().filter(function (x) { return x.cle === c.cle; })[0];
      if (l) l.qte += qte; else memoire.push({ type: 'seance', cle: c.cle, id: c.id, date: c.date, h: c.h, qte: qte });
      ecrire();
    },
    ajouterBon: function (bon) {
      lire(); bon.type = 'bon'; bon.uid = 'bon-' + Date.now().toString(36); memoire.push(bon); ecrire();
    },
    regler: function (i, qte) { var l = lire()[i]; if (!l) return; l.qte = qte; ecrire(); },
    retirer: function (i) { lire().splice(i, 1); ecrire(); },
    vider: function () { memoire = []; ecrire(); },
    prixLigne: function (l) {
      if (l.type === 'seance') return T.atelier(l.id).prix * l.qte;
      return l.mode === 'atelier' ? T.atelier(l.atelier).prix * l.places : l.montant;
    },
    total: function () { return lire().reduce(function (s, l) { return s + T.panier.prixLigne(l); }, 0); },
    compte: function () { return lire().reduce(function (s, l) { return s + (l.type === 'seance' ? l.qte : 1); }, 0); }
  };

  /* ---------- Liste d'attente (simulée, gardée le temps de la session) ---------- */
  var CLE_ATTENTE = 'tournette.attente.v1';
  T.attente = {
    liste: function () { try { return JSON.parse(sessionStorage.getItem(CLE_ATTENTE)) || []; } catch (e) { return []; } },
    a: function (cle) { return T.attente.liste().indexOf(cle) >= 0; },
    inscrire: function (cle) {
      var l = T.attente.liste(); if (l.indexOf(cle) < 0) l.push(cle);
      try { sessionStorage.setItem(CLE_ATTENTE, JSON.stringify(l)); } catch (e) { /* rien */ }
    }
  };

  /* ---------- Le planning des fours ----------
     Biscuit le mardi (980 °C), émaillage le jeudi, grand feu le vendredi (1 240 °C), défournement le dimanche,
     retrait le mercredi et le samedi de 14 h à 18 h. Rien ne cuit pendant une fermeture. */
  T.FOUR = { biscuit: 2, email: 4, grandFeu: 5, defourne: 0, retrait: [3, 6] };
  /* premier jour de la semaine voulue (0 à 6, ou liste), à partir de d inclus, hors fermeture */
  T.prochainJour = function (d, jours) {
    jours = [].concat(jours);
    for (var i = 0; i < 400; i++) { var x = T.plus(d, i); if (jours.indexOf(x.getDay()) >= 0 && !T.ferme(x)) return x; }
    return d;
  };
  /* Le parcours d'une pièce façonnée le jour d, pour un atelier donné. */
  T.cuissons = function (a, d) {
    var fin = a.jours === 2 ? T.plus(d, 1) : d;
    var etapes = [{ cle: 'seance', date: d }];
    if (a.id === 'emaillage') {
      /* les pièces sont déjà biscuitées : l'émail est posé pendant la séance */
      etapes.push({ cle: 'email', date: d });
      var gf0 = T.prochainJour(T.plus(d, 2), T.FOUR.grandFeu);
      etapes.push({ cle: 'grand-feu', date: gf0 });
      etapes.push({ cle: 'pretes', date: T.prochainJour(T.plus(gf0, 3), T.FOUR.retrait) });
      return etapes;
    }
    var sec = a.jours === 2 ? 14 : 9;
    var bis = T.prochainJour(T.plus(fin, sec), T.FOUR.biscuit);
    var em = T.prochainJour(T.plus(bis, 1), T.FOUR.email);
    var gf = T.prochainJour(T.plus(em, 1), T.FOUR.grandFeu);
    etapes.push({ cle: 'sechage', date: T.plus(fin, 1), jusqua: T.plus(bis, -1) });
    etapes.push({ cle: 'biscuit', date: bis });
    etapes.push({ cle: 'email', date: em });
    etapes.push({ cle: 'grand-feu', date: gf });
    etapes.push({ cle: 'pretes', date: T.prochainJour(T.plus(gf, 3), T.FOUR.retrait) });
    return etapes;
  };
})();
