/* Gazouille : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'Gazouille',
  variantes: ['GAZOUILLE'],
  autres: [[/#MomentGazouille/g, function (n, o) { return '#Moment' + o.camel(n); }]],
  /* le logo s’écrit tout en minuscules */
  logos: [{ sel: '.logo__word', forme: 'min' }, { sel: '.sticker--logo', forme: 'min' }],
  reduire: ['.site-header .logo__word'],
  ajuster: ['.site-footer .logo__word', '.menu__top .logo__word', '.sticker--logo', '.vs__title']
};
