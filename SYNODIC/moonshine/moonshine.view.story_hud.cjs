/* Guide 020 chrome and the story-only profile/upgrade windows. */
(function () {
  'use strict';
  var api = LUNAR.api.moonshine;
  var panels = [];
  var chrome = null;

  function element(tag, part, text) {
    var node = document.createElement(tag);
    node.className = 'MOONSHINE-story-profile-' + part;
    if (text != null) node.textContent = text;
    return node;
  }

  function iconButton(label, icon, intent) {
    var button = element('button', 'icon-button');
    button.type = 'button';
    button.setAttribute('aria-label', label);
    button.setAttribute('aria-haspopup', 'dialog');
    if (intent) button.dataset.msChromeControl = intent;
    button.append(MOONSHINE_SYMBOLS.outlined(icon));
    return button;
  }

  function controls() {
    var row = element('div', 'launchers');
    var replay = iconButton('Replay animation', 'story_replay', 'story-replay');
    replay.removeAttribute('aria-haspopup');
    replay.hidden = true;
    var fit = iconButton('Fill screen', 'story_cover', 'story-fit');
    var motion = iconButton('Automatic playback', 'story_auto', 'story-motion');
    fit.removeAttribute('aria-haspopup');
    motion.removeAttribute('aria-haspopup');
    var skip = iconButton('Skip to choices', 'story_skip', 'story-skip');
    skip.removeAttribute('aria-haspopup');
    skip.hidden = true;
    var scanner = iconButton('Scan', 'scanner', 'story-scan');
    scanner.hidden = true;
    row.append(replay, fit, motion, scanner, iconButton('Player Profile', 'profile_person', 'story-info'),
      iconButton('In-Game Settings', 'profile_settings', 'story-menu'), skip);
    return row;
  }

  // One dissolve covers simultaneous changes to both optional controls.
  // Retire the previous copy immediately on reversal and keep live keys.
  function changeLayout(row, changes) {
    var changed = changes.some(function (item) { return item[0].hidden === item[1]; });
    if (!changed) return;
    if (row._layoutFade) row._layoutFade();
    var animate = row.isConnected && !row.hidden && row.parentElement.hasAttribute('data-ms-story-guide') &&
      !matchMedia('(prefers-reduced-motion: reduce)').matches;
    var old = animate && row.cloneNode(true);
    changes.forEach(function (item) { item[0].hidden = !item[1]; });
    var count = row.querySelectorAll('button:not([hidden])').length;
    row.dataset.hudCount = count;
    if (!animate) return;
    old.inert = true;
    old.setAttribute('aria-hidden','true');
    old.querySelectorAll('button').forEach(function (button) { button.removeAttribute('data-ms-chrome-control'); });
    row.after(old);
    var exit = MOONSHINE_ANIMATION.fade([old],1,0,200);
    var enter = MOONSHINE_ANIMATION.fade([row],0,1,200);
    function finish(){
      if (row._layoutFade !== finish) return;
      row._layoutFade = null;
      old.remove();exit.cancel();enter.cancel();
    }
    row._layoutFade = finish;
    enter.finished.then(finish,finish);
  }

  function syncMedia(row, visibility) {
    if (!row || row.hidden) return;
    var state = api.media.storyDisplay();
    var replay = row.querySelector('[data-ms-chrome-control="story-replay"]');
    // 031 borrows just the fit/motion pair. C-207 allows a combat override
    // even when there is no movie on the current turn.
    if (replay) {
      replay._replayKey = state.replayKey;
      changeLayout(row, [[replay, !!state.replayKey]].concat(visibility || []));
    }
    function update(control, value, label) {
      var button = row.querySelector('[data-ms-chrome-control="story-' + control + '"]');
      if (button.dataset.mode === value) return;
      button.dataset.mode = value;
      button.setAttribute('aria-label', label);
      button.replaceChildren(MOONSHINE_SYMBOLS.outlined('story_' + value));
    }
    update('fit', state.fit, state.fit === 'cover' ? 'Fill screen. Show full image' : 'Full image. Fill screen');
    update('motion', state.motion, {
      auto: 'Automatic playback. Always play animation', on: 'Always play animation. Use still image',
      off: 'Still image. Use automatic playback'
    }[state.motion]);
    var button = row.querySelector('[data-ms-chrome-control="story-motion"]');
    button.setAttribute('aria-disabled', String(button.disabled || !!replay && !state.animated));
  }

  function updateControls(row, loading, marion, skipAvailable) {
    row.querySelectorAll('button').forEach(function(button){button.disabled=loading;});
    var menu = row.querySelector('[data-ms-chrome-control="story-menu"]');
    row.querySelector('[data-ms-chrome-control="story-info"]').setAttribute('aria-label', marion ? 'Current Statistics' : 'Player Profile');
    var scanner = row.querySelector('[data-ms-chrome-control="story-scan"]');
    var visible = !marion && ['rectum','vagina'].includes(api.scan.source());
    var skip = row.querySelector('[data-ms-chrome-control="story-skip"]');
    skip.disabled = loading || !skipAvailable;
    syncMedia(row, [[menu, !marion], [scanner, visible], [skip, !!marion]]);
  }

  function enemyButton() {
    return iconButton('Giantess Status', 'profile_enemy', 'story-enemy');
  }

  function action(label, style, callback) {
    var button = element('button', 'action', label);
    button.type = 'button';
    MOONSHINE_COMPONENTS.button(button, { style: style, size: 'regular', appearance: 'panel' });
    button.addEventListener('click', callback);
    return button;
  }

  function focus(node) { if (node && node.isConnected) node.focus({ preventScroll: true }); }

  function close(layer, returnFocus) {
    if (panels[panels.length - 1] !== layer) return;
    panels.pop();
    api.logger.scope('MOONSHINE.profile').info('PROFILE_CLOSE',{kind:layer.scrim.dataset.profileWindow});
    layer.animation.cancel();
    layer.scrim.remove();
    if (layer.parent) layer.parent.inert = false;
    if (!panels.length) {
      api.timing.release('storyProfile');
      if (chrome) chrome.inert = false;
      chrome = null;
    }
    if (returnFocus !== false) focus(layer.opener);
  }

  function trap(event, panel) {
    var nodes = Array.from(panel.querySelectorAll('button:not(:disabled), input:not(:disabled)'))
      .filter(function (node) { return !node.closest('[inert]') && node.getClientRects().length; });
    if (!nodes.length) return;
    var current = nodes.indexOf(document.activeElement);
    if (current !== -1 && (event.shiftKey ? current > 0 : current < nodes.length - 1)) return;
    event.preventDefault();
    focus(nodes[event.shiftKey ? nodes.length - 1 : 0]);
  }

  function open(title, kind, opener) {
    var scrim = element('div', 'scrim');
    var parent = panels.length ? panels[panels.length - 1].panel : null;
    scrim.dataset.profileWindow = kind;
    scrim.setAttribute('data-MOONSHINE-owned', '');
    scrim.setAttribute('translate', 'yes');
    var panel = element('section', 'panel');
    var header = element('header', 'header');
    var heading = element('h2', 'title', title);
    heading.id = 'MOONSHINE-story-profile-' + kind;
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', heading.id);
    var body = element('div', 'content');
    var footer = element('footer', 'footer');
    var layer = { scrim: scrim, panel: panel, header: header, body: body, footer: footer, opener: opener, parent: parent };
    var closeButton = action('Close', kind === 'deck' || kind === 'upgrades' ? 'translucent' : 'solid', function () { close(layer); });
    header.append(heading);
    footer.append(closeButton);
    panel.append(header, body, footer);
    scrim.append(panel);
    if (!parent) {
      api.timing.acquire('storyProfile');
      chrome = opener.closest('#MOONSHINE-persistent-chrome');
      if (chrome) chrome.inert = true;
    } else parent.inert = true;
    panels.push(layer);
    var root = MOONSHINE_RUNTIME.root();
    root.insertBefore(scrim, root.querySelector('#MOONSHINE-scene'));
    api.logger.scope('MOONSHINE.profile').info('PROFILE_OPEN',{kind:kind,depth:panels.length});
    scrim.addEventListener('click', function (event) { if (event.target === scrim) close(layer); });
    scrim.addEventListener('keydown', function (event) {
      if (api.cards.previewOpen()) return;
      if (event.key === 'Escape') { event.stopPropagation(); close(layer); }
      else if (event.key === 'Tab') trap(event, panel);
    });
    layer.animation = MOONSHINE_ANIMATION.fade([scrim], 0, 1, 150);
    layer.animation.finished.then(function () { layer.animation.cancel(); });
    focus(closeButton);
    MOONSHINE_FONTS.sans();
    return layer;
  }

  function stat(label, icon, value, interaction, small) {
    var pill = element(interaction ? 'button' : 'div', 'pill');
    var defined = value !== null && value !== undefined;
    var number = element('span', 'value', defined ? value : '—');
    number.translate = false;
    pill.setAttribute('aria-label', label + ': ' + (defined ? value : 'Unavailable'));
    var symbol = MOONSHINE_SYMBOLS.outlined(icon);
    // Scale and origin from the authored 023 / 025 path transforms.
    var viewBox = small ? '-.0413 -.9818 1 1' :
      icon === 'scanner' ? '.0681 -1.0443 1.125 1.125' : '.0211 -1.0443 1.125 1.125';
    symbol.setAttribute('viewBox', viewBox);
    pill.append(symbol, number);
    if (interaction) {
      pill.type = 'button';
      pill.setAttribute('aria-haspopup', 'dialog');
      pill.disabled = !defined;
      pill.addEventListener('click', function () { interaction(pill); });
    }
    return pill;
  }

  function health(model) {
    var hp = Number.isFinite(model.hp) ? model.hp : null;
    if (hp === null || !Number.isFinite(model.maxHp) || model.maxHp <= 0) {
      return stat('Health', 'save_hp', hp);
    }
    var ratio = hp / model.maxHp;
    var percentage = (ratio * 100).toFixed(1) + '%';
    var pill = stat('Health', 'save_hp', hp, function (button) {
      var showPercentage = button.getAttribute('aria-pressed') === 'false';
      var value = showPercentage ? percentage : String(hp);
      button.lastElementChild.firstChild.nodeValue = value;
      button.setAttribute('aria-pressed', String(showPercentage));
      button.setAttribute('aria-label', 'Health: ' + value);
    });
    pill.removeAttribute('aria-haspopup');
    pill.setAttribute('aria-pressed', 'false');
    pill.dataset.hpState = ratio >= 1 ? 'full' : ratio <= .2 ? 'critical' : 'normal';
    return pill;
  }

  function identity(model) {
    var group = element('div', 'identity');
    var portrait = element('div', 'portrait');
    var source = model.portrait && api.resources.art(model.portrait, 'card', 80, 80);
    if (source) {
      var image = document.createElement('img');
      image.alt = '';
      image.decoding = 'async';
      image.addEventListener('error', function () { image.hidden = true; });
      image.src = source;
      portrait.append(image);
    }
    group.append(portrait, element('p', 'name', model.name + (model.subtitle ? ' — ' + model.subtitle : '')));
    return group;
  }

  function upgrades(opener) {
    var layer = open('Upgrades', 'upgrades', opener);
    var icon = MOONSHINE_SYMBOLS.outlined('manufacturing');
    layer.header.append(icon);
    var grid = element('div', 'cards');
    api.location.storyUpgrades().forEach(function (upgrade) {
      var card = MOONSHINE_CARD_THUMBNAIL.upgrade(upgrade);
      card.classList.add('MOONSHINE-story-profile-upgrade');
      card.addEventListener('click', function () {
        api.cards.inspect({ name: upgrade.title, type: 'power', typeLabel: 'Upgrade', subtype: '', cost: null, desc: upgrade.description });
      });
      grid.append(card);
    });
    layer.body.append(grid);
    if (!grid.children.length) layer.body.append(element('p', 'empty', 'No upgrades installed.'));
  }

  function player(model, opener) {
    var layer = open('Player Profile', 'player', opener);
    var power = api.chrome.presentation().power;
    if (Number.isFinite(power)) {
      var charge = element('span', 'power');
      charge.translate = false;
      charge.dataset.low = String(power <= 20);
      charge.setAttribute('aria-label', 'Power ' + power.toFixed(1) + '%');
      charge.append(MOONSHINE_SYMBOLS.outlined('popup_power'), power.toFixed(1) + '%');
      layer.header.append(charge);
    }
    var stats = element('div', 'stats');
    var data = stat('Data', 'save_data', model.data);
    var grace = stat('Grace', 'profile_grace', model.grace);
    var chaos = stat('Chaos', 'profile_chaos', model.chaos);
    data.dataset.tone = 'data';grace.dataset.tone = 'grace';chaos.dataset.tone = 'chaos';
    stats.append(health(model), stat('Affinity', 'profile_affinity', model.affinity), data,
      stat('View Deck', 'save_deck', model.deckCount, function (anchor) {
        var deck = open('Cards', 'deck', anchor);
        MOONSHINE_WORKSPACE.window.STG_MOBILE_COMPENDIUM.populateDeck(deck);
      }), grace, chaos);
    var fetishes = element('div', 'fetishes');
    [['Butt', 'save_feet', 'butt'], ['Mouth', 'save_mouth', 'mouth'], ['Pussy', 'save_blossom', 'pussy'], ['Feet', 'save_butt', 'feet']]
      .forEach(function (item) { fetishes.append(stat(item[0], item[1], model.fetishes[item[2]], null, true)); });
    layer.body.append(identity(model), stats, element('h3', 'section-title', 'Fetishes'), fetishes);
    var button = action('Upgrades', 'translucent', function () { upgrades(button); });
    var tutorial = iconButton('SYNODIC Tutorials', 'profile_tutorial');
    tutorial.dataset.profileTutorial = '';
    tutorial.firstElementChild.setAttribute('viewBox', '0 -1 1 1');
    tutorial.addEventListener('click', function () {
      if (available(tutorial) && panels[panels.length - 1] === layer) MOONSHINE_TUTORIAL.open(tutorial);
    });
    layer.footer.prepend(button, tutorial);
  }

  function enemy(model, opener) {
    var layer = open(model.name + '’s Status', 'enemy', opener);
    var stats = element('div', 'stats');
    stats.append(health(model), stat('Affinity', 'profile_affinity', model.affinity));
    if (model.data) {
      var data = stat('Collected Data', 'scanner', model.data.count + ' / ' + model.data.total, function () {
        if (MOONSHINE_COLLECTED_DATA.open(model.character, function () { layer.panel.inert = false; }, 'story')) layer.panel.inert = true;
      });
      data.dataset.tone = 'collected';
      stats.append(data);
    }
    layer.body.append(identity(model), stats);
  }

  function statistics(model, opener) {
    var layer = open('Current Statistics', 'marion', opener);
    var values = element('div', 'stats');
    ['Grace','Logic','Chaos'].forEach(function(label) {
      var key = label.toLowerCase();
      var pill = stat(label, 'profile_' + key, model[key]);
      pill.dataset.tone = key;
      values.append(pill);
    });
    layer.body.append(values);
    var exit = action('Exit to Home', 'translucent', function() {
      close(layer, false);
      api.chrome.exitMarion();
    });
    exit.dataset.msButtonTone = 'danger';
    layer.footer.prepend(exit);
  }

  function activate(intent, opener) {
    if (opener.disabled || !opener.closest('[data-ms-story-guide]')) return;
    if (intent === 'story-replay') {
      if (!opener.hidden && opener._replayKey) api.media.restartStory(opener._replayKey);
      return;
    }
    if (intent === 'story-skip') { api.chrome.skipMarion();return; }
    if (intent === 'story-menu') { openOptions(opener);return; }
    if (intent === 'story-fit' || intent === 'story-motion') {
      if (opener.getAttribute('aria-disabled') !== 'true') api.media.cycleStory(intent.slice(6));
      return;
    }
    if (intent === 'story-info') {
      var current = api.chrome.story();
      if (current.marion) statistics(current.marion, opener);
      else openPlayer(opener);
      return;
    }
    var model = api.location.storyProfile('enemy');
    if (model) enemy(model, opener);
  }

  function available(opener) {
    return opener && opener.isConnected && !opener.disabled && !opener.closest('[inert]') && !api.assets.locked();
  }

  function openPlayer(opener) {
    if (!available(opener) || panels.length) return;
    var model = api.location.storyProfile('player');
    if (model) player(model, opener);
  }

  function openOptions(opener) {
    if (available(opener)) MOONSHINE_WORKSPACE.window.STG_MOBILE_INGAME_OPTIONS.open(opener);
  }

  function clear() {
    if (panels.length && MOONSHINE_COLLECTED_DATA.isOpen()) MOONSHINE_COLLECTED_DATA.close(false);
    while (panels.length) close(panels[panels.length - 1], false);
  }
  window.addEventListener('LUNAR-navigation', function (event) { if (event.detail && event.detail.type === ':passageinit') clear(); });
  window.addEventListener('stg-display-config-change', function () { if (api.mode() !== 'mobile') clear(); });
  window.MOONSHINE_STORY_HUD = Object.freeze({ controls: controls, updateControls: updateControls, syncMedia: syncMedia, enemyButton: enemyButton, iconButton: iconButton,
    activate: activate, openPlayer: openPlayer, openOptions: openOptions });
})();
