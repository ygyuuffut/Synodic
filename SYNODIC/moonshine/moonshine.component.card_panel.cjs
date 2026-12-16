/* Compact shared deck/picker shell; the card hand owns selection geometry. */
(function(){'use strict';
 function create(model){var root=document.createElement('section');root.id='MOONSHINE-card-panel';root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',model.title);root.dataset.msCssLayout='true';
  var reward=model.kind==='reward'||model.kind==='rewardDone';
  var scroll=document.createElement('div');scroll.className='MOONSHINE-combat-hand-scroll';if(model.alignment||reward)scroll.dataset.msComponent='scroll';var track=document.createElement('div');track.className='MOONSHINE-combat-hand-track';scroll.append(track);
  var footer=document.createElement('footer'),cancel=document.createElement('button'),title=document.createElement('span'),confirm=document.createElement('button');
  cancel.type=confirm.type='button';cancel.dataset.cardPanelAction='cancel';cancel.hidden=!model.cancellable;
  cancel.textContent=model.kind==='deck'||model.alignment||model.title==='Reverse Alignment'?'Close':'Cancel';
  confirm.dataset.cardPanelAction='confirm';confirm.textContent='Confirm';confirm.disabled=true;confirm.hidden=model.kind==='deck';
  var header=null,overlay=document.createElement('div');overlay.id='MOONSHINE-card-overlay';overlay.setAttribute('data-MOONSHINE-owned','');
  if(reward){
   root.dataset.msReward=model.kind==='rewardDone'?'finished':'pick';
   overlay.dataset.msRewardOverlay='';
   header=document.createElement('header');
   var heading=document.createElement('h2');heading.textContent=model.title;header.append(heading);root.append(header);
   if(model.kind==='rewardDone')confirm.textContent='Continue';
   MOONSHINE_COMPONENTS.button(confirm,{size:'regular',style:'solid',appearance:'panel'});
   footer.append(confirm);
  }else if(model.alignment){
   var completed=model.kind==='receipt';
   overlay.setAttribute('data-ms-alignment-overlay','');root.dataset.msAlignment=completed?'receipt':'pick';root.setAttribute('aria-label','Change Alignment');
   header=document.createElement('header');
   var name=document.createElement('h2');name.textContent='Change Alignment';header.append(name);
   if(completed){
    header.append(MOONSHINE_ACTION_COMPONENTS.completion());
    var arrow=MOONSHINE_SYMBOLS.outlined('character_arrow_right');
    arrow.classList.add('MOONSHINE-alignment-arrow');scroll.append(arrow);
   }
   root.append(header);
   MOONSHINE_COMPONENTS.button(cancel,{size:'regular',style:'translucent',appearance:'panel'});
   MOONSHINE_COMPONENTS.button(confirm,{size:'regular',style:'solid',appearance:'panel'});
   footer.append(cancel,confirm);
  }else{
   MOONSHINE_COMPONENTS.button(cancel,{size:'regular'});MOONSHINE_COMPONENTS.button(confirm,{size:'regular',style:'solid'});
   title.textContent=model.title;footer.append(cancel,title,confirm);
  }
  root.append(scroll,footer);overlay.append(root);
  return {overlay:overlay,root:root,header:header,grid:!!model.alignment||reward,scroll:scroll,track:track,cancel:cancel,confirm:confirm,cardAttribute:'data-card-panel-card'};
 }
 window.MOONSHINE_CARD_PANEL_COMPONENT=Object.freeze({create:create});
})();
