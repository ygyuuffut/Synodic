/* Map composition reads only the semantic consumer boundary, never native DOM. */
(function(){'use strict';var api=LUNAR.api.moonshine,C=MOONSHINE_MAP_COMPONENTS,model=null,context=null,slot=null,readyId=null,centerPending=false,layoutQueued=null;
 function watchLabels(){
  if(!window.ResizeObserver)return;
  // 401. Lab geometry applies a width cap before measuring wrapped text.
  // Writing it inside the observer changes the same labels still being
  // delivered. Reflow once on the next UI frame, outside that delivery.
  var own=model;
  if(!own.labels)own.labels=new ResizeObserver(function(){
   if(model!==own||own.labelFrame!=null||!own.root.isConnected)return;
   api.timing.ui(function(){
    own.labelFrame=requestAnimationFrame(function(){
     own.labelFrame=null;
     if(model===own)geometry();
    });
   });
  });
  model.labels.disconnect();
  model.nodes.forEach(function(node){
   if(!node.label.hidden)model.labels.observe(node.label);
  });
 }
 // 039. The source replaces the entire panel on a Lab switch. Only the old
 // drawing survives the handoff. It has no focus, input or source bindings.
 var swap=null;
 function finishSwap(){
  if(!swap)return;
  swap.exit.cancel();swap.enter.cancel();swap.panel.remove();
  swap.host.classList.remove('MOONSHINE-map-switch');
  swap=null;
 }
 function changeLayer(data,next){
  if(!context||!model.nodes.size||!data.topology.nodes.length||!next.animate||
     !((context.identity==='lab'&&data.identity==='lab:annex')||
       (context.identity==='lab:annex'&&data.identity==='lab'))||
     api.assets.locked()||next.closest('[inert]')||matchMedia('(prefers-reduced-motion: reduce)').matches)return null;
  return {drawing:model.root,opacity:swap&&swap.opacity!=null?swap.opacity:1};
 }
 function crossfade(previous){
  var panel=document.createElement('div'),host=slot.parentElement;
  panel.className='MOONSHINE-map-outgoing';
  panel.setAttribute('data-ms-class',slot.getAttribute('data-ms-class'));
  panel.setAttribute('data-MOONSHINE-owned','');
  panel.setAttribute('aria-hidden','true');panel.inert=true;
  panel.append(previous.drawing);
  host.classList.add('MOONSHINE-map-switch');slot.after(panel);
  var current=swap={panel:panel,host:host,
   exit:MOONSHINE_ANIMATION.fade([panel],previous.opacity,0,200),
   enter:MOONSHINE_ANIMATION.fade([slot],1-previous.opacity,1,200)};
  Promise.all([current.exit.finished,current.enter.finished]).then(function(){
   if(swap===current)finishSwap();
  });
 }
 function destroy(){
  finishSwap();
  if(model){
   if(model.labels)model.labels.disconnect();
   if(model.labelFrame!=null)cancelAnimationFrame(model.labelFrame);
   model.root.remove();
  }
  model=null;context=null;slot=null;readyId=null;centerPending=false;
 }
 function reportReady(){if(!model||!context||!model.nodes.size||readyId===context.id||api.assets.locked())return;readyId=context.id;api.logger.scope('MOONSHINE.map').info('MAP_UI_READY',{id:context.id,profile:context.profile});}
 function refresh(domains){if(api.mode()!=='mobile'){destroy();return;}var data=api.map.read();if(!data.available){destroy();return;}
  var next=document.querySelector('#MOONSHINE-root [data-ms-map-slot]');if(!next){destroy();return;}
  var mounted=!model||!context||context.id!==data.id||slot!==next;
  var previous=mounted&&changeLayer(data,next);
  if(mounted){destroy();slot=next;slot.setAttribute('data-MOONSHINE-owned','');model=C.create();slot.append(model.root);api.logger.scope('MOONSHINE.map').info('MAP_MOUNT',{id:data.id,profile:data.profile});}
  var changed=model.topology!==data.topology;context=data;C.structure(model,data);C.state(model,data);reportReady();
  // Fonts and browser translations can rewrap labels after the map mounts.
  // Measure only rendered labels. Never rebuild the graph on a text resize.
  if(changed)watchLabels();
  if(mounted)centerPending=true;if(changed||(domains||[]).includes('viewport')){geometry();layout();}
  if(previous)crossfade(previous);

 }
 // A viewport-only update reflows the owned map without reading the game.
 function geometry(){if(model&&context&&model.root.isConnected)C.geometry(model,context);}
 function layout(){
  if(!model||layoutQueued===model||!centerPending)return;
  var own=layoutQueued=model;
  api.timing.ui(function(){requestAnimationFrame(function(){requestAnimationFrame(function(){
   if(layoutQueued===own)layoutQueued=null;
   if(model!==own||!own.root.isConnected)return;
   geometry();
   if(centerPending&&!api.assets.locked()){
    centerPending=false;
    var current=own.root.querySelector('[data-current="true"]');
    if(current)current.scrollIntoView({block:'center',inline:'nearest'});
   }
  });});});
 }
 function activate(key){
  if(!model||!context)return false;
  var node=model.nodes.get(key);if(!node||node.button.getAttribute('aria-disabled')==='true')return false;
  // Capture the visible mix before a fast reversal detaches the current slot.
  if(swap)swap.opacity=Number(getComputedStyle(slot).opacity);
  return !!api.map.enter(context.id,key);
 }
 api.assets.subscribe(function(){reportReady();if(centerPending&&!api.assets.locked())layout();});
 window.MOONSHINE_MAP=Object.freeze({refresh:refresh,geometry:geometry,destroy:destroy,activate:activate});
})();
