/* Card metadata only. Costs and use counters remain native game authority. */
(function(){'use strict';var L=window.LUNAR;
 function family(card){return card.type==='tool'?'Item':card.subtype==='Worship'?'Worship':card.type==='curse'?'Condition':card.subtype||'Alpha';}
 function thumbnail(card,group,revealed,image){
  if(!revealed)return {schema:1,revealed:false,name:'Undiscovered',family:null,cost:null,uses:null,image:null};
  var cost=!card.unplayable&&Number.isFinite(card.cost)?card.cost:null;
  var max=Number.isFinite(card.maxUses)&&card.maxUses>0?card.maxUses:null;
  var remaining=max===null?null:Number.isFinite(card.toolUses)?Math.max(0,card.toolUses):max;
  return {schema:1,revealed:true,name:String(card.name||''),family:group||family(card),
   cost:cost===null?null:{value:cost,magnitude:String(Math.abs(cost)),kind:cost<0?'negative':cost===0?'zero':'positive'},
   uses:max===null?{kind:'unlimited',remaining:null,maximum:null}:{kind:'limited',remaining:remaining,maximum:max},image:image||null};
 }
 function detailEntry(raw){
  var subtype=raw.subtype.replace(/^\s*·\s*/,'').trim();
  var face=thumbnail({name:raw.name,type:raw.tool?'tool':raw.type,subtype:subtype,
   cost:raw.cost},null,true,raw.image);
  var count=/^\s*(\d+)\s*\/\s*(\d+)\s*$/.exec(raw.badge);
  if(count)face.uses={kind:raw.health?'ally-health':'limited',remaining:Number(count[1]),maximum:Number(count[2])};
  return {face:face,type:raw.type,subtype:subtype,desc:raw.desc,flavor:raw.flavor,note:''};
 }
 L.adapter.cards=Object.freeze({family:family,thumbnail:thumbnail,detailEntry:detailEntry});
})();
