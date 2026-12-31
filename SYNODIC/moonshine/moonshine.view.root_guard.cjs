/* UI-only presentation coordinator. Target preparation never destroys old UI. */
(function(){'use strict';var api=LUNAR.api.moonshine,log=api.logger.scope('MOONSHINE.transition'),shield=null,pending=null,opaque=null,serial=0,motion=null,reduced=matchMedia('(prefers-reduced-motion:reduce)');
 var timing=api.transitions.timing,outgoing=null;
 // Keep the outgoing prompt painted while the native destination is
 // preparing. Release its pause and input independently of its pixels.
 function retire(){if(outgoing)outgoing.remove();outgoing=null;}
 function retain(element){
  if(!pending||!status().holding)return false;
  // The same entry notice can originate from the initial upgrade
  // screen. Keep both halves of the fade after retiring its pixels.
  pending.entryPrompt=true;
  retire();outgoing=element;outgoing.inert=true;
  return true;
 }
 function duration(ms){
  var value=pending.value;
  var entry=/^(Lab|MapScreen|StomachMap)$/.test(value.from)&&
   /^(Blessing|BodyExploration|EncounterEvent|Upgrade|RestSite|StomachFate|Event)$/.test(value.to);
  return ms&&(entry||pending.entryPrompt)?Math.max(ms,timing.backgroundCrossfadeMs):ms;
 }
 function clock(fn,ms){var timer;api.timing.ui(function(){timer=setTimeout(fn,ms);});return timer;}
 function delay(ms){return new Promise(function(resolve){clock(resolve,Math.max(0,ms));});}
 function build(){if(shield)return;shield=document.createElement('section');shield.id='MOONSHINE-root-guard';shield.setAttribute('data-MOONSHINE-owned','');shield.setAttribute('translate','no');shield.setAttribute('role','status');shield.setAttribute('aria-label','Changing scene');shield.hidden=true;shield.setAttribute('popover','manual');document.body.append(shield);}
 function geometry(){if(!shield)return;var v=api.display.viewport();shield.style.zoom=String(1/(v.scale||1));shield.style.width=v.width+'px';shield.style.height=v.height+'px';shield.style.top=(v.offsetTop||0)+'px';}
 function status(){return Object.freeze({phase:pending?pending.phase:'idle',holding:!!pending&&pending.phase!=='committing'&&pending.phase!=='revealing',loading:!!pending&&pending.loading,id:pending?pending.value.id:0});}
 function refreshMode(){if(window.MOONSHINE_PRESENTATION)MOONSHINE_PRESENTATION.refresh();}
 function begin(value){if(pending&&pending.value.id===value.id)return;if(pending)clearTimeout(pending.timer);var currentOpacity=shield&&!shield.hidden?Number(getComputedStyle(shield).opacity):0;if(motion){motion.cancel();motion=null;if(shield)shield.style.opacity=String(currentOpacity);}var wasOpaque=shield&&!shield.hidden&&shield.dataset.committed==='true'&&currentOpacity===1;var generation=++serial;pending={value:value,phase:'preparing',started:performance.now(),loading:false,ready:false,generation:generation,timer:null};opaque=wasOpaque?Promise.resolve():null;MOONSHINE_SCENE_TRANSITION.capture(value);
  pending.timer=clock(function(){if(!pending||pending.generation!==generation||pending.ready||opaque)return;pending.loading=true;pending.shown=performance.now();MOONSHINE_SCENE_TRANSITION.show(value);log.info('TRANSITION_LOADING_REVEALED',{id:value.id,elapsed:Math.round(performance.now()-pending.started)});refreshMode();},timing.decisionMs);refreshMode();
 }
 async function fade(from,to,ms,generation){if(reduced.matches||!shield.animate){shield.style.opacity=String(to);return;}var current=shield.animate([{opacity:from},{opacity:to}],{duration:ms,easing:'linear',fill:'forwards'});motion=current;await current.finished.catch(function(){});if(!pending||pending.generation!==generation)return;shield.style.opacity=String(to);current.cancel();if(motion===current)motion=null;}
 function cover(value){if(api.recovery.status().phase==='RECOVERY_ACTIVE')return Promise.resolve();if(opaque)return opaque;if(!pending)begin(value||{id:++serial,to:'presentation'});build();var generation=pending.generation;var from=shield.hidden?0:Number(getComputedStyle(shield).opacity);shield.hidden=false;geometry();shield.style.opacity=String(from);if(shield.showPopover&&!shield.matches(':popover-open'))shield.showPopover();MOONSHINE_POPUPS.aboveCurtain();log.info('TRANSITION_SHIELD_ON',{id:pending.value.id,to:pending.value.to});opaque=(async function(){await fade(from,1,duration(timing.fadeToBlackMs),generation);if(!pending||pending.generation!==generation)return;await new Promise(function(resolve){api.timing.ui(function(){requestAnimationFrame(function(){requestAnimationFrame(resolve);});});});if(!pending||pending.generation!==generation)return;geometry();var box=shield.getBoundingClientRect(),paint=getComputedStyle(shield);if(paint.visibility!=='visible'||paint.display==='none'||Number(paint.opacity)!==1||box.left>0||box.top>0||box.right<innerWidth-1||box.bottom<innerHeight-1){var error=new Error('Transition curtain does not cover viewport');log.error('ROOT_TRANSITION_GAP',error,{id:pending.value.id});throw error;}shield.dataset.committed='true';retire();log.info('TRANSITION_CURTAIN_OPAQUE',{id:pending.value.id});log.info('TRANSITION_SHIELD_COMMITTED',{id:pending.value.id});})();return opaque;}
 async function reveal(value){if(!pending||!opaque)return;var generation=pending.generation;await opaque;if(!pending||pending.generation!==generation)return;pending.phase='revealing';refreshMode();log.info('TRANSITION_REVEAL_BEGIN',{id:value.id});await fade(1,0,duration(timing.fadeFromBlackMs),generation);if(!pending||pending.generation!==generation)return;if(shield.hidePopover&&shield.matches(':popover-open'))shield.hidePopover();shield.hidden=true;delete shield.dataset.committed;clearTimeout(pending.timer);pending=null;opaque=null;log.info('TRANSITION_COMPLETE',{id:value.id});}
 async function finish(value,commit){if(api.recovery.status().phase==='RECOVERY_ACTIVE')return;if(!pending||pending.value.id!==value.id)begin(value);var generation=pending.generation;pending.ready=true;clearTimeout(pending.timer);log.info(value.phase==='failed'?'TRANSITION_RECOVERY_PRESENTED':'TRANSITION_TARGET_READY',{id:value.id,elapsed:Math.round(performance.now()-pending.started)});if(!pending.loading)log.info('TRANSITION_FAST_PATH',{id:value.id});else await delay(timing.minLoadingMs-(performance.now()-pending.shown));if(!pending||pending.generation!==generation)return;await cover(value);if(!pending||pending.generation!==generation)return;MOONSHINE_SCENE_TRANSITION.stop();pending.phase='committing';if(commit)await commit();if(!pending||pending.generation!==generation)return;log.info('TRANSITION_COMMIT',{id:value.id,to:value.to});refreshMode();await reveal(value);}
 window.addEventListener('resize',geometry);if(window.visualViewport)visualViewport.addEventListener('resize',geometry);
 api.transitions.onCover(cover);api.transitions.subscribe(function(value){if(value.kind==='scene'&&value.phase==='preparing')begin(value);else if(value.kind!=='scene')retire();});
 window.MOONSHINE_ROOT_GUARD=Object.freeze({retain:retain,cover:cover,reveal:reveal,finish:finish,status:status,timing:timing,holding:function(){return status().holding;},committed:function(){return opaque||Promise.resolve();},active:function(){return !!shield&&!shield.hidden;}});
})();
