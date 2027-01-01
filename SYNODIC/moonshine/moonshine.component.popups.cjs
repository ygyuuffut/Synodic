/* Transient notifications share one overlay and never own dialog focus. */
(function () {
  "use strict";
  var api = LUNAR.api.moonshine;
  var log = api.logger.scope('MOONSHINE.popups');
  var entries = new Map();
  var pending = [];
  var capacity = 3;
  var statisticsScope = "game-statistics";
  var root = null, list = null, viewportFrame = null;
  var reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
  var offscreen = "translateX(calc(100% + 16px))";

  function fit() {
    viewportFrame = null;
    if (!root) return;
    var viewport = api.display.viewport();
    var visual = window.visualViewport;
    var width = visual ? visual.width : viewport.width;
    var right = visual ? Math.max(0, viewport.width - width - visual.offsetLeft) : 0;
    var hud = document.getElementById("MOONSHINE-top-hud");
    var hudBottom = hud && !hud.hasAttribute("data-ms-suspended") ? hud.getBoundingClientRect().bottom : 0;
    var height = viewport.height;
    var inset = Math.max(height * .06, hudBottom ? hudBottom - viewport.offsetTop + 4 : 0);
    var budget = Math.max(48, Math.floor(height / 3));
    // Budget for a wrapped label and its value as well as the inter-row gap.
    capacity = Math.max(1, Math.min(3, Math.floor((budget + 8) / 72)));
    root.style.zoom = String(1 / viewport.scale);
    root.style.setProperty("--ms-popup-vw", width + "px");
    root.style.setProperty("--ms-popup-vh", viewport.height + "px");
    root.style.setProperty("--ms-popup-right", right + "px");
    root.style.setProperty("--ms-popup-top", viewport.offsetTop + "px");
    root.style.setProperty("--ms-popup-anchor", inset + "px");
    root.style.setProperty("--ms-popup-budget", budget + "px");
    if (entries.size > capacity) {
      var overflow = Array.from(entries.values()).slice(capacity);
      pending.unshift(...overflow.filter(function (entry) { return !entry.closing; }).map(function (entry) { return entry.notice; }));
      overflow.forEach(remove);
    }
    fillAvailable();
  }

  function resize() {
    if (viewportFrame !== null) return;
    viewportFrame = api.timing.ui(function () { return requestAnimationFrame(fit); });
  }

  function viewportEvents(method) {
    window[method]("resize", resize);
    window[method]("stg-display-config-change", modeChanged);
    if (window.visualViewport) {
      visualViewport[method]("resize", resize);
      visualViewport[method]("scroll", resize);
    }
  }

  function remove(entry) {
    clearTimeout(entry.timer);
    if (entry.animation) entry.animation.cancel();
    entry.element.remove();
    entries.delete(entry.element);
  }

  function fillAvailable() {
    if (!root) return;
    while (pending.length && entries.size < capacity) render(pending.shift());
    if (entries.size) return;
    viewportEvents("removeEventListener");
    if (viewportFrame !== null) cancelAnimationFrame(viewportFrame);
    viewportFrame = null;
    root.remove();
    root = list = null;
  }

  function release(entry) {
    remove(entry);
    fillAvailable();
  }

  function clear(scope) {
    pending = scope === undefined ? [] : pending.filter(function (notice) { return notice.scope !== scope; });
    entries.forEach(function (entry) {
      if (scope === undefined || entry.notice.scope === scope) remove(entry);
    });
    fillAvailable();
  }

  function modeChanged() {
    if (api.mode() === "mobile") resize();
    else clear();
  }

  function animate(element, frames, duration, easing) {
    if (reducedMotion.matches || !element.animate) return null;
    return api.timing.ui(function () {
      return element.animate(frames, { duration: duration, easing: easing, fill: "both" });
    });
  }

  function dismiss(entry, tapped) {
    if (entry.closing === "tap" || entry.closing && !tapped) return;
    clearTimeout(entry.timer);
    entry.closing = tapped ? "tap" : "timeout";
    if (tapped) log.debug('POPUP_DISMISSED',{tone:entry.notice.tone});
    var style = getComputedStyle(entry.element);
    var start = { opacity: style.opacity, transform: style.transform };
    if (entry.animation) entry.animation.cancel();
    var exit = animate(entry.element, [start,
      { opacity: 0, transform: tapped ? start.transform : offscreen }], 160, "ease-in");
    entry.animation = exit;
    if (!exit) release(entry);
    else exit.finished.then(function () {
      if (entry.animation === exit && entries.has(entry.element)) release(entry);
    }, function () {});
  }

  function entryFor(event) {
    return entries.get(event.target.closest(".MOONSHINE-popup"));
  }

  // The scene curtain uses the browser top layer, which ignores z-index.
  // Reorder the host only. Keep the active notices, animations and deadlines.
  function aboveCurtain() {
    if (!root || !entries.size) return;
    if (!root.showPopover) { document.body.append(root); return; }
    if (root.matches(':popover-open')) root.hidePopover();
    root.showPopover();
  }

  function mount() {
    root = document.createElement("div");
    root.id = "MOONSHINE-popups";
    root.setAttribute("data-MOONSHINE-owned", "");
    root.setAttribute("translate", "yes");
    list = document.createElement("div");
    list.className = "MOONSHINE-popup-list";
    root.append(list);
    if (root.showPopover) root.setAttribute("popover", "manual");
    document.body.append(root);
    if (root.showPopover) root.showPopover();
    fit();
    viewportEvents("addEventListener");
    root.addEventListener("pointerdown", function (event) {
      if (!entryFor(event)) return;
      event.preventDefault();
      event.stopPropagation();
    });
    root.addEventListener("click", function (event) {
      var entry = entryFor(event);
      if (!entry) return;
      event.preventDefault();
      event.stopPropagation();
      dismiss(entry, true);
    });
  }

  function keyFor(notice) {
    var change = notice.statistic;
    return JSON.stringify([notice.scope ?? null, notice.tone, notice.title,
      change ? [change.kind, change.subject, change.delta, change.value] : notice.detail || ""]);
  }

  function show(options) {
    if (api.mode() !== "mobile" || (api.chrome.presentation().mode === "COMBAT" && options.scope !== "save-unavailable")) return;
    var notice = Object.assign({ tone: "info" }, options);
    notice.key = keyFor(notice);
    if (!(notice.statistic && notice.statistic.locked) && (Array.from(entries.values()).some(function (entry) { return entry.notice.key === notice.key; }) ||
        pending.some(function (queued) { return queued.key === notice.key; }))) return;

    var tail = pending[pending.length - 1];
    var next = notice.statistic, previous = tail && tail.statistic;
    if (next && !next.locked && !next.purchase && previous && !previous.locked && !previous.purchase && next.kind === previous.kind && next.subject === previous.subject &&
        next.value - next.delta === previous.value && Math.sign(previous.delta) === Math.sign(next.delta)) {
      tail.statistic = Object.assign({}, next, { delta: previous.delta + next.delta });
      tail.key = keyFor(tail);
      log.debug('POPUP_MERGED',{kind:next.kind});
    } else pending.push(notice);
    if (!root) mount();
    else {
      // A station or store may have entered the top layer after an earlier notice.
      if (next && next.kind === 'data' && next.delta < 0) aboveCurtain();
      else if (!root.showPopover && entries.size < capacity) document.body.append(root);
      fillAvailable();
    }
  }

  function render(notice) {
    var tone = notice.tone;
    var button = document.createElement("button");
    var mark = document.createElement("span"), copy = document.createElement("span");
    var title = document.createElement("strong");
    button.className = "MOONSHINE-popup";
    button.type = "button";
    button.dataset.tone = tone;
    button.setAttribute("aria-label", "Dismiss notification: " + notice.title);
    mark.className = "MOONSHINE-popup-mark";
    mark.setAttribute("aria-hidden", "true");
    mark.setAttribute("translate", "no");
    if (notice.icon) mark.append(MOONSHINE_SYMBOLS.outlined(notice.icon));
    else if (tone === "reset") mark.append(MOONSHINE_SYMBOLS.outlined("reset_settings"));
    else mark.textContent = { success: "✓", error: "!", info: "i" }[tone];
    copy.className = "MOONSHINE-popup-copy";
    copy.setAttribute("role", tone === "error" ? "alert" : "status");
    title.textContent = notice.title;
    copy.append(title);
    if (notice.statistic) {
      var change = notice.statistic;
      var detail = document.createElement("span");
      var delta = document.createElement("span");
      delta.dataset.sign = change.delta > 0 ? "gain" : "loss";
      var unit = change.kind === "power" ? "%" : "";
      delta.textContent = (change.delta > 0 ? "+" : "") + change.delta + unit;
      var status = change.locked ? notice.statLabel + " is Locked at " : "now: ";
      detail.append(notice.statLabel + " ", delta, " (" + status + change.value + unit + ")");
      copy.append(detail);
    } else if (notice.detail) {
      var description = document.createElement("span");
      description.textContent = notice.detail;
      copy.append(description);
    }
    button.append(mark, copy);
    var entry = { element: button, notice: notice };
    entries.set(button, entry);
    log.debug('POPUP_SHOWN',{tone:tone,kind:notice.statistic ? notice.statistic.kind : 'notice',purchase:!!notice.statistic?.purchase,visible:entries.size});
    list.append(button);
    entry.animation = animate(button, [{ opacity: 0, transform: offscreen },
      { opacity: 1, transform: "none" }], 180, "ease-out");
    entry.timer = api.timing.ui(function () {
      return setTimeout(function () { dismiss(entry, false); }, notice.duration ?? 3000);
    });
  }

  var losses = {
    power: "Power Expended!", data: "Data Expended!", dataCap: "Data Cap Decreased!",
    chaos: "Chaos Expended!", grace: "Grace Expended!",
    feet: "Fetish Expended!", mouth: "Fetish Expended!", butt: "Fetish Expended!", pussy: "Fetish Expended!"
  };
  var gains = {
    power: ["Power Recharged!", "Power", "popup_power"],
    dataCap: ["Data Cap Increased!", "Data Cap", "save_data"],
    data: ["Data Acquired!", "Data", "save_data"],
    chaos: ["Alignment Shift Towards Chaos!", "Chaos", "profile_chaos"],
    logic: ["Alignment Shift Towards Logic!", "Logic", "profile_logic"],
    grace: ["Alignment Shift Towards Grace!", "Grace", "profile_grace"],
    feet: ["Fetish Gained!", "Feet", "save_butt"],
    mouth: ["Fetish Gained!", "Mouth", "save_mouth"],
    butt: ["Fetish Gained!", "Rear", "save_feet"],
    pussy: ["Fetish Gained!", "Blossom", "save_blossom"]
  };

  function showStatistic(change) {
    var title, label, icon, tone = "info";
    if (change.kind === "development") {
      show({ scope: statisticsScope, tone: "development", icon: "logo_dev",
        title: "Development Mode Enabled", detail: "To change: Home - Settings - Developer" });
      return;
    }
    if (change.kind === "data" && change.purchase) {
      title = "Upgrade Purchased!";
      label = "Data";
      icon = "manufacturing";
    } else if (change.locked) {
      label = { grace: "Grace", chaos: "Chaos", data: "Data", health: "Health", power: "Power" }[change.kind];
      if (!label || !change.delta) return;
      title = (label === "Grace" || label === "Chaos" ? "Alignment" : label) + " Change Detected";
      tone = "development"; icon = "logo_dev";
    } else if (change.kind === "affinity") {
      title = change.subject + (change.delta > 0 ? " Affinity Gained!" : " Affinity Lost!");
      label = "Affinity";
      icon = "profile_affinity";
    } else if (change.kind === "health") {
      title = change.subject ? change.subject + (change.delta > 0 ? " Gained Health!" : " Lost Health!") :
        change.delta > 0 ? "Player Health Gained!" : "Player Health Lost!";
      label = "HP";
      icon = "popup_health";
    } else {
      var gain = gains[change.kind];
      if (!gain || !change.delta) return;
      title = change.delta > 0 ? gain[0] : losses[change.kind];
      if (!title) return;
      label = gain[1]; icon = gain[2];
      if (change.kind === "chaos" || change.kind === "grace" || change.kind === "logic") tone = change.kind;
    }
    show({ scope: statisticsScope, tone: tone, title: title, statLabel: label, icon: icon, statistic: change });
  }

  api.updates.subscribeStatistics(function (batch) {
    if (batch.reset) clear(statisticsScope);
    batch.changes.forEach(showStatistic);
  });
  api.chrome.subscribe(function (presentation) {
    if (presentation.mode === "COMBAT") {
      // A save lock is prompted by a tap inside the options overlay.
      pending = pending.filter(function(notice){return notice.scope === "save-unavailable";});
      entries.forEach(function(entry){if (entry.notice.scope !== "save-unavailable") remove(entry);});
    }
    else if (root) resize();
  });

  // Both file and history imports share the master sheet's success notice.
  // The display name stays in the rendered text, outside diagnostic events.
  function saveImported(name) {
    log.info('SAVE_IMPORT_NOTICE');
    show({ scope: "save-import", title: "Save Imported!", icon: "scan_complete",
      detail: "Save Imported to " + name });
  }

  window.MOONSHINE_POPUPS = Object.freeze({ show: show, saveImported: saveImported, clear: clear, aboveCurtain: aboveCurtain, showStatistic: showStatistic });
})();

