/* Save confirmation text is data; native callbacks still own the operation. */
(function(){
 'use strict';
 var L=window.LUNAR;
 function intent(options){
  if(!options)return null;
  var match=/^(Load|Overwrite) Slot ([1-3])\?$/.exec(options.title||'');
  if(match&&options.okLabel===match[1]&&options.body===(match[1]==='Load'?'Your current in-memory run will be replaced.':'The existing save will be lost.'))
   return {index:Number(match[2])-1,action:match[1],field:'title'};
  if(options.title==='All Slots Full'&&options.okLabel==='Overwrite'&&options.body==='Overwrite Slot 1 with the imported save?')
   return {index:0,action:'Overwrite',field:'body'};
  return null;
 }
 function literal(value){
  return value.replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});
 }
 function named(options,operation,name){
  name=typeof name==='string'?name.trim():'';
  if(!name)return options;
  // The existing modal consumes rich text. A player name is always literal.
  var escaped=literal(name);
  var result=Object.assign({},options);
  result[operation.field]=operation.field==='title'?operation.action+' '+escaped+'?':'Overwrite '+escaped+' with the imported save?';
  return result;
 }
 // Build 2001 normally serializes currentSubmap as a key. The saved resume
 // passage takes precedence over the manor map retained during a detour.
 function location(snapshot,meta,hasAnnex){
  if(!snapshot||!snapshot.state)return meta;
  var state=snapshot.state,map=state.mapState||{},key=map.currentSubmap;
  var area=typeof key==='string'?map.submaps&&map.submaps[key]:key;
  var name=area&&area.name||meta.submap;
  // 0.3000 keeps the preceding map during a Lab or stomach detour.
  // Only the saved view can identify the Annex, never the live session.
  var region=hasAnnex&&(key==='vents'?'East Vent':key==='vents_w'?'West Vent':key==='foyer'?'Entrance Foyer':'');
  var stomach=hasAnnex?"Avery's Stomach":'Avery’s Stomach';
  switch(snapshot.resume){
   case 'Lab':name=snapshot.globals&&snapshot.globals._stgLabView==='annex'?'Lab Annex':'Lab';break;
   case 'StomachMap':case 'StomachFate':name=stomach;break;
   case 'RestSite':name=state._stomachRestActive?(hasAnnex?stomach:stomach+' · Rest Site'):region||'Rest Site';break;
   case 'Blessing':name='Blessing';break;
   default:
    if(region)name=region;
    if(!name&&typeof key==='string')name=key.replace(/_/g,' ').replace(/\b[a-z]/g,function(c){return c.toUpperCase();});
  }
  return name?Object.assign({},meta,{submap:name}):meta;
 }
 // 0.3000 ranks ties by template insertion order. Keep the whole tally,
 // including templates no longer in the deck, never just the favourite.
 function cardPlays(raw){
  if(!raw||typeof raw!=='object'||Array.isArray(raw))return null;
  var copy={};
  for(var key of Object.keys(raw)){
   if(!key||Object.hasOwn(Object.prototype,key)||!Number.isSafeInteger(raw[key])||raw[key]<0)return null;
   copy[key]=raw[key];
  }
  return copy;
 }
 function parse(raw){
  try{return raw===null?null:JSON.parse(raw);}catch(_){return null;}
 }
 function compatible(payload,edition){
  return !!payload&&(!Object.hasOwn(payload,'synodicEdition')||payload.synodicEdition===edition);
 }
 // Imported globals are assigned to window by STG. A file may restore run
 // fields, never the active edition, storage keys or command functions.
 function importable(payload,edition,version,globals){
  function record(value){return !!value&&typeof value==='object'&&!Array.isArray(value)&&!Object.hasOwn(value,'__proto__');}
  return record(payload)&&compatible(payload,edition)&&payload.v===version&&record(payload.state)&&record(payload.state.player)
   &&(!Object.hasOwn(payload.state,'masterDeck')||Array.isArray(payload.state.masterDeck))
   &&(!Object.hasOwn(payload.state,'mapState')||payload.state.mapState==null||record(payload.state.mapState))
   &&(!Object.hasOwn(payload,'ts')||Number.isFinite(payload.ts))
   &&(!Object.hasOwn(payload,'saveName')||typeof payload.saveName==='string')
   &&(!Object.hasOwn(payload,'resume')||['MapScreen','RestSite','Blessing','StomachMap','StomachFate','Lab'].includes(payload.resume))
   &&(!Object.hasOwn(payload,'globals')||record(payload.globals)&&Object.keys(payload.globals).every(function(key){
    return key==='_stgLabView'||globals.includes(key);
   }));
 }
 // STG_SAVE_VERSION / payload.v identify the serializer, not the game.
 // Neither the launch version nor the shape of a run dates an old file.
 function gameVersion(value){
  var match=typeof value==='string'&&/^v?(\d{1,4}\.\d{1,8})(?: DEMO)?$/.exec(value);
  return match?match[1]:null;
 }
 function timestamp(payload){
  return Number.isFinite(payload?.ts)&&payload.ts>0&&payload.ts<=8640000000000000?payload.ts:0;
 }
 function saveName(payload){
  return typeof payload?.saveName==='string'?payload.saveName.trim():'';
 }
 // Only a declared game version can be printed in a version-specific error.
 // An older game using the same serializer is a valid migration candidate.
 function importError(payload,edition,version){
  var source=gameVersion(payload?.synodicGameVersion);
  var mismatch=source&&((Number.isInteger(payload.v)&&payload.v!==version)||
   (['pc','demo'].includes(payload.synodicEdition)&&payload.synodicEdition!==edition));
  return Object.freeze({error:mismatch?'version':'general',gameVersion:mismatch?source:null,
   edition:mismatch&&['pc','demo'].includes(payload.synodicEdition)?payload.synodicEdition:null});
 }
 function target(id,slot,payload,occupied,available){
  return Object.freeze({id:id,slot:slot,name:saveName(payload),occupied:occupied,available:available,
   canWrite:slot!=='auto'&&available&&(!occupied||!Object.hasOwn(payload,'synodicSlotVersion'))});
 }
 function details(payload,meta){
  var f=meta.fetish||{};
  function number(n){return Number.isFinite(n)?n:0;}
  return Object.freeze({
   gameVersion:gameVersion(payload?.synodicGameVersion),
   edition:['pc','demo'].includes(payload?.synodicEdition)?payload.synodicEdition:null,
   submap:typeof meta.submap==='string'?meta.submap:'',floor:number(meta.floor),
   hp:number(meta.hp),maxHp:number(meta.maxHp),deckSize:number(meta.deckSize),
   chaos:number(meta.chaos),grace:number(meta.grace),data:number(meta.data),
   fetish:Object.freeze({feet:number(f.feet),butt:number(f.butt),mouth:number(f.mouth),pussy:number(f.pussy)})});
 }
 function legacyEntry(id,slot,payload,valid,origin,meta){
  return Object.freeze({id:id,slot:slot,valid:valid,origin:origin,meta:meta,
   name:saveName(payload),
   ts:timestamp(payload)});
 }
 L.adapter.saves={intent:intent,named:named,literal:literal,location:location,cardPlays:cardPlays,
  saveName:saveName,target:target,importError:importError,
  gameVersion:gameVersion,timestamp:timestamp,details:details,
  parse:parse,compatible:compatible,importable:importable,legacyEntry:legacyEntry};
})();
