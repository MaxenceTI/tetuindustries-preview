/* La Resserre : le dépôt en trois étapes.
   La pièce, ses photos, votre estimation. Formulaire de démonstration :
   rien n'est envoyé, rien n'est enregistré. */
(function () {
  'use strict';
  var LR = window.LR, $ = LR.$, $$ = LR.$$;

  document.addEventListener('DOMContentLoaded', function () {
    var zone = $('#depot-zone'), nav = $('#depot-nav'), avance = $('#avance'), avanceTxt = $('#avance-txt');
    var pas = 0, envoye = false;
    var rep = { genre: '', etat: '', epoque: '', texte: '', photos: [], prix: '', ville: '', mail: '' };

    var GENRES = [
      { id: 'meuble', nom: 'Un meuble', detail: 'Buffet, commode, table, armoire.', picto: 'table' },
      { id: 'assise', nom: 'Des assises', detail: 'Chaises, fauteuil, banc, tabouret.', picto: 'salon' },
      { id: 'lumiere', nom: 'Un luminaire', detail: 'Lampe, suspension, applique.', picto: 'cloche' },
      { id: 'objet', nom: 'Des objets', detail: 'Vaisselle, miroir, horloge, vases.', picto: 'etiquette' },
      { id: 'atelier', nom: 'Du mobilier d’atelier', detail: 'Étagère, établi, casier, desserte.', picto: 'outil' },
      { id: 'lot', nom: 'Un lot entier', detail: 'Une pièce de maison, une cave, un grenier.', picto: 'atelier' }
    ];
    var ETATS = [
      { id: 'impeccable', nom: 'Comme neuve', detail: 'Rien à signaler, juste la patine.' },
      { id: 'bon', nom: 'Bon état', detail: 'Elle a servi, quelques marques.' },
      { id: 'projet', nom: 'À restaurer', detail: 'Solide, mais il y a du travail.' }
    ];
    var PHOTOS = [
      { id: 'face', nom: 'De face', detail: 'La pièce entière, de face' },
      { id: 'trois', nom: 'De trois quarts', detail: 'Pour voir la profondeur' },
      { id: 'defaut', nom: 'Le défaut', detail: 'De près, sans le cacher' }
    ];

    function etape1() {
      return '<fieldset class="etape"><legend tabindex="-1">Qu’est-ce que vous avez&nbsp;?</legend>'
        + '<p class="etape__aide">Une ligne suffit pour commencer. Nous reviendrons vers vous pour les détails.</p>'
        + '<div class="choix" role="radiogroup" aria-label="Le genre de pièce">'
        + GENRES.map(function (g) {
          return '<div class="option"><input type="radio" name="genre" id="g-' + g.id + '" value="' + g.id + '"' + (rep.genre === g.id ? ' checked' : '') + '>'
            + '<label for="g-' + g.id + '">' + LR.picto(g.picto) + '<b>' + g.nom + '</b><small>' + g.detail + '</small></label></div>';
        }).join('') + '</div>'
        + '<div class="champ"><label for="d-texte">Décrivez-la en quelques mots</label>'
        + '<textarea id="d-texte" name="texte" placeholder="Buffet des années 50, placage clair, deux portes, 140 cm de long. Un pied a été recollé.">' + rep.texte + '</textarea>'
        + '<small>Époque approximative, dimensions, ce qui a déjà été réparé.</small></div>'
        + '<div class="champs-2"><div class="champ"><label for="d-etat">Son état, honnêtement</label><select id="d-etat" name="etat">'
        + '<option value="">À choisir</option>'
        + ETATS.map(function (e) { return '<option value="' + e.id + '"' + (rep.etat === e.id ? ' selected' : '') + '>' + e.nom + ' · ' + e.detail + '</option>'; }).join('')
        + '</select></div>'
        + '<div class="champ"><label for="d-epoque">Son époque, si vous la connaissez</label><select id="d-epoque" name="epoque">'
        + '<option value="">Je ne sais pas</option>'
        + LR.EPOQUES.map(function (e) { return '<option value="' + e.id + '"' + (rep.epoque === e.id ? ' selected' : '') + '>' + e.nom + '</option>'; }).join('')
        + '</select></div></div>'
        + '<p class="depot__err" id="err" hidden>Choisissez un genre de pièce pour continuer.</p>'
        + '</fieldset>';
    }
    function etape2() {
      return '<fieldset class="etape"><legend tabindex="-1">Ses photos</legend>'
        + '<p class="etape__aide">Trois photos au téléphone suffisent, à la lumière du jour, devant un mur clair. Inutile de les retoucher&nbsp;: nous refaisons les nôtres à l’atelier.</p>'
        + '<div class="photos-faux" role="group" aria-label="Photos à joindre">'
        + PHOTOS.map(function (p) {
          return '<button type="button" class="photo-faux" data-photo="' + p.id + '" aria-pressed="' + (rep.photos.indexOf(p.id) >= 0) + '">'
            + LR.picto(rep.photos.indexOf(p.id) >= 0 ? 'coche' : 'photo') + '<span>' + p.nom + '</span><span style="text-transform:none;letter-spacing:0">' + p.detail + '</span></button>';
        }).join('') + '</div>'
        + '<p class="cote">Démonstration&nbsp;: ces boutons simulent l’ajout d’une photo, aucun fichier n’est envoyé.</p>'
        + '<div class="reponse"><b>Ce que nous regardons en premier</b>Le dessous d’une chaise, l’arrière d’un buffet, l’intérieur d’un tiroir. C’est là qu’on voit si une pièce est saine, et c’est ce qui fait l’estimation.</div>'
        + '<p class="depot__err" id="err" hidden>Ajoutez au moins une photo pour continuer.</p>'
        + '</fieldset>';
    }
    function etape3() {
      return '<fieldset class="etape"><legend tabindex="-1">Votre estimation</legend>'
        + '<p class="etape__aide">Dites-nous ce que vous en espérez. Si nous ne sommes pas d’accord, nous vous expliquons pourquoi, chiffres de ventes à l’appui.</p>'
        + '<div class="champs-2"><div class="champ"><label for="d-prix">Le prix que vous en attendez</label>'
        + '<input type="number" id="d-prix" name="prix" min="0" step="10" inputmode="numeric" placeholder="350" value="' + rep.prix + '"><small>En euros, prix de vente au public.</small></div>'
        + '<div class="champ"><label for="d-ville">Où se trouve la pièce</label>'
        + '<input type="text" id="d-ville" name="ville" autocomplete="address-level2" placeholder="Bordeaux, 33100" value="' + rep.ville + '"><small>Enlèvement offert en Gironde dès deux pièces.</small></div></div>'
        + '<div class="champ"><label for="d-mail">Votre adresse</label>'
        + '<input type="email" id="d-mail" name="mail" autocomplete="email" placeholder="prenom@exemple.fr" value="' + rep.mail + '"><small>Pour vous envoyer l’estimation, rien d’autre.</small></div>'
        + '<div><p class="etq" style="display:block;margin-bottom:8px">Ce que cela donnerait</p><dl class="recap-depot" id="d-recap"></dl></div>'
        + '<p class="depot__err" id="err" hidden>Il manque le prix attendu ou une adresse valable.</p>'
        + '</fieldset>';
    }

    function recap() {
      var z = $('#d-recap'); if (!z) return;
      var prix = parseFloat(rep.prix) || 0;
      var taux = prix > 1000 ? 20 : prix >= 300 ? 25 : 30;
      var com = Math.round(prix * taux) / 100, net = Math.round((prix - com) * 100) / 100;
      var g = LR.de(GENRES, rep.genre);
      z.innerHTML = '<div><dt>Votre pièce</dt><dd>' + (g ? g.nom : 'À préciser') + '</dd></div>'
        + '<div><dt>Prix de vente visé</dt><dd>' + (prix ? LR.euros(prix) : 'À préciser') + '</dd></div>'
        + '<div><dt>Commission La Resserre</dt><dd>' + (prix ? taux + ' %, soit ' + LR.euros(com) : taux + ' %') + '</dd></div>'
        + '<div><dt>Ce que vous touchez</dt><dd>' + (prix ? LR.euros(net) : 'À préciser') + '</dd></div>'
        + '<div><dt>Mise en vente</dt><dd>Jeudi ' + LR.dateCourte(LR.jeudi(true)) + ' au plus tôt</dd></div>';
    }

    function lireEtape() {
      if (pas === 0) {
        var g = $('input[name="genre"]:checked');
        rep.genre = g ? g.value : '';
        rep.texte = $('#d-texte') ? $('#d-texte').value : rep.texte;
        rep.etat = $('#d-etat') ? $('#d-etat').value : rep.etat;
        rep.epoque = $('#d-epoque') ? $('#d-epoque').value : rep.epoque;
      } else if (pas === 2) {
        rep.prix = $('#d-prix') ? $('#d-prix').value : rep.prix;
        rep.ville = $('#d-ville') ? $('#d-ville').value : rep.ville;
        rep.mail = $('#d-mail') ? $('#d-mail').value : rep.mail;
      }
    }
    function valide() {
      if (pas === 0) return !!rep.genre;
      if (pas === 1) return rep.photos.length > 0;
      var mail = rep.mail || '';
      return !!(parseFloat(rep.prix) >= 0 && rep.prix !== '' && mail.indexOf('@') > 0 && mail.indexOf('.', mail.indexOf('@')) > 0);
    }

    function peindre(focus) {
      zone.innerHTML = [etape1, etape2, etape3][pas]();
      $$('li', avance).forEach(function (li, i) {
        li.className = i < pas ? 'est-fait' : i === pas ? 'est-la' : '';
      });
      avanceTxt.textContent = 'Étape ' + (pas + 1) + ' sur 3';
      nav.innerHTML = (pas > 0 ? '<button type="button" class="btn btn--trait" id="precedent"><span>' + LR.picto('retour') + '</span>Précédent</button>' : '')
        + (pas < 2
          ? '<button type="button" class="btn" id="suivant">Continuer<span>' + LR.picto('fleche') + '</span></button>'
          : '<button type="submit" class="btn btn--vert" id="envoyer">Envoyer ma proposition<span>' + LR.picto('fleche') + '</span></button>')
        + '<p class="cote" style="flex-basis:100%">Démonstration&nbsp;: rien n’est envoyé, rien n’est enregistré.</p>';
      recap();
      if (focus !== false) { var lg = $('legend', zone); if (lg) lg.focus(); }
    }

    zone.addEventListener('click', function (e) {
      var b = e.target.closest('.photo-faux');
      if (!b) return;
      var id = b.getAttribute('data-photo'), i = rep.photos.indexOf(id);
      if (i >= 0) rep.photos.splice(i, 1); else rep.photos.push(id);
      var on = rep.photos.indexOf(id) >= 0;
      b.setAttribute('aria-pressed', on);
      var svg = b.querySelector('svg');
      if (svg) svg.outerHTML = LR.picto(on ? 'coche' : 'photo');
      var err = $('#err'); if (err) err.hidden = true;
    });
    zone.addEventListener('input', function () { lireEtape(); recap(); });
    zone.addEventListener('change', function () { lireEtape(); recap(); var err = $('#err'); if (err) err.hidden = true; });

    nav.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      if (b.id === 'precedent') { lireEtape(); pas--; peindre(); return; }
      if (b.id === 'suivant') {
        lireEtape();
        if (!valide()) { var err = $('#err'); if (err) { err.hidden = false; err.setAttribute('role', 'alert'); } return; }
        pas++; peindre();
      }
    });

    $('#depot-form').addEventListener('submit', function (e) {
      e.preventDefault();
      if (envoye) return;
      lireEtape();
      if (!valide()) { var err = $('#err'); if (err) { err.hidden = false; err.setAttribute('role', 'alert'); } return; }
      envoye = true;
      var prix = parseFloat(rep.prix) || 0, taux = prix > 1000 ? 20 : prix >= 300 ? 25 : 30;
      var net = Math.round((prix - prix * taux / 100) * 100) / 100;
      var g = LR.de(GENRES, rep.genre);
      zone.innerHTML = '<div class="etape"><p class="etq etq--vert">Proposition reçue</p>'
        + '<h2 tabindex="-1" id="fin">Merci, nous regardons ça.</h2>'
        + '<p class="etape__aide">Voici ce que nous avons noté. Dans la vraie vie, vous recevriez notre réponse sous 48 heures, avec une date d’enlèvement.</p>'
        + '<dl class="recap-depot"><div><dt>Votre pièce</dt><dd>' + (g ? g.nom : 'Non précisé') + '</dd></div>'
        + '<div><dt>Photos jointes</dt><dd>' + rep.photos.length + ' sur 3</dd></div>'
        + '<div><dt>Prix visé</dt><dd>' + LR.euros(prix) + '</dd></div>'
        + '<div><dt>Commission</dt><dd>' + taux + ' %</dd></div>'
        + '<div><dt>Ce que vous toucheriez</dt><dd>' + LR.euros(net) + '</dd></div>'
        + '<div><dt>Mise en vente</dt><dd>Jeudi ' + LR.dateCourte(LR.jeudi(true)) + ' au plus tôt</dd></div></dl>'
        + '<div class="reponse"><b>Démonstration&nbsp;: aucun dépôt n’est enregistré.</b>La Resserre est une marque fictive, ce formulaire n’envoie rien et ne conserve aucune information.</div>'
        + '<p><a class="lien" href="collection.html">Retourner à l’inventaire<span>' + LR.picto('fleche') + '</span></a></p></div>';
      nav.innerHTML = '';
      $$('li', avance).forEach(function (li) { li.className = 'est-fait'; });
      avanceTxt.textContent = 'Terminé';
      $('#fin').focus();
    });

    peindre(false);
  });
})();
