/* Ysaure : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'Ysaure',
  variantes: ['YSAURE'],
  /* l’écrin dessiné de la collection porte le nom en CSS */
  pseudos: [{ sel: '.case__box', ou: 'after', forme: 'maj' }],
  reduire: ['.site-header a.logo'],
  reduireMin: 0.45,
  /* sur ordinateur, le logo est au centre entre deux menus : il ne doit pas les serrer */
  reduireLargeur: 0.4,
  ajuster: ['.ecrin__marque a.logo', '.mobile-nav a.logo']
};
