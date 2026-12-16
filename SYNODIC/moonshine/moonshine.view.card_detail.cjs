/* MOONSHINE owned presentation; surface and viewDocument are local ports, not native globals. */
(function(surface, viewDocument){
var setTimeout=surface.setTimeout,setInterval=surface.setInterval,requestAnimationFrame=surface.requestAnimationFrame;
/* Owned portrait card detail. LUNAR supplies source data/action handles;
   this template rearranges only MOONSHINE workspace card-face nodes. */
(function () {
  "use strict";

  function mobile() {
    return viewDocument.body && viewDocument.body.classList.contains("stg-mobile-ui");
  }
  function family(card) {
    if (card.classList.contains("card-tool")) return "Item";
    if (card.classList.contains("card-curse")) return "Condition";
    var tagged = Array.from(card.classList).find(function (name) {
      return name.indexOf("card-tag-") === 0;
    });
    if (!tagged) return "Alpha";
    var id = tagged.slice("card-tag-".length).toLowerCase();
    return { chaos: "Chaos", grace: "Grace", worship: "Worship",
      harmony: "Harmony", instinct: "Instinct", balance: "Balance",
      logic: "Logic" }[id] || "Alpha";
  }
  function fitVisibleArtwork(image) {
    if (!image.isConnected || !image.naturalWidth) return;
    try {
      var canvas = viewDocument.createElement("canvas");
      canvas.width = Math.min(192, image.naturalWidth);
      canvas.height = Math.min(192, image.naturalHeight);
      var context = canvas.getContext("2d", { willReadFrequently: true });
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
      var pixels = context.getImageData(0, 0, canvas.width, canvas.height).data;
      var left = canvas.width, top = canvas.height, right = -1, bottom = -1;
      for (var y = 0; y < canvas.height; y++) {
        for (var x = 0; x < canvas.width; x++) {
          if (pixels[(y * canvas.width + x) * 4 + 3] <= 16) continue;
          left = Math.min(left, x); top = Math.min(top, y);
          right = Math.max(right, x); bottom = Math.max(bottom, y);
        }
      }
      if (right < left || bottom < top) return;
      if (left === 0 && top === 0 && right === canvas.width - 1 && bottom === canvas.height - 1) return;
      // The alpha bounds describe the source, so a viewport resize can reuse
      // them while CSS recalculates the cover crop against the new art slot.
      var width = (right - left + 1) / canvas.width;
      var height = (bottom - top + 1) / canvas.height;
      image.style.setProperty("--stg-md-visible-width", 0.99 * width);
      image.style.setProperty("--stg-md-visible-height", 0.99 * height);
      image.style.setProperty("--stg-md-image-ratio", image.naturalWidth / image.naturalHeight);
      image.style.setProperty("--stg-md-art-image-left", -(left + right + 1) / (2 * canvas.width) * 100 + "%");
      image.style.setProperty("--stg-md-art-image-top", -(top + bottom + 1) / (2 * canvas.height) * 100 + "%");
      image.classList.add("stg-md-art-trimmed");
    } catch (_error) {
      // A non-CORS image still uses the normal centered cover treatment.
    }
  }
  function loadArtwork(image, art) {
    if (!image || !image.isConnected) return;
    var original = image.src;
    var optimized = surface.STG_DISPLAY_CONFIG.wixCardDetailImageUrl(original, art.clientWidth, art.clientHeight);
    image.addEventListener("load", function () { fitVisibleArtwork(image); }, { once: true });
    image.addEventListener("error", function () { image.remove(); }, { once: true });
    image.decoding = "async";
    image.fetchPriority = "high";
    if (optimized !== original) {
      image.crossOrigin = "anonymous";
      image.src = optimized;
    } else if (image.complete && image.naturalWidth) fitVisibleArtwork(image);
  }
  // The run-report/owned-upgrade preview has a different native shell.
  // Preserve that node and the scrim's original close handler for desktop restore.
  function prepareUpgradePreview(scrim) {
    var original = scrim.querySelector(".stg-rs-boon-card");
    if (!original) return null;
    var name = original.querySelector(".stg-rs-boon-title");
    var desc = original.querySelector(".stg-rs-boon-desc");
    if (!name || !desc) return null;
    var wrap = viewDocument.createElement("div");
    wrap.className = "stg-card-popup-card-wrap";
    wrap.id = "stg-root";
    var card = viewDocument.createElement("div");
    card.className = "card card-power stg-card-popup-card";
    var heading = name.cloneNode(true), copy = desc.cloneNode(true);
    heading.className = "card-name";
    copy.className = "card-desc";
    var tag = viewDocument.createElement("div");
    tag.className = "card-type-tag";
    tag.textContent = "Upgrade";
    card.append(heading, copy, tag);
    var flavor = surface.STG_CARD_FLAVOR && surface.STG_CARD_FLAVOR[name.textContent.trim()];
    if (flavor) {
      var quote = viewDocument.createElement("div");
      quote.className = "stg-card-popup-flavor";
      quote.innerHTML = flavor;
      card.appendChild(quote);
    }
    wrap.appendChild(card);
    scrim._stgMdUpgradeOriginal = { card: original, wrap: wrap };
    original.replaceWith(wrap);
    return card;
  }
  function enhance(scrim) {
    if (!mobile()) return;
    var card = scrim.querySelector(".stg-card-popup-card") || prepareUpgradePreview(scrim);
    if (!card || card.classList.contains("stg-md-card")) return;
    var name = card.querySelector(".card-name");
    var desc = card.querySelector(".card-desc");
    var tag = card.querySelector(".card-type-tag");
    if (!name || !desc || !tag) return;
    var upgrade = /^Upgrade\b/i.test(tag.textContent.trim());

    card._stgMdOriginal = card.innerHTML;
    card._stgMdOriginalStyle = card.getAttribute("style");
    card.style.removeProperty("box-shadow");
    scrim._stgMdOriginalZoom = scrim.style.zoom;
    surface.STG_MOBILE_UI.syncZoom(scrim);
    var accent = upgrade ? "#f0db75" : MOONSHINE_CARD_THUMBNAIL.color(family(card));
    card.style.setProperty("--stg-md-accent", accent);
    var art = card.querySelector(".card-art");
    if (!art) {
      art = viewDocument.createElement("div");
      art.className = "card-art stg-md-art-placeholder";
    }
    if (upgrade) {
      art.className = "card-art stg-md-upgrade-art";
      art.replaceChildren(surface.STG_MOBILE_UPGRADES.cardSymbolForTitle(name.textContent));
    }
    var image = art.querySelector("img");
    var header = viewDocument.createElement("div");
    header.className = "stg-md-header";
    if (upgrade) {
      var badge = MOONSHINE_SYMBOLS.outlined("build_circle");
      badge.classList.add("stg-md-upgrade-badge");
      header.appendChild(badge);
    } else {
      var cost = card.querySelector(".card-cost") || viewDocument.createElement("span");
      var value = Number(cost.textContent.trim());
      if (!Number.isFinite(value)) value = 0;
      cost.dataset.signedCost = String(value);
      cost.setAttribute("aria-label", "Cost " + value);
      cost.setAttribute("translate", "no");
      cost.textContent = String(Math.abs(value));
      cost.className = "stg-md-cost";
      cost.classList.add(value < 0 ? "stg-md-cost--negative"
        : value === 0 ? "stg-md-cost--zero" : "stg-md-cost--positive");
      var uses = card.querySelector(".stg-card-uses-badge:not(.stg-card-curse-badge)");
      if (!uses) {
        uses = viewDocument.createElement("div");
        uses.className = "stg-md-uses stg-md-uses--unlimited";
        uses.textContent = "Inf.";
        uses.setAttribute("aria-label", "Unlimited uses");
      } else {
        uses.className = "stg-md-uses";
        uses.textContent = uses.textContent.replace(/\s+/g, "");
      }
      uses.setAttribute("translate", "no");
      header.appendChild(cost);
      header.appendChild(uses);
    }

    var title = viewDocument.createElement("div");
    title.className = "stg-md-title";
    title.appendChild(name);
    var typeLabel = tag.firstChild;
    if (typeLabel && typeLabel.nodeType === Node.TEXT_NODE) {
      var type = typeLabel.textContent.trim();
      typeLabel.textContent = type.charAt(0).toUpperCase() + type.slice(1);
    }
    var subtype = tag.querySelector(".card-subtype");
    if (subtype) subtype.textContent = ", " + subtype.textContent.replace(/^\s*[·,]\s*/, "").trim();
    if (!upgrade) title.appendChild(tag);

    var details = viewDocument.createElement("div");
    details.className = "stg-md-details";
    details.tabIndex = 0;
    details.appendChild(desc);
    var flavor = card.querySelector(".stg-card-popup-flavor");
    if (flavor) details.appendChild(flavor);
    var multiplier = card.querySelector(".stg-card-popup-mult");
    card.replaceChildren(header, art, title, details);
    // Reuse the existing quantity node as a sibling footer, outside the artwork.
    // This is initial receipt structure, not a refresh-time DOM replacement.
    if (multiplier) {
      multiplier.setAttribute("translate", "no");
      card.parentElement.appendChild(multiplier);
      card._stgMdMultiplier = multiplier;
    }
    card.classList.add("stg-md-card");
    if (scrim.classList.contains("stg-card-removed-scrim")) {
      var label = scrim.querySelector(".stg-card-popup-label");
      if (label) {
        scrim._stgMdOriginalLabel = label.textContent;
        label.textContent = label.textContent.trim().replace(/!+$/, "") + "!";
      }
    }
    if (upgrade) card.classList.add("stg-md-upgrade");
    scrim.classList.add("stg-md-scrim");
    // Owned input sends backdrop dismissal to LUNAR; the native callback
    // retains continuation ownership. Card text taps never close the popup.
    card._stgMdStopClick = function (event) { event.stopPropagation(); };
    card.addEventListener("click", card._stgMdStopClick);
    if (image) requestAnimationFrame(function () { loadArtwork(image, art); });
  }
  function restore(scrim) {
    var card = scrim.querySelector(".stg-md-card");
    if (!card) return;
    card.removeEventListener("click", card._stgMdStopClick);
    if (card._stgMdMultiplier) {
      card._stgMdMultiplier.remove();
      delete card._stgMdMultiplier;
    }
    card.innerHTML = card._stgMdOriginal;
    if (card._stgMdOriginalStyle === null) card.removeAttribute("style");
    else card.setAttribute("style", card._stgMdOriginalStyle);
    card.classList.remove("stg-md-card", "stg-md-upgrade");
    scrim.classList.remove("stg-md-scrim");
    if (scrim._stgMdOriginalLabel !== undefined) {
      var label = scrim.querySelector(".stg-card-popup-label");
      if (label) label.textContent = scrim._stgMdOriginalLabel;
      delete scrim._stgMdOriginalLabel;
    }
    scrim.style.zoom = scrim._stgMdOriginalZoom;
    if (scrim._stgMdUpgradeOriginal) {
      var original = scrim._stgMdUpgradeOriginal;
      original.wrap.replaceWith(original.card);
      delete scrim._stgMdUpgradeOriginal;
    }
  }
  function sync() {
    viewDocument.querySelectorAll(".stg-card-popup-scrim").forEach(function (scrim) {
      if (mobile()) enhance(scrim);
      else restore(scrim);
    });
  }
  function start() {
    var observer = new MutationObserver(sync);
    observer.observe(viewDocument.body, { childList: true, attributes: true,
      attributeFilter: ["class"] });
    sync();
  }
  if (viewDocument.body) start();
  else viewDocument.addEventListener("DOMContentLoaded", start, { once: true });
})();

})(window.MOONSHINE_WORKSPACE.window,window.MOONSHINE_WORKSPACE.document);
