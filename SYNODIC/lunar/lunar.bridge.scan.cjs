/* Deferred native choice handles. No scanner DOM, timers, motion or game fork. */
(function(){'use strict';var L=window.LUNAR,log=L.logger.scope('LUNAR.scan'),pending=null,replaying=false,sequence=0,tokens=new Set(),tokenSequence=0;
 function mobile(){return STG_DISPLAY_CONFIG.detectMode()==='mobile';}
 function root(kind){return Array.from(document.querySelectorAll(kind==='body'?'#stg-body-root':'#stg-encounter-root')).find(function(el){return !el.closest('.passage-out');});}
 function choice(kind,index){
  if(kind==='encounter'){var ev=window.stgCurrentEncounterEv;return ev&&window.stgOrderChoicesByAlignment(ev.choices||[])[index];}
  var ch=(window.STG_BODY_EXPLORATION||{})[window._stgBodyChar],node=ch&&ch.nodes&&ch.nodes[window._stgBodyNode],claims=(window._stgBodyClaims||{})[window._stgBodyChar]||{};
  return node&&window.stgOrderChoicesByAlignment((node.choices||[]).filter(function(c){return !c.claimKey||!claims[c.claimKey];}))[index];
 }
 function bodyImage(c){
  return c&&c.alignment==='logic'&&c.responseText&&((window.STG_SCAN_IMAGES||{})[window._stgBodyChar]||{})[c.claimKey];
 }
 // Presentation shares the live, unclaimed choice order and the same image
 // lookup as capture. A preview must not create a scanner session.
 function hasBodyScan(index){return !!bodyImage(choice('body',index));}
 function cancel(reason){if(!pending)return;log.info('SCAN_CANCELLED',{transaction:pending.id,reason:reason});pending=null;tokens.clear();if(typeof window.stgHeartsStop==='function')window.stgHeartsStop();L.bridge.port.emit(['scan','actions']);}
 function valid(){
  if(!pending)return false;
  if(!mobile()||pending.scope!==L.buffer.getScope()||pending.game!==window._STG||!pending.root.isConnected||pending.root!==root(pending.kind)||pending.root.closest('.passage-out')||pending.session!==window._stgHeartsSession||choice(pending.kind,pending.index)!==pending.choice){cancel('stale-context');return false;}
  return true;
 }
 function read(){if(!valid())return null;return L.adapter.scan.read(pending,pending.session,pending.config,pending.data,!!(window._STG&&_STG.advancedScans),{minimum:Number(window.STG_HEART_SPAWN_INTERVAL_MIN)||1400,maximum:Number(window.STG_HEART_SPAWN_INTERVAL_MAX)||3200,flight:Number(window.STG_HEART_FLIGHT_MS)||16000,limit:Math.max(1,Math.min(2,Number(window.STG_HEART_MAX_ON_SCREEN)||2))});}
 // A narrow read-only artwork descriptor: no reward, story or native art command.
 function inspection(id){if(!valid()||pending.id!==id||!(Number(pending.config.maxClicks)>0)||!(Number(pending.session.clickedTotal)>=Number(pending.config.maxClicks)))return null;return {id:pending.id,image:pending.image};}
 function capture(kind,original,self,args){
  if(!mobile()||replaying)return original.apply(self,args);
  if(valid())return false;
  var c=choice(kind,args[0]),key=kind==='body'?c&&c.claimKey:c&&(c.scanKey||'enc_'+((window.stgCurrentEncounterEv||{}).id||'scan'));
  var image=kind==='body'?bodyImage(c):c&&c.scanImage;
  if(!image)return original.apply(self,args);
  var config=(window.STG_SCAN_HEART_CONFIG||{})[key]||{maxClicks:0},data=(window.STG_SCAN_DATA||{})[key]||{};
  // Replace only the native temporary scanner session, never a game snapshot.
  if(typeof window.stgHeartsStop==='function')window.stgHeartsStop();
  var session=window._stgHeartsSession={clickedTotal:0,heartIdCounter:0,claimKey:key,freezeUsed:false};
  pending={id:'scan-'+(++sequence),scope:L.buffer.getScope(),game:window._STG,root:root(kind),kind:kind,index:args[0],choice:c,original:original,self:self,args:Array.from(args),session:session,key:key,image:L.adapter.images.scan(image),label:c.scanLabel||c.label||'Scan',config:config,data:data};
  if(!pending.root){cancel('missing-root');return false;}
  log.info('SCAN_PENDING',{transaction:pending.id,key:key,kind:kind});L.bridge.port.emit(['scan','actions']);return true;
 }
 function token(id){var value=read();if(!value||value.id!==id||value.complete||!value.maximum||tokens.size>=value.spawn.limit)return null;var key=id+':target-'+(++tokenSequence);tokens.add(key);return key;}
 function release(id,key){if(!valid()||pending.id!==id)return false;return tokens.delete(key);}
 function feedback(name){L.bridge.pause.ui(function(){if(typeof window.stgSfx==='function')window.stgSfx(name);});}
 function hit(id,key){var value=read();if(!value||value.id!==id||value.complete||!tokens.delete(key))return false;pending.session.clickedTotal++;pending.session.heartIdCounter++;feedback('purple');
  var next=read();log.info(next.complete?'SCAN_COMPLETE':'SCAN_REPORT_UNLOCKED',{transaction:id,count:next.count,maximum:next.maximum});L.bridge.port.emit(['scan']);return next;
 }
 function freeze(id){var value=read();if(!value||value.id!==id||!value.freezeAvailable)return false;pending.session.freezeUsed=true;feedback('block');L.bridge.port.emit(['scan']);return true;}
 function suspend(id){if(!valid()||pending.id!==id)return false;tokens.clear();return true;}
 function proceed(id){var value=read();if(!value||value.id!==id)return false;if(!value.canContinue){log.info('SCAN_CONTINUE_BLOCKED',{transaction:id,count:value.count,maximum:value.maximum});return false;}var transaction=pending;pending=null;tokens.clear();replaying=true;
  log.info('SCAN_SETTLE_START',{transaction:id,count:value.count,complete:value.complete});
  try{return L.bridge.pause.game(function(){
   // Native rewards/effects, authored outcome chunks and callback chain run once.
   // The legacy overlay is suppressed only for this synchronous choice replay.
   if(value.complete){
    if(typeof window.stgMarkScanCaptured==='function')window.stgMarkScanCaptured(transaction.key);
    if(typeof transaction.config.grant==='function'&&typeof window.stgGrantFetish==='function'){
     var grant=transaction.config.grant(1);if(grant&&grant.fetish)window.stgGrantFetish('arc.'+transaction.key+'.complete',grant.fetish);
    }
    if(window._stgBodyChar==='arc'&&Array.isArray(window.STG_ARC_MOANS)&&STG_ARC_MOANS.length&&typeof window.stgPlayAudio==='function')window.stgPlayAudio(STG_ARC_MOANS[Math.floor(Math.random()*STG_ARC_MOANS.length)],.7);
   }
   transaction.original.apply(transaction.self,transaction.args);
   log.info('SCAN_SETTLED',{transaction:id,count:value.count,complete:value.complete});L.bridge.port.emit(['scan','actions','story','hud']);return true;
  });}catch(error){log.error('SCAN_SETTLE_FAILED',error,{transaction:id,count:value.count});throw error;}finally{replaying=false;}
 }
 // The retained native overlay owns hit rules, saved progress and the
 // once-per-run reward. Only expose a bounded snapshot and current handles.
 var live=null,angles=['kneel','below','close'];
 function current(){
  if(!mobile())return null;
  var ov=document.getElementById('stg-scan-overlay');
  if(!ov||!ov._rsSpec||!ov.classList.contains('stg-rs')||!window.STG_INSIDE_SCAN_SPECS[ov._rsSpec])return null;
  var parent=ov._rsSpec==='stomach'?document.querySelector('.passage:not(.passage-out) #stg-stomach-root'):root('encounter')||root('body');
  if(!parent||parent.closest('.passage-out'))return null;
  if(!live||live.node!==ov){
   live={id:'interactive-'+(++sequence),node:ov,parent:parent,game:window._STG,diagrams:new Map()};
  }
  return live.parent===parent&&live.game===window._STG?live:null;
 }
 function source(){var ctx=current();return ctx&&ctx.node._rsSpec;}
 function gillyComplete(){
  var ctx=current();
  if(!ctx||ctx.node._rsSpec!=='gillyButt')return false;
  return !!window.stgInsideRectumState('gillyButt').done;
 }
 function interactive(){
  var ctx=current();if(!ctx)return null;
  var ov=ctx.node,key=ov._rsSpec,sp=window.stgInsideScanSpec(key),where=ov._rsWhere;
  var data=window[sp.data],state=window.stgInsideRectumState(key),parts=data.parts;
  var extra=sp.extras(where),gilly=key==='gillyButt',hot=window[typeof sp.hot==='function'?sp.hot(where):sp.hot]||{};
  var variants=(data.partsWhere||{})[where]||{},head=(data.headerWhere||{})[where]||{};
  var reports=[],regions=[],complete=true;
  Object.keys(parts).forEach(function(k){
   var p=parts[k],variant=variants[k]||{},read=!!state.read[k],rect=hot[k];
   if(p.extra&&!extra)return;
   if(!read)complete=false;
   var name=variant.name||p.name,body=read?(variant.text||p.text):'Waiting to be Scanned';
   reports.push({id:k,label:name,body:body,text:name+'\n'+body,unlocked:read});
   if(rect)regions.push({key:k,label:name,read:read,box:rect.slice(0,4)});
  });
  // Preserve discovery order across all three poses. Unread rows follow.
  if(gilly){
   var order=new Map(Object.keys(state.read).map(function(id,i){return [id,i];}));
   reports.sort(function(a,b){return (a.unlocked?order.get(a.id):order.size)-(b.unlocked?order.get(b.id):order.size);});
  }
  if(state.done&&data.trait)reports.push({id:'trait',label:data.trait[0],body:data.trait[1],text:data.trait.join('\n'),unlocked:true});
  var pin=null,src;
  if(gilly)src=window.STG_GILLY_BUTT_SCAN_TPL[where];
  else{
   // Preserve the original animated map and its coordinate system, removing
   // only the dedicated PC marker slot. Never pass live SVG nodes to UI.
   var prefix='STG_INSIDE_'+key.toUpperCase(),tpl=window[prefix+'_TPL'];
   var here=window[prefix+'_HERE']||{},mark=extra&&here[where+'_scat']||here[where]||'';
   var point=/<circle cx="([\d.]+)" cy="([\d.]+)"/.exec(mark);
   if(point)pin={x:+point[1],y:+point[2]};
   if(key==='stomach'){
    var spot=window.stgInsideStomachSpot();pin={x:spot.x,y:spot.y};where=spot.where;
   }
   src=tpl.replace('%%HERE%%','').replace('%%POOP%%',extra?window.STG_INSIDE_RECTUM_POOP||'':'');
   if(pin)pin.y+=60;
  }
  var portrait=sp.portrait?sp.portrait():window.STG_AVERY_BAR_PORTRAIT||(window.STG_PORTRAITS||{}).Avery;
  var artKey=gilly?where:String(extra);
  if(!ctx.diagrams.has(artKey))ctx.diagrams.set(artKey,L.adapter.scan.diagram(src,gilly?0:60,regions,key==='stomach'));
  var diagram=ctx.diagrams.get(artKey);
  regions.forEach(function(r){r.point=diagram.points[r.key]||null;});
  return {id:ctx.id,key:key,interactive:true,readOnly:true,title:sp.title,image:diagram.image,labels:diagram.labels,complete:complete,
   portrait:portrait||'',subject:sp.portraitAlt||'Avery',posture:head.POSTURE||((data.header||[]).find(function(h){return h[0]==='POSTURE';})||[])[1],
   location:gilly?'':(data.where||{})[where]||'',pin:pin,angle:gilly?where:'default',angles:gilly?angles.slice():['default'],
   regions:regions,reports:reports,trait:[]};
 }
 function part(id,key){
  var ctx=current();if(!ctx||ctx.id!==id)return null;
  var ov=ctx.node,model=interactive();
  if(!model.regions.some(function(r){return r.key===key;}))return null;
  return L.bridge.pause.game(function(){
   window.stgInsideRectumPart(ov,key);
   if(!current()||ctx!==live)return null;
   var claim=ov.querySelector('[data-rs-cap]:not(:disabled)');
   if(claim){claim.click();log.info('SCAN_REWARD_CLAIMED',{transaction:id,key:model.key});}
   L.bridge.port.emit(['scan','actions.state','hud']);
   log.info('SCAN_REGION_READ',{transaction:id,region:key});
   return interactive();
  });
 }
 function angle(id,key){
  var ctx=current();
  if(!ctx||ctx.id!==id||ctx.node._rsSpec!=='gillyButt'||!angles.includes(key))return null;
  window.stgGlScanSetPose(ctx.node,key);
  log.debug('SCAN_ANGLE',{transaction:id,angle:key});
  return interactive();
 }
 function installInteractive(){
  var info=window.stgInsideRectumInfo,hide=window.stgHideScanOverlay;
  if(!info||info._lunarScan)return;
  window.stgInsideRectumInfo=function(ov,type){
   if(!mobile()||!ov||!ov._rsSpec)return info.apply(this,arguments);
   L.bridge.native.suppress(ov);
   // Skip the desktop typewriter timers. The native claim listener is
   // installed synchronously by the same readout.
   var result=info.call(this,ov);
   if(!type)queueMicrotask(function(){if(mobile()&&ov.isConnected)L.bridge.port.emit(['scan','location']);});
   return result;
  };
  window.stgInsideRectumInfo._lunarScan=true;
  window.stgHideScanOverlay=function(){
   var had=!!live;live=null;
   var result=hide.apply(this,arguments);
   if(had&&mobile())L.bridge.port.emit(['scan','location']);
   return result;
  };
 }
 // Hand off only after the original desktop overlay has finished leaving.
 // The game drops its id at fade-out start, before removing the node.
 var desktopScan=null;
 function retainDesktop(){
  if(desktopScan)return true;
  var node=document.getElementById('stg-scan-overlay');
  if(!node||!node.parentNode)return false;
  desktopScan=node;
  log.info('DESKTOP_SCAN_HANDOFF_DEFERRED');
  var observer=new MutationObserver(function(){
   if(node.isConnected)return;
   observer.disconnect();desktopScan=null;
   log.info('DESKTOP_SCAN_HANDOFF_READY');
   window.dispatchEvent(new Event('stg-display-config-change'));
  });
  observer.observe(node.parentNode,{childList:true});
  return true;
 }
 function install(){
  installInteractive();
  // Read-only legacy gallery dismissal must not discard a pending story scan.
  var stop=window.stgHeartsStop;if(typeof stop==='function'&&!stop._lunarScan){var stopWrapper=function(){var saved=pending&&pending.scope===L.buffer.getScope()&&pending.game===window._STG&&pending.root.isConnected&&!pending.root.closest('.passage-out')?pending.session:null;var result=stop.apply(this,arguments);if(saved)window._stgHeartsSession=saved;return result;};Object.assign(stopWrapper,stop);stopWrapper._lunarScan=true;window.stgHeartsStop=stopWrapper;}
  [['stgBodyExplorationChoose','body'],['stgEncounterEventChoose','encounter']].forEach(function(entry){var original=window[entry[0]];if(typeof original!=='function'||original._lunarScan)return;var wrapped=function(){return capture(entry[1],original,this,arguments);};Object.assign(wrapped,original);wrapped._lunarScan=true;window[entry[0]]=wrapped;});
  var show=window.stgShowScanOverlay;if(typeof show==='function'&&!show._lunarScan){var wrapper=function(){try{if(mobile()&&replaying)return;return show.apply(this,arguments);}catch(error){if(L.recovery)L.recovery.remember(error);throw error;}};Object.assign(wrapper,show);wrapper._lunarScan=true;window.stgShowScanOverlay=wrapper;}
 }
 L.bridge.scan=Object.freeze({install:install,retainDesktop:retainDesktop,source:source,interactive:interactive,part:part,angle:angle,gillyComplete:gillyComplete,hasBodyScan:hasBodyScan,read:read,inspection:inspection,token:token,release:release,hit:hit,freeze:freeze,suspend:suspend,proceed:proceed,cancel:cancel});
 window.addEventListener('LUNAR-navigation',function(e){if(e.detail&&e.detail.type===':passageinit')cancel('navigation');});
 window.addEventListener('stg-display-config-change',function(){if(!mobile())cancel('mode-change');});
})();
