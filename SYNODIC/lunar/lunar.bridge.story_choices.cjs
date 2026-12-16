/* Registered full-screen source families; exact native leaf commands only.
   No onclick parsing, synthetic game state, or generic confirmation bypass. */
(function(){'use strict';var L=window.LUNAR,lives=new WeakMap(),sequence=0,log=L.logger.scope('LUNAR.story');
 function mobile(){return STG_DISPLAY_CONFIG.detectMode()==='mobile';}
 function passage(){return document.querySelector('.passage:not(.passage-out)');}
 // Body-mounted choices outlive a discarded passage on native menu exit.
 // A display-mode change is not navigation and must keep the original commands.
 window.addEventListener('LUNAR-navigation',function(e){
  if(!e.detail||e.detail.type!==':passageinit')return;
  ['#stg-gutvision-root','#stg-disp-end','#stg-pyl-victory','#stg-route-finale-ov'].forEach(function(selector){
   var root=document.querySelector(selector);
   if(root&&lives.has(root)){lives.delete(root);root.remove();}
  });
 });
 function source(){var p=passage(),root=document.querySelector('#stg-disp-end');
  // Native finale is a body-mounted foreground above any retained passage.
  if(root)return {root:root,family:'finale',p:p,heading:'.stg-void-end-title',copy:'.stg-void-end-sub',buttons:'.stg-disp-end-inner button'};
  root=document.querySelector('#stg-route-finale-ov');
  if(root)return {root:root,family:'route',p:p,heading:'.stg-finale-tbc',buttons:'button.menu-btn',command:'stgRouteFinaleClose'};
  root=document.querySelector('#stg-pyl-victory');
  if(root)return {root:root,family:'pyloric',p:p,heading:'.stg-pylv-title',buttons:'.stg-pylv-btn',command:'stgClosePyloricVictory'};
  root=document.querySelector('#stg-gutvision-root');
  if(root)return {root:root,family:'vision',p:p,heading:'.blessing-title',buttons:'#stg-gutvision-cards .fate-card'};
  root=p&&p.querySelector('#stg-encounter-root .stg-void-end,#stg-root .stg-void-end');return root?{root:root,family:'void',p:p,heading:'.stg-void-end-title',copy:'.stg-void-end-sub',buttons:'.stg-void-end-actions button'}:null;
 }
 function entries(s){var controls=Array.from(s.root.querySelectorAll(s.buttons));
  if(s.family==='vision')return controls.map(function(button,i){
   var title=button.querySelector('.blessing-card-title'),detail=button.querySelector('.blessing-card-desc');
   return {role:'vision-'+i,index:i,node:button,command:'stgGutVisionConfirm',text:title.textContent,html:title.innerHTML+'<br>'+detail.innerHTML};
  });
  if(s.family==='void')return controls.flatMap(function(button){
   if(button.matches('.stg-void-end-btn--more'))return [
    {role:'proceed',node:button,command:'stgDisposalProceed',text:'Proceed (Scat Warning)',html:'Proceed (Scat Warning)'},
    {role:'soft',node:button,command:'stgDisposalProceedSoft',text:'Proceed (No Scat)',html:'Proceed (No Scat)'}];
   return button.matches('.stg-void-end-btn')?[{role:'skip',node:button,command:'stgVoidTunnelSkip',text:button.textContent,html:button.innerHTML}]:[];
  }).sort(function(a,b){var ranks={proceed:0,soft:1,skip:2};return ranks[a.role]-ranks[b.role];});
  // The terminal family has one authored Main Menu command, no nested gate.
  return controls.length===1?[{role:'menu',node:controls[0],command:s.command||'stgDisposalToMenu',text:controls[0].textContent,html:controls[0].innerHTML}]:[];
 }
 function context(){if(!mobile())return null;var s=source();if(!s||!s.root.isConnected||s.root.hidden||s.root.style.display==='none')return null;
  var items=entries(s),scope=L.buffer.getScope(),life=lives.get(s.root),controls=items.map(function(item){return item.node;});
  if(!life||life.scope!==scope||life.p!==s.p||controls.length!==life.controls.length||controls.some(function(n,i){return n!==life.controls[i];})){
   life={id:'story-choice-'+(s.family==='vision'?'vision-':'')+(++sequence),scope:scope,p:s.p,controls:controls,consumed:false};lives.set(s.root,life);
   log.info('STORY_CHOICE_SOURCE',{id:life.id,family:s.family,leaves:items.length});
  }
  s.life=life;s.items=items;return s;
 }
 function read(){var s=context();if(!s)return null;var title=s.root.querySelector(s.heading),copy=s.copy&&s.root.querySelector(s.copy),text=title?title.textContent:s.family==='vision'?'Decide Your Fate':'Story';
  if(s.family==='route'&&title)copy=title.previousElementSibling;
  var html=copy?copy.innerHTML:'';
  if(s.family==='pyloric')html=Array.from(s.root.querySelectorAll('.stg-pylv-sub,.stg-pylv-body'),function(n){return n.innerHTML;}).join('<br><br>');
  var art=s.family==='vision'||s.family==='route'?s.root.querySelector('.stg-gutvision-bg,.stg-finale-bg'):null;
  var background={color:'#000',image:art&&art.style.backgroundImage||'none'};
  if(s.family==='route')background.storyLayer=true;
  return L.adapter.storyChoices.normalize({id:s.life.id,sceneId:window.SugarCube&&SugarCube.State&&SugarCube.State.passage||'boot',title:text==='ONE WITH AVERY'?'One With Avery':text,html:html,consumed:s.life.consumed,
   background:background,items:s.items.map(function(item){return {id:s.life.id+':'+item.role,role:item.role,text:item.text,html:item.html,disabled:item.node.disabled||typeof window[item.command]!=='function'};})});
 }
 function model(){var value=read();if(!value)return null;var viewport=window.visualViewport;return {schema:1,scope:L.buffer.getScope(),scene:value.branchId,kind:'story',ready:value.actionsAvailable,story:{html:value.html,hasNarrative:L.adapter.storyActions.hasContent(value.html),paragraphId:value.branchId,pending:false},items:value.items,upgrade:null,scan:null,shell:false,viewArt:false,viewport:{width:innerWidth,height:viewport?viewport.height:innerHeight,offsetTop:viewport?viewport.offsetTop:0,scale:parseFloat(getComputedStyle(document.documentElement).zoom)||1}};}
 function execute(id){var s=context(),item=s&&s.items.find(function(v){return s.life.id+':'+v.role===id;});
  if(!s||s.life.consumed||!item||item.node.disabled||!item.node.isConnected||typeof window[item.command]!=='function')return false;
  if(s.family==='vision'&&(window._stgGutVisionBusy||typeof window.stgGutVisionSelect!=='function'))return false;
  s.life.consumed=true;log.info('COMMAND_SENT',{action:'story-choice',id:id,command:item.command});
  try{
   var dispatched=false;
   L.bridge.pause.game(function(){
    if(s.family==='vision'){
     // One confirmed accordion invokes the native selection, then its newly rendered Move on.
     item.node.click();
     var move=s.root.querySelector('#stg-gutvision-actions .blessing-continue:not(:disabled)');
     if(!move||!move.isConnected||window._stgGutVisionSel!==item.index||window._stgGutVisionBusy)return;
     move.click();
    }else if(s.command)item.node.click();
    else L.bridge.native.call(item.command);
    dispatched=true;
   });
   if(!dispatched){s.life.consumed=false;return false;}
   log.info('COMMAND_RESULT',{action:'story-choice',id:id,phase:'dispatched'});L.bridge.port.emit(['story','actions']);return true;}
  catch(error){log.error('COMMAND_RESULT',error,{action:'story-choice',id:id});throw error;}
 }
 L.bridge.storyChoices={read:read,model:model,execute:execute,owns:function(node){return mobile()&&node.matches('.stg-void-end,#stg-disp-end,#stg-pyl-victory,#stg-route-finale-ov,#stg-gutvision-root');},contains:function(node){return mobile()&&!!node.closest('.stg-void-end,#stg-disp-end,#stg-pyl-victory,#stg-route-finale-ov,#stg-gutvision-root');}};
})();
