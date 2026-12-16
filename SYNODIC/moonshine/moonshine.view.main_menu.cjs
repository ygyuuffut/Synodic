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
    ["credits", "Credits", "credits"],
    ["quit", "Quit", "quit"]
  ];

  function menuContent() {
    var root = viewDocument.getElementById("stg-menu-root");
    var content = root && root.querySelector(":scope > .menu-content:not(.menu-content-settings)");
    return content && content.querySelector(".menu-title-accent") ? content : null;
  }
  function restore() {
    var content = menuContent();
    if (!content || !content.classList.contains("stg-mobile-main-menu")) return;
    content.classList.remove("stg-mobile-main-menu", "stg-mobile-main-menu--returning");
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
      if (button.textContent !== item[1]) button.textContent = item[1];
      button.setAttribute("data-stg-mobile-menu-role", item[2]);
      if (item[2] === "continue") returning = true;
    });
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
