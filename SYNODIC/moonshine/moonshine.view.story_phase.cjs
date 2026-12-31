/* 020. Presentation owns visibility, STG owns playback and progression.
   Keep both buffers at the same fit anchor throughout the exchange. */
(function(){
 'use strict';
 var api=LUNAR.api.moonshine,owner='story-cutaway',wanted=false,shown=false;
 var chrome=null,exchange=null,fade=null,generation=0,camera=null,signature='';
 function blocked(phase){
  return shown!==!!(phase||api.story.presentation()).cutaway;
 }
 function project(plate,phase){
  var cue=plate&&phase.camera;
  // Keep the full sharp still in its safe area. An outgoing push-in is
  // transient, whereas a held close-up would crop it for the entire beat.
  if(cue&&api.media.storyDisplay().fit==='contain'){
   cue=cue.detail?null:Object.assign({},cue,{origin:'50% var(--ms-story-fit-y,50%)'});
  }
  var key=cue?JSON.stringify(cue):'';
  if(camera&&camera.effect.target===plate&&signature===key)return;
  var prior=camera&&camera.effect.target===plate&&cue?getComputedStyle(plate).transform:'none';
  if(camera){camera.cancel();camera=null;}
  signature=key;
  if(!cue||!plate.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  api.timing.ui(function(){
   camera=plate.animate([{transform:prior,transformOrigin:cue.origin},{transform:cue.transform,transformOrigin:cue.origin}],
    {duration:cue.duration,easing:cue.easing,fill:'forwards'});
  });
 }
 async function blend(node,target,duration,id){
  var job=fade=MOONSHINE_ANIMATION.fade([node],null,target,duration);
  await job.finished;
  if(id!==generation)return false;
  node.style.opacity=String(target);job.cancel();fade=null;return true;
 }
 function cancel(C){
  generation++;
  if(!fade)return;
  C.story.style.opacity=getComputedStyle(C.story).opacity;
  fade.cancel();fade=null;
 }
 async function reveal(C,id){
  if(await blend(C.story,1,150,id))C.story.style.removeProperty('opacity');
 }
 // A decoded still can replace another still outside an STG cutaway.
 // Only hold chrome during the actual dissolve, never during network wait.
 function begin(request){
  if(!chrome||wanted||shown||chrome.story.hasAttribute('data-ms-suspended'))return;
  exchange=request;chrome.story.setAttribute('data-ms-exchanging','');
  cancel(chrome);
  return blend(chrome.story,0,125,generation);
 }
 function end(request){
  if(exchange!==request)return;
  exchange=null;
  if(chrome)chrome.story.removeAttribute('data-ms-exchanging');
  if(chrome&&!wanted&&!shown){cancel(chrome);reveal(chrome,generation);MOONSHINE_PROSE_ANIMATION.visibility();}
 }
 async function change(C,enter,direct,id){
  if(enter){
   if(!direct&&!await blend(C.story,0,125,id))return;
   MOONSHINE_PRESENTATION.enterCinematic(owner,{reason:owner,story:false,hud:false});
  }else C.story.style.opacity='0';
  shown=enter;C.root.toggleAttribute('data-ms-cutaway',shown);
  MOONSHINE_STORY.backgroundRefresh();
  MOONSHINE_BACKGROUND.refresh();
  if(!enter){
   // The source player may publish the next still just after the clip ends.
   // Keep the old plate beneath it, with a bounded wait for slow assets.
   await MOONSHINE_BACKGROUND.settle();
   if(id!==generation)return;
   MOONSHINE_PRESENTATION.exitCinematic(owner);
   reveal(C,id);
  }
 }
 function sync(C,guide,phase,plate){
  chrome=guide?C:null;
  var enter=!!(guide&&phase.cutaway);
  if(!blocked(phase))project(guide?plate:null,phase);
  if(guide?enter===wanted:!wanted&&!shown&&!fade&&!exchange&&!C.story.style.opacity)return;
  wanted=enter;exchange=null;cancel(C);
  C.story.removeAttribute('data-ms-exchanging');
  if(!guide){
   MOONSHINE_PRESENTATION.exitCinematic(owner);shown=false;
   C.root.removeAttribute('data-ms-cutaway');C.story.style.removeProperty('opacity');return;
  }
  change(C,enter,enter&&phase.ending&&!plate,generation);
 }
 window.MOONSHINE_STORY_PHASE=Object.freeze({refresh:function(){MOONSHINE_STORY.state();},sync:sync,blocked:blocked,project:project,begin:begin,end:end});
})();
