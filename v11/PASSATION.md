# Passation : refonte v12 du 12 décembre 2026

Note pour la personne ou l'agent qui reprend ce dossier. Tout le travail est dans `v11/`, les autres dossiers du dépôt n'ont pas été touchés.

## Où regarder

- Aperçu en ligne : la branche `main` de ce dépôt, servie par GitHub Pages, dossier `v11/`.
- Pages du site : `index`, `portfolio`, `offre`, `accompagnement`, `a-propos`, `rendez-vous`, `ma-boutique` (présentation de l'espace client), `mentions-legales`, `cgv`, `confidentialite`, `404`.
- Espace client de démonstration : `espace-client/` (9 pages, un projet fictif).
- Boutiques concept : `boutiques/<nom>/`, chacune autonome (ses polices, son CSS, son JS).

## Ce qui a changé

1. **En-tête** : barre avec liens, lien « Espace client », bouton d'appel et bouton « Menu » qui ouvre un menu plein écran. Un filet en haut de page suit la lecture.
2. **Accueil** : hero centré avec trois boutiques en éventail ; au défilement (ordinateur), la boutique du centre grandit, un curseur clique, la page produits arrive. Portfolio en grille filtrable par type de boutique. Méthode en six étapes avec compteur. Manifeste révélé mot à mot. Bloc « d'où viennent les avis ».
3. **Portfolio** : index en trois colonnes, « ce que ça prouve » et « fonction phare » pour chaque concept, visionneuse qui ouvre une boutique concept dans la page (largeur ordinateur ou mobile).
4. **Rendez-vous** : choix de l'objet, du jour et de l'heure ; le bouton ouvre un e-mail déjà rédigé.
5. **Pied de page** : noir, appel à réserver, nom du studio sur toute la largeur.
6. **Espace client** : refait en entier (connexion par lien, avancement, maquettes à annoter, contenus, documents, messages, rendez-vous, après la mise en ligne, parrainage et avis).
7. **Huit nouveaux concepts**, dessinés en code, sans photo : Travée (sur mesure), Calage (vente aux pros), Premier Tirage (personnalisation), Tournette (réservation), Pignon (vélo à composer), Brûlerie Nord (abonnement), Cire et Sel (coffrets et cadeaux), Petit Lundi (tailles par âge). Le portfolio compte une réalisation et treize concepts.
8. **Partage** : image `assets/partage/tetu-industries.jpg` et balises Open Graph sur chaque page.
9. **Textes** : « Accompagnement » remplace « forfait évolution » ; avoir de parrainage à 190 € (CGV, article 9).

## Comment c'est fait

- `js/v12.js` : tout le comportement ajouté (menu, hero, méthode, portfolio, visionneuse, manifeste, espace). Chargé avant `js/main.js`.
- `styles.css` : le bloc ajouté est entre `/* === v12 === */` et `/* === /v12 === */`, à la fin du fichier.
- Chaque page porte aussi un petit bloc de CSS critique entre `/* v12 critique` et `/* fin v12 critique */`.
- L'en-tête, le menu, le pied de page, la grille du portfolio et les fiches des nouveaux concepts sont **générés** par un script gardé hors dépôt (`outils-site/v12/apply.js` et `data.js`, dans le dossier de projet de Maxence). Pour ajouter une boutique : une entrée dans `data.js`, les captures dans `assets/portfolio/`, puis relancer le script. Modifier ces blocs à la main dans une page fonctionne, mais le prochain passage du script les réécrit.
- Noms de classes déjà pris par l'ancien CSS, à ne pas réutiliser : `.long`, `.slot`, `.pf-go`, `.ft`.

## Ce qui a été contrôlé

- 20 pages (site et espace client) à 1440 et 390 px, puis les 11 pages du site et 16 pages des nouveaux concepts après leur intégration : aucune erreur console, aucun débordement horizontal.
- Le hero tient sur six tailles d'écran d'ordinateur, de 1280 × 620 à 1920 × 1080. La scène « une boutique se monte » n'est coupée sur aucune des 13 tailles testées.
- Mots et signes interdits (« HT », « IA », lien `tel:`, tiret cadratin, « forfait évolution ») : zéro occurrence sur le site et l'espace client.

## À faire avant la mise en production

- [ ] **Référencement** : toutes les pages portent `noindex, nofollow`. À retirer sur les treize pages du studio au moment de la mise en ligne, et **à garder** sur `boutiques/` et `espace-client/`. Ne pas les bloquer dans `robots.txt` pour autant : un moteur qui ne peut pas lire la page ne peut pas lire son `noindex`, et il peut alors en indexer l'adresse quand même. Laisser le passage ouvert, garder le `noindex`.
- [ ] **Adresse du site** : les balises de partage pointent vers `https://tetuindustries.com/`. À vérifier si le site est servi ailleurs ou dans un sous-dossier.
- [ ] **Rendez-vous** : pour une vraie réservation, coller l'adresse Cal.com dans l'attribut `data-cal-url` de `.rdv-card` (page `rendez-vous.html`). L'agenda remplace alors le choix de créneau. La règle de sécurité de la page autorise déjà `cal.com`.
- [ ] **CGV** : relire l'article 9 (parrainage : 190 €, lien ou question).
- [ ] **Espace client** : c'est une démonstration, rien n'est enregistré. Avant de le promettre tel quel à un client, il faut un vrai service derrière (comptes, fichiers, messages).
- [ ] **Garantie** : l'arrêt après les maquettes est posé sur cinq pages et à l'article 10 des CGV. C'est un engagement : à valider, ou à retirer d'un coup avec `node patch-risque.js --retirer`.
- [ ] **Avis Google** : le bouton a été retiré faute de fiche. À remettre avec le vrai lien de dépôt d'avis.
- [ ] **Navigateurs** : contrôles faits sous Chrome uniquement. Passer une fois sur Safari (iPhone) et Firefox.

## Passe « simple à utiliser » (13/12)

- Un même mot mène au même endroit : « Offre » ouvre partout la page Offre ; « Espace client » présente l'espace ; « Connexion » (en-tête, menu, pied de page) ouvre la page de connexion.
- Menu sur téléphone : le bouton « Réserver un appel » reste visible en bas, sans défiler.
- Rendez-vous : étapes numérotées 1, 2, 3 ; bouton « Copier le message » si la messagerie ne s'ouvre pas ; heures sur une ligne.
- Zones tactiles portées à 44 px (liens du pied de page, « Visiter », logo).
- Mots clarifiés : « périmètre » remplacé, « modèle de page » expliqué (chiffres de l'accueil, liste des offres, nouvelle question dans la FAQ).
- Les treize boutiques concept : bandeau « Concept réalisé par Tetu Industries · Retour au portfolio » en haut de chacune des 103 pages (script rejouable `outils-site/v12/patch-ux-retour.js`). Dans la visionneuse, ce lien referme la boutique.
- Tirets cadratins : 1 389 retirés des cinq premières boutiques (textes, scripts, styles) ; il n'en reste aucun dans le texte visible du site (`outils-site/v12/tirets.js` pour recompter).
- Contrôle final : 246 vérifications en 1440 et 390 (11 pages du site, 9 de l'espace client, 103 de boutiques), 0 erreur, 0 débordement. Scène d'accueil jamais coupée sur 13 tailles d'écran.

## Navigation et arborescence (13/12, soir)

- `ma-boutique.html` est devenu `espace-client.html` : un mot, un endroit. « Offre » mène partout à `offre.html`, « Connexion » à `espace-client/login.html`.
- Nouvelle page `plan-du-site.html` : toutes les pages par sujet, et le portfolio rangé par façon de vendre. Elle est liée dans le pied de page, sur la 404, et dans l'en-tête quand JavaScript est coupé.
- Portfolio : pastille fixe en bas (précédent, suivant, liste complète, progression). Classe `.pfn`, code dans `js/v12.js`.
- Fil « page suivante » en bas des pages intérieures : offre → portfolio → accompagnement → à propos → espace client → rendez-vous. Classe `.suite`, généré par `apply.js`.
- `sitemap.xml` et `robots.txt` générés par `apply.js` (adresse `https://tetuindustries.com/` à confirmer avant la mise en ligne).
- Transitions douces d'une page à l'autre (`@view-transition`), apparition en cascade des listes (`[data-stagger]`).
- Trois nouveaux concepts : Serre Lente (conseil), Sous Cloche (retrait en boutique), Faufil (produit numérique). Portfolio : une réalisation et seize concepts, onze façons de vendre.

- Sous Cloche garde un paramètre d'essai `?quand=AAAA-MM-JJTHH:MM` qui force la date, pratique pour revoir les créneaux. Sans le paramètre, rien ne change.
- L'ancienne adresse `ma-boutique.html` n'existe plus. Aucun lien n'y mène ; rien à rediriger tant que le site n'est pas public.

## Estimation, impression, poids (13/12, fin de soirée)

- Nouvelle page `estimation.html` : quatre questions, offre conseillée, options chiffrées, fourchette, délai et concepts à regarder. Tout est calculé dans le navigateur (bloc « Estimation en quatre questions » de `js/v12.js`), rien n'est envoyé. Les réponses tiennent dans l'adresse (`?e=&t=&d=&b=`) et le bouton d'appel passe l'objet et le résumé à `rendez-vous.html?objet=&est=`, que `js/rdv-objet.js` ajoute au message.
- Les prix de l'estimation viennent de la page Offre. **Si un prix change, le mettre à jour dans l'objet `PRIX` de `js/v12.js`** autant que dans `offre.html`.
- Feuille d'impression : l'offre et l'estimation sortent en PDF sans navigation ni aplats. Les réponses cochées sont rappelées sous chaque question.
- Comparatif des offres : cartes jusqu'à 1023 px, tableau au-delà. Il était illisible en 768.
- `assets/logos/apple-touch-icon.png` (180 px) posé sur les 22 pages, pour l'écran d'accueil d'un téléphone.
- **Défaut corrigé** : le bloc v12 avait été ajouté 14 fois à `styles.css` (716 Ko). `apply.js` nettoyait à partir du marqueur de fin **en fin de fichier** ; les ajouts récents passaient après. Le nettoyage part maintenant du premier marqueur. Conséquence : 166 Ko, accueil 1 911 Ko au lieu de 2 134, portfolio 1 082 au lieu de 1 732. **Tout ajout de style va dans `outils-site/v12/main.css`, AVANT la ligne `/* === /v12 === */`.**
- Contrôles ajoutés dans le dossier de session : `clavier.js` (parcours au clavier et poids), `mouvement.js` (mouvement réduit et sans JavaScript), `liens.js` (5 552 liens internes et ancres), `audit.js` (ids en double, alt, ordre des titres), `quick-tab.js` et `quick-mini.js` (1024/768 et 360/320).

## Dix-huit concepts (13/12, 19 h 20)

- Deux de plus : **Névé** (location de matériel de montagne : dates, tarif dégressif par palier, disponibilité jour par jour, plusieurs personnes avec leurs tailles) et **La Resserre** (brocante : chaque pièce en un exemplaire, retenue 20 minutes au panier avec compte à rebours, dépôt-vente en trois étapes).
- Deux façons de vendre de plus dans `data.js` : `location` et `unique`. Treize au total.
- Portfolio : une réalisation et dix-huit concepts, 19 projets. Accueil : Travée, Serre Lente, La Resserre, Sous Cloche, Névé, Faufil, puis « Voir les douze autres concepts ».
- Contrôles : 20 vérifications sur les dix nouvelles pages en 1440 et 390, 8 de plus en 1024 et 768, 0 problème. 5 756 liens internes vérifiés, 0 cassé. 0 tiret cadratin, 0 mot interdit, 0 requête externe.

## Nuit du 13 au 14 décembre

**Les options sont montrées.** La page Offre ne liste plus six prix : chaque option a sa maquette dessinée, sans aucune image. Une grille de vingt fiches qui se remplit, des notes brutes qui deviennent une fiche rédigée, un avant/après de retouche avec un curseur à tirer, trois ambiances de mise en scène, un logo décliné en six usages, trois exemples de page sur mesure. Tout est en CSS et en SVG : rien à télécharger. Sans JavaScript, chaque maquette reste lisible dans son état de départ et les réglages se masquent au lieu de rester morts.

**Deux outils neufs, et sept bugs trouvés avec.** Le premier clique chaque bouton de chaque page ; le second remplit chaque champ, bouge chaque curseur et envoie chaque formulaire, avec des valeurs plausibles puis hostiles. Sur 150 pages, 2 800 clics et 1 580 saisies :

- Calage : le simulateur de prix partageait sa variable avec un autre bloc. Tout clic sur un palier cassait l'affichage.
- Ondée : deux clics rapides dans le quiz sautaient une question, la page cassait à l'arrivée. Elle revient maintenant à la question restée vide.
- Ysaure : les deux pièces sans packshot cassaient la vignette du panier, de la suggestion et du point chaud.
- Travée : le plan se redessinait avec un pas de temps négatif quand l'horloge des images retardait sur celle des événements. Cotes bornées.
- Petit Lundi : renvoyer deux fois « prévenez-moi » cassait la page.
- Accueil : le fondu des filtres laissait une erreur si l'onglet passait en arrière-plan.
- Portfolio : l'index des dix-neuf projets ne se repliait pas vraiment. Une règle plus forte le rouvrait aussitôt.

**Jusqu'à 320 px.** Trente-six pages des concepts débordaient horizontalement en 320 px, le format d'un petit téléphone et celui d'un zoom à 200 %. Douze boutiques, douze causes : une ligne de formulaire qui ne revient pas à la ligne, un en-tête qui refuse deux lignes, un tableau trop large, un long mot dans un grand titre, une grille de cinq colonnes, un bouton rond hors cadre. Corrigé sous un marqueur à la fin de chaque feuille, uniquement sous 400 px. Cinq largeurs de 320 à 1920 : plus aucun débordement.

**Le focus se voit.** Un bloc qui apparaît au défilement restait invisible si on l'atteignait au clavier avant son tour : il se montre maintenant dès qu'il reçoit le focus, dans les treize boutiques concernées. Chez Ysaure, le champ de la lettre de saison n'avait aucune marque de focus : le trait doré la porte désormais.

**La confiance.** Section « Ce que vous risquez » sur la page Offre : trois craintes dites comme un client les pense, trois réponses vérifiables. La garantie d'arrêt après les maquettes entre en tête des engagements sur l'accueil et le portfolio, en entier sur la page Offre, et mot pour mot à l'article 10 des CGV. **À valider avant la mise en ligne** : `node patch-risque.js --retirer` l'enlève des quatre pages d'un coup.

**Animations.** Les deux replis du portfolio s'ouvrent et se ferment à leur hauteur réelle au lieu de disparaître d'un coup. Cascade à l'arrivée sur les options, les quatre offres, les engagements et la foire aux questions. Les maquettes d'options s'animent à l'écran : la grille se remplit, le compteur monte, la fiche s'écrit ligne par ligne, les usages du logo se posent un par un.

## Passe design du 14 décembre

**Le filigrane et la couleur.** Le lettrage géant du pied de page était blanc plein : il criait plus fort que la page. Il passe en filigrane, sans contour (le contour, c'était lui qui faisait « mal tracé »). Le vermillon baisse d'un cran partout : #C53A22 devient #B8402B sur blanc, #E8432B devient #DB5540 sur noir. `node patch-teinte.js --retour` fait l'aller-retour.

**Une seule navigation.** Au-dessus de 1280 px les liens suffisent et le bouton Menu disparaît ; en dessous le bouton reprend la main. Estimation entre dans la barre. « Haut de page » retiré du pied de page. La bande « page suivante » passe à une taille mesurée.

**Le curseur dessiné est retiré.** Dans `js/main.js`, la fonction `setupCursor` commence par `return`. Il décrochait du pointeur et restait parfois bloqué. Enlever cette ligne le remet.

**Le premier écran.** La scène dure 125 % de défilement au lieu de 190 %, et les deux boutiques de côté s'ouvrent : trois choix au lieu d'un.

**Cinq films.** `tools/film.js` enregistre une mécanique de concept en train d'être utilisée et la monte en MP4 muet, image par image, avec la durée de chaque geste. Les films remplacent la capture d'accueil sur la page Portfolio et se jouent au survol sur les cartes de l'accueil : Travée, Premier Tirage, Serre Lente, Pignon, Névé. Treize concepts restent à filmer, une commande chacun.

**Les options montrées sur du vrai.** La section était dessinée en CSS et faisait machine. Elle montre maintenant six vraies pages des concepts, avec leurs photos : `assets/options/*.webp`, 216 Ko en tout.

**Ce qui est possible.** Nouvelle section sur la page Offre, avant les options : vingt-trois mécaniques en quatre colonnes, chacune avec la boutique qui la prouve et un lien pour l'ouvrir.

**La façade des concepts.** 75 mentions retirées (« prix de démonstration », « inscription simulée », « aucun colis ne part ») et 162 adoucies (« maquette, marque fictive, projet conceptuel » devient « un concept Tetu Industries »). Les pages légales gardent tout, et le message affiché après l'envoi d'un formulaire dit toujours que rien n'est parti.

**Réparations de détail.** Calage : la ligne de formats coupait une valeur en deux, elle passe sur deux lignes. Ouvrée : le mot géant du pied de page était coupé sous la ligne de base. Méthode : les icônes des six étapes étaient trop fines, trait épaissi. Avis : avec un seul témoignage, la section s'appelle maintenant « Tout ce qui suit se vérifie » et annonce les quatre preuves. Parrainage : une question dans la foire aux questions.

**Deux outils de contrôle de plus.** `tools/visuel.js` repère le texte coupé, le texte qui sort de sa boîte, les images cassées et les commandes sans libellé. `tools/saisie.js` remplit chaque champ, bouge chaque curseur et envoie chaque formulaire. Avec `clique.js` et `balaye.js`, le site passe sept largeurs de 320 à 1920.

## Limites connues

- La scène du hero et la visionneuse sont réservées aux écrans larges ; sur téléphone, le hero est fixe et les boutiques s'ouvrent normalement.
- Sans JavaScript, le menu ne s'ouvre pas : les liens restent accessibles par le pied de page.
- Les concepts sont dessinés en code, sans photo. Leurs boutons de commande s'arrêtent à un message sobre : aucune page de paiement.
