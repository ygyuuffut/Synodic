/* MOONSHINE owned presentation; surface and viewDocument are local ports, not native globals. */
(function(surface, viewDocument){
var setTimeout=surface.setTimeout,setInterval=surface.setInterval,requestAnimationFrame=surface.requestAnimationFrame;
/* Portrait Settings page. Native desktop Settings remains untouched. */
(function () {
  "use strict";
  var tabs = [
    { id: "audio", icon: "volume_up", label: "Audio" },
    { id: "display", icon: "display_settings", label: "Display" },
    { id: "effects", icon: "mobile_vibrate", label: "Effects" },
    { id: "developer", icon: "logo_dev", label: "Developer" },
    { id: "reset", icon: "reset_settings", label: "Reset" }
  ];
  var currentTab = "audio";
  var textWidths = [["standard", "Standard"], ["wide", "Wide"], ["ultrawide", "Ultra"]];
  var autoScale = 40;

  function number(value, fallback) {
    var parsed = Number(value);
    return Number.isFinite(parsed) ? Math.round(parsed) : fallback;
  }
  function call(name) {
    var fn = surface[name];
    if (typeof fn === "function") return fn.apply(surface, Array.prototype.slice.call(arguments, 1));
  }
  function slider(id, label, value, min, max, step) {
    var n = number(value, min);
    var control = '<span data-ms-slider><input type="range" data-range="' + id
      + '" aria-label="' + label.replace(" (Percent)", "") + '" min="' + min
      + '" max="' + max + '" step="' + step + '" value="' + n + '"></span>';
    return '<label class="stg-ms-viewport-range"><span>' + label + '</span>'
      + control + '<output data-output="' + id + '">' + n + '</output></label>';
  }
  function action(id, label, danger, disabled, name) {
    return '<button type="button" class="stg-ms-action' + (danger ? ' stg-ms-action--danger' : '')
      + '" data-ms-action="' + id + '"' + (disabled ? ' disabled' : '')
      + (name ? ' aria-label="' + name + '"' : '') + '>' + label + '</button>';
  }
  function switchRow(id, label, on, disabled) {
    return '<div class="stg-ms-switch-row"><span>' + label + '</span>'
      + '<button type="button" class="stg-ms-switch" role="switch" aria-label="' + label
      + '" aria-checked="' + on + '" data-ms-action="' + id + '"'
      + (disabled ? ' disabled' : '') + '><span aria-hidden="true"></span></button></div>';
  }
  function picker(id, label, selection, choices) {
    return '<div class="stg-ms-scene-filter"><span>' + label + '</span><div data-ms-dropdown="small">'
      + '<button type="button" data-ms-dropdown-trigger data-ms-action="picker" aria-label="' + label + ': ' + selection
      + '" aria-expanded="false" aria-controls="stg-ms-' + id + '-options"><span>' + selection + '</span></button>'
      + '<div id="stg-ms-' + id + '-options" data-ms-dropdown-options hidden><div data-ms-dropdown-list>'
      + choices + '</div></div></div></div>';
  }
  function scaleText(value) { return value === autoScale ? "Auto" : String(value); }
  function advancedDisplay(zoom, auto, textWidth, uiOn, cardOn, condensed) {
    var opacity = MOONSHINE_STORY.backdropOpacity();
    if (opacity == null) opacity = call("stgGetEncPanelOpacity");
    var scale = auto ? autoScale : Math.min(150, Math.max(50, Math.round(zoom / 10) * 10));
    var scaleLabel = scaleText(scale);
    var width = textWidths.find(function (choice) { return choice[0] === textWidth; }) || textWidths[0];
    var choices = textWidths.map(function (choice) {
      return '<button type="button" data-ms-dropdown-option data-display-width="' + choice[0] + '" aria-pressed="'
        + (choice === width) + '">' + choice[1] + '</button>';
    }).join("");
    return slider("gradient", "Scene Gradient (Percent)", call("stgGetBgiGradient"), 0, 100, 1)
      + slider("opacity", "Text Box Opacity (Percent)", opacity, 0, 100, 1)
      + '<label class="stg-ms-viewport-range"><span>UI Scale (Percent)</span><span data-ms-slider>'
      + '<span data-ms-slider-marks="scale" aria-hidden="true">'
      + '<i style="--ms-scale-mark-position:0"></i><i style="--ms-scale-mark-position:calc(1 / 11)"></i>'
      + '<i style="--ms-scale-mark-position:1"></i></span>'
      + '<input type="range" data-range="ui-scale" aria-label="UI Scale" aria-valuetext="' + scaleLabel
      + '" min="' + autoScale + '" max="150" step="10" value="' + scale + '"></span>'
      + '<output data-output="ui-scale"' + (scale === autoScale ? ' data-ms-slider-auto' : '')
      + '><span>' + scaleLabel + '</span></output></label>'
      + picker("width", "Text Width", width[1], choices)
      + switchRow("ui-tips", "UI Tooltips", uiOn) + switchRow("card-tips", "Card Tooltips", cardOn)
      + switchRow("banner-expand", "Expand Banner Icons", !condensed);
  }
  function consentStored() {
    try { return LUNAR.api.moonshine.storage.getItem("stg_consent_v1") === "accepted"; }
    catch (error) { return false; }
  }
  function content(tab) {
    if (tab === "audio") {
      return switchRow("mute", "Master Sound", !surface.STG_MUTED)
        + slider("music", "Music", Number(surface.STG_VOLUME_MUSIC) * 100, 0, 100, 1)
        + slider("sfx", "Sound Effects", Number(surface.STG_VOLUME_SFX) * 100, 0, 100, 1);
    }
    if (tab === "display") {
      var zoom = number((surface._STG_ZOOM || 1) * 100, 100);
      var font = number((surface._STG_PROSE_SCALE || 1) * 100, 100);
      var textWidth = surface._STG_TEXT_WIDTH || "standard";
      var uiOn = viewDocument.body.getAttribute("data-tooltips-ui") !== "off";
      var cardOn = viewDocument.body.getAttribute("data-tooltips-card") !== "off";
      var condensed = typeof surface.stgGetBannerCondensed === "function"
        ? surface.stgGetBannerCondensed() : true;
      var auto = call("stgScaleMode") === "auto";
      var quality = '<div data-ms-graphics-slot=""></div>';
      return quality + slider("font", "Font Size (Percent)", font, 70, 130, 5)
        + slider("brightness", "Story Brightness (Percent)", MOONSHINE_STORY.brightness(), 50, 150, 1)
        + '<label class="stg-ms-fixed-layout"><span>UI Layout</span><output>Mobile Portrait</output>'
        + '<span class="stg-ms-layout-track" data-ms-slider><span data-ms-slider-marks aria-hidden="true">'
        + '<i></i><i></i><i></i><i></i><i></i></span>'
        + '<input type="range" aria-label="UI Layout" aria-valuetext="Mobile Portrait" min="0" max="4" value="1" disabled></span></label>'
        + '<div class="stg-ms-action-grid">' + action("decide-ui", "Decide UI for Me")
        + action("fullscreen", viewDocument.fullscreenElement ? "Exit Full Screen" : "Enter Full Screen") + '</div>'
        + '<button type="button" class="stg-ms-disclosure" data-ms-action="advanced" aria-expanded="false" aria-controls="stg-ms-advanced">'
        + 'Advanced Display Settings</button><div class="stg-ms-options stg-ms-advanced" id="stg-ms-advanced" hidden>'
        + advancedDisplay(zoom, auto, textWidth, uiOn, cardOn, condensed) + '</div>';
    }
    if (tab === "effects") {
      var on = typeof surface.stgScreenFxEnabled === "function" ? surface.stgScreenFxEnabled() : true;
      return switchRow("shake", "Screen Shake", on);
    }
    if (tab === "developer") return switchRow("dev", "Developer's Options", !!viewDocument.getElementById("stg-dev-menu"),
      typeof surface.stgOpenDevMenu !== "function");
    return '<span class="stg-ms-reset-label">Reset the Following:</span><div class="stg-ms-action-grid">'
      + action("tutorials", "Tutorials", true, false, "Reset Tutorials")
      + action("compendium", "Compendium", true, false, "Reset Compendium")
      + action("age", "Age Confirmation", true, !consentStored(), "Reset Age Confirmation")
      + action("factory", "ALL", true, false, "Reset All to Default") + '</div>';
  }
  function expand(button, body, open) {
    button.setAttribute("aria-expanded", String(open));
    body.hidden = !open;
  }
  function project(element) { return MOONSHINE_RUNTIME.refresh({ domains: [], localTargets: [element] }); }
  function visibleSettings(source) {
    var root = MOONSHINE_RUNTIME.root();
    var id = source && source.closest('#stg-mobile-ingame-options') ? '#MOONSHINE-stg-mobile-ingame-options' : '#MOONSHINE-stg-mobile-settings-ui';
    return root && root.querySelector(id);
  }
  function reducedMotion() { return surface.matchMedia("(prefers-reduced-motion: reduce)").matches; }
  async function disclose(button, body, open) {
    var previous = body._stgDisclosureFade;
    var live = visibleSettings(button);
    live = live && live.querySelector("#MOONSHINE-" + body.id);
    button.setAttribute("aria-expanded", String(open));
    if (!live || reducedMotion() || (open && body.hidden)) {
      if (previous) previous.cancel();
      body.hidden = !open;
      return;
    }
    var motion = MOONSHINE_ANIMATION.fade([live], null, open ? 1 : 0, MOONSHINE_ACCORDION.fadeMs);
    if (previous) previous.cancel();
    body._stgDisclosureFade = motion;
    live.inert = !open;
    try {
      await motion.finished;
      if (body._stgDisclosureFade !== motion || !body.isConnected) return;
      body.hidden = !open;
      if (!open) await project(body);
    } finally {
      motion.cancel();
      if (body._stgDisclosureFade === motion) {
        delete body._stgDisclosureFade;
        live.inert = false;
      }
    }
  }
  async function revealDisplayPicker(button, options) {
    await project(button.parentElement);
    if (!button.isConnected || button.getAttribute("aria-expanded") !== "true") return;
    var ui = visibleSettings(button);
    var frame = ui && ui.querySelector("#MOONSHINE-" + options.id);
    if (!frame || frame.hidden) return;
    var body = ui.querySelector('[data-ms-class~="stg-ms-body"]');
    var overflow = frame.getBoundingClientRect().bottom - body.getBoundingClientRect().bottom;
    if (overflow > 0) body.scrollTop += Math.ceil(overflow);
  }
  function render(ui, preserveScroll) {
    var body = ui.querySelector(".stg-ms-body");
    var oldScroll = preserveScroll ? body.scrollTop : 0;
    var advanced = preserveScroll && ui.querySelector('[data-ms-action="advanced"][aria-expanded="true"]');
    var current = tabs.find(function (tab) { return tab.id === currentTab; });
    ui.dataset.tabPanel = current.id;
    var nav = ui.querySelector(".stg-ms-tabs");
    nav.dataset.activeTab = current.id;
    nav.style.setProperty("--ms-settings-tab-index", tabs.indexOf(current));
    ui.querySelectorAll(".stg-ms-tab").forEach(function (button) {
      var selected = button.getAttribute("data-tab") === currentTab;
      button.setAttribute("aria-selected", String(selected));
      button.tabIndex = selected ? 0 : -1;
    });
    ui.querySelector(".stg-ms-title").textContent = current.label + " Settings";
    body.setAttribute("aria-labelledby", "stg-ms-tab-" + current.id);
    ui.querySelector('[data-ms-action="display-defaults"]').hidden = current.id !== "display";
    var options = ui.querySelector(".stg-ms-page-options");
    options.innerHTML = content(current.id);
    options.querySelectorAll("[data-ms-dropdown-trigger]").forEach(function (button) {
      button.appendChild(MOONSHINE_SYMBOLS.outlined("expand_more"));
    });
    options.querySelectorAll(".stg-ms-action-grid .stg-ms-action").forEach(function (button) {
      button.classList.add("stg-ms-page-action");
    });
    ui.querySelector(".stg-ms-dev-slot").hidden = current.id !== "developer" || !viewDocument.getElementById("stg-dev-menu");
    if (advanced && current.id === "display") {
      expand(ui.querySelector('[data-ms-action="advanced"]'), ui.querySelector('#stg-ms-advanced'), true);
    }
    body.scrollTop = oldScroll;
  }
  async function selectTab(ui, tab) {
    ui._stgRequestedTab = tab;
    if (ui._stgChangingTab || ui._stgClosing || tab === currentTab) return;
    var live = visibleSettings();
    if (!live || reducedMotion()) {
      currentTab = tab;
      render(ui, false);
      return;
    }
    var body = live.querySelector("#MOONSHINE-stg-ms-body");
    var headerAction = live.querySelector('[data-ms-action="display-defaults"]');
    var moving = [live.querySelector('[data-ms-class~="stg-ms-title"]'), headerAction, body];
    ui._stgChangingTab = true;
    body.inert = headerAction.inert = true;
    var outgoing, incoming;
    try {
      while (ui.isConnected && live.isConnected && !ui._stgClosing && currentTab !== ui._stgRequestedTab) {
        outgoing = MOONSHINE_ANIMATION.fade(moving, 1, 0, MOONSHINE_ACCORDION.fadeMs);
        await outgoing.finished;
        if (!ui.isConnected || !live.isConnected || ui._stgClosing) break;
        if (currentTab !== ui._stgRequestedTab) {
          if (currentTab === "developer") clearSelectedScene(ui, false);
          currentTab = ui._stgRequestedTab;
          render(ui, false);
          await project(ui);
          body.scrollTop = 0;
        }
        if (!ui.isConnected || !live.isConnected || ui._stgClosing) break;
        incoming = MOONSHINE_ANIMATION.fade(moving, 0, 1, MOONSHINE_ACCORDION.fadeMs);
        outgoing.cancel();
        await incoming.finished;
        incoming.cancel();
      }
    } finally {
      if (outgoing) outgoing.cancel();
      if (incoming) incoming.cancel();
      body.inert = headerAction.inert = false;
      ui._stgChangingTab = false;
    }
  }
  function resetAllToDefault() {
    try {
      LUNAR.api.moonshine.resetStorage();
    } catch (error) {
      surface.stgShowAlertModal({ title: "Reset Failed", body: "Browser storage could not be cleared.", danger: true });
      return;
    }
    // A fresh boot also resets the current in-memory run and reloads defaults.
    surface.location.reload();
  }
  function resetDisplay(ui) {
    call("stgSetProseScale", 1);
    call("stgSetBgiGradient", surface.STG_BGI_GRADIENT_DEFAULT);
    call("stgSetEncPanelOpacity", surface.STG_ENC_PANEL_OPACITY_DEFAULT);
    MOONSHINE_STORY.setBrightness(100);
    MOONSHINE_STORY.setBackdropOpacity(null);
    call("stgSetScaleMode", "auto");
    call("stgSetTextWidth", "standard");
    call("stgSetTooltipKind", "ui", "on");
    call("stgSetTooltipKind", "card", "on");
    call("stgSetBannerCondensed", true);
    MOONSHINE_GRAPHICS_QUALITY.selectAuto();
    if (ui._stgRender) ui._stgRender(); else render(ui, true);
  }
  function handleAction(id, ui) {
    if (id === "fullscreen") call("stgToggleFullscreen");
    else if (id === "display-defaults") { resetDisplay(ui); return; }
    else if (id === "decide-ui") {
      var recommendation = call("stgRecommendScale");
      if (recommendation && typeof recommendation.prose === "number") call("stgSetProseScale", recommendation.prose);
      MOONSHINE_GRAPHICS_QUALITY.selectAuto();
    }
    else if (id === "tutorials") call("stgResetTutorials");
    else if (id === "compendium") { call("stgResetCompendium"); return; }
    else if (id === "factory") {
      var title = "Reset All to Default?";
      var body = "This will delete all saved runs, Compendium discoveries, settings, and acknowledged warnings. This cannot be undone.";
      surface.stgShowConfirmModal({ title: title, body: body, danger: true,
        okLabel: "Reset All", cancelLabel: "Cancel", onConfirm: resetAllToDefault });
      return;
    }
    else if (id === "age") {
      surface.stgShowConfirmModal({ title: "Reset Age Confirmation?",
        body: "The age confirmation will be requested again on the main menu.",
        okLabel: "Reset", cancelLabel: "Cancel", danger: true, onConfirm: function () {
          call("stgMenuResetConsent");
        } });
      return;
    }
    if (ui._stgRender) ui._stgRender();
    else render(ui, true);
  }
  function preserveMenuBackground(root, background) {
    var replacement = root.querySelector(":scope > .menu-bg");
    if (background && replacement) replacement.replaceWith(background);
  }
  async function returnToMenu(ui) {
    if (ui._stgClosing) return;
    ui._stgClosing = true;
    clearSelectedScene(ui, false);
    if (ui.querySelector(".stg-ms-dev-inline")) call("stgCloseDevMenu");
    if(window.MOONSHINE_GRAPHICS_QUALITY)await MOONSHINE_GRAPHICS_QUALITY.exit();
    var root = viewDocument.getElementById("stg-menu-root");
    if (!root || !mobileMode() || surface.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      call("stgMenuBoot");
      return;
    }
    if (root.classList.contains("stg-ms-leaving")) return;
    var background = root.querySelector(":scope > .menu-bg");
    surface.STG_MOBILE_UI.afterAnimation(ui, function () {
      root.classList.remove("stg-ms-leaving");
      if (!root.isConnected || !ui.isConnected || !mobileMode()) return;
      call("stgMenuBoot");
      preserveMenuBackground(root, background);
      root.querySelectorAll(":scope > .menu-content, :scope > .menu-version").forEach(function (part) {
        part.classList.add("stg-ms-menu-arriving");
      });
    });
    root.classList.add("stg-ms-leaving");
  }
  function mountDeveloperMenu(overlay) {
    var ui = viewDocument.querySelector(".stg-mobile-settings-ui");
    var slot = ui && ui.querySelector(".stg-ms-dev-slot");
    if (!slot || currentTab !== "developer") return false;
    if (overlay.parentNode === slot) return true;
    var nativeList = overlay.firstElementChild && overlay.firstElementChild.children[1];
    if (!nativeList || !nativeList.querySelector(":scope > button")) return false;

    // Presentation reuses the projected native headings and action nodes.
    // The source keys still forward each shortcut through the existing port.
    var groups = [], group = null;
    Array.from(nativeList.children).forEach(function (entry, index) {
      if (entry.tagName !== "BUTTON") {
        group = viewDocument.createElement("section");
        group.className = "stg-ms-scene-group";
        group.dataset.sceneGroup = String(groups.length + 1);
        groups.push({ id: group.dataset.sceneGroup, title: entry.textContent.trim() });
        entry.classList.add("stg-ms-scene-heading");
        nativeList.insertBefore(group, entry);
        group.appendChild(entry);
      } else {
        var caption = viewDocument.createElement("span");
        caption.className = "stg-ms-scene-caption";
        caption.append(...entry.childNodes);
        var first = caption.firstChild;
        if (first && first.nodeType === 3) first.nodeValue = first.nodeValue.replace(/^(?:\\?U0001F41E|\u{1F41E})\s*/u, "");
        entry.classList.remove("menu-btn", "menu-btn-small");
        entry.classList.add("stg-ms-scene-entry");
        entry.id = "stg-ms-scene-" + index;
        entry.setAttribute("aria-expanded", "false");
        entry.appendChild(caption);
        if (group) group.appendChild(entry);
      }
    });
    var filter = viewDocument.createElement("div");
    filter.innerHTML = picker("scene", "Select Scenes", "Display All", "");
    filter = filter.firstElementChild;
    filter.querySelector("[data-ms-dropdown-trigger]").appendChild(MOONSHINE_SYMBOLS.outlined("expand_more"));
    var options = filter.querySelector("[data-ms-dropdown-list]");
    [{ id: "", title: "Display All" }].concat(groups).forEach(function (item) {
      var button = viewDocument.createElement("button");
      button.type = "button";
      button.setAttribute("data-ms-dropdown-option", "");
      button.dataset.sceneChoice = item.id;
      button.setAttribute("aria-pressed", String(!item.id));
      button.textContent = item.title;
      options.appendChild(button);
    });
    nativeList.classList.add("stg-ms-dev-list");
    overlay.classList.add("stg-ms-dev-inline");
    slot.appendChild(overlay);
    overlay.insertBefore(filter, overlay.firstChild);
    slot.hidden = false;
    ui.querySelector('[data-ms-action="dev"]').setAttribute("aria-checked", "true");
    var resume = ui._stgDevResume;
    if (resume) {
      delete ui._stgDevResume;
      var selected = options.querySelector('[data-scene-choice="' + resume.group + '"]');
      if (selected) chooseSceneGroup(ui, selected);
      nativeList.scrollTop = resume.scrollTop;
    }
    return true;
  }
  async function showScene(entry, open, animate) {
    var prior = entry._stgSceneMotion;
    if (prior) {
      prior.cancelled = true;
      prior.opacity.cancel();
      prior.heights.forEach(function (height) { height.cancel(); });
    }
    var live = visibleSettings();
    live = live && live.querySelector("#MOONSHINE-" + entry.id);
    var expanded = String(open);
    if (!animate || !live || reducedMotion() || entry.getAttribute("aria-expanded") === expanded) {
      entry.setAttribute("aria-expanded", expanded);
      return;
    }
    var caption = live.firstElementChild;
    var wraps = open ? caption.scrollWidth > caption.clientWidth + 1
      : caption.scrollHeight > parseFloat(getComputedStyle(caption).lineHeight) + 1;
    if (!wraps) {
      entry.setAttribute("aria-expanded", expanded);
      return;
    }
    var motion = {
      cancelled: false, heights: new Set(),
      opacity: MOONSHINE_ANIMATION.fade([caption], null, 0, MOONSHINE_ACCORDION.fadeMs)
    };
    entry._stgSceneMotion = motion;
    try {
      await motion.opacity.finished;
      if (motion.cancelled || !entry.isConnected || !live.isConnected) return;
      var priorHeight = parseFloat(getComputedStyle(live).height);
      entry.setAttribute("aria-expanded", expanded);
      live.setAttribute("aria-expanded", expanded);
      await MOONSHINE_ACCORDION.height(live, priorHeight, { fromRadius: 8, toRadius: 8, track: motion.heights });
      if (motion.cancelled || !entry.isConnected || !live.isConnected) return;
      var appearance = MOONSHINE_ANIMATION.fade([caption], 0, 1, MOONSHINE_ACCORDION.fadeMs);
      motion.opacity.cancel();
      motion.opacity = appearance;
      await appearance.finished;
    } finally {
      motion.opacity.cancel();
      if (entry._stgSceneMotion === motion) delete entry._stgSceneMotion;
    }
  }
  function clearSelectedScene(ui, animate) {
    var previous = ui._stgSelectedScene;
    ui._stgSelectedScene = null;
    if (previous && previous.isConnected) showScene(previous, false, animate);
  }
  function selectPicker(choice, label) {
    var options = choice.closest("[data-ms-dropdown-options]");
    var button = options.previousElementSibling;
    options.querySelectorAll("[data-ms-dropdown-option]").forEach(function (item) {
      item.setAttribute("aria-pressed", String(item === choice));
    });
    button.firstElementChild.textContent = choice.textContent;
    button.setAttribute("aria-label", label + ": " + choice.textContent);
    disclose(button, options, false);
  }
  function chooseSceneGroup(ui, choice) {
    var id = choice.dataset.sceneChoice;
    clearSelectedScene(ui, false);
    ui.querySelectorAll("[data-scene-group]").forEach(function (group) {
      group.hidden = !!id && group.dataset.sceneGroup !== id;
    });
    selectPicker(choice, "Select Scenes");
    ui.querySelector(".stg-ms-dev-list").scrollTop = 0;
  }
  function keepDeveloperList(ui, entry) {
    var menu = entry.closest(".stg-ms-dev-inline");
    var selected = menu.querySelector('[data-scene-choice][aria-pressed="true"]');
    var live = visibleSettings();
    var list = live && live.querySelector('[data-ms-class~="stg-ms-dev-list"]');
    var resume = { group: selected.dataset.sceneChoice, scrollTop: list ? list.scrollTop : 0 };
    // Native shortcuts close their source menu before running. When a shortcut
    // stays in Settings, restore the same group through the native menu builder.
    queueMicrotask(function () {
      if (!ui.isConnected || currentTab !== "developer" || viewDocument.getElementById("stg-dev-menu") ||
          LUNAR.api.moonshine.chrome.presentation().sceneId !== "Menu" ||
          LUNAR.api.moonshine.transitions.status().kind === "scene") return;
      ui._stgSelectedScene = null;
      ui._stgDevResume = resume;
      call("stgShowDevMenu");
    });
  }
  function onClick(event) {
    var ui = event.currentTarget;
    var tab = event.target.closest(".stg-ms-tab");
    if (tab) { selectTab(ui, tab.dataset.tab); return; }
    if (event.target.closest(".stg-ms-back")) { returnToMenu(ui); return; }
    if (ui._stgChangingTab || ui._stgClosing) { event.stopPropagation(); return; }
    var sceneEntry = event.target.closest(".stg-ms-scene-entry");
    var activateScene = sceneEntry && sceneEntry === ui._stgSelectedScene && !sceneEntry._stgSceneMotion;
    // The inline shell projects the native backdrop, whose click closes the menu.
    // Only a confirmed scene shortcut should reach the native click dispatcher.
    if (!activateScene && event.target.closest(".stg-ms-dev-inline")) event.stopPropagation();
    if (activateScene) { keepDeveloperList(ui, sceneEntry); return; }
    var sceneGroup = event.target.closest("[data-scene-choice]");
    if (sceneGroup) {
      chooseSceneGroup(ui, sceneGroup);
      return;
    }
    var textWidth = event.target.closest("[data-display-width]");
    if (textWidth) {
      call("stgSetTextWidth", textWidth.dataset.displayWidth);
      selectPicker(textWidth, "Text Width");
      return;
    }
    var picker = ui.querySelector("[data-ms-dropdown-trigger][aria-expanded='true']");
    if (picker && !event.target.closest("[data-ms-dropdown]")) disclose(picker, picker.nextElementSibling, false);
    if (sceneEntry && !activateScene) {
      if (sceneEntry !== ui._stgSelectedScene) {
        clearSelectedScene(ui, true);
        ui._stgSelectedScene = sceneEntry;
        showScene(sceneEntry, true, true);
      }
      return;
    }
    var actionButton = event.target.closest("[data-ms-action]");
    if (actionButton) {
      var id = actionButton.dataset.msAction, on = actionButton.getAttribute("aria-checked") === "true";
      if (id === "mute") {
        call("stgToggleMute");
        actionButton.setAttribute("aria-checked", String(!surface.STG_MUTED));
        // Sound does not dirty the compatibility scene. Publish this switch locally.
        project(actionButton);
      } else if (id === "shake") {
        call("stgSetScreenFxEnabled", !on);
        actionButton.setAttribute("aria-checked", String(!!call("stgScreenFxEnabled")));
      } else if (id === "ui-tips" || id === "card-tips") {
        var kind = id === "ui-tips" ? "ui" : "card";
        call("stgSetTooltipKind", kind, on ? "off" : "on");
        actionButton.setAttribute("aria-checked", String(viewDocument.body.getAttribute("data-tooltips-" + kind) !== "off"));
      } else if (id === "banner-expand") {
        call("stgSetBannerCondensed", on);
        actionButton.setAttribute("aria-checked", String(!call("stgGetBannerCondensed")));
      } else if (id === "dev") {
        if (on) {
          clearSelectedScene(ui, false);
          call("stgCloseDevMenu");
          ui.querySelector(".stg-ms-dev-slot").hidden = true;
          actionButton.setAttribute("aria-checked", "false");
        } else call("stgOpenDevMenu");
      } else if (id === "advanced" || id === "picker") {
        if (id === "picker") event.stopPropagation();
        var next = ui.querySelector("#" + actionButton.getAttribute("aria-controls"));
        var open = actionButton.getAttribute("aria-expanded") !== "true";
        disclose(actionButton, next, open);
        if (open && id === "picker" && (ui.dataset.igPage === 'display' || currentTab === "display")) revealDisplayPicker(actionButton, next);
      } else handleAction(id, ui);
      return;
    }
  }
  function commitScale(event) {
    var range = event.target.closest('[data-range="ui-scale"]');
    if (!range) return;
    event.stopPropagation();
    var value = Number(range.value);
    if (value === autoScale) call("stgSetScaleMode", "auto");
    else {
      if (call("stgScaleMode") !== "manual") call("stgSetScaleMode", "manual");
      surface._STG_ZOOM = value / 100;
      call("stgApplyZoom");
      call("stgPersistZoom");
    }
  }
  function onInput(event) {
    var range = event.target.closest("[data-range]");
    if (!range) return;
    var id = range.getAttribute("data-range");
    var value = Number(range.value);
    var output = event.currentTarget.querySelector('[data-output="' + id + '"]');
    if (id === "ui-scale") {
      event.stopPropagation();
      var label = scaleText(value);
      if (output) {
        output.firstElementChild.textContent = label;
        output.toggleAttribute("data-ms-slider-auto", value === autoScale);
      }
      range.setAttribute("aria-valuetext", label);
      return;
    }
    if (output) output.textContent = String(Math.round(value));
    if (id === "music") { call("stgSetVolumeMusic", value / 100); call("stgSetMuteMusic", value === 0); }
    else if (id === "sfx") { call("stgSetVolumeSfx", value / 100); call("stgSetMuteSfx", value === 0); }
    else if (id === "brightness") MOONSHINE_STORY.setBrightness(value);
    else if (id === "gradient") call("stgSetBgiGradient", value);
    else if (id === "opacity") {
      // The original desktop control has a 20% floor. The owned Story Box
      // supplies alpha below that floor using its own presentation setting.
      MOONSHINE_STORY.setBackdropOpacity(value);
      var nativeOpacity = Math.max(20, value);
      if (call("stgGetEncPanelOpacity") !== nativeOpacity) call("stgSetEncPanelOpacity", nativeOpacity);
    }
    else if (id === "font") call("stgSetProseScale", value / 100);
  }
  function onKeydown(event) {
    var tab = event.target.closest(".stg-ms-tab");
    if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    var index = tabs.findIndex(function (item) { return item.id === tab.dataset.tab; });
    if (event.key === "Home") index = 0;
    else if (event.key === "End") index = tabs.length - 1;
    else index = (index + tabs.length + (event.key === "ArrowRight" ? 1 : -1)) % tabs.length;
    var tabId = tabs[index].id;
    selectTab(event.currentTarget, tabId);
    var root = visibleSettings();
    var target = root && root.querySelector('[data-tab="' + tabId + '"]');
    if (target) target.focus({ preventScroll: true });
  }
  function mobileMode() {
    return !!(viewDocument.body && viewDocument.body.classList.contains("stg-mobile-ui") &&
      (!surface.STG_DISPLAY_CONFIG || surface.STG_DISPLAY_CONFIG.detectMode() === "mobile"));
  }
  function installMenuHook() {
    var original = surface.stgOpenSettings;
    if (typeof original !== "function" || original._stgMobileSettingsHook) return;
    var entering = false;
    var wrapped = function () {
      var root = viewDocument.getElementById("stg-menu-root");
      var menu = root && root.querySelector(":scope > .menu-content:not(.menu-content-settings)");
      if (!mobileMode() || !menu || surface.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        var result = original.apply(this, arguments);
        mount();
        return result;
      }
      if (entering) return;
      entering = true;
      var context = this;
      var args = arguments;
      var background = root.querySelector(":scope > .menu-bg");
      surface.STG_MOBILE_UI.afterAnimation(menu, function () {
        entering = false;
        root.classList.remove("stg-ms-entering");
        if (!root.isConnected || !menu.isConnected || !mobileMode()) return;
        original.apply(context, args);
        /* The game rebuilds the menu root; reuse its existing background so
           only the controls transition and the artwork stays uninterrupted. */
        preserveMenuBackground(root, background);
        mount();
      });
      root.classList.add("stg-ms-entering");
    };
    wrapped._stgMobileSettingsHook = true;
    surface.stgOpenSettings = wrapped;
  }
  function mount() {
    installMenuHook();
    if (!viewDocument.body || !viewDocument.body.classList.contains("stg-mobile-ui")) return;
    var root = viewDocument.querySelector("#stg-menu-root .menu-content-settings");
    if (!root) return;
    if (root.querySelector(".stg-mobile-settings-ui")) return;
    root.classList.add("stg-mobile-settings-ready");
    var ui = viewDocument.createElement("div");
    ui.id = "stg-mobile-settings-ui";
    ui.className = "stg-mobile-settings-ui";
    ui.innerHTML = '<div class="stg-ms-tabs" role="tablist" aria-label="Settings sections">'
      + tabs.map(function (tab) {
        return '<button type="button" class="stg-ms-tab" role="tab" id="stg-ms-tab-' + tab.id + '" data-tab="' + tab.id
          + '" aria-controls="stg-ms-body" aria-label="' + tab.label + '"><span>' + tab.label + '</span></button>';
      }).join("")
      + '</div><section class="stg-ms-panel"><header class="stg-ms-header"><h2 class="stg-ms-title"></h2>'
      + '<button type="button" class="stg-ms-header-action" data-ms-action="display-defaults" aria-label="Reset Display Settings" hidden></button></header>'
      + '<div id="stg-ms-body" class="stg-ms-body" role="tabpanel" tabindex="0">'
      + '<div class="stg-ms-options stg-ms-page-options"></div><div class="stg-ms-dev-slot" hidden></div></div>'
      + '<footer class="stg-ms-footer"><button type="button" class="stg-ms-back">Close</button></footer></section>';
    tabs.forEach(function (tab) {
      ui.querySelector('[data-tab="' + tab.id + '"]').prepend(MOONSHINE_SYMBOLS.outlined(tab.icon));
    });
    ui.querySelector(".stg-ms-header-action").appendChild(MOONSHINE_SYMBOLS.outlined("settings_backup_restore"));
    ui.addEventListener("click", onClick);
    ui.addEventListener("input", onInput);
    ui.addEventListener("change", commitScale);
    ui.addEventListener("keydown", onKeydown);
    root.appendChild(ui);
    render(ui, false);
  }
  function updateFullscreen() {
    var button = viewDocument.querySelector('.stg-mobile-settings-ui [data-ms-action="fullscreen"]');
    var label = viewDocument.fullscreenElement ? "Exit Full Screen" : "Enter Full Screen";
    if (button && button.textContent !== label) button.textContent = label;
  }
  function cleanup() {
    var roots = viewDocument.querySelectorAll(".stg-mobile-settings-ready");
    roots.forEach(function (root) {
      root.classList.remove("stg-mobile-settings-ready");
      var ui = root.querySelector(".stg-mobile-settings-ui");
      if (ui) ui.remove();
    });
  }
  surface.STG_MOBILE_SETTINGS = { mount: mount, cleanup: cleanup, mountDeveloperMenu: mountDeveloperMenu,
    updateFullscreen: updateFullscreen,
    content: content, onInput: onInput, onScaleChange: commitScale, handleAction: handleAction, onGuideControl: onClick };
  installMenuHook();
})();

/* In-run mobile options: two pages, shared settings controls/native setters. */
(function () {
  'use strict';
  var root = null, page = 0, opener = null, swap = null, saveObserver = null;
  function mobile() { return viewDocument.body.classList.contains('stg-mobile-ui'); }
  function close() {
    if (swap) swap.cancel();swap = null;
    if (saveObserver) saveObserver.disconnect();saveObserver = null;
    var committed=root&&window.MOONSHINE_GRAPHICS_QUALITY?MOONSHINE_GRAPHICS_QUALITY.exit():Promise.resolve();
    if (root) root.remove();
    root = null;
    if (surface.STG_MOBILE_PAUSE) surface.STG_MOBILE_PAUSE.release('options');
    if (opener && opener.isConnected) opener.focus({ preventScroll: true });
    opener = null;
    return committed;
  }
  function canSave() { return typeof surface.stgCanSave === 'function' && surface.stgCanSave(); }
  function resume(sheet, intent) {
    if (root !== sheet) return;
    sheet.inert = false;
    MOONSHINE_RUNTIME.refresh({ domains: [], localTargets: [sheet] }).then(function () {
      if (root !== sheet) return;
      var button = document.querySelector('#MOONSHINE-stg-mobile-ingame-options [data-ig="' + intent + '"]');
      if (button) button.focus({ preventScroll: true });
    });
  }
  function confirmExit(kind) {
    var sheet = root;
    var original = surface.stgShowConfirmModal;
    // Keep the complete panel painted beneath the confirmation scrim.
    sheet.inert = true;
    surface.stgShowConfirmModal = function (options) {
      var confirm = options.onConfirm, cancel = options.onCancel;
      var result = original(Object.assign({}, options, {
        danger: true,
        onCancel: function () {
          resume(sheet, kind);
          if (cancel) cancel();
        },
        onConfirm: async function () { await close(); if (confirm) confirm(); }
      }));
      var dialog = viewDocument.getElementById('stg-confirm-modal');
      if (dialog) dialog.classList.add('stg-ig-confirm');
      return result;
    };
    try { surface[kind === 'menu' ? 'stgConfirmExitToMenu' : 'stgConfirmQuit'](); }
    finally { surface.stgShowConfirmModal = original; }
  }
  function render() {
    if (!root) return;
    var panel = root.querySelector('.stg-ig-content');
    var api = surface.STG_MOBILE_SETTINGS;
    var tab = page === 0 ? 'audio' : 'display';
    var advanced = panel.querySelector('.stg-ms-disclosure[aria-expanded="true"]');
    panel.innerHTML = '<div class="stg-ms-options">' + api.content(tab) + '</div>';
    panel.querySelectorAll('[data-ms-dropdown-trigger]').forEach(function (button) { button.append(MOONSHINE_SYMBOLS.outlined('expand_more')); });
    panel.querySelectorAll('.stg-ms-action-grid .stg-ms-action').forEach(function (button) { button.classList.add('stg-ms-page-action'); });
    if (advanced && page === 1) {
      panel.querySelector('.stg-ms-disclosure').setAttribute('aria-expanded', 'true');
      panel.querySelector('.stg-ms-advanced').hidden = false;
    }
    root.querySelector('h1').textContent = 'Ingame Options - ' + (page === 0 ? 'Audio' : 'Display');
    root.querySelector('[data-ig="reset"]').hidden = page === 0;
    root.dataset.igPage = tab;
    if (window.MOONSHINE_GRAPHICS_QUALITY) MOONSHINE_GRAPHICS_QUALITY.refresh();
    panel.scrollTop = 0;
    surface.STG_MOBILE_UI.syncZoom(root);
  }
  function flip() {
    if (swap) return;
    var options = root, visible = document.getElementById('MOONSHINE-stg-mobile-ingame-options');
    var fields = visible && visible.querySelectorAll('h1,[data-ig="reset"],[data-ms-class~="stg-ig-content"]');
    if (!fields) { page = (page + 1) % 2;render();return; }
    swap = MOONSHINE_ANIMATION.fade(fields, null, 0, 100);
    swap.finished.then(function () {
      if (root !== options) return;
      swap.cancel();page = (page + 1) % 2;render();
      swap = MOONSHINE_ANIMATION.fade(fields, 0, 1, 140);
      swap.finished.then(function () { if (root === options && swap) { swap.cancel();swap = null; } });
    });
  }
  function openSaves() {
    var options = root;
    surface.stgOpenSlotPicker(canSave() ? 'save' : 'load');
    var picker = viewDocument.getElementById('stg-slot-picker');
    if (!picker) return;
    picker.dataset.igSaves = '';
    options.inert = true;
    if (surface.STG_MOBILE_PAUSE) surface.STG_MOBILE_PAUSE.acquire('save');
    saveObserver = new MutationObserver(function () {
      var current = viewDocument.getElementById('stg-slot-picker');
      if (current) { current.dataset.igSaves = '';return; }
      saveObserver.disconnect();saveObserver = null;
      resume(options, 'save');
    });
    saveObserver.observe(viewDocument.body, { childList: true });
  }
  function iconAction(name, label, icon) {
    return '<button type="button" class="stg-ms-header-action" data-ig="' + name + '" aria-label="' + label + '">'
      + MOONSHINE_SYMBOLS.outlined(icon).outerHTML + '</button>';
  }
  function open(anchor) {
    if (root) { close(); return; }
    opener = anchor || document.activeElement;
    if (opener && opener.dataset.msChromeControl) MOONSHINE_RUNTIME.rememberChromeOpener(opener.dataset.msChromeControl);
    page = 0;
    LUNAR.api.moonshine.fonts.load('symbol');
    root = viewDocument.createElement('div'); root.id = 'stg-mobile-ingame-options';
    root.innerHTML = '<section class="stg-ig-panel stg-ms-panel" role="dialog" aria-modal="true" aria-labelledby="stg-ig-title">'
      + '<header class="stg-ms-header"><h1 class="stg-ms-title" id="stg-ig-title"></h1><div class="stg-ig-tools">'
      + iconAction('reset', 'Reset display settings', 'history') + iconAction('prev', 'Previous page', 'profile_prev')
      + iconAction('next', 'Next page', 'profile_next') + iconAction('menu', 'Return to Main Menu', 'profile_home')
      + iconAction('save', 'Save and Load', 'profile_save') + '</div></header>'
      + '<div class="stg-ig-content stg-ms-body"></div><footer class="stg-ms-footer">'
      + '<button type="button" class="stg-ms-page-action stg-ms-danger" data-ms-button="translucent" data-ms-button-appearance="panel" data-ms-button-size="regular" data-ms-button-tone="danger" data-ig="quit">Quit Game</button>'
      + '<button type="button" class="stg-ms-back" data-ms-button="translucent" data-ms-button-appearance="panel" data-ms-button-size="regular" data-ms-button-tone="lavender" data-ig="close">Close</button></footer></section>';
    root._stgRender = render;
    viewDocument.body.appendChild(root);
    if (surface.STG_MOBILE_PAUSE) surface.STG_MOBILE_PAUSE.acquire('options');
    render();
    root.addEventListener('input', surface.STG_MOBILE_SETTINGS.onInput);
    root.addEventListener('change', surface.STG_MOBILE_SETTINGS.onScaleChange);
    root.addEventListener('click', function (event) {
      if (event.target.closest('[data-ms-dropdown-option],[data-ms-action]')) {
        surface.STG_MOBILE_SETTINGS.onGuideControl(event);return;
      }
      var button = event.target.closest('[data-ig]');
      if (!button) { if (event.target === root) close(); return; }
      switch (button.dataset.ig) {
        case 'prev': case 'next': flip(); break;
        case 'reset': surface.STG_MOBILE_SETTINGS.handleAction('display-defaults', root); break;
        case 'close': close(); break;
        case 'save': openSaves(); break;
        case 'menu': case 'quit': confirmExit(button.dataset.ig); break;
      }
    });
    root.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') { event.preventDefault(); event.stopPropagation(); close(); return; }
      if (event.key !== 'Tab') return;
      var nodes = Array.from(root.querySelectorAll('button:not(:disabled), input:not(:disabled)')).filter(function (node) { return !node.closest('[hidden],[inert]'); });
      var first = nodes[0], last = nodes[nodes.length - 1];
      if (event.shiftKey && viewDocument.activeElement === first) { event.preventDefault(); last.focus(); }
      else if (!event.shiftKey && viewDocument.activeElement === last) { event.preventDefault(); first.focus(); }
    });
    root.querySelector('[data-ig="close"]').focus({ preventScroll: true });
  }
  function mount() {
    ['stgToggleBannerFlyout', 'stgToggleSettingsFlyout', 'stgToggleSoundFlyout'].forEach(function (name) {
      var original = surface[name];
      if (typeof original !== 'function' || original._stgIngameOptions) return;
      var wrapped = function () { if (mobile()) return open(); return original.apply(this, arguments); };
      wrapped._stgIngameOptions = true;
      surface[name] = wrapped;
    });
    if (root) surface.STG_MOBILE_UI.syncZoom(root);
  }
  surface.addEventListener('fullscreenchange', function () {
    surface.STG_MOBILE_SETTINGS.updateFullscreen();
    if (root) render();
  });
  if (surface.jQuery) surface.jQuery(viewDocument).on(':passageinit.stgIngameOptions', close);
  window.addEventListener('LUNAR-navigation', function (event) {
    if (root && event.detail && event.detail.type === ':passageinit') close();
  });
  surface.STG_MOBILE_INGAME_OPTIONS = { mount: mount, cleanup: close, open: open };
})();

})(window.MOONSHINE_WORKSPACE.window,window.MOONSHINE_WORKSPACE.document);
