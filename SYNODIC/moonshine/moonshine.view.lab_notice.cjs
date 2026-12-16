/* Owned Lab notices and Embark confirmation; native commands stay behind API. */
(function(){'use strict';var api=LUNAR.api.moonshine,C=MOONSHINE_ACTION_COMPONENTS,view=null,model=null,opener=null,log=api.logger.scope('MOONSHINE.lab_notice');
 function destroy(){if(!view)return;view.root.remove();api.timing.release('labNotice');view=null;model=null;if(opener&&opener.isConnected)opener.focus({preventScroll:true});opener=null;}
 function close(){if(model&&api.labNotice.close(model.id))destroy();}
 function confirm(){if(model&&api.labNotice.confirm(model.id))destroy();}
 function geometry(){if(!view)return;var v=api.display.viewport();view.root.style.zoom=String(1/v.scale);view.root.style.width=v.width+'px';view.root.style.height=v.height+'px';view.root.style.top=v.offsetTop+'px';}
 function state(next){view.button.disabled=next.closeDisabled;if(view.confirm)view.confirm.disabled=next.confirmDisabled;}
 function refresh(){var next=api.mode()==='mobile'?api.labNotice.read():null;if(!next){destroy();return;}if(view&&model.id===next.id){model=next;state(next);geometry();return;}destroy();model=next;opener=document.activeElement;var root=C.element('div','lab-notice'),panel=C.element('section','lab-notice-panel'),title=C.element('h1','lab-notice-title',next.title),body=C.element('div','lab-notice-body',next.body),actions=C.element('div','lab-notice-actions'),button=C.button(next.closeLabel,'lab-notice-close'),accept=null;root.id='MOONSHINE-lab-notice';root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('translate','yes');title.id='MOONSHINE-lab-notice-title';panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('aria-labelledby',title.id);
  root.classList.add('MOONSHINE-prompt-host');
  panel.classList.add('MOONSHINE-prompt-panel');
  title.classList.add('MOONSHINE-prompt-title');
  body.classList.add('MOONSHINE-prompt-body');
  actions.classList.add('MOONSHINE-prompt-actions');
  if(next.subtitle)body.prepend(C.element('h2','lab-notice-subtitle',next.subtitle));
  MOONSHINE_COMPONENTS.button(button,{size:'regular',style:next.confirmLabel?'translucent':'solid',appearance:'panel'});
  actions.append(button);
  if(next.confirmLabel){
    accept=C.button(next.confirmLabel.replace(/\s*▶\s*$/,''),'lab-notice-confirm');
    MOONSHINE_COMPONENTS.button(accept,{size:'regular',style:'solid',appearance:'panel'});
    button.classList.add('MOONSHINE-lab-notice-cancel');
    actions.append(accept);
  }
  panel.append(title,body,actions);
  root.append(panel);view={root:root,button:button,confirm:accept};state(next);root.addEventListener('click',function(e){if(e.target===root||button.contains(e.target))close();else if(accept&&accept.contains(e.target))confirm();});root.addEventListener('keydown',function(e){if(e.key==='Escape'){e.preventDefault();close();}else if(e.key==='Tab'){var buttons=[button,accept].filter(function(b){return b&&!b.disabled;});if(!buttons.length)return;e.preventDefault();var i=buttons.indexOf(document.activeElement);buttons[(i+(e.shiftKey?-1:1)+buttons.length)%buttons.length].focus();}});document.body.append(root);if(typeof root.showPopover==='function'){root.popover='manual';root.showPopover();}api.timing.acquire('labNotice');geometry();button.focus({preventScroll:true});api.fonts.load('ui');log.info('LAB_NOTICE_OPEN',{id:next.id,kind:next.kind});}
 window.MOONSHINE_LAB_NOTICE=Object.freeze({refresh:refresh,geometry:geometry,destroy:destroy});
})();
