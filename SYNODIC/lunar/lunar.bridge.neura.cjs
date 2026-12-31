/* 037. Source-owned talent availability, payment and lifetime. */
(function(){
 'use strict';
 var L=window.LUNAR,log=L.logger.scope('LUNAR.neura'),current=null,sequence=0;
 function owns(n){return !!(n&&n.nodeType===1&&n.closest('#stg-neura,.neura-confirm-scrim'));}
 function source(){
  var node=document.getElementById('stg-neura'),game=window._STG;
  if(!node||node._stgLeaving||!game||!game.player||!window.STG_NEURA){current=null;return null;}
  var scope=L.buffer.getScope();
  if(!current||current.node!==node||current.game!==game||current.scope!==scope){
   current={node:node,game:game,scope:scope,id:'neura-'+(++sequence),pending:false};
   log.info('NEURA_OPEN',{id:current.id});
  }
  return current;
 }
 function read(){
  var c=source();
  if(!c)return null;
  var cfg=window.STG_NEURA;
  var trees=cfg.order.map(function(key){
   var branch=cfg.trees[key],paid=0,cost=0,items=[];
   cfg.talents[key].forEach(function(row,i){
    row.forEach(function(t){
     if(!t)return;
     var price=window.stgNeuraCost(t),amount=Math.min(price,window.stgNeuraPaid(t.id));
     paid+=amount;cost+=price;
     items.push({id:t.id,name:t.name,desc:t.desc||'',state:window.stgNeuraState(key,i,t),paid:amount,cost:price});
    });
   });
   return {id:key,name:branch.name,tag:branch.tag,currency:branch.curName,balance:window.stgNeuraHave(key),paid:paid,cost:cost,items:items};
  });
  return {id:c.id,title:cfg.title,data:c.game.player.data,trees:trees};
 }
 function valid(id){
  var c=source();
  return c&&c.id===id&&!c.pending&&STG_DISPLAY_CONFIG.detectMode()==='mobile'?c:null;
 }
 function contribute(id,talent,amount){
  var c=valid(id);
  if(!c||!Number.isSafeInteger(amount)||amount<1)return false;
  var f=window.stgNeuraFind(talent);
  if(!f||window.stgNeuraState(f.tree,f.row,f.t)!=='open')return false;
  var paid=window.stgNeuraPaid(talent);
  if(amount>window.stgNeuraCost(f.t)-paid||amount>window.stgNeuraHave(f.tree))return false;
  c.pending=true;
  try{
   var ok=L.bridge.pause.game(function(){return L.bridge.native.call('stgNeuraLearn',talent,amount,f.tree);});
   if(!ok||window.stgNeuraPaid(talent)!==paid+amount)return false;
   log.info('NEURA_CONTRIBUTED',{id:id,talent:talent,tree:f.tree,amount:amount,paid:paid+amount});
   L.bridge.port.emit(['neura','hud','map']);
   return true;
  }finally{c.pending=false;}
 }
 function close(id){
  var c=valid(id);if(!c)return false;
  c.pending=true;
  try{
   L.bridge.pause.game(function(){L.bridge.native.call('stgNeuraClose');});
   log.info('NEURA_CLOSE',{id:id});
   L.bridge.port.emit(['neura','map']);
   return true;
  }finally{c.pending=false;}
 }
 L.bridge.neura=Object.freeze({owns:owns,read:read,close:close,contribute:contribute});
})();
