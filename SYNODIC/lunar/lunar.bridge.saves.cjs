/* STG edition and game version are fixed at bootstrap. Only the four
   edition-owned slots participate in rotation. Shared saves require consent. */
(function(){
 'use strict';
 var L=window.LUNAR,listeners=new Set(),installed=false,log=L.logger.scope('LUNAR.saves');
 var A=L.adapter.saves,active=null,prefix=null,autoKey=null;
 var legacySlots=['auto',0,1,2],sessions=new WeakMap(),sequence=0,fileSequence=0;
 var gameVersion=null,historyChecked=false,held=new Set();
 function edition(){return active||(window.STG_DEMO===true?'demo':'pc');}
 function hasSave(){return typeof window.stgHasAnySave==='function'&&window.stgHasAnySave();}
 // The two exports share a SugarCube story id. Scope only this page's
 // SugarCube store instances, never Storage.prototype or another document.
 // Their native serializers and quotas continue to apply unchanged.
 var scopedStores=new WeakSet();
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
     return native[name](typeof key==='string'&&key?namespace+key:key,value);
    }};
   });
   Object.defineProperties(store,descriptors);
   scopedStores.add(store);
  });
 }
 function resetStorage(){
  if(!active||pending(false)||!prepareHistory()||held.size)return false;
  var keys=[autoKey];
  for(var i=0;i<window.STG_SAVE_SLOT_COUNT;i++)keys.push(prefix+i);
  // Delete only known edition-owned keys. In particular, preserve legacy
  // saves, shared preferences and unrelated keys which happen to start stg_.
  keys.forEach(function(k){localStorage.removeItem(k);});
  if(window.SugarCube)[SugarCube.session,SugarCube.storage].forEach(function(store){
   if(store&&scopedStores.has(store))store.clear();
  });
  sessions=new WeakMap();fileSequence++;
  log.info('SAVE_EDITION_RESET',{edition:active});
  return true;
 }
 function slotIndex(index){return Number.isInteger(index)&&index>=0&&index<window.STG_SAVE_SLOT_COUNT;}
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
   return {slot:slot,key:key,raw:raw,ts:A.timestamp(payload),owned:payload?.synodicEdition===active};
  });
  // Prefer the matching slot when empty. Once full, compare the timestamps
  // across all three manual slots, including survivors of earlier upgrades.
  // Resume a verified copy interrupted before removal. Match each survivor
  // once so two intentional, byte-identical manual slots still survive.
  var duplicate=history.find(function(item){return !copied.has(item.key)&&item.raw===row.raw;});
  var empty=history.filter(function(item){return item.raw===null;});
  var dest=duplicate||empty.find(function(item){return item.slot===row.slot;})||empty[0];
  if(!dest){
   if(history.some(function(item){return !item.owned||!item.ts;})||!row.ts)return false;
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
 function firstEmpty(){
  // A damaged slot can look empty to the game. Never overwrite it on import.
  if(!prepareHistory())return null;
  for(var i=0;i<window.STG_SAVE_SLOT_COUNT;i++)if(!held.has(i)&&localStorage.getItem(prefix+i)===null)return i;
  return null;
 }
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
 function legacy(){
  var entries=[],target=null,picker=currentPicker();
  if(active&&picker&&prepareHistory())try{
   target=firstEmpty();
   var previous=sessions.get(picker),scope=L.buffer.getScope(),rows=new Map();
   sources().forEach(function(source){
    var slot=source.slot,raw=localStorage.getItem(source.key);
    if(raw===null)return;
    var payload=A.parse(raw);
    if(payload&&!A.compatible(payload,active))return;
    var prior=previous&&previous.rows.get(source.key);
    var id=prior&&prior.raw===raw&&previous.target===target&&previous.scope===scope&&previous.game===window._STG?
     prior.id:'legacy-'+(++sequence);
    rows.set(source.key,{key:source.key,slot:slot,raw:raw,id:id,origin:source.origin});
    var valid=allowed(payload);
    entries.push(A.legacyEntry(id,slot,payload,valid,source.origin,valid?summary(payload):null));
   });
   // Only this native picker holds a receipt for the bytes the player saw.
   sessions.set(picker,{scope:scope,game:window._STG,target:target,rows:rows});
  }catch(_){sessions.delete(picker);entries=[];target=null;}
  return Object.freeze({edition:edition(),entries:Object.freeze(entries),target:target});
 }
 function receipt(id){
  var session=sessions.get(currentPicker());
  if(!session||session.scope!==L.buffer.getScope()||session.game!==window._STG)return null;
  for(var row of session.rows.values()){
   if(row.id===id&&localStorage.getItem(row.key)===row.raw)return {session:session,row:row};
  }
  return null;
 }
 function exportLegacy(id){
  try{
   var item=receipt(id);
   if(!item){log.debug('LEGACY_EXPORT_REJECTED',{reason:'stale'});return false;}
   var slot=item.row.slot,name=slot==='auto'?'auto':'slot'+(slot+1);
   log.info('LEGACY_EXPORT_READY',{slot:slot});
   return Object.freeze({filename:'slay-the-giantess-legacy-'+name+'.json',text:item.row.raw});
  }catch(_){log.warn('LEGACY_EXPORT_REJECTED',{reason:'storage'});return false;}
 }
 function importLegacy(id,target){
  try{
   var item=receipt(id),payload=item&&A.parse(item.row.raw);
   if(!item||item.row.origin==='held'||!slotIndex(target)||item.session.target!==target||!allowed(payload)||firstEmpty()!==target){
    log.debug('LEGACY_IMPORT_REJECTED',{reason:'stale-or-invalid'});return false;
   }
   copyToSlot(payload,target);
   sessions.delete(currentPicker());
   log.info('LEGACY_IMPORT_COMMITTED',{slot:target,edition:active});
   return true;
  }catch(_){log.error('LEGACY_IMPORT_FAILED',null,{reason:'storage'});return false;}
 }
 function copyToSlot(payload,target){
  payload.synodicEdition=active;
  if(gameVersion)payload.synodicSlotVersion=gameVersion;
  delete payload.auto;
  localStorage.setItem(prefix+target,JSON.stringify(payload));
 }
 function manualReceipt(id){
  var item=receipt(id);
  if(!item||item.row.origin==='held'||!slotIndex(item.row.slot))return null;
  item.payload=A.parse(item.row.raw);
  return allowed(item.payload)?item:null;
 }
 function editLegacy(id,remove,name){
  var event=remove?'LEGACY_DELETE':'LEGACY_RENAME';
  try{
   var item=manualReceipt(id);
   if(!item||!remove&&typeof name!=='string'){
    log.debug(event+'_REJECTED',{reason:'stale-or-invalid'});return false;
   }
   var row=item.row,updated=null;
   if(remove)localStorage.removeItem(row.key);
   else{
    item.payload.saveName=name.trim().slice(0,40);
    updated=JSON.stringify(item.payload);
    localStorage.setItem(row.key,updated);
   }
   sessions.delete(currentPicker());
   if(localStorage.getItem(row.key)!==updated){
    log.warn(event+'_REJECTED',{reason:'changed'});return false;
   }
   log.info(event+'_COMMITTED',{slot:row.slot,origin:row.origin});
   return true;
  }catch(_){log.error(event+'_FAILED',null,{reason:'storage'});return false;}
 }
 function saveCurrentCopy(id,target){
  try{
   var item=manualReceipt(id);
   if(!item||window._stgSlotPickerMode!=='save'||!slotIndex(target)||item.session.target!==target||
      !window.stgCanSave()||firstEmpty()!==target){
    log.debug('SAVE_CURRENT_COPY_REJECTED',{reason:'stale-or-invalid'});return false;
   }
   sessions.delete(currentPicker());
   // The disk saves the live game. Import, separately, copies the archive.
   return window.stgWriteSaveSlot(target);
  }catch(_){log.error('SAVE_CURRENT_COPY_FAILED',null,{reason:'storage'});return false;}
 }
 // STG's two importers open their own file input and write directly from
 // onchange, bypassing both the serializer and stgWriteSaveSlot. Replace only
 // that input's handler, before the chooser can deliver its change event.
 function installImporter(name,fromSlot){
  var original=window[name];
  if(typeof original!=='function')return;
  window[name]=function(index){
   if(!slotIndex(index)&&(fromSlot||index!=null&&index!==-1))return false;
   var picker=currentPicker(),scope=L.buffer.getScope(),game=window._STG,token=++fileSequence;
   var before=document.body.lastElementChild,result=original.apply(this,arguments);
   var input=document.body.lastElementChild;
   if(!input||before===input||input.type!=='file'||input.accept!=='application/json,.json'){
    log.warn('SAVE_IMPORT_UNAVAILABLE');return false;
   }
   function valid(){
    return token===fileSequence&&game===window._STG&&scope===L.buffer.getScope()&&picker===currentPicker()
     &&!L.recovery?.blocked()&&!L.assets?.locked();
   }
   function fail(reason,message){
    if(!valid())return;
    fileSequence++;
    log.warn('SAVE_IMPORT_REJECTED',{reason:reason});
    window.stgShowAlertModal({title:'Import failed',body:message});
   }
   function storageFailed(){
    log.error('SAVE_IMPORT_FAILED',null,{reason:'storage'});
    fail('storage','Could not save the file. Check your available browser storage.');
   }
   function read(raw){
    if(!valid())return;
    var payload=A.parse(raw);
    if(payload&&!A.compatible(payload,active))return fail('edition','This save belongs to a different edition. Open it in the matching edition.');
    if(!allowed(payload))return fail('invalid','The file is damaged or uses an incompatible save version.');
    var target,full,prior,unknown=!Object.hasOwn(payload,'synodicEdition');
    try{
     target=slotIndex(index)?index:firstEmpty();
     full=target===null;
     if(full)target=0;
     if(!available(target))return fail('held','Free some browser storage and reopen the game to finish preserving older saves.');
     prior=localStorage.getItem(prefix+target);
    }catch(_){return storageFailed();}
    if(prior!==null&&(unknown||!window.stgReadSaveSlot(target))){
     return fail('occupied','Choose an empty manual slot to import this save.');
    }
    function commit(){
     if(!valid())return false;
     try{
      if(localStorage.getItem(prefix+target)!==prior){
       fail('changed','The destination slot changed. Open the save picker and try again.');return false;
      }
      copyToSlot(payload,target);
     }catch(_){storageFailed();return false;}
     fileSequence++;
     log.info('SAVE_IMPORT_COMMITTED',{slot:target,edition:active,legacy:unknown});
     if(fromSlot){
      if(picker)window.stgOpenSlotPicker(window._stgSlotPickerMode||'save');
      window.stgFlashSaveToast('Imported to Slot '+(target+1)+'.');
     }else{
      window.stgShowAlertModal({body:'Save imported to Slot '+(target+1)+'.'});
      if(document.getElementById('stg-menu-root'))window.stgMenuBoot();
     }
     return true;
    }
    if(!unknown&&prior===null)return commit();
    var title=unknown?'Import an older save?':full?'All Slots Full':'Overwrite Slot '+(target+1)+'?';
    var body=unknown?'This file has no edition label. Only import it if it came from '+active.toUpperCase()+
     '. Copy it to '+active.toUpperCase()+' Slot '+(target+1)+'?':
     full?'Overwrite Slot 1 with the imported save?':'The existing save will be lost.';
    window.stgShowConfirmModal({title:title,body:body,okLabel:unknown?'Import':'Overwrite',cancelLabel:'Cancel',
     onConfirm:commit,onCancel:function(){
      if(token===fileSequence){fileSequence++;log.info('SAVE_IMPORT_CANCELLED',{slot:target});}
     }});
   }
   input.onchange=function(){
    input.onchange=null;
    var file=input.files&&input.files[0];
    if(!file||!valid())return;
    var reader=new FileReader();
    reader.onload=function(){read(reader.result);};
    reader.onerror=function(){fail('read','Could not read this file.');};
    reader.readAsText(file);
   };
   log.info('SAVE_IMPORT_REQUEST',{edition:active});
   return result;
  };
  Object.assign(window[name],original);
 }
 function isolate(){
  active=edition();
  gameVersion=A.gameVersion(window.STG_VERSION);
  prefix='stg_save_'+active+'_slot_';autoKey='stg_save_'+active+'_auto';
  scopeStoryStores();
  window.STG_SAVE_KEY_PREFIX=prefix;
  // Manual saves, deletion, rename and exports all use this prefix. Continue,
  // gallery, desktop and the mobile picker share the native slot readers.
  var read=window.stgReadSaveSlot;
  window.stgReadSaveSlot=function(index){
   var payload=slotIndex(index)&&available(index)&&read.apply(this,arguments);
   return A.compatible(payload,active)?payload:null;
  };
  var remove=window.stgDeleteSaveSlot;
  if(typeof remove==='function')window.stgDeleteSaveSlot=function(index){
   if(!slotIndex(index)||!window.stgReadSaveSlot(index))return;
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
    return A.compatible(payload,active)&&payload.v===window.STG_SAVE_VERSION?payload:null;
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
    if(active&&!available(slot)){
     log.warn('SAVE_WRITE_REJECTED',{slot:slot,reason:'history'});return false;
    }
    if(pending(auto)){
     log.debug(auto?'AUTOSAVE_DEFERRED':'SAVE_WRITE_BLOCKED',{reason:'cleanser',slot:slot});return false;
    }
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
  return L.adapter.saves.named(options,operation,payload&&payload.saveName);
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
  resetStorage:resetStorage,scopedStore:function(store){return scopedStores.has(store);},
  edition:edition,hasSave:hasSave,hasLegacy:hasLegacy,legacy:legacy,exportLegacy:exportLegacy,importLegacy:importLegacy,
  renameLegacy:function(id,name){return editLegacy(id,false,name);},
  deleteLegacy:function(id){return editLegacy(id,true);},saveCurrentCopy:saveCurrentCopy,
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
