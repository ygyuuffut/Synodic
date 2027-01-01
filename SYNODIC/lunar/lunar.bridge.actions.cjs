/* Semantic narrative/menu boundary. Native transactions own effects and payments. */
(function(){'use strict';var L=window.LUNAR,B=L.buffer,A=L.adapter.storyActions;
 var roots='#stg-blessing-root,#stg-encounter-root,#stg-body-root,#stg-event-root,#stg-upgrade-root,#stg-stomach-fate-root,#stg-rest-root,#stg-mm-root';
 var controls='.arc-dlg-opts button,#enc-choices button,.enc-choices button,.ev-choices button,.enc-page-continue button,button.enc-page-continue,button.enc-continue,.blessing-actions button,.body-senses-row button,.enc-sense-row button,.body-exit-btn,.rest-options button';
 var scenes=new WeakMap(), buttons=new WeakMap(), contents=new WeakMap(), callbacks=new Map(), sequence=0, pending=null;
 function ending(){return L.bridge.chrome&&L.bridge.chrome.endingRoot?L.bridge.chrome.endingRoot():document.getElementById('stg-defeat-cine');}
 function active(){return ending()||Array.from(document.querySelectorAll(roots)).find(function(el){return !el.closest('.passage-out')&&!el.closest('[data-MOONSHINE-owned]');});}
 function scene(root){if(!scenes.has(root))scenes.set(root,{id:'scene-'+(++sequence),group:null});return scenes.get(root);}
 function point(){return L.adapter.shop.point((window._STG||{}).mapState);}
 function storyFor(root,text){
  if(root.id==='stg-mm-root'){
   // An image-only beat is still a narrative step, never a choice-only gate.
   var flow=L.bridge.story.presentation();
   return {html:text?text.innerHTML:'',hasNarrative:true,paragraphId:flow.paragraphId,pending:!window._stgMM||!window._stgMM.screen||flow.hidden};
  }
  if(root.id==='stg-upgrade-root'){var html=String(window._stgMerlinLine||'');return {html:html,hasNarrative:A.hasContent(html),paragraphId:scene(root).id+':'+html,pending:false};}
  // Bind to this exact text source, not another scene's latest channel entry.
  var entryId=text&&text.getAttribute('data-lunar-story-id'),entry=entryId&&B.story.get(entryId);
  // Pending paragraphs retain the complete published copy. After completion,
  // the declared native source may append instant prose without a new typer ID.
  var html=entry&&!entry.complete?entry.html:text?text.innerHTML:entry?entry.html:'',paragraphId=entry?entry.paragraphId:text?L.bridge.native.key(text):scene(root).id,pendingStory=false;
  if(root.id==='stg-body-root'){
   // Body arrival publishes prose only AFTER the native art entrance. Read
   // this node's authored text while its source is empty, so opening ACTIONS
   // cannot freeze that timer. This is data, never an animation owned by LUNAR.
   if(!entry&&!A.hasContent(html)&&document.body.classList.contains('stg-body-art-entering')){
    var character=(window.STG_BODY_EXPLORATION||{})[window._stgBodyChar],node=character&&(window._stgBodyNode==='__intro'?{text:character.introText}:character.nodes[window._stgBodyNode]);
    html=String(node&&node.text||'');pendingStory=true;
   }
  }
  // STG replaces the response child on each exploration. Keep its identity
  // in the paragraph key even when the same native choice is used twice.
  var host=root.querySelector('#body-sense-host,#enc-sense-text');
  if(host&&A.hasContent(host.innerHTML)){html+='\n'+host.innerHTML;paragraphId+=':sense:'+L.bridge.native.key(host.firstElementChild||host);}
  return {html:html,hasNarrative:A.hasContent(html),paragraphId:paragraphId,pending:pendingStory};
 }
 // Native Lab stock survives Leave but is replaced on restock. Keep its
 // original order and confirmed receipts in the scoped exchange only.
 var labStocks=new WeakMap();
 function labGroup(context,picks){
  var source=window._stgLabMerlinStock;
  if(!source)return null;
  if(!labStocks.has(source))labStocks.set(source,'lab-stock-'+(++sequence));
  var stockId=labStocks.get(source),id='shop:'+stockId+':'+context.id+':'+picks.length;
  context.group=id;
  return B.actions.group(id,function(){
   var offers=A.offers(picks,window._stgUpgradeCosts,window.STG_CARD_FLAVOR);
   var stock=B.actions.group(stockId,function(){return {order:offers.map(function(o){return o.id;}),purchases:[]};});
   return {id:id,kind:'shop',lab:true,stockId:stockId,point:point(),order:stock.order,purchases:stock.purchases,
    offers:offers,selected:null,completed:false,pending:false,receipt:null};
  });
 }
 function availableGroup(group){
  if(!group||!group.offers)return null;
  var player=(window._STG||{}).player||{},balance=Number(player.data)||0;
  if(group.lab)group.balance=balance;
  group.offers.forEach(function(o){
   o.affordable=o.requirement?Number(player[o.requirement.currency]||0)>=o.requirement.required:o.price<=balance;
   // Process may roll a second Worship. STG refuses the grant only after
   // consuming the stop, so expose its own inventory gate before submission.
   if(group.kind==='rest'){
    var pick=(window._stgMeditatePicks||[])[o.nativeIndex];
    var card=pick&&(window.STG_CARD_TEMPLATES||{})[pick.key];
    o.blockedReason=card&&card.subtype==='Worship'&&window.stgWorshipHeld()?window.STG_WORSHIP_HELD_TIP:'';
   }
  });
  return group;
 }
 function groupFor(root){
  var context=scene(root),kind=root.id==='stg-upgrade-root'?'shop':root.id==='stg-blessing-root'?'initial':root.id==='stg-stomach-fate-root'?'fate':null;
  if(root.id==='stg-rest-root'&&root.querySelector('.meditate-cards')){var picks=window._stgMeditatePicks||[],signature=JSON.stringify(picks);var id='rest:'+context.id+':'+signature;context.group=id;return B.actions.group(id,function(){return {id:id,kind:'rest',selected:null,completed:false,pending:false,offers:picks.map(function(pick,index){var card=(window.STG_CARD_TEMPLATES||{})[pick.key]||{},image=(window.STG_CARD_IMAGES||{})[card.name]||'';return {id:pick.key+':'+index,nativeIndex:index,title:card.name,price:0,requirement:{currency:pick.costCur,required:pick.cost},description:typeof window.stgCardDescHtml==='function'?window.stgCardDescHtml(card):card.desc,thumbnail:L.adapter.cards.thumbnail(card,null,true,image)};})};});}
  if(!kind)return null;
  if(context.group){var existing=B.actions.group(context.group);if(existing&&existing.completed)return existing;}
  var picked=kind==='initial'?window._stgBoonPicked:kind==='fate'?window._stgFateBoonPicked:false;
  if(picked)return null;
  var picks=kind==='initial'?window._stgBlessingPicks:kind==='shop'?window._stgUpgradePicks:typeof window.stgFateBoons==='function'?stgFateBoons():[];
  if(!picks||(!picks.length&&kind!=='shop'))return null;
  var id=kind+':'+point();
  // A Lab purchase stays in the same passage with a smaller native stock.
  // Bind the new selection to that stock, leaving ordinary map shops frozen.
  if(kind==='shop'&&window._stgMerlinAtLab)return labGroup(context,picks);
  context.group=id;
  return B.actions.group(id,function(){return {id:id,kind:kind,point:point(),offers:A.offers(picks,kind==='shop'?window._stgUpgradeCosts:[],window.STG_CARD_FLAVOR),selected:null,completed:false,pending:false,receipt:null};});
 }
 // Lore replies can share the Grace colour. Only the two shortcuts
 // lack an indexed dialogue callback. Never gate a topic by its colour.
 function blessingShortcut(button){
  return button.matches('.arc-dlg-opt-stinky,.arc-dlg-opt-grace')&&
   !/\bstgArcChoose\(/.test(button.getAttribute('onclick')||'')&&!window._stgArcBlessingProceed;
 }
 function gated(root,group,button){
  if(root.id==='stg-upgrade-root')return !!(group&&!group.completed&&(!group.lab||group.pending)&&shopExit(button));
  if(root.id!=='stg-blessing-root'&&root.id!=='stg-stomach-fate-root')return false;
  return !!(group&&!group.completed&&(/explore|embark/i.test(button.textContent)||button.closest('.blessing-actions')||blessingShortcut(button)));
 }
 // STG keeps the original option index when a route omits a sibling.
 // The permanent Fate departure is independent of the dialogue.
 function fateOption(node,button){
  var route=button&&button.matches('#arc-dlg-opts .arc-dlg-opt')&&/^stgFateChoose\((\d+)\)$/.exec(button.getAttribute('onclick')||'');
  return route&&node&&node.options&&node.options[Number(route[1])];
 }
 function fateReturn(list){
  if(typeof window.stgFateDialogue!=='function')return;
  var node=window.stgFateDialogue()[window._stgFateCurrent];
  if(!node||!node.options||node.options.length!==1)return;
  var choices=list.filter(function(b){return !b.matches('.blessing-actions .blessing-continue[onclick="stgFateEmbark()"]');});
  var option=choices.length===1&&fateOption(node,choices[0]);
  if(option&&option.target==='__back'&&!option.effect)return choices[0];
 }
 function shopExit(button){return button.matches('.blessing-lab-btn')||/^(?:leave|continue|skip|pass|move on|go back|return|exit|depart|proceed|next)\b/i.test(content(button).label);}
 // Read only this control's authored text. Block/BR boundaries are semantic;
 // innerText/computed layout and the translated presentation tree are not inputs.
 function textLines(button){
  var parts=[],blocks=/^(DIV|P|LI|UL|OL|H[1-6]|SECTION|ARTICLE|BLOCKQUOTE|PRE)$/;
  function visit(node){
   if(node.nodeType===3){parts.push(node.nodeValue.replace(/\s+/g,' '));return;}
   if(node.nodeType!==1||/^(SCRIPT|STYLE)$/.test(node.tagName))return;
   if(node.tagName==='BR'){parts.push('\n');return;}
   var block=blocks.test(node.tagName)||node.matches('.rest-opt-name,.rest-opt-sub,.gl-eff .gl-chip');if(block)parts.push('\n');
   for(var child=node.firstChild;child;child=child.nextSibling)visit(child);
   if(block)parts.push('\n');
  }
  for(var child=button.firstChild;child;child=child.nextSibling)visit(child);
  return parts.join('');
 }
 // A locked Gilly row omits its route and all but the first failed chip.
 // Match the declared topic within its tab, without calling stateful hub getters.
 function gillyConditions(button,choice){
  var config=window.STG_GILLY_LAB,needs;
  if(!config)return null;
  if(choice){
   if(!choice.disabledTip)return null;
   needs=choice.alignment==='chaos'?{hpMax:'chaosSceneHp'}:{love:choice.encounterId==='gilly_lab_butt'?'buttLove':'voreLove'};
  }else{
   var route=/stgGlPick\((\d+)\)/.exec(button.getAttribute('onclick')||'');
   var topics=window.STG_GILLY_LAB_TOPICS||[],title=button.querySelector('.gl-opt-label');
   var topic=route?topics[Number(route[1])]:title&&topics.find(function(t){return t.tab===(window._stgGlTab||'talk')&&t.label===title.textContent;});
   if(!topic)return null;
   needs=topic.need||{};
  }
  function amount(key){var n=needs[key];return typeof n==='string'?config[n]:n;}
  var out={};
  ['mouth','butt'].forEach(function(key){if(amount(key))out[key]={current:window.stgGlFetish(key),required:amount(key)};});
  if(amount('love'))out.affinity={current:window.stgGlLove(),required:window.stgGlNeed(amount('love'))};
  if(amount('hpMax'))out.hp={current:window.stgGlHp(),required:window.stgGlHpCap(amount('hpMax'))};
  return out;
 }
 function conditions(button,event,choice){
  var game=window._STG||{},charges=[],source={event:event,choice:choice,player:game.player,charges:charges};
  // Worship exclusivity is independent of the colour of the option.
  if(choice&&choice.disabledTip&&choice.disabledTip===window.STG_WORSHIP_HELD_TIP)source.worshipLock=true;
  if(button.matches('.gl-opt')){
   source.arcPayment=!!button.closest('#stg-blessing-root');
   if(button.closest('.gl-list'))source.gilly=gillyConditions(button);
   else{
    var chip=button.querySelector('.gl-req .gl-chip');
    if(chip){
     var have=/stgSav/.test(button.getAttribute('onclick')||'')?window._stgSavLove:game.averyLovePool;
     source.love=A.loveRequirement(chip.textContent.replace(/♥\s*(\d+)\s*✓/,'♥ '+(have||0)+' / $1'),chip.classList.contains('gl-chip-met'));
    }
   }
   button.querySelectorAll('.gl-chip-grace,.gl-chip-chaos,.gl-chip-hit').forEach(function(el){
    var n=/[−-]\s*(\d+)/.exec(el.textContent);
    if(n)charges.push({kind:el.matches('.gl-chip-hit')?'health':el.matches('.gl-chip-chaos')?'chaos':'grace',amount:Number(n[1])});
   });
  }
  if(choice){
   if(event==='gilly_lab_maw'||event==='gilly_lab_butt')source.gilly=gillyConditions(button,{encounterId:event,alignment:choice.alignment,disabledTip:choice.disabledTip});
   if(event==='stom_void')source.resist=window.STG_VOID_RESIST_DMG||5;
   if(event==='beth_go_maw'&&choice.disabledTip)source.spend=window.stgBethGoOdds(choice.alignment).n;
   var hit=/You [−-](\d+) HP/.exec(choice.hoverTip||'');
   if(hit)charges.push({kind:'health',amount:Number(hit[1])});
   if(/^lgc_/.test(event))button.querySelectorAll('.lgc-c-hurt,.lgc-c-data--loss').forEach(function(el){
    var n=/[−-](\d+)/.exec(el.textContent);if(!n)return;
    if(el.matches('.lgc-c-hurt'))source.logicHurt=Number(n[1]);
    charges.push({kind:el.matches('.lgc-c-hurt')?'health':'data',amount:Number(n[1])});
   });
  }
  return A.conditions(source);
 }
 function content(button){
  var html=button.innerHTML,classes=button.className,old=contents.get(button);
  if(old&&old.html===html&&old.classes===classes)return old.value;
  var value;
  if(old&&old.html===html)value=Object.assign({},old.value);
  else {
   // A declared native LOVE badge is metadata, not part of the choice prose.
   // Preserve its actual disabled callback and rich/BR label boundaries.
   var lock=button.matches('.arc-dlg-opt')&&button.querySelector('.arc-dlg-lock'),copy=button,requirement=lock&&A.loveRequirement(lock.textContent,lock.classList.contains('arc-dlg-lock-met'));
   if(requirement){copy=button.cloneNode(true);copy.querySelector('.arc-dlg-lock').remove();}
   if(button.matches('.rest-letter'))copy=button.querySelector('.rest-letter-name')||button;
   if(button.matches('.gl-opt')||button.querySelector('.lgc-c-hurt,.lgc-c-data--loss')){
    copy=button.cloneNode(true);
    copy.querySelectorAll('.gl-req,.gl-chip-grace,.gl-chip-chaos,.gl-chip-hit,.lgc-c-hurt,.lgc-c-data--loss').forEach(function(el){el.remove();});
    copy.querySelectorAll('.lgc-c-sep').forEach(function(el){if(!el.previousElementSibling||!el.nextElementSibling)el.remove();});
   }
   if(button.closest('#stg-mm-root')){
    // Strip native gain predictions, retaining the actual callback and lock.
    copy=button.cloneNode(true);
    copy.querySelectorAll('.mm-gain').forEach(function(el){el.remove();});
    var title=copy.querySelector('.ev-choice-label');
    if(title&&title.firstChild&&title.firstChild.nodeType===3)title.firstChild.nodeValue=title.firstChild.nodeValue.replace(/^[🔥⚡💠🔒▶⏭⚔☠↻\uFE0F\s]+/u,'');
   }
   // Keep the native tip as plain data, separate from the label and effects.
   var hover=button.matches('.enc-choice')&&button.querySelector('.stg-choice-tip');
   if(button.matches('.enc-choice')&&copy.querySelector('.stg-choice-tip,.stg-choice-fx')){
    if(copy===button)copy=button.cloneNode(true);
    copy.querySelectorAll('.stg-choice-tip,.stg-choice-fx').forEach(function(n){n.remove();});
   }
   copy=L.bridge.actionCopy.source(copy);
   var lines=textLines(copy),label=A.label(lines);value={label:label,summary:A.summary(lines),html:A.labelHtml(copy.innerHTML),category:A.category(label),requirement:requirement||null};
  }
  if(hover&&hover.textContent.trim())value.hoverTip=hover.textContent.trim();
  value.unread=button.classList.contains('arc-dlg-opt-new');
  var pair=A.affiliationPair(classes);
  if(pair)value.affiliationPair=pair;else delete value.affiliationPair;
  value.affiliation=A.affiliation(classes);contents.set(button,{html:html,classes:classes,value:value});return value;
 }
  function read(){
  if(document.getElementById('stg-demo-end')){callbacks.clear();return B.actions.publish(null);}
  if(pending&&pending.scope!==B.getScope())pending=null;
  var cine=ending(),choice=!cine&&L.bridge.storyChoices.model();if(choice){callbacks.clear();return B.actions.publish(choice);}
  var scan=!cine&&L.bridge.scan.read();
  var root=active();if(!root||STG_DISPLAY_CONFIG.detectMode()!=='mobile')return B.actions.publish(null);
  if(root.id==='stg-rest-root')installRestHandoff();
  var context=scene(root),group=groupFor(root),text=root.id==='stg-beth-go'?root.querySelector('p'):root.querySelector('#arc-dlg-text,#enc-text,#ev-text,#mm-text,.rest-desc,.meditate-sub');
  var ready=!(root.id==='stg-stomach-fate-root'&&window._stgFateEntering)&&!(text&&(text._twSkipFn||text._twSkipFn===true||text.id==='ev-text'&&window.stgTwTimer));
  // Card receipt callbacks may still be resolving the next paragraph/choices.
  // Do not resume ACTIONS (and pause native arming/continuation) in that gap.
  // A desktop transition already in flight at mobile takeover still owns
  // its timer. Fresh mobile visits commit at the native handoff below.
  var alignment=(root.id==='stg-rest-root'||root.id==='stg-encounter-root')&&L.bridge.cardPanel.alignmentReceipt();
  var restTransition=root.id==='stg-rest-root'&&!!document.getElementById('stg-rest-mist');
  var cleansing=cleanserPending();
  var pendingCardReceipt=cleansing||(restTransition&&!alignment)||!!document.querySelector('.stg-card-popup-scrim,#stg-panel.stg-card-picker-overlay')||!!L.bridge.cardPanel.read();
  if(pendingCardReceipt)ready=false;
  if(root.id==='stg-encounter-root'&&L.bridge.story.presentation().hidden)ready=false;
  var list=Array.from(root.querySelectorAll(controls+(root.id==='stg-defeat-cine'?',#cine-menu button':''))).filter(function(el){
   // The previous row can outlive its response host (Arc) or the choice
   // phase (Inside). Do not pause a pending native warning on stale rows.
   // Intermediate beats keep their own Continue while final exits are hidden.
   if(el.matches('.enc-sense-btn')){
    var exits=root.querySelector('#enc-choices');
    if(!root.querySelector('#enc-sense-text')||
       exits&&exits.style.display==='none'&&!root.querySelector('.enc-page-continue,.enc-continue'))return false;
   }
   // The body utility belongs to the node-choice phase, not a committed
   // response sequence. Its retained native button must not escape that phase.
   if(root.id==='stg-body-root'&&el.matches('.body-exit-btn')){var choices=root.querySelector('#enc-choices');if(!choices||choices.style.display==='none'||root.querySelector('.enc-page-continue'))return false;}
   if(root.id==='stg-defeat-cine'&&el.closest('#cine-menu')&&el.closest('#cine-menu').style.opacity!=='1')return false;
   if(el.closest('.blessing-card')||root.id==='stg-rest-root'&&group&&el.matches('.blessing-actions .blessing-continue:not(.blessing-lab-btn)'))return false;
   // Initial upgrade gates intentionally expose unavailable exit choices as
   // disabled rows; do not confuse that contract with encounter resolution.
   // Source visibility:hidden is our suppression/typing mechanism. Only
   // native explicit removal excludes a callback, in every story family.
   for(var node=el;node;node=node.parentElement){if(node.hidden||node.style.display==='none')return false;if(node===root)break;}
   return true;
  });
  // Publish only the native terminal action once STG arms it. Replay, CG
  // and skip controls are not narrative choices.
  var terminal=cine&&cine.id!=='stg-defeat-cine';
  if(terminal){var next=L.bridge.chrome.endingNext(cine);list=next?[next]:[];}
  callbacks.clear();
  // Mirror the native choice index after alignment sorting. A void badge
  // alone is not lethal (some lead to a warning or another conversation).
  var ev=root.id==='stg-encounter-root'&&window.stgCurrentEncounterEv;
  var choices=ev&&Array.isArray(ev.choices)&&typeof window.stgOrderChoicesByAlignment==='function'
    ?window.stgOrderChoicesByAlignment(ev.choices):null;
  // Meadows preserves the reply index even when it hides a sibling.
  // Its identical "Remain silent." captions do not share a consequence.
  var meadows=text&&text.classList.contains('mead-dlg-text')&&window._stgMeadPhase==='ask'&&
    typeof window.stgMeadQuestions==='function'&&window.stgMeadQuestions()[window._stgMeadQ||0];
  var back=root.id==='stg-stomach-fate-root'&&fateReturn(list);
  var items=list.map(function(button){
   if(!buttons.has(button))buttons.set(button,'action-'+(++sequence));var id=buttons.get(button),value;
   // STG recreates all option nodes on tab change. Its own selection survives
   // topic replies and resets to Talk at the start of each Gilly visit.
   if(button.matches('.gl-tabs .gl-tab')){
    var tab=(window.STG_GILLY_LAB_TABS||[]).find(function(t){return button.classList.contains('gl-tab-'+t.id);});
    if(tab){
     callbacks.set(id,{node:button,root:root,category:'topic'});
     return {id:id,category:'topic',topic:tab.id,label:A.label(tab.label.replace(/^[❄🔥\uFE0F\s]+/u,'')),
      current:button.classList.contains('is-on'),disabled:!!button.disabled};
    }
   }
   value=content(button);var label=value.label,category=value.category;
   if(button===back)value=Object.assign({},value,{fateReturn:true});
   // Both native sense rows append a response to the current paragraph.
   // Ordinary Explore destinations, scans and VOID choices still advance.
   if(button.matches('.enc-sense-row .enc-sense-btn,.body-senses-row .body-sense-btn')){
    value=Object.assign({},value,{category:category='same-passage'});
   }
   var route=choices&&button.matches('.enc-choice')&&/\bstgEncounterEventChoose\((\d+)\)/.exec(button.getAttribute('onclick')||'');
   // STG omits onclick from disabled choices but retains their sorted index.
   var choice=route?choices[Number(route[1])]:choices&&button.matches('.enc-choice-disabled')&&choices[Array.from(button.parentElement.querySelectorAll('button.enc-choice')).indexOf(button)];
   var answer=meadows&&button.matches('.arc-dlg-opt')&&/^stgMeadReply\((\d+)\)$/.exec(button.getAttribute('onclick')||'');
   var reply=answer&&meadows.replies[Number(answer[1])];
   if(choice&&A.deadEnd(choice,ev.id)||reply&&(reply.kill||reply.grace&&window._stgMeadGraceHits>=1))
    value=Object.assign({},value,{deadEnd:true});
   if(choice||button.matches('.gl-opt')){
    var terms=conditions(button,choice&&ev.id,choice);
    if(terms)value=Object.assign({},value,terms);
   }
   if(choice&&ev.id==='gilly_lab_intro'&&choice.alignment==='logic'&&choice.goto==='stay'){
    value=Object.assign({},value,{category:category='scan',label:'Scan',summary:'Scan',interactive:true,
      complete:!!L.bridge.scan.gillyComplete()});
   }
   if(value.hoverTip){
    value=Object.assign({},value,{hoverTip:L.bridge.actionCopy.tip(value.hoverTip,value.costs)});
    if(!value.hoverTip)delete value.hoverTip;
   }
   // Only a choice that starts a scan overrides the source affiliation.
   // Prose, follow-up choices and collection keys alone are not entry points.
   var bodyScan=root.id==='stg-body-root'&&button.matches('#enc-choices button.enc-choice-logic')&&
    L.bridge.scan.hasBodyScan(Array.from(button.parentElement.querySelectorAll('button.enc-choice')).indexOf(button));
   if(value.category!=='scan'&&(bodyScan||choice&&choice.scanImage))
    value=Object.assign({},value,{storyScan:true,affiliation:'logic'});
   if(terminal)value=Object.assign({},value,{category:category='dialogue'});
   if(root.id==='stg-rest-root'&&button.matches('.rest-opt')&&/^Meditate\s+Shift a card\b/i.test(label)||
      root.id==='stg-encounter-root'&&button.matches('.enc-choice-shift')){
    value=Object.assign({},value,{category:category='alignment'});
    // The encounter hides its choices before the picker opens.
    context.alignmentLabel=label;
   }
   var disabled=gated(root,group,button)||!!button.disabled;
   callbacks.set(id,{node:button,root:root,label:label,category:category});
   // Keep non-numeric locks (e.g. Worship exclusivity) readable by
   // touch. Numeric requirements are already shown as current/required.
   // Resist can also be blocked by an empty deck despite sufficient HP.
   var shortfall=value.requirements?value.requirements.some(function(n){return !n.met;}):value.requirement&&!value.requirement.met;
   var reason=button.disabled&&!shortfall&&button.matches('.enc-choice,.arc-dlg-opt')?
    (button.getAttribute('data-tip')||'').trim():'';
   var spent=L.bridge.spentChat.read(button,root,choice);
   if(spent)return Object.assign({},value,{id:id,disabled:true,spent:true,blockedReason:spent});
   return Object.assign({id:id,disabled:disabled,blockedReason:reason},value);
  }).filter(function(item){return item.label&&!(root.id==='stg-upgrade-root'&&/^buy\b/i.test(item.label));});
  items=L.bridge.spentChat.restore(root,items,list,context.id);
  // The native confirmation marks the boon picked before our deferred exit.
  // Subsequent dialogue renders now look like a Lab revisit. Keep the original
  // entry controls as data and route their intents here, never those revisit exits.
  if(root.id==='stg-blessing-root'&&group&&group.kind==='initial'){
   if(!group.completed&&!group.entryActions){
    var entryActions=items.flatMap(function(item){var source=callbacks.get(item.id).node;
     var role=source.matches('.arc-dlg-opt-explore')?'arcExplore':source.closest('.blessing-actions')?source.matches('.blessing-lab-btn')?'lab':source.matches('.blessing-continue')?'embark':null:null;
     return role?[Object.assign({},item,{role:role})]:[];
    });
    if(entryActions.length)group=B.actions.update(group.id,{entryActions:entryActions});
   }
   if(group.completed){
    items=items.filter(function(item){var source=callbacks.get(item.id).node;return !source.closest('.blessing-actions')&&!source.matches('.arc-dlg-opt-explore');});
    (group.entryActions||[]).forEach(function(entry){var disabled=entry.role==='arcExplore'&&!!((window._STG||{})._arcBlessingClaimed||window._stgArcExplored);
     callbacks.set(entry.id,{root:root,entryRole:entry.role});
     items.push({id:entry.id,label:entry.label,html:entry.html,category:entry.category,disabled:disabled});
    });
   }
  }
  if(root.id==='stg-blessing-root'&&group&&group.completed){
   var eligibility={completed:true,deferredInitialEntry:true,stinkySeen:typeof window.stgArcStinkySeen==='function'&&stgArcStinkySeen()===true,tranquilSeen:typeof window.stgArcTranquilSeen==='function'&&stgArcTranquilSeen()===true,claimed:!!(window._STG&&_STG._arcBlessingClaimed),proceed:!!window._stgArcBlessingProceed},gateKey=JSON.stringify(eligibility);
   if(context.gateKey!==gateKey){context.gateKey=gateKey;L.logger.scope('LUNAR.actions').info('INITIAL_BLESSING_ELIGIBILITY',Object.assign({scene:context.id},eligibility));}
  }
  if(alignment){
   var alignmentRow=items.find(function(item){return item.category==='alignment';}),review=alignmentRow?alignmentRow.id:alignment+':review';
   items=[{id:review,label:context.alignmentLabel||'Change Alignment',category:'alignment',complete:true,disabled:false},
    {id:alignment+':continue',label:'Continue',category:'continue',disabled:false}];
   callbacks.clear();callbacks.set(review,{root:root,alignment:alignment});callbacks.set(alignment+':continue',{root:root,alignment:alignment,proceed:true});
  }
  var upgraded=availableGroup(group);
  if(cleansing&&upgraded)upgraded.cardSelectionFollows=true;
  var shell=root.id==='stg-upgrade-root';
  var narrative=shell?{speaker:(root.querySelector('.upgrade-merlin-name,.arc-dlg-name')||{}).textContent||'Story',html:root.id==='stg-upgrade-root'?String(window._stgMerlinLine||''):(text||{}).innerHTML||''}:null;
  if(narrative){var latest=['stgArcTypewriter','stgArcTypewriterPaced'].map(function(source){return B.story.get(B.story.latest(source));}).filter(Boolean).sort(function(a,b){return b.order-a.order;})[0];narrative.paragraphId=context.id+':'+(root.id==='stg-upgrade-root'?narrative.html:latest?latest.paragraphId:'intro');}
  var viewport=window.visualViewport;
  var story=storyFor(root,text);if(story.pending)ready=false;
  // A desktop choice is already committed. Reopen its readout without
  // charging it again or replacing the story's original exit commands.
  var region=!cine&&!scan&&L.bridge.scan.resumedInteractive?.();
  if(region||scan&&scan.resumed){
   var resumed=region||scan;
   if(region)items=items.filter(function(item){return !item.interactive||item.category!=='scan';});
   items.unshift({id:resumed.id,label:'Scan',summary:'Scan',category:'scan',complete:resumed.complete,
    resumeScan:region?'regions':'hearts'});
  }else if(scan){ready=true;items=items.map(function(item){return Object.assign({},item,{disabled:true});});items.push({id:scan.id+':continue',label:'Continue',summary:'Continue',category:'continue',disabled:!scan.canContinue});}
  items.forEach(function(item){var c=callbacks.get(item.id);if(c&&c.node)c.locked=item.disabled&&!c.node.disabled;});
  return B.actions.publish({schema:1,scope:B.getScope(),scene:context.id,kind:root.id==='stg-upgrade-root'?'shop':'story',ready:ready,pendingCardReceipt:pendingCardReceipt,restTransition:restTransition,story:story,scan:scan,choiceOnly:!story.hasNarrative&&items.length>0,items:items,upgrade:upgraded,shell:shell,narrative:narrative,viewArt:document.body.classList.contains('stg-view-art-mode'),viewport:{width:innerWidth,height:viewport?viewport.height:innerHeight,offsetTop:viewport?viewport.offsetTop:0,scale:parseFloat(getComputedStyle(document.documentElement).zoom)||1}});
 }
 function notify(domains){L.bridge.port.emit(domains||['actions']);return read();}
 // Rest keys include the serialized choices. Only the scene prefix is diagnostic.
 function groupLabel(id){
  if(typeof id!=='string'||!id.startsWith('rest:'))return id;
  var end=id.indexOf(':',5);
  return end<0?'rest':id.slice(0,end);
 }
 function select(groupId,offerId){
  var model=read(),group=model&&model.upgrade;
  if(!group||group.id!==groupId||group.completed||group.pending||cleanserPending())return false;
  var skip=offerId==='NONE'&&group.kind==='shop'&&!group.lab;
  if(!skip&&!group.offers.concat(group.purchases||[]).some(function(o){return o.id===offerId;}))return false;
  B.actions.update(groupId,{selected:offerId});
  L.logger.scope('LUNAR.actions').info('COMMAND_RESULT',{action:'select',group:groupLabel(groupId),offer:offerId,accepted:true});return notify(['selection']);
 }
 function finish(destination){
  if(!pending)return;var transaction=pending;pending=null;
  B.actions.update(transaction.group.id,{completed:true,pending:false,receipt:transaction.offer,destination:destination||null});
  L.logger.scope('LUNAR.actions').info('COMMAND_RESULT',{action:'confirm',group:groupLabel(transaction.group.id),phase:'committed'});
  if(transaction.group.kind==='fate')L.bridge.native.call('stgStomachFateRender');
  notify();
  if(transaction.payment)transaction.payment(transaction.offer);
 }
 // STG schedules the effect before first entry or a shop purchase returns.
 // Only its own onDone is terminal, including when no card can be purged.
 var cleanser=null;
 function cleanserPending(auto){
  if(!cleanser)return false;
  if(cleanser.scope!==B.getScope()||cleanser.game!==window._STG||!cleanser.root.isConnected||cleanser.root.closest('.passage-out')){
   cleanser=null;return false;
  }
  // The Lab shop requests a write during purchase. Keep the previous complete
  // save until the receipt closes. Other routes keep their native save points.
  if(auto===true)cleanser.autosave=true;
  return true;
 }
 function beginCleanser(group,root){
  var run=window.stgCacheCleanserRun,log=L.logger.scope('LUNAR.actions');
  var tx=cleanser={root:root,scope:B.getScope(),game:window._STG,autosave:false};
  function restore(){if(window.stgCacheCleanserRun===start)window.stgCacheCleanserRun=run;}
  function start(count,done){
   restore();
   if(cleanser!==tx||!cleanserPending())return;
   return run.call(this,count,function(){
    if(cleanser!==tx||!cleanserPending())return;
    cleanser=null;
    log.info('CLEANSE_FINISHED',{group:group.kind,autosave:tx.autosave});
    if(tx.autosave)window.stgWriteAutosave();
    if(typeof done==='function')done.apply(this,arguments);
    L.bridge.port.emit(['actions']);
   });
  }
  Object.assign(start,run);window.stgCacheCleanserRun=start;
  log.info('CLEANSE_PENDING',{group:group.kind,lab:!!group.lab});
  return function(){restore();if(cleanser===tx)cleanser=null;};
 }
 // STG 0.3000 separates its timed fog and music ramps from the actual
 // heal / post-card exit. Skip only that interlude for mobile RestSite.
 // The original exit still marks the node, selects the destination and
 // passes through the validated one-shot alignment receipt.
 function installRestHandoff(){
  var mist=window.stgRestMistGo;
  if(typeof mist!=='function'||mist._lunarRest)return;
  var handoff=function(onSwap){
   var root=active();
   if(!root||root.id!=='stg-rest-root'||STG_DISPLAY_CONFIG.detectMode()!=='mobile')
    return mist.apply(this,arguments);
   var visit=scene(root);
   if(window._stgRestMistBusy||visit.restCommitted)return;
   visit.restCommitted=true;
   root.querySelectorAll('.rest-opt').forEach(function(button){button.disabled=true;});
   // A playback failure must never strand an already granted card.
   try{if(typeof window.stgSfx==='function')window.stgSfx('rest_sleep');}
   catch(_){L.logger.scope('LUNAR.actions').warn('REST_SOUND_UNAVAILABLE');}
   if(typeof onSwap==='function')onSwap();else window.stgRestHeal(true);
  };
  Object.assign(handoff,mist);handoff._lunarRest=true;window.stgRestMistGo=handoff;
 }
 function install(){
  var go=window.stgGoTo;
  if(typeof go==='function'&&!go._lunarActions){var wrapped=function(destination){
   if(pending&&pending.scope!==B.getScope())pending=null;
   if(STG_DISPLAY_CONFIG.detectMode()==='mobile'){
    if(pending&&active()===pending.root){finish(destination);return;}
    var receiver=this,args=arguments;
    if(L.bridge.cardPanel.deferAlignmentExit(destination,function(){go.apply(receiver,args);}))return;
   }
   return go.apply(this,arguments);
  };Object.assign(wrapped,go);wrapped._lunarActions=true;window.stgGoTo=wrapped;}
 }
 function confirm(groupId){
  var model=read(),group=model&&model.upgrade,root=active();
  if(!model||!model.ready||!group||group.id!==groupId||group.completed||group.pending||group.selected==null)return false;
  var offer=group.selected==='NONE'&&group.kind==='shop'&&!group.lab?{id:'NONE',title:'NONE',price:0}:group.offers.find(function(o){return o.id===group.selected;});
  if(!offer||offer.price>Number(((window._STG||{}).player||{}).data||0))return false;
  if(group.kind==='rest'&&offer.blockedReason){
   L.logger.scope('LUNAR.actions').info('COMMAND_RESULT',{action:'confirm',group:'rest',accepted:false,reason:'worship-held'});
   return false;
  }
  if(group.kind==='rest'){var pick=(window._stgMeditatePicks||[])[offer.nativeIndex],p=(window._STG||{}).player||{};if(!pick||offer.id!==pick.key+':'+offer.nativeIndex||pick.costCur!==offer.requirement.currency||pick.cost!==offer.requirement.required||Number(p[pick.costCur]||0)<pick.cost)return false;B.actions.update(group.id,{pending:true});try{L.bridge.pause.game(function(){window._stgMeditateSelectedIdx=offer.nativeIndex;L.bridge.native.call('stgRestMeditateConfirm');});return notify();}catch(error){B.actions.update(group.id,{pending:false});throw error;}}
  var current=group.kind==='initial'?window._stgBlessingPicks:group.kind==='shop'?window._stgUpgradePicks:typeof window.stgFateBoons==='function'?stgFateBoons():[];
  if(offer.id!=='NONE'&&(!current||!current[offer.nativeIndex]||String(current[offer.nativeIndex].id)!==offer.id))return false;
  if(group.kind==='shop'&&offer.id!=='NONE'&&Number((window._stgUpgradeCosts||[])[offer.nativeIndex]||0)!==offer.price)return false;
  var follows=offer.id==='cache_cleanser'&&(group.kind==='initial'||group.kind==='shop');
  if(follows&&typeof window.stgCacheCleanserRun!=='function')return false;
  install();pending={group:group,offer:offer,root:root,scope:B.getScope()};B.actions.update(group.id,{pending:true});
  var abortCleanser=follows&&beginCleanser(group,root);
  L.logger.scope('LUNAR.actions').info('COMMAND_SENT',{action:'confirm',group:groupLabel(groupId),offer:offer.id});
  try{
   L.bridge.pause.game(function(){
    if(group.kind==='initial'){
     // Selection renders STG's current blessing locks, hints and callbacks.
     // Confirmation alone leaves the pre-selection controls on our retained page.
     L.bridge.native.call('stgSelectBoon',offer.nativeIndex);
     L.bridge.native.call('stgConfirmBoon','lab');
    }
    else if(group.kind==='shop'){
     if(offer.id==='NONE')L.bridge.native.call('stgUpgradeLeave');
     else {
      window._stgUpgradeSelectedIdx=offer.nativeIndex;
      if(offer.price>0)pending.payment=L.bridge.updates.shopPayment();
      L.bridge.native.call('stgUpgradeConfirm');
     }
    }
    else {window._stgFateSelectedIdx=offer.nativeIndex;L.bridge.native.call('stgFateEmbark');}
   });
   if(pending&&group.lab&&window._stgMerlinAtLab&&
      current!==window._stgUpgradePicks&&!(window._stgUpgradePicks||[]).some(function(b){return b.id===offer.id;})){
    var payment=pending.payment;pending=null;
    var purchased=Object.assign({},offer,{purchased:true,affordable:true});
    B.actions.update(group.stockId,{purchases:group.purchases.concat(purchased)});
    B.actions.update(group.id,{pending:false,completed:true,receipt:purchased});
    var lab=scene(root);lab.group=null;
    L.logger.scope('LUNAR.actions').info('COMMAND_RESULT',{action:'confirm',group:group.id,phase:'lab-purchased'});
    // The new stock becomes available after the native picker and receipts.
    var result=notify();
    if(payment)payment(offer);
    return result&&follows?Object.assign({},result,{cardSelectionFollows:true}):result;
   }
   if(pending&&!(current&&current[offer.nativeIndex]&&current[offer.nativeIndex].effectAsync)){pending=null;B.actions.update(group.id,{pending:false});
    if(abortCleanser)abortCleanser();
    L.logger.scope('LUNAR.actions').warn('COMMAND_RESULT',{action:'confirm',group:groupLabel(group.id),phase:'uncommitted'});
    return false;}
  }catch(error){if(abortCleanser)abortCleanser();pending=null;B.actions.update(group.id,{pending:false});L.logger.scope('LUNAR.actions').error('COMMAND_RESULT',error,{action:'confirm',group:groupLabel(groupId)});throw error;}
  return notify();
 }
 function inspect(groupId,offerId){var model=read(),group=model&&model.upgrade;if(!group||group.id!==groupId||group.kind!=='rest'||group.pending)return false;var offer=group.offers.find(function(o){return o.id===offerId;}),pick=offer&&(window._stgMeditatePicks||[])[offer.nativeIndex];if(!pick||offer.id!==pick.key+':'+offer.nativeIndex)return false;logInspect(groupId,offerId);return L.bridge.cards.inspect((window.STG_CARD_TEMPLATES||{})[pick.key]);}
 function logInspect(groupId,offerId){L.logger.scope('LUNAR.actions').info('CARD_INSPECT',{group:groupLabel(groupId),offer:offerId});}
 // The final paragraph and the delayed, single Continue gate are one player
 // intent. STG owns the cutaway, the gate's timing and its actual destination.
 function followCinematicContinue(root,button){
  if(root.id!=='stg-defeat-cine'||!button.matches('button.enc-page-continue')||!root.isConnected)return;
  var panel=root.querySelector('#enc-text-panel'),menu=root.querySelector('#cine-menu'),gate=menu&&menu.querySelector('#cine-coming-soon');
  if(!panel||panel.style.opacity!=='0'||!gate)return;
  var scope=B.getScope(),stop=L.bridge.port.subscribe(function(){
   // A new paragraph cancels the old intent even on the same cinematic root.
   if(scope!==B.getScope()||root!==active()||!root.contains(panel)||!root.contains(menu)||!menu.contains(gate)||
      panel.style.opacity!=='0'||panel.querySelector('button')||STG_DISPLAY_CONFIG.detectMode()!=='mobile'||
      L.recovery&&L.recovery.blocked()){stop();return;}
   if(menu.style.opacity!=='1'||L.assets&&L.assets.locked()||L.bridge.pause.active())return;
   stop();
   var model=read(),id=buttons.get(gate);
   if(model&&model.items.length===1&&model.items[0].id===id)execute(id);
  });
 }
 // An Avery answer returns to an empty topic selector. Follow its own
 // effect-free return in this dispatch, before a blank paragraph can paint.
 // The initial choice to enter that selector and Logic's prose stay intact.
 function followFateReturn(root,scope,game,id){
  if(root!==active()||B.getScope()!==scope||window._STG!==game||window._stgFateCurrent!=='talk')return;
  var tree=window.stgFateDialogue(),text=root.querySelector('#arc-dlg-text');
  if(tree!==window.STG_AVERY_STOMACH_DIALOGUE||!tree.talk||window.stgFateNodeText(tree.talk)!==''||
     !text||text.innerHTML!==''||STG_DISPLAY_CONFIG.detectMode()!=='mobile'||L.bridge.pause.active()||
     L.recovery&&L.recovery.blocked()||L.assets&&L.assets.locked())return;
  // Finish the empty typewriter entry while its original source is connected.
  if(text._twSkipFn&&!L.bridge.story.complete(text.getAttribute('data-lunar-story-id')))return;
  var next=read(),returns=next&&next.ready&&!next.scan&&next.items.filter(function(item){
   var callback=callbacks.get(item.id),option=callback&&callback.root===root&&fateOption(tree.talk,callback.node);
   return option&&option.target==='root'&&!option.effect&&!item.disabled;
  });
  if(!returns||returns.length!==1){
   L.logger.scope('LUNAR.actions').debug('FATE_RETURN_UNAVAILABLE',{id:id});return;
  }
  callbacks.get(returns[0].id).node.click();
  L.logger.scope('LUNAR.actions').info('FATE_RETURN',{id:id,returned:window._stgFateCurrent==='root'});
 }
 function execute(id){
  if(cleanserPending())return false;
  if(/^story-choice-/.test(id))return !ending()&&!document.querySelector('#stg-run-stats,#stg-tease,#stg-demo-end')&&L.bridge.storyChoices.execute(id);
  var model=read(),item=model&&model.items.find(function(v){return v.id===id;}),callback=callbacks.get(id);
  if(model&&model.scan&&!model.scan.resumed){if(id===model.scan.id+':continue')return L.bridge.scan.proceed(model.scan.id);return false;}
  if(model&&model.ready&&item&&!item.disabled&&callback&&callback.root===active()&&callback.alignment){
   return callback.proceed?L.bridge.cardPanel.continueAlignment(callback.alignment):L.bridge.cardPanel.openAlignmentReceipt(callback.alignment);
  }
  if(!model||!model.ready||!item||item.disabled||!callback||callback.root!==active()||!callback.root.isConnected||(!callback.entryRole&&!callback.node.isConnected))return false;
  L.logger.scope('LUNAR.actions').info('COMMAND_SENT',{action:'execute',id:id});
  if(callback.root===ending())L.logger.scope('LUNAR.story').info('ENDING_CONTINUE',{source:callback.root.id});
  var group=model.upgrade;
  // Shop transaction navigation is deferred until the player chooses Leave.
  return L.bridge.pause.game(function(){
   if(callback.entryRole){
    if(!group||group.kind!=='initial'||!group.completed)return false;
    if(callback.entryRole==='embark')return L.bridge.native.call('stgLabConfirmEmbark');
    if(callback.entryRole==='arcExplore')return L.bridge.native.call('stgLabExploreArcBody');
    if(callback.entryRole==='lab')return L.bridge.native.call('stgGoTo',group.destination||'Lab');
    return false;
   }
   if(group&&group.completed&&model.kind==='shop'&&shopExit(callback.node))return L.bridge.native.call('stgGoTo',group.destination||'MapScreen');
   if(group&&group.completed&&group.kind==='fate'&&callback.node.closest('.blessing-actions'))return L.bridge.native.call('stgGoTo',group.destination||'StomachMap');
   try{
    // The mobile panel has already delivered the complete text. Avoid
    // spending a Continue on the hidden desktop paragraph fade.
    if(callback.root.id==='stg-mm-root'&&callback.node.matches('.mm-continue')&&typeof window.stgMMRevealAll==='function')window.stgMMRevealAll();
    var game=window._STG;
    callback.node.click();
    if(item.fateReturn)followFateReturn(callback.root,model.scope,game,id);
    followCinematicContinue(callback.root,callback.node);
    L.logger.scope('LUNAR.actions').info('COMMAND_RESULT',{action:'execute',id:id,phase:'dispatched'});return notify();
   }catch(error){L.logger.scope('LUNAR.actions').error('COMMAND_RESULT',error,{action:'execute',id:id});throw error;}
  });
 }
 L.bridge.actions={cleanserPending:cleanserPending,flags:function(keys){var wanted=new Set(keys||[]),flags=[];callbacks.forEach(function(c,id){if(c.node&&c.node.isConnected&&wanted.has(L.bridge.native.key(c.node)))flags.push({id:id,disabled:!!(c.locked||c.node.disabled)});});return flags;},inspect:inspect,state:function(groupId){return availableGroup(B.actions.group(groupId));},read:read,select:select,confirm:confirm,execute:execute,install:install};
 ['read','select','confirm','execute'].forEach(function(name){L.bridge.interfaces.register('actions.'+name,L.bridge.actions[name]);});
})();
