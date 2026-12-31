/* 003 and 043 share a modal frame. These local views never dispatch a game action. */
(function(){
  'use strict';
  var api=LUNAR.api.moonshine,log=api.logger.scope('MOONSHINE.home'),view;
  function geometry(){
    if(!view)return;
    var size=api.display.viewport(),s=view.root.style;
    s.zoom=String(1/(size.scale||1));
    s.width=size.width+'px';s.height=size.height+'px';s.top=(size.offsetTop||0)+'px';
  }
  function destroy(){
    if(!view)return;
    var old=view;view=null;
    window.removeEventListener('pagehide',destroy);
    if(old.release)old.release();
    if(old.motion)old.motion.cancel();
    if(old.root.open)old.root.close();
    old.root.remove();
    api.timing.release('menu-info');
    if(old.opener.isConnected)old.opener.focus({preventScroll:true});
    log.debug('MENU_INFO_CLOSE',{kind:old.kind});
  }
  function refresh(){
    if(!view)return;
    if(!view.root.isConnected||!view.opener.isConnected||view.opener.closest('[hidden]'))destroy();
    else geometry();
  }
  function open(kind,opener,title,fill,onClosed){
    if(view||!opener||!opener.isConnected)return false;
    var root=document.createElement('dialog'),panel=document.createElement('section');
    root.id='MOONSHINE-menu-info';root.dataset.info=kind;
    root.setAttribute('aria-label',title);root.setAttribute('aria-modal','true');
    panel.className='MOONSHINE-info-panel';
    var footer=document.createElement('footer'),close=document.createElement('button');
    footer.className='MOONSHINE-info-footer';close.type='button';close.textContent='Close';
    MOONSHINE_COMPONENTS.button(close,{size:'regular',style:'translucent',appearance:'panel'});
    var release=fill(panel);
    footer.append(close);panel.append(footer);root.append(panel);
    var current=view={kind:kind,opener:opener,root:root,release:release};
    function dismiss(){
      if(current!==view||current.closing)return;
      current.closing=true;
      current.motion.cancel();
      current.motion=MOONSHINE_ANIMATION.overlay(root,panel,false);
      current.motion.finished.then(function(){
        if(view!==current)return;
        destroy();
        // Only an intentional dismissal resumes a deferred home action.
        // Source retirement, recovery, mode change and pagehide never resume it.
        if(onClosed&&opener.isConnected&&!opener.closest('[hidden]')&&api.mode()==='mobile')onClosed();
      });
    }
    root.addEventListener('cancel',function(e){e.preventDefault();dismiss();});
    root.addEventListener('close',function(){if(view===current)destroy();});
    root.addEventListener('keydown',function(e){
      if(e.key==='Escape'){e.preventDefault();dismiss();}
      e.stopPropagation();
    });
    root.addEventListener('click',function(e){e.stopPropagation();});
    close.addEventListener('click',dismiss);
    window.addEventListener('pagehide',destroy);
    MOONSHINE_RUNTIME.root().append(root);
    geometry();root.showModal();
    api.timing.acquire('menu-info');
    current.motion=MOONSHINE_ANIMATION.overlay(root,panel,true);
    current.motion.finished.then(function(){if(view===current&&!current.closing)current.motion.cancel();});
    log.info('MENU_INFO_OPEN',{kind:kind});
    return true;
  }
  api.recovery.subscribe(function(state){if(state.phase==='RECOVERY_ACTIVE')destroy();});
  window.MOONSHINE_MENU_INFO=Object.freeze({open:open,refresh:refresh,destroy:destroy});
})();
