/* Brûlerie Nord : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'Brûlerie Nord',
  variantes: ['BRÛLERIE NORD', 'La Brûlerie Nord', 'la Brûlerie Nord'],
  /* le cachet de l’atelier porte « Nord » en son centre : il prend le dernier mot du nouveau nom */
  autres: [[/^Nord$/g, function (n) { return n.split(' ').pop(); }]],
  /* le « N » dessiné dans la pastille du logo devient l’initiale du nouveau nom */
  monogrammes: [{ sel: '.logo__m path[d^="M14.2 27.5"]', x: 20, y: 27.6, taille: 17.5, attrs: { fill: '#F6EEDC', 'font-family': '\'Playfair Display\', Georgia, serif', 'font-weight': 900 } }],
  logos: [{ sel: '.logo__t', forme: 'dernier' }],
  reduire: ['.entete .logo__t'],
  ajuster: ['.pied .logo__t'],
  favicon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><circle cx="20" cy="20" r="19.2" fill="#A4241D"/><circle cx="20" cy="20" r="15.8" fill="none" stroke="#F6EEDC" stroke-width="1"/><text x="20" y="27.6" text-anchor="middle" font-family="Georgia,serif" font-weight="700" font-size="17.5" fill="#F6EEDC">{L}</text><path d="M20 6.2l2.6 4.2h-5.2z" fill="#F6EEDC"/></svg>'
};
