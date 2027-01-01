/* Narrow battle reads and validated native commands. No UI, layout or timers. */
(function(){'use strict';var L=window.LUNAR,A=L.adapter.combat,log=L.logger.scope('LUNAR.combat'),life=null,sequence=0,keys=new WeakMap(),cardSequence=0,opening=new WeakMap(),previewCatalog=null,previewIndex=-1;
 var piles={HAND:'hand',DRAWPILE:'deck',DISCARDED:'discard',EXHAUSTED:'exhaust'};
 function install(){
  // Recycled cards re-enter the hand as a new actionable instance.
  L.bridge.development.install(function(card){keys.delete(card);});
  var fn=window.stgNewGame;if(typeof fn!=='function'||fn._lunarCombat)return;var wrapped=function(){var result=fn.apply(this,arguments),g=window._STG;if(g)opening.set(g,(g.logs||[]).map(function(row){return String(row.msg||'');}).filter(Boolean));return result;};Object.assign(wrapped,fn);wrapped._lunarCombat=true;window.stgNewGame=wrapped;}
 function expire(c){if(c&&c.fork&&c.fork.warning)c.fork.root.remove();if(c&&c.preview&&c.preview.isConnected)c.preview.remove();if(c)log.info('COMBAT_EXIT',{id:c.id});}
 function context(){var g=window._STG,root=document.querySelector('.passage:not(.passage-out) #stg-root.stg-fullbg');if(L.bridge.chrome&&L.bridge.chrome.endingRoot&&L.bridge.chrome.endingRoot()||document.querySelector('#stg-defeat-cine,#stg-run-stats,#stg-tease,#stg-demo-end')||root&&L.bridge.storyChoices&&root.firstElementChild&&L.bridge.storyChoices.owns(root.firstElementChild))root=null;
  if(STG_DISPLAY_CONFIG.detectMode()!=='mobile'||!g||!g.player||!g.enemy||!root){expire(life);life=null;return null;}
  var scope=L.buffer.getScope();if(!life||life.game!==g||life.root!==root||life.scope!==scope){expire(life);life={id:'combat-'+(++sequence),game:g,root:root,scope:scope,ack:false,prelude:opening.get(g)||((g.turn===1&&(g.logs||[]).length)?g.logs.filter(function(r){return r.cls==='warn';}).map(function(r){return String(r.msg||'');}):[])};log.info('COMBAT_ENTER',{id:life.id,enemy:g.enemy.name});}return life;
 }
 function valid(id){var c=context();return c&&c.id===id?c:null;}
 function key(card){if(!keys.has(card))keys.set(card,'battle-card-'+(++cardSequence));return keys.get(card);}
 function busy(g){return !g.playerTurn||!!g.over||!!document.getElementById('stg-atk-overlay');}
 // Selection uses the native pick predicates, even at zero energy. Follow
 // stgPlayCard priority when a consume pick is blocking a pending Hold.
 function selection(g){return g._moralShiftSelect?'shift':g._exhaustSelect?'consume':g._cmSelect?'hold':'';}
 function playable(g,card){
  if(busy(g))return false;
  switch(selection(g)){
   case 'shift':return typeof window.stgMoralShiftEligible==='function'&&window.stgMoralShiftEligible(card);
   case 'consume':return !card.cursed;
   case 'hold':return typeof window.stgCMEligible==='function'&&window.stgCMEligible(card);
  }
  if(card.name==='Counter Measures'&&!(g.hand||[]).some(function(other){
   return other!==card&&typeof window.stgCMEligible==='function'&&window.stgCMEligible(other);
  }))return false;
  if(card._bound&&g._graceMock&&g._gmBoundUsed>=1)return false;
  if((card.allyKey||card.allySwap)&&typeof window.stgAllyCardPlayable==='function'&&!window.stgAllyCardPlayable(card))return false;
  return !g._playerStunned&&!card.unplayable&&g.energy>=window.stgCardEffCost(card)&&(!card.requiresData||(g.player.data||0)>=card.requiresData);}
 function portrait(c){var img=c.root.querySelector('.portrait-frame-inner img');return img?img.getAttribute('src')||'':'';}
 function allyPortrait(key){return (window.STG_ALLY_PORTRAITS||{})[key]||'';}
 // Only the proxy currently offered in hand. Do not initialize native pools.
 function reservePortrait(g){
  if(g._allyIn)return '';
  var card=(g.hand||[]).find(function(item){return item&&item.allyKey;});
  return card?allyPortrait(card.allyKey):'';
 }
 function playerImage(g){
  if(g._allyIn)return allyPortrait(g._allyIn.key);
  var p=g.player,images=window.STG_PLAYER_PORTRAITS||{},slot=p.hp/p.maxHp>.6?'healthy':p.hp/p.maxHp>.3?'hurt':'critical';return (p.statuses||{}).analyzed&&images.analyzing?images.analyzing:images[slot]||'';}
 function intentText(node){
  if(!node)return '';
  // Inline glyph spans need no second HTML parse. Preserve explicit breaks.
  var structured=node.childElementCount&&node.querySelector('br,p,div,section,li,blockquote,h1,h2,h3,h4,h5,h6,script,style,template,iframe,object,noscript');
  return A.attackText(structured?node.innerHTML:node.textContent);
 }
 function attack(){
  var overlay=document.getElementById('stg-atk-overlay');if(!overlay)return null;
  var title=overlay.querySelector('.stg-ov-name'),copy=overlay.querySelector('.stg-ov-resolve,.stg-ov-desc');
  var media=overlay.querySelector('.stg-ov-endimage')||overlay.querySelector('.stg-ov-art-wrap :is(img,video)');
  var html=copy?copy.innerHTML:'';
  return {title:title?title.textContent:'',html:html,text:A.attackText(html),media:media?media.getAttribute('src')||'':'',video:!!(media&&media.tagName==='VIDEO'),
   badges:Array.from(overlay.querySelectorAll('.stg-ov-badge'),function(node){return {label:node.textContent,color:node.style.color};}),
   impact:typeof window.stgScreenFxEnabled!=='function'||window.stgScreenFxEnabled(),
   ready:!overlay.classList.contains('stg-ov-exit')};
 }
 // The central illustration and the two bar portraits are distinct sources.
 // In a Grace fight the route clip moves to the backdrop and the external
 // scene has its own clip. No intent getter or native animation is started.
 function partner(g){return g._graceMock&&g._graceMock.avery||null;}
 function enemyImage(c,scene){
  var g=c.game;
  return (partner(g)&&(window.STG_ENEMY_BAR_PORTRAITS||{})[g.enemy.name])||scene||portrait(c);
 }
 function allyImage(){return window.STG_AVERY_BAR_PORTRAIT||(window.STG_ENEMY_BAR_PORTRAITS||{}).Avery||'';}
 function playerName(g){
  if(g._allyIn)return ((window.STG_ALLIES||{})[g._allyIn.key]||{}).name||'Ally';
  return g.player.name||((window.STG_CHARACTERS||[]).find(function(ch){return ch.id===g.selectedCharacter;})||{}).name||'Beta';
 }
 function read(){
  install();var c=context();if(!c)return {available:false};
  var g=c.game,e=g.enemy,ally=partner(g),route=g._graceMock,proxy=g._allyIn&&g._allyIn.key||'';
  var flavor=c.root.querySelector('.enemy-intent-flavor'),action=c.root.querySelector('.enemy-intent-action'),cue=attack();
  var location=c.root.querySelector('.header-floor-main'),scene=route&&route.plate||portrait(c);
  var pending=holdSource(c),pick=pending?'hold':selection(g),blocked=busy(g);
  if(c.proxy!==proxy||c.partner!==!!ally){
   c.proxy=proxy;c.partner=!!ally;
   log.info('COMBAT_PARTICIPANTS',{id:c.id,partner:c.partner,proxy:proxy||null});
  }
  return {schema:1,available:true,id:c.id,refillSerial:L.bridge.development.refillSerial(),
   location:ally&&(window.STG_GRACE_MOCK_TITLE||{})[route.route]||location&&location.textContent||'',
   background:{image:route&&route.bg||(window.STG_COMBAT_BG||{})[e.name]||window.STG_DEFAULT_COMBAT_BG||'',video:route&&route.clip||''},
   scene:{image:scene,video:route?route.bbVideo||'':e.portraitOverride?'':(window.STG_PORTRAIT_VIDEOS||{})[e.name]||''},
   enemy:Object.assign(A.counter(e),{name:ally&&window.STG_GRACE_MOCK_MEADOWS_TITLE||e.displayName||e.name,image:enemyImage(c,scene),damage:Math.max(0,(e.combatStartHp||e.maxHp)-e.hp)}),
   ally:ally?Object.assign(A.counter(ally),{name:'Avery',image:allyImage(),loveMax:ally.loveMax||ally.maxHp}):null,
   player:Object.assign(A.counter(g.player),{name:playerName(g),image:playerImage(g),reserveImage:reservePortrait(g),proxy:!!proxy}),
   energy:g.energy,turn:g.turn,limit:e.roundLimit&&e.roundLimit.rounds||null,locked:!!(g.player.statuses||{}).stuck,consume:!!g._exhaustSelect,selection:pick,holdSource:pending?key(pending):null,
   busy:blocked,actionOverlay:!!cue,attack:cue,over:!!g.over,aftermath:aftermath(c),canEnd:!blocked&&!pick,
   flavor:intentText(flavor),intent:A.withoutEmoji(intentText(action)),
   intentDescription:g.intentsRevealed&&action?A.withoutEmoji(A.attackText(action.getAttribute('data-tip'))):'',prelude:c.ack?[]:c.prelude};
 }
 // A provisional Counter Measures play removes only its projection. The
 // actual turn, spend, discard and DEV draw start on the target's second tap.
 function holdSource(c){
  var h=c.hold,g=c.game;
  if(!h)return null;
  if(h.turn!==g.turn||h.player!==g.player||h.enemy!==g.enemy||g.over||!g.playerTurn||
     selection(g)||!g.hand.includes(h.card)||!playable(g,h.card)){
   c.hold=null;log.debug('HOLD_EXPIRED',{id:c.id});return null;
  }
  return h.card;
 }
 function displayCost(card,mode){
  var price=mode==='HAND'?window.stgCardEffCost:window.stgCardShownCost;
  return typeof price==='function'?price(card):card.cost;
 }
 function pile(id,mode){
  var c=valid(id),name=piles[mode];if(!c||!name)return [];
  var g=c.game,hand=mode==='HAND',pending=holdSource(c);
  return (g[name]||[]).filter(function(card){return card!==pending;}).map(function(card){
   var image=(window.STG_CARD_IMAGES||{})[card.name];
   var dto=L.adapter.cards.thumbnail(Object.assign({},card,{cost:displayCost(card,mode)}),null,true,image);
   if(card.allyKey&&typeof window.stgAllyLive==='function'){
    var stats=window.stgAllyLive(card.allyKey);
    if(stats)dto.uses={kind:'ally-health',remaining:stats.hp,maximum:stats.maxHp};
   }
   var bound=!!(hand&&g._graceMock&&card._bound);
   return {key:key(card),thumbnail:dto,bound:bound,boundLocked:bound&&g._gmBoundUsed>=1,
    temporaryHold:!!(hand&&card._cmHeld),playable:hand&&(pending?window.stgCMEligible(card):playable(g,card))};
  });
 }
 function acknowledge(id){var c=valid(id);if(!c||c.ack)return false;c.ack=true;log.info('COMBAT_PRELUDE_ACK',{id:id});return true;}
 function ready(id){var c=valid(id);return c&&!c.settled&&!L.assets.locked()&&!L.bridge.pause.active()&&!busy(c.game)&&(c.ack||!c.prelude.length)?c:null;}
 function cancelHold(id,sourceKey){
  var c=ready(id),card=c&&holdSource(c);
  if(!card||key(card)!==sourceKey)return false;
  c.hold=null;log.info('HOLD_CANCELLED',{id:id,card:sourceKey});
  L.bridge.port.emit(['combat','hand']);return true;
 }
 function play(id,cardKey,targetFor){
  var c=ready(id);if(!c)return false;
  var g=c.game,card=g.hand.find(function(item){return key(item)===cardKey;}),source=holdSource(c);
  // A stale targeting tap must never turn into an ordinary play.
  if(!card||card===source||targetFor&&(!source||targetFor!==key(source)))return false;
  if(source){
   if(!window.stgCMEligible(card))return false;
  }else{
   if(!playable(g,card))return false;
   if(!selection(g)&&card.name==='Counter Measures'){
    c.hold={turn:g.turn,player:g.player,enemy:g.enemy,card:card};
    log.info('HOLD_OPEN',{id:id,card:cardKey});
    L.bridge.port.emit(['combat','hand']);return true;
   }
  }
  log.info('COMMAND_SENT',{id:id,action:source?'hold':selection(g)||'play',card:cardKey,name:card.name,turn:g.turn});
  try{
   if(source){
    c.hold=null;
    L.bridge.native.call('stgPlayCard',g.hand.indexOf(source));
    // Native draws, DEV replenishment and surrender can all change the
    // hand. Reacquire the exact target and never play it as a normal card.
    if(!valid(id)||selection(g)!=='hold'||!g.hand.includes(card)||!playable(g,card)){
     log.warn('HOLD_TARGET_CHANGED',{id:id,card:cardKey});
     L.bridge.port.emit(['combat','hand','hud']);return false;
    }
   }
   L.bridge.native.call('stgPlayCard',g.hand.indexOf(card));
   if(source)log.info('HOLD_GRANTED',{id:id,card:cardKey});
   L.bridge.port.emit(['combat','hand','cards','player.hp','enemy.hp','hud']);return true;
  }catch(error){log.error('COMMAND_FAILED',error,{id:id,action:'play',card:cardKey});throw error;}
 }
 function end(id){var c=ready(id);if(!c||holdSource(c)||selection(c.game))return false;log.info('COMMAND_SENT',{id:id,action:'end',turn:c.game.turn});L.bridge.native.call('stgEndTurn');L.bridge.port.emit(['combat','hand','hud']);return true;}
 // Only an explicit surrender can take a direct link. Natural losses
 // keep their original settlement even in these same fights.
 function disposal(g){
  return typeof window.stgIsStomachFight==='function'&&window.stgIsStomachFight(g.enemy.name)&&
   ['stgVoidEnding','stgDisposalWarning','stgDisposalProceed','stgDisposalProceedSoft'].every(function(name){return typeof window[name]==='function';});
 }
 function branches(c){
  var box=c.root.querySelector('.game-over-inner');
  if(!box||!box.querySelector('.lose-title'))return false;
  var root=box,warning=false,controls=Array.from(box.querySelectorAll('button.btn'));
  // Prefer explicit loss exits whenever the battle supplies its own fork.
  if(controls.length===1&&disposal(c.game)){
   L.bridge.native.call('stgDisposalWarning');
   root=document.getElementById('stg-cw');
   if(!root)return false;
   warning=true;
   controls=Array.from(root.querySelectorAll('.stg-cw-actions :is(.stg-cw-btn--go,.stg-cw-btn--soft)'));
  }
  if(controls.length<2){
   if(warning)root.remove();
   return false;
  }
  c.fork={root:root,warning:warning,controls:controls,enemy:c.game.enemy};
  if(warning)L.bridge.native.suppress(root);
  log.info('AFTERMATH_OPEN',{id:c.id,choices:controls.length,warning:warning});
  L.bridge.port.emit(['combat','hud']);
  return true;
 }
 function aftermath(c){
  var f=c.fork;
  if(!f||c.settled)return null;
  if(!f.root.isConnected||c.game.over!=='lose'||f.enemy!==c.game.enemy||
     (f.warning?document.getElementById('stg-cw')!==f.root:!c.root.contains(f.root))||
     f.controls.some(function(node){return !f.root.contains(node);})){
   if(f.warning)f.root.remove();
   c.fork=null;
   log.warn('AFTERMATH_EXPIRED',{id:c.id});
   return null;
  }
  var title=f.root.querySelector(f.warning?'.stg-cw-title':'.lose-title'),copy=f.root.querySelector(f.warning?'.stg-cw-body':'p');
  return {title:title&&title.textContent,copy:copy&&Array.from(copy.childNodes,function(n){return n.nodeName==='BR'?'\n':n.textContent;}).join(''),items:f.controls.map(function(button,index){
   return {key:c.id+'-branch-'+index,label:button.textContent,disabled:button.disabled||button.hidden};
  })};
 }
 function choose(c,key){
  var data=aftermath(c),index=data?data.items.findIndex(function(item){return item.key===key&&!item.disabled;}):-1;
  if(index<0||c.fork.warning&&!disposal(c.game))return false;
  var f=c.fork;
  c.settled=true;
  c.fork=null;
  log.info('COMMAND_SENT',{id:c.id,action:'aftermath',index:index});
  try{
   // Let STG own the terminal battle state, media teardown and navigation.
   if(f.warning)L.bridge.native.call('stgVoidEnding');
   f.controls[index].click();
   log.info('COMMAND_RESULT',{id:c.id,action:'aftermath',index:index,phase:'dispatched'});
   L.bridge.port.emit(['combat','hud','story','actions']);
   return true;
  }catch(error){c.settled=false;c.fork=f;log.error('COMMAND_FAILED',error,{id:c.id,action:'aftermath'});throw error;}
 }
 // A voluntary loss uses STG's non-damage verdict, even with Phoenix, an
 // active substitute or DEV health. The two nonfatal fights have their own
 // loss markers. STG restores the substitute, records the gallery entry
 // and supplies the correct continuation when rendering the verdict.
 function surrender(id){
  var c=ready(id);
  if(!c||c.game._gmEnded||typeof window.stgRender!=='function'||
     document.getElementById('stg-root')!==c.root||document.querySelector('.stg-card-popup-scrim,#stg-cw'))return false;
  var g=c.game;
  log.info('COMMAND_SENT',{id:id,action:'surrender',turn:g.turn});
  try{
   g.over='lose';
   if(g._gillyHpFloor&&g.enemy.name==='Gilly')g._gillyRelent=true;
   if(g._averyPussy)g._averyPussyOrgasm=true;
   L.bridge.native.call('stgStopBgm');
   L.bridge.native.call('stgSfx','defeat');
   L.bridge.native.call('stgRender');
   // A rerender can replace the source. Never proceed on another fight
   // or consume a win. Keep the normal result available if dispatch fails.
   if(g.over==='lose'&&valid(id)===c&&(branches(c)||settle(id,'claim')))return true;
   L.bridge.port.emit(['combat','hud']);
   return false;
  }catch(error){log.error('COMMAND_FAILED',error,{id:id,action:'surrender'});throw error;}
 }
 function inspect(id,mode,cardKey){var c=valid(id),name=piles[mode];if(!c||!name||L.assets.locked()||document.querySelector('.stg-card-popup-scrim'))return false;var card=(c.game[name]||[]).find(function(card){return key(card)===cardKey;});if(!card)return false;window._stgCompCatalog=window._stgCompCatalog||[];if(previewCatalog!==window._stgCompCatalog){previewCatalog=window._stgCompCatalog;previewIndex=previewCatalog.length;}previewCatalog[previewIndex]=L.adapter.data.snapshot(Object.assign({},card,{cost:displayCost(card,mode),_live:false}));var index=previewIndex;L.bridge.pause.ui(function(){L.bridge.native.call('stgShowCardView',index);});c.preview=document.querySelector('.stg-card-popup-scrim');log.info('COMBAT_CARD_INSPECT',{id:id,card:cardKey,name:card.name,pile:mode});L.bridge.port.emit(['cards']);return !!document.querySelector('.stg-card-popup-scrim');}
 function details(id,who){
  var c=valid(id);if(!c||!['enemy','player','ally'].includes(who))return null;
  var g=c.game,source=who==='ally'?partner(g):g[who];if(!source)return null;
  var image=who==='ally'?allyImage():who==='enemy'?enemyImage(c):playerImage(g);
  var definitions=typeof window.stgStatusDefs==='function'?window.stgStatusDefs():null;
  var preview=who==='player'&&typeof window.stgEotPreview==='function'?window.stgEotPreview(source):null;
  var statuses=A.statuses(source,definitions,preview);
  if(preview&&(preview.burn||preview.heal)){
   // The native net excludes Stench. Never subtract that separate hit twice.
   statuses.push({id:'end-turn',name:'End of Turn',amount:null,kind:'neutral',
    description:(preview.net>0?'+':preview.net===0?'±':'')+preview.net+' HP'+
     ((source.statuses||{}).stench>0?' before Stench.':' from healing and Burning.')});
  }
  return {id:id,who:who,image:image,statuses:statuses,objectives:who==='player'?A.objectives(g):[]};
 }
 function result(id){var c=valid(id);if(!c||!c.game.over||c.settled||aftermath(c))return null;var box=c.root.querySelector('.game-over-inner');if(!box)return null;var title=box.querySelector('.win-title,.lose-title'),quote=box.querySelector('p');return A.result({id:id,outcome:c.game.over,title:title?title.textContent:'',quote:quote?quote.innerHTML:''},['data','grace','chaos'].map(function(kind){var bar=box.querySelector('.stg-reward-'+kind),label=bar&&bar.querySelector('.stg-reward-label');return {kind:kind,label:label?label.textContent:''};}));}
 function settle(id,mode){var c=valid(id);if(!c||c.settled||!c.game.over||L.assets.locked()||L.bridge.pause.active())return false;if(c.fork)return choose(c,mode);if(!['claim','skip'].includes(mode))return false;var box=c.root.querySelector('.game-over-inner'),button=box&&box.querySelector('button.btn');if(!button)return false;c.settled=true;log.info('COMMAND_SENT',{id:id,action:'settle',mode:mode});try{if(c.game.over==='win'){if(mode==='skip')L.bridge.native.call('stgSkipRewards');else if(!c.game._rewardsSkipped){if(box.querySelector('.stg-reward-data:not(.claimed)'))L.bridge.native.call('stgClaimReward','data');if(box.querySelector('.stg-reward-grace:not(.claimed),.stg-reward-chaos:not(.claimed)'))L.bridge.native.call('stgClaimReward','align');}}if(!button.isConnected||button.disabled){c.settled=false;return false;}button.click();L.bridge.port.emit(['combat','hud']);return true;}catch(error){c.settled=false;log.error('COMMAND_FAILED',error,{id:id,action:'settle',mode:mode});throw error;}}
 function advance(id){var c=valid(id),overlay=document.getElementById('stg-atk-overlay');if(!c||c.game.over||!overlay||overlay.classList.contains('stg-ov-exit')||L.assets.locked()||L.bridge.pause.active())return false;log.info('COMMAND_SENT',{id:id,action:'advance'});overlay.click();L.bridge.port.emit(['combat','hand','hud']);return true;}
 L.bridge.combat=Object.freeze({ownsWarning:function(node){return !!(life&&life.fork&&life.fork.warning&&life.fork.root===node);},result:result,settle:settle,surrender:surrender,advance:advance,install:install,read:read,pile:pile,acknowledge:acknowledge,play:play,cancelHold:cancelHold,end:end,inspect:inspect,details:details,previewOpen:function(){return !!(life&&life.preview&&life.preview.isConnected);}});install();
})();