/* Keep the native reset operation and adapt its synchronous completion notice. */
(function (surface) {
  "use strict";
  var resetCommand = null;

  function hook(name, render) {
    var original = surface[name];
    if (typeof original !== "function" || original._stgMobilePopup) return;
    var mobile = function () { return render(original, arguments); };
    mobile._stgMobilePopup = true;
    surface[name] = mobile;
  }

  function install() {
    hook("stgFlashSaveToast", function (_original, args) {
      if (!resetCommand) {
        var saved = /^Saved to (Slot [1-9]\d*)(?: \(([\s\S]+)\))?\.$/.exec(args[0]);
        if (saved) MOONSHINE_POPUPS.show({ title: "Game Saved!", icon: "scan_complete",
          detail: "Progress saved to " + (saved[2] || saved[1]) });
        else MOONSHINE_POPUPS.show({ title: args[0], duration: 1400 });
      } else if (resetCommand === "stgResetTutorials") {
        MOONSHINE_POPUPS.clear("tutorial-reset");
        MOONSHINE_POPUPS.show({ scope: "tutorial-reset", tone: "reset",
          title: "Tutorial Reset Complete", detail: "Tutorial will display again" });
      }
    });
    hook("stgRsToast", function (_original, args) {
      MOONSHINE_POPUPS.show({ title: args[0], duration: 1700 });
    });
    ["stgResetTutorials", "stgResetToRecommended", "stgResetUi"].forEach(function (name) {
      hook(name, function (original, args) {
        var previous = resetCommand;
        resetCommand = name;
        try { return original.apply(surface, args); }
        finally { resetCommand = previous; }
      });
    });
  }
  install();
  window.addEventListener("LUNAR-navigation", install, { once: true });
})(window.MOONSHINE_WORKSPACE.window);
