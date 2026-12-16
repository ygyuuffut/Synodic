/* Reusable owned portrait face. Compatibility views pass data, never child DOM. */
(function () {
  'use strict';
  var api = LUNAR.api.moonshine;
  var colors = Object.freeze({
    Chaos: '#e26d36', Grace: '#5194e1', Harmony: '#4fbf60',
    Balance: '#b88cf2', Logic: '#f6de89', Instinct: '#e6a14d',
    Worship: '#e85aa0', Item: '#7e57db', Condition: '#c08848', Alpha: '#7e57db'
  });

  function color(family) {
    return colors[family] || '#7e57db';
  }
  function span(name) {
    var el = document.createElement('span');
    el.className = 'MOONSHINE-card-thumbnail-' + name;
    return el;
  }
  function text(el, value) {
    if (el._sourceText !== value) {
      el.textContent = value;
      el._sourceText = value;
    }
  }
  function resource(el) {
    var own = el._thumbnail;
    if (!own) return;
    if (!own.dto.image) {
      if (own.source) {
        own.source = '';
        own.image.removeAttribute('src');
      }
      own.image.hidden = true;
      return;
    }
    var viewport = api.viewport();
    var width = Math.max(90, (viewport ? viewport.width : 360) * .4);
    var source = api.cards.art(own.dto.image, width, width * 140 / 108);
    if (own.source !== source) {
      own.source = source;
      own.image.hidden = !source;
      if (source) own.image.src = source;
      else own.image.removeAttribute('src');
    }
  }
  function update(el, dto) {
    var own = el._thumbnail;
    if (own && own.dto === dto) {
      resource(el);
      return el;
    }
    if (!own) {
      var image = document.createElement('img');
      var rail = span('rail'), cost = span('cost'), titleBox = span('title-box');
      var title = span('title'), uses = span('uses');
      image.className = 'MOONSHINE-card-thumbnail-image';
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.hidden = true;
      image.addEventListener('error', function () { image.hidden = true; });
      image.addEventListener('load', function () { image.hidden = false; });
      cost.translate = false;
      uses.translate = false;
      titleBox.append(title);
      rail.append(cost, titleBox, uses);
      el.append(image, rail);
      own = el._thumbnail = { image: image, rail: rail, cost: cost, title: title, uses: uses, source: null };
    }

    own.dto = dto;
    el.dataset.msComponent = 'card';
    el.dataset.msVariant = 'thumbnail';
    el.classList.add('MOONSHINE-card-thumbnail');
    el.dataset.revealed = String(dto.revealed);
    el.disabled = !dto.revealed;
    el.style.setProperty('--ms-card-color', dto.revealed ? color(dto.family) : '#4d4d4d');
    if (!dto.revealed && !own.lock) {
      own.lock = MOONSHINE_SYMBOLS.outlined('lock');
      own.lock.className.baseVal = 'MOONSHINE-card-thumbnail-lock';
      el.prepend(own.lock);
    }
    if (own.lock) own.lock.toggleAttribute('hidden', dto.revealed);

    text(own.title, dto.name);
    own.title.title = dto.name;
    own.title.dataset.long = String(dto.name.length > 45);
    if (own.rewardArt) { own.rewardArt.remove(); own.rewardArt = null; }
    if (dto.decline || dto.boonId) {
      own.rewardArt = MOONSHINE_ACTION_COMPONENTS.upgradeArt({id:dto.boonId || 'NONE'});
      el.prepend(own.rewardArt);
      own.cost.replaceChildren(MOONSHINE_SYMBOLS.outlined(dto.decline ? 'character_arrow_right' : 'build_circle'));
    }
    // A missing display price does not make a condition playable or change sorting.
    var price = dto.revealed && !own.rewardArt ? dto.cost || {value:0, magnitude:'0', kind:'zero'} : null;
    own.cost.hidden = !price && !own.rewardArt;
    own.uses.hidden = !dto.uses;
    if (price) {
      text(own.cost, price.magnitude);
      own.cost.dataset.kind = price.kind;
      own.rail.style.setProperty('--ms-cost-scale', String(Math.min(1, 2 / price.magnitude.length)));
      own.cost.setAttribute('aria-label', 'Cost ' + price.value);
    } else {
      own.cost._sourceText = null;
      delete own.cost.dataset.kind;
      own.cost.removeAttribute('aria-label');
      own.rail.style.removeProperty('--ms-cost-scale');
    }
    if (dto.uses) {
      var limited = dto.uses.kind === 'limited';
      var label = limited ? dto.uses.remaining + '/' + dto.uses.maximum : 'Inf.';
      text(own.uses, label);
      own.uses.style.setProperty('--ms-uses-scale', String(Math.min(1, 4 / label.length)));
      own.uses.setAttribute('aria-label', limited
        ? dto.uses.remaining + ' of ' + dto.uses.maximum + ' uses remaining' : 'Unlimited uses');
    }
    el.setAttribute('aria-label', dto.revealed
      ? dto.name + (price ? ', cost ' + price.value : '') + (dto.uses ? ', ' + own.uses.getAttribute('aria-label') : '')
      : 'Undiscovered card');
    resource(el);
    return el;
  }
  function create(dto, options) {
    var el = document.createElement('button');
    el.type = 'button';
    el.setAttribute('data-MOONSHINE-owned', '');
    update(el, dto);
    if (options && options.onActivate) el.addEventListener('click', options.onActivate);
    return el;
  }
  // Empty slots only: the compatibility shell never creates a card face.
  function slots(entries, register) {
    return entries.map(function (entry, index) {
      var action = entry.revealed ? register(entry.card) : null;
      return '<button type="button" data-ms-component="card" data-ms-variant="thumbnail" class="stg-mc-card'
        + (entry.revealed ? '' : ' stg-mc-card--locked') + '" data-ms-card-slot="' + index + '"'
        + (action === null ? ' disabled' : ' data-card-index="' + action + '"') + '></button>';
    }).join('');
  }
  function bindSlots(root, entries) {
    root.querySelectorAll('[data-ms-card-slot]').forEach(function (el) {
      el._moonshineThumbnail = entries[Number(el.dataset.msCardSlot)].thumbnail;
    });
  }
  window.MOONSHINE_CARD_THUMBNAIL = Object.freeze({
    create: create, update: update, slots: slots, bindSlots: bindSlots, color: color,
    resources: function (root) { root.querySelectorAll('.MOONSHINE-card-thumbnail').forEach(resource); }
  });
})();
