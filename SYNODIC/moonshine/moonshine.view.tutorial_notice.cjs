/* 014. A first departure may pause at the guide. STG still owns the original
   menu command, its confirmations and the choice of save slot. */
(function(){
  'use strict';
  var api=LUNAR.api.moonshine,log=api.logger.scope('MOONSHINE.home');
  var key='synodic_tutorial_notice_seen_v1',seen=false,view=null;

  function acknowledged(){
    if(!seen)try{seen=api.storage.getItem(key)==='1';}catch(_){}
    return seen;
  }
  function remember(){
    seen=true;
    try{api.storage.setItem(key,'1');}
    catch(_){log.warn('TUTORIAL_NOTICE_SESSION_ONLY');}
  }
  function available(request){
    var el=request.opener;
    return api.mode()==='mobile'&&el.isConnected&&!el.closest('[disabled],[hidden],[inert]')&&
      el.dataset.msKey===request.id&&el.dataset.lunarSourceKey===request.source&&
      el.dataset.stgMobileMenuRole===request.role&&api.mainMenu.read().mainMenu;
  }
  function destroy(){
    if(!view)return;
    var old=view;view=null;
    window.removeEventListener('pagehide',destroy);
    if(old.motion)old.motion.cancel();
    if(old.root.open)old.root.close();
    old.root.remove();
    api.timing.release('tutorial-notice');
  }
  function refresh(){
    if(!view)return;
    if(!view.root.isConnected||!available(view))return destroy();
    var rect=api.display.viewport(),style=view.root.style;
    style.zoom=String(1/(rect.scale||1));
    style.width=rect.width+'px';style.height=rect.height+'px';style.top=(rect.offsetTop||0)+'px';
  }
  function decide(request,guide){
    if(request!==view||request.closing)return;
    request.closing=true;
    remember();
    log.info('TUTORIAL_NOTICE_CHOICE',{action:request.role,guide:guide});
    request.motion.cancel();
    request.motion=MOONSHINE_ANIMATION.fade([request.root],1,0,120);
    request.motion.finished.then(function(){
      if(request!==view)return;
      destroy();
      if(!available(request))return;
      var resumed=false;
      function resume(){
        if(resumed||!available(request))return;
        resumed=true;
        log.debug('TUTORIAL_NOTICE_RESUME',{action:request.role});
        // Re-enter the existing MOONSHINE input relay with the same visible
        // control. Do not recreate the native operation or select a slot here.
        request.opener.click();
      }
      if(guide)MOONSHINE_TUTORIAL.open(request.opener,resume);
      else resume();
    });
  }
  function show(request){
    var root=document.createElement('dialog'),panel=document.createElement('div');
    root.id='MOONSHINE-tutorial-notice';root.className='MOONSHINE-prompt-host';
    root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby',root.id+'-title');
    root.setAttribute('aria-describedby',root.id+'-copy');
    panel.className='MOONSHINE-prompt-panel';
    var title=document.createElement('div'),copy=document.createElement('div'),note=document.createElement('em');
    title.className='MOONSHINE-prompt-title';title.id=root.id+'-title';
    title.textContent='First-time Synodic User Notice';
    copy.className='MOONSHINE-prompt-body';copy.id=root.id+'-copy';
    note.textContent='(You can always revisit it in-game)';
    copy.append('It appears that this is your first time using Synodic, would you like to see the basics on',
      document.createElement('br'),document.createElement('br'),'Navigating STG with Synodic?',
      document.createElement('br'),document.createElement('br'),note);
    var actions=document.createElement('div');
    actions.className='MOONSHINE-prompt-actions';
    ['Later','Yes'].forEach(function(label){
      var button=document.createElement('button'),guide=label==='Yes';
      button.type='button';button.textContent=label;
      button.dataset.tutorialChoice=label.toLowerCase();
      MOONSHINE_COMPONENTS.button(button,{size:'regular',style:guide?'solid':'translucent',appearance:'panel'});
      button.addEventListener('click',function(){decide(request,guide);});
      actions.append(button);
    });
    panel.append(title,copy,actions);root.append(panel);
    // No implicit departure from the backdrop, system Back, or held key.
    root.addEventListener('cancel',function(e){e.preventDefault();});
    root.addEventListener('keydown',function(e){
      e.stopPropagation();
      if(e.key==='Escape'||e.repeat&&(e.key==='Enter'||e.key===' '))e.preventDefault();
    });
    root.addEventListener('click',function(e){e.stopPropagation();});
    root.addEventListener('close',function(){if(view===request)destroy();});
    request.root=root;view=request;
    MOONSHINE_RUNTIME.root().append(root);
    refresh();
    if(view!==request)return;
    root.showModal();
    window.addEventListener('pagehide',destroy);
    api.timing.acquire('tutorial-notice');
    request.motion=MOONSHINE_ANIMATION.fade([root],0,1,160);
    log.info('TUTORIAL_NOTICE_OPEN',{action:request.role});
  }

  // Installed before the projected-control relay. Pointer and keyboard
  // activation both produce one click. Restrict this gate to the 001 menu.
  window.addEventListener('click',function(e){
    if(seen&&!view)return;
    var opener=e.target instanceof Element&&e.target.closest('#MOONSHINE-stg-menu-root button[data-stg-mobile-menu-role]');
    if(!opener||!['start','continue','new-run','load'].includes(opener.dataset.stgMobileMenuRole))return;
    if(view){e.preventDefault();e.stopImmediatePropagation();return;}
    if(!opener.parentNode.querySelector('[data-synodic-links]')||acknowledged())return;
    var request={opener:opener,role:opener.dataset.stgMobileMenuRole,id:opener.dataset.msKey,source:opener.dataset.lunarSourceKey};
    if(!available(request))return;
    e.preventDefault();e.stopImmediatePropagation();
    show(request);
  },true);
  api.recovery.subscribe(function(state){if(state.phase==='RECOVERY_ACTIVE')destroy();});
  window.MOONSHINE_TUTORIAL_NOTICE=Object.freeze({refresh:refresh,destroy:destroy});
})();
