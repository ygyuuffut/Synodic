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
      logic: "Logic", ally: "Ally" }[id] || "Alpha";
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
    if (scrim.hasAttribute("data-lunar-deck-change")) {
      surface.STG_MOBILE_UI.syncZoom(scrim);
      return;
    }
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
    card.replaceChildren(header, art, title, details);
    card.classList.add("stg-md-card");
    LUNAR.api.moonshine.logger.scope('MOONSHINE.cards').debug('CARD_DETAIL_MOUNT',{upgrade:upgrade});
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
    card.innerHTML = card._stgMdOriginal;
    if (card._stgMdOriginalStyle === null) card.removeAttribute("style");
    else card.setAttribute("style", card._stgMdOriginalStyle);
    card.classList.remove("stg-md-card", "stg-md-upgrade");
    scrim.classList.remove("stg-md-scrim");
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

// 035 receipts and 042 card chains share a sliding face. The native
// backdrop retains the dismissal callback for this individual inspection.
(function(){
 'use strict';
 var api=LUNAR.api.moonshine, log=api.logger.scope('MOONSHINE.cards');
 function part(parent,name,text){
   var el=document.createElement('div');
   el.dataset.deckPart=name;
   if(text!=null)el.textContent=text;
   parent.append(el);
   return el;
 }
 // 042 KB-MB-GB-Chain. The link is part of the frame, not a control.
 function chainLink(footer){
   var ns='http://www.w3.org/2000/svg',icon=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
   icon.dataset.deckPart='link';
   icon.setAttribute('aria-hidden','true');icon.setAttribute('focusable','false');
   icon.setAttribute('viewBox','0 -1 1 1');
   path.setAttribute('fill','currentColor');
   path.setAttribute('d','M0.335,-0.14C0.282,-0.14 0.236,-0.159 0.199,-0.197C0.161,-0.235 0.143,-0.281 0.143,-0.334C0.143,-0.359 0.147,-0.384 0.157,-0.407C0.167,-0.431 0.181,-0.452 0.199,-0.47L0.338,-0.609L0.399,-0.548L0.26,-0.409C0.25,-0.399 0.242,-0.388 0.236,-0.375C0.231,-0.362 0.228,-0.348 0.228,-0.334C0.228,-0.304 0.238,-0.279 0.259,-0.258C0.279,-0.238 0.305,-0.228 0.335,-0.228C0.349,-0.228 0.362,-0.23 0.375,-0.236C0.388,-0.241 0.399,-0.249 0.409,-0.259L0.549,-0.398L0.61,-0.337L0.47,-0.198C0.452,-0.179 0.431,-0.165 0.408,-0.155C0.384,-0.145 0.36,-0.14 0.335,-0.14ZM0.427,-0.366L0.366,-0.427L0.573,-0.634L0.634,-0.573L0.427,-0.366ZM0.663,-0.391L0.601,-0.452L0.741,-0.591C0.751,-0.6 0.759,-0.611 0.764,-0.624C0.769,-0.637 0.771,-0.65 0.771,-0.664C0.771,-0.694 0.761,-0.719 0.741,-0.74C0.72,-0.761 0.695,-0.771 0.665,-0.771C0.651,-0.771 0.638,-0.768 0.625,-0.763C0.612,-0.758 0.601,-0.751 0.591,-0.741L0.452,-0.601L0.391,-0.662L0.53,-0.802C0.548,-0.821 0.569,-0.835 0.593,-0.844C0.616,-0.854 0.641,-0.858 0.666,-0.858C0.719,-0.858 0.765,-0.84 0.802,-0.802C0.839,-0.765 0.858,-0.719 0.858,-0.665C0.858,-0.64 0.853,-0.615 0.844,-0.592C0.834,-0.569 0.82,-0.548 0.802,-0.53L0.663,-0.391Z');
   icon.append(path);footer.append(icon);
 }
 function page(track,item,chain){
   var data=item.face,cost=data.cost,uses=data.uses;
   var face=part(track,'face'),header=part(face,'header');
   var number=part(header,'cost',cost?cost.magnitude:0);
   number.dataset.cost=cost?cost.kind:'zero';
   number.setAttribute('aria-label','Cost '+(cost?cost.value:0));
   header.translate=false;
   part(header,'uses',uses.kind==='limited'?uses.remaining+'/'+uses.maximum:'Inf.');
   var art=part(face,'art');
   if(data.image){
     var image=document.createElement('img');
     image.alt='';image.draggable=false;
     image.addEventListener('error',function(){image.remove();},{once:true});
     var rect=art.getBoundingClientRect();
     var src=api.cards.art(data.image,rect.width,rect.height);
     if(src){image.src=src;art.append(image);}
   }
   var caption=part(face,'caption');
   part(caption,'name',data.name);
   var type=String(item.type||'');
   part(caption,'type',type.charAt(0).toUpperCase()+type.slice(1)+(item.subtype?', '+item.subtype:''));
   var copy=part(face,'copy'),rich=MOONSHINE_ACTION_COMPONENTS.rich;
   if(item.note&&!chain)rich(part(copy,'note'),item.note);
   rich(part(copy,'effect'),item.desc);
   if(chain&&item.note)rich(part(copy,'note'),item.note);
   if(item.flavor)rich(part(copy,'quote'),item.flavor);
   return face;
 }
 function mount(scrim){
   if(scrim.dataset.lunarDeckChange==='container'){
     MOONSHINE_NESTED_CARD.mount(scrim);
     return;
   }
   if(scrim.hasAttribute('data-deck-mounted'))return;
   var key=scrim.dataset.lunarSourceKey,model=api.cards.change(key);
   if(!model||!model.entries.length)return;
   var items=model.entries,n=items.length,multi=n>1;
   var chain=model.kind==='chain';
   var title=chain?'Card Chain Info':model.kind==='gain'?(multi?'New Cards Gained!':'New Card Gained!'):(multi?'Cards Lost!':'Card Lost!');
   scrim.setAttribute('data-deck-mounted','');
   scrim.setAttribute('role','dialog');scrim.setAttribute('aria-modal','true');scrim.setAttribute('aria-label',title);
   var panel=part(scrim,'panel'),bar=part(panel,'bar');
   panel.tabIndex=0;
   part(bar,'title',title);
   var counter=multi?part(bar,'index'):null;
   if(counter){counter.translate=false;counter.setAttribute('aria-live','polite');}
   var viewport=part(panel,'window'),track=part(viewport,'track');
   var footer=part(panel,'footer'),quantity=null;
   if(chain)chainLink(footer);
   else{quantity=part(footer,'quantity');quantity.translate=false;}
   var index=0,active=page(track,items[0],chain),other=null,busy;
   function update(){
     var item=items[index];
     panel.dataset.family=item.face.family;
     panel.toggleAttribute('data-ms-ally',item.face.family==='Ally');
     panel.style.setProperty('--deck-accent',MOONSHINE_CARD_THUMBNAIL.color(item.face.family));
     if(counter)counter.textContent=(index+1)+'/'+n;
     if(quantity)quantity.textContent=item.quantity?'× '+item.quantity:'';
     panel.setAttribute('aria-label',[item.face.name,quantity&&quantity.textContent,counter&&counter.textContent].filter(Boolean).join(', '));
   }
   update();
   log.debug(chain?'CARD_CHAIN_MOUNT':'DECK_CHANGE_MOUNT',{kind:model.kind,types:n});
   scrim.addEventListener('click',function(event){
     event.preventDefault();event.stopPropagation();
     if(event.target!==scrim||busy&&busy())return;
     if(api.cards.dismissPopup(key))log.info(chain?'CARD_CHAIN_DISMISS':'DECK_CHANGE_DISMISS',{key:key,index:index});
   });
   if(!multi)return;
   busy=swipe(chain?viewport:panel,chain?scrim:panel,track,{
     prepare:function(side){
       if(other)other.remove();
       other=page(track,items[(index+side+n)%n],chain);
       other.style.left=side*100+'%';
       other.inert=true;
       panel.setAttribute('data-deck-moving','');
     },
     finish:function(side){
       if(side){
         active.remove();active=other;active.inert=false;active.style.left='';
         index=(index+side+n)%n;
         update();
         if(chain&&panel.isConnected)log.debug('CARD_CHAIN_PAGE',{key:key,index:index});
       }else other.remove();
       other=null;
       panel.removeAttribute('data-deck-moving');
     }
   });
 }
 function swipe(handle,keys,track,view){
   return MOONSHINE_PAGER.bind(handle,keys,track,view).busy;
 }
 window.MOONSHINE_DECK_CHANGE=Object.freeze({mount:mount,swipe:swipe});
})();
