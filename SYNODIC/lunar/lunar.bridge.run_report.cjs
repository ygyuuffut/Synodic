/* Body-mounted report/notice admission, frozen run DTO and validated native callbacks. */
(function(){'use strict';var L=window.LUNAR,cache=new WeakMap(),records=new Map(),sequence=0,log=L.logger.scope('LUNAR.runreport');
 function source(){return document.getElementById('stg-demo-end')||document.getElementById('stg-tease')||document.getElementById('stg-run-stats');}
 // Only STG decides which report includes recovered resources. The Logic
 // score, inventory and current balance have other meanings.
 function recovered(root){
   var gains=root.querySelector('.stg-rs-gains');
   if(!gains)return null;
   function text(selector){var node=gains.querySelector(selector);return node&&node.textContent;}
   var result=L.adapter.runReport.recovery({
     chaos:text('.stg-rs-gain-chaos b'),data:text('.stg-rs-gain-logic b'),
     grace:text('.stg-rs-gain-grace b'),note:text('.stg-rs-gains-note')
   });
   if(!result)log.warn('REPORT_RECOVERY_UNAVAILABLE');
   return result;
 }
 // The port admits new roots here in both display modes. Preserve just the
 // two native strings not provided by stgDemoTeaser before desktop can
 // remove the message. No new observer or interception of STG functions.
 var demoCopy=new WeakMap();
 function owns(node){
  if(!node||node.nodeType!==1)return false;
  if(node.id==='stg-tease'&&node.isConnected&&node.classList.contains('stg-tease--demo')&&!demoCopy.has(node)){
   var kicker=node.querySelector('.stg-demo-kicker'),cta=node.querySelector('.stg-demo-cta');
   if(kicker&&cta)demoCopy.set(node,{kicker:kicker.textContent,cta:cta.outerHTML});
  }
  return node.matches('#stg-run-stats,#stg-tease,#stg-demo-end')||!!node.closest('#stg-run-stats,#stg-tease,#stg-demo-end');
 }
 function background(root){if(root.id==='stg-tease'){var list=Array.from(root.querySelectorAll('.stg-tease-bg')),active=list.filter(function(n){return n.style.opacity==='1';}).pop()||list[0];return {image:active&&active.style.backgroundImage||'none',color:'#08040c'};}
  var story=L.bridge.chrome.story();if(story.background)return story.background;
  if(root.id==='stg-demo-end')return L.bridge.chrome.reportBackground()||{image:'none',color:'#08040c'};
  return L.bridge.chrome.reportBackground()||{image:root.querySelector('.stg-rs-bg').style.backgroundImage,color:'#08040c'};
 }
 // 0.3000 removes the entire message (including its CTA) 380 ms after
 // closing it on desktop. Its key, Menu control and slideshow stay live.
 // Read the public scene record without re-entering or restarting the ending.
 function demoNotice(root,id,key,version){
  var kicker=root.querySelector('.stg-demo-kicker'),title=root.querySelector('.stg-tease-title'),body=root.querySelector('.stg-tease-body'),scene;
  if(!title||!body){
   if(key!=null&&typeof window.stgDemoTeaser==='function')scene=window.stgDemoTeaser(key);
   if(scene)log.info('END_NOTICE_RESTORED',{id:id});
   else log.warn('END_NOTICE_COPY_UNAVAILABLE',{id:id});
  }
  var retained=demoCopy.get(root);
  return {id:id,kind:'notice',variant:'demo-teaser',version:version,
   kicker:kicker&&kicker.textContent||retained&&retained.kicker||'End of Demo',title:title&&title.textContent||scene&&scene.title||'',
   html:body?body.innerHTML:scene?String(scene.body||'')+(retained?retained.cta:''):'',
   canPatreon:canPatreon(root),background:background(root)};
 }
 function canPatreon(root){
  var button=root.querySelector('.stg-demo-btn--pat');
  if(button&&button.disabled||typeof window.stgDemoPatreon!=='function')return false;
  try{return new URL(window.STG_DEMO_PATREON).protocol==='https:';}catch(error){return false;}
 }
 function read(){var root=source();records.forEach(function(value,key){if(!value.root.isConnected)records.delete(key);});if(!root)return null;if(STG_DISPLAY_CONFIG.detectMode()==='mobile')L.bridge.native.suppress(root);
  if(cache.has(root)){var old=cache.get(root);return old.dto.kind==='notice'?Object.assign({},old.dto,{background:background(root)}):old.dto;}
  var demo=root.id==='stg-demo-end',teaser=root.id==='stg-tease',cutoff=teaser&&root.classList.contains('stg-tease--demo'),
   demoKey=cutoff?window._stgDemoKey:null,id='run-report-'+(++sequence),kind=demo||teaser?'notice':'report',
   button=root.querySelector(cutoff?'.stg-demo-btns .stg-demo-btn':demo?'.stg-demo-end-menu':teaser?'.stg-tease-menu':'.stg-rs-actions button:last-child'),
   config=document.getElementById('LUNAR-diagnostic-config'),version=config?JSON.parse(config.textContent).build:'unknown',dto;
  if(cutoff){
   dto=demoNotice(root,id,demoKey,version);
   if(!dto.canPatreon)log.warn('END_NOTICE_LINK_UNAVAILABLE',{id:id,reason:'unavailable'});
  }
  else if(kind==='notice'){var prefix=demo?'.stg-demo-end':'.stg-tease',link=demo&&root.querySelector('.stg-demo-end-cta'),external=null;
   if(link){try{var url=new URL(link.getAttribute('href'),document.baseURI);if(url.protocol==='https:')external={href:url.href,label:L.adapter.storyActions.label(link.textContent)};else log.warn('END_NOTICE_LINK_UNAVAILABLE',{id:id,reason:'protocol'});}catch(error){log.warn('END_NOTICE_LINK_UNAVAILABLE',{id:id,reason:'invalid-url'});}}
   var heading=root.querySelector(prefix+'-title'),body=root.querySelector(prefix+'-body');
   dto={id:id,kind:kind,variant:demo?'demo':'teaser',title:heading?heading.textContent:'',html:body?body.innerHTML:'',background:background(root),version:version,link:external};
   if(teaser&&!heading&&!body&&button)dto.exitLabel=L.adapter.storyActions.label(button.textContent);
  }
  else{var G=window._STG||{},refs=(window._stgRsDeckRef||[]).slice(),profile=typeof stgAlignProfile==='function'?stgAlignProfile(G):{},sig=typeof stgAlignSignature==='function'?stgAlignSignature(profile):{hex:'#888894'},title=root.querySelector('.stg-rs-title');
   dto={id:id,kind:kind,variant:title.classList.contains('stg-rs-title--grace')?'grace':title.classList.contains('stg-rs-title--logic')?'logic':'chaos',title:title.textContent.toUpperCase(),titleColor:getComputedStyle(title).color,version:version,axes:L.adapter.runReport.axes(profile,window.STG_ALIGN_LABELS||{},window.STG_ALIGN_COLORS||{}),alignmentColor:sig.hex,dominant:sig.dominant,statistics:Array.from(root.querySelectorAll('.stg-rs-row')).map(function(row){return {label:row.querySelector('.stg-rs-k').textContent,value:row.querySelector('.stg-rs-v').textContent};}),score:root.querySelector('.stg-rs-logic-score')?Array.from(root.querySelector('.stg-rs-logic-score').children).map(function(n){return n.textContent.trim();}).filter(Boolean).join('\n'):null,deckTotal:(G.masterDeck||[]).length,deck:L.adapter.runReport.deck(refs,G.masterDeck||[]),upgrades:(G.ownedBoons||[]).map(function(key,i){var b=(window.STG_BOONS||[]).concat(window.STG_STOMACH_BOONS||[]).find(function(b){return b.id===key;});return {id:key,key:'upgrade-'+i,title:b?b.title:key,description:b?String(b.desc||''):'Description unavailable.',flavor:b?String(b.flavor||(window.STG_CARD_FLAVOR||{})[b.title]||''):'',icon:b&&b.icon||'📀'};}),background:background(root)};
   dto.recovery=recovered(root);
  }
  var record={root:root,button:button,demoKey:demoKey,dto:dto,refs:kind==='report'?refs:[],scope:L.buffer.getScope(),game:window._STG,used:false};cache.set(root,record);records.set(id,record);log.info(kind==='report'?'RUN_REPORT_AVAILABLE':'END_NOTICE_AVAILABLE',{id:id,kind:kind,variant:dto.variant,recovery:!!dto.recovery});return dto;
 }
 function valid(id){
  var r=records.get(id);
  if(!r||r.root!==source()||!r.root.isConnected)return null;
  if(r.dto.variant==='demo-teaser'&&(r.demoKey!==window._stgDemoKey||!r.root.classList.contains('stg-tease--demo')))return null;
  return r.dto.kind==='notice'||r.scope===L.buffer.getScope()&&r.game===window._STG?r:null;
 }
 function reject(id,action,reason){
  log.info('COMMAND_RESULT',{id:id,action:action,accepted:false,reason:reason});
  return false;
 }
 function proceed(id){
  var r=valid(id),action=r&&r.dto.kind==='report'?'continue-story':r&&r.dto.variant==='teaser'?'exit-teaser':'return-menu';
  if(!r||r.used)return reject(id,action,r?'used':'stale');
  if(!r.button||!r.button.isConnected||!r.root.contains(r.button)||r.button.disabled)return reject(id,action,'unavailable');
  r.used=true;
  log.info('COMMAND_SENT',{id:id,action:action});
  try{
   L.bridge.pause.game(function(){r.button.click();});
   L.bridge.port.emit(['runReport','presentation']);
   log.info('COMMAND_RESULT',{id:id,action:action,accepted:true});
   return true;
  }catch(error){log.error('COMMAND_RESULT',error,{id:id,action:action});throw error;}
 }
 function patreon(id){
  var r=valid(id);
  if(!r||r.used||r.dto.variant!=='demo-teaser')return reject(id,'patreon','stale');
  if(!r.dto.canPatreon||!canPatreon(r.root))return reject(id,'patreon','unavailable');
  log.info('COMMAND_SENT',{id:id,action:'patreon'});
  try{
   // Invoke the original command synchronously within the player gesture.
   // It survives normal desktop dismissal and never consumes Return.
   L.bridge.pause.game(function(){window.stgDemoPatreon();});
   log.info('COMMAND_RESULT',{id:id,action:'patreon',accepted:true});
   return true;
  }catch(error){log.error('COMMAND_RESULT',error,{id:id,action:'patreon'});throw error;}
 }
 function inspect(id,key){var r=valid(id);if(!r||r.used||r.dto.kind!=='report')return false;var item=r.dto.deck.find(function(item){return item.id===key;}),card=item&&r.refs.find(function(c){return c&&c.name===item.name;});return card?L.bridge.cards.inspect(card):false;}
 // The native teaser parks its hidden passage on Menu after mounting. That
 // is underlay cleanup, not dismissal of the retained ending presentation.
 function retainsUnderlay(to){var root=source();return to==='Menu'&&!!window._stgTeaseParked&&!!root&&root.id==='stg-tease'&&root.isConnected;}
 // Legacy DEMO intercepts missing stomach passages. Keep normal scene
 // preparation when the destination exists (0.3000) or cannot be checked.
 function redirectsToNotice(to){
  if(window.STG_DEMO!==true||typeof window.stgDemoEnd!=='function'||(to!=='StomachMap'&&to!=='StomachFate'))return false;
  var story=window.SugarCube&&window.SugarCube.Story;
  return !!story&&typeof story.has==='function'&&story.has(to)===false;
 }
 L.bridge.runReport=Object.freeze({read:read,valid:function(id){return !!valid(id);},owns:owns,active:function(){return !!source();},retainsUnderlay:retainsUnderlay,redirectsToNotice:redirectsToNotice,proceed:proceed,patreon:patreon,inspect:inspect});
})();
