/* Mobile save picker presentation. Native save serialization and actions own data. */
(function (surface, viewDocument) {
  "use strict";
  var api = LUNAR.api.moonshine;
  var log = api.logger.scope('MOONSHINE.saves');
  var controller, currentPanel, expanded = null, autosaveSubscription, onAutosave, pending, renamePrompt;

  function mobile() {
    return viewDocument.body && viewDocument.body.classList.contains("stg-mobile-portrait");
  }
  function element(tag, part, text) {
    var node = viewDocument.createElement(tag);
    node.className = "stg-msave-" + part;
    if (text != null) node.textContent = text;
    return node;
  }
  function icon(name) {
    return MOONSHINE_SYMBOLS.outlined(name);
  }
  function button(label, action, index) {
    var node = element("button", action);
    node.type = "button";
    node.dataset.msaveAction = action;
    if (index != null) node.dataset.index = index;
    if (label) {
      node.textContent = label;
      MOONSHINE_COMPONENTS.button(node, { size: "regular", style: "translucent", appearance: "panel" });
    }
    return node;
  }
  function nativeAction(overlay, action, index) {
    var original = overlay.querySelector(".stg-slot-modal:not(.stg-msave-panel)");
    var source = original && original.querySelector('[data-action="' + action + '"][data-slot="' + index + '"]');
    if (source) source.click();
    else log.warn('SAVE_CONTROL_UNAVAILABLE',{action:action,slot:index});
  }
  function download(filename, text) {
    var link = viewDocument.createElement("a");
    var url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    try {
      link.href = url;
      link.download = filename;
      viewDocument.body.appendChild(link);
      link.click();
    } finally {
      link.remove();
      surface.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
  }
  function autoExport() {
    var payload = surface.stgReadAutosave && surface.stgReadAutosave();
    if (!payload) return;
    download("slay-the-giantess-autosave-" + new Date(payload.ts || Date.now()).toISOString().replace(/[:.]/g, "-") + ".json",
      JSON.stringify(payload));
  }
  function stat(name, label, value, tone) {
    var node = element("div", "stat"), number = element("span", "value", value);
    node.title = label;
    if (tone) node.dataset.msSaveTone = tone;
    node.append(icon(name), number);
    return node;
  }
  function canWrite(mode) {
    return mode === "save" && typeof surface.stgCanSave === "function" && surface.stgCanSave();
  }
  function writeButton(index, auto, filled, mode) {
    var control = button("", "overwrite", index);
    control.dataset.msGuideControl = "";
    control.setAttribute("aria-label", auto ? "Save to Auto Save" : (filled ? "Overwrite Slot " : "Save to Slot ") + (index + 1));
    // A manual disk opened from an unsafe passage still explains the lock.
    // Auto Save and the home Load picker have no manual write action at all.
    var locked = !canWrite(mode);
    if (locked && !auto && viewDocument.getElementById("stg-mobile-ingame-options")) {
      control.setAttribute("aria-disabled","true");
      control.dataset.saveUnavailable = "";
    } else control.disabled = auto || locked;
    control.append(icon("profile_save"));
    return control;
  }
  function addStats(detail, timestamp, m) {
    var f = m.fetish || {}, net = (Number(m.chaos) || 0) - (Number(m.grace) || 0);
    var meta = element("div", "meta"), metrics = element("div", "metrics"), fetishes = element("div", "fetishes");
    var ts = typeof surface.stgFormatSaveTs === "function" ? surface.stgFormatSaveTs(timestamp) : "";
    meta.append(element("time", "time", ts), element("span", "floor", m.submap || (m.floor ? "Floor " + m.floor : "—")));
    metrics.append(stat("save_hp", "HP (" + (m.hp || 0) + " / " + (m.maxHp || 0) + ")", m.hp || 0),
      stat("save_deck", "Deck", m.deckSize || 0),
      stat("save_alignment", net > 0 ? "Chaos" : net < 0 ? "Grace" : "Neutral",
        Math.abs(net), net > 0 ? "chaos" : net < 0 ? "grace" : "neutral"),
      stat("save_data", "Data", m.data || 0, "data"));
    fetishes.append(stat("save_feet", "Feet", f.feet || 0), stat("save_butt", "Butt", f.butt || 0),
      stat("save_mouth", "Mouth", f.mouth || 0), stat("save_blossom", "P — Pussy", f.pussy || 0));
    var version = m.gameVersion || "Unknown";
    if (m.edition === "demo") version += m.gameVersion ? " Demo" : " · Demo";
    detail.append(meta, metrics, fetishes, element("div", "version", "STG Game Version - " + version));
  }
  function saveRow(key, title, previous) {
    var open = key === expanded;
    var article = element("article", "card"), toggle = button("", "toggle"), detail = element("div", "detail");
    article.dataset.msaveKey = key;
    article.setAttribute("data-ms-library-row", "");
    toggle.classList.add("stg-msave-toggle");
    toggle.title = title;
    toggle.setAttribute("aria-expanded", String(open));
    detail.id = "stg-msave-detail-" + key;
    toggle.setAttribute("aria-controls", detail.id);
    toggle.append(icon(previous ? "history" : "save"), element("span", "name", title));
    article.append(toggle, detail);
    detail.inert = !open;
    if (open) article.classList.add("MOONSHINE-action-open", "MOONSHINE-action-selected", "MOONSHINE-action-revealed");
    return { card: article, toggle: toggle, detail: detail };
  }
  function addTools(detail, index, label, disabled, previous) {
    var remove = button("", previous ? "deleteLegacy" : "delete", index);
    var rename = button("", previous ? "renameLegacy" : "rename", index);
    remove.classList.add("stg-msave-delete");
    rename.classList.add("stg-msave-rename");
    remove.setAttribute("aria-label", "Delete " + label);
    rename.setAttribute("aria-label", "Rename " + label);
    remove.disabled = rename.disabled = disabled;
    remove.append(icon("delete_forever"));
    rename.append(icon("edit"));
    detail.append(remove, rename);
  }
  function card(payload, auto, index, mode, held) {
    var title = auto ? "Auto Save" : payload && String(payload.saveName || "").trim() || "Slot " + (index + 1);
    var row = saveRow(auto ? "auto" : String(index), title), detail = row.detail;
    var actions = element("div", "actions");
    if (payload) {
      addTools(detail, index, auto ? "Auto Save" : "Slot " + (index + 1), auto, false);
      addStats(detail, payload.ts, typeof surface.stgBuildSaveMeta === "function" ? surface.stgBuildSaveMeta(payload) : {});
      actions.append(button("LOAD", "load", index), writeButton(index, auto, true, mode),
        button("EXPORT", "export", index));
    } else if (held) {
      detail.append(element("div", "empty-detail", "An older save is protected here. Export it below, free some storage and reopen the game."));
    } else {
      detail.append(element("div", "empty-detail", "No save in this slot."));
      if (!auto) {
        actions.append(writeButton(index, false, false, mode));
        if (mode === "load") actions.append(button("Import", "importTo", index));
      }
    }
    if (actions.childNodes.length) detail.append(actions);
    return row;
  }
  function sourceLabel(entry) {
    return entry.slot === "auto" ? "Previous Auto Save" : "Previous Slot " + (entry.slot + 1);
  }
  function legacyCard(entry, edition, target, mode) {
    var auto = entry.slot === "auto", label = sourceLabel(entry);
    var prefix = entry.origin === "previous" ? "previous-" : entry.origin === "held" ? "held-" : "legacy-";
    var row = saveRow(prefix + entry.slot, auto ? label : entry.name || label, true);
    var protectedFile = !entry.valid || entry.origin === "held";
    row.entry = entry;
    row.card.dataset.saveOrigin = entry.origin;
    if (entry.name) row.toggle.title = label + " · " + entry.name;
    addTools(row.detail, null, label, auto || protectedFile, true);
    if (entry.meta) addStats(row.detail, entry.ts, entry.meta);
    var note = entry.origin === "held" ? "Export this save, free some storage and reopen the game."
      : !entry.valid ? "This file cannot be imported. You can still export a backup." : "";
    if (note) row.detail.append(element("div", "empty-detail", note));
    var actions = element("div", "actions"), disk = button("", "overwriteLegacy");
    disk.classList.add("stg-msave-overwrite");
    disk.dataset.msGuideControl = "";
    disk.setAttribute("aria-label", "Save current run to an empty " + edition + " slot");
    disk.disabled = auto || protectedFile || target == null || !canWrite(mode);
    disk.append(icon("profile_save"));
    if (!protectedFile) actions.append(button("IMPORT", "importLegacy"));
    actions.append(disk, button("EXPORT", "exportLegacy"));
    row.detail.append(actions);
    return row;
  }
  function exportLegacy(entry) {
    var file = api.saves.exportLegacy(entry.id);
    if (file) {
      try {
        download(file.filename, file.text);
        log.info('LEGACY_DOWNLOAD_REQUESTED', { slot: entry.slot });
        return;
      } catch (error) {
        log.error('LEGACY_DOWNLOAD_FAILED', error, { slot: entry.slot });
      }
    }
    surface.stgShowAlertModal({ title: "Backup failed", body: "Check your download settings and reopen Save and Load to try again." });
  }
  // Confirmation is bound to the current picker. The bridge checks the
  // receipt again at commit, including changes made by another tab.
  function confirmLegacy(action, entry, edition, target, mode) {
    if (pending || !entry.valid || entry.origin === "held") return;
    var importing = action === "importLegacy", saving = action === "overwriteLegacy";
    var removing = action === "deleteLegacy", renaming = action === "renameLegacy";
    if (!importing && (!saving && !removing && !renaming || entry.slot === "auto")) return;
    if (importing && target == null) {
      log.info("LEGACY_IMPORT_FULL", { edition: edition, slot: entry.slot });
      surface.stgShowAlertModal({ title: "All " + edition + " slots are full",
        body: "Free a manual slot in this edition before importing. Use EXPORT to keep a backup first." });
      return;
    }
    if (saving && (target == null || !canWrite(mode))) return;
    var destination = edition + " Slot " + (target + 1), label = sourceLabel(entry);
    var verb = importing ? "Import" : saving ? "Save" : removing ? "Delete" : "Rename";
    var request = { slot: entry.slot, target: target, edition: edition, origin: entry.origin };
    var event = "LEGACY_" + verb.toUpperCase();
    pending = request;
    function cancel() {
      if (pending !== request) return;
      pending = null;
      log.info(event + "_CANCELLED", request);
    }
    function confirm(value, prompt) {
      if (pending !== request) return;
      pending = null;
      if (renaming) prompt.close();
      if (!mobile() || !currentPanel || !currentPanel.isConnected) return;
      log.info(event + "_CONFIRMED", request);
      var done = importing ? api.saves.importLegacy(entry.id, target)
        : saving ? api.saves.saveCurrentCopy(entry.id, target)
        : removing ? api.saves.deleteLegacy(entry.id) : api.saves.renameLegacy(entry.id, value);
      if (done && (importing || saving)) expanded = String(target);
      if (done && removing) expanded = null;
      // Refresh the native controls after a write or a stale receipt.
      surface.stgOpenSlotPicker(mode);
      if (!done) surface.stgShowAlertModal({ title: verb + " failed",
        body: "Check the older save, the destination and available browser storage, then try again." });
      else if (importing || saving) MOONSHINE_POPUPS.show({ title: importing ? "Save imported" : "Game Saved!",
        icon: "scan_complete", detail: destination });
    }
    if (renaming) {
      renamePrompt = MOONSHINE_TEXT_PROMPT.open({
        title: "Rename " + label, layout: "confirmation", confirmLabel: "Save Name", maxLength: 40,
        value: entry.name, placeholder: label, onSubmit: confirm,
        onClose: function () { renamePrompt = null; cancel(); }
      });
      if (!renamePrompt) return cancel();
      renamePrompt.input.select();
    } else {
      var shared = entry.origin !== "previous";
      var title = saving ? "Save a current copy to " + destination + "?"
        : importing ? "Import to " + destination + "?" : "Delete " + label + "?";
      var body = saving ? "Save your current run to this empty slot. " + label + " will stay unchanged."
        : removing ? "Permanently delete " + label + (shared ? " from shared storage for both editions" : " from " + edition + " history") +
          "? Export a backup first. This cannot be undone."
        : (shared ? label + " could be from PC or DEMO. Only import it if you played it on " + edition + ". " : "") +
          "Copy " + label + " to this empty slot. The original and your Auto Save stay unchanged.";
      surface.stgShowConfirmModal({ title: title, body: body, okLabel: verb, cancelLabel: "Cancel",
        onConfirm: confirm, onCancel: cancel });
    }
    log.info(event + "_PROMPT", request);
  }
  function clear() {
    if (renamePrompt) renamePrompt.close();
    if (controller) controller.destroy();
    if (currentPanel) currentPanel.remove();
    controller = currentPanel = pending = null;
  }
  function render(overlay) {
    if (!mobile() || !overlay || !overlay.querySelector(".stg-slot-modal:not(.stg-msave-panel)")) return;
    var scroll = currentPanel && overlay.contains(currentPanel) && currentPanel.querySelector(".stg-msave-list").scrollTop;
    clear();
    overlay.classList.add("stg-mobile-slot-picker");
    var mode = surface._stgSlotPickerMode || "load";
    var autosave = surface.stgReadAutosave && surface.stgReadAutosave();
    var slots = surface.stgListSaveSlots ? surface.stgListSaveSlots() : [];
    var legacy = api.saves.legacy(), edition = legacy.edition.toUpperCase();
    var panel = element("section", "panel"), list = element("div", "list"), footer = element("footer", "footer");
    panel.setAttribute("data-ms-library-panel", "");
    panel.setAttribute("data-ms-css-layout", "");
    var editionSuffix = legacy.edition === "demo" ? " · DEMO" : "";
    overlay.setAttribute("aria-label", (mode === "save" ? "Save Run" : "Load Run") + editionSuffix);
    var title = element("h2", "header", "Save and Load" + editionSuffix);
    title.setAttribute("data-ms-library-header", "");
    list.setAttribute("data-ms-library-list", "");
    footer.setAttribute("data-ms-library-footer", "");
    footer.append(button("Close", "close"));
    panel.append(title, list, footer);
    var rows = new Map();
    function appendRow(row) {
      rows.set(row.card.dataset.msaveKey, row);
      list.append(row.card);
    }
    var held = legacy.entries.filter(function (entry) { return entry.origin === "held"; }).map(function (entry) { return entry.slot; });
    appendRow(card(autosave, true, -1, mode, held.includes("auto")));
    slots.forEach(function (payload, index) { appendRow(card(payload, false, index, mode, held.includes(index))); });
    var group;
    legacy.entries.forEach(function (entry) {
      var origin = entry.origin || "shared";
      if (group !== origin) {
        group = origin;
        var heading = origin === "previous" ? "Saves From Other Version"
          : origin === "held" ? "Protected Saves" : "Shared Saves · Edition Unknown";
        list.append(element("strong", "legacy", heading));
      }
      appendRow(legacyCard(entry, edition, legacy.target, mode));
    });
    if (!rows.has(expanded)) expanded = null;
    overlay.append(panel);
    currentPanel = panel;
    var accordion = MOONSHINE_ACCORDION.controller(list, {
      active: rows.get(expanded), sequential: true,
      paintedCard: function (card) {
        return document.querySelector('#MOONSHINE-stg-slot-picker [data-msave-key="' + CSS.escape(card.dataset.msaveKey) + '"]');
      }
    });
    controller = accordion;
    list.scrollTop = scroll || 0;
    if (surface.STG_MOBILE_UI) surface.STG_MOBILE_UI.syncZoom(overlay);
    panel.addEventListener("click", function (event) {
      var control = event.target.closest("[data-msave-action]");
      if (!control || control.disabled || control.closest("[inert]") || panel !== currentPanel || !panel.isConnected) return;
      var action = control.dataset.msaveAction, index = Number(control.dataset.index);
      var article = control.closest("[data-msave-key]"), key = article && article.dataset.msaveKey, row = rows.get(key);
      var slot = row && row.entry ? row.entry.slot : key === "auto" || key == null ? key : Number(key);
      log.debug('SAVE_INPUT',{action:action,slot:slot,mode:mode,legacy:!!(row && row.entry)});
      if (action === "close") {
        clear();
        surface.stgCloseSlotPicker();
        api.saves.refreshMenu();
        return;
      }
      if (action === "toggle") {
        expanded = accordion.state.requested === row ? null : key;
        accordion.request(rows.get(expanded));
      } else if (row.entry) {
        if (action === "exportLegacy") exportLegacy(row.entry);
        else confirmLegacy(action, row.entry, edition, legacy.target, mode);
      } else if (key === "auto") {
        if (action === "load") api.saves.loadAutosave();
        else if (action === "export") autoExport();
      } else {
        if (action === "overwrite" && (control.hasAttribute("data-save-unavailable") || !canWrite(mode))) {
          MOONSHINE_POPUPS.show({scope:"save-unavailable",icon:"save_unavailable",
            title:"You cannot Save here!",detail:"Try again when back in the map"});
          return;
        }
        nativeAction(overlay, action, index);
      }
    });
  }
  function restore() {
    clear();
    var overlay = viewDocument.getElementById("stg-slot-picker");
    if (!overlay) return;
    overlay.classList.remove("stg-mobile-slot-picker");
    overlay.style.zoom = "";
  }
  function mount() {
    if (!mobile()) { restore(); return; }
    var nativeOpen = surface.stgOpenSlotPicker;
    if (typeof nativeOpen === "function" && !nativeOpen._stgMobileSaves) {
      var hookedOpen = function () {
        if (!viewDocument.getElementById("stg-slot-picker")) expanded = null;
        var result = nativeOpen.apply(this, arguments);
        render(viewDocument.getElementById("stg-slot-picker"));
        if (currentPanel) log.info('SAVE_PICKER_OPEN',{mode:arguments[0]==='save'?'save':'load'});
        return result;
      };
      hookedOpen._stgMobileSaves = true;
      surface.stgOpenSlotPicker = hookedOpen;
    }
    if (!autosaveSubscription) autosaveSubscription = api.saves.subscribeAutosave(function () {
      if (mobile() && onAutosave) onAutosave(surface.stgReadAutosave && surface.stgReadAutosave());
      var overlay = viewDocument.getElementById("stg-slot-picker");
      if (overlay && mobile()) render(overlay);
    });
    var overlay = viewDocument.getElementById("stg-slot-picker");
    if (overlay && !overlay.classList.contains("stg-mobile-slot-picker")) render(overlay);
    if (!overlay && currentPanel) clear();
  }
  surface.STG_MOBILE_SAVES = { mount: mount, cleanup: restore,
    setAutosaveNotice: function (callback) { onAutosave = typeof callback === "function" ? callback : null; } };
})(window.MOONSHINE_WORKSPACE.window, window.MOONSHINE_WORKSPACE.document);
