/* Native unlock validation receives a value, never a presentation node. */
(function(){'use strict';var L=window.LUNAR,log=L.logger.scope('LUNAR.cards');
 function unlocked(){return typeof window.stgCardsAdminUnlocked==='function'&&!!window.stgCardsAdminUnlocked();}
 function unlockCards(value){
  if(typeof value!=='string'||typeof window.stgCompTryUnlockCards!=='function'){log.warn('COMPENDIUM_UNLOCK_UNAVAILABLE');return {success:false,available:false};}
  // The native synchronous validator has no argument: it reads two legacy IDs.
  // Supply a request-local data facade for those lookups, then restore even on
  // failure. No native/hidden input is created and no password is buffered.
  var input={value:value.slice(0,12),focus:function(){}},lookup=document.getElementById;
  try{
   document.getElementById=function(id){if(id==='comp-admin-input')return input;if(id==='comp-admin-msg')return null;return lookup.call(this,id);};
   L.bridge.pause.ui(function(){window.stgCompTryUnlockCards();});
  }finally{document.getElementById=lookup;input.value='';}
  var success=unlocked();
  log.info('COMPENDIUM_UNLOCK_RESULT',{success:success});
  if(success&&window.stgGalFresh&&window.stgGalFresh()){delete window.stgGalLoad().fresh;window.stgGalSave(true);}
  if(success)L.bridge.port.emit(['cards']);
  return {success:success,available:true};
 }
 // Gallery data is projected on demand. Hidden entries carry no names, URLs,
 // native callbacks, path choices or scan payloads across the API boundary.
 function reset(){
  try{
   localStorage.removeItem(window.STG_CARDS_SEEN_KEY||'stg_cards_seen');
   if(window.stgSetCardsAdminUnlocked)window.stgSetCardsAdminUnlocked(false);
   else localStorage.removeItem(window.STG_CARDS_ADMIN_KEY||'stg_cards_admin_unlock');
   if(window.stgGalReset)window.stgGalReset();
   window._stgGalSavesCache=null;
   L.bridge.port.emit(['cards']);
   log.info('COMPENDIUM_RESET_COMPLETE');return true;
  }catch(error){log.error('COMPENDIUM_RESET_FAILED',error);return false;}
 }
 function guardRecorder(){
  var scan=window.stgGalScanEl;
  if(!scan||scan._lunarGalleryGuard)return;
  // Preserve the native exemption for gallery playback on projected surfaces.
  function record(el){
   if(el&&el.closest&&el.closest('[data-lunar-archive]'))return;
   return scan.apply(this,arguments);
  }
  record._lunarGalleryGuard=true;
  window.stgGalScanEl=record;
 }
 function parse(html){return new DOMParser().parseFromString('<template>'+html+'</template>','text/html').querySelector('template').content;}
 function text(html){
  var value=String(html==null?'':html);
  if(!/[<&]/.test(value))return value;
  return parse(value).textContent.trim();
 }
 function summary(def){
  if(!window.stgGalIsMet(def.id))return {locked:true};
  return {id:def.id,label:text(def.name),title:text(def.title),image:window.stgGalPortrait(def),progress:window.stgGalProgress(def)};
 }
 // When opened before a run, use the one snapshot Continue would load.
 // The gallery's discovery cache aggregates unrelated slots and omits timestamps.
 function profileRun(){
  if(window._STG)return window._STG;
  var slots=window.stgListSaveSlots?window.stgListSaveSlots():[];
  var auto=window.stgReadAutosave&&window.stgReadAutosave(),latest=null;
  slots.forEach(function(slot){if(slot&&(!latest||slot.ts>latest.ts))latest=slot;});
  if(auto&&(!latest||(auto.ts||0)>(latest.ts||0)))latest=auto;
  return latest&&latest.state||{};
 }
 function profileStats(def){
  var run=profileRun(),id=def.id,scene=window.SugarCube&&window.SugarCube.State;
  var enemy=scene&&scene.passage==='Start'&&!run.over&&run.enemy;
  // The first duel is the profile reference, not a damaged live enemy
  // or one of Avery's later body-part forms.
  var name=def.forms&&def.forms[0]&&def.forms[0].enemy||def.portraitEnemy;
  var base=name&&window.stgGalEnemy(name);
  var hp=base&&base.maxHp,love=run[id+'LovePool']||0;
  if(enemy&&Number.isFinite(enemy.love)&&
    (enemy.name===name||id==='avery'&&window.stgIsAveryName&&window.stgIsAveryName(enemy.name))){
   love=enemy.love;
  }else if(id==='arc'){
   hp=window.STG_ARC_MAXHP;
   // stgArcLoveNow() initializes arcLore on read. Keep this projection read-only.
   love=Math.min(window.STG_ARC_MAXLOVE,(window.STG_ARC_LOVE||0)+(run.arcLore&&run.arcLore.love||0));
  }else if(id==='meadows'&&window.stgMeadLoveGet){
   love=window.stgMeadLoveGet(); // Native cross-run memory, independent of slot.
  }
  var rows=[];
  if(hp>0)rows.push(['HP',hp+' / '+hp]);
  if(Number.isFinite(love))rows.push(['LOVE',String(love)+(id==='arc'?' / '+window.STG_ARC_MAXLOVE:'')]);
  (def.stats||[]).forEach(function(r){
   var key=text(r[0]);
   if((key==='HP'&&hp>0)||(/^(LOVE|Affinity)$/i.test(key)&&Number.isFinite(love)))return;
   rows.push([key,text(typeof r[1]==='function'?r[1]():r[1])]);
  });
  return rows;
 }
 // The 0.3000 demo advertises unavailable entries, even with discovery
 // enabled. Keep the native launch action in this layer and issue one
 // short-lived confirmation ID. No URLs or hidden entries leave the bridge.
 var fullNotice=null,noticeSequence=0,noticeListener=null,wrappedNote=null;
 function demo(){
  return window.STG_DEMO===true&&typeof window.stgDemoGalNote==='function';
 }
 function mobileDemo(){
  return demo()&&STG_DISPLAY_CONFIG.detectMode()==='mobile';
 }
 function requestFullVersion(){
  if(!mobileDemo()||!noticeListener||window._stgGalReplay||L.recovery.blocked()||L.assets.locked())return false;
  var scope=L.buffer.getScope();
  if(fullNotice&&fullNotice.scope===scope&&fullNotice.game===window._STG)return false;
  var id='full-version-'+(++noticeSequence);
  fullNotice={id:id,scope:scope,game:window._STG};
  log.info('FULL_VERSION_REQUEST',{id:id});
  noticeListener(id);
  return true;
 }
 function resolveFullVersion(id,accept){
  var entry=fullNotice;
  if(!entry||entry.id!==id||typeof accept!=='boolean')return false;
  fullNotice=null;
  if(!accept){log.info('FULL_VERSION_DISMISSED',{id:id});return true;}
  if(!mobileDemo()||entry.scope!==L.buffer.getScope()||entry.game!==window._STG||
     typeof window.stgDemoPatreon!=='function'){
   log.warn('FULL_VERSION_EXPIRED',{id:id});return false;
  }
  log.info('FULL_VERSION_PATREON_REQUEST',{id:id});
  L.bridge.pause.ui(function(){window.stgDemoPatreon();});
  return true;
 }
 function installFullVersion(){
  var original=window.stgDemoGalNote;
  if(!demo()||original===wrappedNote)return;
  wrappedNote=function(){
   if(!mobileDemo()||!noticeListener)return original.apply(this,arguments);
   return requestFullVersion();
  };
  window.stgDemoGalNote=wrappedNote;
 }
 function subscribeFullVersion(listener){
  noticeListener=listener;
  installFullVersion();
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',installFullVersion,{once:true});
  return function(){
   if(noticeListener===listener){noticeListener=null;fullNotice=null;}
  };
 }
 function roster(){
  installFullVersion();
  guardRecorder();
  window._stgGalSavesCache=null;
  return (window.STG_GAL_GIANTESSES||[]).map(summary);
 }
 function variants(item){
  if(item.routes)return window.stgGalRoutesOn(item);
  if(item.trailEv)return window.stgGalTrails(item.trailEv);
  return [];
 }
 function preview(item,index){
  if(item&&item.locked==='demo'&&demo())return {locked:true,fullVersion:true};
  if(!window.stgGalItemUnlocked(item))return {locked:true};
  var image=item.img||item.still||'';
  return {index:index,label:text(item.label),image:image,thumb:item.thumb||image||window.stgGalItemThumb(item),
   video:item.video||'',blur:!!item.blur,replay:!!(item.play||item.seq),
   variants:variants(item).map(function(v,i){return text(v.label||(v.path||[]).join(' › ')||String(i+1));})};
 }
 function combat(def,form){
  // Ask the game's own encounter inspector for its computed rules, intents
  // and modifiers, without mounting its view or changing the active fight.
  var before=window._stgCompState,ctx=window._stgGalCtx,tpl;
  try{
   window._stgCompState={gfight:{[def.id]:form.enemy}};
   window._stgGalCtx={};
   tpl=parse(window.stgGalRenderCombat(def));
  }finally{window._stgCompState=before;window._stgGalCtx=ctx;}
  function details(selector){
   return Array.from(tpl.querySelectorAll('.gal-fight-detail '+selector),function(el){
    return Array.from(el.childNodes,function(node){return node.textContent.trim();}).filter(Boolean).join(' ');
   });
  }
  var effects=Array.from(tpl.querySelectorAll('.gal-fight-detail .gal-eff'),function(el){
    return {name:el.querySelector('b').textContent,description:detailsOf(el,'.gal-eff-tip, i'),
     debuff:el.closest('.gal-effs-col').querySelector('.gal-h').textContent==='Debuffs'};
  });
  function detailsOf(el,selector){return Array.from(el.querySelectorAll(selector),function(n){return n.textContent.trim();}).join(' ');}
  var moves=Array.from(tpl.querySelectorAll('.gal-fight-detail .gal-move'),function(el){
   return [detailsOf(el,'.gal-move-act'),detailsOf(el,'.gal-move-does,.gal-move-note,.gal-move-flavor')];
  });
  return {rules:details('.gal-rule'),effects:effects,buffs:details('.gal-form-buffs'),sequence:details('.gal-move-pip'),
   abilities:moves,shots:window.stgGalAttackItems(form).map(preview)};
 }
 function section(gid,kind,index){
  var d=window.stgGalDef&&window.stgGalDef(gid);
  if(!d||!window.stgGalIsMet(gid))return null;
  var scans=window.stgGalScanItems(d),forms=d.forms||[];
  var previews=demo()&&Array.isArray(d.demoFights)?d.demoFights:[];
  var profile=d.profile||{},data=summary(d);
  // Native navigation uses declared forms, even when the demo omits their enemies.
  data.hasCombat=!!(forms.length||previews.length);data.hasScans=!!scans.length;
  data.stats=profileStats(d);
  switch(kind){
   case 'profile':
    data.bio=text(d.bio);data.traits=(profile.traits||[]).map(function(r){return r.map(text);});
    data.parts=(profile.parts||[]).map(function(p){return [text(p.name),text(p.text)];});
    // Presence is independent of discovery. Never read hidden entries to build the index.
    data.available={
     profile:!!(data.bio||data.traits.length||data.parts.length||data.stats.some(function(row){
      return !/^(HP|LOVE|Affinity)$/i.test(row[0]);
     })),
     combat:data.hasCombat,scans:data.hasScans,
     gallery:(d.gallery||[]).some(function(group){return !!(group.items&&group.items.length);}),
     scenes:!!(d.scenes&&d.scenes.length),gameOvers:!!(d.gameOvers&&d.gameOvers.length)
    };
    break;
   case 'gallery':
    var offset=0;
    data.groups=(d.gallery||[]).filter(function(g){return g.items&&g.items.length;}).map(function(g){
     // Keep every native slot for playback indices. Only demo exclusives
     // are omitted from progress, including when discoveries are enabled.
     var got=0,total=0,items=g.items.map(function(item){
      var row=preview(item,offset++);
      if(!row.fullVersion){total++;if(!row.locked)got++;}
      return row;
     });
     return {title:text(g.group),items:items,got:got,total:total,fullVersion:total===0};
    });break;
   case 'scenes':case 'gameOvers':data.items=(d[kind]||[]).map(preview);break;
   case 'combat':
    // STG prepends demo tiles to the real forms. Only real, discovered
    // forms have a display index and can open the native inspector.
    var selected;
    data.items=previews.map(function(){return {locked:true,fullVersion:true};});
    forms.forEach(function(f){
     var enemy=window.stgGalEnemy(f.enemy),i=data.items.length;
     if(!enemy)return;
     if(!window.stgGalFormUnlocked(d,f)){data.items.push({locked:true});return;}
     data.items.push({index:i,label:text(f.label||enemy.displayName||enemy.name),image:(window.STG_PORTRAITS||{})[f.enemy]||''});
     if(index===i)selected=f;
    });
    if(selected)data.detail=combat(d,selected);
    break;
   case 'scans':
    data.items=scans.map(preview);
    if(data.items[index]&&!data.items[index].locked){
     var scan=scans[index],key=scan.scanKey;
     data.scan=L.adapter.scan.archive({id:'compendium:'+key,collectionId:'compendium',key:key,label:scan.label,
      image:L.adapter.images.scan(scan.img)},(window.STG_SCAN_DATA||{})[key]||{});
    }
    break;
   default:return null;
  }
  return data;
 }
 function activate(gid,kind,index,version){
  if(kind==='exit'){if(window._stgGalReplay)window.stgGalReplayEnd();return true;}
  if(kind==='visit'){if(window.stgGalNewBangClear)window.stgGalNewBangClear();return true;}
  if(window._stgGalReplay||!Number.isInteger(index)||!Number.isInteger(version)||kind!=='scenes'&&kind!=='gameOvers'&&kind!=='gallery')return false;
  var def=window.stgGalDef(gid);
  if(!def||!window.stgGalIsMet(gid))return false;
  var records=kind==='gallery'?(def.gallery||[]).flatMap(function(g){return g.items||[];}):def[kind]||[];
  var item=records[index];
  if(!item||!(item.play||item.seq)||!window.stgGalItemUnlocked(item))return false;
  var fn=window[item.play||item.seq],list=variants(item);
  if(typeof fn!=='function'||(list.length&&!list[version]))return false;
  var request=Object.assign({},item);
  if(list.length)request[item.routes?'_route':'_pick']=list[version];
  log.info('COMPENDIUM_PLAYBACK_REQUEST',{section:kind,index:index,version:version});
  L.bridge.pause.ui(function(){fn(request);});
  return !!window._stgGalReplay;
 }
 // Only random gifts use 010's nested card pages. The Byte sequence has
 // no draw odds and stays on the original card-inspection route.
 function container(card,detail){
  if(!card||!card.name)return null;
  var templates=window.STG_CARD_TEMPLATES||{},outcomes=[];
  function outcome(key,pct){
   var c=templates[key];if(!c)return;
   outcomes.push({card:L.adapter.data.snapshot(c),revealed:true,percent:pct,
    thumbnail:L.adapter.cards.thumbnail(c,null,true,(window.STG_CARD_IMAGES||{})[c.name])});
  }
  if(templates.holidayGift&&card.name===templates.holidayGift.name){
   var odds=window.STG_HOLIDAY_GIFT_ODDS||[],total=odds.reduce(function(sum,o){return sum+o.w;},0);
   if(total)odds.forEach(function(o){outcome(o.key,o.w*100/total);});
  }else if(card.subtype==='Ally'&&window.stgAllyKeyForCard){
   var key=window.stgAllyKeyForCard(card),ally=(window.STG_ALLIES||{})[key];
   if(ally&&ally.gifts&&ally.gifts.length){
    if(ally.playKey)outcome(ally.playKey,100);
    ally.gifts.forEach(function(key){outcome(key,100/ally.gifts.length);});
   }
  }
  if(!outcomes.length)return null;
  var host=detail?detail.face:L.adapter.cards.thumbnail(card,null,true,
   (window.STG_CARD_POPUP_IMAGES||{})[card.name]||(window.STG_CARD_IMAGES||{})[card.name]);
  if(!detail&&ally){
   var max=card.compView&&ally.maxHp&&ally.maxHp();
   var hp=max?{hp:max,maxHp:max}:window.stgAllyLive&&window.stgAllyLive(key);
   if(hp)host.uses={kind:'ally-health',remaining:hp.hp,maximum:hp.maxHp};
  }
  var flavor=parse(detail?detail.flavor:(window.STG_CARD_FLAVOR||{})[card.name]||card.flavor||''),cite=flavor.querySelector('.stg-flavor-cite');
  if(cite)cite.remove();
  return {outcomes:outcomes,host:host,
   category:text(detail?detail.type:window.stgCardTypeLabel(card))+(card.subtype?', '+card.subtype:''),
   description:text(detail?detail.desc:window.stgCardDescHtml(card,true)),quote:flavor.textContent,speaker:cite?cite.textContent:text(card.speaker)};
 }
 L.bridge.compendium=Object.freeze({unlocked:unlocked,unlockCards:unlockCards,reset:reset,roster:roster,
  demo:demo,subscribeFullVersion:subscribeFullVersion,requestFullVersion:requestFullVersion,resolveFullVersion:resolveFullVersion,
  section:section,activate:activate,container:container});
})();
