/* STG 0.3000. Read only the pre-commit copy of a story option. The source
 * control, its costs and the eventual receipt remain with the native route. */
(function(){'use strict';var L=window.LUNAR;
 // Logic pairs some prose with a rolled ledger. Edit only those known
 // clauses, never a keyword in dialogue, a tool tip or a result paragraph.
 var logicCopy=new Map([
  ['Gain a bit of DATA from the candy bolus.',''],
  ['Gain heavy DATA at the cost of the shards structure.','At the cost of the shards structure.'],
  ['Minimum exposure, with some DATA gained.','Minimum exposure.'],
  ['This is a dangerous place. Only log a fraction of DATA.','This is a dangerous place.'],
  ['Danger means more DATA. Focus hard.','Focus hard.']
 ]);
 function source(control){
  var description=control.matches('.enc-choice')&&control.querySelector('.ev-choice-desc');
  var logic=description&&description.querySelector('.lgc-cost');
  var drink=description&&!logic&&description.textContent.trim()==='Heal 10 HP.';
  var chip=control.matches('.gl-opt')&&control.querySelector('.gl-eff .gl-chip-fetish');
  var rest=control.matches('.rest-opt-heal,.rest-opt-process,.rest-opt-gift');
  if(!logic&&!chip&&!rest&&!drink)return control;
  var copy=control.cloneNode(true);
  if(logic){
   var desc=copy.querySelector('.ev-choice-desc');
   desc.querySelectorAll('.lgc-cost').forEach(function(ledger){
    ledger.querySelectorAll('.lgc-c-data:not(.lgc-c-data--loss),.lgc-c-heal').forEach(function(n){n.remove();});
    ledger.querySelectorAll('.lgc-c-sep').forEach(function(n){if(!n.previousElementSibling||!n.nextElementSibling)n.remove();});
    if(!ledger.textContent.trim())ledger.remove();
   });
   var first=desc.firstChild;
   if(first&&first.nodeType===3&&logicCopy.has(first.nodeValue.trim()))first.nodeValue=logicCopy.get(first.nodeValue.trim());
   if(!desc.textContent.trim())desc.remove();
  }else if(drink)copy.querySelector('.ev-choice-desc').remove();
  if(chip){
   // .gl-chip-cond is a forced curse; .gl-chip-dmg is damage to Gilly.
   copy.querySelectorAll('.gl-eff .gl-chip-fetish').forEach(function(n){n.remove();});
   copy.querySelectorAll('.gl-eff').forEach(function(n){if(!n.textContent.trim())n.remove();});
  }
  if(rest){
   var sub=copy.querySelector('.rest-opt-sub');
   if(sub&&sub.textContent==='Reflect, and gain a new card')sub.textContent='Reflect';
   else if(sub&&(/^Recover (?:to full|\+\d+) HP$/.test(sub.textContent)||sub.querySelector('.stg-gift-kw')))sub.remove();
  }
  return copy;
 }
 // Inspect only the original fork description. Keep ownership notices
 // and non-grant boon rules, and strip grants only in a detached copy.
 function clean(description){
  var selectors='.stg-meadcon-reward,.fate-effect';
  if(!description.querySelector(selectors))return description.innerHTML;
  var copy=description.cloneNode(true);
  copy.querySelectorAll(selectors).forEach(function(n){
   if(n.matches('.fate-effect')){
    if(!/^Gain \d+\s/.test(n.textContent)||!n.querySelector('[data-tip-card]'))return;
   }else if(/^You already have\b/.test(n.textContent.trim()))return;
   if(n.previousSibling&&n.previousSibling.nodeName==='BR')n.previousSibling.remove();
   n.remove();
  });
  return copy.innerHTML;
 }
 // STG composes Arc and Gilly hover text from independent middle-dot
 // fields. Only their declared card grants are rewards; penalties share
 // the same "+ name" spelling. A charge may be omitted here only when
 // it already has an identical entry in the published costs.
 function tip(text,costs){
  var raw=String(text||'').trim();if(!raw.includes('+')&&!costs?.length)return raw;
  return raw.split(/\s*·\s*/).filter(function(part){
   var paid=/^You [−-](\d+) HP$/.exec(part);
   if(paid&&costs?.some(function(c){return c.kind==='health'&&c.amount===Number(paid[1]);}))return false;
   if(/^(?:Arc LOVE|Grace|DATA(?: CAP)?) \+\d+$/.test(part))return false;
   var gain=/^\+ (?:\d+ )?(.+)$/.exec(part);
   if(!gain)return true;
   var cards=window.STG_CARD_TEMPLATES||{};
   return ![window.STG_ARC_PUNISHMENT?.cards,window.STG_GILLY_LAB?.buttCards].some(function(keys){
    return keys&&keys.some(function(key){return cards[key]?.name===gain[1];});
   });
  }).join(' · ');
 }
 L.bridge.actionCopy={source:source,clean:clean,tip:tip};
})();
