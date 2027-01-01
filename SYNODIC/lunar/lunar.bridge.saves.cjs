/* STG edition and game version are fixed at bootstrap. Only the four
   edition-owned slots participate in rotation. Shared saves require consent. */
(function(){
 'use strict';
 var L=window.LUNAR,listeners=new Set(),installed=false,log=L.logger.scope('LUNAR.saves');
 var A=L.adapter.saves,active=null,prefix=null,autoKey=null;
 var legacySlots=['auto',0,1,2],sessions=new WeakMap(),sequence=0,fileSequence=0;
 var gameVersion=null,historyChecked=false,held=new Set();
 var importListener=null,proposal=null,pickerRows=new WeakMap();
 function edition(){return active||(window.STG_DEMO===true?'demo':'pc');}
 function hasSave(){return typeof window.stgHasAnySave==='function'&&window.stgHasAnySave();}
 // The two exports share a SugarCube story id. Scope only this page's
 // SugarCube store instances, never Storage.prototype or another document.
 // Their native serializers and quotas continue to apply unchanged.
 var scopedStores=new WeakSet();
 // The exported story starts on Menu. Restoring just a SugarCube passage
 // after a browser refresh would run its effects without STG's live player.
 // Inspect the current edition's transient moment before Engine.start().
 var reloadPending=false;
 function checkReload(){
  var engine=window.SugarCube,perf=window.performance;
  if(!engine?.session||!scopedStores.has(engine.session)||engine.State?.passage)return;
  var navigation=perf?.getEntriesByType?.('navigation')?.[0];
  if(navigation?navigation.type!=='reload':perf?.navigation?.type!==1)return;
  try{
   var state=engine.session.get('state');
   if(!state||!Number.isInteger(state.index))return;
   var history=Array.isArray(state.delta)?engine.State.deltaDecode(state.delta):state.history;
   var passage=history?.[state.index]?.title;
   if(!passage||passage==='Menu')return;
   reloadPending=true;
   log.info('PLAY_RELOAD_DETECTED',{passage:passage,edition:active});
  }catch(_){
   // Corrupt moments still belong to the separate fatal recovery path.
   log.warn('PLAY_RELOAD_STATE_UNREADABLE');
  }
 }
 function awaitingReload(){
  return reloadPending&&!L.recovery?.blocked()&&window.SugarCube?.State?.passage==='Menu'&&
   !!document.querySelector('.passage:not(.passage-out) #stg-menu-root .menu-content')&&
   !document.getElementById('stg-consent-overlay');
 }
 function acknowledgeReload(){
  if(!awaitingReload())return false;
  reloadPending=false;
  log.info('PLAY_RELOAD_ACKNOWLEDGED',{edition:active});
  return true;
 }
 function scopeStoryStores(){
  if(!active||!window.SugarCube)return;
  var namespace='synodic.'+active+'.';
  [SugarCube.session,SugarCube.storage].forEach(function(store){
   if(!store||scopedStores.has(store)||!Object.isExtensible(store))return;
   var methods=['get','set','has','delete','keys'];
   if(!methods.every(function(name){return typeof store[name]==='function';}))return;
   var native={};
   methods.forEach(function(name){native[name]=store[name].bind(store);});
   function keys(){return native.keys().filter(function(k){return k.startsWith(namespace);})
    .map(function(k){return k.slice(namespace.length);});}
   var descriptors={keys:{value:keys},clear:{value:function(){
    keys().forEach(function(k){native.delete(namespace+k);});return true;
   }}};
   ['get','has','set','delete'].forEach(function(name){
    descriptors[name]={value:function(key,value){
     // Suppress only the engine's initial restore. Its normal first Menu
     // write replaces this transient state. Save slots and history stay intact.
     if(reloadPending&&store===SugarCube.session&&name==='get'&&key==='state'&&!SugarCube.State.passage)return null;
     return native[name](typeof key==='string'&&key?namespace+key:key,value);
    }};
   });
   Object.defineProperties(store,descriptors);
   scopedStores.add(store);
  });
 }
 function resetStorage(){
  if(!sameGame()||pending(false)||!prepareHistory()||held.size)return false;
  var rows=legacySlots.map(function(slot){return readTarget(slot);});
  if(rows.some(function(row){return !row.view.available||localStorage.getItem(row.key)!==row.raw;}))return false;
  // Delete only known edition-owned keys. In particular, preserve legacy
  // saves, shared preferences and unrelated keys which happen to start stg_.
  for(var row of rows){
   if(localStorage.getItem(row.key)!==row.raw)return false;
   if(row.raw!==null)localStorage.removeItem(row.key);
   if(localStorage.getItem(row.key)!==null)return false;
  }
  if(window.SugarCube)[SugarCube.session,SugarCube.storage].forEach(function(store){
   if(store&&scopedStores.has(store))store.clear();
  });
  sessions=new WeakMap();retireImport();
  log.info('SAVE_EDITION_RESET',{edition:active});
  return true;
 }
 function slotIndex(index){return Number.isInteger(index)&&index>=0&&index<3&&index<window.STG_SAVE_SLOT_COUNT;}
 function legacyKey(slot){return slot==='auto'?'stg_save_auto':'stg_save_slot_'+slot;}
 function currentKey(slot){return slot==='auto'?autoKey:prefix+slot;}
 function previousKey(slot){return 'stg_save_'+active+'_previous_'+(slot==='auto'?'auto':'slot_'+slot);}
 function allowed(payload){return A.importable(payload,active,window.STG_SAVE_VERSION,window._STG_SAVE_GLOBALS);}
 function pending(auto){return L.bridge.actions?.cleanserPending?.(auto);}
 // A copy accepted by this game belongs in its current slots, even though
 // the source version displayed on it can be older or unknown.
 function slotVersion(payload){
  return A.gameVersion(payload.synodicSlotVersion)||A.gameVersion(payload.synodicGameVersion);
 }
 function archive(row,copied){
  var slots=row.slot==='auto'?['auto']:[0,1,2];
  var history=slots.map(function(slot){
   var key=previousKey(slot),raw=localStorage.getItem(key),payload=A.parse(raw);
   return {slot:slot,key:key,raw:raw,ts:A.timestamp(payload),owned:payload?.synodicEdition===active&&allowed(payload)};
  });
  // Prefer the matching slot when empty. Once full, compare the timestamps
  // across all three manual slots, including survivors of earlier upgrades.
  // Resume a verified copy interrupted before removal. Match each survivor
  // once so two intentional, byte-identical manual slots still survive.
  var duplicate=history.find(function(item){return !copied.has(item.key)&&item.raw===row.raw;});
  var empty=history.filter(function(item){return item.raw===null;});
  var dest=duplicate||empty.find(function(item){return item.slot===row.slot;})||empty[0];
  if(!dest){
   if(history.some(function(item){return !item.owned||!item.ts;})||!row.ts||!allowed(A.parse(row.raw)))return false;
   var oldest=history.reduce(function(a,b){return a.ts<=b.ts?a:b;});
   if(row.ts>oldest.ts)dest=oldest;
  }
  if(localStorage.getItem(row.key)!==row.raw)return false;
  if(dest){
   if(localStorage.getItem(dest.key)!==dest.raw)return false;
   // A failing setItem leaves the previous value intact. Never clear a
   // destination to make space, and verify the exact bytes before removal.
   if(!duplicate)localStorage.setItem(dest.key,row.raw);
   if(localStorage.getItem(dest.key)!==row.raw)return false;
   copied.add(dest.key);
  }else if(history.some(function(item){return localStorage.getItem(item.key)!==item.raw;}))return false;
  if(localStorage.getItem(row.key)!==row.raw)return false;
  localStorage.removeItem(row.key);
  if(localStorage.getItem(row.key)!==null)return false;
  log.info('SAVE_HISTORY_ROTATED',{edition:active,slot:row.slot,kept:!!dest});
  return true;
 }
 function prepareHistory(){
  if(historyChecked||!active||!gameVersion)return true;
  try{
   // 0005 tagged the edition but not the game. Record the owning game once
   // without altering those files or claiming it was their source version.
   var key='stg_save_'+active+'_version',last=A.gameVersion(localStorage.getItem(key)),unknown=false;
   var rows=[],copied=new Set();
   legacySlots.forEach(function(slot){
    var raw=localStorage.getItem(currentKey(slot)),payload=A.parse(raw);
    if(!payload||payload.synodicEdition!==active)return;
    var version=slotVersion(payload);
    if(!version)unknown=true;
    if((version||last||gameVersion)!==gameVersion)
     rows.push({slot:slot,key:currentKey(slot),raw:raw,ts:A.timestamp(payload)});
   });
   rows.sort(function(a,b){return b.ts-a.ts;});
   rows.forEach(function(row){
    try{if(archive(row,copied))return;}catch(_){}
    held.add(row.slot);
    log.warn('SAVE_HISTORY_HELD',{edition:active,slot:row.slot});
   });
   if(!held.size&&unknown&&last!==gameVersion){
    try{localStorage.setItem(key,gameVersion);}
    catch(_){log.warn('SAVE_VERSION_UNAVAILABLE',{edition:active});}
   }
   historyChecked=true;
   return true;
  }catch(_){log.warn('SAVE_HISTORY_UNAVAILABLE',{edition:active});return false;}
 }
 function available(slot){return prepareHistory()&&!held.has(slot);}
 function sources(){
  var list=[];
  legacySlots.forEach(function(slot){list.push({origin:'previous',slot:slot,key:previousKey(slot)});});
  held.forEach(function(slot){list.push({origin:'held',slot:slot,key:currentKey(slot)});});
  legacySlots.forEach(function(slot){list.push({origin:'shared',slot:slot,key:legacyKey(slot)});});
  return list;
 }
 function hasLegacy(){
  if(!active||!prepareHistory())return false;
  try{return sources().some(function(source){
   var raw=localStorage.getItem(source.key);
   if(raw===null)return false;
   var payload=A.parse(raw);
   return !payload||A.compatible(payload,active);
  });}catch(_){return false;}
 }
 function currentPicker(){return document.getElementById('stg-slot-picker');}
 function sameGame(){
  return !!active&&(window.STG_DEMO===true?'demo':'pc')===active&&A.gameVersion(window.STG_VERSION)===gameVersion&&
   window.STG_SAVE_KEY_PREFIX===prefix&&window.STG_SAVE_SLOT_COUNT===3&&window.STG_SAVE_VERSION===1;
 }
 function context(){
  return {picker:currentPicker(),scope:L.buffer.getScope(),game:window._STG,passage:window.State?.passage,
   mode:window._stgSlotPickerMode,display:window.STG_DISPLAY_CONFIG?.detectMode?.()};
 }
 function current(ctx){
  return !!ctx&&ctx.picker===currentPicker()&&ctx.scope===L.buffer.getScope()&&ctx.game===window._STG&&
   ctx.passage===window.State?.passage&&ctx.mode===window._stgSlotPickerMode&&
   ctx.display===window.STG_DISPLAY_CONFIG?.detectMode?.()&&sameGame();
 }
 function admitted(ctx){
  return current(ctx)&&!pending(false)&&!L.recovery?.blocked()&&!L.assets?.locked();
 }
 function owned(payload){
  // 0005 tagged this edition before source versions existed. A migrated
  // copy has a separate slot version and remains loadable on next boot.
  if(!allowed(payload)||payload.synodicEdition!==active)return false;
  if(Object.hasOwn(payload,'synodicSlotVersion'))return A.gameVersion(payload.synodicSlotVersion)===gameVersion;
  return !Object.hasOwn(payload,'synodicGameVersion')||A.gameVersion(payload.synodicGameVersion)===gameVersion;
 }
 function readTarget(slot,previous){
  var ready=available(slot),key=currentKey(slot),raw=localStorage.getItem(key),payload=A.parse(raw);
  var ok=ready&&(raw===null||owned(payload)&&(slot!=='auto'||!Object.hasOwn(payload,'synodicSlotVersion')));
  var old=previous?.rows.get('current:'+slot);
  var id=old&&old.raw===raw?old.id:'current-'+(++sequence);
  return {id:id,slot:slot,key:key,origin:'current',raw:raw,
   view:A.target(id,slot,ok?payload:null,raw!==null,ok)};
 }
 function legacy(){
  var entries=[],slots=[],auto=null,ctx=context(),picker=ctx.picker;
  if(active&&picker&&current(ctx)&&prepareHistory())try{
   var previous=sessions.get(picker);
   if(!current(previous))previous=null;
   ctx.rows=new Map();
   legacySlots.forEach(function(slot){
    var row=readTarget(slot,previous);
    ctx.rows.set('current:'+slot,row);
    if(slot==='auto')auto=row.view;
    else slots.push(row.view);
   });
   sources().forEach(function(source){
    var slot=source.slot,raw=localStorage.getItem(source.key);
    if(raw===null)return;
    var payload=A.parse(raw);
    if(payload&&!A.compatible(payload,active))return;
    var key=source.origin+':'+slot,prior=previous?.rows.get(key);
    var id=prior&&prior.raw===raw?prior.id:'legacy-'+(++sequence);
    ctx.rows.set(key,{key:source.key,slot:slot,raw:raw,id:id,origin:source.origin});
    var valid=allowed(payload);
    entries.push(A.legacyEntry(id,slot,payload,valid,source.origin,valid?summary(payload):null));
   });
   sessions.set(picker,ctx);
  }catch(_){
   sessions.delete(picker);entries=[];slots=[];auto=null;
   log.warn('SAVE_PICKER_UNAVAILABLE',{reason:'storage'});
  }
  return Object.freeze({edition:edition(),entries:Object.freeze(entries),slots:Object.freeze(slots),auto:auto});
 }
 function receipt(id,isCurrent){
  var session=sessions.get(currentPicker());
  if(!admitted(session))return null;
  for(var row of session.rows.values()){
   if(row.id===id&&isCurrent===(row.origin==='current')&&row.raw!==null&&
      (!isCurrent||row.view.available)&&localStorage.getItem(row.key)===row.raw)return row;
  }
  return null;
 }
 function exportSave(id,isCurrent){
  var event=isCurrent?'SAVE_EXPORT':'LEGACY_EXPORT';
  try{
   var row=receipt(id,isCurrent);
   if(!row){log.debug(event+'_REJECTED',{reason:'stale'});return false;}
   var slot=row.slot,name=slot==='auto'?'auto':'slot'+(slot+1);
   log.info(event+'_READY',{slot:slot});
   return Object.freeze({filename:'slay-the-giantess-'+(isCurrent?'':'legacy-')+name+'.json',text:row.raw});
  }catch(_){log.warn(event+'_REJECTED',{reason:'storage'});return false;}
 }
 function editSave(id,isCurrent,remove,name){
  var event=(isCurrent?'SAVE_':'LEGACY_')+(remove?'DELETE':'RENAME');
  try{
   var row=receipt(id,isCurrent),payload=row&&A.parse(row.raw);
   if(!row||row.origin==='held'||!slotIndex(row.slot)||!allowed(payload)||!remove&&typeof name!=='string'){
    log.debug(event+'_REJECTED',{reason:'stale-or-invalid'});return false;
   }
   var updated=null;
   if(!remove){
    payload.saveName=name.trim().slice(0,40);
    updated=JSON.stringify(payload);
   }
   sessions.delete(currentPicker());
   retireImport();
   if(localStorage.getItem(row.key)!==row.raw){
    log.debug(event+'_REJECTED',{reason:'changed'});return false;
   }
   if(remove)localStorage.removeItem(row.key);
   else localStorage.setItem(row.key,updated);
   if(localStorage.getItem(row.key)!==updated){
    log.warn(event+'_REJECTED',{reason:'unverified'});return false;
   }
   log.info(event+'_COMMITTED',{slot:row.slot,origin:row.origin});
   return true;
  }catch(_){log.error(event+'_FAILED',null,{reason:'storage'});return false;}
 }
 function retireImport(){
  proposal=null;
  fileSequence++;
 }
 function rejected(reason,payload){
  var result=A.importError(payload,active,window.STG_SAVE_VERSION);
  log.warn('SAVE_IMPORT_REJECTED',{reason:reason,error:result.error});
  return result;
 }
 // A proposal owns the bytes the player saw, including all three destinations.
 // Only its one-shot id and immutable display data leave the bridge.
 function prepareImport(ctx,row,filename){
  if(!admitted(ctx)||!gameVersion||!prepareHistory())return rejected('unavailable');
  var payload=A.parse(row.raw);
  if(!allowed(payload))return rejected('invalid',payload);
  var slots=[0,1,2].map(function(slot){return readTarget(slot);});
  var source=A.saveName(payload)||filename||(row.slot==='auto'?'Previous Auto Save':'Previous Slot '+(row.slot+1));
  var id='import-'+(++sequence);
  proposal={id:id,ctx:ctx,row:row,slots:slots,name:source};
  log.info('SAVE_IMPORT_READY',{origin:row.origin,edition:active});
  return Object.freeze({id:id,name:source,origin:row.origin,sourceSlot:row.slot,edition:payload.synodicEdition||null,
   gameVersion:A.gameVersion(payload.synodicGameVersion),
   targets:Object.freeze(slots.map(function(target){return target.view;}))});
 }
 function beginImport(id){
  try{
   var row=receipt(id,false);
   if(!row||row.origin==='held')return rejected('stale-or-held');
   retireImport();
   return prepareImport(context(),row);
  }catch(_){return rejected('storage');}
 }
 function resolveImport(id,slot){
  var item=proposal;
  if(!item||item.id!==id){log.debug('SAVE_IMPORT_REJECTED',{reason:'stale'});return false;}
  retireImport();
  if(slot===null){log.info('SAVE_IMPORT_CANCELLED',{origin:item.row.origin});return true;}
  try{
   var row=item.row,target=slotIndex(slot)&&item.slots[slot],payload=A.parse(row.raw);
   if(!target||!target.view.available||!admitted(item.ctx)||!allowed(payload)||!available(slot)){
    log.debug('SAVE_IMPORT_REJECTED',{reason:'stale-or-invalid'});return false;
   }
   var version=A.gameVersion(payload.synodicGameVersion);
   if(version)payload.synodicGameVersion=version;
   else delete payload.synodicGameVersion;
   payload.synodicEdition=active;
   payload.synodicSlotVersion=gameVersion;
   payload.saveName=item.name;
   delete payload.auto;
   // Discard foreign display metadata. STG rebuilds it from the saved state.
   delete payload.meta;
   var bytes=JSON.stringify(payload);
   if(row.key&&localStorage.getItem(row.key)!==row.raw||localStorage.getItem(target.key)!==target.raw){
    log.warn('SAVE_IMPORT_REJECTED',{reason:'changed'});return false;
   }
   localStorage.setItem(target.key,bytes);
   if(localStorage.getItem(target.key)!==bytes){
    log.warn('SAVE_IMPORT_REJECTED',{reason:'unverified'});return false;
   }
   sessions.delete(item.ctx.picker);
   log.info('SAVE_IMPORT_COMMITTED',{origin:row.origin,slot:slot,edition:active,replaced:target.raw!==null});
   return true;
  }catch(_){log.error('SAVE_IMPORT_FAILED',null,{reason:'storage'});return false;}
 }
 function subscribeImport(fn){
  importListener=fn;
  return function(){
   if(importListener!==fn)return;
   importListener=null;
   if(proposal?.ctx.display==='mobile')retireImport();
  };
 }
 function desktopImport(dto,ctx){
  function fail(){
   var version=dto.error==='version'?dto.gameVersion:'';
   window.stgShowAlertModal({title:'Import Failed',body:version?'This save is for an incompatible version of STG ('+version+').':
    'Could not import the save. Check the file, destination and available storage.'});
  }
  if(dto.error)return fail();
  var labels=dto.targets.map(function(target){
   var name=target.name||(target.occupied?'Occupied':'Empty');
   return (target.slot+1)+' · '+A.literal(name)+(target.available?'':' (protected)');
  });
  window.stgShowPromptModal({title:'Save Importing',value:'',maxLength:1,okLabel:'Import',cancelLabel:'Cancel',
   body:A.literal(dto.name)+'<br>'+labels.join('<br>')+
    (dto.edition?'':'<br>This save is unlabelled. Check that it came from '+active.toUpperCase()+'.')+
    '<br>Enter a '+active.toUpperCase()+
    ' slot number. This permanently replaces the selected save. Back up important saves first.',
   onConfirm:function(value){
    if(proposal?.id!==dto.id)return;
    var slot=/^[123]$/.test(value)?Number(value)-1:-1;
    if(!resolveImport(dto.id,slot)){if(current(ctx))fail();return;}
    if(ctx.picker)window.stgOpenSlotPicker(ctx.mode||'load');
    else if(document.getElementById('stg-menu-root'))window.stgMenuBoot();
    window.stgFlashSaveToast('Imported to Slot '+(slot+1)+'.');
   },
   onCancel:function(){resolveImport(dto.id,null);}});
 }
 // STG opens a file chooser but otherwise writes straight from onchange.
 // Bind the original chooser to the same proposal as a previous save.
 function installImporter(name,fromSlot){
  var original=window[name];
  if(typeof original!=='function')return;
  window[name]=function(index){
   var ctx=context();
   if(!admitted(ctx)||fromSlot&&!ctx.picker||!slotIndex(index)&&(fromSlot||index!=null&&index!==-1))return false;
   retireImport();
   var token=fileSequence,listener=importListener,before=document.body.lastElementChild,result=original.apply(this,arguments);
   var input=document.body.lastElementChild;
   if(!input||before===input||input.type!=='file'||input.accept!=='application/json,.json'){
    log.warn('SAVE_IMPORT_UNAVAILABLE');return false;
   }
   function live(){return token===fileSequence&&admitted(ctx)&&(ctx.display!=='mobile'||listener===importListener);}
   function deliver(file,raw){
    if(!live())return;
    fileSequence++;
    var dto;
    try{
     var name=(file.name||'').replace(/\.json$/i,'').trim()||'Imported Save';
     dto=raw==null?rejected('read'):prepareImport(ctx,{origin:'file',slot:null,raw:raw},name);
    }catch(_){dto=rejected('storage');}
    if(ctx.display==='mobile'){
     if(importListener&&importListener(dto))return;
     if(dto.id)resolveImport(dto.id,null);
     log.warn('SAVE_IMPORT_UNAVAILABLE',{reason:'consumer'});
     return;
    }
    desktopImport(dto,ctx);
   }
   input.oncancel=function(){if(token===fileSequence){retireImport();log.info('SAVE_IMPORT_CANCELLED',{origin:'file'});}};
   input.onchange=function(){
    input.onchange=null;
    var file=input.files&&input.files[0];
    if(!file||!live())return;
    try{
     var reader=new FileReader();
     reader.onload=function(){deliver(file,reader.result);};
     reader.onerror=reader.onabort=function(){deliver(file,null);};
     reader.readAsText(file);
    }catch(_){deliver(file,null);}
   };
   log.info('SAVE_IMPORT_REQUEST',{edition:active});
   return result;
  };
  Object.assign(window[name],original);
 }
 // Keep the desktop commands and STG's native slot controls. Their callbacks
 // may outlive the picker or a slot changed in another tab. A stale click,
 // including one on a formerly empty slot, must never authorize a write.
 function pickerMatches(index,raw){
  var shown=pickerRows.get(currentPicker());
  return !shown||shown[index]?.raw===raw;
 }
 function guardDialog(options){
  if(!options||typeof options.onConfirm!=='function')return options;
  var match=/^(Overwrite|Load|Delete|Rename) Slot ([1-3])\??$/.exec(options.title||'');
  if(!match||!currentPicker())return options;
  var ctx=context(),index=Number(match[2])-1,prior;
  try{prior=readTarget(index);}catch(_){}
  return Object.assign({},options,{onCancel:function(){
   if(!ctx)return false;
   ctx=prior=null;
   return options.onCancel?.apply(this,arguments);
  },onConfirm:function(){
   if(!ctx)return false;
   var valid=false;
   try{
    valid=prior?.view.occupied&&prior.view.available&&admitted(ctx)&&pickerMatches(index,prior.raw)&&
     localStorage.getItem(prior.key)===prior.raw;
   }catch(_){log.warn('SAVE_DIALOG_REJECTED',{slot:index,reason:'storage'});return false;}
   finally{ctx=prior=null;}
   if(valid)return options.onConfirm.apply(this,arguments);
   log.warn('SAVE_DIALOG_REJECTED',{slot:index,reason:'stale'});
   return false;
  }});
 }
 function installPicker(){
  var open=window.stgOpenSlotPicker,list=window.stgListSaveSlots,rendering=false;
  if(typeof open!=='function'||typeof list!=='function')return;
  window.stgListSaveSlots=function(){
   var slots=list.apply(this,arguments);
   if(!rendering)return slots;
   // The native picker interpolates names and metadata into markup. Escape
   // only that projection, never the stored name or the plain-text UI DTO.
   return slots.map(function(payload){
    if(!payload)return null;
    var meta=A.details(payload,window.stgBuildSaveMeta(payload));
    return {saveName:A.literal(A.saveName(payload)),ts:A.timestamp(payload),
     meta:Object.assign({},meta,{submap:A.literal(meta.submap)})};
   });
  };
  window.stgOpenSlotPicker=function(){
   retireImport();
   var result;
   rendering=true;
   try{result=open.apply(this,arguments);}finally{rendering=false;}
   var picker=currentPicker();
   if(picker)try{
    var rows=[0,1,2].map(function(index){return readTarget(index);});
    pickerRows.set(picker,rows);
    rows.forEach(function(row){
     if(row.view.canWrite)return;
     var button=picker.querySelector?.('[data-action="overwrite"][data-slot="'+row.slot+'"]');
     if(button)button.disabled=true;
    });
   }catch(_){log.warn('SAVE_PICKER_UNAVAILABLE',{reason:'storage'});}
   return result;
  };
  Object.assign(window.stgOpenSlotPicker,open);
  ['stgShowConfirmModal','stgShowPromptModal'].forEach(function(name){
   var original=window[name];
   if(typeof original!=='function')return;
   window[name]=function(options){
    arguments[0]=guardDialog(options);
    return original.apply(this,arguments);
   };
   Object.assign(window[name],original);
  });
 }
 function isolate(){
  active=edition();
  gameVersion=A.gameVersion(window.STG_VERSION);
  prefix='stg_save_'+active+'_slot_';autoKey='stg_save_'+active+'_auto';
  scopeStoryStores();
  checkReload();
  window.STG_SAVE_KEY_PREFIX=prefix;
  // Manual saves, deletion, rename and exports all use this prefix. Continue,
  // gallery, desktop and the mobile picker share the native slot readers.
  var read=window.stgReadSaveSlot;
  window.stgReadSaveSlot=function(index){
   var payload=slotIndex(index)&&available(index)&&read.apply(this,arguments);
   return owned(payload)?payload:null;
  };
  var remove=window.stgDeleteSaveSlot;
  if(typeof remove==='function')window.stgDeleteSaveSlot=function(index){
   if(!slotIndex(index)||!window.stgReadSaveSlot(index)||!admitted(context()))return false;
   try{if(!pickerMatches(index,localStorage.getItem(prefix+index)))return false;}catch(_){return false;}
   var result=remove.apply(this,arguments),gone=false;
   // Native deletion returns undefined even on a storage failure.
   try{gone=localStorage.getItem(prefix+index)===null;}catch(_){}
   if(gone)log.info('SAVE_DELETE_COMMITTED',{slot:index,edition:active});
   else log.warn('SAVE_DELETE_REJECTED',{slot:index});
   return result;
  };
  // The two rolling-save functions alone hard-code the unscoped key. Keep
  // native eligibility, snapshot, timestamp, auto flag and failure results.
  window.stgReadAutosave=function(){
   try{
    if(!available('auto'))return null;
    var payload=A.parse(localStorage.getItem(autoKey));
    return owned(payload)?payload:null;
   }catch(_){return null;}
  };
  window.stgWriteAutosave=function(){
   if(window._stgPlaytest||!window._STG?.player)return false;
   try{
    var payload=window.stgSerializeRun();
    if(!payload)return false;
    payload.ts=Date.now();
    payload.auto=true;
    localStorage.setItem(autoKey,JSON.stringify(payload));
    return true;
   }catch(_){return false;}
  };
  installPicker();
  installImporter('stgImportRun',false);
  installImporter('stgImportToSlot',true);
  var exportRun=window.stgExportRun;
  if(typeof exportRun==='function')window.stgExportRun=function(){
   if(pending(false)){log.debug('SAVE_EXPORT_REJECTED',{reason:'cleanser'});return false;}
   return exportRun.apply(this,arguments);
  };
  log.info('SAVE_EDITION_READY',{edition:active});
 }
 function install(){
  if(installed||typeof window.stgWriteAutosave!=='function')return;
  installed=true;
  var serialize=window.stgSerializeRun,deserialize=window.stgDeserializeRun;
  var hasAnnex=typeof window.stgLabAnnexRender==='function';
  var tally=typeof window.stgTallyCardPlay==='function'&&L.adapter.saves.cardPlays;
  if(window.STG_SAVE_VERSION===1&&window.STG_SAVE_KEY_PREFIX==='stg_save_slot_'&&window.STG_VERSION)isolate();
  if(typeof serialize==='function'&&(hasAnnex||tally||active)){
   window.stgSerializeRun=function(){
    if(pending(false))return null;
    var snapshot=serialize.apply(this,arguments);
    if(snapshot&&active){
     snapshot.synodicEdition=active;
     if(gameVersion)snapshot.synodicGameVersion=gameVersion;
    }
    // STG 0.3000 saves both Lab views as 'Lab' but omits its view key.
    if(hasAnnex&&snapshot&&snapshot.resume==='Lab'&&snapshot.globals){
     snapshot.globals._stgLabView=window._stgLabView==='annex'?'annex':'main';
    }
    // STG counts committed plays, but 0.3000 omits the map from _STG_SAVE_FIELDS.
    // Keep the backup in the same native write so slot copies and exports
    // cannot be paired with a different run, even after a failed overwrite.
    if(tally&&snapshot&&snapshot.state&&window._STG){
     var plays=tally(snapshot.state.cardPlays)||tally(window._STG.cardPlays);
     if(plays){
      snapshot.state.cardPlays=plays;
      snapshot.synodicCardPlays=Object.assign({},plays);
     }
    }
    return snapshot;
   };
   Object.assign(window.stgSerializeRun,serialize);
  }
  if((tally||active)&&typeof deserialize==='function'){
   window.stgDeserializeRun=function(payload){
    if(active&&payload&&!A.compatible(payload,active)){
     log.warn('SAVE_LOAD_REJECTED',{reason:'edition'});return false;
    }
    var state=payload&&payload.state,backup=false;
    if(tally&&state&&typeof state==='object'&&(Object.hasOwn(state,'cardPlays')||Object.hasOwn(payload,'synodicCardPlays'))){
     var plays=tally(state.cardPlays);
     if(!plays){plays=tally(payload.synodicCardPlays);backup=!!plays;}
     // The native loader assigns nested fields by reference. Isolate the
     // restored counter so replaying a held slot starts from the same point.
     arguments[0]={...payload,state:{...state,cardPlays:plays||{}}};
    }
    var ok=deserialize.apply(this,arguments);
    if(ok&&backup)log.info('CARD_PLAYS_RESTORED');
    return ok;
   };
   Object.assign(window.stgDeserializeRun,deserialize);
  }
  function observe(name,auto){
   var original=window[name];
   if(typeof original!=='function')return;
   function wrapped(index){
    var slot=auto?'auto':Number.isInteger(index)?index:null, result;
    if(active&&!auto&&!slotIndex(index))return false;
    if(pending(auto)){
     log.debug(auto?'AUTOSAVE_DEFERRED':'SAVE_WRITE_BLOCKED',{reason:'cleanser',slot:slot});return false;
    }
    if(active)try{
     if(!sameGame()){log.warn('SAVE_WRITE_REJECTED',{slot:slot,reason:'game'});return false;}
     var target=readTarget(slot);
     if(!target.view.available||!auto&&(!target.view.canWrite||!pickerMatches(slot,target.raw))){
      log.warn('SAVE_WRITE_REJECTED',{slot:slot,reason:'protected'});return false;
     }
    }catch(_){log.warn('SAVE_WRITE_REJECTED',{slot:slot,reason:'storage'});return false;}
    try{result=original.apply(this,arguments);}
    catch(error){log.error('SAVE_WRITE_FAILED',error,{slot:slot});throw error;}
    // Native storage failures are also reported as false without an exception.
    if(result){
     log.info('SAVE_WRITE_COMMITTED',{slot:slot});
     if(auto)listeners.forEach(function(fn){fn(Object.freeze({success:true}));});
    }else if(auto&&(!window._STG||!window._STG.player)){
     log.debug('AUTOSAVE_SKIPPED',{reason:'no-run'});
    }else log.warn('SAVE_WRITE_REJECTED',{slot:slot});
    return result;
   }
   Object.assign(wrapped,original);window[name]=wrapped;
  }
  observe('stgWriteAutosave',true);
  observe('stgWriteSaveSlot',false);
 }
 function confirmOptions(options){
  if(active&&options&&options.title==='Start a New Run?'&&options.okLabel==='New Run'){
   return Object.assign({},options,{body:'The next '+active.toUpperCase()+' autosave will replace this edition’s current autosave. Manual slots, older saves and the other edition are kept.'});
  }
  var operation=L.adapter.saves.intent(options);
  if(!operation||typeof window.stgReadSaveSlot!=='function')return options;
  var payload=window.stgReadSaveSlot(operation.index);
  return L.adapter.saves.named(active?guardDialog(options):options,operation,payload&&payload.saveName);
 }
 function loadAutosave(){
  var picker=document.getElementById('stg-slot-picker'),payload=typeof window.stgReadAutosave==='function'&&window.stgReadAutosave();
  if(!picker||!payload||typeof window.stgDeserializeRun!=='function'||typeof window.stgGoTo!=='function')return false;
  var scope=L.buffer.getScope(),game=window._STG,used=false;
  log.info('AUTOSAVE_LOAD_REQUEST',{resume:payload.resume||'MapScreen'});
  function load(){
   if(used||!picker.isConnected||scope!==L.buffer.getScope()||game!==window._STG)return false;used=true;
   return L.bridge.pause.game(function(){
    if(!window.stgDeserializeRun(payload)){log.warn('AUTOSAVE_LOAD_REJECTED',{reason:'native-deserialize'});L.bridge.native.call('stgShowAlertModal',{body:'Load failed. The save may be corrupt or from a different version.'});return false;}
    L.bridge.native.call('stgCloseSlotPicker');
    ['stgInitAudio','stgUnlockAudio','stgStartBgm'].forEach(function(name){if(typeof window[name]==='function')L.bridge.native.call(name);});
    L.bridge.native.call('stgGoTo',payload.resume||'MapScreen');
    log.info('AUTOSAVE_LOAD_COMMIT',{resume:payload.resume||'MapScreen'});return true;
   });
  }
  if(game){L.bridge.native.call('stgShowConfirmModal',{title:'Load Autosave?',body:'Your current in-memory run will be replaced.',okLabel:'Load',cancelLabel:'Cancel',onConfirm:load,onCancel:function(){used=true;}});return true;}
  return load();
 }
 // Only the compatibility reader receives the enriched copy. STG still
 // serializes and exports its original metadata.
 function summary(snapshot){
  var meta=A.location(snapshot,window.stgBuildSaveMeta(snapshot),typeof window.stgLabAnnexRender==='function');
  return A.details(snapshot,meta);
 }
 L.bridge.saves={summary:summary,confirmOptions:confirmOptions,install:install,loadAutosave:loadAutosave,
  awaitingReload:awaitingReload,acknowledgeReload:acknowledgeReload,
  resetStorage:resetStorage,scopedStore:function(store){return scopedStores.has(store);},
  edition:edition,hasSave:hasSave,hasLegacy:hasLegacy,legacy:legacy,
  beginImport:beginImport,resolveImport:resolveImport,subscribeImport:subscribeImport,
  exportLegacy:function(id){return exportSave(id,false);},
  renameLegacy:function(id,name){return editSave(id,false,false,name);},
  deleteLegacy:function(id){return editSave(id,false,true);},
  exportCurrent:function(id){return exportSave(id,true);},
  renameCurrent:function(id,name){return editSave(id,true,false,name);},
  deleteCurrent:function(id){return editSave(id,true,true);},
  subscribeAutosave:function(fn){install();listeners.add(fn);return function(){listeners.delete(fn);};}};
 // The story script supplies STG_DEMO after injection. Attach before the
 // first passage boots, even if the player never enters mobile mode.
 if(window.jQuery){
  // The engine constructs its stores and runs STG's script in its preceding
  // ready callback, then restores the current moment on the next turn.
  window.jQuery(install);
  window.jQuery(document).one(':passageinit.LUNARsaves',install);
 }
})();
