/* MOONSHINE owned presentation; surface and viewDocument are local ports, not native globals. */
(function(surface, viewDocument){
var setTimeout=surface.setTimeout,setInterval=surface.setInterval,requestAnimationFrame=surface.requestAnimationFrame;
/* Portrait main-menu presentation. The game still creates its buttons and
   owns navigation, save detection, consent, music and background art. */
(function () {
  "use strict";

  var labels = [
    ["continue", "Continue Run", "continue"],
    ["new-run", "New Run", "new-run"],
    ["load", "Load", "load"],
    ["start", "Start Run", "start"],
    ["compendium", "Compendium", "compendium"],
    ["settings", "Settings", "settings"],
    ["marion", "Marion’s Madness", "marion"],
    ["credits", "Credits", "credits"],
    ["quit", "Quit", "quit"]
  ];

  // VP 001 uses two regular menu actions in place of the floating launcher.
  // These controls belong to the workspace, not to the native menu tree.
  function utility(role, text, activate) {
    var button = viewDocument.createElement("button");
    button.type = "button";
    button.className = "menu-btn";
    button.dataset.stgMobileMenuRole = role;
    button.dataset.menuUtility = "";
    button.textContent = text;
    button.setAttribute("aria-haspopup", "dialog");
    button.addEventListener("click", function (event) {
      event.stopPropagation();
      LUNAR.api.moonshine.logger.scope("MOONSHINE.home").info("PLAYER_INPUT", {action:role});
      activate();
    });
    return button;
  }

  // 001 / Hud-4-button-story-0.3. Keep the native game's Credits entry
  // separate from this project's four borderless actions.
  function projectActions() {
    var bar = viewDocument.createElement("nav");
    bar.dataset.synodicLinks = "";
    bar.setAttribute("aria-label", "SYNODIC");
    [
      ["issues", "GitHub Issues", "https://github.com/ygyuuffut/Theia-Synodic-Issues/issues"],
      ["credits", "SYNODIC Credits"],
      ["sponsor", "Sponsor SYNODIC", "https://donate.stripe.com/bJe28rbFV9GD9CfcSWf3a01"],
      ["guide", "SYNODIC Tutorials"]
    ].forEach(function (spec) {
      var action = spec[0], url = spec[2];
      var control = viewDocument.createElement(url ? "a" : "button");
      control.dataset.synodicAction = action;
      control.dataset.msGuideControl = "";
      control.title = spec[1];
      control.setAttribute("aria-label", spec[1]);
      if (url) {
        control.href = url;
        control.target = "_blank";
        control.rel = "noopener noreferrer";
      } else {
        control.type = "button";
        control.setAttribute("aria-haspopup", "dialog");
      }
      control.addEventListener("click", function (event) {
        // The presentation relay cancels default anchor navigation. Only
        // dispatch once and retain user activation for an external link.
        event.preventDefault();
        event.stopPropagation();
        var opener = document.querySelector('#MOONSHINE-stg-menu-root [data-synodic-action="' + action + '"]');
        if (!opener || opener.closest("[inert],[hidden]")) return;
        LUNAR.api.moonshine.logger.scope("MOONSHINE.home").info("SYNODIC_ACTION", {action:action});
        if (url) window.open(url, "_blank", "noopener,noreferrer");
        else if (action === "credits") window.MOONSHINE_SYNODIC_CREDITS.open(opener);
        else window.MOONSHINE_TUTORIAL.open(opener);
      });
      bar.appendChild(control);
    });
    return bar;
  }

  function menuContent() {
    var root = viewDocument.getElementById("stg-menu-root");
    var content = root && root.querySelector(":scope > .menu-content:not(.menu-content-settings)");
    return content && content.querySelector(".menu-title-accent") ? content : null;
  }
  function restore() {
    var content = menuContent();
    if (!content || !content.classList.contains("stg-mobile-main-menu")) return;
    content.classList.remove("stg-mobile-main-menu", "stg-mobile-main-menu--returning");
    content.querySelectorAll("[data-menu-utility],[data-synodic-links]").forEach(function (el) { el.remove(); });
    var marion = content.querySelector('[data-lunar-menu-action="marion"]');
    if (marion) content.querySelector('[data-lunar-menu-action="settings"]').before(marion);
    var heading = content.querySelector(":scope > .stg-mobile-main-menu-heading");
    if (heading) heading.replaceWith.apply(heading, Array.from(heading.childNodes));
    content.querySelectorAll(".menu-btn[data-stg-mobile-menu-role]").forEach(function (button) {
      if (button._stgMobileMenuOriginalHtml !== undefined) {
        button.innerHTML = button._stgMobileMenuOriginalHtml;
        delete button._stgMobileMenuOriginalHtml;
      }
      button.removeAttribute("data-stg-mobile-menu-role");
    });
  }
  function decorate() {
    var content = menuContent();
    if (!content) return;
    if (!viewDocument.body || !viewDocument.body.classList.contains("stg-mobile-portrait")) {
      restore();
      return;
    }
    var returning = false;
    var marion = content.querySelector('[data-lunar-menu-action="marion"]');
    var title = content.querySelector(":scope > .menu-title");
    var subtitle = content.querySelector(":scope > .menu-subtitle");
    if (title && subtitle) {
      var heading = viewDocument.createElement("header");
      heading.className = "stg-mobile-main-menu-heading";
      title.before(heading);
      heading.append(title, subtitle);
    }
    content.querySelectorAll(".menu-buttons .menu-btn").forEach(function (button) {
      var action = button.getAttribute("data-lunar-menu-action") || "";
      var item = labels.find(function (entry) { return action.indexOf(entry[0]) !== -1; });
      if (!item) return;
      if (button._stgMobileMenuOriginalHtml === undefined) {
        button._stgMobileMenuOriginalHtml = button.innerHTML;
      }
      var label = marion && action === "start" ? "Play" : item[1];
      if (button.textContent !== label) button.textContent = label;
      button.setAttribute("data-stg-mobile-menu-role", item[2]);
      if (item[2] === "continue") returning = true;
    });
    if (marion && !content.querySelector("[data-menu-utility]")) {
      content.querySelector('[data-lunar-menu-action="settings"]').after(marion,
        utility("credits", "Credits", function () { surface.stgOpenCredits(); }),
        utility("mods", "Mods", function () { window.MOONSHINE_MODS.open(); }));
      marion.parentElement.appendChild(projectActions());
    }
    // Unlabelled saves never enable Continue. Offer the ordinary 016 picker
    // so a returning player can back them up or explicitly import a copy.
    var play = content.querySelector('[data-lunar-menu-action="start"]');
    if (play && !returning && !content.querySelector('[data-stg-mobile-menu-role="load"]') &&
        LUNAR.api.moonshine.saves.hasLegacy()) {
      play.after(utility("load", "Load", function () { surface.stgOpenSlotPicker("load"); }));
    }
    content.classList.add("stg-mobile-main-menu");
    content.classList.toggle("stg-mobile-main-menu--returning", returning);
  }
  // Operate on the visible controls only after a presentation commit.
  // An existing modal, restored opener or active keyboard tab always wins.
  var previousEntry = null;
  function focusEntry(root) {
    var entry = root.querySelector('#MOONSHINE-stg-menu-root [data-stg-mobile-menu-role="continue"], #MOONSHINE-stg-menu-root [data-stg-mobile-menu-role="start"]');
    if (!entry && root.dataset.presentationMode === "MAP")
      entry = root.querySelector('.MOONSHINE-map-node[aria-current="location"]');
    if (!entry) { previousEntry = null; return; }
    if (entry === previousEntry || entry.closest('[inert],[hidden]') || !entry.getClientRects().length ||
        getComputedStyle(entry).visibility === 'hidden') return;
    if (document.activeElement === document.body) entry.focus({preventScroll:true});
    if (document.activeElement === entry) previousEntry = entry;
  }
  window.addEventListener('LUNAR-navigation', function (event) {
    if (!event.detail || event.detail.type !== ':passageinit') return;
    var selection = window.getSelection(), root = document.getElementById('MOONSHINE-root');
    if (!root) return;
    if (selection && !selection.isCollapsed && root.contains(selection.anchorNode) && root.contains(selection.focusNode))
      selection.removeAllRanges();
  });
  function installHook() {
    var original = surface.stgMenuBoot;
    if (typeof original !== "function" || original._stgMobileMainMenuHook) return;
    var wrapped = function () {
      var result = original.apply(this, arguments);
      decorate();
      return result;
    };
    wrapped._stgMobileMainMenuHook = true;
    surface.stgMenuBoot = wrapped;
  }
  surface.STG_MOBILE_MAIN_MENU = { focusEntry: focusEntry, mount: function () { installHook(); decorate(); }, cleanup: restore };
})();

})(window.MOONSHINE_WORKSPACE.window,window.MOONSHINE_WORKSPACE.document);
