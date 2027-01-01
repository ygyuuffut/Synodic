/* 014 emergency presentation. Independent of the ordinary scene and media lifecycle. */
(function(){'use strict';
 var api=LUNAR.api.moonshine,recovery=api.recovery,root=null,blocked=false;
 var reload=null,reloadStyle=null,reloadMotion=null,log=api.logger.scope('MOONSHINE.dialogs');
 function node(tag,text,cls){
  var el=document.createElement(tag);
  if(text)el.textContent=text;
  if(cls)el.className='MOONSHINE-recovery-'+cls;
  return el;
 }
 function geometry(){
  var active=root||reload;
  if(!active)return;
  try{
   var v=api.display.viewport();
   active.style.zoom=String(1/(v.scale||1));active.style.width=v.width+'px';
   active.style.height=v.height+'px';active.style.top=(v.offsetTop||0)+'px';
  }catch(_){}
 }
 // Keep the shared 018 skin even if the component registry did not finish booting.
 function button(label,cls,style){
  var b=node('button',label,cls);b.type='button';
  if(window.MOONSHINE_COMPONENTS&&typeof MOONSHINE_COMPONENTS.button==='function'){
   MOONSHINE_COMPONENTS.button(b,{style:style,size:'regular',appearance:'panel',tone:'danger'});
  }else{
   Object.assign(b.dataset,{msButton:style,msButtonSize:'regular',msButtonShape:'pill',msButtonAppearance:'panel',msButtonTone:'danger'});
   if(/[gjpqy]/.test(label))b.dataset.msDescent='';
  }
  return b;
 }
 // 014 Post Reload Recovery uses the same warning and a single explicit
 // acknowledgement for both editions. LUNAR has already selected Menu.
 function closeReload(){
  if(!reload)return;
  var box=reload;reload=null;
  if(reloadMotion){reloadMotion.cancel();reloadMotion=null;}
  box.close();box.remove();
  if(reloadStyle){reloadStyle.remove();reloadStyle=null;}
  api.timing.release('reload-recovery');
 }
 function showReload(){
  if(reload||blocked||!api.saves.awaitingReload()||api.assets.locked())return;
  var box=reload=node('dialog'),panel=node('div'),title=node('div','Synodic Recovery');
  var copy=node('div'),actions=node('div'),ok=button('OK','ok','solid');
  box.id='MOONSHINE-reload-recovery';box.className='MOONSHINE-prompt-host';
  box.setAttribute('data-MOONSHINE-owned','');box.setAttribute('translate','yes');
  box.setAttribute('role','alertdialog');box.setAttribute('aria-modal','true');
  panel.className='MOONSHINE-prompt-panel';
  title.className='MOONSHINE-prompt-title';title.id=box.id+'-title';
  copy.className='MOONSHINE-prompt-body';copy.id=box.id+'-copy';copy.tabIndex=0;
  box.setAttribute('aria-labelledby',title.id);box.setAttribute('aria-describedby',copy.id);
  copy.textContent='It appears that you have refreshed the STG while playing.\n\n'+
   'Due to lack of recovery method in the original game, and preventing save corruptions. Synodic will transfer you back to main menu';
  actions.className='MOONSHINE-prompt-actions';ok.autofocus=true;
  ok.addEventListener('click',function(){
   if(reload!==box||ok.disabled)return;
   log.info('RELOAD_RECOVERY_OK_PRESS');
   if(api.saves.acknowledgeReload()!==true)return;
   ok.disabled=true;
   reloadMotion.cancel();
   reloadMotion=MOONSHINE_ANIMATION.fade([box],1,0,120);
   reloadMotion.finished.then(function(){if(reload===box)closeReload();});
  });
  box.addEventListener('cancel',function(e){e.preventDefault();});
  box.addEventListener('click',function(e){e.stopPropagation();});
  actions.append(ok);panel.append(title,copy,actions);box.append(panel);
  // Desktop has no mobile runtime stylesheet. Keep the existing 018 button
  // rules available for exactly this dialog's lifetime.
  if(!document.getElementById('MOONSHINE-runtime-style')){
   reloadStyle=node('style',window.MOONSHINE_LAYOUT_CSS);
   reloadStyle.id='MOONSHINE-reload-style';reloadStyle.setAttribute('data-MOONSHINE-owned','');
   document.head.append(reloadStyle);
  }
  document.body.append(box);geometry();box.showModal();
  api.timing.acquire('reload-recovery');
  reloadMotion=MOONSHINE_ANIMATION.fade([box],0,1,160);
  log.info('RELOAD_RECOVERY_OPEN',{mode:api.mode()});
 }
 function mount(value){
  var panel;
  try{panel=node('article',null,'panel');}catch(_){panel=node('div',null,'panel');}
  var title=node('h1','Fatal Warning - Synodic Recovery'),intro=node('div',null,'intro');
  title.id='MOONSHINE-recovery-title';
  intro.append(node('p','The STG has encountered an unrecoverable Exception and the game process is thereby terminated.'),
   node('p','What you could do:'),node('p','Export Error Log\nRestart the Game\nSubmit Report on Github'));
  var bar=node('div',null,'bar'),report=node('a',null,'report');
  report.href='https://github.com/ygyuuffut/Theia-Synodic-Issues/issues';
  report.target='_blank';report.rel='noopener noreferrer';
  try{report.append(MOONSHINE_COMBAT_SYMBOLS.guide('flag'));}catch(_){}
  report.append('Report');bar.append(node('span','Detected Exceptions'),report);
  var message=node('pre',value.displayMessage,'error');
  message.setAttribute('translate','no');message.tabIndex=0;
  var footer=node('footer'),notice=node('div',null,'notice');
  notice.setAttribute('role','status');
  var download=button('Export Log','export','translucent'),restart=button('Restart','restart','solid');
  download.disabled=!value.crashSnapshotAvailable;
  download.addEventListener('click',async function(){
   try{
    var file=await recovery.exportCrash();if(!file.available)throw Error('Crash snapshot unavailable');
    var url=URL.createObjectURL(new Blob([file.text],{type:'text/plain;charset=utf-8'})),a=node('a');
    a.href=url;a.download=file.filename;root.append(a);
    try{a.click();}finally{a.remove();api.timing.ui(function(){setTimeout(function(){URL.revokeObjectURL(url);},1000);});}
    notice.textContent='';
   }catch(error){recovery.exportFailed(error);notice.textContent='Unable to export the crash log.';}
  });
  restart.addEventListener('click',function(){
   if(!recovery.restart())notice.textContent='Restart failed. Export the log and reopen the game in a new tab.';
  });
  footer.append(download,restart);panel.append(title,intro,bar,message,notice,footer);
  root=node('section',null,'scrim');root.id='MOONSHINE-recovery';
  root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('role','alertdialog');
  root.setAttribute('aria-modal','true');root.setAttribute('aria-labelledby',title.id);
  root.addEventListener('keydown',function(e){
   if(e.key==='Escape'){e.preventDefault();e.stopPropagation();}
   if(e.key!=='Tab')return;
   if(e.shiftKey&&document.activeElement===report){e.preventDefault();restart.focus();}
   else if(!e.shiftKey&&document.activeElement===restart){e.preventDefault();report.focus();}
  });
  // Boot and transition masks may still hide every ordinary body child.
  root.style.setProperty('visibility','visible','important');
  root.style.setProperty('pointer-events','auto','important');
  root.append(panel);document.body.append(root);
  if(root.showPopover){
   try{root.setAttribute('popover','manual');root.showPopover();}
   catch(_){root.removeAttribute('popover');}
  }
  geometry();restart.focus({preventScroll:true});
 }
 function suspend(value){
  blocked=value.phase!=='NORMAL';
  if(blocked)closeReload();
  if(value.phase!=='RECOVERY_ACTIVE'||root||!document.body)return;
  var owned=document.getElementById('MOONSHINE-root');if(owned)owned.inert=true;
  try{mount(value);}catch(_){
   // A failure in shared controls must not strand the user behind loading.
   if(root)root.remove();
   root=node('section');root.id='MOONSHINE-recovery';
   root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('role','alertdialog');
   root.style.setProperty('visibility','visible','important');
   root.style.setProperty('pointer-events','auto','important');
   var fallback=node('div'),error=node('pre',value.displayMessage,'error'),retry=node('button','Restart','restart');
   error.setAttribute('translate','no');error.style.maxHeight='60dvh';
   retry.addEventListener('click',recovery.restart);
   fallback.append(node('h1','Fatal Warning - Synodic Recovery'),error,retry);
   root.append(fallback);document.body.append(root);geometry();
   if(root.showPopover){root.setAttribute('popover','manual');try{root.showPopover();}catch(_){root.removeAttribute('popover');}}
   retry.focus();
  }
 }
 ['click','pointerdown','pointerup','keydown','input','change','submit'].forEach(function(type){
  window.addEventListener(type,function(event){
   if(reload){
    // A projected fullscreen question may still be below this dialog.
    // Keep its global keyboard shortcuts and the first-run relay dormant.
    if(!reload.contains(event.target)){event.preventDefault();event.stopImmediatePropagation();}
    else if(type==='keydown'){
     event.stopImmediatePropagation();
     if(event.key==='Tab')reload.dataset.keyboard='';
     if(event.key==='Escape'||event.repeat&&(event.key==='Enter'||event.key===' '))event.preventDefault();
    }
    return;
   }
   if(!blocked||root&&root.contains(event.target))return;
   event.preventDefault();event.stopImmediatePropagation();
  },true);
 });
 window.addEventListener('resize',geometry);
 if(window.visualViewport){
  visualViewport.addEventListener('resize',geometry);
  visualViewport.addEventListener('scroll',geometry);
 }
 api.subscribe(showReload);
 api.assets.subscribe(showReload);
 recovery.subscribe(suspend);suspend(recovery.status());
 if(!document.body)document.addEventListener('DOMContentLoaded',function(){suspend(recovery.status());});
})();
