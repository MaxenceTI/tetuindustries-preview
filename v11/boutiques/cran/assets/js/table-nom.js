/* CRAN/ : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'CRAN',
  variantes: [],
  /* références et numéros de commande : un code court tiré du nouveau nom (CRAN-04-HOODIE devient AM-04-HOODIE) */
  codes: [/CRAN(?=-04)/g],
  reduire: ['.site-header .logo'],
  reduireMin: 0.5,
  ajuster: ['.foot-giant', '.doc-hero h1.wide', '.hero__title > span:not(.sr-only)', '.menu__top .logo', '.label__head .logo', '.cap__name']
};
