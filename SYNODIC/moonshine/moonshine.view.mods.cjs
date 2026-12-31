/* Owned mobile module manager. The API supplies installation and startup decisions. */
(function () {
  "use strict";
  var api = LUNAR.api.moonshine, M = MOONSHINE_MOD_COMPONENTS;
  var root, launcher, menu, controller, model, motion, unbind, background, previousInert, filters;
  var picker, search, closing = false, blocked = false, observedMain, mainObserver, exporting = false;
  var rows = new Map(), modal = '[aria-modal="true"],[role="dialog"]';
  var log = api.logger.scope("MOONSHINE.runtime");
  function inlineLauncher() {
    return document.querySelector('#MOONSHINE-stg-menu-root [data-stg-mobile-menu-role="mods"]');
  }
  var collator = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });

  function exportState() {
    if (!menu) return;
    var state = api.diagnostics.status(), text = exporting ? "Preparing previous log…" : "";
    menu.exportLog.hidden = !state.previousAvailable && !exporting;
    menu.exportLog.disabled = exporting;
    menu.exportLog.title = "Export previous session only";
    if (menu.exportStatus.textContent !== text) menu.exportStatus.textContent = text;
  }
  function exportPrevious() {
    if (exporting || !menu || closing || !api.diagnostics.status().previousAvailable) return;
    var current = menu;
    exporting = true;
    exportState();
    log.info("PLAYER_INPUT", { action: "exportPrevious" });
    Promise.resolve().then(function () {
      return api.diagnostics.exportPrevious();
    }).then(function (result) {
      if (!result.available) { log.warn('PREVIOUS_LOG_UNAVAILABLE'); return; }
      var url = URL.createObjectURL(new Blob([result.text], { type: "text/plain;charset=utf-8" }));
      var link = document.createElement("a");
      link.href = url;
      link.download = result.filename;
      link.click();
      log.info('PREVIOUS_LOG_DOWNLOAD_REQUESTED');
      api.timing.ui(function () { setTimeout(function () { URL.revokeObjectURL(url); }, 1000); });
    }).catch(function (error) {
      log.error("EXPORT_FAILED", error);
      if (menu === current) menu.exportStatus.textContent = "Unable to export previous log";
    }).finally(function () {
      exporting = false;
      if (menu !== current) return;
      menu.exportLog.disabled = false;
      if (menu.exportStatus.textContent === "Preparing previous log…") exportState();
    });
  }
  api.diagnostics.subscribe(exportState);

  function foreground() {
    var main = document.getElementById("MOONSHINE-root");
    if (main !== observedMain) {
      if (mainObserver) mainObserver.disconnect();
      mainObserver = null;
      observedMain = main;
      if (main) {
        mainObserver = new MutationObserver(function (records) {
          if (records.some(function (record) {
            if (record.type === "attributes") return record.target === main || record.target.matches(modal);
            return Array.from(record.addedNodes).concat(Array.from(record.removedNodes)).some(function (node) {
              return node.nodeType === 1 && (node.matches(modal) || node.querySelector(modal));
            });
          })) refresh();
        });
        mainObserver.observe(main, { subtree: true, childList: true, attributes: true, attributeFilter: ["role", "hidden", "style", "class"] });
      }
    }
    return !!(main && Array.from(main.querySelectorAll(modal)).some(function (node) {
      return node.getBoundingClientRect().width > 0 && !node.closest("[hidden]") && getComputedStyle(node).visibility !== "hidden";
    }));
  }
  function ensure() {
    if (root) return;
    root = document.createElement("div");
    root.id = "MOONSHINE-mods-root";
    root.setAttribute("data-MOONSHINE-owned", "");
    root.setAttribute("translate", "yes");
    launcher = M.launcher();
    root.append(launcher);
    document.body.append(root);
    unbind = MOONSHINE_MOD_INPUT.bind(root, {
      open: open, close: close, row: interact, exportPrevious: exportPrevious,
      command: command, outside: outside, escape: escape
    });
  }
  function finishClose() {
    if (motion) { motion.cancel(); motion = null; }
    if (picker) closePicker(true);
    if (search) search.close();
    if (controller) controller.destroy();
    if (menu) menu.scrim.remove();
    menu = controller = null;
    rows.clear();
    closing = false;
    api.timing.release("mods");
    if (background && background.isConnected) {
      background.inert = previousInert;
      background.removeAttribute("data-ms-mod-library-open");
    }
    background = null;
    if (launcher && launcher.isConnected) {
      var entry = inlineLauncher();
      launcher.hidden = launcher.disabled = blocked || !!entry;
      if (!blocked && model && model.mainMenu) (entry || launcher).focus({ preventScroll: true });
    }
  }
  function close(immediate) {
    if (!menu || closing && !immediate) return;
    if (!closing) log.info('MOD_MENU_CLOSE');
    closing = true;
    if (motion) motion.cancel();
    if (immediate === true) { finishClose(); return; }
    menu.panel.inert = true;
    var current = menu;
    motion = MOONSHINE_ANIMATION.fade([menu.scrim], null, 0, MOONSHINE_ACCORDION.fadeMs);
    motion.finished.then(function () { if (closing && menu === current) finishClose(); });
  }
  function refresh() {
    // Exclude ineligible scenes before reading the catalog or measuring anything.
    if (api.mode() !== "mobile" || !api.mods.context().mainMenu) {
      model = null;
      blocked = false;
      close(true);
      if (root) { unbind(); root.remove(); root = launcher = null; }
      if (observedMain && !observedMain.isConnected) {
        if (mainObserver) mainObserver.disconnect();
        mainObserver = observedMain = null;
      }
      return;
    }
    model = api.mods.read();
    blocked = foreground();
    if (blocked) close(true);
    ensure();
    var v = model.viewport;
    root.style.zoom = String(1 / v.scale);
    root.style.width = v.width + "px";
    root.style.height = v.height + "px";
    root.style.top = v.offsetTop + "px";
    root.style.setProperty("--stg-mobile-vh", v.height + "px");
    launcher.hidden = launcher.disabled = blocked || !!menu || !!inlineLauncher();
    if (menu) model.modules.forEach(function (mod) {
      var row = rows.get(mod.id);
      if (row) M.update(row, mod);
    });
  }
  function matches(mod) {
    return filters[mod.enabled ? "enabled" : "disabled"] && mod.title.toLocaleLowerCase().includes(filters.query);
  }
  function renderRows() {
    if (controller) controller.destroy();
    rows.clear();
    var visible = model.modules.filter(matches);
    if (filters.sort !== "none") {
      var direction = filters.sort === "az" ? 1 : -1;
      visible.sort(function (a, b) { return direction * collator.compare(a.title, b.title); });
    }
    visible.forEach(function (mod) { rows.set(mod.id, M.row(mod)); });
    menu.list.replaceChildren.apply(menu.list, Array.from(rows.values(), function (row) { return row.card; }));
    if (!visible.length) {
      var empty = document.createElement("p");
      empty.textContent = "No matching mods";
      empty.className = "MOONSHINE-mods-empty";
      menu.list.append(empty);
    }
    controller = MOONSHINE_ACCORDION.controller(menu.list);
  }
  function settleFade(animation) {
    animation.finished.then(function () {
      animation.cancel();
      if (motion === animation) motion = null;
    });
  }
  function open() {
    refresh();
    if (!root || menu || blocked) return;
    filters = { query: "", text: "", sort: "none", enabled: true, disabled: true };
    menu = M.menu();
    root.append(menu.scrim);
    log.info('MOD_MENU_OPEN');
    renderRows();
    exportState();
    background = document.getElementById("MOONSHINE-root");
    if (background) {
      previousInert = background.inert;
      background.inert = true;
      background.setAttribute("data-ms-mod-library-open", "");
    }
    launcher.disabled = launcher.hidden = true;
    api.timing.acquire("mods");
    menu.close.focus({ preventScroll: true });
    motion = MOONSHINE_ANIMATION.fade([menu.scrim], 0, 1, MOONSHINE_ACCORDION.fadeMs);
    settleFade(motion);
    MOONSHINE_FONTS.sans();
  }
  function interact(id, toggle) {
    log.debug('MOD_INPUT',{module:id,toggle:!!toggle});
    if (!menu || closing || picker || search) return;
    var row = rows.get(id), mod = model.modules.find(function (entry) { return entry.id === id; });
    if (!row || !mod) return;
    if (!toggle) { controller.request(controller.state.requested === row ? null : row); return; }
    var result = api.mods.setEnabled(id, !mod.enabled);
    if (!result.ok) {
      if (result.error === "storage-unavailable") menu.note.textContent = "Unable to save module settings in this browser.";
      return;
    }
    menu.note.textContent = "To Apply Changes, Please Restart the Game";
    refresh();
    if (menu && !matches(result.module)) {
      renderRows();
      menu.close.focus({ preventScroll: true });
    }
  }
  function startSearch() {
    var current = menu;
    search = MOONSHINE_TEXT_PROMPT.open({
      title: "Search Mod by Name…", inputLabel: "Mod name", placeholder: "type something here to search",
      layout: "confirmation", confirmLabel: "Search", value: filters.text, background: current.panel,
      onSubmit: function (value, dialog) {
        filters.text = value.trim();
        filters.query = filters.text.toLocaleLowerCase();
        renderRows();
        dialog.close();
      },
      onClose: function () { search = null; }
    });
  }
  function openPicker(kind, opener) {
    picker = M.picker(kind, Object.assign({}, filters));
    picker.opener = opener;
    menu.panel.inert = true;
    root.append(picker.scrim);
    picker.apply.focus({ preventScroll: true });
    picker.animation = MOONSHINE_ANIMATION.fade([picker.scrim], 0, 1, MOONSHINE_ACCORDION.fadeMs);
    settleFade(picker.animation);
  }
  function closePicker(immediate) {
    if (!picker || (picker.closing && !immediate)) return;
    var current = picker;
    function finish() {
      if (picker !== current) return;
      current.scrim.remove();
      picker = null;
      if (!menu || closing) return;
      menu.panel.inert = false;
      current.opener.focus({ preventScroll: true });
    }
    if (current.animation) current.animation.cancel();
    if (immediate) { finish(); return; }
    current.closing = true;
    current.panel.inert = true;
    current.animation = MOONSHINE_ANIMATION.fade([current.scrim], null, 0, MOONSHINE_ACCORDION.fadeMs);
    current.animation.finished.then(finish).finally(current.animation.cancel);
  }
  function disclose(open) {
    if (!picker) return false;
    var trigger = picker.body.querySelector("[data-ms-dropdown-trigger]");
    if (!trigger) return false;
    var wasOpen = trigger.getAttribute("aria-expanded") === "true";
    trigger.setAttribute("aria-expanded", String(open));
    trigger.nextElementSibling.hidden = !open;
    return wasOpen;
  }
  function outside(target) {
    if (closing || !picker || picker.closing) return;
    if (target === picker.scrim) closePicker();
    else if (!target.closest("[data-ms-dropdown]")) disclose(false);
  }
  function escape() {
    if (picker) {
      if (disclose(false)) picker.body.querySelector("[data-ms-dropdown-trigger]").focus();
      else closePicker();
    } else close();
  }
  function command(button) {
    if (closing || search) return;
    var key = button.dataset.modCommand;
    if (picker) {
      if (picker.closing) return;
      var draft = picker.draft;
      if (key === "apply") {
        filters = draft;
        renderRows();
        closePicker();
      } else if (key === "disclose") {
        disclose(button.getAttribute("aria-expanded") !== "true");
      } else {
        if (key === "sort-value") { draft.sort = button.value; disclose(false); picker.body.querySelector("[data-ms-dropdown-trigger]").focus(); }
        else if (key === "all" || key === "none") draft.enabled = draft.disabled = key === "all";
        else draft[key] = !draft[key];
        M.updatePicker(picker);
      }
    } else if (key === "search") startSearch();
    else if (key === "sort" || key === "filter") openPicker(key, button);
    else if (key === "reset") {
      filters = { query: "", text: "", sort: "az", enabled: true, disabled: true };
      renderRows();
    }
  }
  window.addEventListener("resize", refresh);
  window.addEventListener("stg-display-config-change", refresh);
  if (window.visualViewport) {
    visualViewport.addEventListener("resize", refresh);
    visualViewport.addEventListener("scroll", refresh);
  }
  new MutationObserver(function (records) {
    if (records.some(function (record) {
      return Array.from(record.addedNodes).concat(Array.from(record.removedNodes)).some(function (node) { return node.id === "MOONSHINE-root"; });
    })) refresh();
  }).observe(document.body, { childList: true });
  window.MOONSHINE_MODS = Object.freeze({ open: open, close: function () { close(); }, refresh: refresh });
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", refresh, { once: true });
  else refresh();
})();
