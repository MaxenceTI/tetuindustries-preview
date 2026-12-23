/* Tournette : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'Tournette',
  variantes: ['TOURNETTE'],
  /* le logo et le bon cadeau écrivent le nom en minuscules */
  logos: [{ sel: 'a.logo > span', forme: 'min' }],
  autres: [[/^tournette$/g, function (n, o) { return o.min(n); }]],
  reduire: ['.entete a.logo > span'],
  ajuster: ['.pied a.logo > span']
};
