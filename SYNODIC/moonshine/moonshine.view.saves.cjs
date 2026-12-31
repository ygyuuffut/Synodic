/* Mobile save picker presentation. Native save serialization and actions own data. */
(function (surface, viewDocument) {
  "use strict";
  var api = LUNAR.api.moonshine;
  var log = api.logger.scope('MOONSHINE.saves');
  var controller, currentPanel, expanded = null, autosaveSubscription, onAutosave;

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
  function autoExport() {
    var payload = surface.stgReadAutosave && surface.stgReadAutosave();
    if (!payload) return;
    var url = URL.createObjectURL(new Blob([JSON.stringify(payload)], { type: "application/json" }));
    var link = viewDocument.createElement("a");
    link.href = url;
    link.download = "slay-the-giantess-autosave-" + new Date(payload.ts || Date.now()).toISOString().replace(/[:.]/g, "-") + ".json";
    viewDocument.body.appendChild(link);
    link.click();
    link.remove();
    surface.setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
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
  function addStats(detail, payload) {
    var m = typeof surface.stgBuildSaveMeta === "function" ? surface.stgBuildSaveMeta(payload) : {};
    var f = m.fetish || {}, net = (Number(m.chaos) || 0) - (Number(m.grace) || 0);
    var meta = element("div", "meta"), metrics = element("div", "metrics"), fetishes = element("div", "fetishes");
    var ts = typeof surface.stgFormatSaveTs === "function" ? surface.stgFormatSaveTs(payload.ts) : "";
    meta.append(element("time", "time", ts), element("span", "floor", m.submap || (m.floor ? "Floor " + m.floor : "—")));
    metrics.append(stat("save_hp", "HP (" + (m.hp || 0) + " / " + (m.maxHp || 0) + ")", m.hp || 0),
      stat("save_deck", "Deck", m.deckSize || 0),
      stat("save_alignment", net > 0 ? "Chaos" : net < 0 ? "Grace" : "Neutral",
        Math.abs(net), net > 0 ? "chaos" : net < 0 ? "grace" : "neutral"),
      stat("save_data", "Data", m.data || 0, "data"));
    fetishes.append(stat("save_feet", "Feet", f.feet || 0), stat("save_butt", "Butt", f.butt || 0),
      stat("save_mouth", "Mouth", f.mouth || 0), stat("save_blossom", "P — Pussy", f.pussy || 0));
    detail.append(meta, metrics, fetishes);
  }
  function card(payload, auto, index, mode) {
    var key = auto ? "auto" : String(index), open = key === expanded;
    var title = auto ? "Auto Save" : payload && String(payload.saveName || "").trim() || "Slot " + (index + 1);
    var article = element("article", "card"), toggle = button("", "toggle"), detail = element("div", "detail");
    article.dataset.msaveKey = key;
    article.setAttribute("data-ms-library-row", "");
    toggle.classList.add("stg-msave-toggle");
    toggle.title = title;
    toggle.setAttribute("aria-expanded", String(open));
    detail.id = "stg-msave-detail-" + key;
    toggle.setAttribute("aria-controls", detail.id);
    toggle.append(icon("save"), element("span", "name", title));
    article.append(toggle, detail);
    detail.inert = !open;
    if (open) article.classList.add("MOONSHINE-action-open", "MOONSHINE-action-selected", "MOONSHINE-action-revealed");
    var actions = element("div", "actions");
    if (payload) {
      var deleteButton = button("", "delete", index), renameButton = button("", "rename", index);
      deleteButton.setAttribute("aria-label", auto ? "Delete Auto Save" : "Delete Slot " + (index + 1));
      renameButton.setAttribute("aria-label", auto ? "Rename Auto Save" : "Rename Slot " + (index + 1));
      deleteButton.disabled = renameButton.disabled = auto;
      deleteButton.append(icon("delete_forever"));
      renameButton.append(icon("edit"));
      detail.append(deleteButton, renameButton);
      addStats(detail, payload);
      actions.append(button("LOAD", "load", index), writeButton(index, auto, true, mode),
        button("EXPORT", "export", index));
    } else {
      detail.append(element("div", "empty-detail", "No save in this slot."));
      if (!auto) {
        actions.append(writeButton(index, false, false, mode));
        if (mode === "load") actions.append(button("Import", "importTo", index));
      }
    }
    if (actions.childNodes.length) detail.append(actions);
    return { card: article, toggle: toggle, detail: detail };
  }
  function clear() {
    if (controller) controller.destroy();
    if (currentPanel) currentPanel.remove();
    controller = currentPanel = null;
  }
  function render(overlay) {
    if (!mobile() || !overlay || !overlay.querySelector(".stg-slot-modal:not(.stg-msave-panel)")) return;
    var scroll = currentPanel && currentPanel.querySelector(".stg-msave-list").scrollTop;
    clear();
    overlay.classList.add("stg-mobile-slot-picker");
    var mode = surface._stgSlotPickerMode || "load";
    var autosave = surface.stgReadAutosave && surface.stgReadAutosave();
    var slots = surface.stgListSaveSlots ? surface.stgListSaveSlots() : [];
    if (expanded !== "auto" && Number(expanded) >= slots.length) expanded = null;
    var panel = element("section", "panel"), list = element("div", "list"), footer = element("footer", "footer");
    panel.setAttribute("data-ms-library-panel", "");
    panel.setAttribute("data-ms-css-layout", "");
    overlay.setAttribute("aria-label", mode === "save" ? "Save Run" : "Load Run");
    var title = element("h2", "header", "Save and Load");
    title.setAttribute("data-ms-library-header", "");
    list.setAttribute("data-ms-library-list", "");
    footer.setAttribute("data-ms-library-footer", "");
    footer.append(button("Close", "close"));
    panel.append(title, list, footer);
    var rows = new Map();
    [card(autosave, true, -1, mode)].concat(slots.map(function (payload, index) {
      return card(payload, false, index, mode);
    })).forEach(function (row) {
      rows.set(row.card.dataset.msaveKey, row);
      list.append(row.card);
    });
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
      if (!control || control.disabled || control.closest("[inert]")) return;
      var action = control.dataset.msaveAction, index = Number(control.dataset.index);
      log.debug('SAVE_INPUT',{action:action,slot:index===-1?'auto':index,mode:mode});
      if (action === "close") { clear(); surface.stgCloseSlotPicker(); return; }
      var key = control.closest("[data-msave-key]").dataset.msaveKey, row = rows.get(key);
      if (action === "toggle") {
        expanded = accordion.state.requested === row ? null : key;
        accordion.request(rows.get(expanded));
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
