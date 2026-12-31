/* Reusable owned portrait face. Compatibility views pass data, never child DOM. */
(function () {
  'use strict';
  var api = LUNAR.api.moonshine;
  var colors = Object.freeze({
    Chaos: '#e26d36', Grace: '#5194e1', Harmony: '#4fbf60',
    Balance: '#b88cf2', Logic: '#f6de89', Instinct: '#e6a14d',
    Worship: '#c982c8', Alpha: '#949ab8', Condition: '#cea67e',
    Ally: '#7e57db', Item: '#7e57db'
  });

  // A Full Version teaser never resolves the underlying card, even on resource refresh.
  var fullVersionFace = Object.freeze({ fullVersion: true, revealed: false, name: 'Available in Full Version' });
  // Lavender Small / Default-NONE has no card family, image, price or use counter.
  var declineFace = Object.freeze({ decline: true, revealed: true, name: 'NONE' });

  // VP010 Giantess Page Unlocked / Settings Navigation and Gallery / Info-Card.
  var archivePaths = Object.freeze({
    // Lavender Cards-Display / Small / Sample-Undiscovered1, top-right bag.
    catalog_full_version: 'M0.287,-0.065C0.253,-0.065 0.224,-0.076 0.2,-0.1C0.176,-0.124 0.165,-0.153 0.165,-0.188L0.165,-0.621C0.165,-0.655 0.176,-0.684 0.2,-0.708C0.224,-0.732 0.253,-0.744 0.287,-0.744L0.326,-0.744L0.326,-0.76C0.328,-0.808 0.345,-0.849 0.377,-0.883C0.41,-0.918 0.45,-0.935 0.5,-0.935C0.547,-0.935 0.588,-0.919 0.621,-0.887C0.654,-0.856 0.672,-0.816 0.674,-0.769L0.674,-0.744L0.713,-0.744C0.747,-0.744 0.776,-0.732 0.8,-0.708C0.824,-0.684 0.835,-0.655 0.835,-0.621L0.835,-0.188C0.835,-0.153 0.824,-0.124 0.8,-0.1C0.776,-0.076 0.747,-0.065 0.712,-0.065L0.287,-0.065ZM0.287,-0.188L0.713,-0.188L0.713,-0.621L0.674,-0.621L0.674,-0.582C0.674,-0.565 0.668,-0.551 0.656,-0.539C0.644,-0.527 0.63,-0.521 0.613,-0.521C0.596,-0.521 0.581,-0.527 0.569,-0.539C0.557,-0.551 0.551,-0.565 0.551,-0.582L0.551,-0.621L0.449,-0.621L0.449,-0.582C0.449,-0.565 0.443,-0.551 0.431,-0.539C0.419,-0.527 0.405,-0.521 0.388,-0.521C0.371,-0.521 0.356,-0.527 0.344,-0.539C0.332,-0.551 0.326,-0.565 0.326,-0.582L0.326,-0.621L0.287,-0.621L0.287,-0.188ZM0.45,-0.744L0.55,-0.744L0.55,-0.769C0.548,-0.781 0.542,-0.791 0.533,-0.8C0.524,-0.808 0.513,-0.812 0.5,-0.812C0.487,-0.812 0.476,-0.808 0.467,-0.8C0.458,-0.791 0.452,-0.781 0.45,-0.769L0.45,-0.744ZM0.287,-0.188L0.287,-0.621L0.287,-0.188Z',
    catalog_album: 'M0.228,-0.142C0.204,-0.142 0.184,-0.15 0.167,-0.167C0.15,-0.184 0.142,-0.205 0.142,-0.228L0.142,-0.772C0.142,-0.795 0.15,-0.816 0.167,-0.833C0.184,-0.85 0.204,-0.858 0.228,-0.858L0.772,-0.858C0.796,-0.858 0.816,-0.85 0.833,-0.833C0.85,-0.816 0.858,-0.795 0.858,-0.772L0.858,-0.228C0.858,-0.205 0.85,-0.184 0.833,-0.167C0.816,-0.15 0.796,-0.142 0.772,-0.142L0.228,-0.142ZM0.228,-0.228L0.772,-0.228L0.772,-0.772L0.228,-0.772L0.228,-0.228ZM0.271,-0.297L0.729,-0.297L0.575,-0.505L0.462,-0.355L0.388,-0.455L0.271,-0.297ZM0.228,-0.228L0.228,-0.772L0.228,-0.228Z',
    catalog_giantess: 'M0.499,-0.278C0.59,-0.278 0.666,-0.309 0.729,-0.372C0.791,-0.434 0.822,-0.51 0.822,-0.599C0.822,-0.618 0.821,-0.636 0.818,-0.654C0.815,-0.672 0.81,-0.69 0.804,-0.707C0.785,-0.696 0.766,-0.687 0.746,-0.681C0.726,-0.675 0.706,-0.672 0.684,-0.672C0.646,-0.672 0.611,-0.68 0.58,-0.697C0.548,-0.713 0.521,-0.737 0.5,-0.769C0.477,-0.737 0.45,-0.713 0.419,-0.697C0.387,-0.68 0.353,-0.672 0.316,-0.672C0.294,-0.672 0.274,-0.675 0.254,-0.681C0.234,-0.687 0.215,-0.696 0.197,-0.707C0.19,-0.692 0.185,-0.676 0.183,-0.658C0.18,-0.64 0.178,-0.621 0.178,-0.599C0.178,-0.509 0.209,-0.433 0.272,-0.371C0.334,-0.309 0.41,-0.278 0.499,-0.278ZM0.376,-0.524C0.39,-0.524 0.402,-0.529 0.412,-0.539C0.422,-0.549 0.427,-0.561 0.427,-0.575C0.427,-0.589 0.422,-0.601 0.412,-0.611C0.403,-0.621 0.391,-0.626 0.376,-0.626C0.362,-0.626 0.35,-0.621 0.34,-0.611C0.33,-0.601 0.326,-0.589 0.326,-0.575C0.326,-0.561 0.33,-0.549 0.34,-0.539C0.35,-0.529 0.362,-0.524 0.376,-0.524ZM0.624,-0.524C0.638,-0.524 0.65,-0.529 0.66,-0.539C0.67,-0.549 0.674,-0.561 0.674,-0.575C0.674,-0.589 0.67,-0.601 0.66,-0.611C0.65,-0.621 0.638,-0.626 0.624,-0.626C0.61,-0.626 0.598,-0.621 0.588,-0.611C0.578,-0.601 0.573,-0.589 0.573,-0.575C0.573,-0.561 0.578,-0.549 0.588,-0.539C0.597,-0.529 0.609,-0.524 0.624,-0.524ZM0.316,-0.753C0.356,-0.753 0.391,-0.767 0.418,-0.795C0.446,-0.823 0.459,-0.858 0.459,-0.9L0.459,-0.922C0.415,-0.917 0.373,-0.903 0.335,-0.879C0.296,-0.855 0.262,-0.822 0.234,-0.78C0.248,-0.771 0.262,-0.764 0.276,-0.76C0.289,-0.755 0.303,-0.753 0.316,-0.753ZM0.684,-0.753C0.697,-0.753 0.71,-0.756 0.723,-0.76C0.737,-0.765 0.751,-0.772 0.767,-0.781C0.738,-0.822 0.704,-0.854 0.665,-0.879C0.626,-0.903 0.585,-0.918 0.541,-0.922L0.541,-0.9C0.541,-0.858 0.554,-0.823 0.581,-0.795C0.609,-0.767 0.643,-0.753 0.684,-0.753ZM0.088,-0.092C0.062,-0.092 0.04,-0.101 0.023,-0.12C0.005,-0.139 -0.002,-0.162 0.001,-0.187L0.048,-0.603C0.054,-0.66 0.07,-0.714 0.096,-0.763C0.122,-0.812 0.155,-0.855 0.195,-0.891C0.236,-0.928 0.282,-0.956 0.334,-0.977C0.386,-0.998 0.442,-1.008 0.5,-1.008C0.559,-1.008 0.614,-0.998 0.666,-0.977C0.718,-0.956 0.764,-0.928 0.805,-0.891C0.845,-0.855 0.878,-0.812 0.904,-0.763C0.93,-0.714 0.946,-0.66 0.952,-0.603L0.999,-0.187C1.002,-0.162 0.995,-0.139 0.978,-0.12C0.96,-0.101 0.939,-0.092 0.913,-0.092L0.088,-0.092ZM0.5,-0.192C0.413,-0.192 0.335,-0.216 0.268,-0.263C0.2,-0.311 0.15,-0.377 0.119,-0.461L0.088,-0.178L0.912,-0.178L0.881,-0.461C0.85,-0.377 0.8,-0.311 0.732,-0.263C0.665,-0.215 0.587,-0.192 0.5,-0.192ZM0.088,-0.178L0.912,-0.178L0.088,-0.178Z',
    catalog_info: 'M0.501,-0.325C0.516,-0.325 0.528,-0.33 0.537,-0.339C0.546,-0.349 0.551,-0.361 0.551,-0.375C0.551,-0.389 0.546,-0.401 0.536,-0.41C0.527,-0.419 0.515,-0.424 0.501,-0.424C0.487,-0.424 0.476,-0.419 0.466,-0.41C0.456,-0.401 0.452,-0.389 0.452,-0.375C0.452,-0.361 0.456,-0.349 0.466,-0.339C0.476,-0.33 0.487,-0.325 0.501,-0.325ZM0.465,-0.475L0.539,-0.475C0.539,-0.484 0.539,-0.492 0.54,-0.499C0.541,-0.506 0.543,-0.512 0.545,-0.517C0.548,-0.523 0.552,-0.529 0.556,-0.534C0.56,-0.54 0.566,-0.546 0.574,-0.554C0.586,-0.566 0.599,-0.579 0.611,-0.594C0.624,-0.608 0.631,-0.629 0.631,-0.656C0.631,-0.694 0.618,-0.723 0.593,-0.744C0.567,-0.765 0.537,-0.775 0.501,-0.775C0.467,-0.775 0.439,-0.765 0.416,-0.745C0.394,-0.725 0.378,-0.703 0.369,-0.678L0.436,-0.65C0.441,-0.661 0.448,-0.673 0.457,-0.686C0.467,-0.699 0.481,-0.706 0.501,-0.706C0.522,-0.706 0.537,-0.7 0.545,-0.689C0.554,-0.678 0.558,-0.666 0.558,-0.653C0.558,-0.638 0.552,-0.624 0.541,-0.613C0.529,-0.602 0.518,-0.591 0.507,-0.58C0.497,-0.571 0.49,-0.563 0.485,-0.557C0.48,-0.551 0.476,-0.544 0.472,-0.536C0.469,-0.528 0.467,-0.52 0.466,-0.511C0.466,-0.501 0.465,-0.489 0.465,-0.475ZM0.5,-0.038L0.347,-0.192L0.228,-0.192C0.205,-0.192 0.184,-0.2 0.167,-0.217C0.15,-0.234 0.142,-0.255 0.142,-0.278L0.142,-0.822C0.142,-0.845 0.15,-0.866 0.167,-0.883C0.184,-0.9 0.205,-0.908 0.228,-0.908L0.772,-0.908C0.796,-0.908 0.816,-0.9 0.833,-0.883C0.85,-0.866 0.858,-0.845 0.858,-0.822L0.858,-0.278C0.858,-0.255 0.85,-0.234 0.833,-0.217C0.816,-0.2 0.796,-0.192 0.772,-0.192L0.653,-0.192L0.5,-0.038ZM0.228,-0.278L0.382,-0.278L0.5,-0.16L0.617,-0.278L0.772,-0.278L0.772,-0.822L0.228,-0.822L0.228,-0.278Z'
  });
  function catalogSymbol(name) {
    if (!archivePaths[name]) return MOONSHINE_SYMBOLS.outlined(name);
    var svg = MOONSHINE_SYMBOLS.outlined('portrait_outline');
    svg.firstElementChild.setAttribute('d', archivePaths[name]);
    return svg;
  }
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
  function createRail() {
    var rail = span('rail'), cost = span('cost'), box = span('title-box'), title = span('title');
    cost.translate = false;
    box.append(title);
    rail.append(cost, box);
    return { rail: rail, cost: cost, title: title };
  }
  function setTitle(title, name) {
    text(title, name);
    title.title = name;
    title.dataset.long = String(name.length > 45);
  }
  function declineIcon() {
    var icon = MOONSHINE_ACTION_COMPONENTS.actionIcon('none');
    // Both master glyphs share this contour. The Actions row fixes its icons at 16px.
    icon.classList.remove('MOONSHINE-action-icon');
    return icon;
  }
  function markUpgrade(own, art) {
    art.classList.add('MOONSHINE-card-thumbnail-upgrade-art');
    // Center the master's unit-square paths independently of their text baseline.
    if (art.getAttribute('viewBox') === '0 -.944 1 1') art.setAttribute('viewBox', '0 -1 1 1');
    own.cost.classList.add('MOONSHINE-card-thumbnail-upgrade-badge');
    own.cost.replaceChildren(MOONSHINE_SYMBOLS.outlined('build_circle'));
  }
  // 011 is projected through the workspace. 023 and 027 mount the same face directly.
  function upgrade(record, art) {
    var el = document.createElement('button'), own = createRail();
    el.type = 'button';
    el.className = 'MOONSHINE-card-thumbnail';
    el.dataset.msComponent = 'card';
    el.dataset.msVariant = 'upgrade-thumbnail';
    el.setAttribute('aria-label', record.title);
    setTitle(own.title, record.title);
    art = art || MOONSHINE_WORKSPACE.window.STG_MOBILE_UPGRADES.cardSymbol(record.id);
    markUpgrade(own, art);
    el.append(art, own.rail);
    return el;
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
    var fullVersion = dto.fullVersion === true;
    if (fullVersion) dto = fullVersionFace;
    else if (dto.decline === true && dto.revealed && !dto.boonId) dto = declineFace;
    var own = el._thumbnail;
    if (own && own.dto === dto) {
      resource(el);
      return el;
    }
    if (!own) {
      var image = document.createElement('img');
      own = el._thumbnail = createRail();
      own.uses = span('uses');
      own.image = image;
      own.source = null;
      image.className = 'MOONSHINE-card-thumbnail-image';
      image.alt = '';
      image.loading = 'lazy';
      image.decoding = 'async';
      image.hidden = true;
      image.addEventListener('error', function () { image.hidden = true; });
      image.addEventListener('load', function () { image.hidden = false; });
      own.uses.translate = false;
      own.rail.append(own.uses);
      el.append(image, own.rail);
    }

    own.dto = dto;
    el.dataset.msComponent = 'card';
    el.dataset.msVariant = dto.boonId ? 'upgrade-thumbnail' : 'thumbnail';
    el.classList.add('MOONSHINE-card-thumbnail');
    el.dataset.revealed = String(dto.revealed);
    el.disabled = !dto.revealed && !fullVersion;
    el.toggleAttribute('data-ms-decline', dto === declineFace);
    el.toggleAttribute('data-ms-ally', dto.revealed && dto.family === 'Ally');
    if (dto.boonId) el.style.removeProperty('--ms-card-color');
    else el.style.setProperty('--ms-card-color', dto.revealed ? color(dto.family) : '#4d4d4d');
    if (!dto.revealed && !own.lock) {
      own.lock = MOONSHINE_SYMBOLS.outlined('lock');
      own.lock.className.baseVal = 'MOONSHINE-card-thumbnail-lock';
      el.prepend(own.lock);
    }
    if (own.lock) own.lock.toggleAttribute('hidden', dto.revealed);

    setTitle(own.title, dto.name);
    if (own.rewardArt) {
      own.rewardArt.remove();
      own.rewardArt = null;
      own.cost.classList.remove('MOONSHINE-card-thumbnail-upgrade-badge', 'MOONSHINE-card-thumbnail-decline-badge');
      own.cost.replaceChildren();
    }
    if (dto === declineFace) {
      own.rewardArt = declineIcon();
      own.rewardArt.classList.add('MOONSHINE-card-thumbnail-decline-art');
      own.cost.classList.add('MOONSHINE-card-thumbnail-decline-badge');
      own.cost.replaceChildren(declineIcon());
    } else if (dto.boonId) {
      own.rewardArt = MOONSHINE_ACTION_COMPONENTS.upgradeArt({id:dto.boonId});
      markUpgrade(own, own.rewardArt);
    }
    if (own.rewardArt) el.prepend(own.rewardArt);
    // A missing display price does not make a condition playable or change sorting.
    var price = dto.revealed && !own.rewardArt ? dto.cost || {value:0, magnitude:'0', kind:'zero'} : null;
    own.cost.hidden = !price && !own.rewardArt && !fullVersion;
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
      var health = dto.uses.kind === 'ally-health', limited = health || dto.uses.kind === 'limited';
      var label = limited ? dto.uses.remaining + '/' + dto.uses.maximum : 'Inf.';
      text(own.uses, label);
      own.uses.style.setProperty('--ms-uses-scale', String(Math.min(1, 4 / label.length)));
      own.uses.setAttribute('aria-label', health ? label+' HP' : limited
        ? dto.uses.remaining + ' of ' + dto.uses.maximum + ' uses remaining' : 'Unlimited uses');
    }
    if (own.counter) { own.counter.remove(); own.counter = null; }
    if (dto.catalogIcon && dto.revealed) {
      own.cost.replaceChildren(catalogSymbol(dto.catalogIcon));
      own.cost._sourceText = null;
      own.cost.removeAttribute('aria-label');
      delete own.cost.dataset.kind;
      own.cost.hidden = false;
      el.dataset.catalogIcon = dto.catalogIcon;
      own.image.style.filter = dto.blur ? 'blur(5px)' : '';
      if (dto.count) {
        own.counter = span('count');
        own.counter.translate = false;
        own.counter.textContent = dto.count;
        el.append(own.counter);
      }
      price = null;
    } else if (el.dataset.catalogIcon) {
      delete el.dataset.catalogIcon;
      own.image.style.filter = '';
    }
    if (fullVersion) {
      el.dataset.fullVersion = 'true';
      text(own.cost, '?');
      own.badge = catalogSymbol('catalog_full_version');
      own.badge.classList.add('MOONSHINE-card-thumbnail-full-version');
      el.append(own.badge);
    } else if (own.badge) {
      own.badge.remove();
      own.badge = null;
      delete el.dataset.fullVersion;
      if (own.cost.hidden) text(own.cost, '');
    }
    el.setAttribute('aria-label', fullVersion ? dto.name : dto.revealed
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
    create: create, update: update, upgrade: upgrade, catalogSymbol: catalogSymbol, slots: slots, bindSlots: bindSlots, color: color,
    resources: function (root) { root.querySelectorAll('.MOONSHINE-card-thumbnail').forEach(resource); }
  });
})();
