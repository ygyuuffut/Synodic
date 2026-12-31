/* Isolate input before the Actions host handles clicks or keyboard shortcuts. */
(function(){'use strict';
 var press=null;
 function withinTap(e){return press&&Math.hypot(e.clientX-press.x,e.clientY-press.y)<=8;}
 // 038 is cancellable from its backdrop. A drag, including a deck scroll
 // released outside the window, must never be mistaken for a dismissal.
 window.addEventListener('pointerdown',function(e){
  press=e.isPrimary&&e.button===0&&e.target instanceof Element&&e.target.hasAttribute('data-ms-grille-cancel')?
   {x:e.clientX,y:e.clientY,id:e.pointerId}:null;
 },true);
 window.addEventListener('pointermove',function(e){if(press&&press.id===e.pointerId&&!withinTap(e))press=null;},true);
 window.addEventListener('pointercancel',function(){press=null;},true);
 window.addEventListener('click',function(e){
  if(!MOONSHINE_CARD_PANEL.active()||!e.target.closest('#MOONSHINE-card-overlay'))return;
  e.stopImmediatePropagation();e.preventDefault();
  if(e.target.hasAttribute('data-ms-grille-cancel')){
   if(!e.detail||withinTap(e))MOONSHINE_CARD_PANEL.activate('cancel');
   press=null;return;
  }
  if(!e.target.closest('#MOONSHINE-card-panel'))return;
  var card=e.target.closest('[data-card-panel-card]'),button=e.target.closest('[data-card-panel-action]'),tool=e.target.closest('[data-ms-deck-tool]');
  if(card)MOONSHINE_CARD_PANEL.activate('card',card.dataset.cardPanelCard);
  else if(button&&!button.disabled)MOONSHINE_CARD_PANEL.activate(button.dataset.cardPanelAction);
  else if(tool&&!tool.disabled)MOONSHINE_CARD_PANEL.activate('deck-tool',tool);
  else MOONSHINE_CARD_PANEL.activate('blank');
 },true);
 window.addEventListener('keydown',function(e){if(!MOONSHINE_CARD_PANEL.active())return;var panel=document.getElementById('MOONSHINE-card-panel');if(MOONSHINE_CARD_PANEL.preview()){if(e.target.closest?.('[data-lunar-deck-change="container"]'))return;if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();MOONSHINE_CARD_PANEL.activate('detail-close');}return;}if(!panel.contains(e.target))return;if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();MOONSHINE_CARD_PANEL.activate('cancel');}else if(e.key==='Enter'||e.key===' '){e.stopImmediatePropagation();e.preventDefault();if(e.target.tagName==='BUTTON')e.target.click();}else if(e.key==='Tab'){var list=Array.from(panel.querySelectorAll('button:not(:disabled):not([hidden])')),index=list.indexOf(document.activeElement);e.stopImmediatePropagation();e.preventDefault();if(list.length)list[(index+(e.shiftKey?list.length-1:1))%list.length].focus({preventScroll:true});}},true);
})();
