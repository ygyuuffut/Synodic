/* Location window parts; stable labels and keyed rows patch independently. */
(function(){'use strict';
 function element(tag,name,text){var el=document.createElement(tag);el.className='MOONSHINE-location-'+name;if(text!=null)el.textContent=text;return el;}
 function text(el,value){var next=String(value==null?'':value);if(el._source===next)return;el._source=next;el.textContent=next;}
 function number(name){var cell=element('span','number-cell'),value=element('span','number');cell.dataset.field=name;cell.setAttribute('translate','no');cell.append(value);return {cell:cell,value:value};}
 function setNumber(field,value){var next=String(value);if(field.source===next)return;field.source=next;text(field.value,next);field.value.style.setProperty('--digits',Math.max(1,next.length));}
 function badge(tag,field,icon){var badge=element(tag,'badge'),data=number(field);badge.append(MOONSHINE_SYMBOLS.outlined(icon),data.cell);return {badge:badge,cell:data};}
 function giantess(value){var card=element('section','giantess'),identity=element('div','identity'),frame=element('div','portrait-frame'),portrait=element('img','portrait'),labels=element('div','labels'),name=element('span','name'),subtitle=element('span','subtitle'),stats=element('div','stats');
  var hp=badge('div','hp','save_hp'),affinity=badge('div','affinity','profile_affinity'),data=badge('button','collectedData','scanner');
  card.tabIndex=-1;card.dataset.giantess=value.id;portrait.draggable=false;portrait.alt='';portrait.decoding='async';frame.append(portrait);
  var characters=element('div','identity-copy');characters.append(name,' — ',subtitle);
  labels.append(element('div','nearby-title','Nearby Giantess'),characters);identity.append(frame,labels);
  hp.badge.setAttribute('role','group');affinity.badge.setAttribute('role','group');
  data.badge.type='button';data.badge.classList.add('MOONSHINE-location-data');data.badge.dataset.character=value.id;data.badge.setAttribute('aria-haspopup','dialog');
  stats.append(hp.badge,affinity.badge,data.badge);card.append(identity,stats);
  var row={card:card,name:name,subtitle:subtitle,portrait:portrait,hp:hp,affinity:affinity,collectedData:data};patchGiantess(row,value);return row;
 }
 function patchGiantess(row,value){text(row.name,value.name);text(row.subtitle,value.subtitle);if(row.image!==value.portrait){row.image=value.portrait;row.portrait.onerror=function(){row.portrait.hidden=true;};row.portrait.onload=function(){row.portrait.hidden=false;};row.portrait.hidden=!value.portrait;if(value.portrait){
   var crop=value.crop;
   row.portrait.style.transform=crop?'scale('+crop.scale+')':'';
   row.portrait.style.transformOrigin=crop?crop.origin:'';
   row.portrait.src=LUNAR.api.moonshine.resources.art(value.portrait,'card',crop&&crop.width||80,crop&&crop.height||80);
  }else row.portrait.removeAttribute('src');}
  var counts={hp:value.hp,affinity:value.affinity,collectedData:value.collectedData+' / '+value.collectedDataTotal};
  var labels={hp:'Health',affinity:'Affinity',collectedData:'Collected Data'};
  Object.keys(counts).forEach(function(key){var stat=row[key],value=counts[key];if(stat.cell.source===String(value))return;setNumber(stat.cell,value);stat.badge.setAttribute('aria-label',labels[key]+': '+value);});
  var ratio=value.maxHp>0?value.hp/value.maxHp:1;row.hp.badge.dataset.hpState=ratio>=1?'full':ratio<=.2?'critical':'normal';row.collectedData.badge.disabled=!value.collectedDataTotal;
 }
 function legendItem(value){var row=element('div','legend-item'),shape=element('span','legend-shape'),copy=element('span','legend-copy'),label=element('span','legend-label',value.label),description=element('span','legend-description',value.description);shape.setAttribute('translate','no');shape.setAttribute('aria-hidden','true');shape.append(MOONSHINE_MAP_VISUALS.preview(value.visualKey,null,value.portrait));copy.append(label,description);row.append(shape,copy);return row;}
 function showNearby(menu,id){
  var row=menu.rows.get(id);
  menu.current=id;
  if(menu.track.firstElementChild!==(row?row.card:null)){
   menu.resetSwipe();menu.track.replaceChildren();
   if(row)menu.track.append(row.card);
   menu.nearby.scrollTop=0;
  }
  menu.nearby.hidden=!row;
 }
 function swipePages(menu,turn){
  var viewport=menu.nearby,api=LUNAR.api.moonshine,drag=null,motion=null;
  function reset(){
   if(motion){motion.cancel();motion=null;}
   if(!drag)return;
   if(drag.preview){drag.preview.remove();drag.preview.inert=false;drag.preview.style.transform='';}
   drag=null;menu.track.style.transform='';
  }
  menu.resetSwipe=reset;
  function enabled(){return !menu.controls.hidden&&!menu.scrim.inert&&!menu.panel.inert&&!api.assets.locked();}
  viewport.addEventListener('pointerdown',function(e){
   if(!e.isPrimary||e.button!==0||!enabled())return;
   reset();
   // 020 has a 266px page pitch for a 252px inner viewport.
   var width=viewport.getBoundingClientRect().width;
   if(width)drag={pointer:e.pointerId,x:e.clientX,y:e.clientY,width:width};
  });
  viewport.addEventListener('pointermove',function(e){
   if(!drag||motion||drag.pointer!==e.pointerId)return;
   var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
   if(!drag.preview){
    if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
    if(Math.abs(dy)>Math.abs(dx)){reset();return;}
    viewport.setPointerCapture(e.pointerId);
   }
   var step=dx<0?1:-1;
   if(drag.step!==step){
    var order=menu.order,index=(order.indexOf(menu.current)+step+order.length)%order.length;
    var card=menu.rows.get(order[index]).card;
    if(drag.preview&&drag.preview!==card){drag.preview.remove();drag.preview.inert=false;drag.preview.style.transform='';}
    drag.step=step;drag.preview=card;
    card.inert=true;card.style.transform=offset(step);
    menu.track.append(card);
   }
   drag.delta=Math.max(-1,Math.min(1,dx/drag.width));
   menu.track.style.transform=offset(drag.delta);
  });
  function offset(pages){return 'translateX(calc('+(100*pages)+'% + '+(14*pages)+'px))';}
  function release(e){
   // Touch starts with implicit capture on the child. Its release bubbles
   // when the viewport takes over and must not end the swipe.
   if(e.type==='lostpointercapture'&&e.target!==viewport)return;
   if(!drag||motion||drag.pointer!==e.pointerId)return;
   if(!drag.preview){reset();return;}
   var step=e.type==='pointerup'&&enabled()&&Math.abs(e.clientX-drag.x)>drag.width/2?drag.step:0;
   var refocus=e.type==='pointerup';
   function finish(){
    reset();
    if(step)turn(step);
    if(refocus&&enabled())menu.track.firstElementChild.focus({preventScroll:true});
   }
   if(matchMedia('(prefers-reduced-motion: reduce)').matches){finish();return;}
   api.timing.ui(function(){
    motion=menu.track.animate([{transform:offset(drag.delta)},{transform:offset(-step)}],
     {duration:200,easing:'cubic-bezier(.2,0,0,1)',fill:'forwards'});
   });
   var current=motion;
   motion.finished.then(function(){if(motion===current)finish();},function(){});
  }
  ['pointerup','pointercancel','lostpointercapture'].forEach(function(type){viewport.addEventListener(type,release);});
 }
 function pages(menu,header){
  var controls=element('div','flip'),api=LUNAR.api.moonshine;
  function turn(step){
   if(controls.hidden||menu.scrim.inert||menu.panel.inert||api.assets.locked())return;
   menu.resetSwipe();
   var count=menu.order.length,index=menu.order.indexOf(menu.current);
   showNearby(menu,menu.order[(index+step+count)%count]);
   api.logger.scope('MOONSHINE.map').info('PLAYER_INPUT',{action:'location.flip',direction:step>0?'next':'previous'});
  }
  [-1,1].forEach(function(step){
   var button=element('button','arrow');
   button.type='button';
   button.setAttribute('aria-label',step<0?'Previous giantess':'Next giantess');
   button.append(MOONSHINE_SYMBOLS.outlined(step<0?'character_arrow_left':'character_arrow_right'));
   button.addEventListener('click',function(){turn(step);});
   controls.append(button);
  });
  menu.panel.addEventListener('keydown',function(event){
   if(controls.hidden||!['ArrowLeft','ArrowRight'].includes(event.key))return;
   event.preventDefault();turn(event.key==='ArrowLeft'?-1:1);
  });
  controls.hidden=true;header.append(controls);menu.controls=controls;
  menu.track=element('div','track');menu.nearby.append(menu.track);
  menu.nearby.setAttribute('aria-live','polite');swipePages(menu,turn);
 }
 function menu(kind){var isMap=kind==='map',scrim=element('div','scrim'),panel=element('div','panel'),header=element('header','header'),title=element('h2','title',isMap?'Current Location Info':'Current Location'),place=element('div','place'),body=element('div','body'),legendTitle=element('h3','section-title','Map Legends'),legend=element('div','legend'),nearby=element('div','nearby'),footer=element('footer','footer'),ok=element('button','ok',isMap?'Close':'OK');
  scrim.dataset.kind=kind;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');title.id='MOONSHINE-location-title';panel.setAttribute('aria-labelledby',title.id);header.append(title);ok.type='button';footer.append(ok);
  var description=element('div','description');
  if(isMap){MOONSHINE_COMPONENTS.button(ok,{size:'regular',style:'solid',appearance:'panel'});body.append(place,description,nearby,legendTitle,legend);panel.append(header,body,footer);}else{header.append(place);panel.append(header,footer);}scrim.append(panel);
  var view={scrim:scrim,panel:panel,title:title,place:place,description:description,legend:legend,legendTitle:legendTitle,nearby:nearby,ok:ok,rows:new Map(),legendRows:new Map()};
  if(isMap)pages(view,header);
  return view;
 }
 function patch(menu,data){text(menu.place,data.name);text(menu.description,data.description);
  if(data.legend){
   // This describes a display state, not a new native destination.
   var legend=data.kind==='map'?data.legend.concat({id:'completed',visualKey:'completed',label:'Completed Level',description:''}):data.legend;
   menu.legendTitle.hidden=menu.legend.hidden=!legend.length;var legendActive=new Set();legend.forEach(function(value,index){legendActive.add(value.id);var item=menu.legendRows.get(value.id),signature=value.visualKey+':'+(value.portrait||'');if(!item){item={row:legendItem(value),signature:signature,description:value.description};item.label=item.row.querySelector('.MOONSHINE-location-legend-label');item.label._source=value.label;menu.legendRows.set(value.id,item);}else {text(item.label,value.label);if(item.description!==value.description){item.description=value.description;text(item.row.querySelector('.MOONSHINE-location-legend-description'),value.description);}if(item.signature!==signature){item.signature=signature;item.row.firstChild.replaceWith(legendItem(value).firstChild);}}if(menu.legend.children[index]!==item.row)menu.legend.insertBefore(item.row,menu.legend.children[index]||null);});menu.legendRows.forEach(function(item,id){if(!legendActive.has(id)){item.row.remove();menu.legendRows.delete(id);}});}
  if(data.nearby){
   var order=data.nearby.map(function(item){return item.id;});
   if(menu.order&&menu.order.join()!==order.join())menu.resetSwipe();
   menu.order=order;
   data.nearby.forEach(function(value){
    var row=menu.rows.get(value.id);
    if(row)patchGiantess(row,value);
    else menu.rows.set(value.id,giantess(value));
   });
   menu.rows.forEach(function(row,id){if(!menu.order.includes(id))menu.rows.delete(id);});
   var multiple=data.key!=='Lab'&&menu.order.length>1;
   menu.controls.hidden=!multiple;
   // Hidden buttons must also be absent from the dialog's Tab order.
   Array.from(menu.controls.children).forEach(function(b){b.disabled=!multiple;});
   showNearby(menu,menu.rows.has(menu.current)?menu.current:menu.order[0]);
  }
 }
 window.MOONSHINE_LOCATION_COMPONENTS=Object.freeze({element:element,menu:menu,patch:patch});
})();
