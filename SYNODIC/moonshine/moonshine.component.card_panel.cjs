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
  if(model.kind==='cleanse'||model.kind==='grille'||model.kind==='tune'){
   root.dataset.msCleanse='';
   overlay.dataset.msCleanseOverlay='';
   if(model.kind==='tune'){
    root.dataset.msTune='';overlay.dataset.msTuneOverlay='';
   }
   if(model.kind==='grille'){
    // 038 keeps Confirm as its only footer action. The backdrop is the
    // native cancel route, also available by Escape inside the dialog.
    root.dataset.msGrille='';overlay.dataset.msGrilleOverlay='';
    cancel.dataset.msGrilleCancel='';cancel.tabIndex=-1;
    cancel.setAttribute('aria-label',cancel.textContent);cancel.textContent='';
    overlay.append(cancel);
   }
   header=document.createElement('header');
   var heading=document.createElement('h2'),count=document.createElement('span');
   heading.textContent=model.title;count.setAttribute('aria-live','polite');
   header.append(heading,count);
   var prompt=document.createElement('div'),discard=document.createElement('div');
   var up=document.createElement('span'),down=document.createElement('span');
   up.textContent='Select';down.textContent='Remove';
   up.append(MOONSHINE_SYMBOLS.outlined('expand_more'));
   down.append(MOONSHINE_SYMBOLS.outlined('expand_more'));
   prompt.className='MOONSHINE-cleanse-hint';
   prompt.append(up,' '+model.required+(model.kind==='tune'?' Condition':model.required===1?' Card':' Cards')+' from the Deck to ',down);
   scroll.className=discard.className='MOONSHINE-cleanse-row';
   scroll.setAttribute('aria-label','Deck');discard.setAttribute('aria-label','Cards to remove');
   scroll.setAttribute('role','group');discard.setAttribute('role','group');
   track.className='MOONSHINE-cleanse-track';
   var bin=document.createElement('div');bin.className=track.className;discard.append(bin);
   MOONSHINE_COMPONENTS.button(confirm,{size:'regular',style:'solid',appearance:'panel'});
   footer.append(confirm);
   root.append(header,scroll,prompt,discard,footer);overlay.append(root);
   return {overlay:overlay,root:root,track:track,bin:bin,count:count,confirm:confirm,cancel:cancel};
  }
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
