/* Native picker/deck callback lifetime. Visible composition belongs to MOONSHINE. */
(function(){'use strict';var L=window.LUNAR,life=null,sequence=0,owned=new WeakSet(),log=L.logger.scope('LUNAR.cards');
 var alignment=null, exitingAlignment=false;
 function passage(){return document.querySelector('.passage:not(.passage-out)');}
 function valid(id){
  if(!life||id&&life.id!==id||life.consumed)return null;
  if(life.kind==='receipt')return alignmentState()===life.transaction?life:null;
  return (life.kind==='rewardDone'||life.root.isConnected)&&life.scope===L.buffer.getScope()&&life.game===window._STG&&life.passage===passage()&&!life.root.classList.contains('stg-panel-closing')?life:null;
 }
 function publish(root,cards,kind,opts){
  if(!root)return;
  var current=passage(),shift=kind==='pick'&&/^Shift a Card(?: \(\d+ of \d+\))?$/.test(opts.title);
  var encounter=shift&&current&&current.querySelector('#stg-encounter-root')&&window.stgCurrentEncounterEv;
  if(encounter&&!(encounter.choices||[]).some(function(choice){return choice.effect&&choice.effect.shiftAlignment;}))encounter=null;
  owned.add(root);
  if(STG_DISPLAY_CONFIG.detectMode()==='mobile')L.bridge.native.suppress(root);
  life={id:'card-panel-'+(++sequence),root:root,cards:cards.slice(),kind:kind,
   title:kind==='deck'?'View Deck':shift?'Reverse Alignment':opts.title||'Choose a Card',
   alignment:shift,encounter:encounter,review:shift&&!!(encounter||current&&current.querySelector('#stg-rest-root')),
   sources:opts.sources,cancel:kind==='deck'||!!opts.cancellable,scope:L.buffer.getScope(),game:window._STG,passage:current,consumed:false};
  log.info('CARD_PANEL_OPEN',{id:life.id,kind:kind,count:cards.length});L.bridge.port.emit(['cards.panel']);
 }
 // 033. Bind only live choices emitted by the game, including its decline action.
 var receiving=null;
 function rewards(keys){
  var root=document.getElementById('stg-card-picker');if(!root)return;
  var cards=(keys||[]).map(function(key){
   if(typeof key==='string'&&key.startsWith('boon:')){
    var boon=(window.STG_BOONS||[]).find(function(b){return b&&b.id===key.slice(5);});
    return boon&&{name:boon.title,desc:boon.desc,boonId:boon.id,type:'upgrade',unplayable:true};
   }
   return (window.STG_CARD_TEMPLATES||{})[key];
  }).filter(Boolean);
  var sources=Array.from(root.querySelectorAll('.stg-picker-card')),decline=root.querySelector('.stg-card-picker-decline');
  if(cards.length!==sources.length)return;
  if(decline){sources.push(decline);cards.push({name:'NONE',decline:true});}
  publish(root,cards,'reward',{title:'Select Card to Gain',sources:sources});
 }
 // Only replace the synchronous gain presentation owned by the current picker.
 // Continue owns the original completion exactly once, scoped to this passage.
 function receiveReward(card,resume){
  var c=receiving;if(!c||!card||life!==c||c.root.isConnected)return false;
  life=Object.assign({},c,{id:'card-panel-'+(++sequence),kind:'rewardDone',cards:[card],sources:null,resume:resume,consumed:false});
  return true;
 }
 function install(){
  ['stgShowCardPicker','stgOpenDeckEvent','stgShowRewardPicker'].forEach(function(name){
   var original=window[name];if(typeof original!=='function'||original._lunarCardPanel)return;
   var wrapped=function(){
    // A delayed offer can arrive while the player is in desktop mode. Remember
    // the real source without hiding it or taking over native desktop clicks.
    if(name==='stgShowRewardPicker'){
     var keys=arguments[0],done=arguments[1];
     var rewardResult=original.call(this,keys,function(){
      // A decline has no native card-gain callback. Keep its NONE receipt too.
      if(receiving&&receiving.choice.decline&&receiveReward(receiving.choice,done))return;
      if(typeof done==='function')done();
     });
     rewards(keys);return rewardResult;
    }
    if(STG_DISPLAY_CONFIG.detectMode()!=='mobile')return original.apply(this,arguments);
    var catalog=window._stgCompCatalog,start=catalog?catalog.length:0,result=original.apply(this,arguments);
    var panel=document.querySelector('#stg-panel:not(.stg-panel-closing)');
    if(name==='stgShowCardPicker'&&arguments[0]&&arguments[0].length)publish(panel,arguments[0],'pick',arguments[1]||{});
    else if(name==='stgOpenDeckEvent')publish(panel,(window._stgCompCatalog||[]).slice(start),'deck',{});
    return result;
   };
   Object.assign(wrapped,original);wrapped._lunarCardPanel=true;window[name]=wrapped;
  });
 }
 function alignmentState(){
  if(alignment&&(alignment.scope!==L.buffer.getScope()||alignment.game!==window._STG||alignment.passage!==passage()||
   alignment.encounter&&alignment.encounter!==window.stgCurrentEncounterEv))alignment=null;
  return alignment;
 }
 function armAlignment(c,index){
  var deck=c.game&&c.game.masterDeck,card=c.cards[index],exit=c.encounter?window.stgEncounterChoiceContinue:window.stgRestExit;
  if(!Array.isArray(deck)||!card.id||typeof exit!=='function')return;
  if(c.encounter){
   // A direct event shift commits the choice before its mandatory picker.
   // Hold only the post-award continuation, never the choice or card grant.
   if(!exit._lunarAlignment){
    var continueEvent=function(choice,player,effect){
     var tx=alignmentState(),receiver=this,args=arguments;
     if(tx&&tx.encounter&&player===tx.game.player&&effect&&effect.shiftAlignment&&
        tx.encounter.choices.includes(choice)&&holdAlignment(tx,function(){return exit.apply(receiver,args);}))return;
     return exit.apply(receiver,args);
    };
    Object.assign(continueEvent,exit);continueEvent._lunarAlignment=true;window.stgEncounterChoiceContinue=continueEvent;
   }
  }else if(!exit._lunarAlignment){
   var wrapped=function(){
    if(!alignmentState())return exit.apply(this,arguments);
    exitingAlignment=true;
    try{return exit.apply(this,arguments);}finally{exitingAlignment=false;}
   };
   Object.assign(wrapped,exit);wrapped._lunarAlignment=true;window.stgRestExit=wrapped;
  }
  L.bridge.actions.install();
  alignment={id:c.id,scope:c.scope,game:c.game,passage:c.passage,encounter:c.encounter,before:L.adapter.data.snapshot(card),deckIds:new Set(deck.map(function(item){return item.id;}))};
 }
 // Native Rest exit has already applied its own effects when it requests map navigation.
 // Hold only that call and keep the actual paid-for card pair within this visit.
 function deferAlignmentExit(destination,resume){
  var tx=exitingAlignment&&alignmentState();
  if(!tx||tx.encounter||!['MapScreen','StomachMap'].includes(destination))return false;
  return holdAlignment(tx,resume);
 }
 function holdAlignment(tx,resume){
  if(tx.resume)return false;
  var deck=tx.game.masterDeck;
  if(!Array.isArray(deck)||deck.some(function(card){return card.id===tx.before.id;}))return false;
  var gained=deck.filter(function(card){return !tx.deckIds.has(card.id);}),target=tx.before.subtype==='Chaos'?'Grace':'Chaos';
  if(gained.length!==1||gained[0].subtype!==target)return false;
  tx.cards=[tx.before,L.adapter.data.snapshot(gained[0])];tx.resume=resume;tx.deckIds=null;
  log.info('ALIGNMENT_RECEIPT_READY',{id:tx.id});
  L.bridge.port.emit(['cards.panel','actions']);return true;
 }
 function alignmentReceipt(){var tx=alignmentState();return tx&&tx.resume?tx.id:null;}
 function openAlignmentReceipt(id){
  var tx=alignmentState();
  if(!tx||tx.id!==id||!tx.resume||valid())return false;
  life={id:'card-panel-'+(++sequence),cards:tx.cards,kind:'receipt',title:'Change Alignment',alignment:true,cancel:true,transaction:tx,consumed:false};
  L.bridge.port.emit(['cards.panel']);return true;
 }
 function continueAlignment(id){
  var tx=alignmentState();if(!tx||tx.id!==id||!tx.resume||valid())return false;
  alignment=null;L.bridge.pause.game(tx.resume);return true;
 }
 function read(){
  var c=valid();if(!c)return null;
  return {schema:1,id:c.id,kind:c.kind,title:c.title,cancellable:c.cancel,alignment:!!c.alignment,
   entries:c.cards.map(function(card,index){
    var thumbnail=L.adapter.cards.thumbnail(card,null,true,(window.STG_CARD_IMAGES||{})[card.name]);
    if(card.decline||card.boonId){thumbnail.uses=null;thumbnail.decline=!!card.decline;thumbnail.boonId=card.boonId;}
    var item={key:c.id+':'+index,thumbnail:thumbnail};
    return c.alignment?Object.assign(item,{family:thumbnail.family,type:card.type,cost:thumbnail.cost&&thumbnail.cost.value,revealed:true}):item;
   })};
 }
 function entry(c,key){var prefix=c.id+':',index=key&&key.startsWith(prefix)?Number(key.slice(prefix.length)):-1;return Number.isInteger(index)&&index>=0&&index<c.cards.length?index:-1;}
 function inspect(id,key){var c=valid(id),index=c?entry(c,key):-1;return index>=0&&!c.cards[index].decline&&L.bridge.cards.inspect(c.cards[index]);}
 function submit(id,key){
  var c=valid(id),index=c?entry(c,key):-1;
  if(!c||index<0||L.assets.locked()||L.bridge.pause.active()||L.bridge.cards.previewOpen())return false;
  if(c.kind==='rewardDone'){
   c.consumed=true;life=null;
   if(typeof c.resume==='function')L.bridge.pause.game(c.resume);
  }else{
   var source=c.kind==='reward'?c.sources[index]:c.kind==='pick'?c.root.querySelector('[data-pick-index="'+index+'"]'):null;
   if(!source||!c.root.contains(source)||source.disabled)return false;
   if(c.review)armAlignment(c,index);
   c.consumed=true;log.info('CARD_PANEL_CONFIRM',{id:id,index:index});
   if(c.kind==='reward'){c.choice=c.cards[index];receiving=c;}
   try{L.bridge.pause.game(function(){source.click();});}finally{receiving=null;}
  }
  L.bridge.port.emit(['cards.panel','actions']);return true;
 }
 function cancel(id){
  var c=valid(id);if(!c||!c.cancel||L.assets.locked()||L.bridge.pause.active()||L.bridge.cards.previewOpen())return false;
  var source=c.kind==='receipt'?null:c.root.querySelector(c.kind==='deck'?'.stg-panel-close':'#stg-card-picker-cancel');
  if(!source&&c.kind!=='receipt')return false;
  c.consumed=true;log.info('CARD_PANEL_CLOSE',{id:id,kind:c.kind});if(source)L.bridge.pause.game(function(){source.click();});
  L.bridge.port.emit(['cards.panel','actions']);return true;
 }
 L.bridge.cardPanel=Object.freeze({install:install,receiveReward:receiveReward,read:read,inspect:inspect,submit:submit,cancel:cancel,
  deferAlignmentExit:deferAlignmentExit,alignmentReceipt:alignmentReceipt,openAlignmentReceipt:openAlignmentReceipt,continueAlignment:continueAlignment,
  owns:function(node){return owned.has(node);}});install();
})();
