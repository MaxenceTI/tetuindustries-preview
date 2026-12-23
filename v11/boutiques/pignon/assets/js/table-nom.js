/* Pignon : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'Pignon',
  variantes: ['PIGNON'],
  /* le « o » du logo est un pignon dessiné : il remplace le premier « o » du nouveau nom */
  logos: [{ sel: 'a.logo', forme: 'engrenage' }],
  reduire: ['.entete a.logo'],
  ajuster: ['.pied a.logo', '.pied__plaque > span:first-child']
};
