/* Ouvrée : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'Ouvrée',
  variantes: ['OUVRÉE'],
  /* le logo met ses deux dernières lettres en italique : le nouveau nom aussi */
  logos: [{ sel: 'a.logo', forme: 'fin' }],
  reduire: ['.site-header a.logo'],
  ajuster: ['.tp__marque a.logo', '.drawer-head a.logo'],
  /* l’icône d’onglet porte un O italique : elle prend l’initiale du nouveau nom */
  favicon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" fill="#EDE6DC"/><text x="16" y="23" text-anchor="middle" font-family="Georgia,serif" font-size="18" font-style="italic" fill="#B5562F">{L}</text></svg>'
};
