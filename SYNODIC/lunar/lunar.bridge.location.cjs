/* Narrow native location/legend/roster queries. Never capture the game or mutate pools. */
(function(){'use strict';var L=window.LUNAR,A=L.adapter.location;
 function source(){if(L.bridge.chrome&&L.bridge.chrome.endingRoot&&L.bridge.chrome.endingRoot()||document.querySelector('#stg-defeat-cine,#stg-pyl-victory,#stg-route-finale-ov,#stg-run-stats,#stg-tease,#stg-demo-end'))return null;var passage=window.SugarCube&&SugarCube.State&&SugarCube.State.passage;
  var id=passage==='MapScreen'?'stg-mapscreen-root':passage==='StomachMap'?'stg-stomach-root':passage==='Lab'?'stg-lab-root':passage==='Start'?'stg-root':null;
  var root=id&&document.getElementById(id);return root&&!root.closest('.passage-out')?{root:root,kind:passage==='Start'?'combat':'map'}:null;
 }
 function context(){var s=source();if(!s)return Object.freeze({available:false});var title=s.root.querySelector(s.kind==='map'?'.mapscreen-title':'.header-floor-main');
  return Object.freeze({available:!!title,kind:s.kind,name:title?title.textContent.trim().replace(/\s*[—–]\s*Passive Scan$/i,''):'',key:s.root.id==='stg-lab-root'?'Lab':String((window._STG||{}).mapState&&_STG.mapState.currentSubmap||'')});
 }
 function legend(root){return L.bridge.map.legend(root);}
 function nearby(root){var g=window._STG||{},scans=window.STG_CHARACTER_SCANS||{},captured=g.scansCaptured||{};
  function stats(id,label,subtitle){
   var hp=g[id+'HpPool'],max=g[id+'HpPoolMax'];
   if(id==='avery'){var health=averyHealth(g);hp=health.current;max=health.maximum;}
   else if(id==='gilly'){max=max||350;hp=typeof hp==='number'?hp:max;}
   else if(id==='beth'){max=max||window.STG_BETH_MAXHP;hp=typeof hp==='number'?hp:max;}
   var portrait=id==='avery'?window.STG_AVERY_BAR_PORTRAIT:id==='beth'?window.STG_BETH_PORTRAIT:(window.STG_ENEMY_BAR_PORTRAITS||{})[label];
   portrait=String(portrait||'').trim()||(window.STG_PORTRAITS||{})[label]||'';
   var passive=id==='avery'&&root.id==='stg-stomach-root'?1:0,catalog=scans[id]||[];
   return A.nearby({id:id,name:label,subtitle:subtitle,portrait:portrait,crop:(window.STG_PORTRAIT_CROP||{})[portrait],hp:hp,maxHp:max,affinity:g[id+'LovePool'],
    collectedData:passive+catalog.reduce(function(n,entry){return n+(captured[entry.key]?1:0);},0),collectedDataTotal:passive+catalog.length});
  }
  var rows=Array.from(root.querySelectorAll('.stg-nearby-row')).map(function(row){
   var name=row.querySelector('.stg-nearby-name'),subtitle=row.querySelector('.stg-nearby-sub'),label=name?name.textContent.trim():'',id=label==='Avery'?'avery':label==='Gilly'?'gilly':label==='Beth'?'beth':null;if(!id)return null;
   return stats(id,label,subtitle&&subtitle.textContent);
  }).filter(Boolean);if(root.id==='stg-stomach-root'&&!rows.some(function(r){return r.id==='avery';}))rows.push(stats('avery','Avery','The Maid Girl'));return Object.freeze(rows);
 }
 function read(part){var c=context(),s=source();if(!c.available||c.kind==='combat')return c;
  var sub=s.root.querySelector('.mapscreen-fixedtop .lab-subtitle,.mapscreen-fixedtop .mapscreen-subtitle');
  var map=(window._STG||{}).mapState||{};
  var area=s.root.id==='stg-mapscreen-root'&&((map.submaps||{})[c.key]||(window.STG_SUBMAPS||{})[c.key]);
  var description=sub?sub.textContent:area&&(area.description||area.subtitle||area.desc);
  var result={available:true,kind:c.kind,name:c.name,key:c.key,description:typeof description==='string'?description.trim():''};
  if(part!=='nearby')result.legend=legend(s.root);if(part!=='legend')result.nearby=nearby(s.root);return Object.freeze(result);
 }
 function stamp(){var g=window._STG||{},m=g.mapState||{};return [m.currentSubmap,m.currentNode,g._stomachNode,g.averyHpPool,g.averyHpPoolMax,g.averyLovePool,g.gillyHpPool,g.gillyHpPoolMax,g.gillyLovePool,g.firstEncounterDone,g.gillyMet,g.bethMet,g.bethHpPool,g.bethHpPoolMax,g.bethLovePool];}
 function hasCharacter(id){var s=source(),name={avery:'Avery',gilly:'Gilly',beth:'Beth'}[id];return !!(s&&s.kind==='map'&&name&&Array.from(s.root.querySelectorAll('.stg-nearby-name')).some(function(el){return el.textContent.trim()===name;}));}
 function storyCharacter(root,panel){
  // The active Deal has its own status above the still-mounted talk panel.
  if(!root&&!panel)root=document.querySelector('#stg-meadcon-root:has(#stg-meadcon-cards)');
  root=root||document.querySelector('.passage:not(.passage-out) :is(#stg-blessing-root,#stg-encounter-root,#stg-body-root,#stg-event-root,#stg-stomach-fate-root)');
  panel=panel||root&&(root.querySelector('.arc-dialogue,#enc-text-panel')||root.querySelector('#ev-content'));
  var row=panel&&panel.querySelector('.avery-love-wrap .avery-love-num,.avery-love-wrap .fate-avery-hpnum');
  if(!row)return null;
  // STG shares the same meter classes across unrelated speakers. Identify
  // its owner before reading a portrait or permitting a scan archive lookup.
  var status=row.closest('.avery-love-wrap'),character;
  if(status.closest('#gl-status'))character='gilly';
  else if(status.closest('#stg-arc-status'))character='arc';
  else if(status.closest('#stg-mead-status,#stg-meadcon-love'))character='meadows';
  else if(status.matches('#avery-love-wrap,#fate-avery-wrap'))character='avery';
  else if(panel.querySelector('.sav-dlg-text'))character='savannah';
  else return null;
  return {root:root,status:status,character:character};
 }
 function averyHealth(game){
  var maximum=game.averyHpPoolMax;
  // The authored cap getter is read-only. stgGetAveryPool would initialize
  // and migrate the run even when a player only opens the status window.
  if(!(Number.isFinite(maximum)&&maximum>0)){
   maximum=typeof window.stgAveryPoolCap==='function'?window.stgAveryPoolCap():null;
  }
  return {current:Number.isFinite(game.averyHpPool)?game.averyHpPool:maximum,maximum:maximum};
 }
 function playerName(game,player){
  if(player.charName||player.name)return player.charName||player.name;
  var roster=window.STG_CHARACTERS||[];
  // Combat rebuilds omit the run's roster ID. Native saves preserve the
  // character selection separately, and older runs can omit both.
  var selected=roster.find(function(character){return character.id===game.selectedCharacter;})||
   roster.find(function(character){return character.id===window._stgSelectedCharId&&!character.locked;})||
   roster.find(function(character){return character.id==='tiny_hero';});
  return selected&&selected.name||'Tiny';
 }
 function storyProfile(kind){
  var game=window._STG,player=game&&game.player;
  if(!player)return null;
  if(kind==='enemy'){
   var source=storyCharacter();if(!source)return null;
   var character=source.character,isAvery=character==='avery';
   var entry=(window.STG_GAL_GIANTESSES||[]).find(function(item){return item.id===character;});
   var name=entry&&entry.name||{arc:'Professor Arc',avery:'Avery',gilly:'Gilly',meadows:'Mistress Meadows',savannah:'Savannah'}[character];
   var head=source.status.closest('.arc-dlg-head'),image=head&&head.querySelector('.arc-dlg-portrait img');
   var portrait=image&&image.getAttribute('src')||character==='arc'&&window.STG_LAB_ARC_ICON||
    entry&&entry.portrait||(window.STG_PORTRAITS||{})[name]||'';
   var scans=(window.STG_CHARACTER_SCANS||{})[character]||[],captured=game.scansCaptured||{};
   var hpLabel=source.status.querySelector('.fate-avery-hpnum'),loveLabel=source.status.querySelector('.avery-love-num');
   var hp=hpLabel&&L.adapter.chrome.hp(hpLabel.textContent);
   var love=loveLabel&&L.adapter.chrome.love(loveLabel.textContent);
   if(!hp&&isAvery)hp=averyHealth(game);
   return {character:character,name:name,subtitle:entry&&entry.title||(isAvery?'The Maid Girl':''),portrait:portrait,
    hp:hp&&hp.current,maxHp:hp&&hp.maximum,affinity:love?love.current:isAvery?game.averyLovePool:null,
    data:scans.length?{count:scans.filter(function(entry){return captured[entry.key];}).length,total:scans.length}:null};
  }
  var deck=Array.isArray(game.masterDeck)?game.masterDeck:[].concat(game.deck||[],game.discard||[],game.exhaust||[],game.hand||[]);
  var fetishes=game.fetish||{};
  return {name:playerName(game,player),portrait:typeof window.stgPlayerPortraitUrl==='function'?window.stgPlayerPortraitUrl(player):'',
   hp:player.hp,maxHp:player.maxHp,affinity:player.love,data:player.data,deckCount:deck.length,grace:player.grace,chaos:player.chaos,
   fetishes:{butt:fetishes.butt||0,mouth:fetishes.mouth||0,pussy:fetishes.pussy||0,feet:fetishes.feet||0}};
 }
 function storyUpgrades(){
  if(typeof window.stgOwnedBoonRecords!=='function')return [];
  return window.stgOwnedBoonRecords().map(function(boon){return {id:boon.id,title:boon.title,description:boon.desc||''};});
 }
 L.bridge.location=Object.freeze({context:context,read:read,stamp:stamp,source:source,hasCharacter:hasCharacter,storyCharacter:storyCharacter,storyProfile:storyProfile,storyUpgrades:storyUpgrades});
})();
