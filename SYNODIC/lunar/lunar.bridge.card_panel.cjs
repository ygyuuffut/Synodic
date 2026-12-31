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
   cleanse:kind==='cleanse'?cleanseStep(opts):null,alignment:shift,encounter:encounter,review:shift&&!!(encounter||current&&current.querySelector('#stg-rest-root')),
   choiceKind:opts.choice||null,gift:opts.gift,sources:opts.sources,cancel:kind==='deck'||!!opts.cancellable,scope:L.buffer.getScope(),game:window._STG,passage:current,consumed:false};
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
 // The 033 NONE receipt belongs to the picker. Real awards now use 035.
 // Continue owns the original completion exactly once, scoped to this passage.
 function receiveReward(card,resume){
  var c=receiving;if(!c||!card||life!==c||c.root.isConnected)return false;
  life=Object.assign({},c,{id:'card-panel-'+(++sequence),kind:'rewardDone',cards:[card],sources:null,resume:resume,consumed:false});
  log.info('REWARD_RECEIPT_READY',{id:life.id,offer:c.id,declined:!!card.decline});
  return true;
 }
 // 034 presents a single selection. STG still purges each card through its
 // own picker callback and waits for its removal receipt before requesting more.
 var cleansePlan=null;
 function cleanseStep(opts){
  if(!opts||opts.title!=='Cache Cleanser')return null;
  var step=/\((\d+) of (\d+)\)/.exec(opts.subtitle||'');
  return step?{index:Number(step[1]),total:Number(step[2])}:null;
 }
 function advanceCleanse(step,cards,onPick){
  var plan=cleansePlan;
  cleansePlan=null;
  if(!plan||plan.next!==step.index||plan.total!==step.total||plan.game!==window._STG||
     plan.scope!==L.buffer.getScope()||plan.passage!==passage()||typeof onPick!=='function')return false;
  var target=plan.cards.shift();
  if(!cards.includes(target)||target.cursed)return false;
  plan.next++;
  if(plan.cards.length)cleansePlan=plan;
  onPick(target);
  return true;
 }
 // 038. Both vent routes request their second pick synchronously inside
 // the first callback. Never keep a second pick armed beyond that call.
 var grilleOwner=null;
 function grilleStep(opts){
  var match=opts&&opts.cancellable&&/^Break the Grille \(([12]) \/ 2\)$/.exec(opts.title);
  return match&&window.STG_VENT&&STG_VENT.breakCards===2&&typeof window.stgVentBreakable==='function'?Number(match[1]):0;
 }
 function eligiblePair(cards){
  if(!cards||cards.length!==2||!cards[0]||!cards[1]||!cards[0].id||!cards[1].id||cards[0].id===cards[1].id)return false;
  var pool=window.stgVentBreakable();
  return pool.includes(cards[0])&&pool.includes(cards[1]);
 }
 function runGrille(c,selected,pick){
  var pair=c.pair;c.pair=null;
  if(c!==life||c.game!==window._STG||c.scope!==L.buffer.getScope()||c.passage!==passage()){
   log.warn('GRILLE_REJECTED',{id:c.id,reason:'expired'});return;
  }
  if(!pair||pair[0]!==selected||!eligiblePair(pair)){
   log.warn('GRILLE_REJECTED',{id:c.id,reason:'pool'});return pick(null);
  }
  var previous=grilleOwner;
  grilleOwner={panel:c,target:pair[1]};
  try{return pick(selected);}finally{grilleOwner=previous;}
 }
 function install(){
  L.bridge.choice.install(publish);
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
    var options=arguments[1],pick=arguments[2];
    var step=name==='stgShowCardPicker'&&cleanseStep(options);
    if(step&&advanceCleanse(step,arguments[0],arguments[2]))return;
    var vent=name==='stgShowCardPicker'&&grilleStep(options);
    if(vent===2&&grilleOwner&&typeof pick==='function'){
     var chain=grilleOwner;grilleOwner=null;
     if(chain.panel===life&&arguments[0].includes(chain.target))return pick(chain.target);
     log.warn('GRILLE_REJECTED',{id:chain.panel.id,reason:'next-offer'});
     return pick(null);
    }
    if(STG_DISPLAY_CONFIG.detectMode()!=='mobile')return original.apply(this,arguments);
    // The picker invokes onPick only once its 200ms exit has finished.
    // Group only receipts emitted synchronously by this exact callback.
    var grille=null,cleanseSource=null;
    if((step||vent)&&typeof pick==='function'){
     arguments[2]=function(selected){
      var game=window._STG,plan=cleansePlan;
      // STG closes the picker before it purges by ID. A loaded run can have
      // the very same IDs, so retire the outgoing callback during that gap.
      if(cleanseSource&&(cleanseSource!==life||cleanseSource.game!==game||
         cleanseSource.scope!==L.buffer.getScope()||cleanseSource.passage!==passage())){
       if(plan&&plan.first===selected)cleansePlan=null;
       log.debug('CLEANSE_REJECTED',{id:cleanseSource.id,reason:'expired'});return;
      }
      function choose(){return grille&&grille.pair?runGrille(grille,selected,pick):pick(selected);}
      if(!selected||!game||!Array.isArray(game.masterDeck)||STG_DISPLAY_CONFIG.detectMode()!=='mobile')return choose();
      if(vent){
       var before=game.masterDeck.slice();
       var result=L.bridge.native.collectLosses(function(){
        var left=new Set(game.masterDeck);
        return before.filter(function(card){return !left.has(card);}).length;
       },choose);
       if(grille&&grille.consumed&&before.length>game.masterDeck.length)
        log.info('GRILLE_REMOVED',{id:grille.id,count:before.length-game.masterDeck.length});
       return result;
      }
      if(!plan||plan.game!==game||plan.first!==selected||plan.scope!==L.buffer.getScope()||plan.passage!==passage())return choose();
      var total=plan.cards.length+1;
      return L.bridge.native.collectLosses(function(){
       return plan.cards.length&&!game.masterDeck.includes(plan.cards[0])?0:total;
      },choose);
     };
    }
    var catalog=window._stgCompCatalog,start=catalog?catalog.length:0,result=original.apply(this,arguments);
    var panel=document.querySelector('#stg-panel:not(.stg-panel-closing)');
    if(name==='stgShowCardPicker'&&options&&options.cls==='stg-data-devourer-picker'&&
       (window.STG_EMBARK_SWAPS||[]).some(function(sw){return sw.talent==='alignRealign'&&sw.title===options.title;}))
     publish(panel,arguments[0],'pick',{choice:'moral',title:options.title});
    else if(vent===1&&panel&&arguments[0].length&&typeof pick==='function'){
     publish(panel,arguments[0],'grille',{title:'Break the Grille',cancellable:true});
     grille=life;
    }else if(name==='stgShowCardPicker'&&options?.title==='<span class="stg-harmony-title">Intimate Tune-Up</span>'&&
              panel&&arguments[0]?.length&&typeof pick==='function'){
     publish(panel,arguments[0],'tune',{title:'Intimate Tune-Up'});
    }else if(name==='stgShowCardPicker'&&arguments[0]&&arguments[0].length){
     publish(panel,arguments[0],step?'cleanse':'pick',arguments[1]||{});
     if(step&&panel)cleanseSource=life;
    }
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
  // A confirmed 036 source can remain connected during the native exit.
  // Commands are already invalid. Keep only its prior input shield alive.
  var pending=life&&life.choiceKind&&life.consumed&&life.root.isConnected&&
   life.game===window._STG&&life.scope===L.buffer.getScope()&&life.passage===passage();
  var c=pending?life:valid();if(!c)return null;
  return {schema:1,id:c.id,kind:c.kind,title:c.title,choice:c.choiceKind,pending:!!pending,ready:!pending&&L.bridge.choice.ready(c),cancellable:c.cancel,required:c.kind==='grille'?2:c.cleanse?Math.min(c.cards.length,c.cleanse.total-c.cleanse.index+1):1,alignment:!!c.alignment,
   entries:c.cards.map(function(card,index){
    var thumbnail=L.adapter.cards.thumbnail(card,null,true,(window.STG_CARD_IMAGES||{})[card.name]);
    if(card.decline||card.boonId){thumbnail.uses=null;thumbnail.decline=!!card.decline;thumbnail.boonId=card.boonId;}
    var item={key:c.id+':'+index,thumbnail:thumbnail};
    return c.alignment?Object.assign(item,{family:thumbnail.family,type:card.type,cost:thumbnail.cost&&thumbnail.cost.value,revealed:true}):item;
   })};
 }
 function entry(c,key){
  var prefix=c.id+':';
  if(typeof key!=='string'||!key.startsWith(prefix))return -1;
  var index=Number(key.slice(prefix.length));
  // Accept only the exact keys emitted by read(), including the NONE slot.
  return Number.isInteger(index)&&index>=0&&index<c.cards.length&&key===prefix+index?index:-1;
 }
 function inspect(id,key){var c=valid(id),index=c?entry(c,key):-1;return index>=0&&!c.cards[index].decline&&L.bridge.cards.inspect(c.cards[index]);}
 function submit(id,key){
  var c=valid(id),plan=null,pair=null;
  if(c&&c.kind==='grille'){
   if(Array.isArray(key)&&key.length===2)pair=key.map(function(k){
    var i=typeof k==='string'?entry(c,k):-1;
    return i>=0&&k===c.id+':'+i&&c.root.querySelector('[data-pick-index="'+i+'"]')?c.cards[i]:null;
   });
   if(!eligiblePair(pair)){
    log.warn('GRILLE_REJECTED',{id:c.id,reason:'selection'});return false;
   }
   key=key[0];
  }
  if(c&&c.kind==='tune'){
   // Only the original picker may remove the chosen instance. A second
   // click, a stale hand or a curse that cannot be purged is not a choice.
   var one=Array.isArray(key)&&key.length===1&&typeof key[0]==='string'?key[0]:null;
   var candidate=one&&c.cards[entry(c,one)];
   if(!candidate||candidate.type!=='curse'||candidate.cursed||!candidate.id||
      !['masterDeck','hand','deck','discard'].some(function(pile){return c.game[pile]?.includes(candidate);})){
    log.warn('TUNE_REJECTED',{id:id,reason:'selection'});return false;
   }
   key=one;
  }
  if(c&&c.cleanse){
   var limit=Math.min(c.cards.length,c.cleanse.total-c.cleanse.index+1);
   if(!Array.isArray(key)||!limit||key.length!==limit||!c.game)return false;
   var selected=key.map(function(k){return typeof k==='string'?c.cards[entry(c,k)]:null;});
   if(new Set(selected).size!==limit||selected.some(function(card){
    return !card||!card.id||card.cursed||!c.game.masterDeck.includes(card);
   }))return false;
   plan={first:selected[0],cards:selected.slice(1),next:c.cleanse.index+1,total:c.cleanse.total,scope:c.scope,game:c.game,passage:c.passage};
   key=key[0];
  }
  var index=c&&typeof key==='string'?entry(c,key):-1;
  var blocked=!c?'stale':index<0?'selection':L.assets.locked()?'assets':
   L.bridge.pause.active()?'paused':L.bridge.cards.previewOpen()?'preview':null;
  if(blocked){
   if(life&&(life.kind==='reward'||life.kind==='rewardDone'))log.debug('REWARD_REJECTED',c?{id:c.id,reason:blocked}:{reason:blocked});
   return false;
  }
  if(c.kind==='rewardDone'){
   c.consumed=true;life=null;
   log.info('REWARD_CONTINUE',{id:c.id,declined:!!c.cards[0].decline,hasCallback:typeof c.resume==='function'});
   if(typeof c.resume==='function')L.bridge.pause.game(c.resume);
  }else{
   var source=c.kind==='reward'||c.gift?c.sources[index]:(c.kind==='pick'||c.kind==='tune'||c.cleanse||c.kind==='grille')?c.root.querySelector('[data-pick-index="'+index+'"]'):null;
   if(!source||!c.root.contains(source)||source.disabled){
    if(c.kind==='reward')log.debug('REWARD_REJECTED',{id:c.id,reason:'source'});
    return false;
   }
   if(c.choiceKind&&!L.bridge.choice.admit(c,index,source))return false;
   if(pair){c.pair=pair;log.info('GRILLE_CONFIRMED',{id:id,count:pair.length});}
   if(plan){
    cleansePlan=plan.cards.length?plan:null;
    log.info('CLEANSE_CONFIRMED',{id:id,count:plan.cards.length+1});
   }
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
 L.bridge.cardPanel=Object.freeze({install:install,read:read,inspect:inspect,submit:submit,cancel:cancel,
  deferAlignmentExit:deferAlignmentExit,alignmentReceipt:alignmentReceipt,openAlignmentReceipt:openAlignmentReceipt,continueAlignment:continueAlignment,
  owns:function(node){return owned.has(node);}});install();
})();
