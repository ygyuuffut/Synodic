/* Narrow native change descriptions and scalar reads. No presentation work. */
(function(){'use strict';var L=window.LUNAR,last=null;
 var domains=['neura','labNotice','runReport','map','combat','player','player.hp','player.status','enemy','enemy.hp','enemy.status','hand','cards','cards.panel','selection','actions','actions.state','collectedData','scan','story','story.presentation','resources.encounter','resources.background','dialogue','shop','shop.balance','shop.items','hud','scene','mods','mainMenu','location','location.nearby','location.legend','compatibility'];
 // Do not call stgDataMax here. It can migrate the save, and Development
 // Mode overrides its spendable ceiling while native cap rewards still accrue.
 function dataCap(g){
  if(!Number.isFinite(window.STG_DATA_MAX))return;
  return window.STG_DATA_MAX+(g._dataCapPerm||0)+(g._dataCapBonus||0);
 }
 function power(g){
  if(!window.STG_BATTERY)return;
  return typeof window.stgBattery==='function'?window.stgBattery():g.battery;
 }
 function scalars(){var g=window._STG||{},p=g.player||{},e=g.enemy||{};return {player:{hp:p.hp,maxHp:p.maxHp,data:p.data,dataCap:dataCap(g),power:power(g),chaos:p.chaos,grace:p.grace,block:p.block},enemy:{hp:e.hp,maxHp:e.maxHp,block:e.block},energy:g.energy};}
 function stamp(){var g=window._STG||{},v=scalars();v.location=L.bridge.location.stamp();v.mapIdentity=L.bridge.map.identity();v.game=g;v.hand=g.hand;v.enemyRef=g.enemy;v.scope=L.buffer.getScope();v.passage=window.SugarCube&&SugarCube.State&&SugarCube.State.passage;return v;}

 // Observe confirmed values at the native update boundary, independently of
 // the capture seed. Capture may happen before the notification is delivered.
 var statisticsListeners = new Set(), previousStatistics = null;
 var statisticChanges = [], statisticReset = false, statisticDelivery = false;
 var playerStatistics = ['data', 'chaos', 'grace'];
 var fetishStatistics = ['feet', 'mouth', 'butt', 'pussy'];
 function publishStatistics(){
  if(statisticDelivery)return;
  statisticDelivery=true;
  queueMicrotask(function(){
   statisticDelivery=false;
   var batch=Object.freeze({reset:statisticReset,changes:Object.freeze(statisticChanges)});
   statisticReset=false;
   statisticChanges=[];
   statisticsListeners.forEach(function(listener){listener(batch);});
  });
 }
 function resetStatistics(){
  if(!previousStatistics)return;
  previousStatistics=null;
  statisticChanges=[];
  statisticReset=true;
  publishStatistics();
 }
 function actorStatistics(game, actor){
  return {affinity:game[actor+'LovePool']??0,hp:game[actor+'HpPool'],maximum:game[actor+'HpPoolMax']};
 }
 function recordStatistic(kind,before,value,subject){
  if(!Number.isFinite(before)||!Number.isFinite(value)||before===value)return;
  statisticChanges.push(Object.freeze({kind:kind,subject:subject||null,delta:value-before,value:value}));
 }
 // STG debits synchronously, before committing the shop transaction. The
 // current batch includes either the observed balance change or DEV's locked
 // write. On success annotate just that debit before microtask delivery.
 function shopPayment(){
  var batch=statisticChanges,start=batch.length;
  return function(offer){
   if(batch!==statisticChanges)return;
   for(var i=start;i<batch.length;i++){
    var change=batch[i];
    if(change.kind!=='data'||change.delta>=0||change.purchase)continue;
    batch[i]=Object.freeze(Object.assign({},change,{purchase:offer.id}));
    L.logger.scope('LUNAR.updates').info('UPGRADE_PAYMENT',{offer:offer.id,amount:-change.delta,locked:!!change.locked});
    return;
   }
  };
 }
 // A replenished balance cannot represent the action that caused the
 // debit. Only the active run can report a locked transaction. Ignore setup,
 // projections, gallery previews and developer shortcuts that seed a run.
 function lockedChange(game,kind,delta,limit){
  var before=previousStatistics;
  if(!statisticsListeners.size||!before||!before.development||before.game!==game||
    before.scope!==L.buffer.getScope()||!Number.isFinite(delta)||!delta||!Number.isFinite(limit))return;
  statisticChanges.push(Object.freeze({kind:kind,subject:null,delta:delta,value:limit,locked:true}));
  publishStatistics();
 }
 // A recharge and a run death both replace _STG. Carry only the two
 // affected ceilings across that exact reset, never across new/load.
 var watchingReset=false, resets=new WeakMap();
 function watchReset(){
  if(watchingReset||typeof window.stgRunDeathReset!=='function')return;
  var original=window.stgRunDeathReset;
  window.stgRunDeathReset=function(){
   var game=window._STG,before=scalars().player;
   var result=original.apply(this,arguments);
   if(window._STG&&game!==window._STG)resets.set(window._STG,before);
   return result;
  };
  Object.assign(window.stgRunDeathReset,original);
  watchingReset=true;
 }
 function compareActor(name,before,after){
  recordStatistic('affinity',before.affinity,after.affinity,name);
  // A first reading at the native cap initializes the pool. A cap migration
  // is likewise different from healing the same pool in the story.
  if(!Number.isFinite(before.maximum)||before.maximum===after.maximum)
   recordStatistic('health',before.hp??after.maximum,after.hp,name);
 }
 function observeStatistics(next){
  if(!statisticsListeners.size)return;
  // Marion owns a separate story ledger. STG replaces V on Play Again.
  // Only confirmed changes on that same ledger can produce a gain.
  if(next.passage==='MarionTest'){
   var v=window._stgMM&&window._stgMM.V;
   if(!v){resetStatistics();return;}
   if(previousStatistics&&previousStatistics.marion!==v)resetStatistics();
   var prior=previousStatistics,stats=L.adapter.chrome.marionStats(v);
   previousStatistics={marion:v,values:stats};
   if(prior){
    Object.keys(stats).forEach(function(kind){if(stats[kind]>prior.values[kind])recordStatistic(kind,prior.values[kind],stats[kind]);});
    if(statisticChanges.length)publishStatistics();
   }
   return;
  }
  if(!next.game.player||!next.passage||/^(Start|Menu|CharacterSelect)$/.test(next.passage)){
   resetStatistics();
   return;
  }
  watchReset();
  var replacement=resets.get(next.game),dev=!!(L.bridge.development&&L.bridge.development.enabled());
  resets.delete(next.game);
  var priorRun=previousStatistics;
  if(priorRun&&(next.game!==priorRun.game||next.scope!==priorRun.scope||dev!==priorRun.development))resetStatistics();
  var fetish=next.game.fetish||{};
  var savannah=next.passage==='EncounterEvent'&&window._stgSavDone?window._stgSavAsked:null;
  var current={game:next.game,scope:next.scope,player:next.player,development:dev,
   fetishes:fetishStatistics.map(function(key){return fetish[key]??0;}),
   avery:actorStatistics(next.game,'avery'),gilly:actorStatistics(next.game,'gilly'),
   savannah:savannah,savannahAffinity:savannah?window._stgSavLove:null};
  var before=previousStatistics;
  previousStatistics=current;
  if(!before){
   if(replacement&&priorRun&&priorRun.scope===next.scope){
    if(!dev)recordStatistic('power',replacement.power,current.player.power);
    recordStatistic('dataCap',replacement.dataCap,current.player.dataCap);
   }else if(dev&&(!priorRun||!priorRun.development||priorRun.scope!==next.scope)){
    statisticChanges.push(Object.freeze({kind:'development'}));
   }
   if(statisticChanges.length)publishStatistics();
   return;
  }
  recordStatistic('dataCap',before.player.dataCap,current.player.dataCap);
  // The player has no named encounter pool. Keep null as the subject and
  // compare real HP only (including healing capped by the native game).
  if(!dev){
   recordStatistic('health',before.player.hp,current.player.hp);
   recordStatistic('power',before.player.power,current.player.power);
   playerStatistics.forEach(function(kind){recordStatistic(kind,before.player[kind]??0,current.player[kind]??0);});
  }
  fetishStatistics.forEach(function(kind,index){recordStatistic(kind,before.fetishes[index],current.fetishes[index]);});
  compareActor('Avery',before.avery,current.avery);
  compareActor('Gilly',before.gilly,current.gilly);
  if(savannah&&before.savannah===savannah)recordStatistic('affinity',before.savannahAffinity,current.savannahAffinity,'Savannah');
  if(statisticChanges.length)publishStatistics();
 }
 function subscribeStatistics(listener){
  statisticsListeners.add(listener);
  return function(){statisticsListeners.delete(listener);};
 }
 function infer(){var next=stamp(),out=[];if(!last||next.scope!==last.scope||next.game!==last.game||next.passage!==last.passage)out.push('scene');else{
  if(next.mapIdentity!==last.mapIdentity)out.push('scene');
  if(next.location.slice(0,3).some(function(value,i){return value!==last.location[i];}))out.push('location');
  if(next.location.slice(3).some(function(value,i){return value!==last.location[i+3];}))out.push('location.nearby');
  if(next.player.hp!==last.player.hp||next.player.maxHp!==last.player.maxHp)out.push('player.hp');
  if(next.player.block!==last.player.block)out.push('player.status');
  if(next.player.data!==last.player.data)out.push('shop.balance','hud');
  if(next.player.power!==last.player.power||next.player.dataCap!==last.player.dataCap||next.player.chaos!==last.player.chaos||next.player.grace!==last.player.grace||next.energy!==last.energy)out.push('hud');
  if(next.enemy.hp!==last.enemy.hp||next.enemy.maxHp!==last.enemy.maxHp)out.push('enemy.hp');
  if(next.enemy.block!==last.enemy.block)out.push('enemy.status');
  if(next.hand!==last.hand)out.push('hand');
  if(next.enemyRef!==last.enemyRef)out.push('enemy');
 }last=next;observeStatistics(next);return out;}
 function describe(node,type,attribute,oldValue){
  var el=node&&node.nodeType===1?node:node&&node.parentElement;if(!el)return null;
  if(L.bridge.neura&&L.bridge.neura.owns(el))return {domains:['neura'],targets:[],full:false};
  if(L.bridge.labNotice&&L.bridge.labNotice.owns(el))return {domains:['labNotice'],targets:[],full:false};
  if(el.closest('[data-MOONSHINE-owned],[data-HECATE-owned]'))return null;
  if(el.closest('#stg-mm-root'))return {domains:['story','actions'],targets:[],full:false};
  if(type==='attributes'&&attribute==='class'){
   if(L.bridge.effects&&L.bridge.effects.classCue(el,oldValue))return {domains:[],targets:[],full:false};
   var token=el===document.body?'stg-body-art-entering':el.id==='enc-text-panel'&&el.closest('#stg-encounter-root')?'enc-interstitial-hidden':null;
   if(token){var before=String(oldValue||'').split(/\s+/).filter(Boolean),after=Array.from(el.classList);
    if(before.filter(function(c){return c!==token;}).join(' ')===after.filter(function(c){return c!==token;}).join(' ')&&(el!==document.body||document.querySelector('.passage:not(.passage-out) :is(#stg-encounter-root,#stg-body-root)')))return {domains:['story.presentation'],targets:[],full:false};
   }
  }
  if((el===document.documentElement||el===document.body)&&/^(lang|dir|translate)$/.test(attribute||''))return null;
  if(/^(data-lunar-source|aria-hidden|translate)$/.test(attribute||'')&&el._lunarSourceHidden)return null;
  if(L.bridge.runReport&&L.bridge.runReport.owns(el))return {domains:['runReport'],targets:[],full:false};
  if(el.closest(L.bridge.chrome&&L.bridge.chrome.endingSelector||'#stg-defeat-cine')){
   if(type==='attributes'&&attribute==='style')return {domains:el.matches('[id^="cine-bg"],[id^="lsc-"],#cine-menu,#enc-text-panel,#mdv-menu,#mdv-bg,.gl-sw-bg,#cine-gulp-word,#mdv-box,#mdv-box>*,#cine-box,#cine-box>*,.gl-sw-box')?['story','actions','story.presentation']:[],targets:[],full:false};
   return {domains:['story','actions'],targets:[],full:false};
  }
  if(L.bridge.storyChoices.contains(el))return {domains:['story','actions'],targets:[],full:false};
  if(type==='attributes'&&attribute==='disabled'&&el.matches('button,input'))return {domains:['actions.state'],targets:[{key:L.bridge.native.key(el),domain:'actions.state',kind:'state'}],full:false};
  if(type==='attributes'&&/^(style|class)$/.test(attribute||'')&&el.closest('#stg-root.stg-fullbg .stg-fg'))return {domains:[],targets:[],full:false};
  if(el.closest('#stg-root.stg-fullbg .stg-fg'))return {domains:['combat','hand','hud'],targets:[],full:false};
  if(el.closest('.submap-svg-wrap'))return {domains:['map'],targets:[],full:false};
  if(type==='childList'&&el.matches('#stg-mapscreen-root,#stg-stomach-root,#stg-lab-root'))return {domains:L.bridge.map.hasScaffold(el)?['map','location','location.nearby']:['scene'],targets:[],full:!L.bridge.map.hasScaffold(el)};
  if(type==='attributes'&&attribute==='style'&&el.closest('#stg-mapscreen-root,#stg-stomach-root,#stg-lab-root')&&el.matches('.mapscreen-body,.mapscreen-fixedtop'))return {domains:[],targets:[],full:false};
  if(type==='attributes'&&attribute==='style'&&el.matches('.ev-bg,.rest-bg,#blessing-bg-el,#upgrade-bg-el,.stg-body-bg-layer,.stomach-bg-layer'))return {domains:['resources.background'],targets:el.matches('#stg-encounter-root .ev-bg,#stg-rest-root .rest-bg')?[]:[{key:L.bridge.native.key(el),domain:'resources.background',kind:'state'}],full:false};
  if(el.closest('.stg-nearby-panel'))return {domains:['location.nearby'],targets:[],full:false};
  if(el.closest('.map-legend-inline'))return {domains:['location.legend'],targets:[],full:false};
  if(el.closest('.mapscreen-title,.header-floor-main'))return {domains:['location'],targets:[],full:false};
  var panel=el.closest('#stg-panel,.stg-neura-choose');if(panel&&L.bridge.cardPanel&&L.bridge.cardPanel.owns(panel))return {domains:['cards.panel'],targets:[],full:false};
  if(el.closest('#stg-rest-root'))return {domains:['story','actions'],targets:[],full:false};
  if(el.closest('#avery-love-wrap,#fate-avery-wrap,.avery-love-wrap.fate-avery-bar'))return {domains:['story'],targets:[],full:false};
  var unit=el.closest('#arc-dlg-text,#enc-text,#ev-text,#body-sense-host,#enc-sense-text'),domain='dialogue';
  if(!unit){unit=el.closest('.arc-dlg-opts,.blessing-actions,.enc-choices,.ev-choices,#enc-choices,.enc-sense-row');domain='actions';}
  if(!unit){unit=el.closest('.hand');domain='hand';}
  if(!unit){unit=el.closest('.enemy-stats-hp-row');domain='enemy.hp';}
  if(!unit&&/^stg-enemy-(?:hp|love|block|barrier)/.test(el.id)){unit=el;domain='enemy.hp';}
  if(!unit&&/^stg-player-(?:hp|love|block|barrier|energized)/.test(el.id)){unit=el;domain='player.hp';}
  if(!unit){unit=el.closest('.stg-mobile-top-hud,#stg-top-hud,#stg-banner');domain='hud';}
  if(!unit&&type==='attributes'&&attribute==='disabled'&&el.matches('button,input')){unit=el;domain='selection';}
  if(!unit)return {domains:['compatibility'],targets:[],full:true};
  var key=L.bridge.native&&L.bridge.native.key(unit);return {domains:[domain],targets:key?[{key:key,domain:domain,kind:type==='attributes'?'state':'content'}]:[],full:false};
 }
 L.bridge.updates={lockedChange:lockedChange,shopPayment:shopPayment,domains:Object.freeze(domains),infer:infer,seed:function(){last=stamp();},scalars:scalars,describe:describe,subscribeStatistics:subscribeStatistics};
})();
