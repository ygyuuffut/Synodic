/* MOONSHINE owned presentation; surface and viewDocument are local ports, not native globals. */
(function(surface, viewDocument){
var setTimeout=surface.setTimeout,setInterval=surface.setInterval,requestAnimationFrame=surface.requestAnimationFrame;
/* Mobile presentation for native fullscreen, confirmation, age consent,
   Credits and Dev Features. Native buttons and callbacks stay in place. */
(function () {
  "use strict";

  function mobile() {
    return viewDocument.body && viewDocument.body.classList.contains("stg-mobile-portrait");
  }
  function setText(element, value) {
    if (!element) return;
    if (element._stgMobileOriginalText === undefined) {
      element._stgMobileOriginalText = element.textContent;
    }
    if (element.textContent !== value) element.textContent = value;
  }
  function restoreText(element) {
    if (element && element._stgMobileOriginalText !== undefined) {
      element.textContent = element._stgMobileOriginalText;
      delete element._stgMobileOriginalText;
    }
  }
  function syncOverlay(overlay) {
    if (overlay._stgMobileOriginalZoom === undefined) {
      overlay._stgMobileOriginalZoom = overlay.style.zoom;
    }
    surface.STG_MOBILE_UI.syncZoom(overlay);
  }
  function restoreOverlay(overlay) {
    if (overlay && overlay._stgMobileOriginalZoom !== undefined) {
      overlay.style.zoom = overlay._stgMobileOriginalZoom;
      delete overlay._stgMobileOriginalZoom;
    }
  }

  function readingPanel(parts, active) {
    Object.keys(parts).forEach(function (role) {
      parts[role].classList.toggle("stg-mobile-reading-" + role, active);
    });
  }

  function promptButtons(actions, danger, primary) {
    actions.querySelectorAll("button").forEach(function (button) {
      MOONSHINE_COMPONENTS.button(button, {
        style: button.matches(primary) ? "solid" : "translucent",
        size: "regular", tone: danger ? "danger" : "lavender", appearance: "panel"
      });
    });
  }

  function fullscreen() {
    var overlay = viewDocument.getElementById("stg-fs-prompt");
    if (!overlay || !mobile()) return;
    syncOverlay(overlay);
    overlay.classList.add("stg-mobile-fs-dialog");
    setText(overlay.querySelector(".stg-fs-title"), "Enter Full Screen?");
    setText(overlay.querySelector(".stg-fs-yes"), "Yes, Fullscreen");
    setText(overlay.querySelector(".stg-fs-no"), "No, Thanks");
    var card = overlay.querySelector(".stg-fs-card");
    var actions = overlay.querySelector(".stg-fs-btns");
    if (!card || !actions) return;
    overlay.setAttribute("aria-label", "Enter Full Screen?");
    promptButtons(actions, false, ".stg-fs-yes");
    bindPromptFade(overlay);
  }

  function fadePrompt(overlay, target, event) {
    if (!target || overlay._stgPromptForwarding || target.matches(".stg-fs-yes")) return;
    var visible = document.getElementById("MOONSHINE-" + overlay.id);
    if (!visible) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    if (overlay._stgPromptFade) return;
    function forward() {
      if (overlay !== viewDocument.getElementById(overlay.id) || !overlay.contains(target)) return;
      LUNAR.api.moonshine.logger.scope('MOONSHINE.dialogs').debug('PROMPT_FORWARD',{kind:overlay.id,backdrop:target===overlay});
      overlay._stgPromptForwarding = true;
      try { target.click(); } finally { delete overlay._stgPromptForwarding; }
      return MOONSHINE_RUNTIME.refresh({ domains: [] });
    }
    if (surface.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      forward();
      return;
    }
    var motion = MOONSHINE_ANIMATION.fade([visible], null, 0, MOONSHINE_ACCORDION.fadeMs);
    overlay._stgPromptFade = motion;
    motion.finished.then(forward).finally(function () {
      motion.cancel();
      delete overlay._stgPromptFade;
    });
  }

  function bindPromptFade(overlay) {
    if (overlay._stgPromptBound) return;
    overlay._stgPromptBound = true;
    LUNAR.api.moonshine.logger.scope('MOONSHINE.dialogs').debug('PROMPT_OPEN',{kind:overlay.id});
    overlay.addEventListener("click", function (event) {
      if (!mobile()) return;
      var target = event.target === overlay ? overlay : event.target.closest("button");
      if (target !== overlay || overlay.id !== "stg-fs-prompt") fadePrompt(overlay, target, event);
    }, true);
  }

  // Escape targets the top prompt, including when a save picker is underneath.
  // Fullscreen acceptance is dispatched by the native button's user gesture.
  window.addEventListener("keydown", function (event) {
    if ((event.key !== "Escape" && event.key !== "Enter") || event.isComposing || event.defaultPrevented) return;
    var overlay = viewDocument.getElementById("stg-cw")
      || viewDocument.querySelector(".stg-mobile-confirm-dialog")
      || viewDocument.querySelector(".stg-mobile-fs-dialog");
    if (!overlay || !mobile() || event.target.closest && event.target.closest("#MOONSHINE-text-prompt")) return;
    var focused = event.target.closest && event.target.closest("button[data-ms-id]");
    var button = focused && event.key === "Enter" && overlay.querySelector("#" + CSS.escape(focused.dataset.msId));
    if (!button && overlay.id === "stg-cw") button = overlay.querySelector("#stg-cw-back");
    if (!button) button = overlay.querySelector(event.key === "Escape"
      ? "#stg-confirm-cancel, #stg-alert-ok, #stg-prompt-cancel, .stg-fs-no"
      : "#stg-confirm-ok, #stg-alert-ok, #stg-prompt-ok, .stg-fs-yes");
    fadePrompt(overlay, button, event);
  }, true);

  function confirm(options, contentWarning) {
    var overlay = viewDocument.getElementById(contentWarning ? "stg-cw" : "stg-confirm-modal");
    if (!overlay || !mobile()) return;
    if (options) {
      overlay._stgMobileDialogTitleOnly = !!options.title && !options.body;
      overlay._stgMobileWarning = !!options.danger || options.okLabel === "Delete"
        || options.okLabel === "Overwrite" || !!overlay.querySelector("#stg-alert-ok");
    }
    var card = overlay.firstElementChild;
    if (!card) return;
    var input = card.querySelector("#stg-prompt-input");
    var saves = viewDocument.getElementById("stg-slot-picker");
    if (input && !saves) return;
    var children = Array.from(card.children);
    var actions = children.find(function (child) { return child.querySelector("button"); });
    var content = children.filter(function (child) { return child !== actions && child !== input; });
    syncOverlay(overlay);
    overlay.classList.add("stg-mobile-confirm-dialog");
    var danger = !contentWarning && !!overlay._stgMobileWarning;
    overlay.classList.toggle("stg-ms-warning", danger);
    bindPromptFade(overlay);
    card.classList.add("stg-mobile-confirm-card");
    overlay.setAttribute("role", danger ? "alertdialog" : "dialog");
    var title = content.length > 1 || overlay._stgMobileDialogTitleOnly ? content[0] : null;
    var body = content.length > 1 ? content[1] : title ? null : content[0];
    if (title) {
      if (input) setText(title, "Renaming Current Save");
      if (options && options.okLabel === "Delete" && saves) setText(title, "Deleting Save");
      title.id = contentWarning ? "stg-cw-title" : "stg-mobile-confirm-title";
      title.classList.add("stg-mobile-confirm-title");
      overlay.setAttribute("aria-labelledby", title.id);
    } else {
      overlay.setAttribute("aria-label", danger ? "Warning" : "Confirmation");
    }
    if (body) {
      body.classList.add("stg-mobile-confirm-body");
      body.id = contentWarning ? "stg-cw-copy" : "stg-mobile-confirm-copy";
      overlay.setAttribute("aria-describedby", body.id);
      if (!body.querySelector(":scope > .stg-mobile-confirm-copy")) {
        var copy = viewDocument.createElement("div");
        copy.className = "stg-mobile-confirm-copy";
        while (body.firstChild) copy.appendChild(body.firstChild);
        body.appendChild(copy);
      }
    }
    if (actions) {
      actions.classList.add("stg-mobile-confirm-actions");
      if (contentWarning) {
        // 014 content advisory keeps native tab order, with the safe exit last.
        overlay.setAttribute("aria-modal", "true");
        var back = actions.querySelector(".stg-cw-btn:not(.stg-cw-btn--go):not(.stg-cw-btn--soft)");
        actions.querySelectorAll("button").forEach(function (button, index) {
          button.id = button === back ? "stg-cw-back" : "stg-cw-option-" + index;
        });
        promptButtons(actions, danger, ".stg-cw-btn--go, .stg-cw-btn--soft");
      } else {
        promptButtons(actions, danger, "#stg-confirm-ok, #stg-alert-ok, #stg-prompt-ok");
      }
    }
    if (input) {
      card.classList.add("stg-mobile-confirm-with-input");
      input.setAttribute("aria-label", "Save name");
      input.setAttribute("data-ms-select-on-entry", "");
    }
  }

  function age() {
    var overlay = viewDocument.getElementById("stg-consent-overlay");
    if (!overlay || !mobile()) return;
    var modal = overlay.querySelector(".stg-consent-modal");
    var inner = modal && modal.querySelector(".stg-consent-modal-inner");
    if (!inner) return;
    syncOverlay(overlay);
    if (inner._stgMobileAge) return;
    var header = inner.querySelector(".stg-consent-header");
    var heading = inner.querySelector(".stg-consent-heading");
    var remember = inner.querySelector(".stg-consent-remember");
    var actions = inner.querySelector(".stg-consent-actions");
    if (!header || !heading || !actions) return;
    var accept = actions.querySelector(".stg-consent-btn-accept");
    var decline = actions.querySelector(".stg-consent-btn-decline");
    if (!accept || !decline) return;
    var checkbox = remember && remember.querySelector("input[type=checkbox]");
    var acceptLabel = accept.querySelector(".stg-consent-btn-label");
    var declineLabel = decline.querySelector(".stg-consent-btn-label");
    var copy = viewDocument.createElement("div");
    copy.className = "stg-mobile-age-copy";
    copy.tabIndex = 0;
    var parts = { overlay: overlay, panel: modal, layout: inner, header: header,
      title: heading, copy: copy, actions: actions };
    var state = { parts: parts, nodes: Array.from(inner.childNodes),
      actionNodes: Array.from(actions.childNodes), accept: accept, decline: decline,
      acceptLabel: acceptLabel, declineLabel: declineLabel, remember: remember,
      wasHidden: remember && remember.hidden };
    inner._stgMobileAge = state;
    overlay.classList.add("stg-mobile-age-dialog");
    readingPanel(parts, true);
    inner.querySelectorAll(":scope > .stg-consent-section").forEach(function (section) {
      copy.appendChild(section);
    });
    inner.insertBefore(copy, remember || actions);
    setText(heading, "Age Consent");
    setText(declineLabel, "Decline");
    accept.classList.add("stg-mobile-age-action");
    decline.classList.add("stg-mobile-age-action");
    actions.insertBefore(decline, accept);
    if (checkbox && checkbox._lunarActionKey && acceptLabel) {
      setText(acceptLabel, "Remember My Consent");
      remember.hidden = true;
      // The same deliberate activation first sets the native checkbox through
      // its existing control port, then bubbles to the original Accept action.
      state.onRemember = function (event) {
        var forwarded = LUNAR.api.moonshine.dispatch(checkbox._lunarActionKey, "change", { checked: true });
        if (forwarded === false) {
          event.preventDefault();
          event.stopPropagation();
        }
      };
      accept.addEventListener("click", state.onRemember);
    }
  }

  // Credits and developer shortcuts share a tall shell, but retain their
  // original content, button nodes, close handlers and warning entry points.
  function fitDevLabels(overlay, force) {
    var body = overlay.querySelector(".stg-mobile-tall-body");
    var widthKey = body.clientWidth + ":" + surface.innerWidth;
    if (!force && overlay._stgDevFitWidth === widthKey) return;
    overlay._stgDevFitWidth = widthKey;
    overlay.querySelectorAll(".stg-mobile-dev-label").forEach(function (label) {
      label.style.removeProperty("font-size");
      var size = parseFloat(getComputedStyle(label).fontSize);
      while (size > 10 && (label.scrollHeight > size * 2.3 + 1 || label.scrollWidth > label.clientWidth + 1)) {
        size -= 0.5;
        label.style.fontSize = size + "px";
      }
    });
  }

  function tallPanel(id, dev) {
    var overlay = viewDocument.getElementById(id);
    if (!overlay || !mobile()) return;
    if (dev && surface.STG_MOBILE_SETTINGS && surface.STG_MOBILE_SETTINGS.mountDeveloperMenu(overlay)) return;
    if (overlay.classList.contains("stg-ms-dev-inline")) return;
    syncOverlay(overlay);
    if (!overlay._stgMobileTallPanel) {
      var card = overlay.firstElementChild;
      var header = card && card.children[0];
      var body = card && card.children[1];
      var close = header && header.querySelector("button");
      var title = header && header.firstElementChild;
      if (!card || !body || !close || !title) return;
      var state = { card: card, header: header, body: body, close: close, title: title,
        buttons: [], sections: [], defaults: [] };
      overlay._stgMobileTallPanel = state;
      setText(title, dev ? "Dev Features" : "Credits");
      setText(close, "Close");
      if (dev) {
        overlay.classList.add("stg-mobile-tall-panel", "stg-mobile-dev-panel");
        ["card", "header", "title", "body", "close"].forEach(function (part) {
          state[part].classList.add("stg-mobile-tall-" + part);
        });
        card.appendChild(close);
        var accents = { "Logic Route": "#f4d975", "Gilly": "#628063",
          "Avery": "#508ab5", "Avery’s Stomach": "#d55eb9" };
        var accent = "hsl(260, 45%, 69%)";
        var uniform = false;
        Array.from(body.children).forEach(function (node) {
          if (node.tagName !== "BUTTON") {
            if (node.textContent.trim() === "Card Testing") uniform = true;
            accent = (!uniform && accents[node.textContent.trim()]) || "hsl(260, 45%, 69%)";
            node.classList.add("stg-mobile-dev-section");
            state.sections.push(node);
          } else {
            var originalNodes = Array.from(node.childNodes);
            var text = node.textContent.replace(/\\?U0001F41E|\u{1F41E}/giu, "").trim();
            var label = viewDocument.createElement("span");
            label.className = "stg-mobile-dev-label";
            var split = text.indexOf(" (");
            label.appendChild(viewDocument.createTextNode(split < 0 ? text : text.slice(0, split)));
            if (split >= 0) {
              label.appendChild(viewDocument.createElement("br"));
              label.appendChild(viewDocument.createTextNode(text.slice(split + 1)));
            }
            node.replaceChildren(label);
            node.classList.add("stg-mobile-dev-button");
            state.buttons.push({ node: node, originalNodes: originalNodes });
          }
          node.style.setProperty("--stg-dev-accent", accent);
        });
      } else {
        var footer = viewDocument.createElement("footer");
        state.reading = { overlay: overlay, panel: card, layout: card, header: header,
          title: title, copy: body, actions: footer };
        state.copyTabIndex = body.getAttribute("tabindex");
        body.tabIndex = 0;
        overlay.classList.add("stg-mobile-credits-panel");
        close.classList.add("stg-mobile-credits-close");
        readingPanel(state.reading, true);
        footer.appendChild(close);
        card.appendChild(footer);
        // Keep native names, individual accents and the final thank-you.
        // The default heading and name colors follow the reading-panel palette.
        body.querySelectorAll("[style]").forEach(function (node) {
          var color = node.style.color;
          var role = color === "rgb(255, 158, 208)" ? "heading" : color === "rgb(232, 214, 238)" ? "default" : null;
          if (!role) return;
          var className = "stg-mobile-credit-" + role;
          node.classList.add(className);
          state.defaults.push({ node: node, className: className });
        });
      }
    }
    if (dev) fitDevLabels(overlay);
  }

  function restoreTallPanel(id) {
    var overlay = viewDocument.getElementById(id);
    var state = overlay && overlay._stgMobileTallPanel;
    if (!state) return;
    state.header.appendChild(state.close);
    restoreText(state.close);
    restoreText(state.title);
    state.buttons.forEach(function (item) {
      item.node.replaceChildren.apply(item.node, item.originalNodes);
      item.node.classList.remove("stg-mobile-dev-button");
      item.node.style.removeProperty("--stg-dev-accent");
    });
    state.sections.forEach(function (node) {
      node.classList.remove("stg-mobile-dev-section");
      node.style.removeProperty("--stg-dev-accent");
    });
    state.defaults.forEach(function (item) { item.node.classList.remove(item.className); });
    if (state.reading) {
      readingPanel(state.reading, false);
      state.reading.actions.remove();
      state.close.classList.remove("stg-mobile-credits-close");
      if (state.copyTabIndex === null) state.body.removeAttribute("tabindex");
      else state.body.setAttribute("tabindex", state.copyTabIndex);
    }
    ["card", "header", "title", "body", "close"].forEach(function (part) {
      state[part].classList.remove("stg-mobile-tall-" + part);
    });
    overlay.classList.remove("stg-mobile-tall-panel", "stg-mobile-dev-panel", "stg-mobile-credits-panel");
    restoreOverlay(overlay);
    delete overlay._stgDevFitWidth;
    delete overlay._stgMobileTallPanel;
  }

  function restore() {
    restoreTallPanel("stg-credits");
    restoreTallPanel("stg-dev-menu");
    var fs = viewDocument.getElementById("stg-fs-prompt");
    if (fs) {
      fs.classList.remove("stg-mobile-fs-dialog");
      [".stg-fs-title", ".stg-fs-yes", ".stg-fs-no"].forEach(function (selector) {
        restoreText(fs.querySelector(selector));
      });
      restoreOverlay(fs);
    }
    ["stg-confirm-modal", "stg-cw"].forEach(function (id) {
      var dialog = viewDocument.getElementById(id);
      if (!dialog) return;
      dialog.classList.remove("stg-mobile-confirm-dialog", "stg-ms-warning");
      dialog.querySelectorAll(".stg-mobile-confirm-copy").forEach(function (copy) {
        copy.replaceWith.apply(copy, Array.from(copy.childNodes));
      });
      dialog.querySelectorAll(".stg-mobile-confirm-card, .stg-mobile-confirm-title, .stg-mobile-confirm-body, .stg-mobile-confirm-actions").forEach(function (node) {
        restoreText(node);
        node.classList.remove("stg-mobile-confirm-card", "stg-mobile-confirm-title",
          "stg-mobile-confirm-body", "stg-mobile-confirm-actions", "stg-mobile-confirm-with-input");
      });
      restoreOverlay(dialog);
    });
    var consent = viewDocument.getElementById("stg-consent-overlay");
    if (consent) {
      consent.classList.remove("stg-mobile-age-dialog");
      var inner = consent.querySelector(".stg-consent-modal-inner");
      var ageState = inner && inner._stgMobileAge;
      if (ageState) {
        if (ageState.onRemember) {
          ageState.accept.removeEventListener("click", ageState.onRemember);
          ageState.remember.hidden = ageState.wasHidden;
        }
        readingPanel(ageState.parts, false);
        ageState.accept.classList.remove("stg-mobile-age-action");
        ageState.decline.classList.remove("stg-mobile-age-action");
        restoreText(ageState.parts.title);
        restoreText(ageState.acceptLabel);
        restoreText(ageState.declineLabel);
        ageState.parts.actions.replaceChildren.apply(ageState.parts.actions, ageState.actionNodes);
        inner.replaceChildren.apply(inner, ageState.nodes);
        delete inner._stgMobileAge;
      }
      restoreOverlay(consent);
    }
  }

  function wrap(name, adapt) {
    var original = surface[name];
    if (typeof original !== "function" || original._stgMobileDialogHook) return;
    var hooked = function () {
      var options = arguments[0], owner = surface.STG_MOBILE_INGAME_OPTIONS;
      var exit = name === "stgShowConfirmModal" && owner && owner.takeExitConfirmation(options);
      var scoped = exit && exit !== options;
      var result = original.apply(this, scoped ? [exit] : arguments);
      adapt(scoped ? exit : options);
      if (scoped) {
        var dialog = viewDocument.getElementById("stg-confirm-modal");
        if (dialog) dialog.classList.add("stg-ig-confirm");
      }
      return result;
    };
    hooked._stgMobileDialogHook = true;
    surface[name] = hooked;
  }
  function mount() {
    wrap("stgMaybeShowFullscreenPrompt", fullscreen);
    wrap("stgShowConfirmModal", confirm);
    wrap("stgShowAlertModal", confirm);
    wrap("stgShowPromptModal", confirm);
    wrap("stgShowConsentOverlay", age);
    wrap("stgOpenCredits", function () { tallPanel("stg-credits", false); });
    wrap("stgShowDevMenu", function () { tallPanel("stg-dev-menu", true); });
    fullscreen();
    confirm();
    confirm(null, true);
    age();
    tallPanel("stg-credits", false);
    tallPanel("stg-dev-menu", true);
  }
  {
    LUNAR.api.moonshine.fonts.subscribe(function (value) {
    if(!["ui", "symbol"].includes(value.role))return;
      var overlay = viewDocument.querySelector(".stg-mobile-dev-panel");
      if (overlay && mobile()) fitDevLabels(overlay, true);
    });
  }
  surface.STG_MOBILE_DIALOGS = { mount: mount, cleanup: restore };
})();

})(window.MOONSHINE_WORKSPACE.window,window.MOONSHINE_WORKSPACE.document);
