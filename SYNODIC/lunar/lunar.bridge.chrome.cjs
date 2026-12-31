/* Narrow chrome sources + explicit native command/navigation semantics. */
(function(){'use strict';var L=window.LUNAR,listeners=new Set(),cinematic=false,installed=false,navigationInstalled=false,lastBackground=null;
 function scene(){return window.SugarCube&&SugarCube.State&&SugarCube.State.passage||'boot';}
 // These STG overlays can be mounted on top of Menu, a map, or combat.
 // 010 gallery replays retain their own controls and terminal callbacks.
 var endingScreens='#stg-defeat-cine,#stg-mead-devoured,.gl-sw,#stg-beth-go',endingSelector=endingScreens+',#stg-ag-pre,#stg-batt-collapse';
 function endingRoot(){
  if(window._stgGalReplay&&window._stgGalReplay.finale)return null;
  // Agatha leaves the prelude mounted for 1.4s behind the actual ending.
  return document.querySelector(endingScreens)||document.getElementById('stg-ag-pre');
 }
 function endingNext(root){
  if(root.id==='stg-beth-go')return root.querySelector('.menu-btn');
  var menu=root.querySelector('#mdv-menu');
  return menu&&menu.style.opacity==='1'?menu.querySelector('#mdv-menu-btn'):root.querySelector('.gl-sw-next.is-in button');
 }
 function endingWords(root,visible){
  if(root.id==='stg-ag-pre')return Array.from(root.querySelectorAll('.stg-enc-sfx')).map(function(w){return w.textContent;});
  var beth=root.id==='stg-beth-go',box=root.querySelector(beth?':scope > div:nth-child(2)':'#cine-box,#mdv-box,.gl-sw-box');
  if(!box||visible&&box.style.opacity==='0')return [];
  return Array.from(beth?box.childNodes:box.children).filter(function(n){
   return !visible||beth||n.style.opacity==='1'||n.classList.contains('is-in');
  }).map(function(n){return n.textContent.trim();}).filter(Boolean);
 }
 function endingBackground(root){
  var plate=root.id==='stg-beth-go'?root:null;
  root.querySelectorAll('[id^="cine-bg"],[id^="lsc-"],#mdv-bg,.gl-sw-bg:not(.arc-sw-fill)').forEach(function(n){
   if(n.style.backgroundImage&&n.style.opacity!=='0'&&(!plate||Number(n.style.zIndex)>=Number(plate.style.zIndex)))plate=n;
  });
  // Keep the native reveal order, palette and relative emphasis. The UI
  // scales these source values to its safe area, independently of PC zoom.
  var beth=root.id==='stg-beth-go',box=root.querySelector(beth?':scope > div:nth-child(2)':'#cine-box,#mdv-box,.gl-sw-box');
  var words=endingWords(root,true),cue=root.querySelector('#cine-gulp-word');
  var source=box?Array.from(beth?box.childNodes:box.children):[];
  if(cue&&cue.style.opacity==='1'){source=[cue];words=[cue.textContent];}
  else if(root.id==='stg-ag-pre')source=Array.from(root.querySelectorAll('.stg-enc-sfx'));
  var lines=source.filter(function(n){return n.textContent.trim();}).map(function(n){
   var style=getComputedStyle(n.nodeType===3?box:n);
   return {text:n.textContent.trim(),color:style.color,shadow:style.textShadow,
           size:parseFloat(style.fontSize),shown:words.includes(n.textContent.trim())};
  });
  return {image:plate&&plate.style.backgroundImage||'none',color:'#08040c',vignette:true,storyLayer:true,
   position:plate&&plate.style.backgroundPosition||'center',size:'cover',repeat:'no-repeat',caption:words.join('\n'),captionLines:lines};
 }
 // 020 displays a percentage, independent of the raw charge scale or PC
 // warning threshold. Keep the native collapse alive for its sound and exit.
 function powerPercent(){
  var cap=window.STG_BATTERY&&window.STG_BATTERY.max;
  if(!window._STG||!Number.isFinite(cap)||cap<=0||typeof window.stgBattery!=='function')return null;
  var charge=window.stgBattery();
  return Number.isFinite(charge)?100*charge/cap:null;
 }
 var batteryPages=new WeakMap(),batterySerial=0;
 function batteryPage(){
  var source=document.getElementById('stg-batt-collapse');
  if(!source)return null;
  if(!batteryPages.has(source)){
   var lines=Array.from(source.querySelectorAll('.sbc-line')).map(function(line){return line.textContent;});
   batteryPages.set(source,Object.freeze({id:++batterySerial,lines:Object.freeze(lines),
    title:source.querySelector('.sbc-pct').textContent,action:source.querySelector('.sbc-btn').textContent}));
  }
  return batteryPages.get(source);
 }
 function batteryContinue(id){
  var page=batteryPage();
  if(!page||page.id!==id||STG_DISPLAY_CONFIG.detectMode()!=='mobile')return false;
  var button=document.querySelector('#stg-batt-collapse .sbc-btn');
  if(!button||button.disabled)return false;
  L.logger.scope('LUNAR.chrome').info('BATTERY_COLLAPSE_CONTINUE',{id:id});
  L.bridge.pause.game(function(){button.click();});
  emit();return true;
 }
 function presentation(){var id=scene();return Object.freeze({sceneId:id,power:powerPercent(),batteryPage:batteryPage(),mode:document.getElementById('stg-demo-end')?'END_NOTICE':endingRoot()?'NORMAL':document.getElementById('stg-tease')?'END_NOTICE':document.getElementById('stg-run-stats')?'RUN_REPORT':L.bridge.storyChoices.read()?'NORMAL':L.adapter.chrome.mode(id),cinematic:cinematic,reason:cinematic?'art-view':'scene'});}
 function emit(){var data=presentation();listeners.forEach(function(fn){fn(data);});}
 // Mirror only the live, authored mead_pre title. The native overlay
 // continues to own its delay, sound, lifetime and exit.
 var introduction=null;
 function installIntroduction(){
  var original=window.stgSlamTitle;
  if(typeof original!=='function'||original._lunarIntro)return;
  var wrapped=function(text,color,done,opts){
   var result=original.apply(this,arguments);
   if(!opts?.flame||window.stgCurrentEncounterEv?.id!=='mead_pre'||STG_DISPLAY_CONFIG.detectMode()!=='mobile')return result;
   var plates=document.querySelectorAll('body > .stg-slam-title.stg-slam-flame');
   var plate=plates[plates.length-1];
   if(!plate)return result;
   var title=plate.querySelector('.stg-slam-inner');
   if(!title)return result;
   // A fast Continue can beat the native delayed cue. Do not display a
   // late name over the following choice page.
   var counter=document.getElementById('enc-chunk-num');
   var step=counter&&L.adapter.chrome.progress(counter.textContent);
   if(step&&window.stgCurrentEncounterEv.chunks?.[parseInt(step,10)-1]?.slam!==text){
    L.bridge.native.suppress(plate);return result;
   }
   var cue=introduction={plate:plate,chunk:window._stgEncChunkGen,
    words:title.textContent.trim().split(/\s+/),ink:title.style.color};
   L.bridge.native.suppress(plate);
   var watcher=new MutationObserver(function(){
    if(plate.isConnected&&!plate.classList.contains('stg-slam-out'))return;
    watcher.disconnect();
    if(introduction===cue){introduction=null;L.bridge.port.emit(['resources.background']);}
   });
   watcher.observe(plate,{attributes:true,attributeFilter:['class']});
   watcher.observe(document.body,{childList:true});
   L.logger.scope('LUNAR.story').info('STORY_TITLE',{source:'mead_pre',words:cue.words.length});
   L.bridge.port.emit(['resources.background']);
   return result;
  };
  Object.assign(wrapped,original);wrapped._lunarIntro=true;window.stgSlamTitle=wrapped;
 }
 function background(){
  var cine=endingRoot();if(cine)return endingBackground(cine);
  if(L.bridge.storyChoices.read())return null;
  var passage=document.querySelector('.passage:not(.passage-out)'),plate=passage&&passage.querySelector('#stg-encounter-root .ev-bg,#stg-rest-root .rest-bg,#stg-mm-root .mm-bg-on');
  if(!plate)return null;
  var encounter=plate.classList.contains('ev-bg');
  var push=encounter&&passage.querySelector('#enc-text-panel.enc-interstitial-hidden')&&L.bridge.resources.storyPush(plate);
  var image=(plate.classList.contains('mm-bg')?plate.style.getPropertyValue('--mm-img'):plate.style.backgroundImage)||'none';
  // Only an authored black plate is decisive. The outgoing image also
  // reaches zero opacity during ordinary, delayed still replacements.
  var black=encounter&&image==='none'&&plate.style.backgroundColor==='rgb(0, 0, 0)';
  var cue=encounter&&introduction&&introduction.plate.isConnected&&
   window.stgCurrentEncounterEv?.id==='mead_pre'&&introduction.chunk===window._stgEncChunkGen?introduction:null;
  return {caption:cue?cue.words.join('\n'):'',captionLines:cue&&cue.words.map(function(text){
   return {text:text,color:cue.ink,size:1,shown:true,whole:true};
  }),image:image,black:black,changing:encounter&&!black&&plate.style.opacity==='0',color:black?'#000':'#0e0a14',size:push&&push.size||plate.style.backgroundSize||'cover',position:push&&push.position||plate.style.backgroundPosition||(encounter?'center top':'center'),repeat:plate.style.backgroundRepeat||'no-repeat',storyLayer:encounter};
 }
 function storyBlocks(panel,title){
  return Array.from(panel.childNodes).filter(function(n){return n!==title;}).map(L.bridge.native.snapshot).filter(Boolean).map(L.adapter.chrome.block).filter(Boolean);
 }
 function story(){
  var cine=endingRoot();if(cine){
   var panel=cine.querySelector(cine.id==='stg-beth-go'?'p':'#enc-text-panel'),menu=cine.querySelector('#cine-menu');
   var bg=endingBackground(cine),title=endingWords(cine,false).join(' ')||(cine.id==='stg-defeat-cine'?'Avery':'');
   // STG leaves the last line in the hidden panel while the fate gate opens.
   if(panel&&panel.style.opacity==='0'&&menu&&menu.querySelector('#cine-coming-soon'))panel=null;
   return {sceneId:'Ending:'+cine.id,available:true,title:title,blocks:panel?storyBlocks(panel):[],viewArtAvailable:bg.image!=='none',
    actionsAvailable:!!(panel&&panel.querySelector('button')||menu&&menu.style.opacity==='1'||endingNext(cine)),background:bg};
  }
  var choice=L.bridge.storyChoices.read();
  if(choice){
   if(choice.branchId.startsWith('story-choice-deal-')){
    var deal=document.getElementById('stg-meadcon-love');
    var dealHP=deal&&deal.querySelector('.fate-avery-hpnum'),dealLove=deal&&deal.querySelector('.avery-love-num');
    return Object.assign({},choice,{hp:dealHP&&L.adapter.chrome.hp(dealHP.textContent),
     love:dealLove&&L.adapter.chrome.love(dealLove.textContent)});
   }
   // The vision overlay owns only the decision. Its narrative stays in the encounter.
   if(choice.branchId.startsWith('story-choice-vision-')){
    var copy=document.querySelector('.passage:not(.passage-out) #stg-encounter-root #enc-text-panel');
    if(copy)return Object.assign({},choice,{html:null,blocks:storyBlocks(copy)});
   }
   return choice;
  }
  if(scene()==='MarionTest'){
   var mm=window._stgMM,root=document.querySelector('.passage:not(.passage-out) #stg-mm-root');
   var text=root&&root.querySelector('#mm-text'),heading=root&&root.querySelector('#mm-title'),count=root&&root.querySelector('#mm-count');
   if(!mm||!mm.screen||!text)return {sceneId:scene(),available:false};
   var flow=L.bridge.story.presentation();
   return {sceneId:scene(),available:true,title:heading?heading.textContent:'Story',progress:L.adapter.chrome.progress(count&&count.textContent),
    marion:L.adapter.chrome.marionStats(mm.V),skipAvailable:!!marionSkipSource(root),
    blocks:[L.adapter.chrome.block(L.bridge.native.snapshot(text))],background:background(),viewArtAvailable:!!mm.bg,
    held:flow.hidden,paragraphId:flow.paragraphId};
  }
  if(scene()==='RestSite'){var rest=document.querySelector('.passage:not(.passage-out) #stg-rest-root'),copy=rest&&rest.querySelector('.rest-desc,.meditate-sub'),name=rest&&rest.querySelector('.rest-title');return {sceneId:'RestSite',available:!!copy,title:name?name.textContent:'Story',blocks:copy?[L.adapter.chrome.block(L.bridge.native.snapshot(copy))]:[],background:background()};}
  if(scene()==='Upgrade'){var shop=document.querySelector('.passage:not(.passage-out) #stg-upgrade-root'),title=shop&&shop.querySelector('.upgrade-merlin-name,.arc-dlg-name');return {sceneId:'Upgrade',available:!!shop,title:title?title.textContent:'Story',html:String(window._stgMerlinLine||''),blocks:[]};}
  var passage=document.querySelector('.passage:not(.passage-out)'),root=passage&&passage.querySelector('#stg-blessing-root,#stg-encounter-root,#stg-body-root,#stg-event-root,#stg-stomach-fate-root'),panel=root&&(root.querySelector('.arc-dialogue,#enc-text-panel')||root.querySelector('#ev-content'));
  if(!panel)return {sceneId:scene(),available:false};
  var backgroundRoot=root.querySelector('.ev-bg,#blessing-bg-el,#upgrade-bg-el,.rest-bg')||document.querySelector('.stg-body-bg-layer.is-active');if(backgroundRoot){var image=backgroundRoot.style.backgroundImage||getComputedStyle(backgroundRoot).backgroundImage;if(image&&image!=='none')lastBackground={scope:L.buffer.getScope(),game:window._STG,image:image};}
  var title=panel.querySelector('.arc-dlg-name,.enc-title,.ev-title'),flow=L.bridge.story.presentation();
  // Native talk headings own the portrait, speaker and meters together.
  var blocks=storyBlocks(panel,title&&title.closest('.arc-dlg-head')||title);
  var actor=L.bridge.location.storyCharacter(root,panel);
  var loveSource=actor&&actor.status.querySelector('.avery-love-num'),hpSource=actor&&actor.status.querySelector('.fate-avery-hpnum');
  var extension=panel.querySelector('#body-sense-host,#enc-sense-text'),extensionChild=extension&&extension.firstElementChild;
  var formal=title&&title.querySelector('.enc-title-text')||title,count=title&&title.querySelector('.enc-chunk-num');
  return {sceneId:scene(),available:true,title:formal?formal.textContent:'Story',progress:L.adapter.chrome.progress(count&&count.textContent),blocks:blocks,background:background(),hp:hpSource?L.adapter.chrome.hp(hpSource.textContent):null,love:loveSource?L.adapter.chrome.love(loveSource.textContent):null,extension:extensionChild?{id:L.bridge.native.key(extensionChild),anchor:extension.id}:null,held:!!flow.hidden,paragraphId:flow.paragraphId||null};
 }
 function artCommand(){
  // The mobile viewer is a local presentation of the current artwork.
  // The native art toggle would rewrite the scene's own camera and body class.
  if(STG_DISPLAY_CONFIG.detectMode()!=='mobile'||L.assets.locked())return false;
  cinematic=!cinematic;
  if(cinematic&&L.assetQuality)L.assetQuality.boundary('next_cg');
  emit();return true;
 }
 function install(){
  installIntroduction();
  var collapse=window.stgBatteryCollapse;
  if(typeof collapse==='function'&&!collapse._lunarBattery){
   var wrappedCollapse=function(){
    var result=collapse.apply(this,arguments),source=document.getElementById('stg-batt-collapse');
    if(source&&STG_DISPLAY_CONFIG.detectMode()==='mobile'){
     L.bridge.native.suppress(source);
     emit();
    }
    return result;
   };
   wrappedCollapse._lunarBattery=true;window.stgBatteryCollapse=wrappedCollapse;
  }
  var original=window.stgToggleViewArt;
  if(typeof original==='function'&&!installed){installed=true;var wrapped=function(){return STG_DISPLAY_CONFIG.detectMode()==='mobile'?artCommand():original.apply(this,arguments);};Object.assign(wrapped,original);wrapped._lunarChromeCommand=true;window.stgToggleViewArt=wrapped;}
  if(window.jQuery&&!navigationInstalled){navigationInstalled=true;window.jQuery(document).on(':passageinit.LUNARchrome',function(){
   cinematic=false;
   // A confirmed 024 exit bypasses the cinematic's own terminal button.
   var overlay=endingRoot();
   if(overlay&&STG_DISPLAY_CONFIG.detectMode()==='mobile'){
    overlay.remove();
    document.documentElement.style.overflow='';document.body.style.overflow='';
   }
  }).on(':passageend.LUNARchrome',emit);}
 }
 // A020-1: Skip is a separate navigation command, never a story exit.
 function marionSkipSource(root){
  var button=root&&root.querySelector('#mm-skip');
  return button&&!button.hidden&&!button.disabled&&button.style.display!=='none'&&!root.querySelector('#mm-panel.mm-leaving')?button:null;
 }
 function skipMarion(){
  var mm=window._stgMM,root=scene()==='MarionTest'&&mm&&mm.screen&&document.querySelector('.passage:not(.passage-out) #stg-mm-root');
  var button=marionSkipSource(root),text=root&&root.querySelector('#mm-text'),log=L.logger.scope('LUNAR.story');
  if(!button||!text||text._twSkipFn||STG_DISPLAY_CONFIG.detectMode()!=='mobile'||L.bridge.pause.active()){
   log.debug('MARION_SKIP_UNAVAILABLE');return false;
  }
  var before=mm.gen;
  L.bridge.pause.game(function(){button.click();});
  var advanced=mm.gen!==before;
  log.info('MARION_SKIP_RESULT',{advanced:advanced});
  return advanced;
 }
 function exitMarion(){
  if(scene()!=='MarionTest'||!window._stgMM||typeof window.stgMMExit!=='function')return false;
  L.logger.scope('LUNAR.story').info('MARION_EXIT',{scene:scene()});
  L.bridge.pause.game(function(){window.stgMMExit();});
  return true;
 }
 L.bridge.chrome={batteryContinue:batteryContinue,endingSelector:endingSelector,endingRoot:endingRoot,endingNext:endingNext,skipMarion:skipMarion,exitMarion:exitMarion,background:background,sceneReady:function(){if(endingRoot()||L.bridge.runReport&&L.bridge.runReport.active()||L.bridge.storyChoices.read())return true;var p=document.querySelector('.passage:not(.passage-out)');return !!(p&&p.querySelector('#stg-rest-root .rest-desc,#stg-rest-root .meditate-sub,#stg-lab-root .lab-node,#stg-blessing-root .arc-dialogue,#stg-encounter-root #enc-text-panel,#stg-body-root #enc-text-panel,#stg-event-root #ev-content,#stg-stomach-fate-root .arc-dialogue,#stg-upgrade-root .upgrade-merlin-name,.mapscreen-title,.header-floor-main,#stg-menu-root button,#stg-mm-root .mm-top-btn,#stg-charsel-root button,#stg-root button'));},reportBackground:function(){return lastBackground&&lastBackground.scope===L.buffer.getScope()&&lastBackground.game===window._STG?{image:lastBackground.image,color:'#08040c'}:null;},story:story,presentation:presentation,subscribe:function(fn){listeners.add(fn);return function(){listeners.delete(fn);};},artCommand:artCommand,install:install};
 install();
})();
