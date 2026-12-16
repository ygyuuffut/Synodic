/* Combat lifetime, native action routing, and pause ownership. */
(function () {
 'use strict';
 var api = LUNAR.api.moonshine, C = MOONSHINE_COMBAT_COMPONENT, log = api.logger.scope('MOONSHINE.combat');
 var view = null, hand = null, id = null, summary = null, dialog = null, attack = null, inspection = null;
 var preview = false, previousFocus = null, percent = false, mode = 0;
 var handPhase = null;
 var piles = ['HAND','DRAWPILE','DISCARDED','EXHAUSTED'], pileLabels = ['Hand','Draw Pile','Discarded','Exhausted'];

 function buttons() {
  if (!view) return;
  var locked = !!dialog || !!attack || preview || !!handPhase || api.timing.active() || api.assets.locked();
  view.scroll.inert = !!handPhase;
  view.play.disabled = !hand.selected() || locked || summary.over;
  view.end.disabled = mode !== 0 || !summary.canEnd || locked;
  view.prev.disabled = view.next.disabled = locked || summary.over;
  view.root.inert = !!dialog || !!attack || preview || summary.over;
 }

 function geometry() {
  var screen = api.display.viewport();
  var zoom = String(1/screen.scale);
  view.root.style.zoom = zoom;
  view.root.style.setProperty('--combat-vh',screen.height+'px');
  if (inspection) inspection.root.style.zoom = zoom;
  [dialog,attack].forEach(function (layer) {
   if (!layer) return;
   layer.root.style.zoom = zoom;
   layer.root.style.setProperty('--combat-vh',screen.height+'px');
  });
 }

 function closeInspection(returning) {
  if (!inspection) return;
  var current = inspection, detail = dialog;
  if (detail) detail.root.removeAttribute('aria-hidden');
  MOONSHINE_PRESENTATION.exitCinematic('combat-inspection');
  function finish() {
   if (inspection !== current) return;
   current.destroy();
   inspection = null;
   if (returning && dialog === detail) {
    detail.root.inert = false;
    detail.enemy.button.focus({preventScroll:true});
   }
  }
  if (returning) current.dismiss(finish);
  else finish();
 }

 function openInspection() {
  if (!dialog || dialog.kind !== 'enemy' || inspection) return;
  var data = api.combat.details(id,'enemy');
  if (!data || !data.image) return;
  var owner = dialog;
  var current = MOONSHINE_INSPECTION.create({
   image:api.resources.art(data.image,'cg'),label:'Current enemy CG',
   returnLabel:'Return to combat information',unavailable:'Artwork unavailable. You can return to combat information.',
   onPresented:function () {
    if (inspection !== current || dialog !== owner) return;
    owner.root.setAttribute('aria-hidden','true');
    MOONSHINE_PRESENTATION.enterCinematic('combat-inspection',{reason:'combat-inspection',hud:false,story:false});
   }
  },function () { closeInspection(true); },function (reason) {
   log.warn('COMBAT_CG_UNAVAILABLE',{id:id,reason:reason});
  });
  inspection = current;
  current.root.style.zoom = view.root.style.zoom;
  owner.root.inert = true;
  current.mount(view.root.parentElement);
 }

 function closeModal(restore) {
  if (!dialog) return;
  closeInspection(false);
  if (dialog.motion) dialog.motion.cancel();
  dialog.root.remove();
  dialog = null;
  api.timing.release('combat-dialog');
  buttons();
  if (restore && previousFocus && previousFocus.isConnected) previousFocus.focus({preventScroll:true});
  previousFocus = null;
  log.info('DIALOG_CLOSED',{id:id});
 }

 // The prelude opens only after scene reveal. Keep ownership of the combat
 // pause through fade-out so input and queued rewards cannot pass through.
 function fadePrelude(layer, opening) {
  var motion = MOONSHINE_ANIMATION.fade([layer.root],opening ? 0 : null,opening ? 1 : 0,opening ? 150 : 120);
  if (layer.motion) layer.motion.cancel();
  layer.motion = motion;
  motion.finished.then(function () {
   if (dialog !== layer || layer.motion !== motion) return;
   motion.cancel();
   layer.motion = null;
   if (!opening) {
    closeModal(true);
    refresh(['combat']);
   }
  });
 }

 function patchModal(kind) {
  var data = kind === 'prelude' ? summary.prelude : api.combat.details(id,kind);
  if (!data) return;
  var previous = dialog.kind;
  dialog.kind = kind;
  C.updateModal(dialog,kind,data,kind==='player'?api.location.context().name:null);
  if (previous && previous !== 'prelude' && previous !== kind) {
   dialog.statuses.scrollTop = 0;
   MOONSHINE_ANIMATION.fade([dialog.title,kind==='enemy'?dialog.enemy.button:dialog.player,dialog.statuses],0,1,150);
  }
 }

 function openModal(kind, opener) {
  if (!view || dialog || preview || attack || summary.over) return;
  previousFocus = opener || document.activeElement;
  dialog = C.modal(kind);
  patchModal(kind);
  api.timing.acquire('combat-dialog');
  view.root.parentElement.append(dialog.root);
  geometry();
  buttons();
  if (kind === 'prelude') fadePrelude(dialog,true);
  dialog.exit.focus({preventScroll:true});
  log.info('DIALOG_OPEN',{id:id,kind:kind});
 }

 function patchAttack(data) {
  if (!data) {
   if (attack) { attack.root.remove();attack=null;buttons(); }
   return;
  }
  if (!attack) {
   closeModal(false);
   attack = C.attack();
   if (data.impact) attack.dialog.setAttribute('data-impact','');
   view.root.parentNode.append(attack.root);
   geometry();
   C.updateAttack(attack,data);
   buttons();
   attack.exit.focus({preventScroll:true});
  } else C.updateAttack(attack,data);
 }

 function destroy() {
  MOONSHINE_RESULT.destroy();
  closeModal(false);
  if (attack) { attack.root.remove();attack=null; }
  if (preview) { api.timing.release('combat-card-detail');preview=false; }
  if (hand) hand.destroy();
  if (view) view.root.remove();
  view = hand = id = summary = null;
  handPhase = null;
  mode = 0;
  percent = false;
 }

 // End Turn removes cards before STG opens the attack. Keep the last rendered
 // hand until control is returned, even when a status freezes the turn count.
 async function exchange(owner) {
  handPhase = 'flight';
  try {
   await owner.fly(false);
   if (owner !== hand || summary.over) return;
   view.scroll.scrollLeft = 0;
   owner.update(api.combat.pile(id,'HAND'));
   await owner.fly(true);
  } catch (error) {
   log.error('HAND_MOTION_FAILED',error,{id:id});
  } finally {
   if (owner === hand) {
    handPhase = null;
    owner.update(api.combat.pile(id,'HAND'));
    buttons();
   }
  }
 }

 function refresh(domains) {
  domains = domains || ['scene'];
  var main = document.getElementById('MOONSHINE-root');
  if (!main || api.mode() !== 'mobile') { destroy();return; }
  var next = api.combat.read();
  if (!next.available) { destroy();return; }
  var mounted = id !== next.id;
  if (mounted) {
   destroy();
   id = next.id;
   summary = next;
   view = C.create();
   view.onSelection = buttons;
   main.append(view.root);
   hand = MOONSHINE_CARD_HAND.create(view);
   log.info('VIEW_MOUNT',{id:id});
   domains = ['scene'];
  }
  summary = next;
  if (mounted || domains.includes('viewport')) geometry();
  if (next.over) closeModal(false);
  patchAttack(next.over ? null : next.attack);
  MOONSHINE_RESULT.refresh(next,domains);
  C.update(view,next,percent);
  if (handPhase === 'wait' && !next.busy && !next.over && !attack) exchange(hand);
  if (!handPhase && domains.some(function (d) { return /^(scene|compatibility|game|combat|hand|cards|hud|viewport|player\.status)$/.test(d); })) {
   hand.update(api.combat.pile(id,piles[mode]));
  }
  if (domains.includes('viewport')) hand.layout();
  if (preview) {
   var previewNode = main.querySelector('[data-lunar-control-role="cards.detailBackdrop"]');
   if (previewNode && !previewNode.contains(document.activeElement)) {
    previewNode.setAttribute('role','dialog');
    previewNode.setAttribute('aria-modal','true');
    previewNode.setAttribute('aria-label','Card Details');
    previewNode.tabIndex=0;
    previewNode.focus({preventScroll:true});
   }
   if (!api.combat.previewOpen()) {
    preview=false;
    api.timing.release('combat-card-detail');
    buttons();
    hand.focus();
   }
  }
  if (dialog && dialog.kind !== 'prelude' && !inspection) patchModal(dialog.kind);
  if (!next.over && next.prelude.length && !dialog && !preview && !attack && !api.assets.locked()) openModal('prelude');
  buttons();
 }

 function inspectCard(key) {
  if (!key || view.play.disabled) return;
  api.timing.acquire('combat-card-detail');
  preview=true;
  view.root.inert=true;
  try { preview = api.combat.inspect(id,piles[mode],key); }
  finally {
   if (!preview) api.timing.release('combat-card-detail');
   buttons();
  }
 }

 function activate(action, key, opener) {
  if (!view || api.assets.locked()) return;
  if (action === 'advance') {
   if (attack && !attack.exit.disabled && api.combat.advance(id) && attack) attack.exit.disabled=true;
   return;
  }
  if (action === 'ok') {
   if (dialog && dialog.kind==='prelude' && !dialog.closing) {
    dialog.closing = true;
    api.combat.acknowledge(id);
    fadePrelude(dialog,false);
   }
   return;
  }
  if (action === 'exit' && dialog && !inspection) { closeModal(true);return; }
  if (action === 'art') { openInspection();return; }
  if (action === 'info-prev' || action === 'info-next') {
   if (dialog && !inspection) patchModal(dialog.kind==='enemy'?'player':'enemy');
   return;
  }
  if (dialog || attack || preview || summary.over || api.timing.active()) return;
  if (handPhase && /^(card|view-card|pile-prev|pile-next|end)$/.test(action)) return;

  if (action === 'card') {
   if (hand.selected() !== key) hand.select(key,buttons);
   else if (mode === 0 && hand.entry(key)?.playable && !summary.busy && api.combat.play(id,key)) {
    hand.clear();
    refresh(['combat']);
   }
   return;
  }
  if (action === 'view-card') { inspectCard(hand.selected());return; }
  if (action === 'pile-prev' || action === 'pile-next') {
   hand.clear();
   mode=(mode+(action==='pile-next'?1:piles.length-1))%piles.length;
   C.text(view.pileLabel,'View - '+pileLabels[mode]);
   view.scroll.scrollLeft=0;
   hand.update(api.combat.pile(id,piles[mode]));
   buttons();
   log.info('PILE_CHANGED',{id:id,pile:piles[mode]});
   return;
  }
  if (action === 'enemy' || action === 'player') { openModal(action,opener);return; }
  if (action === 'profile') { MOONSHINE_STORY_HUD.openPlayer(opener);return; }
  if (action === 'settings') { MOONSHINE_STORY_HUD.openOptions(opener);return; }
  if (action === 'health') { percent=!percent;C.update(view,summary,percent);return; }
  if (action === 'end') {
   if (!view.end.disabled) {
    hand.clear();
    handPhase = 'wait';
    if (!api.combat.end(id)) handPhase = null;
    refresh(['combat']);
   }
   return;
  }
  hand.clear();
  buttons();
 }

 function escape() {
  if (dialog) { if (dialog.kind!=='prelude'&&!inspection) closeModal(true);return true; }
  if (attack || preview) return false;
  if (view) { hand.clear();buttons();return true; }
  return false;
 }

 api.timing.subscribe(buttons);
 api.assets.subscribe(function () { if (view && !(window.MOONSHINE_ROOT_GUARD&&MOONSHINE_ROOT_GUARD.holding())) refresh(['presentation']); });
 window.MOONSHINE_COMBAT = Object.freeze({refresh:refresh,destroy:destroy,activate:activate,escape:escape,
  active:function () { return !!view; },dialog:function () { return (attack||dialog)?.dialog; },
  preview:function () { return preview; },overlay:function () { return !!attack; },inspection:function () { return inspection?.root; }});
})();
