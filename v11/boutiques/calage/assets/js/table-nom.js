/* Calage : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js).
   « calage » est aussi un mot du métier (le papier qui cale l’objet dans le carton) : on ne
   remplace que la marque, jamais la famille de produits ni le réglage de l’outil de taille. */
window.TETU_NOM = {
  nom: 'Calage',
  variantes: ['CALAGE'],
  garder: ['Calage papier', 'Calage souhaité'],
  codes: [/CALAGE(?=-SARAN)/g],
  reduire: ['.entete .logo span'],
  ajuster: ['.etiq__exp .logo span']
};
