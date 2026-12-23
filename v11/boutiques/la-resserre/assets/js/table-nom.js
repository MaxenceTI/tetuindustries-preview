/* La Resserre : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'La Resserre',
  variantes: ['LA RESSERRE', 'la Resserre'],
  /* « Resserre » est en italique dans le logo : le dernier mot du nouveau nom l’est aussi */
  logos: [{ sel: 'a.logo > span', forme: 'dernier' }],
  reduire: ['.entete a.logo > span'],
  ajuster: ['.pied a.logo > span']
};
