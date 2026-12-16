/* Owned combat settlement and notifications from native, committed balance changes. */
(function () {
 'use strict';
 var api=LUNAR.api.moonshine, C=MOONSHINE_RESULT_COMPONENT, view=null, id=null, focus=null;
 var log=api.logger.scope('MOONSHINE.result'), notices=null;

 function destroy() {
  if (!view) return;
  view.root.remove();
  view=null;
  id=null;
  api.timing.release('combat-result');
  if (focus&&focus.isConnected) focus.focus({preventScroll:true});
  focus=null;
 }

 function geometry() {
  if (!view) return;
  var screen=api.display.viewport();
  view.root.style.zoom=String(1/screen.scale);
  view.root.style.width=screen.width+'px';
  view.root.style.height=screen.height+'px';
 }

 function refresh(summary,domains) {
  var data=summary.over&&api.combat.result(summary.id);
  if (!data) { destroy();return; }
  if (!view||id!==data.id) {
   destroy();
   id=data.id;
   focus=document.activeElement;
   view=C.create();
   C.update(view,data);
   document.getElementById('MOONSHINE-root').append(view.root);
   api.timing.acquire('combat-result');
   geometry();
   view.claim.focus({preventScroll:true});
   log.info('RESULT_OPEN',{id:id,outcome:data.outcome});
  } else {
   C.update(view,data);
   if (domains.includes('viewport')) geometry();
  }
 }

 function publish() {
  if (!notices) return;
  if (api.mode()!=='mobile') { notices=null;return; }
  var current=MOONSHINE_PRESENTATION.status();
  if (current.mode==='COMBAT' || current.sceneId===notices.source || api.assets.locked() ||
      api.transitions.status().kind!=='silent' || !api.chrome.sceneReady()) return;
  var changes=notices.changes;
  notices=null;
  changes.forEach(MOONSHINE_POPUPS.showStatistic);
 }

 function activate(mode) {
  if (!view||view.claim.disabled||mode==='skip'&&view.skip.disabled) return;
  var previous=mode==='claim'?api.updates.scalars().player:null, source=api.chrome.presentation().sceneId;
  var command=id, current=view;
  view.skip.disabled=view.claim.disabled=true;
  api.timing.release('combat-result');
  function restore() {
   if (view!==current) return;
   api.timing.acquire('combat-result');
   view.claim.disabled=false;
   var data=api.combat.result(command);
   if (data) C.update(view,data);
  }
  try {
   if (!api.combat.settle(command,mode)) { restore();return; }
   if (previous) {
    var after=api.updates.scalars().player;
    var changes=['data','grace','chaos'].flatMap(function (kind) {
     var before=Number(previous[kind]), value=Number(after[kind]), delta=value-before;
     return Number.isFinite(delta)&&delta>0?[{kind:kind,delta:delta,value:value}]:[];
    });
    if (changes.length) { notices={source:source,changes:changes};queueMicrotask(publish); }
   }
   log.info('RESULT_CONTINUE',{id:command,mode:mode});
   if (view===current) destroy();
  } catch (error) {
   restore();
   log.error('RESULT_FAILED',error,{id:command,mode:mode});
   throw error;
  }
 }

 api.assets.subscribe(function () { if (view) geometry();if (notices) queueMicrotask(publish); });
 api.transitions.subscribe(function () { if (notices) queueMicrotask(publish); });
 api.chrome.subscribe(function () { if (notices) queueMicrotask(publish); });
 window.MOONSHINE_RESULT=Object.freeze({refresh:refresh,destroy:destroy,activate:activate,root:function () { return view&&view.root; }});
})();
