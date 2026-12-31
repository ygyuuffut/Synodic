/* Scanner input and compositor motion. Only semantic scan API touches gameplay. */
(function(){'use strict';var api=LUNAR.api.moonshine,C=MOONSHINE_SCAN_COMPONENTS,log=api.logger.scope('MOONSHINE.scan'),root=null,view=null,model=null,targets=new Map(),spawnTimer=null,freezeTimer=null,observer=null,unbind=null,onReturn=null,focus=null,inspection=null,epoch=0,ready=false,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function ui(fn){return api.timing.ui(fn);}
 function later(fn,ms){return ui(function(){return setTimeout(fn,ms);});}
 function clearTargets(){targets.forEach(function(record,key){clearTimeout(record.timer);if(record.motion)record.motion.cancel();record.node.remove();if(model)api.scan.release(model.id,key);});targets.clear();}
 function stop(){clearTimeout(spawnTimer);clearTimeout(freezeTimer);spawnTimer=freezeTimer=null;clearTargets();}
 function closeInspection(returning){
  if(!inspection)return;
  var current=inspection;
  MOONSHINE_PRESENTATION.exitCinematic('scan-inspection');
  view.scrim.style.visibility='';
  view.scrim.removeAttribute('aria-hidden');
  function complete(){
   if(inspection!==current)return;
   current.destroy();inspection=null;view.scrim.inert=false;
   log.info('SCAN_CG_CLOSED',{transaction:model.id,returning:!!returning});
   if(returning)view.inspect.focus({preventScroll:true});
  }
  if(returning)current.dismiss(complete);else complete();
 }
 function inspect(){
  if(inspection||!model)return;
  var value=model.collectionId==='compendium'?model:model.readOnly?api.collectedData.inspection(model.collectionId,model.key):api.scan.inspection(model.id);
  if(!value)return;
  var reportScrollTop=view.reports.scrollTop;
  var current=MOONSHINE_INSPECTION.create({
   image:value.image,label:'Scan background viewer',returnLabel:'Return to scanner',
   unavailable:'Image unavailable. You can return to the scanner.',
   onPresented:function(){
    if(inspection!==current)return;
    view.scrim.style.visibility='hidden';
    view.scrim.setAttribute('aria-hidden','true');
    MOONSHINE_PRESENTATION.enterCinematic('scan-inspection',{reason:'scan-inspection',hud:false,story:false});
   }
  },function(){
   view.reports.scrollTop=reportScrollTop;
   closeInspection(true);
  },function(){log.warn('SCAN_CG_IMAGE_FALLBACK',{transaction:value.id});});
  inspection=current;
  view.scrim.inert=true;
  inspection.mount(root);
  log.info('SCAN_CG_OPENED',{transaction:model.id});
 }
 function close(returning){
  if(!view)return;
  if(view.closing&&returning)return;
  closeInspection(false);
  var id=model.id,callback=onReturn,previous=focus,exiting=view;
  epoch++;stop();
  if(view.fade)view.fade.cancel();
  if(!model.readOnly)api.scan.suspend(id);
  if(observer)observer.disconnect();observer=null;
  function finish(){
   if(view!==exiting)return;
   if(view.motion)view.motion.cancel();
   if(unbind)unbind();unbind=null;
   root.remove();root=view=model=null;ready=false;onReturn=focus=null;api.timing.release('scan');
   log.info('SCAN_CLOSED',{transaction:id,returning:!!returning});
   if(returning){if(callback)callback();if(previous&&previous.isConnected)previous.focus({preventScroll:true});}
  }
  // Source retirement stays synchronous. A user dismissal owns its exit
  // until completion, including rapid Close during the opening animation.
  if(!returning||reduced.matches){finish();return;}
  view.closing=true;view.panel.inert=true;
  var prior=view.motion;
  view.motion=MOONSHINE_ANIMATION.overlay(view.scrim,view.panel,false);
  if(prior)prior.cancel();
  view.motion.finished.then(finish);
 }
 function fit(){
  if(!view||view.closing||view.page!=='scanner'||view.field.clientWidth<44||view.field.clientHeight<44)return;
  if(view.centerMap){
   view.field.scrollTo((view.field.scrollWidth-view.field.clientWidth)/2,(view.field.scrollHeight-view.field.clientHeight)/2);
   view.centerMap=false;
  }
  schedule();
 }
 function select(page){
  if(!C.select(view,page))return;
  if(view.fade)view.fade.cancel();
  var motion=MOONSHINE_ANIMATION.fade([view.title,page==='scanner'?view.scanner:view.reports],0,1,MOONSHINE_ACCORDION.fadeMs);
  view.fade=motion;motion.finished.then(function(){
   if(view&&view.fade===motion){motion.cancel();view.fade=null;}
  });
  if(page==='scanner')fit();
  else{clearTimeout(spawnTimer);spawnTimer=null;clearTargets();}
 }
 function position(){return {x:12+Math.random()*76,y:12+Math.random()*76};}
 function remove(key){var record=targets.get(key);if(!record)return;clearTimeout(record.timer);if(record.motion)record.motion.cancel();record.node.remove();targets.delete(key);if(model)api.scan.release(model.id,key);}
 function spawn(){
  if(!view||!ready||model.complete||targets.size>=model.spawn.limit||view.field.clientWidth<44||view.field.clientHeight<44)return;
  var key=api.scan.token(model.id);if(!key)return;var target=document.createElement('button');target.type='button';target.className='MOONSHINE-scan-target';target.dataset.msComponent='button';target.dataset.msVariant='scan-target';target.dataset.scanTarget=key;target.setAttribute('aria-label','Capture scan data');target.setAttribute('translate','no');target.textContent='♥\uFE0E';
  // Percent positions refer to the travel rectangle (field minus a 40px hit
  // target), so every target remains entirely within the visible scanner image.
  var p=position(),flight=document.createElement('div');flight.className='MOONSHINE-scan-flight';flight.dataset.msComponent='display';flight.style.transform='translate('+p.x+'%,'+p.y+'%)';flight.append(target);view.targets.append(flight);var lifetime=model.whack?1240+Math.random()*640:model.spawn.flight,record={node:flight,motion:null,timer:null,due:performance.now()+lifetime};targets.set(key,record);
  if(!reduced.matches)ui(function(){if(model.whack)record.motion=target.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)',offset:.15},{opacity:1,transform:'scale(1)',offset:.85},{opacity:0,transform:'scale(.6)'}],{duration:lifetime,fill:'both'});else{var points=Array.from({length:5},position);points[0]=p;record.motion=flight.animate(points.map(function(point){return {transform:'translate('+point.x+'%,'+point.y+'%)'};}),{duration:lifetime,easing:'linear',fill:'both'});}});
  record.timer=later(function(){remove(key);},lifetime);
 }
 function schedule(){if(!view||view.closing||view.page!=='scanner'||!ready||model.readOnly||model.complete||spawnTimer||freezeTimer)return;spawnTimer=later(function(){spawnTimer=null;if(!view)return;spawn();schedule();},model.spawn.minimum+Math.random()*(model.spawn.maximum-model.spawn.minimum));}
 var expecting=null;
 // A full native refresh may subsume the incremental scan invalidation.
 // Follow the source lifetime independently while waiting for the angle panel.
 api.subscribe(function(change){
  if((expecting||model&&model.interactive)&&change.domains.some(function(d){return d==='scan'||d==='scene';}))refresh();
 });
 function expectAngles(){
  clearTimeout(expecting);expecting=later(function(){expecting=null;},3000);refresh();
 }
 function openInteractive(){
  if(view||api.assets.locked()||api.mode()!=='mobile')return false;
  var value=api.scan.interactive();
  return !!value&&openValue(value,null);
 }
 function refresh(){
  if(!view){
   if(expecting&&api.scan.source()==='gillyButt'&&openInteractive()){clearTimeout(expecting);expecting=null;}
   return;
  }
  if(model.interactive){
   if(api.scan.source()!==model.key)close(false);
   return;
  }
  if(model.readOnly){if(model.collectionId==='compendium')return;if(!api.collectedData.valid(model.collectionId,model.key))close(true);return;}var next=api.scan.read();if(!next||next.id!==model.id){close(false);return;}model=next;C.patch(view,model);if(model.complete)stop();else schedule();}
 function freeze(){if(!model||model.readOnly||!api.scan.freeze(model.id))return;clearTimeout(spawnTimer);spawnTimer=null;targets.forEach(function(record){clearTimeout(record.timer);record.remaining=Math.max(0,(record.due||0)-performance.now());if(record.motion)record.motion.pause();});
  // UI alone owns the native three-second Advanced Scans presentation.
  freezeTimer=later(function(){freezeTimer=null;targets.forEach(function(record,key){if(record.motion)record.motion.play();record.due=performance.now()+(record.remaining||1000);record.timer=later(function(){remove(key);},record.remaining||1000);});schedule();},3000);refresh();}
 function openValue(value,callback){
  if(!value||view)return false;model=value;onReturn=callback;focus=document.activeElement;api.timing.acquire('scan');root=document.createElement('div');root.id='MOONSHINE-scan-root';root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('translate','yes');root.dataset.msCssLayout='true';view=C.create(model);C.patch(view,model);root.append(view.scrim);document.body.append(root);var generation=++epoch;geometry();
  unbind=MOONSHINE_SCAN_INPUT.bind(root,function(e){if(inspection||view.closing)return;if(e.type==='click'){var button=e.target.closest('button');if(!button||button.disabled)return;if(model.interactive&&(button.dataset.angle||button.dataset.region)){
   var angle=button.dataset.angle,key=button.dataset.region;
   var next=angle?api.scan.angle(model.id,angle):api.scan.part(model.id,key);
   if(next&&view){model=next;C.patch(view,next);if(angle)fit();if(key)C.describe(view,next,key);}
   else refresh();
   return;
  }
  if(button.dataset.intent==='return'){close(true);return;}if(button.dataset.intent==='freeze'){freeze();return;}if(button.dataset.intent==='inspect'){inspect();return;}if(button.dataset.intent==='scanner'||button.dataset.intent==='report'){select(button.dataset.intent);return;}var key=button.dataset.scanTarget;if(key&&model&&!model.readOnly){var result=api.scan.hit(model.id,key);remove(key);if(result){model=result;C.patch(view,model);if(model.complete)stop();}}}
  if(e.type==='keydown'){
   if(model.interactive&&e.target.dataset.angle&&['ArrowRight','ArrowLeft'].includes(e.key)){
    e.preventDefault();var tabs=Array.from(view.angles.children);
    var b=tabs[(tabs.indexOf(e.target)+(e.key==='ArrowRight'?1:-1)+tabs.length)%tabs.length];b.click();b.focus();return;
   }
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();close(true);}else if(e.key==='Tab'){var controls=Array.from(root.querySelectorAll('button:not([hidden]):not(:disabled),[tabindex="0"]')).filter(function(n){return !n.closest('[hidden]');});if(!controls.length)return;var first=controls[0],last=controls[controls.length-1];if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}}}});
  var opening=view.motion=MOONSHINE_ANIMATION.overlay(view.scrim,view.panel,true);
  opening.finished.then(function(){if(view&&view.motion===opening){opening.cancel();view.motion=null;}});
  view.panel.dataset.readOnly=String(!!model.readOnly);fit();observer=new ResizeObserver(function(){fit();});observer.observe(view.field);view.image.onload=function(){if(epoch!==generation)return;ready=true;fit();};view.image.onerror=function(){if(epoch!==generation)return;view.image.hidden=true;view.fallback.hidden=false;ready=true;fit();log.warn('SCAN_IMAGE_FALLBACK',{transaction:model.id});};if(!model.interactive)view.image.src=model.image;view.back.focus({preventScroll:true});MOONSHINE_FONTS.emoji();MOONSHINE_FONTS.sans();log.info('SCAN_OPENED',{transaction:model.id,count:model.count});return true;
 }
 function geometry(){if(!root)return;var viewport=api.display.viewport();root.style.zoom=String(1/(viewport.scale||1));root.style.width=(viewport.width||innerWidth)+'px';root.style.height=(viewport.height||innerHeight)+'px';root.style.top=(viewport.offsetTop||0)+'px';}
 window.addEventListener('resize',geometry);if(window.visualViewport){visualViewport.addEventListener('resize',geometry);visualViewport.addEventListener('scroll',geometry);}
 window.MOONSHINE_SCAN=Object.freeze({openInteractive:openInteractive,expectAngles:expectAngles,open:function(callback){return openValue(api.scan.read(),callback);},openCompendium:function(value,callback){
  if(!value||!value.readOnly||!value.complete||value.collectionId!=='compendium'||!openValue(value,callback))return false;
  root.dataset.lunarArchive='';return true;
 },openArchive:function(id,key,callback){if(view)return false;return openValue(api.collectedData.detail(id,key),callback);},close:close,closeStory:function(){if(view&&!model.readOnly)close(false);},refresh:refresh,isOpen:function(){return !!view;}});
})();
