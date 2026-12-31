/* Narrow, on-demand card reads; no deck buffer or presentation ownership. */
(function(){'use strict';var L=window.LUNAR,A=L.adapter.cards,log=L.logger.scope('LUNAR.cards');
 function entry(card,group,revealed,order){return {card:revealed?L.adapter.data.snapshot(card):null,family:group,type:card.type,
  cost:Number.isFinite(card.cost)&&!card.unplayable?card.cost:null,revealed:revealed,order:order,
  thumbnail:A.thumbnail(card,group,revealed,revealed?String((window.STG_CARD_IMAGES||{})[card.name]||'').trim():null)};}
 function catalog(){
  var admin=typeof window.stgCardsAdminUnlocked==='function'&&window.stgCardsAdminUnlocked(),seen=typeof window.stgLoadSeenCards==='function'?window.stgLoadSeenCards():{},entries=[];
  function add(card,group,popup){if(card&&card.name)entries.push(entry(popup||card,group,!!(admin||card.starter||seen[card.name]),entries.length));}
  (typeof window.stgBuildCardCatalog==='function'?window.stgBuildCardCatalog():[]).forEach(function(card){add(card,card.subtype||'Alpha');});
  var items=new Set(),allies=new Set(),worship=new Set();Object.values(window.STG_CARD_TEMPLATES||{}).forEach(function(card){if(!card||!card.name)return;
   if(card.allyGift||(window.stgCompendiumHidden&&window.stgCompendiumHidden(card.name)))return;
   if(card.subtype==='Ally'&&!allies.has(card.name)){allies.add(card.name);add(card,'Ally',Object.assign({},card,{compView:true}));}
   else if(card.type==='tool'&&!items.has(card.name)){items.add(card.name);add(card,'Item',Object.assign({},card,{subtype:card.subtype||'Item',toolUses:card.maxUses}));}
   else if(card.subtype==='Worship'&&!worship.has(card.name)){worship.add(card.name);add(card,'Worship',Object.assign({},card,{curseLevel:0}));}
  });
  (typeof window.stgBuildConditionCatalog==='function'?window.stgBuildConditionCatalog():[]).forEach(function(card){add(card,'Condition',Object.assign({},card,{type:'curse',cost:card.unplayable?null:card.cost}));});
  log.debug('CARD_CATALOG_READ',{total:entries.length,revealed:entries.filter(function(item){return item.revealed;}).length});return entries;
 }
 function deck(){var game=window._STG;if(!game)return [];
  var cards=Array.isArray(game.masterDeck)?game.masterDeck:[].concat(game.deck||[],game.discard||[],game.exhaust||[],game.hand||[]);
  return cards.map(function(card,index){return entry(card,A.family(card),true,index);});
 }
 function art(source,width,height){if(!source)return '';if(L.assets){source=L.assets.source(source);if(source===null)return '';}
  return L.adapter.images.variant(source,width,height,STG_DISPLAY_CONFIG.mobile.cardArtResolution);
 }
 // stgShowCardView renders the inspected instance first, then the linked
 // cards in native order. Preserve its computed cost, counters and printed
 // text even after the temporary catalog has been restored.
 function detailEntry(card){
   var title=card.querySelector('.card-name'),tag=card.querySelector('.card-type-tag'),effect=card.querySelector('.card-desc');
   if(!title||!title.firstChild||!tag||!tag.firstChild||!effect)return null;
   var subtype=tag.querySelector('.card-subtype'),cost=card.querySelector('.card-cost');
   var badge=card.querySelector('.stg-card-uses-badge'),quote=card.querySelector('.stg-card-popup-flavor');
   var image=card.querySelector('.card-art img');
   return A.detailEntry({
    name:title.firstChild.textContent.trim(),type:tag.firstChild.textContent.trim(),subtype:subtype?subtype.textContent:'',
    tool:card.classList.contains('card-tool'),cost:cost?Number(cost.textContent):null,
    badge:badge?badge.textContent:'',health:!!(badge&&badge.classList.contains('stg-ally-hp-badge')),
    image:image&&image.getAttribute('src'),desc:effect.innerHTML,flavor:quote?quote.innerHTML:''
   });
 }
 function linkedDetail(source){
  var primary=source.querySelector(':scope > .stg-card-popup-card-wrap > .stg-card-popup-card');
  var first=primary&&detailEntry(primary);
  if(!first)return null;
  var host={name:first.face.name,subtype:first.subtype};
  var nested=L.bridge.compendium.container(host,first);
  if(nested){
   log.debug('CARD_CONTAINER_SOURCE',{outcomes:nested.outcomes.length});
   return Object.assign({schema:1,kind:'container'},nested);
  }
  if(!(window.STG_BYTES||{})[host.name])return null;
  var children=Array.from(source.querySelectorAll('.stg-ally-gifts-row > .stg-ally-gift-card'));
  if(!children.length)return null;
  var label=source.querySelector('.stg-ally-gifts-label');
  first.note=label?label.innerHTML:'';
  var entries=[first].concat(children.map(detailEntry));
  if(entries.includes(null))return null;
  log.debug('CARD_CHAIN_SOURCE',{pages:entries.length});
  return {schema:1,kind:'chain',entries:entries};
 }
 // Reuse the native pure preview and its standard detail/armed backdrop.
 // The catalog slot is temporary; no grant, receipt or deck write occurs.
 function openPreview(card){
  var previous=window._stgCompCatalog,last=document.body.lastElementChild;
  window._stgCompCatalog=[L.adapter.data.snapshot(card)];
  try{L.bridge.pause.ui(function(){L.bridge.native.call('stgShowCardView',0);});}finally{window._stgCompCatalog=previous;}
  var popup=document.body.lastElementChild;
  return popup&&popup!==last&&popup.matches('.stg-card-popup-scrim:not(.stg-neura-choose)')?popup:null;
 }
 function inspect(card){if(!card||document.querySelector('.stg-card-popup-scrim:not(.stg-neura-choose)')||STG_DISPLAY_CONFIG.detectMode()!=='mobile'||L.assets.locked())return false;
  if(!openPreview(card))return false;
  L.bridge.port.emit(['cards']);return true;
 }
 L.bridge.cards=Object.freeze({catalog:catalog,deck:deck,art:art,linkedDetail:linkedDetail,openPreview:openPreview,inspect:inspect,previewOpen:function(){return !!document.querySelector('.stg-card-popup-scrim:not(.stg-neura-choose)');}});
})();
