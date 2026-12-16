/* MOONSHINE owned presentation; surface and viewDocument are local ports, not native globals. */
(function(surface, viewDocument){
var setTimeout=surface.setTimeout,setInterval=surface.setInterval,requestAnimationFrame=surface.requestAnimationFrame;
/* Portrait Compendium presentation. MOONSHINE owns the unlock window;
   catalog data, validation and detail callbacks cross the LUNAR API. */
(function () {
  "use strict";

  var api = LUNAR.api.moonshine.compendium;
  var families = surface.STG_MOBILE_UI.families;
  var types = ["attack", "skill", "power"];
  var sections = [
    { id: "cards", name: "Cards", icon: "collections_bookmark" },
    { id: "upgrades", name: "Upgrades", icon: "manufacturing" },
    { id: "encounters", name: "Encounters", icon: "movie" }
  ];
  var sortChoices = [["none", "None"], ["asc", "Ascending Cost"], ["desc", "Descending Cost"]];
  var visibleFamilies = Object.create(null), visibleTypes = Object.create(null);
  var sort = "asc", page = "cards";
  var nativeRender = null, nativeOpen = null, nativeClose = null;
  var unlockPrompt = null;
  var syncZoom = surface.STG_MOBILE_UI.syncZoom;
  clearFilters();

  function mobile() {
    return !!(viewDocument.body && viewDocument.body.classList.contains("stg-mobile-ui"));
  }
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }
  function icon(name) {
    return MOONSHINE_SYMBOLS.outlined(name).outerHTML;
  }
  function tool(action, label, symbol, disabled) {
    return '<button type="button" class="stg-ms-header-action" data-mc-action="' + action
      + '" aria-label="' + label + '"' + (disabled ? ' disabled' : '') + '>' + icon(symbol) + '</button>';
  }
  function selectEntries(entries, filters) {
    var familyFlags = filters ? filters.families : visibleFamilies;
    var typeFlags = filters ? filters.types : visibleTypes;
    var order = filters ? filters.sort : sort;
    var everyType = types.every(function (type) { return typeFlags[type]; });
    return entries.filter(function (entry) {
      if (!familyFlags[entry.family]) return false;
      return entry.family === "Item" || entry.family === "Condition" ? everyType : !!typeFlags[entry.type];
    }).sort(function (a, b) {
      if (a.revealed !== b.revealed) return a.revealed ? -1 : 1;
      if (order !== "none") {
        if (a.cost == null && b.cost != null) return 1;
        if (b.cost == null && a.cost != null) return -1;
        if (a.cost != null && b.cost != null && a.cost !== b.cost) return order === "asc" ? a.cost - b.cost : b.cost - a.cost;
      }
      return a.order - b.order;
    });
  }
  function renderCards(body, entries) {
    surface._stgCompCatalog = [];
    var selected = selectEntries(entries);
    body.innerHTML = '<div class="stg-mc-card-grid">' + (selected.length
      ? MOONSHINE_CARD_THUMBNAIL.slots(selected, function (entry) {
        return surface._stgCompCatalog.push(entry) - 1;
      })
      : '<p class="stg-mc-empty">No cards match these filters.</p>') + '</div>';
    MOONSHINE_CARD_THUMBNAIL.bindSlots(body, selected);
  }
  function renderUpgrades(body) {
    surface._stgCompCatalog = [];
    body.innerHTML = '<div class="stg-mc-card-grid">' + (surface.STG_BOONS || []).map(function (upgrade) {
      var index = surface._stgCompCatalog.push({ name: upgrade.title, type: "power",
        typeLabel: "Upgrade", subtype: "", cost: null, desc: upgrade.desc }) - 1;
      var art = surface.STG_MOBILE_UPGRADES.cardSymbol(upgrade.id);
      art.classList.add("MOONSHINE-card-thumbnail-upgrade-art");
      return '<button type="button" class="MOONSHINE-card-thumbnail stg-mc-upgrade" data-ms-component="card"'
        + ' data-ms-variant="upgrade-thumbnail" style="--ms-card-color:#d9bb26" data-card-index="' + index
        + '" aria-label="' + escapeHtml(upgrade.title) + '">' + art.outerHTML
        + '<span class="MOONSHINE-card-thumbnail-rail"><span class="MOONSHINE-card-thumbnail-cost MOONSHINE-card-thumbnail-upgrade-badge">'
        + icon("build_circle") + '</span><span class="MOONSHINE-card-thumbnail-title-box">'
        + '<span class="MOONSHINE-card-thumbnail-title" data-long="' + (upgrade.title.length > 45)
        + '">' + escapeHtml(upgrade.title) + '</span></span></span></button>';
    }).join("") + '</div>';
  }
  function buildShell(root) {
    root.classList.add("stg-mobile-compendium");
    root.innerHTML = '<div class="stg-mc-shell">'
      + '<div class="stg-ms-tabs stg-mc-tabs" role="tablist" aria-label="Compendium sections" style="--ms-settings-tab-steps:'
      + Math.max(1, sections.length - 1) + '">'
      + sections.map(function (section) {
        return '<button type="button" role="tab" id="stg-mc-tab-' + section.id + '" class="stg-ms-tab"'
          + ' data-mc-section="' + section.id + '" aria-label="' + section.name + '" aria-controls="stg-mc-content">'
          + icon(section.icon) + '<span>' + section.name + '</span></button>';
      }).join("") + '</div><section class="stg-ms-panel">'
      + '<header class="stg-ms-header"><h2 class="stg-ms-title"></h2><div class="stg-mc-header-tools"></div></header>'
      + '<div id="stg-mc-content" class="stg-ms-body stg-mc-content" role="tabpanel" tabindex="0"></div>'
      + '<footer class="stg-ms-footer"><button type="button" class="stg-ms-back" data-mc-action="back">Close</button></footer>'
      + '</section></div>';
    if (!root._stgMcBound) {
      root.addEventListener("click", onRootClick);
      root.addEventListener("keydown", onRootKey);
      root._stgMcBound = true;
    }
  }
  function render() {
    var root = viewDocument.getElementById("stg-compendium");
    if (!root || !mobile()) return;
    if (!root.querySelector(".stg-mc-shell")) buildShell(root);
    var tabs = root.querySelector(".stg-mc-tabs");
    var index = sections.findIndex(function (section) { return section.id === page; });
    tabs.style.setProperty("--ms-settings-tab-index", index);
    tabs.dataset.activeTab = page;
    tabs.querySelectorAll("[role=tab]").forEach(function (tab) {
      var selected = tab.dataset.mcSection === page;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    var title = root.querySelector(".stg-ms-title");
    if (title._sourceTitle !== sections[index].name) {
      title.textContent = sections[index].name;
      title._sourceTitle = sections[index].name;
    }
    var entries = page === "cards" ? api.catalog() : [];
    var complete = page === "cards" && (api.cardsUnlocked()
      || entries.length > 0 && entries.every(function (entry) { return entry.revealed; }));
    var tools = root.querySelector(".stg-mc-header-tools");
    var actionSet = page + ":" + complete;
    if (tools.dataset.mcActions !== actionSet) {
      tools.dataset.mcActions = actionSet;
      tools.innerHTML = page === "cards" ? tool("unlock", complete ? "All cards unlocked" : "Unlock cards",
        complete ? "lock_open" : "lock", complete) + tool("sort", "Sort by", "filter_list")
        + tool("categories", "Card categories", "filter_alt") + tool("reset", "Reset card filters", "history")
        : page === "upgrades" ? icon("manufacturing") : "";
    }
    var body = root.querySelector(".stg-mc-content");
    body.setAttribute("aria-labelledby", "stg-mc-tab-" + page);
    if (page === "cards") renderCards(body, entries);
    else if (page === "upgrades") renderUpgrades(body);
    else {
      surface._stgCompCatalog = [];
      body.innerHTML = '<p class="stg-mc-coming-soon">Coming Soon</p>';
    }
    body.scrollTop = 0;
    syncZoom(root);
  }

  function clearFilters() {
    var filters = defaultFilters();
    visibleFamilies = filters.families; visibleTypes = filters.types; sort = filters.sort;
  }
  function defaultFilters() {
    return { families: Object.fromEntries(families.map(function (family) { return [family.id, true]; })),
      types: Object.fromEntries(types.map(function (type) { return [type, true]; })), sort: "asc" };
  }
  function bindDeckTools(layer, entries, draw) {
    var filters = defaultFilters();
    var dismissOptions = null;
    function update() { draw(layer.readOnly ? entries : selectEntries(entries, filters)); }
    var tools = document.createElement('div');
    tools.className = 'MOONSHINE-story-profile-tools';
    function activate(button) {
      var action = button.dataset.msDeckTool;
      if (button.disabled) return;
      if (action === 'reset') { filters = defaultFilters();update();return; }
      dismissOptions = showOptions(action, { filters: filters, opener: button, panel: layer.panel, owner: layer.owner, apply: function (value) { filters = value;update(); } });
    }
    [['sort','Sort cards','filter_list'],['categories','Filter cards','filter_alt'],['reset','Reset card filters','history']]
      .forEach(function (item) {
        var button = document.createElement('button');
        button.type = 'button';button.className = 'MOONSHINE-story-profile-icon-button';button.dataset.msDeckTool = item[0];
        button.setAttribute('aria-label', item[1]);button.append(MOONSHINE_SYMBOLS.outlined(item[2]));
        button.disabled = !!layer.readOnly;
        if (!layer.owner) button.addEventListener('click', function () { activate(button); });
        tools.append(button);
      });
    layer.header.append(tools);
    update();
    return { activate: activate, close: function () { if (dismissOptions) dismissOptions(); } };
  }
  function populateDeck(layer) {
    var entries = LUNAR.api.moonshine.cards.deck();
    var grid = document.createElement('div');
    grid.className = 'MOONSHINE-story-profile-cards';
    layer.body.append(grid);
    bindDeckTools(layer, entries, function (visible) {
      var cards = visible.map(function (entry) {
        return MOONSHINE_CARD_THUMBNAIL.create(entry.thumbnail, { onActivate: function () { LUNAR.api.moonshine.cards.inspect(entry.card); } });
      });
      if (!cards.length) {
        var empty = document.createElement('p');
        empty.className = 'MOONSHINE-story-profile-empty';
        empty.textContent = 'No cards match these filters.';
        cards.push(empty);
      }
      grid.replaceChildren.apply(grid, cards);
      layer.body.scrollTop = 0;
    });
  }
  function setPage(id) {
    page = id;
    if (surface._stgCompState) surface._stgCompState.tab = page === "upgrades" ? "boons" : "cards";
    render();
  }
  async function switchPage(root, id) {
    root._stgMcRequested = id;
    if (root._stgMcSwitching || id === page) return;
    var visible = document.getElementById("MOONSHINE-stg-compendium");
    if (!visible) {
      setPage(id);
      return;
    }
    var body = visible.querySelector("#MOONSHINE-stg-mc-content");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPage(id);
      await MOONSHINE_RUNTIME.refresh({ domains: [], localTargets: [root] });
      body.scrollTop = 0;
      return;
    }
    var moving = [visible.querySelector('[data-ms-class~="stg-ms-title"]'),
      visible.querySelector('[data-ms-class~="stg-mc-header-tools"]'), body];
    root._stgMcSwitching = true;
    body.inert = moving[1].inert = true;
    var fade;
    try {
      while (root.isConnected && visible.isConnected && page !== root._stgMcRequested) {
        fade = MOONSHINE_ANIMATION.fade(moving, 1, 0, MOONSHINE_ACCORDION.fadeMs);
        await fade.finished;
        if (!root.isConnected || !visible.isConnected) return;
        setPage(root._stgMcRequested);
        await MOONSHINE_RUNTIME.refresh({ domains: [], localTargets: [root] });
        if (!root.isConnected || !visible.isConnected) return;
        body.scrollTop = 0;
        var incoming = MOONSHINE_ANIMATION.fade(moving, 0, 1, MOONSHINE_ACCORDION.fadeMs);
        fade.cancel();
        fade = incoming;
        await fade.finished;
        fade.cancel();
      }
    } finally {
      if (fade) fade.cancel();
      body.inert = moving[1].inert = false;
      root._stgMcSwitching = false;
    }
  }
  function onRootKey(event) {
    var tab = event.target.closest("[data-mc-section]");
    if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    var index = sections.findIndex(function (section) { return section.id === tab.dataset.mcSection; });
    if (event.key === "Home") index = 0;
    else if (event.key === "End") index = sections.length - 1;
    else index = (index + sections.length + (event.key === "ArrowRight" ? 1 : -1)) % sections.length;
    var id = sections[index].id;
    switchPage(event.currentTarget, id);
    var target = document.getElementById("MOONSHINE-stg-mc-tab-" + id);
    if (target) target.focus({ preventScroll: true });
  }
  function onRootClick(event) {
    var tab = event.target.closest("[data-mc-section]");
    if (tab) { switchPage(event.currentTarget, tab.dataset.mcSection); return; }
    var card = event.target.closest("[data-card-index]");
    if (card) {
      if (!card.disabled && typeof surface.stgShowCardView === "function") surface.stgShowCardView(Number(card.dataset.cardIndex));
      return;
    }
    var action = event.target.closest("[data-mc-action]");
    if (!action) return;
    switch (action.dataset.mcAction) {
      case "reset": clearFilters(); render(); break;
      case "unlock": showUnlock(); break;
      case "categories": showOptions("categories"); break;
      case "sort": showOptions("sort"); break;
      case "back": if (typeof surface.stgCloseCompendium === "function") surface.stgCloseCompendium(); break;
    }
  }

  function removeNotice() {
    MOONSHINE_POPUPS.clear("compendium");
  }
  function announceUnlock(success) {
    removeNotice();
    MOONSHINE_POPUPS.show({ scope: "compendium", tone: success ? "success" : "error",
      title: success ? "Compendium Passkey Verified" : "Incorrect Passkey",
      detail: success ? "Compendium has been unlocked" : "Please try again" });
  }
  function closeModal() {
    if (unlockPrompt) unlockPrompt.close();
    var modal = viewDocument.getElementById("stg-mc-modal");
    if (modal) modal.remove();
  }
  function showUnlock() {
    if (api.cardsUnlocked()) return;
    closeModal();
    unlockPrompt = MOONSHINE_TEXT_PROMPT.open({
      title: "Unlocking Compendium…", type: "password", maxLength: 12,
      inputLabel: "Compendium passkey", placeholder: "type passkey inside",
      confirmLabel: "Confirm", inputIcon: MOONSHINE_SYMBOLS.outlined("key"),
      theme: "danger", layout: "confirmation",
      onClose: function () { unlockPrompt = null; },
      onSubmit: function (value, prompt) {
        var result = api.unlockCards(value);
        if (result.success) prompt.close();
        else prompt.retry();
        announceUnlock(result.success);
      }
    });
  }
  function modalShell(kind, title, tools, content) {
    closeModal();
    var modal = viewDocument.createElement("div");
    modal.id = "stg-mc-modal";
    modal.className = "stg-mc-guide-modal";
    modal.dataset.mcPicker = kind;
    modal.innerHTML = '<section class="stg-ms-panel" role="dialog" aria-modal="true" aria-labelledby="stg-mc-dialog-title">'
      + '<header class="stg-ms-header"><h2 id="stg-mc-dialog-title" class="stg-ms-title">'
      + title + '</h2><div class="stg-mc-header-tools">' + tools + '</div></header>'
      + '<div class="stg-ms-body stg-mc-picker-body">' + content + '</div>'
      + '<footer class="stg-ms-footer"><button type="button" class="stg-ms-back" data-mc-apply>Apply</button></footer>'
      + '</section>';
    viewDocument.body.appendChild(modal);
    syncZoom(modal);
    return modal;
  }
  function showOptions(kind, deck) {
    var categories = kind === "categories";
    var familyDraft = Object.assign({}, deck ? deck.filters.families : visibleFamilies);
    var typeDraft = Object.assign({}, deck ? deck.filters.types : visibleTypes);
    var draftSort = deck ? deck.filters.sort : sort;
    var rows = "";
    if (categories) {
      var entries = families.map(function (family) {
        return { id: family.id, name: family.id === "Balance" ? family.label : family.id, color: family.color };
      }).concat(types.map(function (type) { return { id: type, name: type[0].toUpperCase() + type.slice(1) }; }));
      rows = entries.map(function (entry) {
        var label = "Show " + entry.name + " Cards";
        var draft = entry.color ? familyDraft : typeDraft;
        return '<label class="stg-ms-switch-row stg-mc-option"><span>Show <b' + (entry.color ? ' style="color:'
          + entry.color + '"' : '') + '>' + escapeHtml(entry.name) + '</b> Cards</span>'
          + '<button type="button" role="switch" class="stg-ms-switch" aria-label="' + escapeHtml(label)
          + '" aria-checked="' + draft[entry.id] + '" data-mc-switch="' + entry.id + '"><span aria-hidden="true"></span></button></label>';
      }).join("");
    } else {
      var sortLabel = sortChoices.find(function (choice) { return choice[0] === draftSort; })[1];
      rows = '<div class="stg-ms-scene-filter stg-mc-sort-choice"><span>Sort by</span><div data-ms-dropdown="small">'
        + '<button type="button" data-ms-dropdown-trigger aria-label="Sort by: ' + sortLabel
        + '" aria-expanded="false" aria-controls="stg-mc-sort-options"><span>' + sortLabel
        + '</span></button><div data-ms-dropdown-options id="stg-mc-sort-options" hidden><div data-ms-dropdown-list>'
        + sortChoices.map(function (choice) { return '<button type="button" data-ms-dropdown-option data-mc-sort="'
          + choice[0] + '" aria-pressed="' + (choice[0] === draftSort) + '">' + choice[1] + '</button>'; }).join("")
        + '</div></div></div></div>';
    }
    var modal = modalShell(kind, categories ? "Categories to Display…" : "Sort by…",
      categories ? tool("all", "Display all categories", "done_all") + tool("none", "Display no categories", "deselect") : "", rows);
    if (deck) { modal.dataset.storyDeckPicker = deck.owner || '';deck.panel.inert = true; }
    function dismiss() {
      closeModal();
      if (deck) { deck.panel.inert = false;if (deck.opener.isConnected) deck.opener.focus({ preventScroll: true }); }
    }
    var trigger = modal.querySelector("[data-ms-dropdown-trigger]");
    function expand(open) {
      trigger.setAttribute("aria-expanded", String(open));
      modal.querySelector("[data-ms-dropdown-options]").hidden = !open;
    }
    modal.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (trigger && trigger.getAttribute("aria-expanded") === "true") expand(false);
      else dismiss();
    });
    modal.addEventListener("click", function (event) {
      if (event.target === modal) { dismiss(); return; }
      if (event.target.closest("[data-mc-apply]")) {
        if (deck) { dismiss(); deck.apply({ families: familyDraft, types: typeDraft, sort: draftSort });return; }
        visibleFamilies = familyDraft;
        visibleTypes = typeDraft;
        sort = draftSort;
        closeModal();
        render();
        return;
      }
      var toggle = event.target.closest("[data-mc-switch]");
      if (toggle) {
        var id = toggle.dataset.mcSwitch;
        var draft = Object.prototype.hasOwnProperty.call(familyDraft, id) ? familyDraft : typeDraft;
        draft[id] = !draft[id];
        toggle.setAttribute("aria-checked", String(draft[id]));
        return;
      }
      var all = event.target.closest('[data-mc-action="all"], [data-mc-action="none"]');
      if (all) {
        var enabled = all.dataset.mcAction === "all";
        Object.keys(familyDraft).forEach(function (id) { familyDraft[id] = enabled; });
        Object.keys(typeDraft).forEach(function (id) { typeDraft[id] = enabled; });
        modal.querySelectorAll("[data-mc-switch]").forEach(function (node) { node.setAttribute("aria-checked", String(enabled)); });
      }
      if (!trigger) return;
      if (event.target.closest("[data-ms-dropdown-trigger]")) {
        expand(trigger.getAttribute("aria-expanded") !== "true");
        return;
      }
      var option = event.target.closest("[data-mc-sort]");
      if (option) {
        draftSort = option.dataset.mcSort;
        trigger.firstElementChild.textContent = option.textContent;
        trigger.setAttribute("aria-label", "Sort by: " + option.textContent);
        modal.querySelectorAll("[data-mc-sort]").forEach(function (node) {
          node.setAttribute("aria-pressed", String(node === option));
        });
      }
      expand(false);
    });
    return function () { if (modal.isConnected) dismiss(); };
  }
  function installHooks() {
    var resetFn = surface.stgResetCompendium;
    if (typeof resetFn === "function" && !resetFn._stgMobileCompendiumResetHook) {
      var wrappedReset = function () {
        if (!mobile()) return resetFn.apply(this, arguments);
        return surface.stgShowConfirmModal({
          title: "Reset the Compendium?",
          body: "All discovered cards, items, and conditions will be locked again. This cannot be undone.",
          cancelLabel: "Cancel", okLabel: "Reset", danger: true,
          onConfirm: function () {
              // The game's original reset only removes the discovery list. The
              // unlock-code flag must also go, or every card remains revealed.
              try { LUNAR.api.moonshine.storage.removeItem(surface.STG_CARDS_SEEN_KEY || "stg_cards_seen"); } catch (error) {}
              try { LUNAR.api.moonshine.storage.removeItem(surface.STG_CARDS_ADMIN_KEY || "stg_cards_admin_unlock"); } catch (error) {}
              clearFilters();
              if (viewDocument.getElementById("stg-compendium") && typeof surface.stgRenderCompendium === "function") {
                surface.stgRenderCompendium();
              }
              removeNotice();
              MOONSHINE_POPUPS.show({ scope: "compendium", tone: "reset",
                title: "Compendium Reset Complete", detail: "Compendium has been locked" });
          }
        });
      };
      wrappedReset._stgMobileCompendiumResetHook = true;
      surface.stgResetCompendium = wrappedReset;
    }
    var renderFn = surface.stgRenderCompendium;
    if (typeof renderFn === "function" && !renderFn._stgMobileCompendiumHook) {
      nativeRender = renderFn;
      var wrappedRender = function () {
        if (mobile()) return render();
        return nativeRender.apply(this, arguments);
      };
      wrappedRender._stgMobileCompendiumHook = true;
      surface.stgRenderCompendium = wrappedRender;
    }
    var openFn = surface.stgOpenCompendium;
    if (typeof openFn === "function" && !openFn._stgMobileCompendiumHook) {
      nativeOpen = openFn;
      var wrappedOpen = function () {
        if (mobile()) page = "cards";
        return nativeOpen.apply(this, arguments);
      };
      wrappedOpen._stgMobileCompendiumHook = true;
      surface.stgOpenCompendium = wrappedOpen;
    }
    var closeFn = surface.stgCloseCompendium;
    if (typeof closeFn === "function" && !closeFn._stgMobileCompendiumHook) {
      nativeClose = closeFn;
      var wrappedClose = function () { closeModal(); removeNotice(); return nativeClose.apply(this, arguments); };
      wrappedClose._stgMobileCompendiumHook = true;
      surface.stgCloseCompendium = wrappedClose;
    }
  }
  function mount() {
    installHooks();
    var root = viewDocument.getElementById("stg-compendium");
    if (!root || !mobile()) return;
    if (!root.classList.contains("stg-mobile-compendium")) render();
    else syncZoom(root);
    syncZoom(viewDocument.getElementById("stg-mc-modal"));
  }
  function cleanup() {
    closeModal();
    removeNotice();
    var root = viewDocument.getElementById("stg-compendium");
    if (!root || !root.classList.contains("stg-mobile-compendium")) return;
    root.classList.remove("stg-mobile-compendium");
    root.style.zoom = "";
    if (nativeRender) nativeRender();
  }
  surface.STG_MOBILE_COMPENDIUM = { mount: mount, cleanup: cleanup, populateDeck: populateDeck, bindDeckTools: bindDeckTools };
  installHooks();
})();

})(window.MOONSHINE_WORKSPACE.window,window.MOONSHINE_WORKSPACE.document);
