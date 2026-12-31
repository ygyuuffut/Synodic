/* 036 shares the 033 frame, 013 inspection and the existing picker input. */
(function(){
 'use strict';
 var log=LUNAR.api.moonshine.logger.scope('MOONSHINE.choice');
 var titles={grace:'Graceful Gift - Select One',chaos:'Chaotic Choice - Select One',
  moral:'Moral Shift - Select One to Change Alignment'};
 var receipts=new WeakMap();
 function create(data,continued){
  var panel=MOONSHINE_CARD_PANEL_COMPONENT.create({kind:'reward',title:titles[data.choice]});
  panel.root.dataset.msChoice=data.choice;
  panel.overlay.dataset.msChoiceOverlay='';
  if(continued)panel.overlay.dataset.msChoiceContinue='';
  if(data.entries.length===1)panel.track.dataset.single='';
  return panel;
 }
 function confirm(panel,id,key,commit){
  if(panel.leaving)return;
  panel.leaving=true;
  panel.confirm.disabled=true;
  panel.root.inert=true;
  log.info('CHOICE_CONFIRM',{id:id,key:key});
  // Keep the chosen face and the input shield until the source retires.
  // Only the other card fades during the existing confirmation interval.
  var other=panel.track.querySelector('[aria-pressed="false"]');
  if(!other||matchMedia('(prefers-reduced-motion: reduce)').matches){commit();return;}
  MOONSHINE_ANIMATION.fade([other],1,.3,200).finished.then(commit);
 }
 function handoff(main,panel,close){
  // Only a live, mounted 035 can take over the backdrop. Never wait for
  // a receipt on a cancelled offer, a different route or a missing gain.
  var gain=main.querySelector('[data-lunar-deck-change="gain"][data-deck-mounted]');
  if(!gain)return false;
  if(receipts.get(main)===gain)return true;
  receipts.set(main,gain);
  gain.dataset.msChoiceReceipt='waiting';
  MOONSHINE_ANIMATION.fade([panel.root],null,0,160).finished.then(function(){
   if(!gain.isConnected||receipts.get(main)!==gain)return;
   gain.dataset.msChoiceReceipt='ready';
   close();
  });
  return true;
 }
 function continued(main,next){
  var gain=receipts.get(main);
  if(!gain||gain.isConnected)return false;
  receipts.delete(main);
  // STG decides on dismissal whether another 036 follows this 035.
  if(next)return !!next.choice;
  if(!matchMedia('(prefers-reduced-motion: reduce)').matches){
   var shade=document.createElement('div');
   shade.className='MOONSHINE-choice-release';
   main.append(shade);
   MOONSHINE_ANIMATION.fade([shade],1,0,140).finished.then(function(){shade.remove();});
  }
  return false;
 }
 window.MOONSHINE_CHOICE=Object.freeze({create:create,confirm:confirm,handoff:handoff,continued:continued});
})();
