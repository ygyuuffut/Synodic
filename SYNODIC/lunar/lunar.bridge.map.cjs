/* Read the already-rendered graph, never generate routes or copy click rules. */
(function(){'use strict';var L=window.LUNAR,A=L.adapter.map,life=null,serial=0,scaffolds=new WeakSet(),log=L.logger.scope('LUNAR.map');
 function identity(){var scene=window.SugarCube&&SugarCube.State&&SugarCube.State.passage,g=window._STG||{};
  if(scene==='MapScreen')return 'manor:'+String(g.mapState&&g.mapState.currentSubmap||'');
  if(scene==='StomachMap')return 'stomach:'+String(g._stomachRoute||'')+':'+!!window.STG_STOMACH_FORCED_PATH;
  return scene==='Lab'?(window._stgLabView==='annex'?'lab:annex':'lab'):null;
 }
 function source(){var scene=window.SugarCube&&SugarCube.State&&SugarCube.State.passage,id={MapScreen:'stg-mapscreen-root',StomachMap:'stg-stomach-root',Lab:'stg-lab-root'}[scene],root=id&&document.getElementById(id),svg=root&&root.querySelector('.submap-svg');return root&&svg&&!root.closest('.passage-out')?{root:root,svg:svg,scene:scene}:null;}
 // 402. SugarCube can restore the passage without STG's in-memory player.
 // A rendered stomach graph alone does not authorize travel to RestSite.
 function orphaned(s){
  return s.scene==='StomachMap'&&STG_DISPLAY_CONFIG.detectMode()==='mobile'&&
    (!window._STG||!window._STG.player);
 }
 function rememberScaffold(root){
  if(scaffolds.has(root))return;
  scaffolds.add(root);
  if(root.id!=='stg-stomach-root')return;
  var s=source();
  if(!s||s.root!==root||!orphaned(s))return;
  var scope=L.buffer.getScope(),game=window._STG;
  // Do not navigate inside capture. Recheck identity after synchronous
  // initialization, then let the existing Menu restore a real save.
  queueMicrotask(function(){
   var now=source();
   if(!now||now.root!==root||!orphaned(now)||window._STG!==game||
      L.buffer.getScope()!==scope||L.recovery.blocked())return;
   log.warn('MAP_RESUME_MISSING_PLAYER',{scene:now.scene});
   L.bridge.pause.game(function(){
    L.bridge.native.call('stgGoTo','Menu');
    if(SugarCube.State.passage!=='Menu'||document.getElementById('stg-confirm-modal'))return;
    var saved=typeof window.stgHasAnySave==='function'&&window.stgHasAnySave();
    L.bridge.native.call('stgShowAlertModal',{title:'Run Interrupted',body:saved?
     'The map could not resume after reloading. Choose Continue Run or Load to restore a save.':
     'The map could not resume after reloading. No saved run was found. Choose Play to start again.'});
   });
  });
 }
 function num(el,name){return Number(el.getAttribute(name))||0;}
 function metadata(s){var g=window._STG||{};
  if(s.scene==='Lab')return (s.svg.querySelector('.annex-back')?window.STG_LAB_ANNEX:window.STG_LAB_NODES)||{};
  if(s.scene==='MapScreen'){var m=g.mapState||{},sm=(m.submaps&&m.submaps[m.currentSubmap])||(window.STG_SUBMAPS||{})[m.currentSubmap];return sm&&sm.nodes||{};}
  var types=g._stomachLayout||{},layout=g._stomachRoute==='logic'?window.STG_STOMACH_LAYOUT_LOGIC:window.STG_STOMACH_LAYOUT,out={};
  if(window.STG_STOMACH_FORCED_PATH){['entry','f1','f2','fv','f3','boss'].forEach(function(key){out[key]={type:types[key]||'event'};});}
  else Object.keys(layout||{}).forEach(function(key){out[key]={x:layout[key].x,y:layout[key].y,type:types[key]||'event'};});
  return out;
 }
 function ensure(s){var id=identity(),game=window._STG,scope=L.buffer.getScope();if(!life||life.identity!==id||life.root!==s.root||life.game!==game||life.scope!==scope){life={id:'map-'+(++serial),identity:id,root:s.root,game:game,scope:scope,handles:new Map(),warned:new Set(),topology:null,signature:null};log.info('MAP_CONTEXT',{id:life.id,identity:id});}return life;}
 function read(){var s=source();if(!s||orphaned(s))return Object.freeze({available:false});var ctx=ensure(s),g=window._STG||{},profile=s.scene==='StomachMap'?(g._stomachRoute==='logic'?'stomach.logic':'stomach.normal'):s.scene==='Lab'?'lab':'manor',meta=metadata(s),keys=Object.keys(meta),vb=s.svg.viewBox.baseVal,width=vb.width;
  var groups=Array.from(s.svg.querySelectorAll('.submap-node,.lab-node')),nodes=[],states=[],handles=new Map();
  groups.forEach(function(el,i){var origin=el.style.transformOrigin.match(/(-?[\d.]+)px\s+(-?[\d.]+)px/),x=origin?Number(origin[1]):0,y=origin?Number(origin[2]):0,key=keys[i],raw=meta[key]||{},type=raw.type||Array.from(el.classList).find(function(c){return /^submap-node-(?!current|adj)/.test(c);});if(type&&type.indexOf('submap-node-')===0)type=type.slice(12);
   // The Annex paints optional holiday, book, return and Gilly in a different
   // order from its metadata. Resolve each rendered key before binding a handle.
   var portrait='',news=false,muted=false,here;
   if(profile==='lab'){
    key=keys.find(function(k){return el.classList.contains('annex-'+k)||el.classList.contains('lab-node-'+k);});
    raw=meta[key]||{};type=raw.type||key;
    here=ctx.identity==='lab:annex'?window._stgAnnexHere||'back':window._stgLabHere||'arc';
    if(el.classList.contains('annex-gilly--unknown')){type='event';raw={label:raw.labelUnknown||'???'};}
    if(type==='arc'||type==='gilly'){
     var image=el.querySelector('image');
     portrait=image&&image.getAttribute('href')||'';
    }
    var marks=window._stgLabMeta&&window._stgLabMeta.marks;
    news=!!el.querySelector('.lab-new-mark')&&(!marks||!!marks[type]);
    muted=el.classList.contains('annex-holiday-used')||el.classList.contains('annex-gilly--resting')||el.classList.contains('lab-node-locked');
   }
   var visual=A.visual(type,raw.boss,profile,key);if(visual==='unknown'&&!ctx.warned.has(String(type))){ctx.warned.add(String(type));log.warn('MAP_UNKNOWN_TYPE',{type:String(type||''),identity:ctx.identity});}
   var id=String(key==null?x+':'+y:key),current=el.classList.contains('submap-node-current')||s.scene==='Lab'&&key===here,available=typeof el.onclick==='function'&&!(s.scene==='MapScreen'&&(raw.locked||raw.ventOut)),cleared=s.scene==='MapScreen'?!!(g.mapState&&g.mapState.clearedNodes&&g.mapState.clearedNodes[g.mapState.currentSubmap+'|'+key]):s.scene==='StomachMap'?!!(g._stomachCleared&&g._stomachCleared[key]):false;
   // Original labels are text, never the old SVG icon/check symbol.
   var label=raw.label||'';if(s.scene==='MapScreen'&&visual!=='nav.exit'&&visual!=='nav.entry')label='';
   nodes.push(Object.freeze({id:id,x:x,y:y,visualKey:visual,direction:visual==='nav.exit'?A.direction(profile==='lab'&&type==='back'?'up':raw.direction,x,width):null,label:String(label),name:A.label(visual),portrait:portrait}));
   states.push(Object.freeze({id:id,current:current,available:available,cleared:cleared,news:news,muted:muted,locked:!!raw.locked}));
   // Some doors still carry an onclick; the native stgEnterNode rejects them.
   if(available)handles.set(id,el);
  });ctx.handles=handles;
  var edges=[],edgeStates=[];Array.from(s.svg.children).filter(function(el){return el.localName==='line';}).forEach(function(el,i){var id='edge-'+i;edges.push(Object.freeze({id:id,x1:num(el,'x1'),y1:num(el,'y1'),x2:num(el,'x2'),y2:num(el,'y2'),dash:String(el.getAttribute('stroke-dasharray')||'')}));edgeStates.push(Object.freeze({id:id,emphasized:num(el,'stroke-width')>=5}));});
  var signature=JSON.stringify([profile,nodes,edges]);if(signature!==ctx.signature){ctx.signature=signature;ctx.topology=Object.freeze({nodes:Object.freeze(nodes),edges:Object.freeze(edges)});}
  // Existing portrait resolver is pure; no new image fetch or resource source.
  var portrait=typeof window.stgPlayerPortraitUrl==='function'&&g.player?window.stgPlayerPortraitUrl(g.player):'';
  if(!window._stgMapWalking)ctx.destination=null;
  return Object.freeze({schema:1,available:true,id:ctx.id,identity:ctx.identity,profile:profile,topology:ctx.topology,state:Object.freeze({nodes:Object.freeze(states),edges:Object.freeze(edgeStates),portrait:String(portrait||''),destination:ctx.destination||null})});
 }
 // The original Lab walks an invisible desktop token, then fades its
 // hidden tree. Keep native routing, gates, coordinates and callbacks.
 // Only bypass those two synchronous dispatch hooks during our own click.
 function dispatchLab(el){
  var walk=window.stgLabTokenWalk,swap=window.stgLabSwapScreen;
  function arrive(points,done){
   var token=document.getElementById('lab-beta-token'),last=points&&points[points.length-1];
   if(token&&last)token.setAttribute('transform','translate('+last.x+','+last.y+')');
   window._stgLabTraveling=false;
   if(done)done();
  }
  function change(render,after){render();if(after)after();}
  try{
   if(typeof walk==='function')window.stgLabTokenWalk=arrive;
   if(typeof swap==='function')window.stgLabSwapScreen=change;
   el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
  }finally{
   if(window.stgLabTokenWalk===arrive)window.stgLabTokenWalk=walk;
   if(window.stgLabSwapScreen===change)window.stgLabSwapScreen=swap;
  }
 }
 function enter(id,key){var s=source(),ctx=life;if(!s||orphaned(s)||!ctx||ctx.id!==id||ctx.root!==s.root||ctx.game!==window._STG||ctx.scope!==L.buffer.getScope()||ctx.identity!==identity()||L.assets.locked()||L.bridge.pause.active())return false;
  if(s.scene!=='Lab'&&window._stgMapWalking)return false;
  // Refresh handles if the native renderer has replaced its SVG; retain its gate.
  read();var el=ctx.handles.get(String(key));if(!el||!el.isConnected||!s.root.contains(el)||typeof el.onclick!=='function')return false;
  var lab=s.scene==='Lab'&&STG_DISPLAY_CONFIG.detectMode()==='mobile';
  log.info('MAP_ENTER',{id:id,node:String(key),instantLab:lab});
  if(lab)dispatchLab(el);
  else{
   el.dispatchEvent(new MouseEvent('click',{bubbles:true,cancelable:true}));
   // The native token starts only for a valid step with power remaining.
   // Arrival belongs to STG. Never move the current marker in anticipation.
   if(window._stgMapWalking&&life===ctx){
    ctx.destination=String(key);
    L.bridge.port.emit(['map']);
   }
  }
  return true;
 }
 function legend(root){var data=read();if(!data.available)return Object.freeze([]);var byLabel={Vent:'nav.vent',Encounter:'combat.normal',Event:'event.normal',Upgrade:'upgrade',Rest:'rest',Boss:'combat.boss',Door:'nav.exit',Entry:'nav.entry','Special Event':'event.special',Special:'event.special',Void:'void',Safe:'logic.safe',Dangerous:'logic.dangerous',Restorative:'logic.restorative',Gamble:'logic.gamble',Pylorus:'logic.pylorus'},seen=new Set(),rows=[];
  Array.from(root.querySelectorAll('.map-legend-inline > .mlg-item')).forEach(function(el){var label=el.textContent.trim(),key=byLabel[label];if(!key||seen.has(key))return;seen.add(key);rows.push(Object.freeze({id:key,visualKey:key,label:label,description:String(el.getAttribute('data-tip')||'')}));});
  data.topology.nodes.forEach(function(n){if(seen.has(n.visualKey))return;seen.add(n.visualKey);rows.push(Object.freeze({id:n.visualKey,visualKey:n.visualKey,label:n.portrait?n.label:A.label(n.visualKey),portrait:n.portrait,description:''}));});return Object.freeze(rows);
 }
 // A deferred native boot can replace an initially empty scene root. That
 // first graph needs its scene scaffold; same-root state rebuilds do not.
 L.bridge.map=Object.freeze({read:read,enter:enter,identity:identity,legend:legend,rememberScaffold:rememberScaffold,hasScaffold:function(root){return scaffolds.has(root);}});
})();
