/* Location window parts; stable labels and keyed rows patch independently. */
(function(){'use strict';
 function element(tag,name,text){var el=document.createElement(tag);el.className='MOONSHINE-location-'+name;if(text!=null)el.textContent=text;return el;}
 function text(el,value){var next=String(value==null?'':value);if(el._source===next)return;el._source=next;el.textContent=next;}
 function number(name){var cell=element('span','number-cell'),value=element('span','number');cell.dataset.field=name;cell.setAttribute('translate','no');cell.append(value);return {cell:cell,value:value};}
 function setNumber(field,value){var next=String(value);if(field.source===next)return;field.source=next;text(field.value,next);field.value.style.setProperty('--digits',Math.max(1,next.length));}
 function badge(tag,field,icon){var badge=element(tag,'badge'),data=number(field);badge.append(MOONSHINE_SYMBOLS.outlined(icon),data.cell);return {badge:badge,cell:data};}
 function giantess(value){var card=element('section','giantess'),identity=element('div','identity'),frame=element('div','portrait-frame'),portrait=element('img','portrait'),labels=element('div','labels'),name=element('span','name'),subtitle=element('span','subtitle'),stats=element('div','stats');
  var hp=badge('div','hp','save_hp'),affinity=badge('div','affinity','profile_affinity'),data=badge('button','collectedData','scanner');
  card.dataset.giantess=value.id;portrait.alt='';portrait.decoding='async';frame.append(portrait);
  var characters=element('div','identity-copy');characters.append(name,' — ',subtitle);
  labels.append(element('div','nearby-title','Nearby Giantess'),characters);identity.append(frame,labels);
  hp.badge.setAttribute('role','group');affinity.badge.setAttribute('role','group');
  data.badge.type='button';data.badge.classList.add('MOONSHINE-location-data');data.badge.dataset.character=value.id;data.badge.setAttribute('aria-haspopup','dialog');
  stats.append(hp.badge,affinity.badge,data.badge);card.append(identity,stats);
  var row={card:card,name:name,subtitle:subtitle,portrait:portrait,hp:hp,affinity:affinity,collectedData:data};patchGiantess(row,value);return row;
 }
 function patchGiantess(row,value){text(row.name,value.name);text(row.subtitle,value.subtitle);if(row.image!==value.portrait){row.image=value.portrait;row.portrait.onerror=function(){row.portrait.hidden=true;};row.portrait.onload=function(){row.portrait.hidden=false;};row.portrait.hidden=!value.portrait;if(value.portrait)row.portrait.src=LUNAR.api.moonshine.resources.art(value.portrait,'card',80,80);else row.portrait.removeAttribute('src');}
  var counts={hp:value.hp,affinity:value.affinity,collectedData:value.collectedData+' / '+value.collectedDataTotal};
  var labels={hp:'Health',affinity:'Affinity',collectedData:'Collected Data'};
  Object.keys(counts).forEach(function(key){var stat=row[key],value=counts[key];if(stat.cell.source===String(value))return;setNumber(stat.cell,value);stat.badge.setAttribute('aria-label',labels[key]+': '+value);});
  var ratio=value.maxHp>0?value.hp/value.maxHp:1;row.hp.badge.dataset.hpState=ratio>=1?'full':ratio<=.2?'critical':'normal';row.collectedData.badge.disabled=!value.collectedDataTotal;
 }
 function legendItem(value){var row=element('div','legend-item'),shape=element('span','legend-shape'),copy=element('span','legend-copy'),label=element('span','legend-label',value.label),description=element('span','legend-description',value.description);shape.setAttribute('translate','no');shape.setAttribute('aria-hidden','true');shape.append(MOONSHINE_MAP_VISUALS.preview(value.visualKey));copy.append(label,description);row.append(shape,copy);return row;}
 function menu(kind){var isMap=kind==='map',scrim=element('div','scrim'),panel=element('div','panel'),header=element('header','header'),title=element('h2','title',isMap?'Current Location Info':'Current Location'),place=element('div','place'),body=element('div','body'),legendTitle=element('h3','section-title','Map Legends'),legend=element('div','legend'),nearby=element('div','nearby'),footer=element('footer','footer'),ok=element('button','ok',isMap?'Close':'OK');
  scrim.dataset.kind=kind;panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');title.id='MOONSHINE-location-title';panel.setAttribute('aria-labelledby',title.id);header.append(title);ok.type='button';footer.append(ok);
  if(isMap){MOONSHINE_COMPONENTS.button(ok,{size:'regular',style:'solid',appearance:'panel'});body.append(place,nearby,legendTitle,legend);panel.append(header,body,footer);}else{header.append(place);panel.append(header,footer);}scrim.append(panel);
  return {scrim:scrim,panel:panel,title:title,place:place,legend:legend,legendTitle:legendTitle,nearby:nearby,ok:ok,rows:new Map(),legendRows:new Map()};
 }
 function patch(menu,data){text(menu.place,data.name);
  if(data.legend){
   // This describes a display state, not a new native destination.
   var legend=data.kind==='map'?data.legend.concat({id:'completed',visualKey:'completed',label:'Completed Level',description:''}):data.legend;
   menu.legendTitle.hidden=menu.legend.hidden=!legend.length;var legendActive=new Set();legend.forEach(function(value,index){legendActive.add(value.id);var item=menu.legendRows.get(value.id),signature=value.visualKey;if(!item){item={row:legendItem(value),signature:signature,description:value.description};item.label=item.row.querySelector('.MOONSHINE-location-legend-label');item.label._source=value.label;menu.legendRows.set(value.id,item);}else {text(item.label,value.label);if(item.description!==value.description){item.description=value.description;text(item.row.querySelector('.MOONSHINE-location-legend-description'),value.description);}if(item.signature!==signature){item.signature=signature;item.row.firstChild.replaceWith(legendItem(value).firstChild);}}if(menu.legend.children[index]!==item.row)menu.legend.insertBefore(item.row,menu.legend.children[index]||null);});menu.legendRows.forEach(function(item,id){if(!legendActive.has(id)){item.row.remove();menu.legendRows.delete(id);}});}
  if(data.nearby){var active=new Set();data.nearby.forEach(function(value,index){active.add(value.id);var row=menu.rows.get(value.id);if(!row){row=giantess(value);menu.rows.set(value.id,row);}else patchGiantess(row,value);if(menu.nearby.children[index]!==row.card)menu.nearby.insertBefore(row.card,menu.nearby.children[index]||null);});menu.rows.forEach(function(row,id){if(!active.has(id)){row.card.remove();menu.rows.delete(id);}});menu.nearby.hidden=!data.nearby.length;}
 }
 window.MOONSHINE_LOCATION_COMPONENTS=Object.freeze({element:element,menu:menu,patch:patch});
})();
