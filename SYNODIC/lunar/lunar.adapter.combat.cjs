/* Battle DTOs only. Native effects and counters remain authoritative. */
(function(){'use strict';var L=window.LUNAR;
 var labels={weak:'Weak',vuln:'Vulnerable',stuck:'Stuck',str:'Heat',cool:'Cool',ritual:'Allure',fear:'Fear',wither:'Weak',slowed:'Slowed',stun:'Stun',pstun:'Stunned',might:'Might',crazed:'Crazed',phoenix:'Phoenix Form',symbiosis:'Symbiosis',heartburn:'Indigestion',corroded:'Corroded',clenched:'Clenched',patience:'Proper Patience',energized:'Energized',seduced:'Seduced',gluttony:'Feast',analyzed:'Analyzing',ward:'Ward',charm:'Charm',armor:'Armor'};
 var debuffs=new Set(['weak','vuln','stuck','fear','wither','slowed','stun','pstun','seduced','corroded','heartburn','bound','burning','stench']);
 function statuses(entity,definitions,preview){
  var out=[];
  function status(id,amount,name,description){
   var def=definitions&&definitions[id];
   if(!(amount>0))return;
   if(preview&&id==='energized')amount=preview.en;
   if(preview&&id==='harmonized')amount=preview.ha;
   var copy=String(description||def&&def[2]||'').replace(/\bX\b/g,String(amount));
   if(id==='phoenix'&&entity._phoenixRevived)copy='Start of turn: gain 1 Heat. Your Heat does not fade. Revive spent.';
   out.push({id:id,name:name||def&&def[1]||labels[id]||id,amount:amount,
    description:copy,kind:debuffs.has(id)||id==='pressure'?'debuff':'buff'});
  }
  Object.entries(entity.statuses||{}).forEach(function(pair){status(pair[0],Number(pair[1]));});
  status('pressure',entity.pressure,'Pressure','At the end of each turn, Avery loses X LOVE.');
  status('calm',entity.calm,'Calm','The next condition is replaced with Tranquility. Fades by 1 each turn.');
  status('barrier',entity.barrier,'Essence Barrier','Absorbs incoming damage. The attacker takes damage equal to your Barrier.');
  return out;
 }
 function objectives(g){var e=g.enemy,p=g.player,rows=[];function add(id,label,required,current,kind){rows.push({id:id,label:label,required:required,current:current,kind:kind});}
  if(g._graceBoss&&e.graceAi&&!e.graceAi.devourReady)add('phase-love','Love Threshold',e.graceAi.target||0,e.love||0,'love');else if(g._loveEscapeAt)add('love','Love Threshold',g._loveEscapeAt,e.love||0,'love');
  if(g.combatPath==='mead_instinct'&&e.name==='Meadows')
   add('distance','Distance',0,Math.max(0,(e.statuses||{}).distance||0),'neutral');
  // STG replaces the Avery/Gilly damage indicator once LOVE is present.
  if(e.escapeAtDmg&&e.combatStartHp&&!(e.love>0&&/Avery|Gilly/.test(e.name||'')))add('damage','Attack Threshold',e.escapeAtDmg,Math.max(0,(e.combatStartHp||e.maxHp)-e.hp),'damage');
  // In the Grace route Avery's LOVE cap is not a win condition.
  if(g._graceMock&&g._graceMock.avery)add('ejection','Ejection Love Threshold',0,g._graceMock.avery.love||0,'love');
  if(!g._allyIn&&g._playerDmgFloor)add('relent','Relent Threshold',g._playerDmgFloor,p.hp,'relent');
  if(!g._allyIn&&g._averyPussy)add('player-love','Player Love Threshold',Math.round(p.maxHp*.9),p.love||0,'love');
  if(g._stuckWinActive)add('stuck','Stuck Remaining',0,(p.statuses||{}).stuck||0,'relent');
  if(e.roundLimit&&e.roundLimit.rounds)add('turns','Turn Limit',e.roundLimit.rounds,g.turn,'neutral');
  if(!rows.length)add('defeat','Enemy HP',0,e.hp,'damage');return rows;
 }
 function counter(e){return {hp:Math.max(0,e.hp),maxHp:e.maxHp,block:e.block||0,love:e.love||0};}
 function result(data,bars){return Object.assign({schema:1},data,{rewards:bars.map(function(bar){var amount=String(bar.label||'').match(/\d+/);return {kind:bar.kind,amount:amount?Number(amount[0]):0};})});}
 L.adapter.combat=Object.freeze({result:result,statuses:statuses,objectives:objectives,counter:counter,withoutEmoji:function(value){return String(value||'').replace(/[\p{Extended_Pictographic}\uFE0E\uFE0F\u200D]/gu,'').trim();}});
})();
