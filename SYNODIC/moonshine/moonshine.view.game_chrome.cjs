/* MOONSHINE owned presentation; surface and viewDocument are local ports, not native globals. */
(function(surface, viewDocument){
var setTimeout=surface.setTimeout,setInterval=surface.setInterval,requestAnimationFrame=surface.requestAnimationFrame;
(function () {
  "use strict";

  var root = viewDocument.documentElement;
  var body;
  var displayConfig = surface.STG_DISPLAY_CONFIG;
  if (!displayConfig || typeof displayConfig.detectMode !== "function") return;
  var touchPointer = surface.matchMedia(displayConfig.mobile.pointerQuery);
  var scheduled = false;
  var activeMode = null;
  var desktopZoom = null;
  var originalViewport = null;
  var zoomGuardInstalled = false;
  var mobileLockApplied = false;
  var previousUiLock = null;
  function isMobile() {
    return !!(viewDocument.body && viewDocument.body.classList.contains("stg-mobile-ui"));
  }

  function clampMobileZoom() {
    if (!isMobile()) return false;
    var selected = typeof surface._STG_ZOOM === "number"
      ? surface._STG_ZOOM
      : parseFloat(root.style.zoom || "1");
    /* Portrait already receives an 18px mobile reading font.  Scaling the
       whole html element as well shrinks the logical fixed viewport and is
       especially prone to clipping the dense top HUD on Android. */
    var portrait = viewDocument.body.classList.contains("stg-mobile-portrait");
    var maxMobileZoom = portrait
      ? displayConfig.mobile.portraitZoom : displayConfig.mobile.landscapeZoom;
    var clamped = Math.max(displayConfig.mobile.minZoom,
      Math.min(maxMobileZoom, selected || 1));
    if (typeof surface._STG_ZOOM === "number" && selected !== clamped) surface._STG_ZOOM = clamped;
    root.style.zoom = String(clamped);
    if (viewDocument.body) viewDocument.body.style.setProperty("--stg-zoom", String(clamped));
    return selected !== clamped;
  }

  /* The game's scaler zooms the entire html element. Keep mobile scaling
     within the display profile's bounds, while the dedicated Settings page
     compensates for that zoom so its portrait controls remain reachable. */
  function installZoomGuard() {
    if (zoomGuardInstalled || typeof surface.stgApplyZoom !== "function") return;
    var original = surface.stgApplyZoom;
    surface.stgApplyZoom = function () {
      if (isMobile() && typeof surface._STG_ZOOM === "number") {
        var portrait = viewDocument.body.classList.contains("stg-mobile-portrait");
        var maxZoom = portrait
          ? displayConfig.mobile.portraitZoom : displayConfig.mobile.landscapeZoom;
        surface._STG_ZOOM = Math.max(displayConfig.mobile.minZoom,
          Math.min(maxZoom, surface._STG_ZOOM));
      }
      var result = original.apply(this, arguments);
      clampMobileZoom();
      scheduleUpdate();
      return result;
    };
    surface.stgApplyZoom._stgMobileGuard = true;
    zoomGuardInstalled = true;
    if (clampMobileZoom()) surface.stgApplyZoom();
  }

  /* Desktop drag coordinates are not meaningful on a phone.  Temporarily
     force the game's existing UI-lock mode without overwriting its saved
     preference, then restore the prior state if the viewport becomes desktop. */
  function applyMobileUiLock(mobile) {
    if (!body) return;
    if (mobile && displayConfig.mobile.lockUi) {
      if (!mobileLockApplied) {
        previousUiLock = body.getAttribute("data-ui-locked");
        mobileLockApplied = true;
      }
      body.setAttribute("data-ui-locked", "on");
      body.setAttribute("data-stg-mobile-lock", "on");
    } else if (mobileLockApplied) {
      if (previousUiLock === null) body.removeAttribute("data-ui-locked");
      else body.setAttribute("data-ui-locked", previousUiLock);
      body.removeAttribute("data-stg-mobile-lock");
      mobileLockApplied = false;
      previousUiLock = null;
    }
  }

  function addMobileTutorialNote(tutorial, kind) {
    if (!tutorial || tutorial.getAttribute("data-stg-mobile-optimized") === "1") return;
    tutorial.setAttribute("data-stg-mobile-optimized", "1");
    var lines = tutorial.querySelectorAll(kind === "scan" ? ".stg-scan-tutorial-line" : ".stg-portrait-tut-line");
    /* Drag, resize and reset instructions are desktop-only.  Keep the scan
       heart/DATA or FX instruction, plus an explicit mobile explanation. */
    for (var i = 0; i < lines.length - 1; i += 1) lines[i].classList.add("stg-mobile-desktop-hint");
    var inner = tutorial.querySelector(kind === "scan" ? ".stg-scan-tutorial-inner" : ".stg-portrait-tut-inner");
    var close = tutorial.querySelector(kind === "scan" ? ".stg-scan-tutorial-close" : ".stg-portrait-tut-close");
    if (inner && close) {
      var note = viewDocument.createElement("div");
      note.className = "stg-mobile-tutorial-note";
      note.textContent = kind === "scan"
        ? "Mobile layout is fitted automatically. Open DATA, then swipe inside the readout to see every line."
        : "Mobile layout is fitted and locked automatically so the combat HUD stays reachable.";
      inner.insertBefore(note, close);
    }
  }

  function openMobileSave() {
    if (typeof surface.stgOpenSlotPicker !== "function") return;
    if (typeof surface.stgCanSave === "function" && !surface.stgCanSave()) {
      surface.stgShowAlertModal({ title: "Saving Unavailable",
        body: "Saving is available on the Map, Rest Site, and Blessing screens. Finish the current combat or scene first.", danger: true });
      return;
    }
    surface.stgOpenSlotPicker("save");
  }

  function makeMobileSaveButton(className) {
    var button = viewDocument.createElement("button");
    button.type = "button";
    button.className = className + " stg-mobile-save-btn";
    button.setAttribute("aria-label", "Save game");
    button.setAttribute("title", "Save game");
    button.innerHTML = typeof surface.stgIconSaveSvg === "function"
      ? surface.stgIconSaveSvg() + '<span class="stg-mobile-save-label">SAVE</span>'
      : "SAVE";
    button.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      openMobileSave();
    });
    return button;
  }

  /* Several source screens intentionally request showSave:false.  Mobile
     still needs a stable affordance, so place one at the beginning of every
     active HUD row.  Existing source save buttons are moved forward instead
     of duplicated. */
  function ensureMobileSaveButtons() {
    var hosts = viewDocument.querySelectorAll("#stg-root.stg-fullbg .header-right, .ev-player-bar");
    for (var i = 0; i < hosts.length; i += 1) {
      var host = hosts[i];
      var existing = host.querySelector(".stg-save-bar-btn, .stg-mobile-save-btn");
      if (existing) {
        existing.classList.add("stg-mobile-save-priority");
        continue;
      }
      var className = host.classList.contains("ev-player-bar")
        ? "ev-bar-btn ev-bar-icon-btn stg-save-bar-btn"
        : "mute-btn stg-save-bar-btn";
      host.insertBefore(makeMobileSaveButton(className), host.firstChild);
    }
  }

  /* Source layout placeholders only; the visible HUD belongs to persistent chrome. */
  var topHudSelector = ".ev-player-bar, .blessing-header-inner, .mapscreen-player, #stg-root.stg-fullbg .header-right";
  function hudNumber(value) { return String(Math.max(0, Math.round(Number(value) || 0))); }
  function closeMobileTinyInformation() {
    var overlay = viewDocument.getElementById("stg-mobile-tiny-info");
    if (surface.STG_MOBILE_DECK) surface.STG_MOBILE_DECK.close();
    if (overlay) overlay.remove();
    if (surface.STG_MOBILE_PAUSE) surface.STG_MOBILE_PAUSE.release('information');
    viewDocument.removeEventListener("keydown", onTinyInformationKeydown);
    viewDocument.querySelectorAll(".stg-mobile-top-hud-info").forEach(function (button) {
      button.setAttribute("aria-expanded", "false");
    });
  }
  function onTinyInformationKeydown(event) {
    if (event.key !== "Escape") return;
    if (viewDocument.querySelector(".stg-card-popup-scrim.stg-md-scrim")) return;
    if (surface.STG_MOBILE_DECK && surface.STG_MOBILE_DECK.isOpen()) {
      event.preventDefault();
      surface.STG_MOBILE_DECK.close();
      return;
    }
    closeMobileTinyInformation();
  }
  function openMobileTinyInformation(button) {
    if (!isMobile() || !surface._STG) return;
    closeMobileTinyInformation();
    var overlay = viewDocument.createElement("div");
    overlay.id = "stg-mobile-tiny-info";
    overlay.className = "stg-mobile-tiny-info";
    overlay.setAttribute("role", "presentation");
    var panel = viewDocument.createElement("section");
    panel.className = "stg-mobile-tiny-panel";
    panel.setAttribute("role", "dialog");
    panel.setAttribute("aria-modal", "true");
    panel.setAttribute("aria-labelledby", "stg-mobile-tiny-title");
    panel.innerHTML = '<h2 id="stg-mobile-tiny-title">Tiny Information</h2>'
      + '<div class="stg-mobile-tiny-label">Fetishes</div>'
      + '<div class="stg-mobile-tiny-fetishes"></div>'
      + '<button type="button" class="stg-mobile-tiny-deck" aria-label="View Deck"><span>View Deck</span><span class="stg-mobile-tiny-deck-count"></span></button>'
      + '<div class="stg-mobile-tiny-label stg-mobile-tiny-upgrades-label">Installed Upgrades</div>'
      + '<div class="stg-mobile-tiny-upgrades" role="list"></div>'
      + '<button type="button" class="stg-mobile-tiny-close">Close</button>';
    var fetishes = (surface._STG && surface._STG.fetish) || {};
    var deckButton = panel.querySelector(".stg-mobile-tiny-deck");
    deckButton.querySelector(".stg-mobile-tiny-deck-count").textContent = surface.STG_MOBILE_DECK
      ? surface.STG_MOBILE_DECK.cards().length : 0;
    deckButton.addEventListener("click", function () {
      if (surface.STG_MOBILE_DECK) surface.STG_MOBILE_DECK.open(panel);
    });
    var fetishHost = panel.querySelector(".stg-mobile-tiny-fetishes");
    [["butt", "🍑"], ["mouth", "🫦"], ["pussy", "🌸"], ["feet", "🦶"]].forEach(function (pair) {
      var pill = viewDocument.createElement("div");
      pill.className = "stg-mobile-tiny-fetish";
      pill.setAttribute("aria-label", pair[0] + ": " + hudNumber(fetishes[pair[0]]));
      var glyph = viewDocument.createElement("span");
      glyph.className = "stg-mobile-tiny-fetish-icon";
      glyph.setAttribute("aria-hidden", "true");
      glyph.textContent = pair[1] + "\uFE0E";
      glyph.style.visibility = "hidden";
      surface.STG_MOBILE_UI.loadNotoEmoji().then(function(ready){
        if(!ready) glyph.textContent = ({butt:"B",mouth:"M",pussy:"P",feet:"F"})[pair[0]];
        glyph.style.visibility = "";
      });
      var count = viewDocument.createElement("span");
      count.className = "stg-mobile-tiny-fetish-count";
      count.textContent = hudNumber(fetishes[pair[0]]);
      pill.append(glyph, count);
      fetishHost.appendChild(pill);
    });
    var upgrades = typeof surface.stgOwnedBoonRecords === "function"
      ? surface.stgOwnedBoonRecords() : [];
    var upgradeHost = panel.querySelector(".stg-mobile-tiny-upgrades");
    upgrades.forEach(function (boon) {
      var tile = viewDocument.createElement("button");
      tile.type = "button";
      tile.className = "stg-mobile-tiny-upgrade";
      tile.setAttribute("role", "listitem");
      tile.setAttribute("aria-label", "View upgrade: " + boon.title);
      var symbols = surface.STG_MOBILE_UPGRADES;
      tile.appendChild(symbols.createSymbol(symbols.symbols[boon.id] || boon.icon || symbols.badge));
      tile.addEventListener("click", function () {
        if (typeof surface.stgForceHideTip === "function") surface.stgForceHideTip();
        if (typeof surface.stgRsBoonPopup === "function" &&
            (surface.STG_BOONS || []).some(function (record) { return record.id === boon.id; })) {
          surface.stgRsBoonPopup(boon.id);
        } else {
          // The native preview only indexes STG_BOONS. Use its same preview
          // shell for owned boons from the other native pool.
          var scrim = viewDocument.createElement("div");
          scrim.className = "stg-card-popup-scrim stg-rs-boon-scrim";
          scrim.style.zIndex = "100020";
          var card = viewDocument.createElement("div");
          card.className = "stg-rs-boon-card";
          [["stg-rs-boon-icon", boon.icon || "✦"],
            ["stg-rs-boon-title", boon.title],
            ["stg-rs-boon-desc", boon.desc || ""]].forEach(function (part) {
            var child = viewDocument.createElement("div");
            child.className = part[0]; child.textContent = part[1]; card.appendChild(child);
          });
          scrim.appendChild(card);
          scrim.addEventListener("click", function () { scrim.remove(); });
          viewDocument.body.appendChild(scrim);
        }
        var previews = viewDocument.querySelectorAll(".stg-card-popup-scrim");
        var preview = previews[previews.length - 1];
        if (preview) preview.style.zIndex = "100020";
      });
      upgradeHost.appendChild(tile);
    });
    panel.querySelector(".stg-mobile-tiny-close").addEventListener("click", closeMobileTinyInformation);
    overlay.addEventListener("click", function (event) {
      if (event.target === overlay) closeMobileTinyInformation();
    });
    overlay.appendChild(panel);
    viewDocument.body.appendChild(overlay);
    if (surface.STG_MOBILE_PAUSE) surface.STG_MOBILE_PAUSE.acquire('information');
    if (surface.STG_MOBILE_UI) {
      surface.STG_MOBILE_UI.syncZoom(overlay);
      surface.STG_MOBILE_UI.loadNotoEmoji();
    }
    button.setAttribute("aria-expanded", "true");
    viewDocument.addEventListener("keydown", onTinyInformationKeydown);
    panel.querySelector(".stg-mobile-tiny-close").focus({ preventScroll: true });
  }
  // Compatibility header class only. The native map sizes its source header;
  // the owned map uses CSS. Reinvoking a native layout command here would
  // route a local map state update through full compatibility capture.
  function ensureMobileTopHud() {
    viewDocument.querySelectorAll(topHudSelector).forEach(function(bar){bar.classList.add('stg-mobile-top-hud');});
  }
  function cleanupMobileTopHud(){closeMobileTinyInformation();}
  surface.STG_MOBILE_CHROME={openArt:openMobileCg,openInfo:openMobileTinyInformation,openMenu:function(opener){surface.STG_MOBILE_INGAME_OPTIONS.open(opener);}};

  function updateMobileScanButton(overlay, button) {
    if (!overlay || !button) return;
    var minimized = overlay.classList.contains("stg-scan-minimized");
    var complete = !!overlay.querySelector(".stg-scan-status--complete");
    var label = minimized
      ? "SCAN \u2191"
      : (complete ? "DONE \u00b7 STORY \u2193" : "STORY \u2193");
    if (button.textContent !== label) button.textContent = label;
    button.setAttribute("aria-expanded", minimized ? "false" : "true");
    var showComplete = complete && !minimized;
    if (button.classList.contains("stg-mobile-scan-story-btn--complete") !== showComplete) {
      button.classList.toggle("stg-mobile-scan-story-btn--complete", showComplete);
    }
  }

  /* The scanner is deliberately non-modal on mobile.  Its transparent
     positioning shell must not own the page; only the visible frame may
     receive touches.  Add an explicit compact/restore action rather than
     relying on the desktop-only minus glyph buried among header controls. */
  function optimizeMobileScan(overlay) {
    if (!overlay || !isMobile()) return;
    if (overlay._stgOriginalMinimized === undefined) {
      overlay._stgOriginalMinimized = overlay.classList.contains("stg-scan-minimized");
    }
    if (!overlay.classList.contains("stg-mobile-scan-window")) {
      overlay.classList.add("stg-mobile-scan-window");
    }
    var header = overlay.querySelector(".stg-scan-header");
    var button = overlay.querySelector(".stg-mobile-scan-story-btn");
    if (header && !button) {
      button = viewDocument.createElement("button");
      button.type = "button";
      button.className = "stg-mobile-scan-story-btn";
      button.addEventListener("click", function (event) {
        event.preventDefault();
        event.stopPropagation();
        overlay.classList.toggle("stg-scan-minimized");
        updateMobileScanButton(overlay, button);
      });
      header.appendChild(button);
    }
    updateMobileScanButton(overlay, button);
    /* The source cancels the heart's Web Animation before starting the
       pop animation.  Its base position is left:0/top:0, so cancellation
       otherwise makes the pop jump to the scan window's upper-left.  A
       capture listener freezes the currently painted coordinates first. */
    if (!overlay._stgMobileHeartAnchor) {
      overlay._stgMobileHeartAnchor = true;
      overlay.addEventListener("click", function (event) {
        if (!isMobile()) return;
        var heart = event.target && event.target.closest
          ? event.target.closest(".stg-heart")
          : null;
        if (!heart || !overlay.contains(heart)) return;
        var wrap = heart.parentElement;
        if (!wrap) return;
        var heartRect = heart.getBoundingClientRect();
        var wrapRect = wrap.getBoundingClientRect();
        heart.style.left = (heartRect.left - wrapRect.left + wrap.scrollLeft) + "px";
        heart.style.top = (heartRect.top - wrapRect.top + wrap.scrollTop) + "px";
        heart.style.transform = "none";
      }, true);
    }
    if (!overlay._stgMobileScanObserver) {
      overlay._stgMobileScanObserver = new MutationObserver(function () {
        if (overlay.isConnected && isMobile()) {
          updateMobileScanButton(overlay, overlay.querySelector(".stg-mobile-scan-story-btn"));
        }
      });
      overlay._stgMobileScanObserver.observe(overlay, {
        attributes: true,
        subtree: true,
        attributeFilter: ["class"]
      });
    }
  }

  function extractBackgroundUrl(element) {
    if (!element) return "";
    var value = element.style.backgroundImage || surface.getComputedStyle(element).backgroundImage;
    if (!value || value === "none") return "";
    var match = value.match(/url\((['"]?)(.*?)\1\)/i);
    return match ? match[2] : "";
  }

  function currentCgUrl() {
    // The persistent Story owner holds Encounter artwork outside this legacy
    // workspace. Reuse its selected URL instead of restoring hidden native art.
    var owned = window.MOONSHINE_STORY && MOONSHINE_STORY.art();
    var match = owned && owned.match(/url\((['"]?)(.*?)\1\)/i);
    if (match) return match[2];
    var selectors = [
      ".stg-body-bg-layer.is-active",
      ".stomach-bg-layer.is-active",
      ".ev-bg",
      ".blessing-bg",
      "#upgrade-bg-el",
      ".rest-bg",
      ".mapscreen-bg",
      "#stg-root.stg-fullbg .stg-bg"
    ];
    for (var i = 0; i < selectors.length; i += 1) {
      var url = extractBackgroundUrl(viewDocument.querySelector(selectors[i]));
      if (url) return url;
    }
    // Fate's owned workspace buffers declare their target via inline opacity,
    // unlike the map's is-active class. Ignore the retired (opacity 0) plate.
    var fateLayers = viewDocument.querySelectorAll(".stomach-bg-layer");
    for (var j = 0; j < fateLayers.length; j += 1) {
      if (fateLayers[j].style.opacity !== "1") continue;
      var fateUrl = extractBackgroundUrl(fateLayers[j]);
      if (fateUrl) return fateUrl;
    }
    var image = viewDocument.querySelector(".ev-image-panel img, .portrait-frame img");
    return image ? (image.currentSrc || image.src || "") : "";
  }

  // Fullscreen art must cancel the game's html zoom, like menu overlays do.
  function syncArtOverlayZoom(overlay) {
    if (!overlay) return;
    if (overlay._stgMobileArtOriginalZoom === undefined) overlay._stgMobileArtOriginalZoom = overlay.style.zoom;
    var zoom = parseFloat(surface.getComputedStyle(viewDocument.documentElement).zoom) || 1;
    var inverse = String(1 / zoom);
    if (overlay.style.zoom !== inverse) overlay.style.zoom = inverse;
  }

  var chromeApi = LUNAR.api.moonshine.chrome;
  var mobileCg = null, cgOpener = null, cgSceneId = null, cgUnderlay = [];

  function openMobileCg(opener) {
    cgOpener = opener;
    if (chromeApi.viewArt() === false) cgOpener = null;
  }

  function closeMobileCg(restoreFocus, immediate) {
    if (!mobileCg) return;
    var current = mobileCg;
    MOONSHINE_PRESENTATION.exitCinematic("game-art");
    function complete() {
      if (mobileCg !== current) return;
      current.destroy();
      cgUnderlay.forEach(function (node) { node.inert = false; });
      if (restoreFocus && cgOpener) restoreCgFocus(cgOpener);
      mobileCg = cgOpener = cgSceneId = null;
      cgUnderlay = [];
    }
    if (immediate) complete();
    else current.dismiss(complete);
  }

  function restoreCgFocus(opener) {
    var assets = LUNAR.api.moonshine.assets;
    function restore() {
      if (!mobileCg && opener.isConnected && !opener.closest('[inert]') &&
          document.activeElement === document.body) opener.focus({ preventScroll: true });
    }
    if (!assets.locked()) {
      requestAnimationFrame(restore);
      return;
    }
    var unsubscribe = assets.subscribe(function (value) {
      if (value.locked) return;
      unsubscribe();
      requestAnimationFrame(restore);
    });
  }

  function syncMobileCgViewer() {
    var parent = document.getElementById("MOONSHINE-root");
    if (!parent || !isMobile()) {
      closeMobileCg(false, true);
      return;
    }
    if (window.MOONSHINE_ROOT_GUARD && MOONSHINE_ROOT_GUARD.holding()) return;
    var presentation = chromeApi.presentation();
    if (!presentation.cinematic) {
      var replaced = mobileCg && cgSceneId !== presentation.sceneId;
      closeMobileCg(!replaced, replaced);
      return;
    }
    if (mobileCg) {
      syncArtOverlayZoom(mobileCg.root);
      return;
    }

    if (!cgOpener) cgOpener = document.activeElement;
    cgSceneId = presentation.sceneId;
    cgUnderlay = Array.from(parent.querySelectorAll("#MOONSHINE-scene:not([inert]),#MOONSHINE-persistent-chrome:not([inert])"));
    cgUnderlay.forEach(function (node) { node.inert = true; });
    var media = LUNAR.api.moonshine.media, frame = media.background();
    var clip = media.storyDisplay().clip || frame && frame.src;
    var current = MOONSHINE_INSPECTION.create({
      image: currentCgUrl(),
      passage: {video:clip, playing:!!(frame && parent.querySelector('[data-ms-story-video="visible"]'))},
      label: "CG artwork",
      returnLabel: "Return to scene",
      unavailable: "Artwork unavailable. You can return to the scene.",
      onPresented: function () {
        if (mobileCg === current && chromeApi.presentation().cinematic) {
          MOONSHINE_PRESENTATION.enterCinematic("game-art", { reason: "art-view", hud: false, story: false });
        }
      }
    }, function () {
      chromeApi.viewArt();
    }, function (reason) {
      LUNAR.api.moonshine.logger.scope('MOONSHINE.art').warn('CG_ART_UNAVAILABLE', { reason: reason });
    });
    mobileCg = current;
    current.root.id = "MOONSHINE-stg-mobile-cg-viewer";
    syncArtOverlayZoom(current.root);
    current.mount(parent);
  }

  chromeApi.subscribe(syncMobileCgViewer);

  function cleanupMobileChrome() {
    var attackOverlay = viewDocument.getElementById("stg-atk-overlay");
    if (attackOverlay && attackOverlay._stgMobileArtOriginalZoom !== undefined) {
      attackOverlay.style.zoom = attackOverlay._stgMobileArtOriginalZoom;
      delete attackOverlay._stgMobileArtOriginalZoom;
    }
    cleanupMobileTopHud();
    if (surface.STG_MOBILE_MAIN_MENU) surface.STG_MOBILE_MAIN_MENU.cleanup();
    if (surface.STG_MOBILE_DIALOGS) surface.STG_MOBILE_DIALOGS.cleanup();
    if (surface.STG_MOBILE_SETTINGS) surface.STG_MOBILE_SETTINGS.cleanup();
    if (surface.STG_MOBILE_INGAME_OPTIONS) surface.STG_MOBILE_INGAME_OPTIONS.cleanup();
    if (surface.STG_MOBILE_COMPENDIUM) surface.STG_MOBILE_COMPENDIUM.cleanup();
    if (surface.STG_MOBILE_SAVES) surface.STG_MOBILE_SAVES.cleanup();
    if (surface.STG_MOBILE_UPGRADES) surface.STG_MOBILE_UPGRADES.cleanup();
    closeMobileCg(false, true);
    var scanButtons = viewDocument.querySelectorAll(".stg-mobile-scan-story-btn");
    for (var j = 0; j < scanButtons.length; j += 1) scanButtons[j].remove();
    var scans = viewDocument.querySelectorAll(".stg-mobile-scan-window");
    for (var s = 0; s < scans.length; s += 1) {
      scans[s].classList.remove("stg-mobile-scan-window");
      if (scans[s]._stgOriginalMinimized !== undefined) {
        scans[s].classList.toggle("stg-scan-minimized", scans[s]._stgOriginalMinimized);
        delete scans[s]._stgOriginalMinimized;
      }
    }
    var tutorialNotes = viewDocument.querySelectorAll(".stg-mobile-tutorial-note");
    for (var t = 0; t < tutorialNotes.length; t += 1) tutorialNotes[t].remove();
    var tutorialHints = viewDocument.querySelectorAll(".stg-mobile-desktop-hint");
    for (var u = 0; u < tutorialHints.length; u += 1) tutorialHints[u].classList.remove("stg-mobile-desktop-hint");
    var optimizedTutorials = viewDocument.querySelectorAll('[data-stg-mobile-optimized="1"]');
    for (var v = 0; v < optimizedTutorials.length; v += 1) {
      optimizedTutorials[v].removeAttribute("data-stg-mobile-optimized");
    }
    var injectedSaves = viewDocument.querySelectorAll(".stg-mobile-save-btn");
    for (var m = 0; m < injectedSaves.length; m += 1) injectedSaves[m].remove();
    var prioritizedSaves = viewDocument.querySelectorAll(".stg-mobile-save-priority");
    for (var n = 0; n < prioritizedSaves.length; n += 1) {
      prioritizedSaves[n].classList.remove("stg-mobile-save-priority");
    }
  }

  /* Single-card character chooser. Native selection owns media, audio and
     deployment; only the mobile presentation and browsing index live here. */
  var characterFontsReady;
  function ensureCharacterCarousel() {
    var screen = viewDocument.getElementById("stg-charsel-root");
    var characters = surface.STG_CHARACTERS;
    if (!isMobile() || !screen || !Array.isArray(characters) || !characters.length) return;
    var tiles = screen.querySelectorAll(".charsel-tile");
    if (tiles.length !== characters.length) return;
    var state = screen._stgMobileCharacters;
    if (!state) {
      state = screen._stgMobileCharacters = { index: 0 };
      for (var n = 0; n < characters.length; n += 1) {
        if (characters[n].id === surface._stgSelectedCharId) state.index = n;
      }
      /* Enter with an actual selection so its original intro and backdrop
         appear immediately. Start New Game already unlocks audio on a gesture. */
      if (!surface._stgSelectedCharId && !characters[state.index].locked &&
          typeof surface.stgSelectCharacter === "function") {
        surface.stgSelectCharacter(characters[state.index].id);
        tiles = screen.querySelectorAll(".charsel-tile");
      }
    }
    for (var i = 0; i < characters.length; i += 1) {
      if (characters[i].id === surface._stgSelectedCharId) state.index = i;
    }
    state.index = Math.max(0, Math.min(state.index, characters.length - 1));
    screen.classList.add("stg-mobile-charsel");
    screen.classList.toggle("stg-mobile-character-locked", !!characters[state.index].locked);
    if (screen._stgMobileOriginalZoom === undefined) screen._stgMobileOriginalZoom = screen.style.zoom;
    clampMobileZoom();
    if (surface.STG_MOBILE_UI && surface.STG_MOBILE_UI.syncZoom) surface.STG_MOBILE_UI.syncZoom(screen);
    screen.style.setProperty("--stg-character-visual-width", surface.innerWidth + "px");
    for (var j = 0; j < tiles.length; j += 1) {
      tiles[j].classList.toggle("stg-mobile-character-current", j === state.index);
      if (!tiles[j].querySelector(".stg-mobile-character-card-head")) {
        var heading = viewDocument.createElement("div");
        heading.className = "stg-mobile-character-card-head";
        heading.append(MOONSHINE_SYMBOLS.outlined("portrait_outline"));
        tiles[j].prepend(heading);
      }
    }
    var list = screen.querySelector(".charsel-tiles");
    if (!list) return;
    var stage = screen.querySelector(".stg-mobile-character-stage");
    if (!stage) {
      stage = viewDocument.createElement("div");
      stage.className = "stg-mobile-character-stage";
      stage.setAttribute("role", "group");
      stage.setAttribute("aria-label", "Character selection");
      list.parentNode.insertBefore(stage, list);
      var card = viewDocument.createElement("div");
      card.className = "stg-mobile-character-card";
      card.setAttribute("role", "group");
      card.setAttribute("aria-label", "Character card");
      stage.appendChild(card);
      card.appendChild(list);
      function addArrow(direction, label, symbol) {
        var button = viewDocument.createElement("button");
        button.type = "button";
        button.className = "stg-mobile-character-arrow stg-mobile-character-" + direction;
        button.setAttribute("data-ms-guide-control","");
        button.setAttribute("aria-label", label);
        button.append(MOONSHINE_SYMBOLS.outlined(symbol));
        button.addEventListener("click", function (event) {
          event.preventDefault();
          event.stopPropagation();
          var next = (state.index + (direction === "prev" ? -1 : 1) + characters.length) % characters.length;
          state.index = next;
          if (characters[next].locked) {
            /* Browsing a locked slot must never deploy the previous character. */
            surface._stgSelectedCharId = null;
            if (typeof surface.stgCharacterSelectBoot === "function") surface.stgCharacterSelectBoot();
          } else if (typeof surface.stgSelectCharacter === "function") {
            surface.stgSelectCharacter(characters[next].id);
          }
          ensureCharacterCarousel();
          var focus = screen.querySelector(".stg-mobile-character-" + direction);
          if (focus) focus.focus({ preventScroll: true });
        });
        stage.appendChild(button);
      }
      addArrow("next", "Next character", "character_arrow_left");
      addArrow("prev", "Previous character", "character_arrow_right");
    }
    var count = screen.querySelector(".stg-mobile-character-count");
    if (!count) {
      count = viewDocument.createElement("div");
      count.className = "stg-mobile-character-count";
      count.setAttribute("aria-live", "polite");
      stage.insertAdjacentElement("afterend", count);
    }
    count.textContent = (state.index + 1) + " of " + characters.length;
    var content = screen.querySelector(".charsel-content");
    if (content) {
      var title = content.querySelector(".charsel-title");
      var back = content.querySelector(".charsel-back");
      var deploy = content.querySelector(".charsel-confirm");
      if (title && title._stgMobileOriginalText === undefined) {
        title._stgMobileOriginalText = title.textContent;
        title.textContent = "Select Your Tiny";
      }
      if (back) {
        if (back._stgMobileOriginalText === undefined) back._stgMobileOriginalText = back.textContent;
        back.textContent = "Return";
        MOONSHINE_COMPONENTS.button(back,{size:"regular",style:"translucent",appearance:"panel"});
      }
      if (deploy) {
        if (deploy._stgMobileOriginalText === undefined) deploy._stgMobileOriginalText = deploy.textContent;
        deploy.textContent = "Deploy";
        MOONSHINE_COMPONENTS.button(deploy,{size:"regular",style:"translucent",appearance:"panel",tone:"menu-primary"});
      }
      var lockedTags = content.querySelectorAll(".charsel-tile.locked .charsel-tile-tag");
      for (var lt = 0; lt < lockedTags.length; lt += 1) {
        if (lockedTags[lt]._stgMobileOriginalText === undefined) lockedTags[lt]._stgMobileOriginalText = lockedTags[lt].textContent;
        lockedTags[lt].textContent = "Coming Soon";
      }
      var lockedNames = content.querySelectorAll(".charsel-tile.locked .charsel-tile-name");
      for (var ln = 0; ln < lockedNames.length; ln += 1) {
        if (lockedNames[ln]._stgMobileOriginalText === undefined) lockedNames[ln]._stgMobileOriginalText = lockedNames[ln].textContent;
        lockedNames[ln].textContent = "Locked";
      }
      var locks = content.querySelectorAll(".charsel-lock");
      for (var li = 0; li < locks.length; li += 1) {
        if (locks[li]._stgMobileOriginalText !== undefined) continue;
        locks[li]._stgMobileOriginalText = locks[li].textContent;
        locks[li].replaceChildren(MOONSHINE_SYMBOLS.outlined("portrait_lock"));
      }
    }
    if (surface.STG_MOBILE_UI && surface.STG_MOBILE_UI.loadNotoSans) surface.STG_MOBILE_UI.loadNotoSans();
    if (!characterFontsReady) characterFontsReady = LUNAR.api.moonshine.fonts.load("menu");
    var landscape = viewDocument.body.classList.contains("stg-mobile-landscape");
    if (content) {
      if (content._stgOriginalInert === undefined) content._stgOriginalInert = content.inert;
      content.inert = landscape || content._stgOriginalInert;
    }
    var orientationNote = screen.querySelector(".stg-mobile-character-orientation");
    if (!orientationNote) {
      orientationNote = viewDocument.createElement("div");
      orientationNote.className = "stg-mobile-character-orientation";
      orientationNote.setAttribute("role", "status");
      orientationNote.textContent = "Please rotate your device. Character selection is available in portrait mode.";
      screen.appendChild(orientationNote);
    }
    orientationNote.hidden = !landscape;
    var arrows = stage.querySelectorAll(".stg-mobile-character-arrow");
    for (var k = 0; k < arrows.length; k += 1) arrows[k].disabled = characters.length < 2;
  }

  function cleanupCharacterCarousel() {
    var screen = viewDocument.getElementById("stg-charsel-root");
    if (!screen || !screen.classList.contains("stg-mobile-charsel")) return;
    var stage = screen.querySelector(".stg-mobile-character-stage");
    var list = screen.querySelector(".charsel-tiles");
    if (stage && list) { stage.parentNode.insertBefore(list, stage); stage.remove(); }
    var tiles = screen.querySelectorAll(".stg-mobile-character-current");
    for (var i = 0; i < tiles.length; i += 1) tiles[i].classList.remove("stg-mobile-character-current");
    var content = screen.querySelector(".charsel-content");
    if (content && content._stgOriginalInert !== undefined) {
      content.inert = content._stgOriginalInert;
      delete content._stgOriginalInert;
    }
    var note = screen.querySelector(".stg-mobile-character-orientation");
    if (note) note.remove();
    var count = screen.querySelector(".stg-mobile-character-count");
    if (count) count.remove();
    var changedText = screen.querySelectorAll(".charsel-title, .charsel-back, .charsel-confirm, .charsel-tile-tag, .charsel-tile-name, .charsel-lock");
    for (var j = 0; j < changedText.length; j += 1) {
      if (changedText[j]._stgMobileOriginalText === undefined) continue;
      changedText[j].textContent = changedText[j]._stgMobileOriginalText;
      delete changedText[j]._stgMobileOriginalText;
    }
    screen.querySelectorAll(".stg-mobile-character-card-head").forEach(function (heading) { heading.remove(); });
    screen.querySelectorAll(".charsel-back, .charsel-confirm").forEach(function (button) {
      Array.from(button.attributes).filter(function (attr) { return attr.name.startsWith("data-ms-button"); }).forEach(function (attr) { button.removeAttribute(attr.name); });
    });
    screen.classList.remove("stg-mobile-charsel");
    screen.classList.remove("stg-mobile-character-locked");
    if (screen._stgMobileOriginalZoom !== undefined) {
      screen.style.zoom = screen._stgMobileOriginalZoom;
      delete screen._stgMobileOriginalZoom;
    }
    screen.style.removeProperty("--stg-character-visual-width");
    delete screen._stgMobileCharacters;
  }

  var characterSwipe = null, characterSwap = null;
  var characterScreen = '#MOONSHINE-stg-charsel-root[data-ms-class~="stg-mobile-charsel"]';
  window.addEventListener("click",function (event) {
    var arrow = event.target instanceof Element && event.target.closest(characterScreen+' [data-ms-class~="stg-mobile-character-arrow"]');
    if (!arrow || arrow.disabled || arrow.closest("[inert]")) return;
    event.preventDefault();event.stopImmediatePropagation();
    if (characterSwap) return;
    var card = arrow.parentElement.querySelector('[data-ms-class~="stg-mobile-character-card"]');
    var left = arrow.dataset.msClass.split(" ").includes("stg-mobile-character-next");
    function select() {
      characterSwap = null;
      if (!arrow.isConnected || arrow.closest("[inert]")) return;
      MOONSHINE_WORKSPACE.dispatch(arrow.dataset.msKey,"click",{});
      MOONSHINE_RUNTIME.invalidate();
    }
    if (!card || !card.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) { select(); return; }
    characterSwap = card.animate([{opacity:1,transform:"none"},{opacity:0,transform:left?"translateX(-28px)":"translateX(28px)"}],
      {duration:120,easing:"ease-in"});
    characterSwap.finished.then(select,function () { characterSwap = null; });
  },true);
  window.addEventListener("pointerdown",function (event) {
    var screen = event.pointerType === "touch" && event.isPrimary && event.target instanceof Element && event.target.closest(characterScreen);
    if (!screen || event.target.closest("button,[inert]")) return;
    characterSwipe = {screen:screen,id:event.pointerId,x:event.clientX,y:event.clientY};
  },true);
  window.addEventListener("pointerup",function (event) {
    if (!characterSwipe || characterSwipe.id !== event.pointerId) return;
    var start = characterSwipe;
    characterSwipe = null;
    var x = event.clientX-start.x, y = event.clientY-start.y;
    if (!start.screen.isConnected || Math.abs(x)<44 || Math.abs(x)<1.5*Math.abs(y)) return;
    var direction = x<0 ? "next" : "prev";
    var arrow = start.screen.querySelector('[data-ms-class~="stg-mobile-character-'+direction+'"]');
    if (arrow) arrow.click();
  },true);
  window.addEventListener("pointercancel",function (event) {
    if (characterSwipe&&characterSwipe.id===event.pointerId) characterSwipe=null;
  },true);

  function optimizeMobileWidgets() {
    if (!isMobile()) return;
    /* Some passages reload the saved desktop preference after our initial
       viewport pass.  Reassert the temporary phone lock for every widget
       mutation so a late load cannot make panels draggable again. */
    applyMobileUiLock(true);
    if (surface.STG_MOBILE_MAIN_MENU) surface.STG_MOBILE_MAIN_MENU.mount();
    if (surface.STG_MOBILE_DIALOGS) surface.STG_MOBILE_DIALOGS.mount();
    if (surface.STG_MOBILE_SETTINGS) surface.STG_MOBILE_SETTINGS.mount();
    if (surface.STG_MOBILE_PAUSE) surface.STG_MOBILE_PAUSE.mount();
    if (surface.STG_MOBILE_COMPENDIUM) surface.STG_MOBILE_COMPENDIUM.mount();
    if (surface.STG_MOBILE_INGAME_OPTIONS) surface.STG_MOBILE_INGAME_OPTIONS.mount();
    if (surface.STG_MOBILE_SAVES) surface.STG_MOBILE_SAVES.mount();
    if (surface.STG_MOBILE_UPGRADES) surface.STG_MOBILE_UPGRADES.mount();
    syncArtOverlayZoom(viewDocument.getElementById("stg-atk-overlay"));
    installZoomGuard();
    ensureCharacterCarousel();
    clampMobileZoom();
    addMobileTutorialNote(viewDocument.querySelector(".stg-scan-tutorial"), "scan");
    addMobileTutorialNote(viewDocument.querySelector(".stg-portrait-tut"), "portrait");
    optimizeMobileScan(viewDocument.getElementById("stg-scan-overlay"));
    ensureMobileSaveButtons();
    ensureMobileTopHud();
    syncMobileCgViewer();
  }

  function updateMode() {
    scheduled = false;
    body = viewDocument.body;
    if (!body) return;

    var mode = displayConfig.detectMode();
    var mobile = mode === "mobile";
    if (mobile && activeMode !== "mobile") {
      desktopZoom = typeof surface._STG_ZOOM === "number" ? surface._STG_ZOOM : null;
    }
    body.dataset.stgDisplayMode = mode;
    MOONSHINE_WORKSPACE.viewport();
    setViewportMode(mobile);
    applyMobileUiLock(mobile);
    if (mobile) optimizeMobileWidgets();
    else {
      cleanupMobileChrome();
      cleanupCharacterCarousel();
      if (activeMode === "mobile" && desktopZoom !== null) {
        surface._STG_ZOOM = desktopZoom;
        if (typeof surface.stgApplyZoom === "function") surface.stgApplyZoom();
        desktopZoom = null;
      }
    }
    activeMode = mode;
  }

  function scheduleUpdate() {
    if (scheduled) return;
    scheduled = true;
    if (surface.STG_MOBILE_PAUSE) surface.STG_MOBILE_PAUSE.ui(function () { surface.requestAnimationFrame(updateMode); });
    else surface.requestAnimationFrame(updateMode);
  }

  function markPassage(event) {
    var passage = event && event.content;
    if (passage && passage.nodeType === 1) {
      passage.classList.add("stg-mobile-ready");
    } else {
      var current = viewDocument.querySelector(".passage:last-child");
      if (current) current.classList.add("stg-mobile-ready");
    }
    scheduleUpdate();
  }

  function setViewportMode(mobile) {
    var meta = viewDocument.querySelector('meta[name="viewport"]');
    if (mobile) {
      if (!originalViewport) {
        originalViewport = { existed: !!meta, content: meta && meta.getAttribute("content") };
      }
      if (!meta) {
        meta = viewDocument.createElement("meta");
        meta.name = "viewport";
        viewDocument.head.appendChild(meta);
      }
      meta.content = displayConfig.mobile.viewport;
    } else if (originalViewport) {
      if (meta && !originalViewport.existed) meta.remove();
      else if (meta && originalViewport.content === null) meta.removeAttribute("content");
      else if (meta) meta.setAttribute("content", originalViewport.content);
      originalViewport = null;
    }
  }

  updateMode();
  surface.addEventListener("resize", scheduleUpdate, { passive: true });
  surface.addEventListener("orientationchange", scheduleUpdate, { passive: true });
  if (surface.visualViewport) {
    surface.visualViewport.addEventListener("resize", scheduleUpdate, { passive: true });
  }
  if (touchPointer.addEventListener) touchPointer.addEventListener("change", scheduleUpdate);
  surface.addEventListener("stg-display-config-change", scheduleUpdate);

  viewDocument.addEventListener("DOMContentLoaded", updateMode, { once: true });

  /* SugarCube 2 navigation hooks.  Use jQuery when present, while the
     MutationObserver below keeps the layer useful if a later export changes
     event timing or replaces the story format internals. */
  if (surface.jQuery) {
    surface.jQuery(viewDocument).on(
      ":storyready.stgMobile :passagedisplay.stgMobile :passageend.stgMobile",
      markPassage
    );
  }

  var observer = new MutationObserver(function (records) {
    for (var i = 0; i < records.length; i += 1) {
      if (records[i].target.nodeType===1 && records[i].target.closest('#arc-dlg-text,#enc-text,#ev-text,#body-sense-host,#enc-sense-text')) continue;
      if ([...records[i].addedNodes,...records[i].removedNodes].some(function(n){return n.nodeType===1;})) {
        markPassage();
        break;
      }
    }
  });

  /* Settings and scanner windows are appended directly to body rather than
     to SugarCube's passage container.  Observe only direct body children so
     heart animations and story subtree changes do not cause global churn. */
  var chromeObserver = new MutationObserver(function (records) {
    if (!isMobile()) return;
    for (var i = 0; i < records.length; i += 1) {
      for (var j = 0; j < records[i].addedNodes.length; j += 1) {
        var node = records[i].addedNodes[j];
        if (!node || node.nodeType !== 1) continue;
        if (node.id === "stg-scan-overlay") optimizeMobileScan(node);
        if (node.id === "stg-atk-overlay") { syncArtOverlayZoom(node); }
      }
    }
  });

  function observePassages() {
    var passages = viewDocument.getElementById("passages");
    if (passages) {
      observer.observe(passages, { childList: true, subtree: true });
      markPassage();
    }
    if (viewDocument.body) {
      chromeObserver.observe(viewDocument.body, { childList: true });
      optimizeMobileWidgets();
    }
  }

  surface.addEventListener("MOONSHINE-sources-change", function(){observePassages();scheduleUpdate();});
  if (viewDocument.readyState === "loading") {
    viewDocument.addEventListener("DOMContentLoaded", observePassages, { once: true });
  } else {
    observePassages();
  }
})();

})(window.MOONSHINE_WORKSPACE.window,window.MOONSHINE_WORKSPACE.document);
