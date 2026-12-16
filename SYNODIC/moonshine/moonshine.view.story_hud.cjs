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
    row.append(iconButton('Player Profile', 'profile_person', 'story-info'),
      iconButton('In-Game Settings', 'profile_settings', 'story-menu'));
    return row;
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
    var symbols = MOONSHINE_WORKSPACE.window.STG_MOBILE_UPGRADES;
    api.location.storyUpgrades().forEach(function (upgrade) {
      var card = element('button', 'upgrade');
      card.type = 'button';
      card.classList.add('MOONSHINE-card-thumbnail');
      card.style.setProperty('--ms-card-color', '#d9bb26');
      var rail = element('span', 'upgrade-rail');
      rail.classList.add('MOONSHINE-card-thumbnail-rail');
      var badge = element('span', 'upgrade-badge');
      badge.classList.add('MOONSHINE-card-thumbnail-cost');
      badge.append(MOONSHINE_SYMBOLS.outlined('build_circle'));
      var box = element('span', 'upgrade-title');
      box.classList.add('MOONSHINE-card-thumbnail-title-box');
      var title = element('span', 'upgrade-name', upgrade.title);
      title.classList.add('MOONSHINE-card-thumbnail-title');
      title.dataset.long = String(upgrade.title.length > 45);
      box.append(title);rail.append(badge, box);
      var art = symbols.cardSymbol(upgrade.id);
      art.classList.add('MOONSHINE-card-thumbnail-upgrade-art');
      card.append(art, rail);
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
    var button = action('Installed Upgrades', 'translucent', function () { upgrades(button); });
    layer.footer.prepend(button);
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

  function activate(intent, opener) {
    if (opener.disabled || !opener.closest('[data-ms-story-guide]')) return;
    if (intent === 'story-menu') { openOptions(opener);return; }
    if (intent === 'story-info') { openPlayer(opener);return; }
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
  window.MOONSHINE_STORY_HUD = Object.freeze({ controls: controls, enemyButton: enemyButton, iconButton: iconButton,
    activate: activate, openPlayer: openPlayer, openOptions: openOptions });
})();
