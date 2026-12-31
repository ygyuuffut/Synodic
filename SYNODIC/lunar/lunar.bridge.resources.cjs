(function () {
  'use strict';
  var L=window.LUNAR, B=L.buffer,encounterPlan=null,encounterSequence=0,lastMapRegion=null,lastMapScope=null;
var backgrounds=new WeakMap(),owners=new WeakMap(), url=L.adapter.images.url,resourceProfile='mobile';if(L.assets)L.assets.subscribe(function(value){resourceProfile=value.profile;});
 function hints(el){return {cg:!!(el&&el.dataset&&(el.dataset.msArtRole==='cg'||el.dataset.msInSceneBackground!=null||el.dataset.msDynamicBackground!=null)),intermission:!!(el&&el.closest&&el.closest('#stg-atk-overlay')),card:!!(el&&el.closest&&el.closest('.card,.stg-mc-card,.stg-md-card,[data-ms-component="card"]'))};}
 function category(el,source){return L.adapter.images.classify(hints(el),source);}
 function cgBoundary(value,el){if(!el||!el.isConnected||typeof value!=='string'||value.indexOf('https://static.wixstatic.com/media/')===-1||!el.matches('.ev-bg,.rest-bg,#blessing-bg-el,#upgrade-bg-el'))return;if(!mobile()||!el.closest('.passage:not(.passage-out)'))return;var match=value.match(/https:\/\/static\.wixstatic\.com\/media\/[^\s'"<>;)]+/),next=match&&L.adapter.images.base(match[0]);if(!next)return;var previous=backgrounds.get(el);backgrounds.set(el,next);if(previous&&previous!==next&&L.transitions.status().kind==='silent'){L.assetQuality.boundary('next_cg');}}
 function css(value,el){cgBoundary(value,el);var next=L.adapter.images.css(value,hints(el));if(mobile()&&typeof next==='string'&&next.indexOf('@import')!==-1)next=next.replace(/@import\s+url\(\s*(?:'[^']*'|"[^"]*"|[^)]*)\s*\)\s*[^;]*;/gi,function(rule){return /fonts\.googleapis\.com/.test(rule)?'':rule;});return next;}function mobile(){return STG_DISPLAY_CONFIG.detectMode()==='mobile';}
 var src=Object.getOwnPropertyDescriptor(HTMLImageElement.prototype,'src');
 Object.defineProperty(HTMLImageElement.prototype,'src',{configurable:true,enumerable:src.enumerable,get:src.get,set:function(value){var resolved=url(value,category(this,value));if(resolved||!value)src.set.call(this,resolved);}});
 var attr=Element.prototype.setAttribute;
 Element.prototype.setAttribute=function(name,value){
  if(name==='src' && this instanceof HTMLImageElement){var resolved=url(value,category(this,value));if(!resolved&&value)return;value=resolved;}
  if(name==='style')value=css(value,this);
  return attr.call(this,name,value);
 };
 var style=Object.getOwnPropertyDescriptor(HTMLElement.prototype,'style'), proxies=new WeakMap();
 if(style && style.configurable)Object.defineProperty(HTMLElement.prototype,'style',{configurable:true,enumerable:style.enumerable,get:function(){
  var s=style.get.call(this);owners.set(s,this);var el=this;
  if(!proxies.has(s))proxies.set(s,new Proxy(s,{get:function(target,key){var value=Reflect.get(target,key,target);return typeof value==='function'?value.bind(target):value;},set:function(target,key,value){if(/^(background|backgroundImage|cssText)$/.test(String(key)))value=css(value,el);return Reflect.set(target,key,value,target);}}));
  return proxies.get(s);
 },set:style.set?function(value){return style.set.call(this,css(value,this));}:undefined});
 ['backgroundImage','background','cssText'].forEach(function(name){
  var prop=Object.getOwnPropertyDescriptor(CSSStyleDeclaration.prototype,name);if(!prop || !prop.set)return;
  Object.defineProperty(CSSStyleDeclaration.prototype,name,{configurable:true,enumerable:prop.enumerable,get:prop.get,set:function(value){prop.set.call(this,css(value,owners.get(this)));}});
 });
 var property=CSSStyleDeclaration.prototype.setProperty;
 CSSStyleDeclaration.prototype.setProperty=function(name,value,priority){return property.call(this,name,css(value,owners.get(this)),priority);};
 var inner=Object.getOwnPropertyDescriptor(Element.prototype,'innerHTML');
 Object.defineProperty(Element.prototype,'innerHTML',{configurable:true,enumerable:inner.enumerable,get:inner.get,set:function(value){
  if((L.assets||mobile()) && typeof value==='string')value=value.replace(/https:\/\/static\.wixstatic\.com\/media\/[^\s'"<>;)]+/g,function(source){return url(source,category(null,source));});
  // Attack markup has a native per-clip fallback chain. Only map the first
  // request, so its later lower-resolution retries are never forced back up.
  if(this.id==='stg-atk-overlay'&&mobile()&&typeof value==='string')value=value.replace(/(<video\s+src=")(https:\/\/video\.wixstatic\.com\/video\/[^"]+)/gi,function(_,tag,source){return tag+videoSource(source,true);});
  inner.set.call(this,value);
 }});
 function deferredHook(name){var original=window[name];Object.defineProperty(window,name,{configurable:true,get:function(){return typeof original==='function'?wrapped:original;},set:function(fn){original=fn;}});function wrapped(){if(L.assets?resourceProfile==='mobile':mobile())return;return original.apply(this,arguments);}}
 deferredHook('stgPreloadImages');deferredHook('stgWarmAudio');
 function registerCards(){
  [window.STG_CARD_TEMPLATES,window.STG_CARDS].forEach(function(list){Object.values(list||{}).forEach(function(card){if(!card)return;Object.entries(card).forEach(function(pair){if(/(?:art|img|image|src)/i.test(pair[0]) && typeof pair[1]==='string')L.adapter.images.registerCard(pair[1]);});});});
 }
 var sheets=new WeakMap();
 var text=Object.getOwnPropertyDescriptor(Node.prototype,'textContent');
 Object.defineProperty(Node.prototype,'textContent',{configurable:true,enumerable:text.enumerable,get:text.get,set:function(value){if(this.nodeType===1 && this.tagName==='STYLE')value=css(value);text.set.call(this,value);}});
 function install(){
  installMedia();
  navigation();
  ['stgGoTo','stgMenuContinue'].forEach(function(name){var original=window[name];if(typeof original!=='function'||original._lunarRootGuard)return;var wrapped=function(){var self=this,args=arguments;return L.transitions.beforeSwap(name==='stgGoTo'?args[0]:'Resume',function(){return original.apply(self,args);});};Object.assign(wrapped,original);wrapped._lunarRootGuard=true;window[name]=wrapped;});
  var mapBoot=window.stgMapBoot;
  if(typeof mapBoot==='function'&&!mapBoot._lunarRegion){var wrappedMap=function(){
   var game=window._STG,region=game&&game.mapState&&game.mapState.currentSubmap,scope=B.getScope(),ctx=context();
   // Exits can rebuild MapScreen inline, without a SugarCube navigation event.
   // Ordinary node moves/HP/map refreshes retain the same region and stay silent.
   if(mobile()&&ctx.id==='MapScreen'&&lastMapScope===scope&&lastMapRegion&&region!==lastMapRegion&&L.transitions.status().kind==='silent'){
    L.transitions.scene(ctx.id,ctx.id,{scope:scope,region:region});L.assets.navigation();
   }
   lastMapRegion=region;lastMapScope=scope;
   // MapBoot's deferred work only measures/centers its rendered source map.
   // Keep that native presentation timer in the UI scheduling scope, so its
   // completion does not turn an owned-map state patch into a full capture.
   var self=this,args=arguments;
   return mobile()?L.bridge.pause.ui(function(){return mapBoot.apply(self,args);}):mapBoot.apply(self,args);
  };Object.assign(wrappedMap,mapBoot);wrappedMap._lunarRegion=true;window.stgMapBoot=wrappedMap;}

  var play=window.stgEncounterPlayChunks;
  if(typeof play==='function'&&!play._lunarAssets){var wrappedPlay=function(chunks){
   if(mobile()){var root=document.querySelector('.passage:not(.passage-out) #stg-encounter-root');encounterPlan=root?{id:++encounterSequence,scope:B.getScope(),root:root,urls:L.adapter.images.encounter(chunks)}:null;L.bridge.port.emit(['resources.encounter']);}
   return play.apply(this,arguments);
  };Object.assign(wrappedPlay,play);wrappedPlay._lunarAssets=true;window.stgEncounterPlayChunks=wrappedPlay;}
  var imageConfig=STG_DISPLAY_CONFIG.mobile,key=[mobile(),resourceProfile,innerWidth,innerHeight,devicePixelRatio,imageConfig.cgArtResolution,imageConfig.cardArtResolution,imageConfig.intermissionArtResolution,L.assetQuality.status().revision].join('|');
  document.querySelectorAll('style:not([id^="MOONSHINE"]):not(#LUNAR-font-resources)').forEach(function(sheet){var current=sheet.textContent,row=sheets.get(sheet);if(row&&row.key===key&&row.last===current)return;if(!row){row={original:current};sheets.set(sheet,row);}var next=mobile()?css(current):row.original;if(next!==current)text.set.call(sheet,next);row.last=next;row.key=key;});
  registerCards();Object.values(window.STG_CARD_IMAGES||{}).forEach(function(source){if(typeof source==='string')L.adapter.images.registerCard(source);});
  var original=window.stgShowActionOverlay;
  if(typeof original==='function' && !original._lunarResource){
   var wrapped=function(){var args=arguments,self=this;return L.adapter.images.withContext('intermission',function(){return original.apply(self,args);});};
   Object.assign(wrapped,original);wrapped._lunarResource=true;window.stgShowActionOverlay=wrapped;
  }
 }

function current(){var root=document.querySelector('.passage:not(.passage-out)'),urls=[];if(!root)return urls;var targets=Array.from(root.querySelectorAll('.menu-bg,.charsel-bg,.mapscreen-bg,.ev-bg,.rest-bg,.stg-bg,#stg-root,#upgrade-bg-el,#blessing-bg-el'));document.querySelectorAll('.stg-body-bg-layer,.stomach-bg-layer').forEach(function(el){if(el.parentElement&&getComputedStyle(el.parentElement).display!=='none')targets.push(el);});targets.slice(0,8).forEach(function(el){if(urls.length>=4)return;var value=el.style.backgroundImage||getComputedStyle(el).backgroundImage;String(value).replace(/https:\/\/static\.wixstatic\.com\/media\/[^\s'"<>;)]+/g,function(source){if(!backgrounds.has(el)&&el.matches('.ev-bg,.rest-bg,#blessing-bg-el,#upgrade-bg-el'))backgrounds.set(el,L.adapter.images.base(source));if(urls.length<4&&!urls.includes(source))urls.push(source);return source;});});return urls;}

// SugarCube passageinit precedes State.create and native background replacement.
var navigationInstalled=false,rollingBack=false,recovery=false;
function navigation(){if(navigationInstalled||!window.jQuery||!L.transitions)return;navigationInstalled=true;
 window.jQuery(document).on(':passageinit.LUNARtransitions',function(event){
  // Continuous re-entry (another paragraph of the same event) retains the
  // override. The fit preference lasts until the title/new-run boundary.
  var to=event.passage.title;
  if(to==='Menu'||to==='CharacterSelect'||!continuous(to))resetStoryDisplay(to);
  if(!mobile()||L.transitions.status().kind==='system')return;
  var state=SugarCube.State,safe={index:state.activeIndex,title:state.passage,scope:B.getScope(),recovery:recovery};recovery=false;
  if(!safe.recovery&&L.transitions.status().kind==='silent'&&continuous(event.passage.title)){
   var underlay=L.bridge.runReport&&L.bridge.runReport.retainsUnderlay(event.passage.title);
   L.logger.scope('LUNAR.transitions').info(underlay?'END_NOTICE_UNDERLAY_PARK':'STORY_CONTINUATION',{from:state.passage,to:event.passage.title});
   if(!underlay&&L.assetQuality)L.assetQuality.boundary('next_cg');L.assets.navigation();return;
  }
  L.transitions.scene(state.passage,event.passage.title,safe);if(L.assetQuality)L.assetQuality.boundary('next_scene');L.assets.navigation();
 });
 window.jQuery(document).on(':passageend.LUNARtransitions',function(event){if(!mobile())return;
  // Existing phone carousel default is scene preparation, not a player command.
  // Establish it at the native boundary so the input lock cannot deadlock Deploy.
  var first=window.STG_CHARACTERS&&STG_CHARACTERS[0];if(event.passage.title==='CharacterSelect'&&!window._stgSelectedCharId&&first&&!first.locked&&typeof window.stgSelectCharacter==='function')window.stgSelectCharacter(first.id);
  if(L.bridge.port)L.bridge.port.emit(['scene']);});
 L.transitions.onRollback(function(safe,from){
  if(rollingBack)return false;rollingBack=true;
  try{var state=SugarCube.State;
   // Native globals live outside SugarCube history. History rewind cannot
   // safely undo their effects; recover through the native safe Menu boundary.
   recovery=true;
   SugarCube.Engine.play('Menu');return true;
  }finally{rollingBack=false;}
 });
}
function context(){var passage=window.SugarCube&&SugarCube.State&&SugarCube.State.passage||'boot';return {id:passage,scope:B.getScope(),pack:/Map/.test(passage)?'map':/Combat|Battle|^Start$/.test(passage)?'combat':/Upgrade|Shop/.test(passage)?'shop':/menu|start/i.test(passage)?'menu':'story'};}
function continuous(to){
 if(L.bridge.runReport&&L.bridge.runReport.redirectsToNotice(to))return true;
 if(L.bridge.runReport&&L.bridge.runReport.retainsUnderlay(to))return true;
 // A native re-entry into the same supported narrative family replaces its
 // hidden source, not the persistent mobile presentation. Other destinations,
 // art-view, combat, map and body-mounted endings retain the opaque barrier.
 var id=context().id,selectors={EncounterEvent:'#stg-encounter-root #enc-text-panel',BodyExploration:'#stg-body-root #enc-text-panel',Blessing:'#stg-blessing-root .arc-dialogue'};
 return to===id&&!!selectors[id]&&!document.querySelector('#stg-defeat-cine,#stg-run-stats,#stg-tease,#stg-demo-end')&&!!document.querySelector('.passage:not(.passage-out) '+selectors[id])&&!(L.bridge.chrome&&L.bridge.chrome.presentation().cinematic);
}
// 005 owns a mobile preference independent of the PC motion toggle. A deliberate
// 021 replay can request a clip even when automatic scenery is disabled.
var mediaLog=L.logger&&L.logger.scope('LUNAR.media'),mediaListeners=new Set(),modeKey='stg_moonshine_video_mode';
var videoPreference='off',session=null,background=null;
try{var savedMode=localStorage.getItem(modeKey);if(['original','auto'].includes(savedMode))videoPreference=savedMode;}catch(_){}
function videoMode(){return videoPreference;}
function videoSource(source,explicit){
 var profile=L.assetQuality&&L.assetQuality.status().appliedProfile;
 if(!explicit&&(videoPreference==='off'||videoPreference==='original'&&profile!=='ORIGINAL'))return '';
 var height=profile==='ORIGINAL'?1080:['ULTRA','HIGH'].includes(profile)?720:480;
 return String(source||'').trim().replace(/^(https:\/\/video\.wixstatic\.com\/video\/[^/]+\/)\d+p(?=\/mp4\/)/i,function(_,prefix){return prefix+height+'p';});
}
function mediaSubscribe(fn){mediaListeners.add(fn);return function(){mediaListeners.delete(fn);};}
function notifyMedia(){mediaListeners.forEach(function(fn){try{fn();}catch(_){mediaLog.warn('MEDIA_SUBSCRIBER_FAILED');}});}
// 020 preferences never change 005, desktop storage, or explicit 021 playback.
var storyFit='cover',storyMotion='auto';
function resetStoryDisplay(to){
 var fit=to==='Menu'||to==='CharacterSelect'?'cover':storyFit;
 if(fit===storyFit&&storyMotion==='auto')return;
 storyFit=fit;storyMotion='auto';
 mediaLog.debug('STORY_DISPLAY_RESET',{fit:fit});
 notifyMedia();
}
function attachedStory(element){
 return !!(element&&element.isConnected&&!element.closest('.passage-out')&&
  element.closest('#stg-encounter-root,#stg-body-root,#stg-inside-root'));
}
// The two real endings remove their decoder at the last frame. Keep the
// replay attached to the live ending, never to a stale video or a gallery.
var replayRoots=new WeakMap(),replaySerial=0,endingFinished=new WeakSet();
function endingClip(){
 var chrome=L.bridge.chrome,root=chrome&&chrome.endingRoot&&chrome.endingRoot();
 if(!root||window._stgGalReplay)return null;
 var meadows=root.id==='stg-mead-devoured',gilly=root.id==='stg-gl-swallowed';
 if(!meadows&&!gilly)return null;
 var src=meadows?window.STG_MEAD_DEV_DEFEAT_VIDEO:((window.STG_GILLY_LAB||{}).img||{}).swallowedClip;
 var restart=meadows?window.stgMeadowsDevouredReplay:window.stgGlSwallowedReplay;
 var button=root.querySelector(meadows?'#mdv-replay-btn':'#gl-sw-replay');
 if(!button||button.disabled||typeof restart!=='function'||!src)return null;
 return {root:root,src:src,restart:restart,video:root.querySelector(meadows?'#mdv-video':'#gl-sw-video')};
}
function storyClip(){
 if(!window._stgBgVideoSrc||window._stgGalReplay)return null;
 var opts=window._stgBgVideoOpts||{};
 // Textless transitions have their own progression callbacks. STG may
 // install onEnd after mounting the element in the same task.
 if(opts.onEnd||background&&background.options.onEnd)return null;
 var base=opts.base||document.querySelector('.passage:not(.passage-out) #stg-encounter-root .ev-bg:not(video),.passage:not(.passage-out) #stg-body-root .ev-bg:not(video)');
 return attachedStory(base)?{root:base,src:window._stgBgVideoSrc,options:opts}:null;
}
function replaySource(){
 if(!mobile()||window._stgGalReplay)return null;
 var chrome=L.bridge.chrome;
 var clip=chrome&&chrome.endingRoot&&chrome.endingRoot()?endingClip():storyClip();
 if(!clip)return null;
 var token=replayRoots.get(clip.root);
 if(!token||token.src!==clip.src||token.generation!==window._stgEncChunkGen){
  token={key:++replaySerial,src:clip.src,generation:window._stgEncChunkGen};
  replayRoots.set(clip.root,token);
 }
 clip.key=token.key;
 return clip;
}
function restartStory(key){
 var clip=replaySource();
 if(!clip||clip.key!==key||!storySource(clip.src)||L.assets.locked()||!clip.root.isConnected){
  mediaLog.debug('STORY_REPLAY_REJECTED');return false;
 }
 var spec=window._stgBgVideoOnceSpec;
 if(clip.restart)clip.restart.call(window);
 else if(spec&&spec.src===clip.src&&typeof spec.replay==='function')window.stgBgVideoReplay();
 else{
  // Replay just the current background. Never repeat progression, effects,
  // an eventual next scene or a reward while inspecting an illustration.
  var opts={base:clip.root,once:true};
  ['fit','pos','fadeMs','zoom','audio','audioVol','audioBoost','endFadeMs'].forEach(function(k){
   if(clip.options[k]!==undefined)opts[k]=clip.options[k];
  });
  // STG compares its expiry marker against the original URL while the
  // decoder may receive a quality-specific URL for the same asset.
  window._stgBgVideoDone=null;
  if(!window.stgBgVideo(clip.src,opts))return false;
 }
 mediaLog.info('STORY_REPLAY_STARTED',{id:key,ending:!!clip.restart});
 notifyMedia();return true;
}
var alternateObserver=null,alternateSource=null;
function alternateFrame(){
 var layer=window._stgWinkLayer;
 if(!attachedStory(layer)||!mobile()||window._stgGalReplay||!storySource('clip'))layer=null;
 if(layer!==alternateSource){
  if(alternateObserver)alternateObserver.disconnect();
  alternateSource=layer;
  if(layer){
   if(!alternateObserver)alternateObserver=new MutationObserver(notifyMedia);
   alternateObserver.observe(layer,{attributes:true,attributeFilter:['style']});
  }
 }
 if(!layer)return null;
 return Object.freeze({image:layer.style.backgroundImage,visible:layer.style.opacity==='1',
   size:layer.style.backgroundSize,position:layer.style.backgroundPosition,
   fadeMs:parseFloat(layer.style.transitionDuration)*1000||0});
}
function storyDisplay(){
 var alternate=alternateFrame(),source=replaySource(),clip=source?source.src:'';
 var canAnimate=!!clip||!!alternate||attachedStory(window._stgWinkLayer);
 // 021 may explicitly play a disabled background without restarting the
 // passage, changing the preference or inheriting a timed scene callback.
 return Object.freeze({fit:storyFit,motion:storyMotion,animated:canAnimate,alternate:alternate,clip:clip,replayKey:clip&&storySource(clip)?source.key:0});
}
function cycleStory(control){
 if(!mobile())return false;
 if(control==='fit')storyFit=storyFit==='cover'?'contain':'cover';
 else if(control==='motion'){
  storyMotion=storyMotion==='auto'?'on':storyMotion==='on'?'off':'auto';
  // 031 shares this preference. Only 020 disables its button on a static passage.
  if(endingClip()||storyClip())applyStoryVideo();
 }else{mediaLog.debug('STORY_DISPLAY_UNAVAILABLE');return false;}
 mediaLog.info('STORY_DISPLAY_CHANGED',{control:control,fit:storyFit,motion:storyMotion});
 notifyMedia();return true;
}
function storySource(src){
 if(storyMotion==='auto'||window._stgGalReplay)return videoSource(src);
 return storyMotion==='on'?videoSource(src,true):'';
}
// A URL can recur in a later beat. Use the native mount, not a URL or the
// alternating loop layers, to distinguish an intentional new play.
var playbacks=new WeakMap(),playbackSerial=0;
function playbackId(element){
 if(!playbacks.has(element))playbacks.set(element,++playbackSerial);
 return playbacks.get(element);
}
function storyVideo(){
 var chrome=L.bridge.chrome,ending=chrome&&chrome.endingRoot&&chrome.endingRoot();
 if(ending){
  var clip=ending.querySelector('#mdv-video,#gl-sw-video');
  if(!clip||clip._stgDead||clip.ended||clip.error||!mobile()||!storySource('clip'))return null;
  return Object.freeze({playback:playbackId(clip),src:clip.currentSrc||clip.src,loop:false,fit:'cover',position:clip.style.objectPosition||'center top',
                        transform:'',time:clip.currentTime,paused:clip.paused});
 }
 var v=background&&background.element;
 if(!attachedStory(v)||!mobile())return null;
 // STG alternates two copies for a dissolved loop. Pausing the outgoing
 // copy is not a scene pause while the incoming one is already playing.
 if(background.loop)v=(window._stgBgVideoLayers||[]).find(function(layer){return layer&&!layer.paused;})||v;
 if(v.ended||v.error||window.stgBgVideoExpired&&window.stgBgVideoExpired())return null;
 var loop=background.loop;
 return Object.freeze({playback:playbackId(background.element),src:v.currentSrc||v.src,loop:loop,fit:v.style.objectFit,position:v.style.objectPosition,
                       transform:document.body.classList.contains('stg-enc-cinematic')?'':v.style.transform,time:v.currentTime,paused:v.paused&&!(loop&&v.ended)});
}
function applyStoryVideo(){
 var ending=endingClip();
 if(ending){
  var v=ending.video;
  if(!storySource(ending.src)){
   if(v&&!v.ended){
    v._stgDead=true;v.pause();
    if(v._stgLaugh)v._stgLaugh.pause();
    v.removeAttribute('src');v.load();v.remove();
   }
  }else if(!v&&!endingFinished.has(ending.root))ending.restart.call(window);
  return;
 }
 var src=window._stgBgVideoSrc,opts=window._stgBgVideoOpts||{};
 // A timed interstitial owns a progression callback. Do not interrupt or
 // duplicate it on quality changes. Its successor picks up the new policy.
 if(!opts.onEnd&&!(background&&background.options.onEnd)){
  if(!storySource(src)){
   if(window.stgBgVideoStop)window.stgBgVideoStop();
  }else if(window.stgBgVideo&&!(window.stgBgVideoExpired&&window.stgBgVideoExpired())&&(!opts.base||opts.base.isConnected)){
   if(!background||storySource(src)!==background.element.src)window.stgBgVideo(src,opts);
  }
 }
}
function applyVideoPreference(){
 if(!mobile())return;
 applyStoryVideo();
 if(!videoSource('clip')){
  ['stgActionClipStop','stgPortraitVideoStop','stgGraceMockBbStop'].forEach(function(k){if(window[k])window[k]();});
 }else if(window.stgMountPortraitVideo)window.stgMountPortraitVideo();
 notifyMedia();
}
function setVideoMode(next){
 if(!['off','original','auto'].includes(next)){mediaLog.warn('VIDEO_PREFERENCE_REJECTED');return false;}
 videoPreference=next;
 var persisted=true;
 try{localStorage.setItem(modeKey,next);}catch(_){persisted=false;mediaLog.warn('VIDEO_PREFERENCE_STORAGE_FAILED');}
 applyVideoPreference();mediaLog.info('VIDEO_PREFERENCE_APPLIED',{mode:next,persisted:persisted});return true;
}

// The native gallery orders its own beats, cues and effects. Keep its callbacks
// intact, substituting a seekable, pausable clock only for the active 021 scene.
// A gallery finale is a branching narration, not a seekable movie. STG
// continues to own its cues, next-page callbacks and return to the gallery.
var finale=null,agathaPreludes=[];
function endFinale(){
 if(!finale)return;
 finale.observer.disconnect();
 // These two native slideshows are normally stopped by the Lab exit,
 // which a Compendium replay must never invoke.
 var timer=finale.timer;
 if(timer&&window[timer]!=null&&window[timer]!==finale.previousTimer){
  clearInterval(window[timer]);window[timer]=null;
 }
 finale.marked.forEach(function(el){el.removeAttribute('data-lunar-finale-source');});
 finale.stages.forEach(function(el){el.removeAttribute('data-lunar-finale-stage');});
 mediaLog.info('REPLAY_FINALE_STOP',{id:finale.r.gen});
 finale=null;notifyMedia();
}
function bindFinaleStage(s,stage){
 if(!stage)return;
 s.stage=stage;s.stages.push(stage);
 stage.setAttribute('data-lunar-finale-stage','');
 if(stage.id==='stg-beth-swallowed'||stage.id==='stg-agatha-go'){
  s.timer=stage.id==='stg-beth-swallowed'?'_stgBethSwIv':'_stgAgSwIv';
  s.previousTimer=window[s.timer];
 }
 var panel=stage.querySelector('#enc-text-panel'),terminal=stage.querySelector('.gl-sw-next,#cine-menu,#mdv-menu');
 if(!panel||!terminal)return;
 s.panel=panel;s.terminal=terminal;
 [panel,terminal,stage.querySelector('.arc-sw-tools')].filter(Boolean).forEach(function(el){
  s.marked.push(el);el.setAttribute('data-lunar-finale-source','');
 });
 s.observer.observe(panel,{childList:true,subtree:true,attributes:true,attributeFilter:['style','data-lunar-story-id']});
 s.observer.observe(terminal,{attributes:true,attributeFilter:['style','class']});
}
function beginFinale(item){
 var r=window._stgGalReplay;
 if(!mobile()||!r||!r.finale||finale)return;
 var stage=document.querySelector(window.STG_GAL_FIN_OVERLAYS||'.gl-sw');
 var s=finale={r:r,stages:[],marked:[],label:item.label||'Game Over'};
 s.observer=new MutationObserver(function(){
  if(finale!==s||r!==window._stgGalReplay||!s.stage.isConnected)return;
  notifyMedia();
 });
 var exit=document.querySelector('.gal-fin-x');
 if(exit){s.marked.push(exit);exit.setAttribute('data-lunar-finale-source','');}
 if(stage&&stage.id==='stg-ag-pre')agathaPreludes.push(r.gen);
 bindFinaleStage(s,stage);
 mediaLog.info('REPLAY_FINALE_BEGIN',{id:r.gen});notifyMedia();
}
function finaleState(s){
 var copy=s.panel&&s.panel.style.opacity==='1'&&s.panel.querySelector('#enc-text');
 var text=copy?copy.textContent.trim():'';
 // Avery's final plate has a single page. The native Continue would hide
 // the copy and later open the normal game's menu. In a replay this same
 // cue is the exit gate. Earlier chunks still run their native callbacks.
 var next=!!(text&&s.panel.querySelector('.enc-page-continue'));
 var avery=s.terminal?.id==='cine-menu';
 var ready=avery ? next&&s.stage.querySelector('#cine-bg')?.style.opacity==='1'
   : !!text&&(s.terminal.classList.contains('is-in')||s.terminal.style.opacity==='1');
 var plates=s.stage?Array.from(s.stage.querySelectorAll('.gl-sw-bg,[id^="cine-bg"],#mdv-bg')):[];
 var plate=plates.reverse().find(function(p){return p.style.backgroundImage&&p.style.opacity!=='0';});
 var image=plate&&plate.style.backgroundImage.match(/^url\(["']?(.*?)["']?\)$/);
 return Object.freeze({id:s.r.gen,finale:true,narrated:!!s.panel||s.stage?.id==='stg-ag-pre',label:s.label,ready:!!ready,
  next:next&&!ready,image:image?image[1]:'',
  paragraph:copy&&copy.getAttribute('data-lunar-story-id'),text:text});
}
function replay(){
 if(finale)return finaleState(finale);
 if(!session)return null;
 var s=session;
 return Object.freeze({id:s.r.gen,label:s.label,paused:s.r.paused,muted:s.muted,ended:s.ended,
                       seconds:s.ended?0:Math.max(0,Math.ceil((s.duration-s.now)/1000))});
}
function replayViewport(ratio,x,y,fit){
 if(!session||![ratio,x,y].every(Number.isFinite))return;
 var stage=session.r.stage;
 // Fit also cancels any native camera push for the current beat. The next
 // native beat resumes its own cues independently of the player's pan/zoom.
 if(fit===true)stage.setAttribute('data-lunar-replay-fit','');
 stage.style.scale=String(Math.max(.75,Math.min(4,ratio)));
 stage.style.translate=x+'px '+y+'px';
}
// Gallery ambience may start asynchronously and lives outside the replay DOM.
// Restore the original mute/gain values, never the player's saved preferences.
function syncReplayAudio(s){
 if(!s.muted){
  s.audio.forEach(function(value,track){
   if('muted' in track)track.muted=value;
   else track.value=value;
  });
  s.audio.clear();return;
 }
 function silence(track){
  if(!track||!('muted' in track))return;
  if(!s.audio.has(track))s.audio.set(track,track.muted);
  if(!track.muted)track.muted=true;
 }
 silence(window.STG_BGM);
 var inside=window._stgMeadInside,heart=window._stgInsideHeart,bed=window._stgEncBed;
 if(inside){silence(inside.amb);silence(inside.heart);silence(inside.muf);silence(inside.bgm);}
 if(bed)silence(bed.audio);
 if(heart){
  heart.live.forEach(silence);
  var gain=heart.wa&&heart.wa.master.gain;
  if(gain&&!s.audio.has(gain)){s.audio.set(gain,gain.value);gain.value=0;}
 }
}
function syncStage(s){
 s.r.stage.querySelectorAll('video').forEach(function(v){
  if(!s.videos.has(v)){
   s.videos.set(v,{silent:v.muted,start:s.now});
   v.addEventListener('error',function(){
    if(s!==session||!v.isConnected)return;
    v.remove();mediaLog.warn('REPLAY_VIDEO_UNAVAILABLE');
   },{once:true});
  }
  v.muted=s.muted||s.videos.get(v).silent;
  v.autoplay=!s.r.paused;
  if(s.r.paused)v.pause();
  else if(v.paused&&!v.ended)v.play().catch(function(err){
   if(err.name!=='AbortError'&&s===session&&v.isConnected)mediaLog.warn('REPLAY_VIDEO_PLAY_FAILED');
  });
 });
 syncReplayAudio(s);
}
// Native stage changes remove the video node. Release it first so that
// neither its network request nor the pause bridge's playing set survives.
function releaseReplayVideos(s){
 s.r.stage.querySelectorAll('video').forEach(function(v){
  v.pause();v.removeAttribute('src');v.load();
 });
}
function stopReplay(){
 if(!session)return;
 var s=session;session=null;cancelAnimationFrame(s.frame);
 s.muted=false;syncReplayAudio(s);
 releaseReplayVideos(s);
 mediaLog.info('REPLAY_STOP',{id:s.r.gen});notifyMedia();
}
function advance(s,target){
 while(s===session&&!s.ended&&s.queue.length&&s.queue[0].at<=target){
  var task=s.queue.shift();s.now=task.at;
  try{task.fn();}catch(_){mediaLog.warn('REPLAY_CUE_FAILED');window.stgGalReplayEnd();return;}
 }
 if(!s.ended)s.now=target;
}
function beginReplay(R,title,pl){
 pl.setAttribute('data-lunar-replay','');
 var controls=pl.querySelector('.gal-pl-ui');if(controls)controls.style.display='none';
 var s=session={r:R,label:title,queue:[],now:0,last:performance.now(),duration:0,muted:false,ended:false,audio:new Map(),videos:new WeakMap()};
 function tick(){
  if(s!==session||s.ended)return;
  if(!mobile()||!pl.isConnected){window.stgGalReplayEnd();return;}
  var now=performance.now(),dt=now-s.last;s.last=now;
  if(!R.paused)advance(s,s.now+dt);
  if(s===session&&s.muted)syncReplayAudio(s);
  if(s===session&&!s.ended)s.frame=requestAnimationFrame(tick);
 }
 s.tick=tick;
 s.frame=L.bridge.pause.ui(function(){return requestAnimationFrame(tick);});
 mediaLog.info('REPLAY_BEGIN',{id:R.gen});notifyMedia();
}
function restartReplay(s){
 var r=s.r;
 if(!window.stgGalLive(r)||!r.steps.length||!r.stage.isConnected)return false;
 // Replay the original resolved steps in place. Reopening the gallery would
 // pop the history entry, reset mute and potentially reroll a scene variant.
 cancelAnimationFrame(s.frame);
 window.stgGalClearFx(r);
 if(r.zoom)r.zoom.remove();
 r.zoom=null;r.started=false;r.cur='';r.winkKey='';
 r.base.style.transition='';r.base.style.transform='';r.base.style.opacity='';
 if(!r.stage.querySelector('.gal-pl-go'))window.stgGalPaint(r,r.base,'');
 r.stage.parentNode.classList.remove('is-paused');
 s.queue.length=0;s.now=0;s.last=performance.now();s.ended=r.paused=false;
 L.bridge.pause.ui(function(){
  window.stgGalRunStep(r,0);
  if(session===s&&!s.ended)s.frame=requestAnimationFrame(s.tick);
 });
 mediaLog.info('REPLAY_RESTART',{id:r.gen});notifyMedia();
 return true;
}
function controlReplay(action){
 if(finale&&window._stgGalReplay===finale.r){
  if(action==='exit'){window.stgGalReplayEnd();return true;}
  if(action!=='next')return false;
  var state=finaleState(finale);
  if(state.next){finale.panel.querySelector('.enc-page-continue').click();return true;}
  if(state.ready){window.stgGalReplayEnd();return true;}
  return false;
 }
 var s=session;
 if(!s)return false;
 if(action==='exit'){window.stgGalReplayEnd();return true;}
 if(action==='mute')s.muted=!s.muted;
 else if(s.ended)return action==='pause'&&restartReplay(s);
 else if(action==='pause'){
  s.r.paused=!s.r.paused;s.r.stage.parentNode.classList.toggle('is-paused',s.r.paused);s.last=performance.now();
 }else if(action==='forward'){
  var target=s.now+5000;
  s.seeking=true;advance(s,target);s.seeking=false;s.last=performance.now();
  if(s!==session)return true;
  s.r.stage.querySelectorAll('video').forEach(function(v){
   var meta=s.videos.get(v);if(!meta)return;
   var time=(s.now-meta.start)/1000;
   if(Number.isFinite(v.duration)&&v.duration>0)time=v.loop?time%v.duration:Math.min(time,v.duration);
   try{v.currentTime=time;}catch(_){}
  });
 }else return false;
 syncStage(s);notifyMedia();return true;
}
function mediaHook(name,handler){
 var original=window[name];if(typeof original!=='function'||original._lunarMedia)return;
 var wrapped=function(){return handler(original,this,arguments);};
 wrapped._lunarMedia=true;window[name]=wrapped;
}
// A textless still can be a timed push-in rather than a video. STG
// writes its final background-size on the next frame, losing the start.
var pushes=new WeakMap();
function storyPush(plate){
 var cue=pushes.get(plate);
 return cue&&cue.generation===window._stgEncChunkGen?cue:null;
}
function installMedia(){
 mediaHook('stgBgCameraMove',function(fn,ctx,args){
  var plate=args[0],move=args[1];
  if(mobile()&&plate&&move){
   var from=parseFloat(move.fromSize),to=parseFloat(move.toSize);
   if(from>0&&to>from&&move.fromSize.endsWith('%')&&move.toSize.endsWith('%')){
    pushes.set(plate,{generation:window._stgEncChunkGen,size:move.fromSize,position:move.fromPos,
      camera:{transform:'scale('+(to/from)+')',origin:move.toPos||'50% 50%',duration:move.ms||11000,easing:'cubic-bezier(.22,.62,.28,1)'}});
   }
  }
  return fn.apply(ctx,args);
 });
 // 031 owns the active portrait and battleback. Avoid two hidden decoders.
 mediaHook('stgMountPortraitVideo',function(fn,ctx,args){
  if(!mobile())return fn.apply(ctx,args);
  if(window.stgPortraitVideoStop)window.stgPortraitVideoStop();
  if(window.stgGraceMockBbStop)window.stgGraceMockBbStop();
 });
 mediaHook('stgPortraitVideoFor',function(fn,ctx,args){
  var source=fn.apply(ctx,args);return source&&mobile()?videoSource(source,true):source;
 });
 ['stgMdvMountClip','stgGlMountClip'].forEach(function(name){
  mediaHook(name,function(fn,ctx,args){
   if(mobile()&&args[0]){
    var resolved=storySource(args[0]);
    if(!resolved)return;
    if(name==='stgMdvMountClip'&&resolved!==args[0])args[1]=null;
    args[0]=resolved;
   }
   var result=fn.apply(ctx,args);
   if(mobile()){
    var clip=document.querySelector('#mdv-video,#gl-sw-video');
    var ending=endingClip();
    if(clip&&ending&&ending.video===clip){
     endingFinished.delete(ending.root);
     clip.addEventListener('ended',function(){
      if(!clip._stgDead&&ending.root.contains(clip))endingFinished.add(ending.root);
     });
    }
    if(clip)['playing','pause','ended','error'].forEach(function(event){clip.addEventListener(event,notifyMedia);});
    notifyMedia();
   }
   return result;
  });
 });
 mediaHook('stgBgVideoOff',function(fn,ctx,args){return mobile()?!storySource('clip'):fn.apply(ctx,args);});
 ['stgEnsureBgVideoBtn','stgEnsureBgVideoReplayBtn'].forEach(function(name){
  mediaHook(name,function(fn,ctx,args){if(!mobile())return fn.apply(ctx,args);});
 });
 mediaHook('stgBgVideoStop',function(fn,ctx,args){
  var known=background;background=null;var result=fn.apply(ctx,args);if(known)notifyMedia();return result;
 });
 mediaHook('stgBgVideo',function(fn,ctx,args){
  if(!mobile())return fn.apply(ctx,args);
  var src=storySource(args[0]),opts=args[1]||{};
  if(!src){window.stgBgVideoStop();return null;}
  // 020 plays a regular backdrop once. Leave other owners (including
  // native interstitials and the original desktop loop) untouched.
  var base=opts.base||document.querySelector('.passage:not(.passage-out) .ev-bg:not(video)');
  var story=!window._stgGalReplay&&attachedStory(base);
  if(story&&!opts.once)opts=Object.assign(Object.create(opts),{once:true});
  var v=fn.call(ctx,src,opts);if(!v)return v;
  background={element:v,original:args[0],loop:!opts.once,options:opts};
  (window._stgBgVideoLayers||[v]).forEach(function(layer){
   if(!layer)return;
   // STG retries play() in its ended listener without handling the promise.
   // A crossfade can retire that same loop in the very same task. Limit
   // cancellation handling to these two mobile background copies.
   if(!opts.once){
    var play=layer.play;
    layer.play=function(){
     var attempt=play.apply(this,arguments);
     if(!attempt||!attempt.catch)return attempt;
     return attempt.catch(function(error){
      if(error.name!=='AbortError'||!layer.paused&&layer.isConnected)throw error;
      mediaLog.debug('STORY_LOOP_CANCELLED',{detached:!layer.isConnected});
     });
    };
   }
   ['playing','pause','error'].forEach(function(type){
    layer.addEventListener(type,function(){
     if(type==='error')mediaLog.warn('STORY_VIDEO_UNAVAILABLE');
     if(!background||v!==background.element)return;
     if(type==='error')background=null;
     notifyMedia();
    });
   });
  });
  notifyMedia();return v;
 });
 // STG clears its URL when an ordinary one-shot ends. Use its existing
 // expiry path to fade to the poster and retain only the live beat's URL.
 mediaHook('stgBgVideoOnceDone',function(fn,ctx,args){
  if(mobile()&&background&&args[0]===window._stgBgVideoLayers&&
      attachedStory(background.element)&&!window._stgGalReplay&&
      !args[1].onEnd&&!args[1].next&&window.stgBgVideoExpire){
   window.stgBgVideoExpire(args[0],background.original,args[1]);return;
  }
  return fn.apply(ctx,args);
 });
 mediaHook('stgBgVideoExpire',function(fn,ctx,args){
  var current=background&&args[0]===window._stgBgVideoLayers;
  if(current)args[1]=background.original;
  var result=fn.apply(ctx,args);
  if(current)notifyMedia();
  return result;
 });
 mediaHook('stgGalBuildStage',function(fn,ctx,args){
  var pl=fn.apply(ctx,args);if(mobile()&&window._stgGalReplay===args[0])beginReplay(args[0],args[1],pl);return pl;
 });
 mediaHook('stgGalClearFx',function(fn,ctx,args){
  if(session&&args[0]===session.r)releaseReplayVideos(session);
  return fn.apply(ctx,args);
 });
 mediaHook('stgGalReplayStop',function(fn,ctx,args){
  endFinale();stopReplay();return fn.apply(ctx,args);
 });
 // Agatha schedules one screen per prelude outside the replay timer list.
 // Consume these in order so an exited prelude cannot replace a new screen.
 mediaHook('stgAgathaGoScreen',function(fn,ctx,args){
  if(!agathaPreludes.length)return fn.apply(ctx,args);
  var gen=agathaPreludes.shift(),s=finale;
  if(!s||s.r.gen!==gen||window._stgGalReplay!==s.r)return;
  var result=fn.apply(ctx,args);
  bindFinaleStage(s,document.getElementById('stg-agatha-go'));notifyMedia();
  return result;
 });
 ['stgGalPlayFinale','stgGalPlayFinRec','stgGalPlayAveryGo'].forEach(function(name){
  mediaHook(name,function(fn,ctx,args){
   stopReplay();
   var result=fn.apply(ctx,args);
   beginFinale(args[0]||{});
   return result;
  });
 });
 mediaHook('stgGalClockStart',function(fn,ctx,args){
  var R=args[0];if(!session||session.r!==R)return fn.apply(ctx,args);
  if(!session.duration)session.duration=R.steps.reduce(function(ms,step){return ms+window.stgGalStepMs(step);},0);
 });
 mediaHook('stgGalAt',function(fn,ctx,args){
  var s=session;if(!s||args[0]!==s.r)return fn.apply(ctx,args);
  var task={at:s.now+Math.max(0,Number(args[1])||0),fn:args[2]};
  s.queue.push(task);s.queue.sort(function(a,b){return a.at-b.at;});return task;
 });
 mediaHook('stgGalRunStep',function(fn,ctx,args){
  var s=session,R=args[0];
  if(!s||R!==s.r||R.steps[args[1]])return fn.apply(ctx,args);
  s.ended=R.paused=true;s.queue.length=0;
  if(R.wink)clearInterval(R.wink);
  R.stage.parentNode.classList.add('is-paused');syncStage(s);notifyMedia();
 });
 mediaHook('stgGalBeat',function(fn,ctx,args){
  var s=session;if(!s||args[0]!==s.r)return fn.apply(ctx,args);
  s.r.stage.removeAttribute('data-lunar-replay-fit');
  var ch=args[1];if(ch&&ch.bgVideo)args[1]=Object.assign({},ch,{bgVideo:videoSource(ch.bgVideo,true)});
  var result=fn.apply(ctx,args);if(session===s)syncStage(s);return result;
 });
 ['stgGalSfx','stgSfxChain'].forEach(function(name){
  mediaHook(name,function(fn,ctx,args){if(!session||!session.muted&&!session.seeking)return fn.apply(ctx,args);});
 });
}
var previousQuality=L.assetQuality&&L.assetQuality.status().appliedProfile;
if(L.assetQuality)L.assetQuality.subscribe(function(status){
 if(previousQuality===status.appliedProfile)return;
 previousQuality=status.appliedProfile;
 if(videoPreference!=='off'||storyMotion==='on')applyVideoPreference();
});
L.bridge.resources={storyPush:storyPush,storyDisplay:storyDisplay,restartStory:restartStory,cycleStory:cycleStory,videoMode:videoMode,setVideoMode:setVideoMode,videoSource:videoSource,storyVideo:storyVideo,mediaSubscribe:mediaSubscribe,replay:replay,controlReplay:controlReplay,replayViewport:replayViewport,continuous:continuous,qualityApplied:function(){install();},install:install,current:current,context:context,encounter:function(){if(!mobile()||!encounterPlan||encounterPlan.scope!==B.getScope()||!encounterPlan.root.isConnected||encounterPlan.root.closest('.passage-out')){encounterPlan=null;return null;}return {id:encounterPlan.id,urls:encounterPlan.urls.slice()};}};if(L.assets)L.assets.start();document.addEventListener('DOMContentLoaded',install);window.addEventListener('stg-display-config-change',install);install();
})();
