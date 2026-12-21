/* Applique styles.css sans bloquer le premier rendu (accueil depuis le 03/12, toutes les pages depuis le 21/12).
   Le premier écran est couvert par <style id="critical-css"> ; styles.css est déjà téléchargé via
   <link rel="preload" as="style">, dont on reprend l'adresse (chemin absolu sur la page 404).
   Sans JS, <noscript> charge styles.css normalement.
   Le lien est inséré juste après #critical-css pour garder l'ordre de la cascade d'avant
   (critical-css, styles.css, puis motion-css). Aucun gestionnaire inline (CSP). */
(function (d) {
  var pre = d.querySelector('link[rel="preload"][as="style"]');
  var href = pre ? pre.getAttribute('href') : 'styles.css';
  if (d.querySelector('link[rel="stylesheet"][href="' + href + '"]')) return;
  var l = d.createElement('link');
  l.rel = 'stylesheet';
  l.href = href;
  var c = d.getElementById('critical-css');
  if (c && c.parentNode) c.parentNode.insertBefore(l, c.nextSibling);
  else d.head.appendChild(l);
})(document);
