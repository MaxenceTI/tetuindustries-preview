/* YSAURE · fiche produit (un seul gabarit, ?p=handle, comme un template Liquid) */
(function () {
  'use strict';
  var Y = window.YS, $ = Y.$, $$ = Y.$$, D = Y.D, ICON = Y.ICON;
  var handle = new URLSearchParams(location.search).get('p') || 'jonc-sillon';
  var p = D.get(handle), rootEl = $('#pdp-root');

  if (!p) {
    rootEl.innerHTML = '<div class="wrap notfound"><p class="label muted">Pièce introuvable</p><h1 class="h1">Cette pièce n’existe <em>pas</em>.</h1><p>Le lien est peut-être incomplet. Toutes nos pièces sont dans la collection.</p><div><a class="btn" href="collection.html">Voir la collection ' + ICON.arrow + '</a></div></div>';
    rootEl.setAttribute('aria-busy', 'false');
    document.title = 'Pièce introuvable · Ysaure';
    return;
  }

  /* ---------- état ---------- */
  var sel = {}; // aucune taille présélectionnée (Baymard) ; métal / options non-taille présélectionnés
  p.options.forEach(function (o) { if (o.type !== 'size') sel[o.key] = o.values[0]; });
  var qty = 1;
  var engrave = { on: false, text: '' };

  /* ---------- galerie ---------- */
  function galleryImg(g, i, big) {
    var sizes = big ? '(max-width: 960px) 100vw, 60vw' : '(max-width: 960px) 100vw, 55vw';
    if (g.kind === 'css') return Y.caseTag(sel.coloris || 'Sable', g.open);
    if (g.kind === 'placeholder') return Y.placeholderHTML(p, { label: g.label, note: g.note });
    if (g.kind === 'image') return Y.imgTag({ base: g.src, widths: g.w, ratio: g.ratio, alt: g.alt, sizes: sizes, eager: i === 0 });
    if (g.kind === 'flat') {
      var src = g.src === 'hero' ? { base: 'hero', w: [800, 1280, 1920], r: [1920, 1080] } : { base: 'flatlay', w: [800, 1024], r: [1024, 1024] };
      return Y.imgTag({ base: src.base, widths: src.w, ratio: src.r, alt: p.name + ' · ' + g.label.toLowerCase(), sizes: '(max-width: 960px) 200vw, 120vw', style: 'object-position:' + g.pos + ';transform:scale(' + g.zoom + ');transform-origin:' + g.pos });
    }
    var alt = g.kind === 'macro' ? p.name + ', vue rapprochée · ' + g.label.toLowerCase() : g.kind === 'scale' ? p.name + ' avec une règle graduée en millimètres pour l’échelle' : p.img.alt;
    var style = g.kind === 'macro' ? 'transform:scale(' + g.zoom + ');transform-origin:' + g.pos : '';
    var img = Y.imgTag({ base: p.img.base, widths: p.img.w, ratio: p.img.ratio, alt: alt, sizes: sizes, eager: i === 0, style: style });
    if (g.kind === 'scale') img += rulerSVG(g.mm);
    return img;
  }
  function rulerSVG(mm) {
    var ticks = '', W = 400;
    for (var i = 0; i <= 40; i++) { var x = 10 + i * 9.5, h = i % 10 === 0 ? 16 : i % 5 === 0 ? 11 : 6; ticks += '<path d="M' + x + ' 30v-' + h + '"/>'; if (i % 10 === 0 && i < 40) ticks += '<text x="' + x + '" y="45" text-anchor="middle" style="stroke:none;fill:#16130F;font:9px Hanken Grotesk,sans-serif">' + i + '</text>'; }
    return '<svg class="ruler" viewBox="0 0 ' + W + ' 66" aria-hidden="true" style="fill:none;stroke:#16130F;stroke-width:.8"><rect x=".5" y="10" width="' + (W - 1) + '" height="40" fill="rgba(244,240,232,.86)" stroke="#16130F"/>' + ticks +
      '<text x="' + (W - 16) + '" y="45" text-anchor="end" style="stroke:none;fill:#16130F;font:500 8px Hanken Grotesk,sans-serif;letter-spacing:.12em">MM</text>' +
      '<text x="200" y="64" text-anchor="middle" style="font-size:10px;stroke:none;fill:#16130F;font-family:Hanken Grotesk,sans-serif">' + (p.type === 'bague' ? 'Largeur de l’anneau&#8239;: ' : 'Cote&#8239;: ') + String(mm).replace('.', ',') + ' mm</text></svg>';
  }

  /* ---------- options ---------- */
  function optHTML(o) {
    var head = '<div class="opt__head"><p class="label" id="lbl-' + o.key + '">' + o.name + '<span data-sel="' + o.key + '">' + (sel[o.key] ? Y.optLabel(o.key, sel[o.key]) : '') + '</span></p>' +
      (o.type === 'size' && p.guide ? '<button type="button" data-open-drawer="guide-drawer">Guide des tailles</button>' : '') + '</div>';
    var vals = o.values.map(function (v) {
      var on = sel[o.key] === v, so = o.soldout && o.soldout.indexOf(v) > -1;
      var tab = on || (!sel[o.key] && v === o.values[0]) ? 0 : -1;
      if (o.type === 'metal' || o.type === 'leather') return '<button type="button" role="radio" class="metal-btn" data-k="' + o.key + '" data-v="' + v + '" aria-checked="' + on + '" tabindex="' + tab + '"><span class="dot ' + Y.metalClass(v) + '" aria-hidden="true"></span>' + v + '</button>';
      var extra = o.prices ? ' <span class="muted" style="margin-left:6px">' + Y.money(o.prices[v]) + '</span>' : '';
      return '<button type="button" role="radio" class="size-btn' + (o.type === 'pill' ? ' is-pill' : '') + (so ? ' is-soldout' : '') + '" data-k="' + o.key + '" data-v="' + v + '" aria-checked="' + on + '" tabindex="' + tab + '"' + (so ? ' aria-describedby="so-note"' : '') + '>' + v + extra +
        (so ? '<svg viewBox="0 0 52 52" preserveAspectRatio="none" aria-hidden="true"><path d="M0 52 52 0"/></svg><span class="sr-only"> (indisponible)</span>' : '') + '</button>';
    }).join('');
    return '<div class="opt" data-opt="' + o.key + '"><div role="radiogroup" aria-labelledby="lbl-' + o.key + '">' + head + '<div class="opt__values">' + vals + '</div></div>' +
      (o.type === 'metal' && o.values.length > 1 ? '<p class="opt__note" data-metal-note></p>' : '') +
      (o.type === 'size' ? '<p class="opt__note" data-size-note aria-live="polite"></p>' : '') + '</div>';
  }

  /* ---------- rendu ---------- */
  function render() {
    var price = Y.priceFor(p, sel);
    var g = p.gallery;
    var html = '<div class="wrap pdp"><div class="grid pdp__in">' +
      '<section class="gallery" aria-label="Images de ' + p.name + '"><div class="gallery__track" id="g-track">' +
      g.map(function (it, i) { return '<button type="button" class="gallery__item" data-i="' + i + '" data-cursor="Zoom" aria-label="Agrandir l’image ' + (i + 1) + ' sur ' + g.length + '\u202F: ' + it.label + '">' + galleryImg(it, i) + '<span class="tag label">' + (i + 1) + ' / ' + g.length + ' · ' + it.label + '</span></button>'; }).join('') +
      '</div><p class="gallery__count label" aria-hidden="true"><span id="g-cur">1</span> / ' + g.length + '</p><div class="gallery__dots" aria-hidden="true"><span id="g-bar" style="width:' + (100 / g.length) + '%"></span></div></section>' +
      '<div class="buy" id="buy">' +
      '<nav aria-label="Fil d’Ariane"><ol class="crumbs"><li><a href="index.html">Accueil</a></li><li><a href="collection.html?type=' + p.type + '">' + p.typeLabel + (p.type === 'ecrin' ? 's' : 's').replace('ss', 's') + '</a></li><li aria-current="page">' + p.name + '</li></ol></nav>' +
      '<h1 class="buy__title">' + p.name + '</h1>' +
      '<p class="buy__tagline">' + p.tagline + '</p>' +
      '<p class="buy__price"><span class="price" id="b-price">' + Y.money(price) + '</span><small>' + (p.css ? 'TTC' : 'TTC · or 18&nbsp;k au cours du jour inclus') + '</small></p>' +
      '<p class="buy__make" id="b-make"></p>' +
      '<ul class="buy__badges" aria-label="Points clés">' + (p.css ? '<li>Cuir tanné végétal</li><li>Couture main</li><li>4 compartiments</li>' : '<li>Or 18&nbsp;k recyclé</li><li>Fait à Paris 3<sup>e</sup></li><li>' + (p.engraving ? 'Gravure offerte' : 'Réparation à vie') + '</li>') + '</ul>' +
      p.options.map(optHTML).join('') +
      '<div id="notify" hidden></div>' +
      (p.engraving ? engraveHTML() : '') +
      '<div class="buy__actions"><div class="qty qty--lg" role="group" aria-label="Quantité"><button type="button" data-qty="-1" aria-label="Diminuer la quantité">' + ICON.minus + '</button><output id="b-qty" aria-live="polite">1</output><button type="button" data-qty="1" aria-label="Augmenter la quantité">' + ICON.plusS + '</button></div>' +
      '<button type="button" class="btn" id="atc">Ajouter<span class="btn__rest"> au panier</span><span class="btn__price price" id="atc-price">' + Y.money(price) + '</span></button></div>' +
      '<div class="delivery">' +
      '<div class="delivery__row"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M1 5h11v9H1zM12 8h4l3 3v3h-7"/><circle cx="5" cy="15.5" r="1.6"/><circle cx="15" cy="15.5" r="1.6"/></svg><p id="b-eta"></p></div>' +
      '<div class="delivery__row"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 1.5 3 4v5.5c0 4.2 3 7.6 7 9 4-1.4 7-4.8 7-9V4z"/><path d="M6.8 10l2.3 2.3 4.3-4.6"/></svg><p><strong>Livraison assurée offerte</strong> · <button type="button" data-open-drawer="returns-drawer">Retours 30&nbsp;jours</button><br><span class="muted">Express offerte dès 800&nbsp;€ · paiement en 3 fois sans frais</span></p></div>' +
      '<div class="delivery__row"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 2 18 10 10 18 2 10z"/><path d="M10 6 14 10 10 14 6 10z"/></svg><p>Poinçonnée à Paris, livrée dans un écrin en lin avec son certificat. <span class="muted">Réparation à vie.</span></p></div>' +
      '</div>' +
      accHTML() +
      '</div></div></div>' +
      assureHTML() + savoirHTML() + withHTML();
    rootEl.innerHTML = html;
    rootEl.setAttribute('aria-busy', 'false');
    document.title = p.name + ' · ' + Y.money(Y.minPrice(p)).replace(/\s/g, ' ') + ' · Ysaure, joaillerie fine';
    var md = document.querySelector('meta[name="description"]'); if (md) md.setAttribute('content', p.name + ' en or 18 carats recyclé, fabriqué à Paris. ' + p.short.replace(/&nbsp;/g, '\u00A0').replace(/&#8239;/g, '\u202F').replace(/<[^>]+>/g, ''));
    update();
    bind();
    Y.initQuick(rootEl); Y.observeReveals(rootEl);
  }
  function engraveHTML() {
    return '<div class="engrave"><div class="engrave__row"><div>' +
      '<label class="check"><input type="checkbox" id="eng-on"><span>Ajouter une gravure <span class="muted">· offerte</span></span></label>' +
      '<div class="engrave__field" id="eng-field"><div><label class="sr-only" for="eng-text">Texte de la gravure, 12 caractères maximum</label>' +
      '<input type="text" id="eng-text" maxlength="12" placeholder="C. · 12.06.26" autocomplete="off" tabindex="-1" aria-describedby="eng-help">' +
      '<small id="eng-help"><span>Gravé à la main, à l’intérieur</span><span><span id="eng-c">0</span>/12</span></small></div></div></div>' +
      '<svg class="engrave__preview" viewBox="0 0 120 84" aria-hidden="true"><defs><path id="eng-path" d="M22 40 A38 20 0 0 0 98 40"/></defs>' +
      '<ellipse cx="60" cy="42" rx="50" ry="30" fill="none" stroke="#C9A45C" stroke-width="7"/><ellipse cx="60" cy="42" rx="44" ry="25" fill="none" stroke="#A8874F" stroke-width="1"/>' +
      '<ellipse cx="60" cy="42" rx="53.5" ry="33.5" fill="none" stroke="#A8874F" stroke-width=".6"/>' +
      '<text><textPath href="#eng-path" startOffset="50%" text-anchor="middle" id="eng-prev">Votre texte</textPath></text></svg></div></div>';
  }
  function accHTML() {
    var items = [['details', 'Détails & dimensions'], ['mat', 'Matières & traçabilité'], ['care', 'Entretien'], ['ship', 'Livraison & retours']];
    return '<div class="acc">' + items.map(function (it, i) {
      var open = i === 0;
      return '<div class="acc__item"><h2 style="margin:0"><button type="button" class="acc__btn" id="acc-b-' + it[0] + '" aria-expanded="' + open + '" aria-controls="acc-p-' + it[0] + '">' + it[1] + ICON.plus + '</button></h2>' +
        '<div class="acc__panel' + (open ? ' is-open' : '') + '" id="acc-p-' + it[0] + '" role="region" aria-labelledby="acc-b-' + it[0] + '"' + (open ? '' : ' inert') + '><div><div class="acc__inner">' + p.acc[it[0]] +
        (it[0] === 'ship' ? '<p><button type="button" data-open-drawer="returns-drawer">Lire la politique de retour complète</button></p>' : '') + '</div></div></div></div>';
    }).join('') + '</div>';
  }
  function assureHTML() { var t = document.getElementById('tpl-assure'); return t ? t.innerHTML : ''; }
  function savoirHTML() {
    if (p.css) return '';
    return '<section class="savoir on-emerald section" aria-labelledby="sv-t"><div class="wrap grid savoir__in">' +
      '<div class="savoir__text"><p class="eyebrow label">Derrière la pièce</p><h2 class="h2 lines" id="sv-t"><span class="ln"><span>Trois semaines,</span></span><span class="ln"><span><em>quatre</em> mains.</span></span></h2>' +
      '<p class="muted fade">Votre ' + p.name + ' n’existe pas encore&nbsp;: elle sera fondue pour vous, à votre taille, dans notre atelier du Marais.</p></div>' +
      '<ol class="savoir__steps">' +
      '<li class="fade"><span class="savoir__n">01</span><strong>Fonte</strong><p>L’or recyclé 18&nbsp;k est coulé en lingot, puis laminé à l’épaisseur voulue.</p><span class="label">Jours 1 à 4</span></li>' +
      '<li class="fade d1"><span class="savoir__n">02</span><strong>Façonnage</strong><p>Mise en forme, martelage ou sertissage à l’établi, à la main.</p><span class="label">Jours 5 à 12</span></li>' +
      '<li class="fade d2"><span class="savoir__n">03</span><strong>Poinçon &amp; écrin</strong><p>Contrôle à la Garantie de Paris, polissage, gravure, mise en écrin.</p><span class="label">Jours 13 à 15</span></li>' +
      '</ol>' +
      '<figure class="savoir__media reveal-img">' + Y.imgTag({ base: 'atelier-crop', widths: [800, 1152], ratio: [1152, 560], alt: 'Chevalière en cours de limage à l’établi', sizes: '(max-width: 960px) 100vw, 40vw' }) + '</figure>' +
      '</div></section>';
  }
  function withHTML() {
    var w = (p.with || []).map(D.get).filter(Boolean).slice(0, 2);
    if (!w.length) return '';
    return '<section class="with-sec" aria-labelledby="with-t"><div class="with wrap"><div class="with__head"><h2 class="h2 lines" id="with-t"><span class="ln"><span>Se porte <em>avec</em></span></span></h2><a class="link" href="collection.html">Toute la collection ' + ICON.arrow + '</a></div>' +
      '<div class="with__grid">' + w.map(function (x) { return Y.cardHTML(x, { uid: 'w', sizes: '(max-width: 960px) 50vw, 40vw' }); }).join('') + '</div></div></section>';
  }
  function reviewsHTML() {
    var R = {
      'jonc-sillon': [['Le jonc a pris en quelques semaines la forme exacte de mon doigt.', 'Camille R.', 'Or jaune, T. 54'], ['Plus fin qu’en photo, ce qui est une bonne nouvelle. Le martelage accroche la lumière.', 'Julien P.', 'Or blanc, T. 58']],
      'bague-ecume': [['La perle n’est pas ronde. C’est précisément ce que je cherchais.', 'Inès M.', 'Or jaune, T. 52'], ['On m’a envoyé deux photos de perles avant de monter la bague. Rare.', 'Sophie L.', 'Or blanc, T. 54']],
      'chevaliere-heritage': [['La gravure est profonde, nette, faite à la main. Elle vieillira bien.', 'Thomas B.', 'T. 60']]
    }[p.handle] || [['Emballage sobre, pièce plus belle encore en vrai. Livrée en avance.', 'Claire V.', p.name], ['Le service après-vente a raccourci la chaîne sans frais, en quatre jours.', 'Marc T.', p.name]];
    return '<section class="pdp-reviews wrap" aria-labelledby="rv-t"><div class="grid pdp-reviews__in"><div class="pdp-reviews__head"><p class="eyebrow label">Avis, exemples fictifs</p><h2 class="h3" id="rv-t">Ce qu’on en dit <em>(fictif)</em></h2><p class="muted" style="margin-top:14px;font-size:14px">Avis rédigés pour la démonstration&#8239;: ils ne proviennent pas de clients réels.</p></div>' +
      '<div class="pdp-reviews__list">' + R.map(function (r) { return '<figure class="pdp-review"><blockquote><p>«&#8239;' + r[0] + '&#8239;»</p></blockquote><figcaption><span>' + r[1] + '</span><span>' + r[2] + '</span></figcaption></figure>'; }).join('') + '</div></div></section>';
  }

  /* ---------- mises à jour ---------- */
  function sizeOpt() { return p.options.filter(function (o) { return o.type === 'size'; })[0]; }
  function isSoldout() { var so = sizeOpt(); return so && so.soldout && sel.taille && so.soldout.indexOf(sel.taille) > -1; }
  function lead() {
    if (p.lead === 'stock') return 'stock';
    if (p.instock) { var k = Object.keys(p.instock)[0]; if (sel[k] === p.instock[k]) return 'stock'; }
    return 'made';
  }
  function update() {
    var price = Y.priceFor(p, sel), total = price * qty;
    $('#b-price').textContent = Y.money(price);
    $('#atc-price').textContent = Y.money(total);
    $('#b-qty').textContent = qty;
    var l = lead();
    $('#b-make').textContent = l === 'stock' ? 'En stock à l’atelier, expédié sous 24 h ouvrées' : 'Fabriqué à la commande, expédié sous 3 semaines';
    var e = Y.estimateText(l);
    $('#b-eta').innerHTML = '<strong>' + e.lead + '</strong> → livraison estimée ' + e.range + '.';
    p.options.forEach(function (o) { var s = $('[data-sel="' + o.key + '"]'); if (s) s.textContent = sel[o.key] ? Y.optLabel(o.key, sel[o.key]) : ''; });
    var mn = $('[data-metal-note]'); if (mn) mn.textContent = sel.metal && sel.metal !== 'Or jaune' ? 'Visuels présentés en or jaune. La pièce vous sera livrée en ' + sel.metal.toLowerCase() + '.' : '';
    var atc = $('#atc'), so = isSoldout(), notify = $('#notify');
    atc.setAttribute('aria-disabled', so ? 'true' : 'false');
    if (so) { atc.innerHTML = 'Indisponible dans cette taille<span class="btn__price price" id="atc-price">' + Y.money(Y.priceFor(p, sel) * qty) + '</span>'; } else { atc.innerHTML = 'Ajouter<span class="btn__rest"> au panier</span><span class="btn__price price" id="atc-price">' + Y.money(Y.priceFor(p, sel) * qty) + '</span>'; }
    if (so) {
      notify.hidden = false;
      notify.innerHTML = '<div class="notify" id="so-note"><p>La taille ' + sel.taille + ' est à l’établi&#8239;: nouvelle série attendue mi-janvier.</p>' +
        '<form class="underline-form" data-notify novalidate><div class="underline-form__row"><label class="sr-only" for="n-email">Adresse e-mail pour être prévenu</label><input type="email" id="n-email" placeholder="Votre e-mail" autocomplete="email"><button type="submit">Prévenez-moi</button></div><p class="form-msg" role="status" aria-live="polite"></p></form></div>';
    } else { notify.hidden = true; notify.innerHTML = ''; }
    // galerie de l'écrin : coloris
    $$('.case').forEach(function (c) { if (sel.coloris) c.setAttribute('data-c', sel.coloris); });
    updateSticky();
  }
  function updateSticky() {
    var s = $('#sticky-atc'), price = Y.priceFor(p, sel) * qty;
    var sizeMissing = sizeOpt() && !sel.taille;
    s.innerHTML = '<div><p class="sticky-atc__name">' + p.name + '</p><p class="sticky-atc__meta"><span class="price">' + Y.money(price) + '</span>' + (sel.metal ? ' · ' + sel.metal : '') + (sel.taille ? ' · T. ' + sel.taille : '') + '</p></div>' +
      '<button type="button" class="btn" id="sticky-btn"' + (isSoldout() ? ' aria-disabled="true"' : '') + '>' + (sizeMissing ? 'Choisir la taille' : isSoldout() ? 'Indisponible' : 'Ajouter') + '</button>';
  }

  function requireSize() {
    var so = sizeOpt();
    if (so && !sel.taille) {
      var n = $('[data-size-note]'); n.textContent = 'Choisissez une taille pour continuer.'; n.style.color = '#9A2B1E';
      var grp = $('[data-opt="taille"]');
      grp.scrollIntoView({ behavior: Y.reduce.matches ? 'auto' : 'smooth', block: 'center' });
      setTimeout(function () { var b = $('[data-opt="taille"] [role="radio"]'); if (b) b.focus({ preventScroll: true }); }, 400);
      return false;
    }
    return true;
  }
  function add() {
    if (!requireSize()) return;
    if (isSoldout()) { var i = $('#n-email'); if (i) i.focus(); return; }
    if (engrave.on && !engrave.text.trim()) { var t = $('#eng-text'); t.focus(); t.setAttribute('aria-invalid', 'true'); $('#eng-help span').textContent = 'Indiquez le texte à graver, ou décochez la gravure.'; return; }
    var btn = $('#atc');
    btn.setAttribute('aria-busy', 'true');
    Y.addToCart(p.handle, Object.assign({}, sel), qty, engrave.on ? engrave.text.trim() : '');
    setTimeout(function () { btn.removeAttribute('aria-busy'); }, 400);
  }

  /* ---------- liaisons ---------- */
  function bind() {
    // options : boutons radio avec flèches
    $$('[role="radiogroup"]', rootEl).forEach(function (g) {
      var radios = $$('[role="radio"]', g);
      var choose = function (b, focus) {
        sel[b.dataset.k] = b.dataset.v;
        radios.forEach(function (r) { var on = r === b; r.setAttribute('aria-checked', on); r.tabIndex = on ? 0 : -1; });
        if (focus) b.focus();
        if (b.dataset.k === 'taille') { var n = $('[data-size-note]'); n.textContent = ''; n.style.color = ''; }
        update();
      };
      radios.forEach(function (b, i) {
        b.addEventListener('click', function () { choose(b); });
        b.addEventListener('keydown', function (e) {
          var d = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
          if (d) { e.preventDefault(); choose(radios[(i + d + radios.length) % radios.length], true); }
        });
      });
    });
    // quantité
    $$('[data-qty]', rootEl).forEach(function (b) { b.addEventListener('click', function () { qty = Math.max(1, Math.min(5, qty + (+b.dataset.qty))); update(); }); });
    $('#atc').addEventListener('click', add);
    // gravure
    var eo = $('#eng-on');
    if (eo) {
      eo.addEventListener('change', function () {
        engrave.on = eo.checked; $('#eng-field').classList.toggle('is-open', eo.checked);
        var t = $('#eng-text'); t.tabIndex = eo.checked ? 0 : -1; if (eo.checked) setTimeout(function () { t.focus(); }, 250);
      });
      $('#eng-text').addEventListener('input', function () {
        var v = this.value.replace(/[^\p{L}\p{N} .,'’&\-·♡]/gu, ''); if (v !== this.value) this.value = v;
        engrave.text = v; $('#eng-c').textContent = v.length; $('#eng-prev').textContent = v || 'Votre texte';
        this.removeAttribute('aria-invalid'); $('#eng-help span').textContent = 'Gravé à la main, à l’intérieur';
      });
    }
    // accordéons
    $$('.acc__btn', rootEl).forEach(function (b) {
      b.addEventListener('click', function () {
        var open = b.getAttribute('aria-expanded') !== 'true', panel = document.getElementById(b.getAttribute('aria-controls'));
        b.setAttribute('aria-expanded', open); panel.classList.toggle('is-open', open);
        if (open) panel.removeAttribute('inert'); else panel.setAttribute('inert', '');
      });
    });
    // prévenez-moi
    rootEl.addEventListener('submit', function (e) {
      var f = e.target.closest('[data-notify]'); if (!f) return; e.preventDefault();
      var i = $('input', f), m = $('.form-msg', f);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(i.value.trim())) { m.textContent = 'Indiquez une adresse e-mail valide.'; m.classList.add('is-error'); i.setAttribute('aria-invalid', 'true'); i.focus(); return; }
      m.classList.remove('is-error'); i.removeAttribute('aria-invalid'); f.classList.add('is-done');
      m.textContent = 'C’est noté. Démo\u202F: aucune adresse n’est enregistrée.';
    });
    // galerie : compteur mobile + lightbox
    var track = $('#g-track'), items = $$('.gallery__item', track), cur = $('#g-cur'), bar = $('#g-bar');
    track.addEventListener('scroll', function () {
      var i = Math.round(track.scrollLeft / track.clientWidth);
      cur.textContent = i + 1; bar.style.transform = 'translateX(' + (i * 100) + '%)';
    }, { passive: true });
    items.forEach(function (it) { it.addEventListener('click', function () { openLb(+it.dataset.i, it); }); });
    // ATC collant (mobile)
    var sticky = $('#sticky-atc');
    if ('IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (en) {
        var e = en[0], past = !e.isIntersecting && e.boundingClientRect.top < 0;
        sticky.classList.toggle('is-on', past); sticky.setAttribute('aria-hidden', past ? 'false' : 'true');
        $$('button', sticky).forEach(function (b) { b.tabIndex = past ? 0 : -1; });
      });
      io.observe($('.buy__actions'));
    }
    sticky.addEventListener('click', function (e) { if (e.target.closest('#sticky-btn')) add(); });
  }

  /* ---------- lightbox ---------- */
  var lb = $('#lightbox'), lbi = 0;
  function showLb(i) {
    lbi = (i + p.gallery.length) % p.gallery.length;
    $('#lb-fig').innerHTML = galleryImg(p.gallery[lbi], 1, true);
    $('#lb-count').textContent = (lbi + 1) + ' / ' + p.gallery.length + ' · ' + p.gallery[lbi].label;
  }
  function openLb(i, trigger) { showLb(i); Y.openLayer(lb, { returnTo: trigger, focus: '.close-x' }); }
  $('#lb-prev').addEventListener('click', function () { showLb(lbi - 1); });
  $('#lb-next').addEventListener('click', function () { showLb(lbi + 1); });
  lb.addEventListener('keydown', function (e) { if (e.key === 'ArrowLeft') showLb(lbi - 1); if (e.key === 'ArrowRight') showLb(lbi + 1); });

  render();
})();
