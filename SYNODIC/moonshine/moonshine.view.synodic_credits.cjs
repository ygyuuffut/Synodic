/* 003 · Project credits. The original game credits remain a separate command. */
(function () {
  'use strict';

  function line(parent, tag, text) {
    var el = document.createElement(tag);
    el.textContent = text;
    parent.append(el);
    return el;
  }

  function render(panel) {
    var copy = document.createElement('div');
    copy.className = 'MOONSHINE-project-credits';
    copy.tabIndex = 0;
    var brand = document.createElement('div');
    brand.className = 'MOONSHINE-credit-logo';
    brand.setAttribute('role', 'img');
    brand.setAttribute('aria-label', 'SYNODIC');
    copy.append(brand);
    line(copy, 'p', 'A Community Powered Mobile UI/UX/Modding API').className = 'MOONSHINE-credit-tagline';

    var team = document.createElement('dl');
    [
      ['Project Direction & Development', 'M. N. Tristone'],
      ['Moonshine Designs (MSD)', 'M. N. Tristone - UI/UX, Visual Identity & Design Systems'],
      ['Architecture & Technical Directions', 'M. N. Tristone'],
      ['AI-Assisted Engineering and Testflights', 'OpenAI - Codex']
    ].forEach(function (entry) {
      line(team, 'dt', entry[0]);
      line(team, 'dd', entry[1]);
    });
    copy.append(team);
    var thanks = document.createElement('section');
    line(thanks, 'h2', 'Special Thanks');
    line(thanks, 'p', 'Restoration Station');
    line(thanks, 'p', 'Muse');
    line(thanks, 'em', 'For providing the original game, early access privileges, and an exceptionally creative interpretation of user interface design.');
    line(thanks, 'em', 'Without your unconventional interaction mechanics and architectural decisions, SYNODIC would never have existed.');
    line(thanks, 'p', 'And... You.');
    line(thanks, 'em', 'For enduring the strange quirks associated with SYNODIC releases');
    copy.append(thanks);
    panel.append(copy);
  }

  function open(opener) {
    return MOONSHINE_MENU_INFO.open('credits', opener, 'SYNODIC Credits', render);
  }
  window.MOONSHINE_SYNODIC_CREDITS = Object.freeze({open:open});
})();
