/* Optional background delivery/decode. No functional gates or native state reads. */
(function(){'use strict';var api=LUNAR.api.moonshine,root=null,nodes=[],observer=null,pending=new Map(),decoded=new Set(),version=0,staticUrl=null;
 function cancel(){pending.forEach(function(item){clearTimeout(item.timer);item.image.onload=item.image.onerror=null;item.image.removeAttribute('src');});pending.clear();}
 function stop(){version++;cancel();if(observer)observer.disconnect();observer=null;root=null;nodes=[];decoded.clear();staticUrl=null;}
 function refresh(){var next=document.querySelector('#MOONSHINE-root [data-ms-dynamic-background]');if(next===root)return;stop();if(!next)return;root=next;var key=next.dataset.msDynamicBackground,data=api.resources.background(key);if(!data)return;nodes=Array.from(document.querySelectorAll('#MOONSHINE-root [data-ms-dynamic-background="'+key+'"]'));var generation=version;
  function apply(){nodes.forEach(function(n,i){var css='url("'+staticUrl+'")',opacity=i?'0':'1';n.dataset.msStaticBackground='true';if(n.style.backgroundImage!==css||n.style.getPropertyPriority('background-image')!=='important')n.style.setProperty('background-image',css,'important');if(n.style.opacity!==opacity||n.style.getPropertyPriority('opacity')!=='important')n.style.setProperty('opacity',opacity,'important');});}
  function fallback(reason){if(staticUrl||generation!==version)return;staticUrl=api.resources.background(key).static;cancel();apply();api.resources.backgroundDegraded(key,reason);api.logger.scope('MOONSHINE.background').warn('BACKGROUND_STATIC_FALLBACK',{key:key,reason:reason});}
  function check(){if(staticUrl){apply();return;}nodes.forEach(function(node){var match=node.style.backgroundImage.match(/url\(["']?([^"')]+)["']?\)/),url=match&&match[1];if(!url||decoded.has(url)||pending.has(url))return;var image=new Image(),item={image:image,timer:null};image.dataset.msArtRole='cg';pending.set(url,item);function finish(ok){if(generation!==version||!pending.has(url))return;clearTimeout(item.timer);image.onload=image.onerror=null;pending.delete(url);if(ok){decoded.add(url);}else fallback('delivery_decode_deadline');}image.onload=function(){image.decode().then(function(){finish(true);},function(){finish(false);});};image.onerror=function(){finish(false);};api.timing.ui(function(){item.timer=setTimeout(function(){finish(false);},data.deadlineMs);});image.src=url;});}
  observer=new MutationObserver(check);nodes.forEach(function(n){observer.observe(n,{attributes:true,attributeFilter:['style']});});if(data.preferStatic)fallback('delivery_policy');else check();
 }
 // One committed plate and one incoming buffer. Native opacity/CSS entrance
 // animations are source presentation, not owners of this visible surface.
 var plates=new WeakMap(),live=new Set(),generation=0,lifetime=0,majorId=api.transitions.status().id,log=api.logger.scope('MOONSHINE.background'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
 // The source player owns the clock, cues and completion. This muted view
 // never advances a passage and leaves the decoded still underneath on error.
 var motion=null,fullImage=false;
 function syncFit(display){
  var next=!!(display&&display.fit==='contain');
  if(next===fullImage)return;
  fullImage=next;
  live.forEach(frameSize);
 }
 // Both the committed and incoming plate reuse the same decoded still.
 // The video has no blur filter and never becomes the backdrop source.
 function fitStill(layer,enabled){
  var fit=layer.querySelector(':scope > .MOONSHINE-story-fit');
  if(!enabled||!layer.style.backgroundImage||layer.style.backgroundImage==='none'){
   if(fit)fit.remove();
   layer.removeAttribute('data-ms-story-fit');return;
  }
  if(!fit){
   fit=document.createElement('div');fit.className='MOONSHINE-story-fit';
   fit.setAttribute('data-MOONSHINE-owned','');fit.setAttribute('aria-hidden','true');
   layer.prepend(fit);
  }
  layer.toggleAttribute('data-ms-story-fit',true);
 }
 function videoCamera(v,frame){
  v.style.objectFit=fullImage?'contain':frame.fit||'cover';
  v.style.objectPosition=fullImage?'50% var(--ms-story-fit-y,50%)':frame.position||'center';
  v.style.transform=fullImage?'none':frame.transform||'';
 }
 // The source owns the alternating stills' cadence. Only render its current
 // state, including the inherited camera, without starting another clock.
 function syncAlternate(node,frame){
  if(!node)return;
  var layer=node.querySelector('[data-ms-story-alternate]');
  if(!frame||!frame.image){if(layer)layer.remove();return;}
  if(!layer){
   layer=document.createElement('div');layer.dataset.msStoryAlternate='';
   layer.setAttribute('data-MOONSHINE-owned','');layer.setAttribute('aria-hidden','true');
   layer.style.cssText='position:absolute;inset:0;pointer-events:none;background-repeat:no-repeat;opacity:0';
   node.append(layer);
  }
  if(layer.style.backgroundImage!==frame.image)api.resources.withResolved(function(){layer.style.backgroundImage=frame.image;});
  layer.style.backgroundSize=frame.size;layer.style.backgroundPosition=frame.position;
  fitStill(layer,fullImage);
  layer.style.transition=reduced.matches?'none':'opacity '+frame.fadeMs+'ms ease';
  layer.style.opacity=frame.visible?'1':'0';
 }
 // One opacity ramp over a stable surface. Give a story handoff more
 // time than the short general-purpose background blend.
 function storyFadeMs(){return api.transitions.timing.backgroundCrossfadeMs*1.8;}
 function releaseVideo(dissolve,replacing){
  if(!motion)return;
  if(motion.previous)motion.previous();
  var v=motion.video;clearTimeout(motion.hold);motion=null;
  v.onplaying=v.onerror=v.onended=null;
  if(!v.loop)v.pause();
  function discard(){v.pause();v.removeAttribute('src');v.load();v.remove();}
  if(!dissolve||!v.isConnected||!v.style.opacity||v.style.opacity==='0'){discard();return;}
  // Keep the decoded last frame while the replacement fades up.
  delete v.dataset.msStoryVideo;
  v.dataset.msOutgoingVideo='';
  if(replacing&&v.loop){
   // Only the incoming clip fades. Keep the old loop running below it until
   // first paint and blend complete, with a deadline for a stalled decode.
   var timer,done=false;
   function retire(){
    if(done)return;
    done=true;clearTimeout(timer);discard();
   }
   api.timing.ui(function(){timer=setTimeout(retire,900+storyFadeMs());});
   return retire;
  }
  var out=MOONSHINE_ANIMATION.fade([v],null,0,storyFadeMs());
  out.finished.then(function(){out.cancel();discard();});
 }
 function syncVideo(plate){
  if(window.MOONSHINE_STORY_PHASE&&MOONSHINE_STORY_PHASE.blocked())return;
  var display=api.media&&api.media.storyDisplay&&api.media.storyDisplay();
  syncFit(display);
  var node=document.querySelector('#MOONSHINE-story-choice-background[data-ms-story-background]');
  syncAlternate(node,display&&display.alternate);
  var frame=node&&api.media&&api.media.background();
  if(!frame||!frame.src){
   if(!motion)return;
   var next=plate||node&&api.chrome.background();
   if(next&&next.black){
    // The media notification can precede the background update. Commit
    // both in this task, before the outgoing video exposes its poster.
    if(!plate)MOONSHINE_STORY.backgroundRefresh();
    // An already black plate may keep the same signature across clips.
    if(motion&&motion.node===node)releaseVideo(true);
    return;
   }
   var state=node&&plates.get(node);
   if(next&&node===motion.node&&(next.changing||state&&next.image&&
      api.resources.backgroundImage(next.image).image!==state.committed)){
    // STG can stop playback before publishing the replacement. Hold the
    // last frame briefly, without blocking progression or a missing asset.
    if(!motion.video.loop)motion.video.pause();
    if(!motion.hold){
     var held=motion;
     api.timing.ui(function(){held.hold=setTimeout(function(){if(motion===held)releaseVideo(true);},900);});
    }
    return;
   }
   releaseVideo(true);return;
  }
  if(motion&&motion.node===node&&motion.playback===frame.playback&&motion.src===frame.src){
   clearTimeout(motion.hold);motion.hold=null;
   if(motion.failed)return;
   var current=motion.video;videoCamera(current,frame);
   // play() on an ended HTMLVideoElement rewinds it. The muted mirror
   // can finish before its source, including during a presentation refresh.
   if(motion.finished||current.ended)return;
   if(frame.paused)current.pause();
   else if(current.paused)current.play().catch(function(){});
   return;
  }
  var previous=releaseVideo(true,motion&&motion.node===node);
  var v=document.createElement('video');
  motion={node:node,video:v,src:frame.src,playback:frame.playback,previous:previous};
  if(!frame.loop)v.onended=function(){
   if(!motion||motion.video!==v)return;
   motion.finished=true;
   log.debug('STORY_LAST_FRAME_HELD',{playback:frame.playback});
  };
  v.setAttribute('data-MOONSHINE-owned','');
  v.setAttribute('aria-hidden','true');
  v.dataset.msStoryVideo='';
  v.muted=true;v.playsInline=true;v.loop=frame.loop;
  v.style.cssText='position:absolute;inset:0;width:100%;height:100%;opacity:0;pointer-events:none;';
  videoCamera(v,frame);
  if(!reduced.matches&&!previous)v.style.transition='opacity 180ms linear';
  v.onplaying=function(){
   if(!motion||motion.video!==v||v.dataset.msStoryVideo==='visible')return;
   v.dataset.msStoryVideo='visible';v.style.opacity='1';
   if(previous){
    var blend=MOONSHINE_ANIMATION.fade([v],0,1,storyFadeMs());
    blend.finished.then(function(){blend.cancel();previous();if(motion&&motion.video===v)motion.previous=null;});
   }
  };
  function fail(){
   if(!motion||motion.video!==v||motion.failed)return;
   if(previous)previous();
   motion.failed=true;v.remove();log.warn('STORY_VIDEO_STILL_FALLBACK');
  }
  v.onerror=fail;
  node.append(v);v.src=frame.src;
  if(frame.time>0)v.currentTime=frame.time;
  if(!frame.paused)v.play().catch(function(error){if(error.name!=='AbortError')fail();});
 }
 // STG tags a textless clip after mounting the video in the same task.
 if(api.media)api.media.subscribe(function(){queueMicrotask(syncVideo);});
 function breadcrumb(name,request,extra){log.info(name,Object.assign({generation:request.id,assetId:request.asset.assetId},extra||{}));}
 function stale(request,reason){if(request.stale)return;request.stale=true;breadcrumb('BG_TRANSITION_STALE_IGNORED',request,{reason:reason});}
 function dispose(request){if(request.swap)MOONSHINE_STORY_PHASE.end(request);clearTimeout(request.timer);request.image.onload=request.image.onerror=null;request.image.removeAttribute('src');if(request.motion){request.motion.cancel();request.motion=null;}if(request.layer){request.layer.remove();request.layer=null;}}
 function valid(state,request){return request.lifetime===lifetime&&state.request===request&&state.node.isConnected&&api.recovery.status().phase==='NORMAL';}
 function cancelPlate(state,reason){var request=state.request;if(!request)return;state.request=null;stale(request,reason);dispose(request);}
 function release(node){if(motion&&node.contains(motion.node))releaseVideo();live.forEach(function(state){if(state.node===node||node.contains(state.node)){cancelPlate(state,'detached');if(state.geometry)state.geometry.disconnect();live.delete(state);plates.delete(state.node);}});}
 // Desktop width-only camera percentages are zoom relative to cover on a
 // portrait surface. Keep each buffer's own decoded aspect ratio: a pending
 // replacement must not resize the last committed image using its dimensions.
 function camera(size,position,image){
  var zoom=/^([\d.]+)%(?: auto)?$/.exec(size);
  // Rest and Meditation author a full-viewport scrim in front of the URL.
  // The resource resolver selects only the URL. Keep the scrim on its own layer.
  var scrim=/^((?:repeating-)?(?:linear|radial|conic)-gradient\(.*\)),\s*url\(/i.exec(image);
  return {size:size||'cover',position:position||'center',zoom:zoom?Math.max(1,Number(zoom[1])/100):null,scrim:scrim?scrim[1]:''};
 }
 function applyCamera(node,view,dimensions,width,height){
  var size=view.size;
  if(view.zoom!==null){
   if(dimensions&&width&&height){
    var scale=Math.max(width/dimensions.width,height/dimensions.height)*view.zoom;
    size=dimensions.width*scale+'px '+dimensions.height*scale+'px';
   }else size='cover';
  }
  if(node.style.backgroundSize!==size)node.style.backgroundSize=size;
  if(node.style.backgroundPosition!==view.position)node.style.backgroundPosition=view.position;
  if(node.style.backgroundRepeat!=='no-repeat')node.style.backgroundRepeat='no-repeat';
 }
 function frameSize(state){
  var incoming=state.request&&state.request.layer?state.request:null;
  var scaled=state.camera.zoom!==null||incoming&&incoming.camera.zoom!==null;
  var width=scaled?state.node.clientWidth:0,height=scaled?state.node.clientHeight:0;
  applyCamera(state.node,state.camera,state.dimensions,width,height);
  state.node.toggleAttribute('data-ms-native-scrim',!!state.camera.scrim);
  if(state.node.style.getPropertyValue('--ms-native-scrim')!==state.camera.scrim){
   if(state.camera.scrim)state.node.style.setProperty('--ms-native-scrim',state.camera.scrim);
   else state.node.style.removeProperty('--ms-native-scrim');
  }
  if(incoming)applyCamera(incoming.layer,incoming.camera,incoming.dimensions,width,height);
  var fit=fullImage&&state.node.matches('#MOONSHINE-story-choice-background,[data-ms-id="blessing-bg-el"],[data-ms-id="upgrade-bg-el"],[data-ms-class~="stg-body-bg-layer"],[data-ms-class~="ev-bg"]:not(video),[data-ms-class~="rest-bg"]');
  fitStill(state.node,fit);
  if(incoming)fitStill(incoming.layer,fit);
 }
 function style(node,value,state){
  var desired=document.createElement('div').style;api.resources.withResolved(function(){desired.cssText=value;});
  // Stable host applies its filter/dimming once to both buffers. Only the
  // incoming child animates; native opacity/transition cannot expose old art.
  api.resources.withResolved(function(){desired.backgroundImage=state.committed;});
  desired.setProperty('opacity','1','important');desired.setProperty('transition','none','important');
  api.resources.withResolved(function(){node.setAttribute('style',desired.cssText);});
  frameSize(state);
 }
 // The catalog inserts a replacement before releasing its predecessor.
 // A dialogue repaint (e.g. Arc) can recreate the entire sibling list.
 // Reuse only the committed still in this slot, never its request or motion.
 function retainedStill(node,asset){
  if(!asset.url||!node.hasAttribute('data-ms-background-frame')||
     !node.matches('[data-ms-class~="blessing-bg"],[data-ms-class~="ev-bg"],[data-ms-class~="rest-bg"]')||
     api.transitions.status().kind!=='silent')return null;
  for(var old of live){
   if(old.node.parentElement===node.parentElement&&old.node.dataset.msId===node.dataset.msId&&
      old.node.dataset.msClass===node.dataset.msClass&&old.committed===asset.image)return old;
  }
  return null;
 }
 function patch(node,value,frame){
  var story=node.id==='MOONSHINE-story-choice-background';
  var cut=story&&frame&&frame.black&&motion&&motion.node===node;
  if(story)syncVideo(frame);
  var desired=document.createElement('div').style;api.resources.withResolved(function(){desired.cssText=value;});
  if(frame&&frame.secondary){node.setAttribute('style',value);node.style.setProperty('display','none','important');return;}
  if(frame){api.resources.withResolved(function(){desired.backgroundImage=frame.image;});if(frame.size)desired.backgroundSize=frame.size;if(frame.position)desired.backgroundPosition=frame.position;}
  var asset=api.resources.backgroundImage(desired.backgroundImage),state=plates.get(node),view=camera(desired.backgroundSize,desired.backgroundPosition,desired.backgroundImage);
  if(!state){
   var retained=retainedStill(node,asset);
   state={node:node,committed:retained?retained.committed:node.style.backgroundImage||'none',
    target:null,request:null,dimensions:retained&&retained.dimensions,camera:view};
   plates.set(node,state);live.add(state);
   if(window.ResizeObserver){state.geometry=new ResizeObserver(function(){frameSize(state);});state.geometry.observe(node);}
  }
  if(story&&frame){
   state.changing=frame.changing;
   node.toggleAttribute('data-ms-black-plate',!!frame.black);
   if(cut){
    cancelPlate(state,'clip-black');
    state.target=asset;state.committed=asset.image;state.dimensions=null;
    log.info('STORY_BLACK_COMMIT',{fit:fullImage});
   }
  }
  if(state.committed===asset.image||state.committed==='none')state.camera=view;
  if(state.request&&state.request.asset.image===asset.image)state.request.camera=view;
  state.value=desired.cssText;state.retry=false;style(node,state.value,state);
  // A dirty subtree or profile refresh cannot restart an unchanged request.
  if(state.target&&state.target.image===asset.image)return;
  cancelPlate(state,'superseded');state.target=asset;
  if(state.committed===asset.image)return;
  var image=new Image();image.dataset.msArtRole='cg';var request={id:++generation,lifetime:lifetime,asset:asset,image:image,camera:view,timer:null,layer:null,motion:null,stale:false};state.request=request;
  breadcrumb('BG_TRANSITION_REQUEST',request);
  function current(reason){if(valid(state,request))return true;stale(request,reason);dispose(request);if(state.request===request)state.request=null;return false;}
  function fail(reason){if(!current(reason))return;state.request=null;dispose(request);log.warn(reason==='deadline'?'ASSET_DECODE_TIMEOUT':'BACKGROUND_REPLACEMENT_DEGRADED',{generation:request.id,assetId:asset.assetId,tier:'decorative',reason:reason});}
  async function ready(){
   if(!current('load'))return;
   try{if(asset.url)await image.decode();}catch(_){fail('decode');return;}
   if(!current('decode'))return;clearTimeout(request.timer);breadcrumb('BG_ASSET_READY',request);
   request.dimensions=image.naturalWidth?{width:image.naturalWidth,height:image.naturalHeight}:null;
   if(story&&state.committed!=='none'&&asset.url&&!request.keepChrome){
    request.swap=true;
    await MOONSHINE_STORY_PHASE.begin(request);
    if(!current('chrome-fade'))return;
   }
   var layer=document.createElement('div');request.layer=layer;layer.dataset.msBackgroundBuffer='';layer.dataset.msArtRole='cg';layer.setAttribute('data-MOONSHINE-owned','');layer.setAttribute('aria-hidden','true');
   layer.style.cssText='position:absolute;inset:0;pointer-events:none;background-color:inherit;background-blend-mode:normal;mix-blend-mode:normal;opacity:0;';api.resources.withResolved(function(){layer.style.backgroundImage=asset.image;});// A new poster belongs behind the playing video. A replacement still
   // belongs above the held last frame until it is fully opaque.
   var held=story&&motion&&motion.node===node&&motion.hold?motion:null;
   var front=story&&motion&&motion.node===node&&!held?motion.video:null;
   node.insertBefore(layer,front&&front.parentNode===node?front:null);
   frameSize(state);breadcrumb('BG_TRANSITION_START',request);
   if(!reduced.matches&&layer.animate){api.timing.ui(function(){request.motion=layer.animate([{opacity:0},{opacity:1}],{duration:story?storyFadeMs():api.transitions.timing.backgroundCrossfadeMs,easing:story?'ease-in-out':'linear',fill:'forwards'});});try{await request.motion.finished;}catch(_){if(!current('animation-cancelled'))return;fail('animation');return;}}
   if(!current('animation-complete'))return;
   // Commit under the fully opaque incoming buffer, then release the old
   // image and buffer in this same task. No async work can restore old art.
   if(held&&held===motion&&held.hold)releaseVideo(false);
   layer.style.opacity='1';state.committed=asset.image;state.dimensions=request.dimensions;state.camera=request.camera;api.resources.withResolved(function(){node.style.backgroundImage=asset.image;});frameSize(state);breadcrumb('BG_TRANSITION_COMMIT',request);state.request=null;dispose(request);breadcrumb('BG_TRANSITION_COMPLETE',request);
  }
  if(!asset.url){ready();return;}
  image.onload=ready;image.onerror=function(){fail('load');};
  // A visual observation deadline is not a resource cancellation deadline.
  // Optional delivery may settle after this warning, even on an unthrottled
  // connection. Keep the last plate and the bounded latest request alive;
  // supersession, navigation and genuine load/decode failure still release it.
  api.timing.ui(function(){request.timer=setTimeout(function(){if(!current('deadline'))return;request.timer=null;log.warn('ASSET_DECODE_TIMEOUT',{generation:request.id,assetId:asset.assetId,tier:'decorative',reason:'deadline',pending:true});},api.graphicsQuality.status().animationDeadlineMs);});api.resources.withResolved(function(){image.src=asset.url;});
 }
 function collect(){live.forEach(function(state){if(!state.node.isConnected){cancelPlate(state,'detached');if(state.geometry)state.geometry.disconnect();live.delete(state);plates.delete(state.node);}});}
 // A foreground successor can start from the already decoded committed
 // plate. Never carry an incoming buffer or its pending completion callbacks.
 function carry(from,to){var state=from&&plates.get(from);if(!state||state.committed==='none')return false;api.resources.withResolved(function(){to.style.backgroundImage=state.committed;});to.style.backgroundSize=from.style.backgroundSize;to.style.backgroundPosition=from.style.backgroundPosition;to.style.backgroundRepeat='no-repeat';return true;}
 function resume(){collect();syncVideo();live.forEach(function(state){if(state.retry)patch(state.node,state.value);});refresh();}
 api.transitions.subscribe(function(value){
  if(value.kind==='silent'){resume();return;}
  if(value.phase!=='preparing'||value.id===majorId)return;
  majorId=value.id;lifetime++;stop();
  // Old UI remains connected while a major replacement prepares. Cancel its
  // requests now; a retained host may retry its latest intent after commit.
  live.forEach(function(state){if(state.request){cancelPlate(state,'presentation-replaced');state.target=null;state.retry=true;}});
 });
 // Native still exchanges announce the outgoing fade before publishing a URL.
 // Keep that signal and this renderer's decode/dissolve in one presentation gate.
 function changing(node,expired){
  var state=plates.get(node);
  if(!state||state.committed==='none')return false;
  var request=state.request;
  if(request&&request.swap)return true;
  if(expired){
   // A late decorative image must not hide an already released paragraph again.
   if(request)request.keepChrome=true;
   return false;
  }
  return !!(state.changing||request);
 }
 function settle(){
  // Reduced motion skips the dissolve, not a still-pending native swap.
  var minimum=reduced.matches?0:200;
  return new Promise(function(done){
   var start=performance.now();
   function check(){
    var age=performance.now()-start;
    var state=plates.get(document.getElementById('MOONSHINE-story-choice-background'));
    if(age>=750||age>=minimum&&!(state&&(state.request||state.changing||state.node.querySelector('[data-ms-outgoing-video]'))))done();
    else requestAnimationFrame(check);
   }
   api.timing.ui(check);
  });
 }
 window.MOONSHINE_BACKGROUND=Object.freeze({changing:changing,settle:settle,patch:patch,carry:carry,release:release,refresh:resume,reselect:function(node,fallbacks){var state=plates.get(node);if(state)patch(node,api.resources.reselect(state.value,false,fallbacks,'cg'));},refreshResources:function(){collect();stop();refresh();}});
})();
