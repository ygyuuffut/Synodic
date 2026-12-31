/* Owned deck/alignment selection, nested standard detail, pause and focus. */
(function(){'use strict';var api=LUNAR.api.moonshine,v=null,hand=null,model=null,preview=false,focus=null,log=api.logger.scope('MOONSHINE.cards');
 // 034 / 038 / 040. Selection and disposal are provisional until one explicit submit.
 function cleanser(panel,data){
  var active=null,flight=null,closed=false;
  function keys(){return Array.from(panel.bin.querySelectorAll('[data-card-panel-card]'),function(el){return el.dataset.cardPanelCard;});}
  function sync(){
   var count=keys().length;
   panel.count.textContent=count+'/'+data.required;
   panel.confirm.disabled=!!flight||count!==data.required||api.assets.locked();
   panel.track.querySelectorAll('button').forEach(function(b){b.disabled=count>=data.required;});
  }
  function clear(){
   if(active)active.setAttribute('aria-pressed','false');
   active=null;
  }
  function show(card){
   var row=card.parentNode.parentNode,x=card.offsetLeft;
   if(x<row.scrollLeft+8)row.scrollLeft=x-12;
   else if(x+card.offsetWidth+8>row.scrollLeft+row.clientWidth)row.scrollLeft=x+card.offsetWidth+12-row.clientWidth;
  }
  function choose(key){
   if(flight)return;
   var card=Array.from(panel.root.querySelectorAll('[data-card-panel-card]')).find(function(el){return el.dataset.cardPanelCard===key;});
   if(!card||card.disabled)return;
   if(active!==card){
    clear();active=card;card.setAttribute('aria-pressed','true');show(card);return;
   }
   var from=card.parentNode,to=from===panel.track?panel.bin:panel.track;
   var start=card.getBoundingClientRect(),box=panel.root.getBoundingClientRect();
   // Keep a gap in the source rail until arrival. Move the original card in
   // the panel's coordinate system so neither scrolling row clips its flight.
   var gap=document.createElement('span');
   gap.className='MOONSHINE-cleanse-gap';card.replaceWith(gap);
   var dest=document.createElement('span');dest.className=gap.className;
   // Measure the real tail, even offscreen. Returning a card must never
   // move the deck to that tail, either explicitly or by focusing it.
   to.append(dest);
   var end=dest.getBoundingClientRect(),scale=box.width/panel.root.offsetWidth;
   panel.root.append(card);card.classList.add('MOONSHINE-cleanse-flight');
   function position(r){return 'translate('+((r.left-box.left)/scale-panel.root.clientLeft)+'px,'+((r.top-box.top)/scale-panel.root.clientTop)+'px)';}
   var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
   flight=card.animate([{transform:position(start)},{transform:position(end)}],{
    duration:reduce?0:340,easing:'cubic-bezier(.22,.68,.2,1)',fill:'both'});
   panel.root.setAttribute('aria-busy','true');panel.confirm.disabled=true;
   function settle(){
    if(closed)return;
    gap.remove();flight=null;panel.root.removeAttribute('aria-busy');
    sync();
    var target=card;
    if(to===panel.track){
     target=panel.bin.querySelector('button')||Array.from(panel.track.children).find(function(b){
      return b.offsetLeft>=panel.track.parentElement.scrollLeft;
     })||card;
    }
    target.focus({preventScroll:true});
    log.debug(data.kind==='grille'?'GRILLE_MOVED':data.kind==='tune'?'TUNE_MOVED':'CLEANSE_MOVED',{id:data.id,returning:to===panel.track,count:keys().length});
   }
   flight.finished.then(function(){
    if(closed)return;
    flight.cancel();
    clear();card.classList.remove('MOONSHINE-cleanse-flight');
    dest.replaceWith(card);
    if(reduce||!gap.nextElementSibling){settle();return;}
    // Shrink only the source spacer after landing, so the rest of either
    // rail glides forward together. The spacer never counts as a card.
    flight=gap.animate([{width:'0px',marginInlineEnd:'0px'}],{
     duration:175,easing:'ease-out',fill:'both'});
    sync();
    flight.finished.then(settle,settle);
   },function(){});
  }
  data.entries.forEach(function(entry){
   var card=MOONSHINE_CARD_THUMBNAIL.create(entry.thumbnail);
   card.dataset.cardPanelCard=entry.key;card.setAttribute('aria-pressed','false');panel.track.append(card);
  });
  sync();
  return {choose:choose,selected:keys,sync:sync,clear:function(){if(!flight)clear();},
   layout:function(){if(active&&!flight)show(active);},
   destroy:function(){closed=true;if(flight)flight.cancel();}};
 }
 function buttons(){if(v&&v.bin){hand.sync();return;}if(v)v.confirm.disabled=v.leaving||model.ready===false||model.kind==='receipt'||(!hand.selected()&&model.kind!=='rewardDone')||preview||api.assets.locked();}
 // The Actions host can disappear before the queued runtime render on a fast mode change.
 // Keep only the selection key of this exact live offer, never its nodes or pause.
 var suspended=null;
 function destroy(){if(!v)return;
  suspended=model.kind==='reward'&&(api.mode()!=='mobile'||!v.overlay.isConnected)?{id:model.id,key:hand.selected()}:null;
  if(v.tools)v.tools.close();hand.destroy();v.overlay.remove();v=null;hand=null;model=null;preview=false;api.timing.release('card-panel');if(focus&&focus.isConnected)focus.focus({preventScroll:true});focus=null;}
 function geometry(mount){if(!v)return;var viewport=api.viewport();v.root.style.setProperty('--card-panel-vh',(viewport?viewport.height:innerHeight)+'px');if(!mount){MOONSHINE_CARD_THUMBNAIL.resources(v.root);hand.layout();}}
 function refresh(domains){var mobile=api.mode()==='mobile',next=mobile?api.cardPanel.read():null,main=document.getElementById('MOONSHINE-root');
  if(!main||!mobile){destroy();return;}
  var continued=MOONSHINE_CHOICE.continued(main,next);
  if(!next){
   var outgoing=v;
   if(outgoing&&outgoing.leaving&&MOONSHINE_CHOICE.handoff(main,outgoing,function(){if(v===outgoing)destroy();}))return;
   destroy();return;
  }
  if(next.pending){if(!model||model.id!==next.id)destroy();return;}
  var mount=!model||!v.overlay.isConnected||model.id!==next.id;if(mount){
  destroy();model=next;focus=document.activeElement;v=next.choice?MOONSHINE_CHOICE.create(next,continued):MOONSHINE_CARD_PANEL_COMPONENT.create(next);v.onSelection=buttons;hand=v.bin?cleanser(v,next):MOONSHINE_CARD_HAND.create(v);
  var host=document.getElementById('MOONSHINE-actions-root');if(host)host.append(v.overlay);else{v.overlay.style.position='fixed';v.overlay.style.zIndex='1100';v.overlay.style.zoom=String(1/api.display.viewport().scale);main.append(v.overlay);}
  api.timing.acquire('card-panel');geometry(true);
  if(next.alignment){
   v.tools=MOONSHINE_WORKSPACE.window.STG_MOBILE_COMPENDIUM.bindDeckTools({header:v.header,panel:v.root,readOnly:next.kind==='receipt',owner:'alignment'},next.entries,function(entries){
    hand.update(entries);v.scroll.scrollTop=0;buttons();
   });
  }else if(!v.bin)hand.update(next.entries);
  if(suspended&&suspended.id===next.id&&suspended.key)hand.select(suspended.key,buttons);
  suspended=null;
  buttons();(next.cancellable&&!v.bin?v.cancel:v.bin||next.choice||next.kind==='reward'?v.track.querySelector('button'):v.confirm).focus({preventScroll:true});log.info('CARD_PANEL_MOUNT',{id:next.id,kind:next.kind});
 }else if(domains&&domains.includes('viewport'))geometry();
  model=next;
  if(preview){var backdrop=main.querySelector('[data-lunar-control-role="cards.detailBackdrop"]');if(backdrop&&!backdrop.contains(document.activeElement)){backdrop.setAttribute('role','dialog');backdrop.tabIndex=0;backdrop.focus({preventScroll:true});}}
  if(preview&&!api.cards.previewOpen()){preview=false;v.root.inert=false;hand.focus();log.info('CARD_DETAIL_RETURN',{id:model.id});}buttons();
 }
 function activate(action,key){if(!v||v.leaving||api.assets.locked())return;if(action==='detail-close'){var backdrop=document.querySelector('#MOONSHINE-root [data-lunar-control-role="cards.detailBackdrop"]');if(backdrop)api.cards.dismissPopup(backdrop.getAttribute('data-lunar-source-key'));return;}if(preview)return;
  if(action==='deck-tool'){if(v.tools)v.tools.activate(key);return;}
  if(action==='card'&&v.bin){hand.choose(key);return;}
  if(action==='card'){
   if(hand.selected()===key){
    if(api.cardPanel.inspect(model.id,key)){preview=true;v.root.inert=true;buttons();log.info('CARD_DETAIL_OPEN',{id:model.id,card:key});}
   }else{
    if(model.choice)log.info('CHOICE_SELECT',{id:model.id,key:key});
    hand.select(key,buttons);
    if(model.kind==='reward'&&hand.selected()===key)log.info('REWARD_SELECT',{id:model.id,key:key});
   }
   return;
  }
  if(action==='confirm'||action==='cancel'){if(action==='cancel'&&!model.cancellable)return;if(action==='confirm'&&v.confirm.disabled)return;var id=model.id,chosen=model.kind==='rewardDone'?model.entries[0].key:hand.selected();
   if(model.kind==='grille')log.info(action==='confirm'?'GRILLE_CONFIRM':'GRILLE_CANCEL',{id:id,count:chosen.length});
   if(model.kind==='reward'||model.kind==='rewardDone'){
    log.info(model.kind==='reward'?'REWARD_CONFIRM_PRESS':'REWARD_CONTINUE_PRESS',{id:id,key:chosen});
   }
   if(model.choice){
    var panel=v;
    MOONSHINE_CHOICE.confirm(panel,id,chosen,function(){
     if(v!==panel)return;
     // The inert selection keeps its shield while STG runs the exit.
     api.timing.release('card-panel');
     if(!api.cardPanel.submit(id,chosen)){destroy();refresh();}
    });
    return;
   }
   destroy();var accepted=action==='confirm'?api.cardPanel.submit(id,chosen):api.cardPanel.cancel(id);if(!accepted)refresh();return;}
  hand.clear();buttons();
 }
 window.MOONSHINE_CARD_PANEL=Object.freeze({refresh:refresh,destroy:destroy,activate:activate,active:function(){return !!v;},preview:function(){return preview;}});
})();
