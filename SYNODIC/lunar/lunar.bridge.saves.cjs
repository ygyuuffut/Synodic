/* Read only the requested slot at confirmation time, without retaining a run. */
(function(){
 'use strict';
 var L=window.LUNAR,listeners=new Set(),installed=false,log=L.logger.scope('LUNAR.saves');
 function install(){
  if(installed||typeof window.stgWriteAutosave!=='function')return;
  installed=true;
  var serialize=window.stgSerializeRun,deserialize=window.stgDeserializeRun;
  var hasAnnex=typeof window.stgLabAnnexRender==='function';
  var tally=typeof window.stgTallyCardPlay==='function'&&L.adapter.saves.cardPlays;
  if(typeof serialize==='function'&&(hasAnnex||tally)){
   window.stgSerializeRun=function(){
    var snapshot=serialize.apply(this,arguments);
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
  if(tally&&typeof deserialize==='function'){
   window.stgDeserializeRun=function(payload){
    var state=payload&&payload.state,backup=false;
    if(state&&typeof state==='object'&&(Object.hasOwn(state,'cardPlays')||Object.hasOwn(payload,'synodicCardPlays'))){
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
  return L.adapter.saves.location(snapshot,window.stgBuildSaveMeta(snapshot),typeof window.stgLabAnnexRender==='function');
 }
 L.bridge.saves={summary:summary,confirmOptions:confirmOptions,install:install,loadAutosave:loadAutosave,subscribeAutosave:function(fn){install();listeners.add(fn);return function(){listeners.delete(fn);};}};
})();
