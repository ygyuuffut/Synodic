/* 036. STG owns the offer, its exact card instances and the swap. */
(function(){
 'use strict';
 var L=window.LUNAR,log=L.logger.scope('LUNAR.choice');
 function mobile(){return STG_DISPLAY_CONFIG.detectMode()==='mobile';}
 function install(publish){
  var offer=window.stgNeuraGiftOffer,choose=window.stgNeuraChoosePopup;
  if(typeof offer!=='function'||typeof choose!=='function'||offer._lunarChoice)return;
  // STG normally continues directly after resolving a gift. Hold only that
  // continuation for the ordinary gain receipt of the instance STG kept.
  var active=null;
  function gift(card,done,count){
   if(!mobile()||!card||card._neuraDone||count>1)return offer.apply(this,arguments);
   var prior=active,tx={game:window._STG,scope:L.buffer.getScope(),card:card};
   active=tx;
   try{
    return offer.call(this,card,function(){
     if(tx.finished)return;
     tx.finished=true;
     function resume(){if(typeof done==='function')done();}
     if(!tx.submitted||!mobile()||tx.game!==window._STG||tx.scope!==L.buffer.getScope())return resume();
     var deck=tx.game.masterDeck,kept=deck.includes(card)?card:deck.find(function(item){
      // STG rolls holographic upgrades after the preview. Match the
      // native base name, but deliver the actual newly granted instance.
      return !tx.before.has(item)&&item._neuraDone&&
       (item.name===tx.selected.name||item.holoBase===tx.selected.name);
     });
     tx.before=null;
     if(!kept){log.warn('CHOICE_GAIN_MISSING',{id:tx.id});return resume();}
     log.info('CHOICE_GAIN',{id:tx.id,original:kept===card});
     window.stgShowCardGainedPopup(kept,resume);
    },count);
   }finally{active=prior;}
  }
  function popup(cards,opts,pick){
   var tx=active,receiver=this,args=arguments;
   if(!tx||!opts||!['grace','chaos'].includes(opts.side)||cards.length!==2||cards[0]!==tx.card)return choose.apply(receiver,args);
   // Let the native arming timer advance even while the picker pauses the run.
   var result=L.bridge.pause.ui(function(){return choose.apply(receiver,args);});
   var root=document.body.lastElementChild;
   if(root&&root.matches('.stg-neura-choose')){
    var sources=Array.from(root.querySelectorAll('.stg-neura-choice'));
    if(sources.length===cards.length)publish(root,cards,'pick',{choice:opts.side,sources:sources,gift:tx});
   }
   return result;
  }
  Object.assign(gift,offer);gift._lunarChoice=true;window.stgNeuraGiftOffer=gift;
  Object.assign(popup,choose);window.stgNeuraChoosePopup=popup;
 }
 function ready(c){
  return !c.gift||c.root.classList.contains('stg-neura-choose-armed')&&!c.root.classList.contains('stg-neura-chosen');
 }
 function admit(c,index,source){
  if(!mobile()||!ready(c)||!c.game||!Array.isArray(c.game.masterDeck))return false;
  var deck=c.game.masterDeck;
  if(c.gift){
   if(!deck.includes(c.gift.card)||source.dataset.i!==String(index))return false;
   Object.assign(c.gift,{id:c.id,submitted:true,before:new Set(deck),selected:c.cards[index]});
  }else if(!deck.includes(c.cards[index]))return false;
  log.info('CHOICE_COMMIT',{id:c.id,kind:c.choiceKind,index:index});
  return true;
 }
 L.bridge.choice=Object.freeze({install:install,ready:ready,admit:admit});
})();
