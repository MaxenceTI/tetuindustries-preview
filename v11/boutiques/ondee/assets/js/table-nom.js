/* Ondée : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'Ondée',
  variantes: ['ONDÉE'],
  /* « Brume Ondée » est le nom d’un soin, et « une ondée d’été » un mot courant : on les garde */
  garder: ['Brume Ondée'],
  logos: [{ sel: '.logo__word', forme: 'min' }, { sel: '.giftcard__logo', forme: 'min' }],
  reduire: ['.site-header .logo__word'],
  ajuster: ['.site-footer .logo__word', '.mmenu__head .logo__word', '.giftcard__logo', '.coll-hero__title em']
};
