/* Native choice and readout lifetimes. MOONSHINE owns the mobile scanner. */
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
 function cancel(reason){
  if(!pending)return;
  var prior=pending;pending=null;tokens.clear();
  log.info('SCAN_CANCELLED',{transaction:prior.id,reason:reason});
  if(prior.session===window._stgHeartsSession&&typeof window.stgHeartsStop==='function')window.stgHeartsStop();
  L.bridge.port.emit(['scan','actions']);
 }
 function sameResponse(transaction){
  return !window._stgGalReplay&&transaction.game.player&&
   (transaction.kind==='body'?transaction.character===window._stgBodyChar&&transaction.nodeKey===window._stgBodyNode:
    transaction.kind==='encounter'?transaction.event===window.stgCurrentEncounterEv:true);
 }
 function sameStory(transaction){
  if(!transaction.resumed)return choice(transaction.kind,transaction.index)===transaction.choice;
  // The desktop choice is already consumed. Its response, not the old
  // visible choice index, is the lifetime of the remaining heart targets.
  return transaction.session.claimKey===transaction.key&&sameResponse(transaction);
 }
 function valid(){
  if(!pending)return false;
  if(!mobile()||pending.scope!==L.buffer.getScope()||pending.game!==window._STG||!pending.root.isConnected||pending.root!==root(pending.kind)||pending.root.closest('.passage-out')||pending.session!==window._stgHeartsSession||!sameStory(pending)){cancel('stale-context');return false;}
  if(pending.resumed&&!pending.image)pending.image=L.adapter.images.scan(pending.art);
  return true;
 }
 function read(){if(!valid())return null;return L.adapter.scan.read(pending,pending.session,pending.config,pending.data,!!(window._STG&&_STG.advancedScans),{minimum:Number(window.STG_HEART_SPAWN_INTERVAL_MIN)||1400,maximum:Number(window.STG_HEART_SPAWN_INTERVAL_MAX)||3200,flight:Number(window.STG_HEART_FLIGHT_MS)||16000,limit:Math.max(1,Math.min(2,Number(window.STG_HEART_MAX_ON_SCREEN)||2))});}
 // A narrow read-only artwork descriptor: no reward, story or native art command.
 function inspection(id){if(!valid()||pending.id!==id||!(Number(pending.config.maxClicks)>0)||!(Number(pending.session.clickedTotal)>=Number(pending.config.maxClicks)))return null;return {id:pending.id,image:pending.image};}
 function capture(kind,original,self,args){
  if(!mobile()||replaying)return original.apply(self,args);
  if(valid()){
   // A retired Body index may now point at a different unclaimed option.
   var list=pending.resumed&&pending.root.querySelector('#enc-choices');
   if(!list||list.style.display==='none'||pending.kind!==kind||choice(kind,args[0])===pending.choice)return false;
   cancel('new-choice');
  }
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
  var next=read();
  if(next.complete&&pending.resumed&&pending.finish){
   // Only the last newly earned hit can finish the native capture. No
   // choice callback, data payment, or response playback belongs here.
   var finish=pending.finish;pending.finish=null;
   L.bridge.pause.game(function(){finish.call(window);});
   log.info('SCAN_DESKTOP_COMPLETION',{transaction:id,captured:!!window._stgScanCompletionGrantFired});
  }
  log.info(next.complete?'SCAN_COMPLETE':'SCAN_REPORT_UNLOCKED',{transaction:id,count:next.count,maximum:next.maximum});L.bridge.port.emit(['scan']);return next;
 }
 function freeze(id){var value=read();if(!value||value.id!==id||!value.freezeAvailable)return false;pending.session.freezeUsed=true;feedback('block');L.bridge.port.emit(['scan']);return true;}
 function suspend(id){if(!valid()||pending.id!==id)return false;tokens.clear();return true;}
 function proceed(id){var value=read();if(!value||value.id!==id)return false;if(value.resumed||!value.canContinue){log.info('SCAN_CONTINUE_BLOCKED',{transaction:id,count:value.count,maximum:value.maximum,resumed:value.resumed});return false;}var transaction=pending;pending=null;tokens.clear();replaying=true;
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
 function parentFor(ov){
  return ov._rsSpec==='stomach'?document.querySelector('.passage:not(.passage-out) #stg-stomach-root'):root('encounter')||root('body');
 }
 function interactiveContext(ov,parent,resumed){
  return {id:'interactive-'+(++sequence),node:ov,parent:parent,game:window._STG,
   kind:ov._rsSpec==='stomach'?'map':parent.id==='stg-body-root'?'body':'encounter',
   event:window.stgCurrentEncounterEv,character:window._stgBodyChar,nodeKey:window._stgBodyNode,
   scope:L.buffer.getScope(),resumed:resumed,diagrams:new Map()};
 }
 function current(){
  if(!mobile())return null;
  if(live&&live.resumed&&!sameResponse(live))live=null;
  if(window._stgGalReplay)return null;
  var ov=document.getElementById('stg-scan-overlay');
  if(!ov&&live&&live.resumed)ov=live.node;
  if(!ov||!ov._rsSpec||!ov.classList.contains('stg-rs')||!(window.STG_INSIDE_SCAN_SPECS||{})[ov._rsSpec])return null;
  var parent=parentFor(ov);
  if(live&&live.node===ov){
   if(live.parent===parent&&live.game===window._STG&&live.scope===L.buffer.getScope())return live;
   if(live.resumed)live=null;
   return null;
  }
  if(!parent||parent.closest('.passage-out'))return null;
  live=interactiveContext(ov,parent,false);
  return live;
 }
 function source(){var ctx=current();return ctx&&ctx.node._rsSpec;}
 function resumedInteractive(){
  var ctx=current();
  if(!ctx||!ctx.resumed||ctx.node._rsSpec==='stomach')return null;
  return {id:ctx.id,complete:!!window.stgInsideRectumState(ctx.node._rsSpec).done};
 }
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
  var info=window.stgInsideRectumInfo,hide=window.stgHideScanOverlay,open=window.stgInsideRectumScan;
  if(!info||info._lunarScan)return;
  // Skip-to-end can run the same chunk's onShow again. A desktop-to-mobile
  // readout is detached, so STG's usual getElementById reuse path cannot
  // see it. Refresh that same location without scheduling a second window.
  if(typeof open==='function')window.stgInsideRectumScan=function(where,key){
   var ctx=live&&live.resumed&&current();
   if(!ctx||ctx.node._rsSpec!==(key||'rectum'))return open.apply(this,arguments);
   ctx.node._rsWhere=where||window.stgInsideScanSpec(ctx.node._rsSpec).where;
   window.stgInsideRectumInfo(ctx.node);
   L.bridge.port.emit(['scan','location']);
  };
  window.stgInsideRectumInfo=function(ov,type){
   if(!mobile()||!ov||!ov._rsSpec)return info.apply(this,arguments);
   if(ov.isConnected)L.bridge.native.suppress(ov);
   // Skip the desktop typewriter timers. The native claim listener is
   // installed synchronously by the same readout.
   var result=info.call(this,ov);
   if(!type)queueMicrotask(function(){if(mobile()&&ov.isConnected)L.bridge.port.emit(['scan','location']);});
   return result;
  };
  window.stgInsideRectumInfo._lunarScan=true;
  window.stgHideScanOverlay=function(){
   var had=!!live;live=null;
   if(pending&&pending.resumed)cancel('native-close');
   var result=hide.apply(this,arguments);
   if(had&&mobile())L.bridge.port.emit(['scan','location']);
   return result;
  };
 }
 // A desktop-only boot need not have installed any scanner hooks yet. Read
 // the native live session and the authored response, including a Body
 // choice already filtered out of the visible list by its claim.
 function desktopStory(){
  var session=window._stgHeartsSession,key=session&&session.claimKey;
  var config=(window.STG_SCAN_HEART_CONFIG||{})[key],data=(window.STG_SCAN_DATA||{})[key];
  if(!key||!config||!data||typeof window.stgScanRefreshDataReadout!=='function')return null;
  var body=root('body'),kind=body?'body':'encounter',parent=body||root('encounter');
  if(!parent)return null;
  var character=window._stgBodyChar,node=window._stgBodyNode,ev=window.stgCurrentEncounterEv;
  var ch=(window.STG_BODY_EXPLORATION||{})[character],page=body?ch&&ch.nodes&&ch.nodes[node]:ev;
  var c=page&&(page.choices||[]).find(function(option){
   return body?option.claimKey===key:option.scanKey===key;
  });
  var art=body?bodyImage(c):c&&c.scanImage;
  if(!art)return null;
  return {id:'scan-'+(++sequence),resumed:true,scope:L.buffer.getScope(),game:window._STG,
   root:parent,kind:kind,character:character,nodeKey:node,event:ev,choice:c,session:session,
   key:key,art:art,label:c.scanLabel||c.label||'Scan',config:config,data:data,
   finish:!window._stgScanCompletionGrantFired&&session.clickedTotal<config.maxClicks?window.stgScanRefreshDataReadout:null};
 }
 function retiredClick(event){event.stopImmediatePropagation();event.preventDefault();}
 function retireDesktop(node){
  // An old detached heart listener would otherwise credit the next session.
  node.querySelectorAll('button,.stg-heart,.stg-rs-hot').forEach(function(el){
   el.addEventListener('click',retiredClick,true);
   if(el._stgPingT)clearTimeout(el._stgPingT);
  });
  var info=node.querySelector('.stg-rs-info');
  if(info&&info._twTimers){info._twTimers.forEach(clearTimeout);info._twTimers=[];}
  // Native hide releases the freeze/spawn timers and animations. Its 280ms
  // decorative exit cannot straddle the change of renderer.
  window.stgHideScanOverlay();
  node.remove();
  window.stgScanRefreshDataReadout=null;
 }
 function handoffDesktop(){
  var node=document.getElementById('stg-scan-overlay');
  document.querySelectorAll('.stg-scan-overlay.stg-scan-leaving').forEach(function(el){el.remove();});
  if(!node||!node.isConnected)return;
  try{
   install();
   var gallery=!!window._stgScanGallery||!!window._stgGalReplay;
   var eligible=!gallery&&window._STG&&window._STG.player;
   var spec=node._rsSpec,story=null,map=null;
   if(eligible&&spec&&node.classList.contains('stg-rs')&&(window.STG_INSIDE_SCAN_SPECS||{})[spec]){
    var parent=parentFor(node);
    // Native region/pose commands take the original readout as a handle.
    // Retain it detached until its parent, run or native scan is retired.
    if(parent)map=interactiveContext(node,parent,true);
   }else if(eligible&&!spec)story=desktopStory();
   retireDesktop(node);
   if(gallery)document.body.classList.remove('gal-scan-up');
   if(story){
    pending=story;tokens.clear();window._stgHeartsSession=story.session;
   }
   live=map;
   log.info('DESKTOP_SCAN_HANDOFF',{source:gallery?'gallery':map?spec:story?story.kind:'closed',
    transaction:story?story.id:map?map.id:null,count:story?story.session.clickedTotal:0});
   L.bridge.port.emit(['scan','actions','location']);
  }catch(error){log.error('DESKTOP_SCAN_HANDOFF_FAILED',error);throw error;}
 }
 function install(){
  installInteractive();
  // Read-only legacy gallery dismissal must not discard a pending story scan.
  var stop=window.stgHeartsStop;if(typeof stop==='function'&&!stop._lunarScan){var stopWrapper=function(){var saved=pending&&pending.scope===L.buffer.getScope()&&pending.game===window._STG&&pending.root.isConnected&&!pending.root.closest('.passage-out')?pending.session:null;var result=stop.apply(this,arguments);if(saved)window._stgHeartsSession=saved;return result;};Object.assign(stopWrapper,stop);stopWrapper._lunarScan=true;window.stgHeartsStop=stopWrapper;}
  [['stgBodyExplorationChoose','body'],['stgEncounterEventChoose','encounter']].forEach(function(entry){var original=window[entry[0]];if(typeof original!=='function'||original._lunarScan)return;var wrapped=function(){return capture(entry[1],original,this,arguments);};Object.assign(wrapped,original);wrapped._lunarScan=true;window[entry[0]]=wrapped;});
  var show=window.stgShowScanOverlay;if(typeof show==='function'&&!show._lunarScan){var wrapper=function(){try{if(mobile()&&replaying)return;return show.apply(this,arguments);}catch(error){if(L.recovery)L.recovery.remember(error);throw error;}};Object.assign(wrapper,show);wrapper._lunarScan=true;window.stgShowScanOverlay=wrapper;}
 }
 L.bridge.scan=Object.freeze({install:install,handoffDesktop:handoffDesktop,resumedInteractive:resumedInteractive,source:source,interactive:interactive,part:part,angle:angle,gillyComplete:gillyComplete,hasBodyScan:hasBodyScan,read:read,inspection:inspection,token:token,release:release,hit:hit,freeze:freeze,suspend:suspend,proceed:proceed,cancel:cancel});
 window.addEventListener('LUNAR-navigation',function(e){if(e.detail&&e.detail.type===':passageinit'){live=null;cancel('navigation');}});
 window.addEventListener('stg-display-config-change',function(){if(!mobile()){live=null;cancel('mode-change');}});
})();
