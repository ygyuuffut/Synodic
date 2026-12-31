/* Stable chrome controller. Content arrives through narrow semantic API. */
(function(){'use strict';var api=LUNAR.api.moonshine,C=null,source=null,scene=null,bodySignature=null,paragraph=null,background=null,backgroundSignature=null,backgroundSource=null,actions=null;
 api.media.subscribe(function(){if(C){
  MOONSHINE_STORY_HUD.syncMedia(C.profileControls);
  if(background&&source&&!source.branchId)queueMicrotask(function(){
   var phase=api.story.presentation();
   if(!MOONSHINE_STORY_PHASE.blocked(phase))MOONSHINE_STORY_PHASE.project(background,phase);
  });
 }});
 var backdropKey='stg_moonshine_story_opacity',backdropOpacity=null;
 try {
  var savedBackdrop=api.storage.getItem(backdropKey);
  if(savedBackdrop!==null&&/^\d{1,2}$/.test(savedBackdrop)&&Number(savedBackdrop)<20)backdropOpacity=Number(savedBackdrop);
 }catch(_){}
 // 006/024: brightness is relative to the player's Scene Gradient. Never
 // write that native preference when adjusting the narrative background.
 var brightnessKey='stg_moonshine_story_brightness',brightness=100;
 try{
  var saved=Number(api.storage.getItem(brightnessKey));
  if(Number.isInteger(saved)&&saved>=50&&saved<=150)brightness=saved;
 }catch(_){}
 function paintBrightness(root){
  if(!root)return;
  var offset=brightness-100;
  var veil=offset<=0?(10-offset)/100:(50-offset)/500;
  root.style.setProperty('--ms-story-veil-alpha',String(veil));
  root.style.setProperty('--ms-story-gradient-factor',String(1-Math.max(0,offset)/100));
 }
 function setBrightness(value){
  if(!Number.isInteger(value)||value<50||value>150||value===brightness)return;
  brightness=value;
  paintBrightness(C&&C.root.parentElement);
  try{
   if(value===100)api.storage.removeItem(brightnessKey);
   else api.storage.setItem(brightnessKey,String(value));
  }catch(_){}
 }
 function paintBackdrop(){
  if(!C)return;
  if(backdropOpacity===null)C.story.style.removeProperty('--ms-story-backdrop-opacity');
  else C.story.style.setProperty('--ms-story-backdrop-opacity',String(backdropOpacity/100));
 }
 function setBackdropOpacity(value){
  var next=Number.isInteger(value)&&value>=0&&value<20?value:null;
  if(next===backdropOpacity)return;
  backdropOpacity=next;
  try{if(next===null)api.storage.removeItem(backdropKey);else api.storage.setItem(backdropKey,String(next));}catch(_){}
  paintBackdrop();
 }
 function mount(root){paintBrightness(root);if(!C){C=MOONSHINE_CHROME_COMPONENT.create();paintBackdrop();root.append(C.root);MOONSHINE_PRESENTATION.attach(C);api.fonts.load('emoji');}else if(C.root.parentNode!==root)root.append(C.root);geometry();return C;}
 function geometry(){if(!C)return;var scale=api.display.viewport().scale,zoom=String(1/scale),root=C.root.parentElement;if(root&&root.style.getPropertyValue('--ms-native-scale')!==String(scale))root.style.setProperty('--ms-native-scale',String(scale));[C.hud,C.story].forEach(function(el){if(el.style.zoom!==zoom)el.style.zoom=zoom;});}
 function hud(){if(!C)return;var player=api.updates.scalars().player;Object.keys(C.values).forEach(function(k){var text=String(Math.max(0,Math.round(Number(player[k])||0))),node=C.values[k],old=node.textContent;if(old!==text){node.firstChild.nodeValue=text;if(old.length>=3||text.length>=3)MOONSHINE_GEOMETRY.mark(node,'number-width');else node.style.removeProperty('font-size');}});var state=player.maxHp>0&&player.hp>=player.maxHp?'full':player.maxHp<=0||player.hp/player.maxHp<=.2?'critical':'normal';if(C.hp.dataset.hpState!==state)C.hp.dataset.hpState=state;var label='HP '+player.hp+' of '+player.maxHp;if(C.hp.getAttribute('aria-label')!==label)C.hp.setAttribute('aria-label',label);}
 var caption=null;
 function backgroundFor(next){
  var phase=MOONSHINE_STORY_PHASE;
  if(next.available!==false&&phase.blocked())return;
  var data=next.background;
  if(data&&data.caption){
   if(!caption){caption=document.createElement('div');caption.setAttribute('data-ms-ending-caption','');C.root.prepend(caption);}
   var lines=data.captionLines;
   if(lines&&lines.length){
    var max=Math.max.apply(null,lines.map(function(line){return line.size;}))||1;
    var width=Math.max.apply(null,lines.map(function(line){return line.size/max*line.text.length;}));
    caption.style.setProperty('--ms-ending-width',Math.min(11,94/width)+'vw');
    if(caption.childElementCount!==lines.length)caption.replaceChildren();
    lines.forEach(function(line,i){
     var word=caption.children[i];
     if(!word){word=document.createElement('span');caption.append(word);}
     if(word._moonshineSourceText!==line.text){
      word._moonshineSourceText=line.text;
      word.textContent=line.text;
     }
     word.toggleAttribute('data-ms-whole-word',!!line.whole);
     word.style.color=line.color;word.style.textShadow=line.shadow||'';
     word.style.fontSize=Math.max(.56,line.size/max)+'em';
     word.toggleAttribute('data-ms-revealed',line.shown);
    });
   }else if(caption.textContent!==data.caption||caption.childElementCount)caption.textContent=data.caption;
  }else if(caption){caption.remove();caption=null;}
  backgroundSource=data&&data.image||null;if(!data){if(background){MOONSHINE_BACKGROUND.release(background);background.remove();background=null;backgroundSignature=null;}return;}
  if(!background){background=document.createElement('div');background.id='MOONSHINE-story-choice-background';background.setAttribute('aria-hidden','true');background.setAttribute('data-MOONSHINE-owned','');background.setAttribute('data-ms-in-scene-background','');C.root.prepend(background);}
  background.toggleAttribute('data-ms-vignette',!!data.vignette);
  background.toggleAttribute('data-ms-story-background',!!data.storyLayer);background.dataset.msClass=data.storyLayer?'ev-bg':'';
  var shade=background.querySelector('.MOONSHINE-story-background-shade');if(data.storyLayer&&!shade){shade=document.createElement('div');shade.className='MOONSHINE-story-background-shade';shade.dataset.msClass='ev-gradient';background.append(shade);}else if(!data.storyLayer&&shade)shade.remove();
  var key=JSON.stringify(data,function(k,v){return k==='caption'||k==='captionLines'?undefined:v;});if(key!==backgroundSignature){MOONSHINE_BACKGROUND.patch(background,'background-color:'+data.color+';',data);backgroundSignature=key;}
  phase.project(background,api.story.presentation());
 }
 function backgroundRefresh(){if(C&&source&&/^(EncounterEvent$|RestSite$|Ending:)/.test(source.sceneId)&&!source.branchId)backgroundFor({background:api.chrome.background()});}
 // Encounter and Rest use the committed plate. Pending first paint uses the
 // same resource resolver as a subsequent background replacement.
 function art(){if(!background)return '';var image=background.style.backgroundImage;return image&&image!=='none'?image:backgroundSource?api.resources.backgroundImage(backgroundSource).image:'';}
 function counter(next,key,view,label){var value=next[key],visible=!!(next.available&&value);if(view.row.hidden!==!visible)view.row.hidden=!visible;if(!visible)return;MOONSHINE_COMBAT_COMPONENT.text(view.a,value.current);MOONSHINE_COMBAT_COMPONENT.text(view.b,value.maximum);label+=' '+value.current+' of '+value.maximum;if(view.row.getAttribute('aria-label')!==label)view.row.setAttribute('aria-label',label);}
 // Canonical DTO prefix comparison, never translated DOM text. Only a strict
 // append qualifies; replacing the paragraph continues to reset to its start.
 function prose(node){return node.tag==='#text'?!!node.text.trim():/^(img|video|audio|svg|canvas)$/.test(node.tag)||(node.children||[]).some(prose);}
 function copyText(node){return node.tag==='#text'?node.text:(node.children||[]).map(copyText).join('');}
 function descriptionText(data){return data.html==null?(data.blocks||[]).map(copyText).join('').trim():data.html.trim();}
 function appendPlan(before,after,parent){
  if(!before||before.length>after.length)return null;var changed=null;
  for(var i=0;i<before.length;i++){var a=before[i],b=after[i];if(JSON.stringify(a)===JSON.stringify(b))continue;
   if(changed||a.tag!==b.tag||a.key!==b.key||JSON.stringify(a.attrs)!==JSON.stringify(b.attrs)||a.text!==b.text)return null;
   changed=appendPlan(a.children||[],b.children||[],b.key);if(!changed)return null;
  }
  var added=after.slice(before.length),first=added.find(prose);if(first)return changed?null:{parent:parent,added:added,children:after,target:first.tag==='#text'?parent:first.key};return changed;
 }
 function revealExtension(target){if(!target||!C.scroll.contains(target))return;var box=C.scroll.getBoundingClientRect(),at=target.getBoundingClientRect(),scale=box.height/C.scroll.offsetHeight||1,top=C.scroll.scrollTop+(at.top-box.top)/scale;C.scroll.scrollTop=Math.max(0,top-8);api.logger.scope('MOONSHINE.story').debug('STORY_EXTENSION_REVEALED',{scene:scene,key:target.dataset.msKey});}
 function changedParagraph(before,after,container){
  for(var i=0;i<after.length;i++){
   var old=before[i],next=after[i];
   // Empty sense rows are attached before their content is available.
   if(!prose(next))continue;
   var target=/^(?:p|div|li|blockquote|section)$/.test(next.tag)?next.key:container;
   if(!old||old.tag!==next.tag||old.key!==next.key||old.text!==next.text)return target;
   if(next.tag!=='#text'){
    var found=changedParagraph(old.children||[],next.children||[],target);
    if(found)return found;
   }
  }
  return null;
 }
 // Strip only Build 2001's styled result tokens from the presentation copy.
 // Costs, choices, dialogue, unchanged LOVE and adjacent prose remain intact.
 function omitStatisticReceipts(scroll){
  var receipt=/^(?:[+−-]\d+ HP\.|(?:Avery|Gilly|Savannah)[’']s LOVE (?:rises|falls) by \d+\.|(?:Avery|Gilly) takes \d+ damage\.)$/;
  scroll.querySelectorAll('span[style]').forEach(function(line){
   if(line.childElementCount||!line.style.color||!receipt.test(line.textContent.trim()))return;
   var before=line.previousSibling,after=line.nextSibling;
   line.remove();
   if(before&&before.nodeType===3&&!before.textContent.trim()){
    var space=before;before=space.previousSibling;space.remove();
   }
   // Wait for the last receipt on a shared line before dropping its spacer.
   if(after&&after.nodeName!=='BR')return;
   var prior=before&&before.previousSibling;
   if(prior&&prior.nodeName==='BR'&&before.nodeName==='BR'){prior.remove();before.remove();}
  });
 }
 function guided(next){return !!next.available;}
 var endingFade=null;
 function endingTransition(next){
  if(source&&next.branchId===source.branchId)return;
  if(endingFade){endingFade.cancel();endingFade=null;}
  if(!next.branchId||next.branchId.startsWith('story-choice-vision-'))return;
  var fade=endingFade=MOONSHINE_ANIMATION.fade([background,C.story],0,1,240);
  fade.finished.then(function(){if(endingFade===fade){fade.cancel();endingFade=null;}});
 }
 // Keep the previous beat painted while its plate is leaving. Read the latest
 // snapshot at commit, without replaying an action or pausing native typing.
 var pendingBeat=null;
 function waitForPlate(){
  if(pendingBeat)return;
  var beat=pendingBeat={plate:background,start:performance.now()};
  state();
  function tick(){
   if(beat!==pendingBeat)return;
   var expired=performance.now()-beat.start>=750;
   if(MOONSHINE_BACKGROUND.changing(beat.plate,expired)){requestAnimationFrame(tick);return;}
   pendingBeat=null;
   if(background===beat.plate&&background.isConnected&&!api.assets.locked()){
    refresh(true);
    // This completion runs outside the usual story dispatch.
    MOONSHINE_PROSE_ANIMATION.sync(C.root.parentElement);
   }
  }
  api.timing.ui(function(){requestAnimationFrame(tick);});
 }
 function refresh(released){
  if(!C)return;
  var next=api.chrome.story();
  backgroundFor(next);
  if(released!==true&&source&&source.available&&next.available&&scene===next.sceneId&&
     next.background&&next.background.storyLayer&&!next.branchId&&!api.story.presentation().cutaway&&
     (next.progress!==source.progress||next.paragraphId!==source.paragraphId)&&
     MOONSHINE_BACKGROUND.changing(background,false)){
   waitForPlate();return;
  }
  pendingBeat=null;
  counter(next,'hp',C.storyHp,'HP');counter(next,'love',C.love,'LOVE');
  if(!next.available&&scene===next.sceneId){refreshActions();return;}C.scroll.toggleAttribute('data-ms-story-choice',!!next.branchId);var blocks=next.blocks||[],signature=JSON.stringify({blocks:blocks,html:next.html}),changed=bodySignature!==signature;
  // Marion replaces the whole beat. A positional key may now represent
  // a different tag (e.g. a summary div in place of the first paragraph).
  // Rich branch copy has no block keys. A return to a native reply must
  // replace it, even if both beats live in the same encounter passage.
  var newBeat=next.marion&&next.paragraphId!==paragraph||source&&source.html!=null&&next.html==null;
  if(newBeat){C.scroll.replaceChildren();changed=true;}
  var append=changed&&!newBeat&&source&&scene===next.sceneId&&next.html==null&&appendPlan(source.blocks,blocks),parent=append&&(append.parent?C.scroll.querySelector('[data-ms-key="'+CSS.escape(append.parent)+'"]'):C.scroll);
  if(changed){if(next.html!=null)MOONSHINE_ACTION_COMPONENTS.rich(C.scroll,next.html);else if(parent)MOONSHINE_COMPONENTS.append(parent,append.added,append.children);else MOONSHINE_COMPONENTS.patch(C.scroll,blocks);bodySignature=signature;omitStatisticReceipts(C.scroll);C.scroll.querySelectorAll('[data-lunar-story-id]').forEach(MOONSHINE_PROSE_COMPONENT.prepare);}
  var title=next.title||'Story';
  if(!source||source.title!==next.title||source.progress!==next.progress){
   C.title.textContent=title;
   if(next.progress){
    var progress=document.createElement('span');
    progress.className='MOONSHINE-story-progress';progress.translate=false;
    progress.textContent=' - ('+next.progress+')';C.title.append(progress);
   }
  }
  C.story.toggleAttribute('data-ms-marion',!!next.marion);
  var current=C.scroll.querySelector('[data-lunar-story-id]'),id=next.branchId||next.marion&&next.paragraphId||current&&current.getAttribute('data-lunar-story-id'),same=scene===next.sceneId&&paragraph===id,target=null;
  // Some descriptions and branch pages have no typewriter entry. Compare
  // original copy only, leaving translations and sensory extensions intact.
  var replacement=false;
  if(changed){
   var copy=next.available&&!current&&descriptionText(next);
   var prior=copy&&same&&source&&descriptionText(source);
   replacement=!!copy&&(!prior||!copy.startsWith(prior)&&!append&&!next.extension);
   MOONSHINE_PROSE_ANIMATION.description(replacement?C.scroll:null);
  }
  if(!same||replacement)C.scroll.scrollTop=0;
  else if(source){
   if(next.extension&&(!source.extension||source.extension.id!==next.extension.id))target=C.scroll.querySelector('[data-ms-id="'+CSS.escape(next.extension.anchor)+'"]');
   else if(append&&append.target)target=C.scroll.querySelector('[data-ms-key="'+CSS.escape(append.target)+'"]');
   else if(changed&&guided(next)&&next.html==null&&source.blocks){
    var key=changedParagraph(source.blocks,blocks,null);
    if(key)target=C.scroll.querySelector('[data-ms-key="'+CSS.escape(key)+'"]');
   }
  }
  endingTransition(next);paragraph=id;scene=next.sceneId;source=next;refreshActions();if(target)revealExtension(target);
 }
 function direct(model){
  if(!model||model.scan||model.shell)return null;
  var items=model.items;
  // In Fate, the permanent upgrade and embark controls are not dialogue
  // branches. Only a lone answer's return is eligible for 020 Continue.
  if(source&&source.sceneId==='StomachFate'){
   if(items.length>2)return null;
   items=items.filter(function(item){return item.category!=='embark'&&item.label!=='Continue';});
   if(items.length!==1||items[0].label!=='Go back')return null;
  }else if(model.upgrade||items.length!==1)return null;
  var item=items[0];
  return item.category==='dialogue'&&(!item.activation||item.activation==='direct')&&!item.requirement?item:null;
 }
 function refreshActions(){if(!C)return;actions=source&&guided(source)?api.actions.read():null;state();}
 function controlLabel(control,label){if(control.dataset.msStoryLabel!==label){control.dataset.msStoryLabel=label;control.textContent=label;}}
 function state(){if(!C)return;var phase=api.story.presentation(),entries=api.story.read(),active=entries.find(function(e){return C.scroll.querySelector('[data-lunar-story-id="'+CSS.escape(e.id)+'"]');}),typing=!!(active&&!active.complete),held=source&&source.marion?!!source.held:!!phase.hidden&&!(source&&source.branchId);
  var guide=source&&guided(source),loading=typing||held||!!pendingBeat,single=guide&&direct(actions);
  C.story.toggleAttribute('data-ms-story-guide',!!guide);
  C.story.toggleAttribute('data-ms-story-veil',!!guide);
  C.story.toggleAttribute('data-ms-story-loading',loading);
  MOONSHINE_STORY_PHASE.sync(C,guide&&!source.branchId,phase,background);
  C.scroll.toggleAttribute('data-ms-story-held',held&&!phase.cutaway);
  MOONSHINE_PROSE_ANIMATION.visibility();
  C.story.dataset.msClass='arc-dialogue stg-story-panel'+(typing?' stg-story-loading':'');
  var glyph=typing?'⏳\uFE0E':'✓';if(C.statusGlyph.textContent!==glyph)C.statusGlyph.textContent=glyph;
  C.status.setAttribute('aria-label',typing?'Text appearing':'Text complete');
  C.profileControls.hidden=!guide;
  if(guide)MOONSHINE_STORY_HUD.updateControls(C.profileControls,loading,!!source.marion,source.skipAvailable);
  var enemy=guide&&(source.hp!=null||source.love!=null);
  C.enemyStatus.hidden=!enemy;C.enemyStatus.disabled=loading;
  C.actions.hidden=!guide&&typing;
  var hasAction=actions&&(actions.items.length||actions.scan||actions.upgrade);
  C.actions.disabled=held||!source||!source.available||source.actionsAvailable===false||!!(guide&&(loading||!hasAction||!actions.ready||single&&single.disabled));
  C.view.disabled=!source||!source.available||source.viewArtAvailable===false||!!(guide&&loading);
  var viewLabel=guide?'View CG':'VIEW CG',actionLabel=guide?(single||!hasAction&&source.actionsAvailable===false?'Continue':'Actions'):'ACTIONS';
  controlLabel(C.view,viewLabel);controlLabel(C.actions,actionLabel);
  MOONSHINE_COMPONENTS.button(C.view,guide?{size:'regular',style:'translucent',appearance:'panel'}:{size:'regular'});
  MOONSHINE_COMPONENTS.button(C.actions,guide?{size:'regular',style:'solid',appearance:'panel'}:{size:'regular'});
  if(!guide){delete C.view.dataset.msButtonAppearance;delete C.actions.dataset.msButtonAppearance;}
  if(held&&window.MOONSHINE_ACTIONS&&document.querySelector('#MOONSHINE-actions-root .MOONSHINE-actions-panel'))MOONSHINE_ACTIONS.close();
 }
 function complete(){if(!C||api.timing.active()||MOONSHINE_PRESENTATION.status().mode!=='NORMAL')return false;var entry=api.story.read().find(function(e){return !e.complete&&C.scroll.querySelector('[data-lunar-story-id="'+CSS.escape(e.id)+'"]');});if(entry)return api.story.complete(entry.id);
  if(!MOONSHINE_PROSE_ANIMATION.finishDescription())return false;
  api.logger.scope('MOONSHINE.story').debug('STORY_DESCRIPTION_REVEALED',{scene:scene});return true;}
 // Own controls precede the legacy compatibility dispatcher, without new routes.
 window.addEventListener('click',function(event){if(!C)return;var el=event.target instanceof Element&&event.target.closest('[data-ms-chrome-control]');if(el&&C.root.contains(el)){event.preventDefault();event.stopImmediatePropagation();if(el.disabled||el.closest('[inert]')||api.assets.locked())return;var intent=el.dataset.msChromeControl;el.focus({preventScroll:true});if(intent==='info'||intent==='menu')MOONSHINE_RUNTIME.rememberChromeOpener(intent);api.logger.scope('MOONSHINE.presentation').info('PLAYER_INPUT',{action:intent});
   if(intent==='actions'){
    var previous=direct(actions),current=source&&guided(source)?api.actions.read():null,item=direct(current);
    if((previous&&previous.id)!==(item&&item.id)){actions=current;state();return;}
    if(!item)MOONSHINE_ACTIONS.open();
    else if(current.ready&&!item.disabled)api.actions.execute(item.id);
   }else if(intent==='view')MOONSHINE_WORKSPACE.window.STG_MOBILE_CHROME.openArt(el);
   else if(intent==='info'){
    // A passage without a 020 panel still uses the same 023 profile.
    if(MOONSHINE_PRESENTATION.status().mode==='NORMAL')MOONSHINE_STORY_HUD.openPlayer(el);
    else MOONSHINE_WORKSPACE.window.STG_MOBILE_CHROME.openInfo(el);
   }
   else if(intent==='menu')MOONSHINE_WORKSPACE.window.STG_MOBILE_CHROME.openMenu(el);
   else if(intent==='story-scan'){MOONSHINE_SCAN.openInteractive();}
   else if(intent==='story-replay'||intent==='story-skip'||intent==='story-fit'||intent==='story-motion'||intent==='story-info'||intent==='story-menu'||intent==='story-enemy')MOONSHINE_STORY_HUD.activate(intent,el);
   return;
  }
  if(event.target instanceof Element&&event.target.closest('#MOONSHINE-root')&&!event.target.closest('button,input,[role="dialog"],.MOONSHINE-location-launcher,[data-lunar-control-role="cards.detailBackdrop"]')&&complete()){event.preventDefault();event.stopImmediatePropagation();state();}
 },true);
 window.MOONSHINE_STORY=Object.freeze({art:art,backgroundRefresh:backgroundRefresh,mount:mount,refresh:refresh,refreshActions:refreshActions,state:state,hud:hud,geometry:geometry,nodes:function(){return C;},
  brightness:function(){return brightness;},setBrightness:setBrightness,
  backdropOpacity:function(){return backdropOpacity;},setBackdropOpacity:setBackdropOpacity});
})();
