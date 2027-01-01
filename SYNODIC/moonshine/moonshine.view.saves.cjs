/* Mobile save picker presentation. Native save serialization and actions own data. */
(function (surface, viewDocument) {
  "use strict";
  var api = LUNAR.api.moonshine;
  var log = api.logger.scope('MOONSHINE.saves');
  var controller, currentPanel, expanded = null, autosaveSubscription, onAutosave, importSubscription, dismissNotice, renamePrompt;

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
    var link = document.createElement("a");
    var url = URL.createObjectURL(new Blob([text], { type: "application/json" }));
    try {
      link.href = url;
      link.download = filename;
      link.setAttribute("data-MOONSHINE-owned", "");
      document.body.appendChild(link);
      link.click();
    } finally {
      link.remove();
      surface.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
    }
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
  function writeButton(index, auto, filled, mode, writable, previous) {
    var control = button("", previous ? "overwriteLegacy" : "overwrite", index);
    control.classList.add("stg-msave-overwrite");
    control.dataset.msGuideControl = "";
    control.setAttribute("aria-label", previous ? "Overwrite previous save" : auto ? "Save to Auto Save"
      : (filled ? "Overwrite Slot " : "Save to Slot ") + (index + 1));
    // A manual disk opened from an unsafe passage still explains the lock.
    // Auto Save and the home Load picker have no manual write action at all.
    if (auto || previous || !writable) control.disabled = true;
    else if (canWrite(mode)) control.disabled = false;
    else if (viewDocument.getElementById("stg-mobile-ingame-options")) {
      control.setAttribute("aria-disabled","true");
      control.dataset.saveUnavailable = "";
    } else control.disabled = true;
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
  function card(payload, auto, index, mode, held, slot) {
    var title = auto ? "Auto Save" : slot && slot.name || "Slot " + (index + 1);
    var row = saveRow(auto ? "auto" : String(index), title), detail = row.detail;
    var actions = element("div", "actions"), writable = slot && slot.canWrite;
    row.slot = slot;
    if (held) {
      detail.append(element("div", "empty-detail", "An older save is protected here. Export it below, free some storage and reopen the game."));
    } else if (!slot || !slot.available || slot.occupied !== !!payload) {
      // A protected or unreadable slot must not look like an empty destination.
      detail.append(element("div", "empty-detail", slot && slot.occupied ? "This save is protected." : "This slot is unavailable."));
      actions.append(writeButton(index, auto, !!payload, mode, false));
    } else if (payload) {
      addTools(detail, index, auto ? "Auto Save" : "Slot " + (index + 1), auto, false);
      addStats(detail, payload.ts, typeof surface.stgBuildSaveMeta === "function" ? surface.stgBuildSaveMeta(payload) : {});
      actions.append(button("LOAD", "load", index), writeButton(index, auto, true, mode, writable),
        button("EXPORT", "export", index));
    } else {
      detail.append(element("div", "empty-detail", "No save in this slot."));
      if (!auto) {
        actions.append(writeButton(index, false, false, mode, writable));
        if (mode === "load") actions.append(button("Import", "importTo", index));
      }
    }
    if (actions.childNodes.length) detail.append(actions);
    return row;
  }
  function sourceLabel(entry) {
    return entry.slot === "auto" ? "Previous Auto Save" : "Previous Slot " + (entry.slot + 1);
  }
  function legacyCard(entry) {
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
    var actions = element("div", "actions");
    if (!protectedFile) actions.append(button("IMPORT", "importLegacy"));
    actions.append(writeButton(null, auto, true, null, false, true), button("EXPORT", "exportLegacy"));
    row.detail.append(actions);
    return row;
  }
  // 014 reuses the entry/confirmation panels. Only labels and opaque receipts
  // cross this boundary. Nothing in the translated dialog is read back.
  function notice(kind, title, paragraphs, respond, targets) {
    var create = MOONSHINE_ACTION_COMPONENTS.element;
    var root = create("dialog", "prompt-host"), panel = create("div", "prompt-panel");
    var heading = create("h2", "prompt-title", title), body = create("div", "prompt-body");
    var actions = create("footer", "prompt-actions"), importing = kind === "import";
    root.id = "MOONSHINE-save-notice";
    root.dataset.msSaveNotice = kind;
    root.setAttribute("data-MOONSHINE-owned", "");
    root.setAttribute("translate", "yes");
    root.setAttribute("aria-modal", "true");
    heading.id = root.id + "-title";
    body.id = root.id + "-body";
    root.setAttribute("aria-labelledby", heading.id);
    root.setAttribute("aria-describedby", body.id);
    if (!importing) root.setAttribute("role", "alertdialog");
    body.tabIndex = 0;
    paragraphs.forEach(function (item) {
      var line = create("div", "save-line", typeof item === "string" ? item : item.literal);
      if (item.literal != null) line.setAttribute("translate", "no");
      if (item.warning) {
        line.classList.add("MOONSHINE-save-warning");
        line.append(create("strong", "save-warning-title", "Warning:"), document.createTextNode(item.warning));
      }
      body.append(line);
    });
    function fit() {
      var v = api.display.viewport();
      root.style.zoom = String(1 / v.scale);
      root.style.width = v.width + "px";
      root.style.height = v.height + "px";
      root.style.top = v.offsetTop + "px";
    }
    function listen(method) {
      window[method]("resize", fit);
      window[method]("pagehide", dismiss);
      window[method]("LUNAR-navigation", dismiss);
      if (window.visualViewport) {
        window.visualViewport[method]("resize", fit);
        window.visualViewport[method]("scroll", fit);
      }
    }
    function dismiss() { finish(null); }
    function finish(choice) {
      if (dismissNotice !== dismiss) return;
      dismissNotice = null;
      listen("removeEventListener");
      if (root.open) root.close();
      root.remove();
      api.timing.release("save-notice");
      log.info("SAVE_NOTICE_CLOSE", { kind: kind, confirmed: choice != null, target: importing ? choice : null });
      if (respond) respond(choice);
    }
    function add(label, choice, target) {
      var control = document.createElement("button");
      control.type = "button";
      if (target) {
        control.dataset.msSaveTarget = target.slot;
        control.disabled = !target.available;
        control.title = label;
        control.setAttribute("aria-label", "Slot " + (target.slot + 1) + (target.name ? " · " + label : ""));
        var caption = create("span", "save-target-name", label);
        if (target.name) caption.setAttribute("translate", "no");
        control.append(icon("save_target_" + (target.slot + 1)), caption);
      } else {
        control.dataset.msSaveChoice = choice == null ? "cancel" : "confirm";
        control.textContent = label;
      }
      MOONSHINE_COMPONENTS.button(control, { size: "regular", appearance: "panel",
        tone: importing ? "lavender" : "danger", style: importing || choice == null ? "translucent" : "solid" });
      control.addEventListener("click", function () { if (!control.disabled) finish(choice); });
      actions.append(control);
    }
    if (importing) targets.forEach(function (target) {
      add(target.name || "Slot " + (target.slot + 1), target.slot, target);
    });
    if (importing || kind === "delete") add("Cancel", null);
    if (!importing) add(kind === "delete" ? "Delete" : "OK", true);
    root.addEventListener("cancel", function (event) { event.preventDefault(); dismiss(); });
    root.addEventListener("close", dismiss);
    root.addEventListener("keydown", function (event) {
      event.stopPropagation();
      if (event.key === "Escape") { event.preventDefault(); dismiss(); }
      else if (event.repeat && (event.key === "Enter" || event.key === " ")) event.preventDefault();
    });
    root.addEventListener("click", function (event) {
      event.stopPropagation();
      if (event.target === root) dismiss();
    });
    panel.append(heading, body, actions);
    root.append(panel);
    dismissNotice = dismiss;
    document.body.append(root);
    fit();
    root.showModal();
    listen("addEventListener");
    api.timing.acquire("save-notice");
    log.info("SAVE_NOTICE_OPEN", { kind: kind });
  }
  function failure(kind, dto) {
    if (kind === "import" && dto && dto.error === "version" && dto.gameVersion) {
      var version = "STG " + dto.gameVersion + (dto.edition ? " " + dto.edition.toUpperCase() : "");
      notice("version", "Import Failed", [
        "The save did not successfully migrate to this version of STG since it is declared for",
        { literal: version }, "Which is not compatible with current version."
      ]);
    } else if (kind === "import") {
      notice("general", "Import Failed", [
        "The save did not successfully migrate to this version of STG due to a general incompatibility of the file or the save has been corrupted.",
        "No changes has been made."
      ]);
    } else if (kind === "delete") {
      notice("delete-error", "Cannot Delete", [
        "The save delete was not successful\nit could be that the original files has been moved or modified."
      ]);
    } else if (kind === "rename") {
      notice("rename-error", "Cannot Rename", [
        "The save was not renamed successfully\nit could be caused from system file permissions", "No changes was done."
      ]);
    } else {
      notice("export-error", "Cannot Export", [
        "The save did not export successfully\nIt may be caused by closing the download prompt prematurely", "You could try again."
      ]);
    }
  }
  function exportSave(entry, previous) {
    var file = entry && (previous ? api.saves.exportLegacy(entry.id) : api.saves.exportCurrent(entry.id));
    if (file) {
      try {
        download(file.filename, file.text);
        log.info("SAVE_DOWNLOAD_REQUESTED", { slot: entry.slot, legacy: previous });
        return;
      } catch (error) {
        log.error("SAVE_DOWNLOAD_FAILED", error, { slot: entry.slot, legacy: previous });
      }
    }
    failure("export");
  }
  function showImport(dto) {
    if (!mobile() || api.mode() !== "mobile" || dismissNotice || renamePrompt) return false;
    if (!dto || dto.error) {
      failure("import", dto);
      return true;
    }
    var panel = currentPanel, mode = surface._stgSlotPickerMode || "load";
    var lines = [
      "You are about to migrate a save file from another STG version to the latest:",
      { literal: dto.name },
      "The save you are trying to migrate above can go into one of the following slots"
    ];
    if (!dto.edition) lines.push("This save could be from PC or DEMO. Only import it if you played it on " +
      api.saves.edition().toUpperCase() + ".");
    lines.push({ warning: "This action will permanently replace the save that was in-place with the migrated save, the imported save may be unstable and frequent backup is recommended. Please consider backup the original save in advance if you do wish to visit it in the future." });
    notice("import", "Save Importing", lines, function (target) {
      if (target == null || api.mode() !== "mobile" || panel && (!panel.isConnected || panel !== currentPanel)) {
        api.saves.resolveImport(dto.id, null);
        return;
      }
      var done = api.saves.resolveImport(dto.id, target);
      if (done) expanded = String(target);
      if (panel || done) surface.stgOpenSlotPicker(mode);
      if (done) MOONSHINE_POPUPS.saveImported(dto.name);
      else failure("import");
    }, dto.targets);
    return true;
  }
  function editSave(action, entry, previous, mode) {
    var removing = action === "delete" || action === "deleteLegacy", panel = currentPanel;
    var label = previous ? sourceLabel(entry) : "Slot " + (entry.slot + 1);
    var name = entry.name || label;
    function commit(value) {
      if (!panel.isConnected || panel !== currentPanel || api.mode() !== "mobile") return;
      var done = removing
        ? (previous ? api.saves.deleteLegacy(entry.id) : api.saves.deleteCurrent(entry.id))
        : (previous ? api.saves.renameLegacy(entry.id, value) : api.saves.renameCurrent(entry.id, value));
      if (done && removing) expanded = null;
      surface.stgOpenSlotPicker(mode);
      if (!done) failure(removing ? "delete" : "rename");
    }
    if (removing) {
      notice("delete", "Deleting Save", [
        "You are about to delete a save:", { literal: name },
        "Are you sure? You will lose it across different versions of the game if it is shared save."
      ], function (confirmed) { if (confirmed) commit(); });
      return;
    }
    var submitted = false;
    renamePrompt = MOONSHINE_TEXT_PROMPT.open({
      title: "Renaming Current Save", layout: "confirmation", confirmLabel: "Rename", maxLength: 40,
      value: name, placeholder: label, inputLabel: "Save name",
      onSubmit: function (value, prompt) {
        if (prompt !== renamePrompt) return;
        submitted = true;
        prompt.close();
        commit(value);
      },
      onClose: function () {
        renamePrompt = null;
        log.info("SAVE_RENAME_CLOSE", { slot: entry.slot, legacy: previous, confirmed: submitted });
      }
    });
    if (!renamePrompt) return;
    renamePrompt.root.dataset.msSaveRename = "";
    renamePrompt.input.select();
    log.info("SAVE_RENAME_OPEN", { slot: entry.slot, legacy: previous });
  }
  function clear() {
    if (dismissNotice) dismissNotice();
    if (renamePrompt) renamePrompt.close();
    if (controller) controller.destroy();
    if (currentPanel) currentPanel.remove();
    controller = currentPanel = null;
  }
  function render(overlay) {
    if (!mobile() || !overlay || !overlay.querySelector(".stg-slot-modal:not(.stg-msave-panel)")) return;
    var scroll = currentPanel && overlay.contains(currentPanel) && currentPanel.querySelector(".stg-msave-list").scrollTop;
    clear();
    overlay.classList.add("stg-mobile-slot-picker");
    var mode = surface._stgSlotPickerMode || "load";
    var autosave = surface.stgReadAutosave && surface.stgReadAutosave();
    var slots = surface.stgListSaveSlots ? surface.stgListSaveSlots() : [];
    var legacy = api.saves.legacy();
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
    appendRow(card(autosave, true, -1, mode, held.includes("auto"), legacy.auto));
    slots.forEach(function (payload, index) {
      appendRow(card(payload, false, index, mode, held.includes(index), legacy.slots[index]));
    });
    var group;
    legacy.entries.forEach(function (entry) {
      var origin = entry.origin || "shared";
      if (group !== origin) {
        group = origin;
        var heading = origin === "previous" ? "Saves From Other Version"
          : origin === "held" ? "Protected Saves" : "Shared Saves · Edition Unknown";
        list.append(element("strong", "legacy", heading));
      }
      appendRow(legacyCard(entry));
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
      if (!control || control.disabled || control.closest("[inert]") || panel !== currentPanel || !panel.isConnected ||
          dismissNotice || renamePrompt) return;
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
      } else if (action === "export" || action === "exportLegacy") {
        exportSave(row.entry || row.slot, !!row.entry);
      } else if (action === "importLegacy") {
        showImport(api.saves.beginImport(row.entry.id));
      } else if (["rename", "renameLegacy", "delete", "deleteLegacy"].includes(action)) {
        editSave(action, row.entry || row.slot, !!row.entry, mode);
      } else if (row.entry) {
        return;
      } else if (key === "auto") {
        if (action === "load") api.saves.loadAutosave();
      } else {
        if (action === "overwrite" && !(row.slot && row.slot.canWrite)) return;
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
    if (importSubscription) { importSubscription(); importSubscription = null; }
    var overlay = viewDocument.getElementById("stg-slot-picker");
    if (!overlay) return;
    overlay.classList.remove("stg-mobile-slot-picker");
    overlay.style.zoom = "";
  }
  function mount() {
    if (!mobile()) { restore(); return; }
    if (!importSubscription) importSubscription = api.saves.subscribeImport(showImport);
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
