/* Combat-only ownership. Native execution follows the visible focused control. */
(function () {
 'use strict';
 function battle() {
  var combat = window.MOONSHINE_COMBAT;
  return combat && combat.active() ? combat : null;
 }
 function stop(event) { event.preventDefault();event.stopImmediatePropagation(); }

 window.addEventListener('click',function (event) {
  var combat = battle(), target = event.target;
  if (!combat || !(target instanceof Element) || combat.inspection()?.contains(target)) return;
  var card = target.closest('[data-combat-card]');
  var action = target.closest('[data-combat-action]');
  var inside = target.closest('#MOONSHINE-combat,#MOONSHINE-combat-dialog');
  if (!inside) {
   if (!combat.dialog() && !combat.preview() && target.closest('#MOONSHINE-root') &&
       !target.closest('button,input,select,textarea,[role="dialog"]')) combat.activate('blank');
   return;
  }
  stop(event);
  if (action && !action.disabled && !action.closest('[inert]')) combat.activate(action.dataset.combatAction,null,action);
  else if (card && !card.closest('[inert]')) combat.activate('card',card.dataset.combatCard,card);
  else if (!combat.dialog() && !combat.preview()) combat.activate('blank');
 },true);

 window.addEventListener('keydown',function (event) {
  var combat = battle(), target = event.target;
  if (!combat || !(target instanceof Element) || combat.inspection()?.contains(target)) return;
  var activation = event.key==='Enter'||event.key===' ';
  if (combat.preview()) {
   if(target.closest('[data-lunar-deck-change="container"]'))return;
   if (activation) stop(event);
   if (event.key==='Escape') {
    var overlay = document.querySelector('#MOONSHINE-root [data-lunar-control-role="cards.detailBackdrop"]');
    if (overlay) LUNAR.api.moonshine.cards.dismissPopup(overlay.getAttribute('data-lunar-source-key'));
    stop(event);
   }
   return;
  }
  var dialog = combat.dialog();
  var owned = target.closest('#MOONSHINE-combat,#MOONSHINE-combat-dialog');
  if (!dialog && !owned && target.closest('button,input,select,textarea,[role="dialog"]')) return;
  if (event.key==='Escape' && combat.escape()) { stop(event);return; }
  if (dialog && dialog.querySelector('[data-combat-action="info-next"]') && (event.key==='ArrowLeft'||event.key==='ArrowRight')) {
   combat.activate(event.key==='ArrowRight'?'info-next':'info-prev');stop(event);return;
  }
  if (dialog && event.key==='Tab') {
   var controls = Array.from(dialog.querySelectorAll('button:not(:disabled),[tabindex="0"]')).filter(function (n) { return !n.closest('[inert],[hidden]'); });
   if (controls.length) {
    var index = controls.indexOf(document.activeElement), offset=event.shiftKey?-1:1;
    controls[(index+offset+controls.length)%controls.length].focus({preventScroll:true});
   }
   stop(event);
   return;
  }
  if (activation && (dialog || owned || !target.closest('[role="dialog"]'))) {
   stop(event);
   if (owned && target.tagName==='BUTTON' && !target.disabled && !target.closest('[inert]')) target.click();
  }
 },true);
})();
