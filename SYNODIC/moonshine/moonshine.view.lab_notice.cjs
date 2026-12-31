/* Owned Lab prompts and Holiday Corner reading panel. All actions are source-bound. */
(function(){
 'use strict';
 var api=LUNAR.api.moonshine,C=MOONSHINE_ACTION_COMPONENTS,view=null,model=null,opener=null,log=api.logger.scope('MOONSHINE.lab_notice');
 function destroy(){
  if(!view)return;
  var guard=window.MOONSHINE_ROOT_GUARD;
  if(api.mode()!=='mobile'||!guard||!guard.retain(view.root))view.root.remove();
  api.timing.release('labNotice');view=null;model=null;
  if(opener&&opener.isConnected)opener.focus({preventScroll:true});
  opener=null;
 }
 function activate(key){
  if(!model)return;
  var id=model.id;
  log.info(key?'LAB_ENTRY_PRESS':'LAB_NOTICE_DISMISS',{id:id,kind:model.kind});
  if(key?api.labNotice.confirm(id,key):api.labNotice.close(id)){
   if(model&&model.id===id)destroy();
  }else refresh();
 }
 function geometry(){
  if(!view)return;
  var v=api.display.viewport();
  view.root.style.zoom=String(1/v.scale);view.root.style.width=v.width+'px';
  view.root.style.height=v.height+'px';view.root.style.top=v.offsetTop+'px';
 }
 function state(next){
  view.button.disabled=next.closeDisabled;
  next.options.forEach(function(item,i){view.choices[i].disabled=item.disabled;});
 }
 function entryText(text){
  return text.replace(/[\p{Extended_Pictographic}\p{Emoji_Modifier}\uFE0E\uFE0F\u200D]/gu,'');
 }
 function writeCopy(body,next,entry){
  if(next.subtitle)body.append(C.element('h2','lab-notice-subtitle',next.subtitle));
  next.paragraphs.forEach(function(block){
   var p=C.element('p','lab-notice-paragraph');
   block.forEach(function(run){
    var text=entry?entryText(run.text):run.text;
    if(!p.hasChildNodes())text=text.trimStart();
    if(!text)return;
    var part=document.createElement(run.bold?'strong':run.italic?'em':'span');
    if(run.color)part.style.color=run.color;
    if(run.role)part.dataset.msEntryRole=run.role;
    part.textContent=text;p.append(part);
   });
   body.append(p);
  });
 }
 function keydown(e){
  if(!view||e.currentTarget!==view.root)return;
  if(e.key==='Escape'){e.preventDefault();if(!model.requiresButton)activate();return;}
  if(e.key!=='Tab')return;
  var buttons=view.choices.concat(view.button).filter(function(b){return !b.disabled;});
  if(!buttons.length)return;
  e.preventDefault();
  var i=buttons.indexOf(document.activeElement);
  buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();
 }
 function refresh(){
  var next=api.mode()==='mobile'?api.labNotice.read():null;
  if(!next){destroy();return;}
  if(view&&model.id===next.id){model=next;state(next);geometry();return;}
  destroy();model=next;opener=document.activeElement;
  var root=C.element('div','lab-notice'),panel=C.element('section','lab-notice-panel'),
      title=C.element('h1','lab-notice-title',next.title),body=C.element('div','lab-notice-body'),
      actions=C.element('div','lab-notice-actions'),button=C.button(next.closeLabel,'lab-notice-close'),
      entry=next.kind==='entry'||next.options.length>0,letter=next.kind==='letter';
  root.id='MOONSHINE-lab-notice';root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('translate','yes');
  title.id='MOONSHINE-lab-notice-title';panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby',title.id);
  if(letter){
   root.classList.add('MOONSHINE-reading-overlay');
   panel.classList.add('MOONSHINE-reading-panel','MOONSHINE-reading-layout');
   var header=C.element('header','reading-header');
   title.classList.add('MOONSHINE-reading-title');header.append(title);
   body.classList.add('MOONSHINE-reading-copy');
   actions.classList.add('MOONSHINE-reading-actions');
   panel.append(header,body,actions);
  }else{
   root.classList.add('MOONSHINE-prompt-host');
   if(entry)root.classList.add('MOONSHINE-entry');
   panel.classList.add('MOONSHINE-prompt-panel');
   title.classList.add('MOONSHINE-prompt-title');
   body.classList.add('MOONSHINE-prompt-body');
   actions.classList.add('MOONSHINE-prompt-actions');
   panel.append(title,body,actions);
  }
  writeCopy(body,next,entry);
  var choices=next.options.map(function(item){
   var label=entryText(item.label).trim();
   var choice=C.button(label,'lab-notice-confirm');
   MOONSHINE_COMPONENTS.button(choice,{size:'regular',style:'translucent',appearance:'panel'});
   if(item.note){
    choice.title=item.note;
    body.append(C.element('p','lab-notice-paragraph',label+' — '+item.note));
   }
   choice.addEventListener('click',function(){if(view&&view.root===root)activate(item.key);});
   actions.append(choice);return choice;
  });
  MOONSHINE_COMPONENTS.button(button,{size:'regular',style:entry||letter?'translucent':'solid',appearance:'panel'});
  actions.append(button);root.append(panel);
  view={root:root,button:button,choices:choices};state(next);
  root.addEventListener('click',function(e){
   if(!view||view.root!==root)return;
   if(button.contains(e.target)||e.target===root&&!model.requiresButton)activate();
   else if(model.requiresButton&&!root.contains(document.activeElement))button.focus({preventScroll:true});
  });
  root.addEventListener('keydown',keydown);
  document.body.append(root);
  if(typeof root.showPopover==='function'){root.popover='manual';root.showPopover();}
  api.timing.acquire('labNotice');geometry();button.focus({preventScroll:true});api.fonts.load('ui');
  log.info('LAB_NOTICE_OPEN',{id:next.id,kind:next.kind});
 }
 window.MOONSHINE_LAB_NOTICE=Object.freeze({refresh:refresh,geometry:geometry,destroy:destroy});
})();
