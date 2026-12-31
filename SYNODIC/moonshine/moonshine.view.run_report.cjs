/* Report presentation lifetime, local backdrop/inspection and semantic input. */
(function(){'use strict';var api=LUNAR.api.moonshine,view=null,model=null,statusTimer=null,opener=null,observer=null,exporting=false,log=api.logger.scope('MOONSHINE.runreport');
 function controls(locked){
   view.content.inert=locked;
   view.continue.disabled=locked;
   if(view.save)view.save.disabled=locked||exporting;
 }
 function announce(current,message){
   clearTimeout(statusTimer);
   current.status.textContent=message;
   if(!exporting)statusTimer=setTimeout(function(){if(view===current)current.status.textContent='';},3200);
 }
 function detail(){if(!view)return;var card=document.querySelector('#MOONSHINE-root [data-lunar-control-role="cards.detailBackdrop"]');if(card){if(card.showPopover&&!card.matches(':popover-open')){card.popover='manual';card.setAttribute('role','dialog');card.setAttribute('aria-modal','true');card.tabIndex=0;card.showPopover();}controls(true);if(!card.contains(document.activeElement))card.focus({preventScroll:true});}else{controls(false);if(opener&&opener.isConnected)opener.focus({preventScroll:true});opener=null;}}
 function destroy(){clearTimeout(statusTimer);if(observer)observer.disconnect();observer=null;if(view){MOONSHINE_BACKGROUND.release(view.background);view.root.remove();log.info('RUN_REPORT_CLOSE',{id:model.id,variant:model.variant});}view=null;model=null;opener=null;exporting=false;}
 async function save(){if(exporting||!view||model.kind!=='report')return;exporting=true;var current=view,id=model.id;current.save.disabled=true;announce(current,'Saving report…');log.info('REPORT_EXPORT_START',{id:id});try{var result=await MOONSHINE_REPORT_EXPORT.capture(current,model);if(view!==current)return;var url=URL.createObjectURL(result.blob),a=document.createElement('a');a.href=url;a.download='Synodic-'+model.version+'-'+model.title.replace(/[^a-z0-9]+/gi,'-')+'.png';a.click();setTimeout(function(){URL.revokeObjectURL(url);},1000);current.status.textContent=result.missing.length?'Report saved with an unavailable background.':'Report saved.';log.info(result.missing.length?'VISUAL_CAPTURE_DEGRADED':'REPORT_EXPORT_COMPLETE',{id:id,width:result.width,height:result.height,missing:result.missing});}catch(error){if(view===current)current.status.textContent='Could not save the report. Please try again.';log.error('REPORT_EXPORT_FAILED',error,{id:id});}finally{if(view===current){exporting=false;current.save.disabled=view.content.inert;announce(current,current.status.textContent);}}}
 // Toggling the mobile message is local. The native slideshow, authored
 // copy, translations, scroll position and one-shot return stay intact.
 function toggleDetails(){
   if(!view||!view.details||view.content.inert||!api.runReport.valid(model.id))return;
   var collapsed=!view.details.hidden;
   view.details.hidden=view.heading.hidden=view.patreon.hidden=collapsed;
   view.restore.hidden=!collapsed;
   view.root.dataset.collapsed=String(collapsed);
   (collapsed?view.restore:view.continue).focus({preventScroll:true});
   log.info('END_NOTICE_DETAILS',{id:model.id,visible:!collapsed});
 }
 function click(event){
   if(!view||event.currentTarget!==view.root||view.content.inert)return;
   if(event.target===view.root&&view.details){toggleDetails();return;}
   var target=event.target.closest('[data-report-intent]');
   if(!target||target.hidden||target.disabled||!api.runReport.valid(model.id))return;
   var intent=target.dataset.reportIntent,key=target.dataset.reportKey;
   if(intent==='save'){save();return;}
   if(intent==='restore'&&target===view.restore){toggleDetails();return;}
   if(intent==='patreon'&&target===view.patreon){
     log.info('END_NOTICE_PRESS',{id:model.id,action:intent});
     api.runReport.patreon(model.id);
     return;
   }
   if(intent==='continue'){
     if(model.kind==='notice')log.info('END_NOTICE_PRESS',{id:model.id,action:intent});
     target.disabled=true;
     if(!api.runReport.proceed(model.id))target.disabled=false;
     return;
   }
   if(intent==='card'||intent==='upgrade'){
     var u=intent==='upgrade'&&model.upgrades.find(function(row){return row.key===key;});
     var opened=u?api.cards.inspect({name:u.title,type:'power',typeLabel:'Upgrade',subtype:'',cost:null,desc:u.description,flavor:u.flavor}):
       intent==='card'&&api.runReport.inspect(model.id,key);
     if(opened)opener=target;
   }
 }
 function key(event){
  if(!view||event.defaultPrevented)return;
  if(event.key==='Escape'&&view.details&&!event.repeat&&!api.cards.previewOpen()){
   event.preventDefault();toggleDetails();return;
  }
  if(event.key!=='Tab'||api.cards.previewOpen())return;
  var host=view.root,controls=Array.from(host.querySelectorAll('button:not(:disabled),a[href],[tabindex="0"]')).filter(function(n){return !n.closest('[inert],[hidden]');});
  if(!controls.length){event.preventDefault();return;}
  var first=controls[0],last=controls[controls.length-1];
  if(event.shiftKey&&(document.activeElement===first||!host.contains(document.activeElement))){event.preventDefault();last.focus();}
  else if(!event.shiftKey&&(document.activeElement===last||!host.contains(document.activeElement))){event.preventDefault();first.focus();}
 }
 document.addEventListener('keydown',key);
 function geometry(){if(!view)return;var v=api.display.viewport();view.root.style.zoom=String(1/v.scale);view.root.style.width=v.width+'px';view.root.style.height=v.height+'px';view.root.style.top=v.offsetTop+'px';}
 function refresh(){var next=api.mode()==='mobile'?api.runReport.read():null;if(!next){if(view)destroy();return;}if(!view||model.id!==next.id){var successor=MOONSHINE_REPORT_COMPONENTS.create(next);if(next.kind==='notice')MOONSHINE_BACKGROUND.carry(view?view.background:document.getElementById('MOONSHINE-story-choice-background'),successor.background);destroy();MOONSHINE_ACTIONS.close();model=next;view=successor;view.root.addEventListener('click',click);var main=document.getElementById('MOONSHINE-root');main.append(view.root);if(main){observer=new MutationObserver(function(records){if(records.some(function(r){return [...r.addedNodes,...r.removedNodes].some(function(n){return n.nodeType===1&&(n.matches('[data-lunar-control-role="cards.detailBackdrop"]')||n.querySelector('[data-lunar-control-role="cards.detailBackdrop"]'));});}))detail();});observer.observe(main,{subtree:true,childList:true});}view.continue.focus({preventScroll:true});if(next.kind==='report')api.fonts.load('menu');api.fonts.load('mono');api.fonts.load('ui');api.fonts.load('emoji');log.info(next.kind==='report'?'RUN_REPORT_OPEN':'END_NOTICE_OPEN',{id:next.id,variant:next.variant});}
  geometry();model=next;var bg=next.background;MOONSHINE_BACKGROUND.patch(view.background,'position:absolute;inset:0;background-color:'+bg.color+';background-size:cover;background-position:center;background-repeat:no-repeat;',bg);MOONSHINE_PRESENTATION.refresh();
 }
 window.MOONSHINE_RUN_REPORT=Object.freeze({refresh:refresh,destroy:destroy,geometry:geometry,active:function(){return !!view;}});
})();
