/* Petit Lundi : les données.
   Couleurs, tailles, âges, vestiaire, stock, et le calcul qui conseille une taille
   à partir de l'âge et de la stature. Tout le reste du site lit ici. */
window.PL = (function () {
  'use strict';

  /* ---------- Couleurs du vestiaire ----------
     c : teinte, o : envers et revers, d : coutures ton sur ton, p : piqûres et motifs,
     b : boutons, e : petite étiquette cousue, f : gommette placée derrière le vêtement. */
  var COULEURS = {
    bleu:     { nom: 'Bleu de travail', c: '#2F5DA8', o: '#24498A', d: '#1A376C', p: '#F6EBD2', b: '#F6EBD2', e: '#EDB432', f: '#F3B9A3' },
    tomate:   { nom: 'Tomate',          c: '#DD472E', o: '#BC3620', d: '#962814', p: '#FBEFD9', b: '#FBEFD9', e: '#EDB432', f: '#C5DBEE' },
    moutarde: { nom: 'Moutarde',        c: '#EDB432', o: '#D29716', d: '#A6720A', p: '#FFF7DE', b: '#1E2547', e: '#DD472E', f: '#1E5F48' },
    sapin:    { nom: 'Sapin',           c: '#1E5F48', o: '#174B39', d: '#0E3527', p: '#F3E8CB', b: '#EDB432', e: '#DD472E', f: '#EDB432' },
    ecru:     { nom: 'Écru',            c: '#F3EAD6', o: '#DFD2B5', d: '#B5A47E', p: '#DD472E', b: '#1E2547', e: '#2F5DA8', f: '#DD472E' },
    marine:   { nom: 'Marine',          c: '#263058', o: '#19203F', d: '#55619A', p: '#F3E8CB', b: '#EDB432', e: '#DD472E', f: '#C5DBEE' },
    ciel:     { nom: 'Ciel',            c: '#A9CBE6', o: '#8BB4D5', d: '#5C8BB2', p: '#2F5DA8', b: '#2F5DA8', e: '#DD472E', f: '#2F5DA8' },
    cassis:   { nom: 'Cassis',          c: '#7A2E54', o: '#612242', d: '#481530', p: '#F8DFBC', b: '#F8DFBC', e: '#EDB432', f: '#F3B9A3' }
  };
  var ORDRE_COULEURS = ['tomate', 'bleu', 'moutarde', 'sapin', 'ecru', 'marine', 'ciel', 'cassis'];

  /* ---------- Tailles : stature en cm, puis les autres mesures du corps ---------- */
  var TAILLES = [
    { id: '3m',  nom: '3\u00a0mois',  court: '3 M',  min: 54,  max: 60,  poitrine: 43, taille: 42, bassin: 43, jambe: 19 },
    { id: '6m',  nom: '6\u00a0mois',  court: '6 M',  min: 61,  max: 67,  poitrine: 45, taille: 44, bassin: 46, jambe: 23 },
    { id: '12m', nom: '12\u00a0mois', court: '12 M', min: 68,  max: 74,  poitrine: 47, taille: 46, bassin: 49, jambe: 27 },
    { id: '18m', nom: '18\u00a0mois', court: '18 M', min: 75,  max: 81,  poitrine: 49, taille: 47, bassin: 51, jambe: 31 },
    { id: '2a',  nom: '2\u00a0ans',   court: '2 A',  min: 82,  max: 86,  poitrine: 51, taille: 48, bassin: 53, jambe: 34 },
    { id: '3a',  nom: '3\u00a0ans',   court: '3 A',  min: 87,  max: 94,  poitrine: 53, taille: 50, bassin: 56, jambe: 39 },
    { id: '4a',  nom: '4\u00a0ans',   court: '4 A',  min: 95,  max: 102, poitrine: 55, taille: 51, bassin: 58, jambe: 44 },
    { id: '5a',  nom: '5\u00a0ans',   court: '5 A',  min: 103, max: 108, poitrine: 57, taille: 52, bassin: 61, jambe: 48 },
    { id: '6a',  nom: '6\u00a0ans',   court: '6 A',  min: 109, max: 114, poitrine: 59, taille: 53, bassin: 63, jambe: 52 },
    { id: '8a',  nom: '8\u00a0ans',   court: '8 A',  min: 115, max: 126, poitrine: 63, taille: 56, bassin: 68, jambe: 58 },
    { id: '10a', nom: '10\u00a0ans',  court: '10 A', min: 127, max: 138, poitrine: 68, taille: 59, bassin: 73, jambe: 65 }
  ];
  /* Le bonnet se taille large : quatre tailles couvrent toute la gamme. */
  var TAILLES_BONNET = [
    { id: 'b1', nom: '3 à 12\u00a0mois',     court: '3-12 M',  min: 54,  max: 74,  tete: '40 à 46' },
    { id: 'b2', nom: '18\u00a0mois à 3\u00a0ans', court: '18 M-3 A', min: 75,  max: 94,  tete: '47 à 50' },
    { id: 'b3', nom: '4 à 6\u00a0ans',       court: '4-6 A',   min: 95,  max: 114, tete: '51 à 53' },
    { id: 'b4', nom: '8 à 10\u00a0ans',      court: '8-10 A',  min: 115, max: 138, tete: '54 à 56' }
  ];
  function gamme(de, a) { return TAILLES.slice(de, a + 1); }

  /* ---------- Âges : âge médian en mois et stature habituelle à cet âge ---------- */
  var AGES = [
    { id: '0-3m',   nom: '0-3\u00a0mois',   mois: 2,   stature: 57 },
    { id: '3-6m',   nom: '3-6\u00a0mois',   mois: 5,   stature: 64 },
    { id: '6-12m',  nom: '6-12\u00a0mois',  mois: 9,   stature: 71 },
    { id: '12-18m', nom: '12-18\u00a0mois', mois: 15,  stature: 78 },
    { id: '18-24m', nom: '18-24\u00a0mois', mois: 21,  stature: 84 },
    { id: '2a',  nom: '2\u00a0ans',  mois: 30,  stature: 91 },
    { id: '3a',  nom: '3\u00a0ans',  mois: 42,  stature: 99 },
    { id: '4a',  nom: '4\u00a0ans',  mois: 54,  stature: 106 },
    { id: '5a',  nom: '5\u00a0ans',  mois: 66,  stature: 112 },
    { id: '6a',  nom: '6\u00a0ans',  mois: 78,  stature: 118 },
    { id: '7a',  nom: '7\u00a0ans',  mois: 90,  stature: 124 },
    { id: '8a',  nom: '8\u00a0ans',  mois: 102, stature: 129 },
    { id: '9a',  nom: '9\u00a0ans',  mois: 114, stature: 134 },
    { id: '10a', nom: '10\u00a0ans', mois: 126, stature: 137 }
  ];
  /* Groupes d'âge du catalogue : bornes de stature. */
  var GROUPES = [
    { id: 'bebe',  nom: 'Bébé',  detail: '3 à 18\u00a0mois', min: 54,  max: 81 },
    { id: 'petit', nom: 'Petit', detail: '2 à 4\u00a0ans',   min: 82,  max: 102 },
    { id: 'grand', nom: 'Grand', detail: '5 à 10\u00a0ans',  min: 103, max: 138 }
  ];
  var TYPES = [
    { id: 'hauts',     nom: 'Hauts' },
    { id: 'bas',       nom: 'Bas' },
    { id: 'pyjamas',   nom: 'Pyjamas' },
    { id: 'exterieur', nom: 'Extérieur' }
  ];

  /* ---------- Entretien (pictogrammes dessinés dans dessin.js) ---------- */
  var SOIN = {
    doux:  [['lavage30', 'Lavage à 30\u00a0°C'], ['javel', 'Pas de blanchiment'], ['sechoir', 'Sèche-linge doux'], ['fer', 'Repassage doux']],
    franc: [['lavage40', 'Lavage à 40\u00a0°C'], ['javel', 'Pas de blanchiment'], ['sechoir', 'Sèche-linge doux'], ['fer2', 'Repassage moyen']],
    laine: [['lavage30', 'Lavage à 30\u00a0°C, programme laine'], ['javel', 'Pas de blanchiment'], ['plat', 'Séchage à plat'], ['ferNon', 'Pas de repassage']]
  };

  /* ---------- Le vestiaire ---------- */
  var PRODUITS = [
    { id: 'tee-lundi', nom: 'Le Lundi', genre: 'Tee-shirt', type: 'hauts', dessin: 'tee', opts: { poche: true }, forme: 'rond', prix: 16,
      tailles: gamme(0, 10), couleurs: ['tomate', 'bleu', 'moutarde', 'ecru', 'sapin'],
      accroche: 'Le tee-shirt de tous les jours, coupé droit, avec une vraie poche pour les cailloux.',
      texte: 'Un jersey épais qui ne vrille pas au lavage, une encolure côtelée qui passe la tête sans forcer et reprend sa forme. Il se porte seul en été, sous le sweat le reste de l’année.',
      points: ['Jersey épais 180 g, 100 % coton', 'Encolure côtelée qui ne bâille pas', 'Poche poitrine à coins renforcés'],
      matiere: '100 % coton peigné, jersey 180\u00a0g/m²', soin: 'franc', lot: true },
    { id: 'mariniere-raye', nom: 'Le Rayé', genre: 'Marinière', type: 'hauts', dessin: 'tee', opts: { longues: true, rayures: true }, forme: 'arche', prix: 22,
      tailles: gamme(2, 10), couleurs: ['ecru', 'marine', 'tomate'],
      accroche: 'La marinière à manches longues, rayures tricotées et non imprimées.',
      texte: 'Les rayures sont tricotées dans la maille : elles ne craquellent pas et ne passent pas au lavage. L’empiècement uni aux épaules évite que les raies se décalent d’une manche à l’autre.',
      points: ['Rayures tricotées, teintes dans le fil', 'Manches longues à ourlet double', 'Épaules unies, comme les vraies'],
      matiere: '100 % coton, jersey lourd 220\u00a0g/m²', soin: 'franc', lot: true },
    { id: 'sweat-preau', nom: 'Le Préau', genre: 'Sweat', type: 'hauts', dessin: 'sweat', opts: {}, forme: 'carre', prix: 34,
      tailles: gamme(2, 10), couleurs: ['sapin', 'moutarde', 'bleu', 'cassis', 'marine'],
      accroche: 'Le sweat à col rond, molleton gratté dedans, bords-côtes qui tiennent.',
      texte: 'Un molleton lourd, doux à l’intérieur, qui garde sa tenue après des dizaines de lavages. Les bords-côtes des poignets se retroussent quand les manches sont encore un peu longues.',
      points: ['Molleton gratté 320 g', 'Bords-côtes aux poignets et à la taille', 'Triangle piqué à l’encolure'],
      matiere: '100 % coton, molleton gratté 320\u00a0g/m²', soin: 'doux', lot: true },
    { id: 'pantalon-genou', nom: 'Le Genou', genre: 'Pantalon', type: 'bas', dessin: 'pantalon', opts: { genoux: true }, forme: 'arche', prix: 32,
      tailles: gamme(4, 10), couleurs: ['bleu', 'marine', 'moutarde', 'sapin'],
      accroche: 'Le pantalon de toile aux genoux doublés, pour ceux qui vivent par terre.',
      texte: 'Une toile de coton serrée, une taille élastique qu’on enfile seul, et deux pièces de renfort piquées aux genoux, là où tous les pantalons finissent par céder. L’ourlet à revers se déplie quand les jambes poussent.',
      points: ['Genoux doublés, piqûre double', 'Taille élastique et cordon', 'Ourlet à revers : 4\u00a0cm de réserve'],
      matiere: '100 % coton, toile sergée 260\u00a0g/m²', soin: 'franc', lot: true },
    { id: 'jogging-mou', nom: 'Le Mou', genre: 'Jogging', type: 'bas', dessin: 'pantalon', opts: { jogging: true }, forme: 'rond', prix: 26,
      tailles: gamme(2, 10), couleurs: ['marine', 'cassis', 'ciel', 'sapin'],
      accroche: 'Le jogging en molleton, resserré aux chevilles, pour courir et pour ne rien faire.',
      texte: 'Le même molleton que le sweat Le Préau, en version bas. Les chevilles côtelées empêchent les jambes de traîner par terre quand on a pris la taille au-dessus.',
      points: ['Molleton bouclette 280 g', 'Chevilles côtelées', 'Deux poches qui ferment bien'],
      matiere: '100 % coton, molleton bouclette 280\u00a0g/m²', soin: 'doux', lot: true },
    { id: 'short-recre', nom: 'La Récré', genre: 'Short', type: 'bas', dessin: 'pantalon', opts: { court: true }, forme: 'carre', prix: 22,
      tailles: gamme(4, 10), couleurs: ['tomate', 'bleu', 'moutarde', 'ecru'],
      accroche: 'Le short de toile à taille élastique, ample aux cuisses.',
      texte: 'Coupé large pour grimper, avec deux poches assez profondes pour une poignée de billes. La toile est la même que celle du pantalon Le Genou.',
      points: ['Toile sergée solide', 'Taille élastique et cordon', 'Poches profondes'],
      matiere: '100 % coton, toile sergée 260\u00a0g/m²', soin: 'franc', lot: true },
    { id: 'salopette-cabane', nom: 'La Cabane', genre: 'Salopette', type: 'bas', dessin: 'salopette', opts: {}, forme: 'feuille', prix: 42,
      tailles: gamme(1, 8), couleurs: ['bleu', 'moutarde', 'tomate', 'sapin'],
      accroche: 'La salopette de toile aux bretelles réglables, qui gagne une taille en deux boutons.',
      texte: 'Chaque bretelle a deux boutonnières : quand votre enfant grandit, vous passez au cran suivant. Avec le revers du bas, la même salopette couvre souvent deux saisons.',
      points: ['Bretelles à deux crans', 'Poche de bavette pour les trésors', 'Ourlet à revers : 4\u00a0cm de réserve'],
      matiere: '100 % coton, toile sergée 260\u00a0g/m²', soin: 'franc', lot: true },
    { id: 'pyjama-dodo', nom: 'Le Dodo', genre: 'Pyjama deux pièces', type: 'pyjamas', dessin: 'pyjama', opts: {}, forme: 'rond', prix: 29,
      tailles: gamme(4, 10), couleurs: ['ciel', 'tomate', 'marine', 'moutarde'],
      accroche: 'Le pyjama deux pièces à pois, en jersey doux, poignets et chevilles côtelés.',
      texte: 'Un jersey fin et souple, des finitions côtelées qui ne serrent pas et qui gardent les manches en place la nuit. Le haut et le bas se vendent ensemble.',
      points: ['Jersey souple 160 g', 'Poignets et chevilles côtelés', 'Pois teints dans la masse'],
      matiere: '100 % coton, jersey 160\u00a0g/m²', soin: 'doux', lot: true },
    { id: 'pyjama-loir', nom: 'Le Loir', genre: 'Pyjama une pièce', type: 'pyjamas', dessin: 'dorsbien', opts: {}, forme: 'arche', prix: 27,
      tailles: gamme(0, 4), couleurs: ['ecru', 'ciel', 'moutarde'],
      accroche: 'Le pyjama une pièce des tout-petits, avec pieds, qui s’ouvre du col à la cheville.',
      texte: 'Des pressions sur tout le devant et le long d’une jambe : on change la couche sans déshabiller le haut. Les pieds sont fermés jusqu’au 18\u00a0mois, ouverts ensuite.',
      points: ['Pressions du col à la cheville', 'Fines rayures tricotées', 'Coutures plates, rien ne gratte'],
      matiere: '100 % coton, jersey interlock 200\u00a0g/m²', soin: 'doux', lot: true },
    { id: 'veste-cour', nom: 'La Cour', genre: 'Veste de travail', type: 'exterieur', dessin: 'veste', opts: {}, forme: 'feuille', prix: 54,
      tailles: gamme(4, 10), couleurs: ['bleu', 'moutarde', 'sapin', 'cassis'],
      accroche: 'La veste de travail en velours côtelé, trois poches plaquées, coudières tomate.',
      texte: 'Inspirée de la veste d’atelier, taillée pour passer par-dessus un sweat. Les coudières doublent l’endroit qui s’use en premier, les poignets boutonnés se retroussent, et le velours se patine au lieu de s’user.',
      points: ['Coudières tomate, cousues deux fois', 'Trois poches plaquées', 'Poignets boutonnés à retrousser'],
      matiere: '100 % coton, velours côtelé 300 g/m²', soin: 'franc', lot: true },
    { id: 'gilet-double', nom: 'Le Doublé', genre: 'Gilet matelassé', type: 'exterieur', dessin: 'gilet', opts: {}, forme: 'carre', prix: 44,
      tailles: gamme(2, 10), couleurs: ['sapin', 'tomate', 'marine'],
      accroche: 'Le gilet sans manches matelassé, pour les matins frais et les demi-saisons.',
      texte: 'Il tient le dos au chaud et laisse les bras libres. Pressions faciles à fermer seul, emmanchures gansées qui ne frottent pas, deux poches passepoilées.',
      points: ['Matelassage losange, ouate recyclée', 'Pressions à fermer seul', 'Emmanchures gansées'],
      matiere: 'Extérieur 100 % coton, garnissage 100 % polyester recyclé', soin: 'doux', lot: true },
    { id: 'bonnet-givre', nom: 'Le Givre', genre: 'Bonnet', type: 'exterieur', dessin: 'bonnet', opts: {}, forme: 'rond', prix: 16,
      tailles: TAILLES_BONNET, bonnet: true, couleurs: ['tomate', 'moutarde', 'sapin', 'marine', 'ciel'],
      accroche: 'Le bonnet à revers et à pompon, tricoté en côtes.',
      texte: 'Une maille côtelée élastique qui suit la tête pendant plusieurs hivers. Le revers se déroule pour couvrir les oreilles.',
      points: ['Côtes élastiques', 'Revers à dérouler sur les oreilles', 'Pompon cousu solidement'],
      matiere: '50 % laine mérinos, 50 % coton', soin: 'laine', lot: true }
  ];

  var REMISES = [{ n: 3, taux: .10 }, { n: 5, taux: .15 }];
  var PORT = { seuil: 60, prix: 4.9 };

  /* ---------- Petits outils ---------- */
  function produit(id) { for (var i = 0; i < PRODUITS.length; i++) if (PRODUITS[i].id === id) return PRODUITS[i]; return null; }
  function couleur(id) { return COULEURS[id] || COULEURS.tomate; }
  function age(id) { for (var i = 0; i < AGES.length; i++) if (AGES[i].id === id) return AGES[i]; return null; }
  function tailleDe(p, tid) { for (var i = 0; i < p.tailles.length; i++) if (p.tailles[i].id === tid) return p.tailles[i]; return null; }
  function euros(v) {
    var s = (Math.round(v * 100) / 100).toFixed(2).replace('.', ',');
    return s.replace(/,00$/, '') + ' €';
  }
  function styleCouleur(cid) {
    var k = couleur(cid);
    return '--c:' + k.c + ';--o:' + k.o + ';--d:' + k.d + ';--p:' + k.p + ';--b:' + k.b + ';--e:' + k.e + ';--f:' + k.f;
  }
  function etendue(p) {
    var a = p.tailles[0], b = p.tailles[p.tailles.length - 1];
    if (p.bonnet) return 'De 3\u00a0mois à 10\u00a0ans';
    return 'De ' + a.nom + ' à ' + b.nom;
  }

  /* ---------- Stock : tiré au sort une fois pour toutes, à partir des identifiants ---------- */
  function hasard(s) {
    var h = 2166136261;
    for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 15; h = Math.imul(h, 2246822507); h ^= h >>> 13; h = Math.imul(h, 3266489909); h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  function stock(pid, cid, tid) {
    var r = hasard(pid + '/' + cid + '/' + tid);
    if (r < .14) return 0;
    if (r < .27) return 1 + Math.floor(r * 1000) % 3;
    return 12;
  }

  /* ---------- Le conseil de taille ----------
     La stature commande. Sans stature, on prend celle qui est habituelle à l'âge donné.
     On conseille la taille qui va à sa stature aujourd'hui. S'il n'y reste qu'un centimètre
     ou moins, on passe à la suivante, jamais deux au-dessus (5 ans, 112 cm : le 6 ans, pas le 8 ans).
     La taille du dessus « pour durer » n'est proposée que si la taille juste ira six mois au plus. */
  function rythme(mois) { return mois < 6 ? 2.4 : mois < 12 ? 1.3 : mois < 24 ? 1 : mois < 48 ? .65 : .5; }
  function duree(marge, mois) { return marge <= 0 ? 0 : Math.round(marge / rythme(mois)); }
  function direDuree(m) {
    if (m < 2) return 'quelques semaines';
    if (m < 11) return 'environ ' + m + '\u00a0mois';
    if (m < 15) return 'environ un an';
    if (m < 21) return 'environ un an et demi';
    return 'près de deux ans';
  }
  function conseil(p, ageId, stature) {
    var a = age(ageId), t = p.tailles, n = t.length;
    var s = +stature;
    var estime = !(s >= 40 && s <= 160);
    if (estime) { if (!a) return null; s = a.stature; }
    var mois = a ? a.mois : 48;
    var r = { s: s, estime: estime, mois: mois, age: a };
    if (s > t[n - 1].max) {
      r.cas = 'grand'; r.i = n - 1; r.juste = n - 1; r.dessus = null;
      r.depasse = s - t[n - 1].max; r.tailleMax = t[n - 1];
      return r;
    }
    var i = 0;
    while (i < n - 1 && t[i].max < s) i++;
    r.juste = i; r.tailleJuste = t[i];
    r.margeJuste = t[i].max - s;
    if (s < t[0].min - 3) { r.cas = 'petit'; r.i = 0; r.dessus = null; }
    else if (r.margeJuste <= 1 && i < n - 1) { r.cas = 'bout'; r.i = i + 1; r.dessus = null; }
    else { r.cas = 'ok'; r.i = i; r.dessus = i < n - 1 && duree(r.margeJuste, mois) <= 6 ? i + 1 : null; }
    r.taille = t[r.i];
    r.marge = r.taille.max - s;
    r.duree = duree(r.marge, mois);
    if (r.dessus !== null) {
      r.tailleDessus = t[r.dessus];
      r.dureeDessus = duree(r.tailleDessus.max - s, mois);
    }
    /* La taille que donnerait l'âge seul, pour signaler un écart. */
    if (a && !estime && !p.bonnet) {
      var j = 0;
      while (j < TAILLES.length - 1 && TAILLES[j].max < a.stature) j++;
      var k = TAILLES.indexOf(r.taille);
      if (k >= 0) r.ecart = k - j;
    }
    return r;
  }
  /* Taille de base (toutes tailles) pour un enfant : sert au catalogue et à l'accueil. */
  var GAMME = { tailles: TAILLES };
  function tailleEnfant(e, p) {
    if (!e) return null;
    var r = conseil(p || GAMME, e.age, e.stature);
    return r || null;
  }

  return {
    COULEURS: COULEURS, ORDRE_COULEURS: ORDRE_COULEURS, TAILLES: TAILLES, TAILLES_BONNET: TAILLES_BONNET,
    AGES: AGES, GROUPES: GROUPES, TYPES: TYPES, SOIN: SOIN, PRODUITS: PRODUITS, REMISES: REMISES, PORT: PORT, GAMME: GAMME,
    produit: produit, couleur: couleur, age: age, tailleDe: tailleDe, euros: euros, styleCouleur: styleCouleur,
    etendue: etendue, stock: stock, conseil: conseil, tailleEnfant: tailleEnfant, direDuree: direDuree
  };
})();
