/* Owned, translation-stable menu ornament. No workspace transit or game refresh. */
(function(){'use strict';var api=LUNAR.api.moonshine,config=api.mainMenu.watermark(),root;
 function ensure(){if(root)return;root=document.createElement('div');root.id='MOONSHINE-main-menu-watermark';root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('translate','yes');root.hidden=true;
  root.dataset.position=config.position;
  var text=document.createElement('span');text.className='MOONSHINE-main-menu-watermark-text';
  text.style.opacity=String(config.opacity);text.style.fontFamily=api.fonts.stack(config.font.name)+', sans-serif';text.style.fontWeight=String(config.font.weight);text.style.setProperty('--ms-watermark-size',config.font.size+'px');
  var brand=/^(SYN)(O)(DIC)( .+)$/.exec(config.text);
  if(brand){
   var accent=document.createElement('span'),version=document.createElement('span');
   accent.className='MOONSHINE-main-menu-watermark-accent';accent.textContent=brand[2];
   version.className='MOONSHINE-main-menu-watermark-version';version.textContent=brand[4];
   text.setAttribute('translate','no');text.append(brand[1],accent,brand[3],version);
  }else text.textContent=config.text;
  root.append(text);document.body.append(root);
 }
 // 001 is independent of the configurable menu ornament and all game screens.
 // A manual top layer keeps later full-screen veils below this noninteractive mark.
 var dev,low,collapse;
 // Top-layer order ignores z-index. Promote only when another panel opens,
 // after its synchronous showPopover() call, without moving focus or the panel.
 function keepAbovePanel(event){
  var panel=event.target;
  if(panel===dev||panel===low||event.newState!=='open'||!panel.matches('dialog,[popover]'))return;
  queueMicrotask(function(){
   if(!panel.matches(':popover-open,dialog[open]'))return;
   [dev,low].forEach(function(mark){
    if(mark&&mark.isConnected&&mark.showPopover){mark.hidePopover();mark.showPopover();}
   });
  });
 }
 function developmentMark(enabled){
  if(!enabled){
   if(dev){if(!low)document.removeEventListener('beforetoggle',keepAbovePanel,true);dev.remove();dev=null;}
   return;
  }
  if(!document.body)return;
  if(!dev){
   dev=document.createElement('div');dev.id='MOONSHINE-dev-watermark';
   dev.setAttribute('data-MOONSHINE-owned','');dev.setAttribute('aria-hidden','true');
   dev.setAttribute('translate','no');dev.append(MOONSHINE_SYMBOLS.outlined('logo_dev'));
   if(dev.showPopover){
    dev.setAttribute('popover','manual');
    document.addEventListener('beforetoggle',keepAbovePanel,true);
   }
  }
  if(!dev.isConnected)document.body.append(dev);
  if(dev.showPopover&&!dev.matches(':popover-open'))dev.showPopover();
  var v=api.display.viewport(),zoom=String(1/v.scale),offset=v.offsetTop+'px';
  if(dev.style.zoom!==zoom)dev.style.zoom=zoom;
  if(dev.style.getPropertyValue('--ms-dev-offset')!==offset)dev.style.setProperty('--ms-dev-offset',offset);
 }
 // 020 uses the same independent top layer as the development mark.
 function powerMark(active){
  if(!active&&!low)return;
  if(!low){
   low=document.createElement('div');low.id='MOONSHINE-low-power';
   low.setAttribute('data-MOONSHINE-owned','');low.setAttribute('translate','no');
   low.setAttribute('role','img');low.setAttribute('aria-label','Low power');
   low.append(MOONSHINE_SYMBOLS.outlined('power_low'));
   if(low.showPopover){
    low.setAttribute('popover','manual');
    document.addEventListener('beforetoggle',keepAbovePanel,true);
   }
   document.body.append(low);
   if(low.showPopover)low.showPopover();
  }
  var v=api.display.viewport();low.style.zoom=String(1/v.scale);
  low.style.setProperty('--ms-dev-offset',v.offsetTop+'px');
  if(low._active===active)return;
  low._active=active;
  if(low._fade)low._fade.cancel();
  var mark=low;
  mark._fade=MOONSHINE_ANIMATION.fade([mark],active?0:1,active?1:0,180);
  mark._fade.finished.then(function(){
   if(active||low!==mark||mark._active)return;
   mark.remove();low=null;
   if(!dev)document.removeEventListener('beforetoggle',keepAbovePanel,true);
  });
 }
 // The original page remains the command owner. Its text and scene timing
 // survive without the PC side strobes, random glyphs and flashing battery.
 function endPage(page){
  if(collapse&&(!page||collapse._page!==page.id)){
   collapse.close();collapse.remove();collapse=null;
  }
  if(!page)return;
  if(!collapse){
   var box=collapse=document.createElement('dialog');box.id='MOONSHINE-power-end';box._page=page.id;
   box.setAttribute('data-MOONSHINE-owned','');box.setAttribute('translate','yes');
   box.setAttribute('aria-labelledby','MOONSHINE-power-heading');
   box.addEventListener('cancel',function(e){e.preventDefault();});
   box.className='MOONSHINE-prompt-host';
   var panel=document.createElement('section'),title=document.createElement('h2'),
       body=document.createElement('div'),footer=document.createElement('footer');
   panel.className='MOONSHINE-prompt-panel';title.className='MOONSHINE-prompt-title';
   body.className='MOONSHINE-prompt-body';footer.className='MOONSHINE-prompt-actions';
   title.id='MOONSHINE-power-heading';title.textContent=page.title.replace(/^POWER\b/,'Power');
   body.tabIndex=0;
   page.lines.forEach(function(text,i){
    var p=document.createElement('p');p.textContent=text;p.style.animationDelay=(2.2+i*2.4)+'s';body.append(p);
   });
   var next=document.createElement('button');next.type='button';next.textContent=page.action;
   MOONSHINE_COMPONENTS.button(next,{size:'regular',style:'solid',tone:'danger',appearance:'panel'});
   next.setAttribute('aria-label','Continue');
   footer.style.animationDelay=(2.2+page.lines.length*2.4)+'s';
   next.addEventListener('click',function(){api.chrome.batteryContinue(page.id);});
   footer.append(next);panel.append(title,body,footer);box.append(panel);document.body.append(box);box.showModal();
   var fade=MOONSHINE_ANIMATION.fade([panel],0,1,180);
   fade.finished.then(fade.cancel);
   api.logger.scope('MOONSHINE.profile').info('BATTERY_COLLAPSE_OPEN',{id:page.id});
  }
  var v=api.display.viewport();collapse.style.zoom=String(1/v.scale);
  collapse.style.width=v.width+'px';collapse.style.height=v.height+'px';collapse.style.top=v.offsetTop+'px';
 }
 function battery(state){
  if(!document.body)return;
  if(api.mode()!=='mobile'){endPage(null);powerMark(false);return;}
  state=state||api.chrome.presentation();
  endPage(state.batteryPage);
  powerMark(!!state.batteryPage||state.mode!=='OUTSIDE'&&state.sceneId!=='MarionTest'&&Number.isFinite(state.power)&&state.power<=20);
 }
 api.chrome.subscribe(battery);
 api.updates.subscribeStatistics(function(batch){
  if(batch.reset||batch.changes.some(function(c){return c.kind==='power';}))battery();
 });
 api.development.subscribe(developmentMark);
 function refresh(){if(!document.body)return;developmentMark(api.development.enabled());battery();if(api.mode()!=='mobile'||!config.text){if(root)root.hidden=true;return;}
  ensure();var model=api.mainMenu.read();if(root.hidden===model.mainMenu)root.hidden=!model.mainMenu;
  if(!model.mainMenu)return;var v=model.viewport,values={zoom:String(1/v.scale),width:v.width+'px',height:v.height+'px',top:v.offsetTop+'px'};
  Object.keys(values).forEach(function(k){if(root.style[k]!==values[k])root.style[k]=values[k];});
 }
 window.MOONSHINE_MAIN_MENU_WATERMARK=Object.freeze({refresh:refresh});
})();
