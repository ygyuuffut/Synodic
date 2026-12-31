/* Exact native Lab notices, map entry alerts and the Holiday Corner letter.
   Bind controls to this invocation. A replacement root or button cannot reuse a command. */
(function(){
 'use strict';
 var L=window.LUNAR,records=new WeakMap(),sequence=0,log=L.logger.scope('LUNAR.lab_notice');
 var sources='body > .lab-overlay, body > #stg-letter.stg-letter-scrim';
 function scene(){return window.SugarCube&&SugarCube.State&&SugarCube.State.passage;}
 function latest(){
  var alert=document.getElementById('stg-confirm-modal');
  if(alert&&records.has(alert))return alert;
  var roots=document.querySelectorAll(sources);return roots[roots.length-1];
 }
 function record(root,kind,explicit){
  var r=records.get(root);
  if(r)return r;
  var mapAlert=kind==='mapAlert',returning=kind==='return';
  // The three return panels have a single continuation, never a Cancel.
  // Only use this shape for their registered native producers.
  if((returning||mapAlert)&&root.querySelectorAll('button').length!==1)return null;
  var cancel=root.querySelector(mapAlert?'#stg-alert-ok':returning?'.lab-overlay-actions button.lab-overlay-btn':
   kind==='letter'?'.stg-letter-x':'.lab-overlay-btn-cancel');
  if(!cancel)return null;
  if(returning&&!root.matches('.lab-overlay.core-annoyed'))return null;
  if(mapAlert&&(!root.matches('#stg-confirm-modal')||root.firstElementChild.children.length!==3))return null;
  if(returning||mapAlert)kind='entry';
  var options=Array.from(root.querySelectorAll('.lab-overlay-actions button.lab-overlay-btn')).filter(function(b){return b!==cancel;});
  if(kind==='embark'&&!root.querySelector('.lab-overlay-btn-primary'))return null;
  // A locked Annex/Lab entry intentionally supplies only the exit button.
  // Keep its entry identity so it uses the same prompt as an open location.
  r={id:'lab-notice-'+(++sequence),scope:L.buffer.getScope(),game:window._STG,scene:scene(),kind:kind,used:false,
    mapAlert:mapAlert,explicit:!!explicit,cancel:cancel,options:options.map(function(button,i){return {key:'option-'+i,button:button};})};
  records.set(root,r);
  log.info('LAB_NOTICE_SOURCE',{id:r.id,scene:r.scene,kind:kind});
  return r;
 }
 function current(){
  if(STG_DISPLAY_CONFIG.detectMode()!=='mobile')return null;
  var root=latest();
  if(!root)return null;
  var r=records.get(root)||(root.matches('.lab-overlay')&&root.querySelector('.lab-overlay-coming')&&record(root,'entry'));
  return r&&!r.used&&r.scope===L.buffer.getScope()&&r.game===window._STG&&r.scene===scene()?{root:root,record:r}:null;
 }
 // Keep native paragraph breaks, emphasis and list boundaries without exporting DOM or HTML.
 function paragraph(node){
  var runs=[];
  function visit(n,style){
   if(n.nodeType===3){runs.push(Object.assign({text:n.data},style));return;}
   if(n.nodeType!==1||n.matches('.stg-rc-boon-icon,.stg-rc-art,.stg-rc-cap-bar'))return;
   if(n.matches('br')){runs.push({text:'\n'});return;}
   var format=Object.assign({},style);
   if(n.matches('strong,b,.stg-rc-minus'))format.bold=true;
   if(n.matches('em,i,.stg-rc-none,.stg-letter-sign'))format.italic=true;
   if(n.style.color)format.color=n.style.color;
   if(n.matches('.stg-rc-gain'))format.role='gain';
   if(n.matches('.stg-rc-lost,.stg-rc-minus'))format.role='loss';
   if(n.matches('.core-annoyed-note,.enc-gilly,.core-merlin')){
    format.italic=true;
    format.role=n.matches('.core-annoyed-note')?'note':n.matches('.enc-gilly')?'gilly':'merlin';
   }
   if(n.matches('.core-n-chaos,.core-n-grace')){
    format.bold=true;format.role=n.matches('.core-n-chaos')?'chaos':'grace';
   }
   if(n.matches('.stg-rc-boon,.stg-rc-card,.stg-rc-cap')){
    runs.push({text:'\n'});
    if(!n.matches('.stg-rc-cap'))format.role=n.matches('.stg-rc-boon')?'upgrade':'card';
   }
   n.childNodes.forEach(function(child){visit(child,format);});
  }
  visit(node,{});
  return runs;
 }
 function disabled(root,b){return !root.contains(b)||b.disabled||!!b.closest('[hidden]');}
 function read(){
  var value=current();if(!value)return null;
  var root=value.root,r=value.record,letter=r.kind==='letter';
  L.bridge.native.suppress(root);
  var title=r.mapAlert?root.firstElementChild.firstElementChild:root.querySelector(letter?'.stg-letter-title':'.lab-overlay-title');
  var subtitle=root.querySelector('.lab-overlay-coming');
  var blocks=r.mapAlert?[title.nextElementSibling]:Array.from(root.querySelectorAll(letter?'.stg-letter-body p':'.lab-overlay-desc,.core-annoyed-note'));
  var options=r.options.map(function(item){
   var b=item.button,tag=b.parentElement&&b.parentElement.querySelector('.gl-soon-tag');
   return {key:item.key,label:b.textContent,disabled:disabled(root,b),note:tag&&tag.textContent||b.getAttribute('data-tip')||''};
  });
  return L.adapter.labNotice(r,{title:title&&title.textContent,subtitle:subtitle&&subtitle.textContent,
   body:blocks.map(function(b){return b.textContent;}).join('\n'),paragraphs:blocks.map(paragraph),options:options,
   closeLabel:letter?r.cancel.getAttribute('aria-label'):r.cancel.textContent,closeDisabled:disabled(root,r.cancel),
   confirmLabel:r.kind==='embark'&&options[0]&&options[0].label,confirmDisabled:r.kind==='embark'&&options[0]&&options[0].disabled});
 }
 function act(id,confirm,key){
  var value=current();
  if(!value||value.record.id!==id)return false;
  var r=value.record,button=r.cancel;
  if(confirm){
   if(r.kind!=='entry'&&r.kind!=='embark')return false;
   var option=r.kind==='embark'&&key===undefined?r.options[0]:r.options.find(function(item){return item.key===key;});
   if(!option)return false;
   button=option.button;
  }
  if(disabled(value.root,button))return false;
  r.used=true;
  log.info(!confirm?'LAB_NOTICE_CLOSE':r.kind==='embark'?'LAB_EMBARK_CONFIRM':'LAB_ENTRY_SELECT',{id:id,kind:r.kind});
  try{return L.bridge.pause.game(function(){button.click();L.bridge.port.emit(['labNotice']);return true;});}
  catch(error){r.used=false;log.error('LAB_NOTICE_COMMAND_FAILED',error,{id:id,confirm:confirm});throw error;}
 }
 function close(id){return act(id,false);}
 function confirm(id,key){return act(id,true,key);}
 function owns(node){
  var root=node&&node.nodeType===1&&node.closest('.lab-overlay,#stg-letter.stg-letter-scrim,#stg-confirm-modal');
  return !!(root&&(records.has(root)||root.matches('.lab-overlay')&&root.querySelector('.lab-overlay-coming')));
 }
 function install(){
  [['stgLabComingSoon','entry'],['stgLabConfirmEmbark','embark'],['stgBoonConfirmEmbark','embark'],
   ['stgGlButtNotice','return'],['stgGlSwallowNotice','return'],['stgLabDeathNotice','return'],['stgShowAlertModal','mapAlert'],
   ['stgLabOpenArcChoice','entry'],['stgRechargeOpen','entry'],['stgLabAnnexNotice','entry'],['stgHolidayLetterOpen','letter']
  ].forEach(function(entry){
   var name=entry[0],original=window[name];
   if(typeof original!=='function'||original._lunarLabNotice)return;
   var wrapped=function(){
    var kind=entry[1],opts=arguments[0];
    // STG's closed paths share the generic alert producer. Never claim
    // ordinary alerts, warning callbacks, saves or error recovery.
    if(kind==='mapAlert'&&(scene()!=='MapScreen'||!opts||opts.title!=='Coming Soon'||!opts.body||
       opts.danger||opts.okLabel||opts.onClose))return original.apply(this,arguments);
    // stgLabDeathNotice consumes _stgCoreFlow before mounting its panel.
    var explicit=kind==='return'&&(name!=='stgLabDeathNotice'||!!(window._stgCoreFlow&&window._stgCoreFlow.deviated));
    var previous=kind==='mapAlert'?document.getElementById('stg-confirm-modal'):latest();
    var result=original.apply(this,arguments),root=kind==='mapAlert'?document.getElementById('stg-confirm-modal'):latest();
    if(root&&root!==previous&&record(root,kind,explicit)&&STG_DISPLAY_CONFIG.detectMode()==='mobile'){
     read();L.bridge.port.emit(['labNotice']);
    }
    return result;
   };
   Object.assign(wrapped,original);wrapped._lunarLabNotice=true;window[name]=wrapped;
  });
 }
 L.bridge.labNotice=Object.freeze({read:read,close:close,confirm:confirm,owns:owns,install:install});
})();
