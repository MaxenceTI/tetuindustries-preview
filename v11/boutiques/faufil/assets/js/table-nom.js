/* Faufil : où le nom de la boutique s’écrit, pour « Voir ce concept à votre nom » (../../commun/votre-nom.js). */
window.TETU_NOM = {
  nom: 'Faufil',
  variantes: ['FAUFIL'],
  /* les fichiers PDF du patron portent le nom de la boutique */
  slugs: { faufil: '-' },
  reduire: ['.entete .logo__txt'],
  ajuster: ['.pied .logo__txt'],
  /* le fil pointillé sous le logo suit la longueur du nom */
  etirer: ['.logo__fil'],
  /* l’icône d’onglet dessine un F : elle prend l’initiale du nouveau nom */
  favicon: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="5" fill="#241838"/><text x="16" y="23.5" text-anchor="middle" font-family="system-ui,sans-serif" font-weight="700" font-size="21" fill="#F4F0F6">{L}</text><path d="M5 28h22" stroke="#F5C73D" stroke-width="2.4" stroke-dasharray="4 3" stroke-linecap="round"/></svg>'
};
