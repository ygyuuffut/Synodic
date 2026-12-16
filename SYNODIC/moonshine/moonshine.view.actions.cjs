/* Owned ACTIONS surface. Only semantic LUNAR snapshots/actions cross the boundary. */
(function(){'use strict';var api=LUNAR.api.moonshine,C=MOONSHINE_ACTION_COMPONENTS;
 var root,menu,model,controller,unbind,overlayObserver,rows=new Map(),signature='',structuralSignature='',preview=null,offerOverlay=null,nativePreview=false,returnFocus=null,opened=false,scene=null,expanded=null,scroll=0,followup=null;
 function stack(){if(!root)return;var main=document.getElementById('MOONSHINE-root'),detail=main&&main.querySelector('[data-lunar-control-role="cards.detailBackdrop"]');
  // Elevate the existing owned projection, without moving/copying it or hiding
  // either parent. Manual top-layer presentation leaves native dismissal in LUNAR.
  if(detail&&(opened||MOONSHINE_CARD_PANEL.active())&&typeof detail.showPopover==='function'&&!detail.matches(':popover-open')){detail.popover='manual';detail.setAttribute('role','dialog');detail.setAttribute('aria-modal','true');detail.tabIndex=0;detail.showPopover();api.logger.scope('MOONSHINE.actions').debug('CARD_DETAIL_LAYER',{key:detail.dataset.msKey});}
  var options=main&&main.querySelector('[data-story-deck-picker="alignment"]');
  if(options&&MOONSHINE_CARD_PANEL.active()&&typeof options.showPopover==='function'&&!options.matches(':popover-open')){
   options.popover='manual';options.showPopover();
   var first=options.querySelector('button:not(:disabled)');if(first)first.focus({preventScroll:true});
  }
  var selector='#MOONSHINE-card-panel,[data-ms-id="stg-mobile-tiny-info"],[data-ms-id="stg-mobile-ingame-options"],[data-ms-id="stg-confirm-modal"],[data-ms-id="stg-slot-picker"],[data-ms-id="stg-mobile-deck"],[data-ms-class~="stg-card-popup-scrim"],[data-ms-id="stg-panel"]';var above=!!(main&&Array.from(main.querySelectorAll(selector)).some(function(el){return !(el.hasAttribute('popover')&&el.matches(':popover-open'))&&el.getBoundingClientRect().width&&getComputedStyle(el).visibility!=='hidden';}));root.style.zIndex=above?'2147483645':'2147483647';var blocked=above||!!detail||!!preview||!!followup||MOONSHINE_SCAN.isOpen();
  if(offerOverlay)offerOverlay.inert=blocked;
  if(menu)menu.inert=blocked||!!offerOverlay;
 }
 function ensure(){if(root)return;root=C.element('div','actions-root');root.id='MOONSHINE-actions-root';root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('translate','yes');root.addEventListener('MOONSHINE-accordion-layout',function(){C.fitSymbols(root);});document.body.append(root);unbind=MOONSHINE_ACTION_INPUT.bind(root,handle);var main=document.getElementById('MOONSHINE-root');if(main){var modal='[role="dialog"],[data-lunar-control-role="cards.detailBackdrop"]';overlayObserver=new MutationObserver(function(records){if(records.some(function(r){return Array.from(r.addedNodes).concat(Array.from(r.removedNodes)).some(function(n){return n.nodeType===1&&(n.matches(modal)||n.querySelector(modal));});}))stack();});overlayObserver.observe(main,{childList:true,subtree:true});}}
 function dismissPreview(immediate){
  if(!preview||preview._closing&&!immediate)return;var current=preview,focus=returnFocus;returnFocus=null;
  var opacity=getComputedStyle(current).opacity;
  if(current._motion)current._motion.cancel();
  function finish(){current.remove();if(preview===current){preview=null;stack();if(focus&&focus.isConnected)focus.focus({preventScroll:true});}}
  if(immediate){finish();return;}current._closing=true;
  current._motion=MOONSHINE_ANIMATION.fade([current],opacity,0,120);current._motion.finished.then(finish);
 }
 function close(){MOONSHINE_SCAN.closeStory();followup=null;nativePreview=false;if(!opened)return;dismissPreview(true);if(offerOverlay)hideOffers(false);if(controller)expanded=controller.state.requested&&controller.state.requested.card.dataset.actionId;scroll=menu.querySelector('.MOONSHINE-actions-list').scrollTop;if(controller)controller.destroy();menu.remove();menu=null;controller=null;rows.clear();opened=false;signature='';structuralSignature='';api.timing.release('actions');var button=document.querySelector('#MOONSHINE-root [data-ms-class~="stg-story-actions"]');if(button)button.focus({preventScroll:true});}
 function offerSelected(group,offer){
  return group.completed?group.receipt?.id===offer.id:group.selected===offer.id;
 }
 function confirmDisabled(group,offers){
  var selected=offers.find(function(offer){return offer.id===group.selected;});
  return !!(group.completed||group.pending||!selected||selected.affordable===false);
 }
 function grid(row,group){
  var holder=C.element('div','upgrade-grid');holder.dataset.msComponent='scroll';holder.dataset.kind=group.kind;
  var offers=offersFor(group);row.offerIds=offers.map(function(o){return o.id;}).join('|');
  offers.forEach(function(offer){var card=C.offer(offer);C.updateOffer(card,offer,offerSelected(group,offer));holder.append(card);});
  var bar=C.element('footer','upgrade-choice-bar'),confirm=C.button(row.compact?'Confirm':'Confirm Choice',row.compact?'upgrade-store-confirm':'upgrade-confirm');confirm.dataset.intent='confirm';
  confirm.disabled=confirmDisabled(group,offers);
  if(row.compact){
   row.detail.dataset.storeState=!group.completed?'offers':group.receipt?.id==='NONE'?'skipped':'receipt';
   row.detail.setAttribute('role','dialog');row.detail.setAttribute('aria-modal','true');row.detail.setAttribute('aria-label','Upgrade');
   var heading=C.element('header','upgrade-store-heading');heading.append(C.element('h2','upgrade-store-title','Upgrade'));
   if(row.detail.dataset.storeState==='receipt')heading.append(C.completion());
   var closeButton=C.button('Close','upgrade-store-close');closeButton.dataset.intent='close';
   bar.append(closeButton,confirm);row.detail.replaceChildren(heading,holder,bar);
  }else{bar.append(confirm);row.detail.replaceChildren(holder,bar);}
  if(offerOverlay&&offerOverlay.contains(row.detail))row.detail.querySelector('.MOONSHINE-upgrade-store-close').focus({preventScroll:true});
 }
 function offersFor(group){
  if(group.completed)return group.receipt?.id==='NONE'?group.offers:[group.receipt].filter(Boolean);
  return group.offers.concat(group.kind==='shop'?[{id:'NONE',title:'NONE'}]:[]);
 }
 function itemsFor(){
  // During a scan only its own Continue is dispatchable. Native choices
  // (including the disabled launch row) belong to the previous phase.
  if(model.scan)return [{id:model.scan.id,label:'Scan',category:'scan',complete:model.scan.complete}]
   .concat(model.items.filter(function(item){return item.id===model.scan.id+':continue';}));
  var rank={alignment:-1,dialogue:0,explore:1,embark:2,continue:3};
  var upgrade=model.upgrade?[{id:'upgrade',label:model.upgrade.kind==='rest'?'Select a Card':'Upgrade',category:'upgrade',groupKind:model.upgrade.kind,complete:model.upgrade.completed}]:[];
  return upgrade.concat(model.items.map(function(item){
   // Explicit accordion choices use the same 020 rows as ordinary dialogue.
   if(item.activation==='accordion')return Object.assign({},item,{activation:null});
   if(item.category!=='alignment')return item;
   var meditate=/^Meditate\b/i.test(item.label);
   var label=meditate?(item.complete?'Meditated':'Meditate'):(item.complete?'Changed Alignment':'Change Alignment');
   return Object.assign({},item,{label:label,summary:label});
  }).sort(function(a,b){return (rank[a.category]||0)-(rank[b.category]||0);}));
 }
 function structureKey(){return JSON.stringify({scene:model.scene,group:model.upgrade&&model.upgrade.id,items:itemsFor().map(function(item){return [item.id,item.category,item.activation];})});}
 function patchGrid(row,group){
  var offers=offersFor(group);
  if(row.offerIds!==offers.map(function(o){return o.id;}).join('|')||row.compact&&group.completed!==(row.detail.dataset.storeState!=='offers')){grid(row,group);return;}
  offers.forEach(function(offer){var card=row.detail.querySelector('[data-offer-id="'+CSS.escape(offer.id)+'"]');C.updateOffer(card,offer,offerSelected(group,offer));});
  var confirm=row.detail.querySelector('[data-intent="confirm"]'),label=group.pending?'Applying…':row.compact?'Confirm':group.completed?'Upgrade Selected':'Confirm Choice';
  if(confirm._sourceLabel!==label){if(confirm.textContent!==label)confirm.textContent=label;confirm._sourceLabel=label;}
  confirm.disabled=confirmDisabled(group,offers);
 }
 function patchRows(){
  api.logger.scope('MOONSHINE.actions').debug('DOM_PATCH',{kind:'rows',count:rows.size});
  itemsFor().forEach(function(item){var row=rows.get(item.id);C.updateRow(row,item);if(item.category==='upgrade')patchGrid(row,model.upgrade);});
 }
 function build(keepShell){
  api.logger.scope('MOONSHINE.actions').debug('DOM_PATCH',{kind:'structure',scene:scene});
  var reopenOffers=offerOverlay&&model.upgrade&&offerOverlay.dataset.groupId===model.upgrade.id;
  if(offerOverlay)hideOffers(false);
  var previousTop=menu?menu.querySelector('.MOONSHINE-actions-list').scrollTop:scroll;
  if(controller)expanded=controller.state.requested&&controller.state.requested.card.dataset.actionId;
  var oldExpanded=rows.get(expanded),expandedSource=oldExpanded&&oldExpanded.source;
  if(controller)controller.destroy();var retained=keepShell&&menu,list=retained&&menu.querySelector('.MOONSHINE-actions-list'),reusable=new Map();
  function rowKey(item){return JSON.stringify([item.category,item.label,item.html,item.activation]);}
  if(retained)rows.forEach(function(row){var key=rowKey(row.source),group=reusable.get(key);if(!group){group={rows:[],index:0};reusable.set(key,group);}group.rows.push(row);});
  else{if(menu)menu.remove();menu=C.element('section','actions-panel');menu.setAttribute('role','dialog');menu.setAttribute('aria-modal','true');menu.setAttribute('aria-labelledby','MOONSHINE-actions-title');
  menu.toggleAttribute('data-ms-action-window',!model.items.some(function(item){return item.activation==='direct';}));
  var header=C.element('header','actions-head'),title=C.element('h1','actions-title','Actions');title.id='MOONSHINE-actions-title';header.append(title);
  list=C.element('div','actions-list');list.dataset.msComponent='scroll';
  var footer=C.element('footer','actions-footer'),closeButton=C.button('Close','actions-close');closeButton.dataset.intent='close';
  if(menu.hasAttribute('data-ms-action-window'))MOONSHINE_COMPONENTS.button(closeButton,{style:'translucent',size:'regular',appearance:'panel'});
  footer.append(closeButton);menu.append(header,list,footer);root.append(menu);}
  rows.clear();var items=itemsFor();if(retained&&expandedSource){var equivalent=items.find(function(item){return item.category===expandedSource.category&&item.label===expandedSource.label&&item.html===expandedSource.html;});if(equivalent)expanded=equivalent.id;}
  items.forEach(function(item,index){var group=retained&&item.category!=='upgrade'&&reusable.get(rowKey(item)),row=group&&group.rows[group.index++];if(row){row.card.dataset.actionId=item.id;C.updateRow(row,item);}else row=C.row(item);rows.set(item.id,row);if(item.category==='upgrade')grid(row,model.upgrade);if(list.children[index]!==row.card)list.insertBefore(row.card,list.children[index]||null);});
  while(list.children.length>items.length)list.lastChild.remove();
  controller=MOONSHINE_ACCORDION.controller(list);
  var current=rows.get(expanded);if(current&&current.detail){
   current.card.classList.add('MOONSHINE-action-selected');
   if(current.compact)current.toggle.setAttribute('aria-pressed','true');
   else{current.card.classList.add('MOONSHINE-action-open','MOONSHINE-action-revealed');current.toggle.setAttribute('aria-expanded','true');current.detail.inert=false;}
   controller.state.active=controller.state.requested=current;
  }
  structuralSignature=structureKey();list.scrollTop=previousTop;C.fitSymbols(menu);if(reopenOffers)showOffers(rows.get('upgrade'));stack();
 }
 function geometry(viewport){
  if(!root)return;
  var style=root.style;
  style.zoom=String(1/viewport.scale);style.width=viewport.width+'px';style.height=viewport.height+'px';
  style.top=viewport.offsetTop+'px';style.setProperty('--ms-view-height',viewport.height+'px');
 }
 function refresh(){var keepMenu=false,cardReturnFocus=null;
  if(api.mode()!=='mobile'){close();if(root){unbind();if(overlayObserver)overlayObserver.disconnect();root.remove();root=null;}model=null;scene=null;return;}
  model=api.actions.read();
  if(!model){close();scene=null;return;}
  ensure();geometry(model.viewport);
  if(followup&&followup.scope!==model.scope)close();
  var decision=scene!==model.scene&&model.scene&&model.scene.startsWith('story-choice-vision-');
  if(scene!==model.scene){if(!followup||decision)close();scene=model.scene;expanded=null;scroll=0;signature='';}
  if(nativePreview){if(api.cards.previewOpen()){var backdrop=document.querySelector('#MOONSHINE-root [data-lunar-control-role="cards.detailBackdrop"]');if(backdrop&&!backdrop.contains(document.activeElement)){backdrop.setAttribute('role','dialog');backdrop.tabIndex=0;backdrop.focus({preventScroll:true});}stack();return;}nativePreview=false;stack();if(returnFocus&&returnFocus.isConnected)returnFocus.focus({preventScroll:true});returnFocus=null;}
  if(followup){
   if(model.pendingCardReceipt){stack();return;}
   var newNarrative=model.story.hasNarrative&&(!followup.cardPanel&&model.story.paragraphId!==followup.story.paragraphId||model.story.html!==followup.story.html);
   // Pending nonempty prose must be read before acquiring the menu pause,
   // including native art entrances that have not published a text node yet.
   if(newNarrative||!followup.cardPanel&&model.story.pending&&model.story.hasNarrative||!model.items.length){close();}
   else if(model.ready&&!model.story.pending){var keepPanel=followup.cardPanel;keepMenu=!!keepPanel;cardReturnFocus=keepPanel&&followup.focus;followup=null;if(!keepPanel){if(controller)controller.destroy();controller=null;expanded=null;scroll=0;signature='';if(menu)menu.querySelector('.MOONSHINE-actions-list').scrollTop=0;}api.timing.acquire('actions');}
   else {stack();return;}
  }
  if(decision&&model.ready){showMenu();return;}
  stack();if(opened&&!model.ready){close();return;}
  if(opened){var next=JSON.stringify({items:model.items,upgrade:model.upgrade});if(next!==signature){signature=next;if(!controller||structureKey()!==structuralSignature)build(keepMenu);else patchRows();}}
  if(keepMenu&&menu&&!menu.inert){var current=rows.get(expanded),target=cardReturnFocus&&cardReturnFocus.isConnected?cardReturnFocus:current&&(current.full||current.toggle);if(target)target.focus({preventScroll:true});}
 }
 function open(){refresh();showMenu();}
 function showMenu(){if(!model||!model.ready||opened)return;opened=true;api.timing.acquire('actions');build();signature=JSON.stringify({items:model.items,upgrade:model.upgrade});menu.querySelector('button:not(:disabled)').focus({preventScroll:true});MOONSHINE_FONTS.emoji().then(function(){if(root)C.fitSymbols(root);});MOONSHINE_FONTS.sans();}
 function showPreview(offer,button){
  if(offer.thumbnail){returnFocus=button;nativePreview=!!api.actions.inspect(model.upgrade.id,offer.id);stack();return;}
  dismissPreview(true);returnFocus=button;preview=C.preview(offer);root.append(preview);stack();
  preview.focus({preventScroll:true});
  var current=preview,motion=MOONSHINE_ANIMATION.fade([current],0,1,180);
  current._motion=motion;motion.finished.then(function(){if(preview===current&&!current._closing)motion.cancel();});
 }
 function showOffers(row){
  offerOverlay=C.element('div','upgrade-store-overlay');offerOverlay.dataset.groupId=model.upgrade.id;offerOverlay.append(row.detail);
  row.detail.inert=false;root.append(offerOverlay);stack();
  row.detail.querySelector('.MOONSHINE-upgrade-store-close').focus({preventScroll:true});
 }
 function hideOffers(restore){
  var row=rows.get('upgrade');
  if(row){row.detail.inert=true;row.card.append(row.detail);}
  offerOverlay.remove();offerOverlay=null;stack();
  if(restore&&row)row.toggle.focus({preventScroll:true});
 }
 function closeTop(){if(offerOverlay)hideOffers(true);else close();}
 function handle(target,event){
  if(event.type==='keydown'){if(preview)dismissPreview();else closeTop();return;}
  if(preview){if(target===preview)dismissPreview();return;}
  var button=target&&target.closest('button');if(!button||button.disabled||button.closest('[inert]'))return;
  var intent=button.dataset.intent;
  if(intent==='close'){closeTop();return;}if(intent==='open'){open();return;}if(intent==='art'){api.action('art.view');return;}
  if(intent==='confirm'){
   var before=model.upgrade.id,result=api.actions.confirm(before);refresh();
   if(result===false){button.title='The selection is no longer available or affordable.';}
   else if(model&&model.upgrade&&model.upgrade.pending)close();
   return;
  }
  if(button.dataset.offerId){
   var group=model.upgrade,id=button.dataset.offerId,offers=offersFor(group),offer=offers.find(function(o){return o.id===id;});
   if(!offer)return;
   if(offer.thumbnail){if(!group.completed){api.actions.select(group.id,id);state();}showPreview(offer,button);return;}
   if(button.dataset.selected==='true'){if(id!=='NONE')showPreview(offer,button);return;}
   if(!group.completed){api.actions.select(group.id,id);state();}
   else button.closest('.MOONSHINE-upgrade-grid').querySelectorAll('[data-offer-id]').forEach(function(card){var entry=offers.find(function(item){return item.id===card.dataset.offerId;});C.updateOffer(card,entry,card===button);});
   return;
  }
  var card=button.closest('[data-action-id]'),row=card&&rows.get(card.dataset.actionId);if(!row)return;
  if(card.dataset.category==='scan'){
   if(!controller.ready(row)){controller.request(row);return;}
   if(MOONSHINE_SCAN.open(function(){scanState();stack();}))stack();return;
  }
  if(card.dataset.category==='upgrade'){
   if(row.compact&&controller.ready(row))showOffers(row);
   else controller.request(controller.ready(row)?null:row);
   return;
  }
  if(row.source.activation==='direct'||controller.ready(row)){
   if(row.source.disabled)return;
   var id=card.dataset.actionId;followup={scope:model.scope,story:model.story,focus:button};menu.inert=true;api.timing.release('actions');
   try{if(api.actions.execute(id)===false){followup=null;api.timing.acquire('actions');}else if(followup&&id.startsWith('story-choice-vision-'))close();else if(followup&&api.cardPanel.read())followup.cardPanel=true;refresh();}
   catch(error){followup=null;api.timing.acquire('actions');stack();throw error;}
  }
  else{
   if(row.full&&document.activeElement===button){
    var list=menu.querySelector('.MOONSHINE-actions-list');
    list.addEventListener('MOONSHINE-accordion-layout',function(){
     if(controller&&controller.ready(row)&&row.full.isConnected&&(document.activeElement===document.body||document.activeElement===button))row.full.focus({preventScroll:true});
    },{once:true});
   }
   controller.request(row);
  }
 }
 function flags(keys){if(!opened)return;api.actions.flags(keys).forEach(function(item){var row=rows.get(item.id);if(row&&row.source)C.updateRow(row,Object.assign({},row.source,{disabled:item.disabled}));});}
 function scanState(){if(!model)return;var value=api.scan.read();if(!value){if(model.scan)refresh();return;}model.scan=value;var row=rows.get(value.id);if(row)C.updateRow(row,Object.assign({},row.source,{complete:value.complete}));var id=value.id+':continue',next=model.items.find(function(item){return item.id===id;});if(next){next.disabled=!value.canContinue;row=rows.get(id);if(row)C.updateRow(row,Object.assign({},row.source,{disabled:next.disabled}));}}
 function state(){if(!model||!model.upgrade||!root)return;var group=api.actions.state(model.upgrade.id);if(!group)return;model.upgrade=group;if(opened){var row=rows.get('upgrade');if(row)patchGrid(row,group);}signature=JSON.stringify({items:model.items,upgrade:model.upgrade});}
window.addEventListener('resize',function(){refresh();if(root)C.fitSymbols(root);});window.addEventListener('stg-display-config-change',refresh);
 if(window.visualViewport){
  function reshape(){if(opened)geometry(api.display.viewport());}
  visualViewport.addEventListener('resize',reshape);visualViewport.addEventListener('scroll',reshape);
 }
 LUNAR.api.moonshine.fonts.subscribe(function(value){if(!["emoji"].includes(value.role))return;if(root)C.fitSymbols(root);});
 window.MOONSHINE_ACTIONS={open:open,close:close,refresh:refresh,state:state,flags:flags,scanState:scanState};
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',refresh,{once:true});else refresh();
})();
