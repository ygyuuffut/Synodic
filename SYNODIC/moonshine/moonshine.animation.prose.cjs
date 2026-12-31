/* Animate opacity only: translation owns its text nodes after source publication. */
(function(){'use strict';
 var api=LUNAR.api.moonshine,active=new Map(),deferredRoot=null;
 var log=api.logger.scope('MOONSHINE.story'),reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function stop(record){
  record.animations.forEach(function(a){a.cancel();});
  record.animations=[];
 }
 function cleanup(record){stop(record);active.delete(record.id);}
 function submit(record){
  if(record.submitted||api.timing.active())return;
  record.submitted=true;
  api.presented([record.id]);api.story.complete(record.id);
 }
 function update(record){
  if(!record.animations.length)return;
  var held=api.timing.active()||api.transitions.status().kind==='scene'||
   record.node.closest('[data-ms-story-held],[data-ms-exchanging],[data-ms-cutaway]');
  record.animations.forEach(function(a){
   if(held&&a.playState==='running')a.pause();
   else if(!held&&a.playState==='paused')a.play();
  });
 }
 function visibility(){active.forEach(update);}
 function reveal(node,id){
  var record={id:id,node:node,animations:[],ended:false};active.set(id,record);
  if(!reduced.matches){
   var parts=Array.from(node.querySelectorAll('[data-moonshine-paragraph]'));
   if(!parts.length)parts=[node];
   // Share Marion's cadence through the last paragraph, including long pages.
   api.timing.ui(function(){
    parts.forEach(function(part,i){
     record.animations.push(part.animate([{opacity:0},{opacity:1}],{duration:280,delay:i*240,easing:'ease-out',fill:'both'}));
    });
   });
   update(record);
   log.debug('STORY_FADE_START',{paragraph:id,count:parts.length});
  }
  Promise.all(record.animations.map(function(a){return a.finished.catch(function(){});})).then(function(){
   if(active.get(id)!==record||record.ended)return;
   record.ended=true;stop(record);
   // Static descriptions own no gameplay callback.
   if(id===null){active.delete(id);return;}
   submit(record);
  });
  return record;
 }
 function finishDescription(){
  var record=active.get(null);
  if(!record)return false;
  cleanup(record);return true;
 }
 function description(node){
  finishDescription();
  if(!node||reduced.matches)return;
  MOONSHINE_PROSE_COMPONENT.group(node);
  reveal(node,null);
 }
 function sync(root){
  deferredRoot=api.transitions.status().kind==='scene'?root:null;
  var entries=api.story.read(),ids=new Set();
  entries.forEach(function(entry){
   ids.add(entry.id);
   var node=root&&root.querySelector('[data-lunar-story-id="'+CSS.escape(entry.id)+'"]'),record=active.get(entry.id);
   if(!entry.hasNarrative&&!entry.complete){if(!deferredRoot&&!api.timing.active())api.story.complete(entry.id);return;}
   if(!node||!node.getBoundingClientRect().width)return;
   if(record&&record.node!==node){cleanup(record);record=null;}
   if(!node.translate)node.translate=true;
   if(node.lang!==(entry.language||'en'))node.lang=entry.language||'en';
   if(entry.complete){
    if(record)cleanup(record);
    api.presented([entry.id]);return;
   }
   if(!record){
    if(!deferredRoot||!reduced.matches)reveal(node,entry.id);
   }else if(record.ended)submit(record);
   else update(record);
  });
  active.forEach(function(record,id){
   if(!root||!record.node.isConnected||id!==null&&!ids.has(id))cleanup(record);
   else if(id===null)update(record);
  });
 }
 // A replacement can be published beneath a paused Actions panel. Closing
 // the panel does not necessarily dispatch a second story update.
 api.timing.subscribe(function(paused){
  visibility();
  if(!paused)active.forEach(function(record){
   if(record.ended&&!record.submitted)queueMicrotask(function(){
    if(active.get(record.id)===record)submit(record);
   });
  });
 });
 api.transitions.subscribe(function(value){
  if(value.kind==='silent'&&deferredRoot){var root=deferredRoot;deferredRoot=null;if(root.isConnected)sync(root);}
 });
 window.MOONSHINE_PROSE_ANIMATION={sync:sync,visibility:visibility,description:description,finishDescription:finishDescription,
  cleanup:function(){deferredRoot=null;active.forEach(cleanup);}};
})();
