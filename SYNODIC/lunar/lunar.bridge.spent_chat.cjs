/* 020. STG keeps some one-shot rows disabled and removes others on return.
   Remember only admitted captions. Never infer consumption from disappearance. */
(function(){'use strict';
 var L=window.LUNAR,sources=new WeakMap();
 function read(button,root,choice){
  if(!button.disabled)return null;
  var tip=(button.getAttribute('data-tip')||'').trim();
  if(root.id==='stg-encounter-root'&&button.matches('.enc-choice-disabled')&&
     choice&&choice.marksFight&&(window._stgCrisscrossUsed||{})[choice.marksFight]===true)
   return tip||'You already took this route on this run.';
  // Both shortcuts lock after either blessing. Only one was actually used.
  // Grace lore shares the colour but has its own indexed dialogue callback.
  if(root.id==='stg-blessing-root'&&!window._stgArcBlessingProceed&&!button.hasAttribute('onclick')){
   var claimed=(window._STG||{})._arcBlessingClaimed;
   if(claimed==='stinky'&&button.matches('.arc-dlg-opt-stinky')||
      claimed==='tranquil'&&button.matches('.arc-dlg-opt-grace'))
    return tip||'You already claimed this blessing during this visit.';
  }
  return null;
 }
 // Require the live hub, including the case where only its exit remains.
 // Reply, Continue and scene controls must never inherit previous topics.
 function hub(items,buttons){
  var tab=items.find(function(item){return item.category==='topic'&&item.current;});
  if(tab&&window._stgGlPhase==='hub'&&tab.topic===window._stgGlTab){
   var lab=window._stgGillyLab,visit=window._stgGlVisit;
   if(!lab||!lab.asked||!visit||!visit.bought)return;
   return {owner:visit,page:'lab:'+tab.topic,
    option:function(route){
     var m=/^stgGlPick\((\d+)\)$/.exec(route),q=m&&(window.STG_GILLY_LAB_TOPICS||[])[Number(m[1])];
     if(q&&q.tab===tab.topic&&!q.action)return {key:q.id,paid:!!q.cost};
    },
    reason:function(o){
     if(o.paid)return visit.bought[o.key]===true&&'You chose this earlier in the visit.';
     return lab.asked[o.key]===true&&'You already discussed this.';
    }};
  }
  if(window._stgSavAsked&&buttons.some(function(b){return b.getAttribute('onclick')==='stgSavLeave()';})){
   return {owner:window._stgSavAsked,page:'topics',
    option:function(route){
     if(route==='stgSavAssist()')return {key:'assist',help:true};
     var m=/^stgSavAsk\((\d+)\)$/.exec(route),q=m&&(window.STG_SAVANNAH_TOPICS||[])[Number(m[1])];
     if(q)return {key:q.id};
    },
    reason:function(o){
     // A pair lock closes the alternate framing without asking it.
     if(o.help)return window._stgSavAssisted===true&&'You already asked for help.';
     return window._stgSavAsked[o.key]===true&&'You already asked this question.';
    }};
  }
  var node=(window.STG_AVERY_DIALOGUE||{})[window._stgAveryCurrent],options=window._stgAveryRenderedOpts;
  if(node&&node.hub&&options&&window._stgAveryAsked&&buttons.some(function(b){
   var o=averyOption(b.getAttribute('onclick'));return o&&o.leave;
  })){
   return {owner:window._stgAveryAsked,page:'hub:'+node.hub,
    option:function(route){var o=averyOption(route);if(o&&o.consume)return {key:o.consume};},
    reason:function(o){return window._stgAveryAsked[o.key]===true&&'You already discussed this.';}};
  }
  function averyOption(route){
   var m=/^stgAveryTalkChoose\((\d+)\)$/.exec(route);
   return m&&options[Number(m[1])];
  }
 }
 function restore(root,items,buttons,scene){
  if(root.id!=='stg-encounter-root'||!items.length||items.length!==buttons.length||
     !buttons[0].matches('.arc-dlg-opt,.gl-tab'))return items;
  var source=hub(items,buttons);
  if(!source||typeof source.owner!=='object')return items;
  var scope=L.buffer.getScope(),state=sources.get(root);
  if(!state||state.scope!==scope){
   state={scope:scope,visits:new WeakMap()};sources.set(root,state);
  }
  var pages=state.visits.get(source.owner);
  if(!pages){pages=new Map();state.visits.set(source.owner,pages);}
  var captions=pages.get(source.page);
  if(!captions){captions=new Map();pages.set(source.page,captions);}
  var live=new Map(),missing=[];
  buttons.forEach(function(button,i){
   if(!button.matches('.arc-dlg-opt')||button.disabled)return;
   var option=source.option(button.getAttribute('onclick')),item=items[i];
   if(!option||!option.key||item.disabled||!item.label)return;
   live.set(option.key,item);
   var old=captions.get(option.key),id='spent:'+scene+':'+item.id;
   if(old&&old.id===id&&old.html===item.html&&old.label===item.label){old.slot=i;return;}
   captions.set(option.key,{option:option,id:id,
    label:item.label,summary:item.summary,html:item.html,slot:i});
  });
  captions.forEach(function(copy,key){
   if(live.has(key))return;
   var reason=source.reason(copy.option);
   if(reason)missing.push({slot:copy.slot,item:{id:copy.id,label:copy.label,summary:copy.summary,html:copy.html,
    category:'dialogue',spent:true,disabled:true,blockedReason:reason}});
  });
  if(!missing.length)return items;
  // No callbacks, requirements or costs survive on a consumed caption.
  var out=items.slice();
  missing.sort(function(a,b){return a.slot-b.slot;}).forEach(function(m){out.splice(m.slot,0,m.item);});
  live.forEach(function(item,key){captions.get(key).slot=out.indexOf(item);});
  return out;
 }
 L.bridge.spentChat={read:read,restore:restore};
})();
