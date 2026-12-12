/* Travée : données et règles de fabrication.
   Tout ce qui se calcule (bornes, garde-fous, prix, délai, nomenclature) vit ici,
   pour que l'accueil, la collection, le configurateur et le panier disent la même chose. */
(function () {
  'use strict';
  var T = window.Travee = window.Travee || {};

  /* ---------- Matières ---------- */
  T.MATIERES = [
    {
      id: 'bouleau', nom: 'Bouleau', court: 'Bouleau',
      detail: 'Multiplis de bouleau, vernis mat',
      texte: 'Treize plis croisés, un chant rayé que l’on laisse apparent. Clair, stable, presque sans nœuds.',
      prix: 172, fond: 40, densite: 680, semaines: 0, famille: 'bois',
      teinte: '#E6D3AC', chant: '#EDDDBB', fonce: '#C6A876', veine: '#B4935C', clair: '#F1E4C6'
    },
    {
      id: 'chene', nom: 'Chêne', court: 'Chêne',
      detail: 'Chêne massif lamellé-collé, huilé',
      texte: 'Des lames de chêne de France collées à plat joint. Un grain marqué, une huile dure qui se ravive.',
      prix: 238, fond: 54, densite: 710, semaines: 0, famille: 'bois',
      teinte: '#CDA672', chant: '#D2AD7B', fonce: '#A9824E', veine: '#8E6A3B', clair: '#DDBD90'
    },
    {
      id: 'noyer', nom: 'Noyer', court: 'Noyer',
      detail: 'Noyer massif lamellé-collé, huile-cire',
      texte: 'Brun chaud, veiné de sombre. Le plus dense de nos bois, celui qui se patine le mieux.',
      prix: 312, fond: 66, densite: 660, semaines: 1, famille: 'bois',
      teinte: '#7F5638', chant: '#87603F', fonce: '#5E3D26', veine: '#47301D', clair: '#9A6F4C'
    },
    {
      id: 'craie', nom: 'Laqué craie', court: 'Craie',
      detail: 'Médium teinté, laque mate blanc craie',
      texte: 'Un blanc cassé sans reflet, trois couches poncées entre chaque passe. Se fond dans un mur clair.',
      prix: 204, fond: 46, densite: 750, semaines: 1, famille: 'laque',
      teinte: '#F3F0E7', chant: '#F6F4ED', fonce: '#D9D5C8', veine: '#D9D5C8', clair: '#FAF8F2'
    },
    {
      id: 'encre', nom: 'Laqué encre', court: 'Encre',
      detail: 'Médium teinté, laque mate bleu encre',
      texte: 'Le bleu de nos plans, en laque mate. Pour un meuble qui se dessine sur le mur comme un trait.',
      prix: 212, fond: 46, densite: 750, semaines: 1, famille: 'laque',
      teinte: '#2B4091', chant: '#4059B4', fonce: '#19275C', veine: '#19275C', clair: '#34499A'
    }
  ];
  T.matiere = function (id) {
    for (var i = 0; i < T.MATIERES.length; i++) if (T.MATIERES[i].id === id) return T.MATIERES[i];
    return T.MATIERES[0];
  };

  /* ---------- Limites d'atelier (cm, sauf épaisseur en mm) ---------- */
  T.LIM = {
    l: [40, 360], h: [40, 260], p: [20, 50],
    tMax: 8, nMax: 12,
    portee: { 19: 80, 25: 100 },   /* portée libre maximale d'une tablette */
    baieMin: 22,                   /* largeur libre minimale d'une travée */
    clairMin: 18,                  /* hauteur libre minimale entre deux tablettes */
    clairMax: 110,                 /* au-delà, il faut une tablette fixe */
    plinthe: 8,
    porteMin: 60                   /* hauteur de meuble minimale pour des portes */
  };

  T.DEFAUT = { l: 240, h: 220, p: 32, t: 3, n: 5, e: 19, m: 'bouleau', po: 0, fo: 1, pl: 1 };

  /* ---------- Modèles de départ ---------- */
  T.MODELES = [
    { id: 'grand-mur', nom: 'Grand Mur', format: 'mural', piece: 'Salon',
      accroche: 'Un mur entier de livres, portes basses pour ce qui ne se montre pas.',
      cfg: { l: 320, h: 240, p: 32, t: 4, n: 6, e: 19, m: 'chene', po: 1, fo: 1, pl: 1 } },
    { id: 'alcove', nom: 'Alcôve', format: 'mural', piece: 'Salon',
      accroche: 'Pour une niche de cheminée ou un renfoncement, au centimètre.',
      cfg: { l: 118, h: 250, p: 28, t: 2, n: 7, e: 19, m: 'craie', po: 0, fo: 1, pl: 1 } },
    { id: 'enfilade', nom: 'Enfilade', format: 'bas', piece: 'Séjour',
      accroche: 'Basse et longue, sous une fenêtre ou derrière un canapé.',
      cfg: { l: 210, h: 78, p: 38, t: 3, n: 1, e: 19, m: 'noyer', po: 1, fo: 1, pl: 1 } },
    { id: 'colonne', nom: 'Colonne', format: 'colonne', piece: 'Entrée',
      accroche: 'Cinquante centimètres de large, sept niveaux : elle se glisse partout.',
      cfg: { l: 50, h: 215, p: 28, t: 1, n: 6, e: 19, m: 'encre', po: 0, fo: 1, pl: 1 } },
    { id: 'discotheque', nom: 'Discothèque', format: 'bas', piece: 'Salon',
      accroche: 'Des cases de 34 cm, taillées pour les 33 tours et la platine dessus.',
      cfg: { l: 146, h: 118, p: 36, t: 4, n: 2, e: 19, m: 'bouleau', po: 0, fo: 1, pl: 1 } },
    { id: 'etabli', nom: 'Établi', format: 'mural', piece: 'Bureau',
      accroche: 'Panneaux de 25 mm, grandes portées, sans fond : elle encaisse les classeurs.',
      cfg: { l: 200, h: 190, p: 40, t: 2, n: 4, e: 25, m: 'bouleau', po: 0, fo: 0, pl: 0 } },
    { id: 'soupente', nom: 'Soupente', format: 'bas', piece: 'Chambre',
      accroche: 'Un mètre de haut, pour les combles et les murs sous pente.',
      cfg: { l: 260, h: 100, p: 30, t: 4, n: 2, e: 19, m: 'craie', po: 0, fo: 1, pl: 1 } },
    { id: 'vestibule', nom: 'Vestibule', format: 'colonne', piece: 'Entrée',
      accroche: 'Étroite et haute, avec deux portes pour les chaussures et les clés.',
      cfg: { l: 92, h: 205, p: 34, t: 2, n: 5, e: 19, m: 'chene', po: 1, fo: 1, pl: 1 } }
  ];
  T.modele = function (id) {
    for (var i = 0; i < T.MODELES.length; i++) if (T.MODELES[i].id === id) return T.MODELES[i];
    return null;
  };

  T.ECHANTILLONS = { id: 'echantillons', prix: 12, titre: 'Coffret d’échantillons',
    detail: 'Les cinq matières en plaquettes de 10\u00a0×\u00a06\u00a0cm. 12\u00a0€ déduits de votre commande de meuble.' };

  /* ---------- Outils ---------- */
  function borne(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function entier(v, d) { v = parseInt(v, 10); return isNaN(v) ? d : v; }
  function copie(c) { var o = {}, k; for (k in c) if (Object.prototype.hasOwnProperty.call(c, k)) o[k] = c[k]; return o; }
  T.copie = copie;

  T.nb = function (v, dec) {
    var d = dec === undefined ? 1 : dec;
    var r = Math.round(v * Math.pow(10, d)) / Math.pow(10, d);
    return String(r).replace('.', ',');
  };
  T.euros = function (v) {
    return String(Math.round(v)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' €';
  };
  T.pluriel = function (n, un, plusieurs) { return n + ' ' + (n > 1 ? plusieurs : un); };

  /* ---------- Bornes dépendantes ---------- */
  T.bornes = function (c) {
    var ep = c.e / 10, L = T.LIM;
    var hp = c.pl ? L.plinthe : 0;
    var tMin = Math.max(1, Math.ceil((c.l - ep) / (L.portee[c.e] + ep) - 1e-9));
    var tMax = Math.max(1, Math.min(L.tMax, Math.floor((c.l - ep) / (L.baieMin + ep) + 1e-9)));
    if (tMin > tMax) tMin = tMax;
    var utile = c.h - hp - 2 * ep;
    var nMax = Math.max(0, Math.min(L.nMax, Math.floor((utile - L.clairMin) / (L.clairMin + ep) + 1e-9)));
    var nMin = Math.max(0, Math.ceil(utile / L.clairMax - 1e-9) - 1);
    if (nMin > nMax) nMin = nMax;
    return { tMin: tMin, tMax: tMax, nMin: nMin, nMax: nMax };
  };

  /* ---------- Géométrie (accepte des valeurs intermédiaires, pour l'animation) ---------- */
  T.geometrie = function (c) {
    var ep = c.e / 10;
    var hp = c.pl ? T.LIM.plinthe : 0;
    var w = (c.l - (c.t + 1) * ep) / c.t;                    /* largeur libre d'une travée */
    var clair = (c.h - hp - (c.n + 2) * ep) / (c.n + 1);     /* hauteur libre d'une case */
    var g = { ep: ep, hp: hp, w: w, clair: clair, corps: c.h - hp, porte: null };
    if (c.po && c.n >= 1) {
      var pas = clair + ep;
      var k = borne(Math.round(74 / pas), 1, c.n);
      var vantaux = w + ep > 62 ? 2 : 1;
      g.porte = { k: k, h: k * pas + ep, vantaux: vantaux, l: (w + ep) / vantaux, total: vantaux * c.t };
    }
    return g;
  };

  /* ---------- Garde-fous ----------
     Rend une configuration fabricable et dit, en clair, ce qui a été ajusté. */
  T.normaliser = function (entree) {
    var L = T.LIM, c = copie(entree), notes = [];
    c.l = borne(Math.round(Number(c.l) || T.DEFAUT.l), L.l[0], L.l[1]);
    c.h = borne(Math.round(Number(c.h) || T.DEFAUT.h), L.h[0], L.h[1]);
    c.p = borne(Math.round(Number(c.p) || T.DEFAUT.p), L.p[0], L.p[1]);
    c.e = Number(c.e) === 25 ? 25 : 19;
    c.t = Math.max(1, entier(c.t, T.DEFAUT.t));
    c.n = Math.max(0, entier(c.n, T.DEFAUT.n));
    c.m = T.matiere(c.m).id;
    c.po = c.po ? 1 : 0; c.fo = c.fo ? 1 : 0; c.pl = c.pl ? 1 : 0;

    var b = T.bornes(c), avant;
    if (c.t < b.tMin) {
      avant = c.t; c.t = b.tMin;
      var note = {
        cle: 'portee',
        texte: 'Une tablette de ' + c.e + ' mm porte ' + L.portee[c.e] + ' cm au plus sans fléchir. Sur '
          + c.l + ' cm, nous passons à ' + T.pluriel(c.t, 'travée', 'travées') + '.'
      };
      if (c.e === 19) {
        var essai = copie(c); essai.e = 25; essai.t = avant;
        if (T.bornes(essai).tMin <= avant) {
          note.action = { libelle: 'Garder ' + T.pluriel(avant, 'travée', 'travées') + ' en 25 mm', regle: { e: 25, t: avant } };
        }
      }
      notes.push(note);
    } else if (c.t > b.tMax) {
      c.t = b.tMax;
      notes.push({ cle: 'baie', texte: 'Une travée fait au moins ' + L.baieMin + ' cm de large : '
        + T.pluriel(c.t, 'travée', 'travées') + ' au maximum sur ' + c.l + ' cm.' });
    }
    if (c.n > b.nMax) {
      c.n = b.nMax;
      notes.push({ cle: 'clair', texte: 'Il faut ' + L.clairMin + ' cm libres entre deux tablettes pour y glisser un livre : '
        + T.pluriel(c.n, 'tablette', 'tablettes') + ' par travée au maximum sur ' + c.h + ' cm de haut.' });
    } else if (c.n < b.nMin) {
      c.n = b.nMin;
      notes.push({ cle: 'tenue', texte: 'Au-delà de ' + L.clairMax + ' cm sans tablette, les montants manquent de tenue : '
        + 'il en faut au moins ' + c.n + ' par travée sur cette hauteur.' });
    }
    if (c.po && c.h < L.porteMin) {
      c.po = 0;
      notes.push({ cle: 'porte', texte: 'Les portes basses demandent un meuble d’au moins ' + L.porteMin + ' cm de haut. Nous les avons retirées.' });
    } else if (c.po && c.n < 1) {
      c.po = 0;
      notes.push({ cle: 'porte', texte: 'Une porte basse se ferme sur une tablette : ajoutez-en au moins une par travée pour en poser.' });
    }
    return { cfg: c, notes: notes, bornes: T.bornes(c) };
  };

  /* ---------- Prix, délai, poids, nomenclature ---------- */
  T.chiffrer = function (c) {
    var g = T.geometrie(c), m = T.matiere(c.m);
    var taux = m.prix * (c.e === 25 ? 1.24 : 1);
    var nbMontants = c.t + 1, nbTraverses = 2 * c.t, nbTablettes = c.t * c.n;
    var sMontants = nbMontants * g.corps * c.p / 1e4;
    var sHoriz = (nbTraverses + nbTablettes) * g.w * c.p / 1e4;
    var surface = sMontants + sHoriz;
    var pieces = nbMontants + nbTraverses + nbTablettes;
    var prix = 160 + surface * taux + pieces * 11;
    var volume = surface * g.ep / 100;

    var liste = [
      { nom: 'Montants', qte: nbMontants, dim: T.nb(g.corps) + ' × ' + c.p, ep: c.e },
      { nom: 'Dessus et dessous', qte: nbTraverses, dim: T.nb(g.w) + ' × ' + c.p, ep: c.e }
    ];
    if (nbTablettes) liste.push({ nom: 'Tablettes', qte: nbTablettes, dim: T.nb(g.w) + ' × ' + (c.p - (c.fo ? 2 : 1)), ep: c.e });

    if (c.fo) {
      var sFond = c.l * g.corps / 1e4;
      prix += sFond * m.fond;
      volume += sFond * 0.008;
      liste.push({ nom: 'Fonds rainurés', qte: c.t, dim: T.nb(g.w + 1.6) + ' × ' + T.nb(g.corps - 2 * g.ep + 1.6), ep: 8 });
    }
    if (g.porte) {
      var sPortes = g.porte.total * g.porte.l * g.porte.h / 1e4;
      prix += sPortes * m.prix * 1.1 + g.porte.total * 46;
      volume += sPortes * 0.019;
      liste.push({ nom: 'Portes', qte: g.porte.total, dim: T.nb(g.porte.l - 0.3) + ' × ' + T.nb(g.porte.h - 0.3), ep: 19 });
    }
    if (c.pl) {
      prix += 40 + c.l / 100 * 62;
      volume += (c.l - 8) * T.LIM.plinthe * 1.9 / 1e6;
      liste.push({ nom: 'Plinthe en retrait', qte: 1, dim: T.nb(c.l - 8) + ' × ' + T.LIM.plinthe, ep: 19 });
    }
    prix = Math.round(prix / 5) * 5;

    var semaines = 3 + m.semaines + (g.porte ? 1 : 0) + (surface > 9 ? 1 : 0);
    var charge = Math.round(25 * Math.pow(c.e / 19, 2) * Math.pow(80 / g.w, 1.5) / 5) * 5;
    charge = borne(charge, 15, 70);

    return {
      prix: prix, semaines: semaines, surface: surface, pieces: pieces,
      poids: Math.round(volume * m.densite), charge: charge,
      murale: c.h > 120, liste: liste, geo: g, matiere: m
    };
  };

  /* Semaine de livraison estimée : fabrication + une semaine de transport, ramenée au lundi. */
  T.livraison = function (semaines) {
    var d = new Date();
    d.setDate(d.getDate() + (semaines + 1) * 7);
    var j = d.getDay();
    d.setDate(d.getDate() - (j === 0 ? 6 : j - 1));
    var mois = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
    return 'semaine du ' + (d.getDate() === 1 ? '1er' : d.getDate()) + ' ' + mois[d.getMonth()];
  };

  /* ---------- Résumés en clair ---------- */
  T.options = function (c) {
    var o = [];
    if (c.po) o.push('portes basses');
    o.push(c.fo ? 'fond' : 'sans fond');
    if (c.pl) o.push('plinthe');
    return o;
  };
  T.resume = function (c) {
    var m = T.matiere(c.m);
    return [
      ['Dimensions', 'L ' + c.l + ' × H ' + c.h + ' × P ' + c.p + ' cm'],
      ['Structure', T.pluriel(c.t, 'travée', 'travées') + ', ' + T.pluriel(c.n, 'tablette', 'tablettes') + ' par travée'],
      ['Panneaux', m.detail + ', ' + c.e + ' mm'],
      ['Options', T.options(c).join(', ')]
    ];
  };

  /* ---------- Lien de partage ---------- */
  var CLES = ['l', 'h', 'p', 't', 'n', 'e', 'm', 'po', 'fo', 'pl'];
  T.versURL = function (c) {
    return CLES.map(function (k) { return k + '=' + encodeURIComponent(c[k]); }).join('&');
  };
  T.depuisURL = function (recherche) {
    var q = {}, c = null, base;
    String(recherche || '').replace(/^\?/, '').split('&').forEach(function (p) {
      var i = p.indexOf('=');
      if (i > 0) q[decodeURIComponent(p.slice(0, i))] = decodeURIComponent(p.slice(i + 1));
    });
    base = q.modele ? T.modele(q.modele) : null;
    c = copie(base ? base.cfg : T.DEFAUT);
    var touche = false;
    CLES.forEach(function (k) {
      if (q[k] === undefined || q[k] === '') return;
      touche = true;
      c[k] = k === 'm' ? q[k] : Number(q[k]);
    });
    /* une largeur seule (formulaire de l'accueil) : on choisit le nombre de travées qui convient */
    if (q.l !== undefined && q.t === undefined && !base) {
      c.l = Number(q.l) || c.l;
      c.t = Math.max(T.bornes(T.normaliser(c).cfg).tMin, Math.round(c.l / 80));
    }
    return { cfg: c, modele: base, personnalise: touche };
  };
})();
