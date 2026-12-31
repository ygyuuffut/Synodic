/* Registered full-screen source families; exact native leaf commands only.
   No onclick parsing, synthetic game state, or generic confirmation bypass. */
(function(){'use strict';var L=window.LUNAR,lives=new WeakMap(),sequence=0,log=L.logger.scope('LUNAR.story');
 function mobile(){return STG_DISPLAY_CONFIG.detectMode()==='mobile';}
 function passage(){return document.querySelector('.passage:not(.passage-out)');}
 // Body-mounted choices outlive a discarded passage on native menu exit.
 // A display-mode change is not navigation and must keep the original commands.
 window.addEventListener('LUNAR-navigation',function(e){
  if(!e.detail||e.detail.type!==':passageinit')return;
  ['#stg-meadcon-root','#stg-inside-root','#stg-gutvision-root','#stg-disp-end','#stg-pyl-victory','#stg-route-finale-ov'].forEach(function(selector){
   var root=document.querySelector(selector);
   if(root&&lives.has(root)){
    lives.delete(root);
    if(selector==='#stg-inside-root'&&typeof window.stgCloseInsideAvery==='function')window.stgCloseInsideAvery();
    else root.remove();
   }
  });
 });
 function source(){var p=passage(),root=document.querySelector('#stg-disp-end');
  // Native finale is a body-mounted foreground above any retained passage.
  if(root)return {root:root,family:'finale',p:p,heading:'.stg-void-end-title',copy:'.stg-void-end-sub',buttons:'.stg-disp-end-inner button'};
  root=document.querySelector('#stg-route-finale-ov');
  if(root)return {root:root,family:'route',p:p,heading:'.stg-finale-tbc',buttons:'button.menu-btn',command:'stgRouteFinaleClose'};
  root=document.querySelector('#stg-pyl-victory');
  if(root)return {root:root,family:'pyloric',p:p,heading:'.stg-pylv-title',buttons:'.stg-pylv-btn',command:'stgClosePyloricVictory'};
  // The deal is a body-mounted surface above a still-live Meadows dialogue.
  // Do not let the covered replies remain the active 020 menu.
  root=document.querySelector('#stg-meadcon-root');
  if(root&&root.querySelector('#stg-meadcon-cards')){
   var preamble=root.querySelector('#stg-meadcon-preamble');
   return {root:root,family:'deal',p:p,heading:'.blessing-title',busy:'_stgMeadConBusy',
    copy:preamble&&preamble.style.display==='none'?'#stg-meadcon-say':'#stg-meadcon-preamble'};
  }
  // Both routes and their developer entries mount this decision on the body.
  // Its own preamble supersedes the previous encounter (or empty host).
  root=document.querySelector('#stg-inside-root');
  if(root)return {root:root,family:'inside',p:p,heading:'.blessing-title',copy:'#stg-inside-dlg .arc-dlg-preamble',
   buttons:'#stg-inside-cards .fate-card',confirm:'stgInsideConfirm',select:'stgInsideSelect',busy:'_stgInsideBusy',selected:'_stgInsideSel',actions:'#stg-inside-actions'};
  root=document.querySelector('#stg-gutvision-root');
  if(root)return {root:root,family:'vision',p:p,heading:'.blessing-title',buttons:'#stg-gutvision-cards .fate-card',
   confirm:'stgGutVisionConfirm',select:'stgGutVisionSelect',busy:'_stgGutVisionBusy',selected:'_stgGutVisionSel',actions:'#stg-gutvision-actions'};
  root=p&&p.querySelector('#stg-encounter-root .stg-void-end,#stg-root .stg-void-end');
  if(!root)return null;
  // 0.3000 reuses the tunnel fork's shell for two terminal loss screens.
  var command=root.classList&&root.classList.contains('stg-mead-end')?'stgMeadowsEndToMenu':
   root.classList&&root.classList.contains('stg-inside-end')?'stgInsideEndToMenu':null;
  return {root:root,family:command?'finale':'void',command:command,p:p,heading:'.stg-void-end-title',copy:'.stg-void-end-sub',buttons:'.stg-void-end-actions button'};
 }
 // 020 previews locally. The second tap selects and confirms the same
 // freshly revalidated native term. Slay is always an independent command.
 function dealEntries(root){
  var cards=window._stgMeadConCards||[],meter=root.querySelector('#stg-meadcon-love .avery-love-num');
  var shown=meter&&L.adapter.chrome.love(meter.textContent);
  var love=shown?shown.current:window.stgMeadLoveGet();
  var terms=Array.from(root.querySelectorAll('#stg-meadcon-cards .stg-meadcon-card'),function(node,i){
   var card=cards[i],title=node.querySelector('.blessing-card-title'),desc=node.querySelector('.blessing-card-desc');
   var info=node.querySelector('.stg-meadcon-req[title]'),requirement=null;
   var conflict=!!(card&&card.grant&&window.STG_CARD_TEMPLATES[card.grant]?.subtype==='Worship'&&window.stgWorshipHeld());
   if(card&&card.req>0)requirement={kind:'love',current:love,required:card.req,met:love>=card.req};
   var reason=conflict?window.STG_WORSHIP_HELD_TIP:requirement&&!requirement.met?'':node.title;
   var blocked=!card||conflict||card.spent||requirement&&!requirement.met||
    typeof node.onclick!=='function'||node.classList.contains('upgrade-unaffordable');
   // Asking is allowed on both sides of this boundary. Only STG's confirmation
   // decides her reply. Expose the hint after checking the ordinary locks.
   if(card?.reqHidden&&card.askLeave)requirement={
    kind:'love',current:love,hidden:true,met:love>=(window.STG_MEADOWS_LEAVE_REQ||1)
   };
   return {role:'term-'+i,index:i,node:node,command:'stgMeadConConfirm',text:title.textContent,
    html:card?.spent?title.innerHTML:title.innerHTML+'<br>'+L.bridge.actionCopy.clean(desc),
    disabled:!!blocked,blockedReason:blocked?reason:'',spent:!!card?.spent,requirement:requirement,
    hoverTip:info&&!card?.reqHidden?info.title:'',deadEnd:!!card?.danger};
  });
  var slay=root.querySelector('.stg-meadcon-slay');
  if(slay)terms.push({role:'slay',node:slay,command:'stgMeadConSlay',text:slay.textContent,
   html:slay.querySelector('.stg-meadcon-slay-label').innerHTML});
  return terms;
 }
 function commitTerm(s,item){
  var index=item.index,card=window._stgMeadConCards?.[index];
  if(!card||card.spent||window.stgMeadLoveGet()<(card.req||0)||
     typeof window.stgMeadConSelect!=='function'||typeof window.stgMeadConConfirm!=='function')return false;
  item.node.click();
  var confirm=s.root.querySelector('#stg-meadcon-actions .blessing-continue');
  if(!s.root.isConnected||!confirm||confirm.disabled||typeof confirm.onclick!=='function'||
     window._stgMeadConBusy||window._stgMeadConSel!==index||window._stgMeadConCards?.[index]!==card||
     dealEntries(s.root)[index]?.disabled!==false)return false;
  confirm.click();
  // A refusal redraws the terms on the same overlay. Finish only this
  // native line so the translated story copy contains the entire reply.
  if(s.root.isConnected&&typeof window.stgMeadConSkipTw==='function')window.stgMeadConSkipTw();
  return true;
 }
 function entries(s){
  if(s.family==='deal')return dealEntries(s.root);
  var controls=Array.from(s.root.querySelectorAll(s.buttons));
  if(s.confirm)return controls.map(function(button,i){
   var title=button.querySelector('.blessing-card-title'),detail=button.querySelector('.blessing-card-desc');
   // The PC emoji and separate deck shortcut are outside these two fields.
   return {role:s.family+'-'+i,index:i,node:button,command:s.confirm,text:title.textContent,html:title.innerHTML+'<br>'+L.bridge.actionCopy.clean(detail)};
  });
  if(s.family==='void')return controls.flatMap(function(button){
   if(button.matches('.stg-void-end-btn--more')&&typeof window.stgDisposalWarning==='function'){
    return [{role:'warning',node:button,command:'stgDisposalWarning',text:button.textContent,html:button.innerHTML}];
   }
   if(button.matches('.stg-void-end-btn--more'))return [
    {role:'proceed',node:button,command:'stgDisposalProceed',text:'Proceed (Scat Warning)',html:'Proceed (Scat Warning)'},
    {role:'soft',node:button,command:'stgDisposalProceedSoft',text:'Proceed (No Scat)',html:'Proceed (No Scat)'}];
   return button.matches('.stg-void-end-btn')?[{role:'skip',node:button,command:'stgVoidTunnelSkip',text:button.textContent,html:button.innerHTML}]:[];
  }).sort(function(a,b){var ranks={warning:0,proceed:0,soft:1,skip:2};return ranks[a.role]-ranks[b.role];});
  // The terminal family has one authored Main Menu command, no nested gate.
  return controls.length===1?[{role:'menu',node:controls[0],command:s.command||'stgDisposalToMenu',text:controls[0].textContent,html:controls[0].innerHTML}]:[];
 }
 function context(){if(!mobile())return null;var s=source();if(!s||!s.root.isConnected||s.root.hidden||s.root.style.display==='none')return null;
  var items=entries(s),scope=L.buffer.getScope(),life=lives.get(s.root),controls=items.map(function(item){return item.node;});
  if(!life||life.scope!==scope||life.p!==s.p||controls.length!==life.controls.length||controls.some(function(n,i){return n!==life.controls[i];})){
   var id='story-choice-'+(s.confirm||s.family==='deal'?s.family+'-':'')+(++sequence);
   // Invalidate old commands after STG rebuilds the terms, even on a refusal.
   var sameVisit=s.family==='deal'&&life&&life.p===s.p&&life.scope===scope;
   life={id:id,branch:sameVisit?life.branch:id,scope:scope,p:s.p,controls:controls,consumed:false};lives.set(s.root,life);
   log.info('STORY_CHOICE_SOURCE',{id:life.id,family:s.family,leaves:items.length});
  }
  s.life=life;s.items=items;return s;
 }
 function read(){var s=context();if(!s)return null;var title=s.root.querySelector(s.heading),copy=s.copy&&s.root.querySelector(s.copy),text=title?title.textContent:s.family==='vision'?'Decide Your Fate':'Story';
  if(s.family==='route'&&title)copy=title.previousElementSibling;
  var html=copy?copy.innerHTML:'';
  if(s.family==='pyloric')html=Array.from(s.root.querySelectorAll('.stg-pylv-sub,.stg-pylv-body'),function(n){return n.innerHTML;}).join('<br><br>');
  var art=s.confirm||s.family==='deal'||s.family==='route'?s.root.querySelector('.stg-gutvision-bg,.stg-finale-bg'):
   s.command==='stgInsideEndToMenu'?s.root.querySelector('.stg-inside-end-bg'):null;
  var background={color:'#000',image:art&&art.style.backgroundImage||'none'};
  if(s.family==='deal'||s.family==='inside'||s.family==='route'||art&&s.command==='stgInsideEndToMenu')background.storyLayer=true;
  if(s.command==='stgMeadowsEndToMenu'&&title){
   background.caption=text;
   background.captionLines=text.trim().split(/\s+/).map(function(word){
    return {text:word,color:getComputedStyle(title).color,size:1,shown:true,whole:true};
   });
  }
  return L.adapter.storyChoices.normalize({id:s.life.branch,sceneId:window.SugarCube&&SugarCube.State&&SugarCube.State.passage||'boot',title:text==='ONE WITH AVERY'?'One With Avery':text,html:html,consumed:s.life.consumed||!!(s.busy&&window[s.busy]),
   background:background,items:s.items.map(function(item){
    return {id:s.life.id+':'+item.role,role:item.role,text:item.text,html:item.html,
     disabled:item.disabled||item.node.disabled||typeof window[item.command]!=='function',
     deal:s.family==='deal',slay:item.role==='slay',spent:item.spent,blockedReason:item.blockedReason,requirement:item.requirement,
     hoverTip:item.hoverTip,deadEnd:item.deadEnd};
   })});
 }
 function model(){var value=read();if(!value)return null;var viewport=window.visualViewport;return {schema:1,scope:L.buffer.getScope(),scene:value.branchId,kind:'story',ready:value.actionsAvailable,story:{html:value.html,hasNarrative:L.adapter.storyActions.hasContent(value.html),paragraphId:value.branchId,pending:false},items:value.items,upgrade:null,scan:null,shell:false,viewArt:false,viewport:{width:innerWidth,height:viewport?viewport.height:innerHeight,offsetTop:viewport?viewport.offsetTop:0,scale:parseFloat(getComputedStyle(document.documentElement).zoom)||1}};}
 function execute(id){var s=context(),item=s&&s.items.find(function(v){return s.life.id+':'+v.role===id;});
  if(!s||s.life.consumed||!item||item.node.disabled||!item.node.isConnected||typeof window[item.command]!=='function')return false;
  if(s.family==='deal'&&(item.disabled||window[s.busy]||!s.root.contains(item.node)||typeof item.node.onclick!=='function'))return false;
  if(s.confirm&&(window[s.busy]||typeof window[s.select]!=='function'))return false;
  s.life.consumed=true;log.info('COMMAND_SENT',{action:'story-choice',id:id,command:item.command});
  try{
   var dispatched=false;
   L.bridge.pause.game(function(){
    if(s.family==='deal'){
     if(item.role==='slay')item.node.click();
     else if(!commitTerm(s,item))return;
    }else if(s.confirm){
     // Only the second tap invokes STG. Selection replaces every card and the
     // footer, so take the new confirmation from this same visit and route.
     item.node.click();
     var move=s.root.querySelector(s.actions+' .blessing-continue:not(:disabled)');
     if(!move||!move.isConnected||window[s.selected]!==item.index||window[s.busy])return;
     move.click();
    }else if(item.role==='warning'){
     item.node.click();
     // Opening 014 is reversible. Go Back leaves this fork active.
     s.life.consumed=false;
    // Retain died=false on SURVIVED AVERY (the no-argument command means death).
    }else if(s.command||s.family==='finale')item.node.click();
    else L.bridge.native.call(item.command);
    dispatched=true;
   });
   if(!dispatched){
    s.life.consumed=false;
    log.info('COMMAND_RESULT',{action:'story-choice',id:id,phase:'rejected'});return false;
   }
   log.info('COMMAND_RESULT',{action:'story-choice',id:id,phase:'dispatched'});L.bridge.port.emit(['story','actions']);return true;}
  catch(error){log.error('COMMAND_RESULT',error,{action:'story-choice',id:id});throw error;}
 }
 L.bridge.storyChoices={read:read,model:model,execute:execute,owns:function(node){return mobile()&&node.matches('.stg-void-end,#stg-disp-end,#stg-pyl-victory,#stg-route-finale-ov,#stg-gutvision-root,#stg-inside-root,#stg-meadcon-root');},contains:function(node){return mobile()&&!!node.closest('.stg-void-end,#stg-disp-end,#stg-pyl-victory,#stg-route-finale-ov,#stg-gutvision-root,#stg-inside-root,#stg-meadcon-root');}};
})();
