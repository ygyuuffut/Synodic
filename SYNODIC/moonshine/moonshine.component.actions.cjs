/* Reusable action rows, icon/price cards and rich-text preview; presentation only. */
(function(){'use strict';var C=window.MOONSHINE_COMPONENTS;
 // Glyph contours from the Lavender master Story Accordion samples.
 var actionGlyphs=Object.freeze({
  complete:'M0.446,-0.345L0.698,-0.596L0.638,-0.656L0.446,-0.465L0.361,-0.549L0.301,-0.489L0.446,-0.345ZM0.5,-0.092C0.444,-0.092 0.391,-0.102 0.341,-0.123C0.292,-0.145 0.248,-0.174 0.211,-0.211C0.174,-0.248 0.145,-0.292 0.123,-0.341C0.102,-0.391 0.092,-0.444 0.092,-0.5C0.092,-0.557 0.102,-0.61 0.123,-0.659C0.145,-0.708 0.174,-0.752 0.211,-0.789C0.248,-0.826 0.292,-0.855 0.341,-0.877C0.391,-0.898 0.444,-0.908 0.5,-0.908C0.557,-0.908 0.61,-0.898 0.659,-0.877C0.708,-0.855 0.752,-0.826 0.789,-0.789C0.826,-0.752 0.855,-0.708 0.877,-0.659C0.898,-0.61 0.908,-0.557 0.908,-0.5C0.908,-0.444 0.898,-0.391 0.877,-0.341C0.855,-0.292 0.826,-0.248 0.789,-0.211C0.752,-0.174 0.708,-0.145 0.659,-0.123C0.61,-0.102 0.557,-0.092 0.5,-0.092ZM0.5,-0.178C0.59,-0.178 0.666,-0.209 0.728,-0.272C0.791,-0.334 0.822,-0.41 0.822,-0.5C0.822,-0.59 0.791,-0.666 0.728,-0.728C0.666,-0.791 0.59,-0.822 0.5,-0.822C0.41,-0.822 0.334,-0.791 0.272,-0.728C0.209,-0.666 0.178,-0.59 0.178,-0.5C0.178,-0.41 0.209,-0.334 0.272,-0.272C0.334,-0.209 0.41,-0.178 0.5,-0.178Z',
  none:'M0.356,-0.3L0.5,-0.444L0.644,-0.3L0.7,-0.356L0.556,-0.5L0.7,-0.644L0.644,-0.7L0.5,-0.556L0.356,-0.7L0.3,-0.644L0.444,-0.5L0.3,-0.356L0.356,-0.3ZM0.5,-0.092C0.444,-0.092 0.391,-0.102 0.341,-0.123C0.292,-0.145 0.248,-0.174 0.211,-0.211C0.174,-0.248 0.145,-0.292 0.123,-0.341C0.102,-0.391 0.092,-0.444 0.092,-0.5C0.092,-0.557 0.102,-0.61 0.123,-0.659C0.145,-0.708 0.174,-0.752 0.211,-0.789C0.248,-0.826 0.292,-0.855 0.341,-0.877C0.391,-0.898 0.444,-0.908 0.5,-0.908C0.557,-0.908 0.61,-0.898 0.659,-0.877C0.708,-0.855 0.752,-0.826 0.789,-0.789C0.826,-0.752 0.855,-0.708 0.877,-0.659C0.898,-0.61 0.908,-0.557 0.908,-0.5C0.908,-0.444 0.898,-0.391 0.877,-0.341C0.855,-0.292 0.826,-0.248 0.789,-0.211C0.752,-0.174 0.708,-0.145 0.659,-0.123C0.61,-0.102 0.557,-0.092 0.5,-0.092ZM0.5,-0.178C0.59,-0.178 0.666,-0.209 0.728,-0.272C0.791,-0.334 0.822,-0.41 0.822,-0.5C0.822,-0.59 0.791,-0.666 0.728,-0.728C0.666,-0.791 0.59,-0.822 0.5,-0.822C0.41,-0.822 0.334,-0.791 0.272,-0.728C0.209,-0.666 0.178,-0.59 0.178,-0.5C0.178,-0.41 0.209,-0.334 0.272,-0.272C0.334,-0.209 0.41,-0.178 0.5,-0.178Z',
  dialogue:'M0.25,-0.4L0.6,-0.4L0.6,-0.475L0.25,-0.475L0.25,-0.4ZM0.25,-0.537L0.75,-0.537L0.75,-0.613L0.25,-0.613L0.25,-0.537ZM0.25,-0.675L0.75,-0.675L0.75,-0.75L0.25,-0.75L0.25,-0.675ZM0.092,-0.092L0.092,-0.822C0.092,-0.846 0.1,-0.866 0.117,-0.883C0.134,-0.9 0.154,-0.908 0.178,-0.908L0.822,-0.908C0.846,-0.908 0.866,-0.9 0.883,-0.883C0.9,-0.866 0.908,-0.846 0.908,-0.822L0.908,-0.328C0.908,-0.304 0.9,-0.284 0.883,-0.267C0.866,-0.25 0.846,-0.242 0.822,-0.242L0.242,-0.242L0.092,-0.092ZM0.21,-0.328L0.822,-0.328L0.822,-0.822L0.178,-0.822L0.178,-0.295L0.21,-0.328ZM0.178,-0.328L0.178,-0.822L0.178,-0.328Z',
  embark:'M0.528,-0.142L0.422,-0.427L0.137,-0.533L0.137,-0.581L0.863,-0.868L0.576,-0.142L0.528,-0.142ZM0.554,-0.32L0.709,-0.714L0.316,-0.558L0.489,-0.493L0.554,-0.32Z',
  explore:'M0.796,-0.141L0.546,-0.391C0.525,-0.377 0.502,-0.365 0.478,-0.357C0.453,-0.348 0.426,-0.344 0.398,-0.344C0.327,-0.344 0.267,-0.369 0.217,-0.419C0.167,-0.469 0.142,-0.529 0.142,-0.6C0.142,-0.671 0.167,-0.731 0.217,-0.781C0.267,-0.831 0.327,-0.856 0.398,-0.856C0.469,-0.856 0.529,-0.831 0.579,-0.781C0.629,-0.731 0.654,-0.671 0.654,-0.6C0.654,-0.572 0.65,-0.545 0.641,-0.52C0.633,-0.496 0.621,-0.473 0.607,-0.453L0.858,-0.202L0.796,-0.141ZM0.398,-0.431C0.445,-0.431 0.485,-0.447 0.518,-0.48C0.551,-0.513 0.567,-0.553 0.567,-0.6C0.567,-0.647 0.551,-0.687 0.518,-0.72C0.485,-0.753 0.445,-0.769 0.398,-0.769C0.351,-0.769 0.311,-0.753 0.278,-0.72C0.245,-0.687 0.229,-0.647 0.229,-0.6C0.229,-0.553 0.245,-0.513 0.278,-0.48C0.311,-0.447 0.351,-0.431 0.398,-0.431Z',
  scan:'M0.278,-0.092C0.255,-0.092 0.234,-0.1 0.217,-0.117C0.2,-0.134 0.192,-0.154 0.192,-0.178L0.192,-0.294L0.278,-0.294L0.278,-0.178L0.722,-0.178L0.722,-0.294L0.808,-0.294L0.808,-0.178C0.808,-0.154 0.8,-0.134 0.783,-0.117C0.766,-0.1 0.745,-0.092 0.722,-0.092L0.278,-0.092ZM0.192,-0.531L0.192,-0.822C0.192,-0.846 0.2,-0.866 0.217,-0.883C0.234,-0.9 0.255,-0.908 0.278,-0.908L0.603,-0.908L0.808,-0.703L0.808,-0.531L0.722,-0.531L0.722,-0.647L0.547,-0.647L0.547,-0.822L0.278,-0.822L0.278,-0.531L0.192,-0.531ZM0.094,-0.369L0.094,-0.456L0.906,-0.456L0.906,-0.369L0.094,-0.369Z',
  alignment:'M0.3,-0.167L0.092,-0.374L0.3,-0.582L0.361,-0.521L0.257,-0.418L0.551,-0.418L0.551,-0.331L0.257,-0.331L0.361,-0.228L0.3,-0.167ZM0.7,-0.418L0.639,-0.479L0.743,-0.582L0.449,-0.582L0.449,-0.669L0.743,-0.669L0.639,-0.772L0.7,-0.833L0.908,-0.626L0.7,-0.418Z',
  upgrade:'M0.247,-0.504L0.233,-0.563C0.224,-0.567 0.215,-0.571 0.207,-0.575C0.199,-0.58 0.192,-0.585 0.185,-0.591L0.125,-0.573L0.089,-0.637L0.134,-0.679C0.132,-0.688 0.132,-0.698 0.131,-0.708C0.131,-0.717 0.132,-0.727 0.134,-0.736L0.089,-0.776L0.125,-0.84L0.184,-0.823C0.191,-0.83 0.199,-0.835 0.207,-0.84C0.215,-0.845 0.224,-0.849 0.233,-0.852L0.247,-0.911L0.32,-0.911L0.334,-0.852C0.343,-0.849 0.352,-0.845 0.361,-0.84C0.369,-0.835 0.377,-0.83 0.384,-0.823L0.443,-0.84L0.478,-0.776L0.435,-0.737C0.437,-0.727 0.438,-0.717 0.438,-0.708C0.438,-0.698 0.437,-0.688 0.435,-0.678L0.479,-0.636L0.443,-0.573L0.383,-0.591C0.376,-0.585 0.368,-0.579 0.36,-0.575C0.352,-0.57 0.343,-0.567 0.334,-0.563L0.32,-0.504L0.247,-0.504ZM0.284,-0.634C0.305,-0.634 0.322,-0.642 0.336,-0.656C0.351,-0.67 0.358,-0.687 0.358,-0.708C0.358,-0.728 0.351,-0.745 0.336,-0.759C0.322,-0.774 0.305,-0.781 0.284,-0.781C0.264,-0.781 0.247,-0.774 0.233,-0.759C0.218,-0.745 0.211,-0.728 0.211,-0.708C0.211,-0.687 0.218,-0.67 0.233,-0.656C0.247,-0.642 0.264,-0.634 0.284,-0.634ZM0.647,-0.092L0.63,-0.166C0.617,-0.171 0.605,-0.176 0.593,-0.183C0.581,-0.189 0.57,-0.197 0.559,-0.207L0.487,-0.183L0.446,-0.256L0.5,-0.307C0.496,-0.321 0.495,-0.335 0.495,-0.349C0.495,-0.363 0.496,-0.377 0.5,-0.39L0.446,-0.44L0.487,-0.513L0.558,-0.491C0.568,-0.5 0.58,-0.509 0.592,-0.516C0.604,-0.523 0.617,-0.529 0.63,-0.533L0.647,-0.606L0.73,-0.606L0.748,-0.533C0.761,-0.529 0.774,-0.523 0.787,-0.516C0.799,-0.51 0.81,-0.501 0.82,-0.491L0.891,-0.513L0.933,-0.44L0.88,-0.391C0.883,-0.377 0.885,-0.363 0.885,-0.349C0.885,-0.335 0.883,-0.321 0.88,-0.306L0.933,-0.256L0.891,-0.183L0.82,-0.207C0.81,-0.197 0.799,-0.189 0.786,-0.182C0.774,-0.175 0.761,-0.17 0.748,-0.165L0.73,-0.092L0.647,-0.092ZM0.689,-0.252C0.716,-0.252 0.739,-0.262 0.758,-0.281C0.777,-0.299 0.786,-0.322 0.786,-0.349C0.786,-0.376 0.777,-0.399 0.758,-0.418C0.739,-0.437 0.716,-0.446 0.689,-0.446C0.663,-0.446 0.64,-0.437 0.621,-0.418C0.602,-0.399 0.592,-0.376 0.592,-0.349C0.592,-0.322 0.602,-0.299 0.621,-0.281C0.64,-0.262 0.663,-0.252 0.689,-0.252Z'
 });
 function element(tag,name,text){var el=document.createElement(tag);el.className='MOONSHINE-'+name;el.dataset.msComponent=tag==='article'?'card':tag==='section'?'panel':/grid|prose|description/.test(name)?'scroll':/symbol/.test(name)?'symbol':'display';if(text!=null)el.textContent=text;return el;}
 function rich(el,html){el.setAttribute('translate','yes');el.innerHTML=html||'';el.querySelectorAll('script,style,iframe,object').forEach(function(n){n.remove();});el.querySelectorAll('*').forEach(function(n){Array.from(n.attributes).forEach(function(a){if(/^on/i.test(a.name)||a.name==='id'||a.name==='href'&&/^javascript:/i.test(a.value))n.removeAttribute(a.name);if(a.name==='style')n.setAttribute('style',LUNAR.api.moonshine.fonts.styles(a.value));if(a.name==='class'){n.dataset.msRichClass=a.value;n.removeAttribute('class');}});});return el;}
 function symbol(text,name){var cell=element('span','actions-symbol'),glyph=element('span','actions-glyph',text+'\uFE0E');cell.append(glyph);cell.dataset.glyph=text;cell.setAttribute('aria-hidden','true');cell.setAttribute('translate','no');if(name)cell.title=name;return cell;}
 var symbolContext=null,symbolFontRevision=0;
 LUNAR.api.moonshine.fonts.subscribe(function(value){if(['emoji','symbol'].includes(value.role))symbolFontRevision++;});
 function fitSymbols(root){
  if(!symbolContext)symbolContext=document.createElement('canvas').getContext('2d');var context=symbolContext,changed=[],writes=[];
  // Read each cell box once. Cached fits survive ordinary balance/selection
  // updates; reset all changed glyphs before measuring any computed font.
  var cells=Array.from(root.querySelectorAll('.MOONSHINE-actions-symbol'));if(root.matches&&root.matches('.MOONSHINE-actions-symbol'))cells.unshift(root);
  cells.forEach(function(cell){var glyph=cell.firstElementChild,w=cell.clientWidth,h=cell.clientHeight;if(!glyph||!w||!h)return;var key=[w,h,innerWidth,symbolFontRevision,glyph.textContent].join('|');if(glyph._moonshineSymbolFit!==key)changed.push({glyph:glyph,w:w,h:h,key:key});});
  changed.forEach(function(item){item.glyph.style.transform='';item.glyph.style.fontSize='';});
  // Canvas has no CSS custom-property resolution. Use the resolved logical
  // family actually painting this glyph, including its registered fallbacks.
  changed.forEach(function(item){var glyph=item.glyph,s=getComputedStyle(glyph),base=parseFloat(s.fontSize),family=s.fontFamily;context.font='400 '+base+'px '+family;var m=context.measureText(glyph.textContent),size=base*Math.min(1,item.w*.84/Math.max(1,m.actualBoundingBoxLeft+m.actualBoundingBoxRight),item.h*.84/Math.max(1,m.actualBoundingBoxAscent+m.actualBoundingBoxDescent));context.font='400 '+size+'px '+family;m=context.measureText(glyph.textContent);var x=(m.width+m.actualBoundingBoxLeft-m.actualBoundingBoxRight)/2,y=(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent-m.fontBoundingBoxAscent+m.fontBoundingBoxDescent)/2;writes.push(function(){glyph.style.fontSize=size+'px';if(Number.isFinite(x)&&Number.isFinite(y))glyph.style.transform='translate('+x+'px,'+y+'px)';glyph._moonshineSymbolFit=item.key;});});
  writes.forEach(function(write){write();});
 }
 function button(label,name){var complex=/^(action-summary|action-full|upgrade-offer|mod-summary)$/.test(name),skin={};
  if(name==='upgrade-confirm')skin={style:'solid',tone:'Logic',color:'#f4d975'};
  if(name==='upgrade-store-confirm'||name==='upgrade-store-close')skin={style:name==='upgrade-store-confirm'?'solid':'translucent',size:'regular',appearance:'panel'};
  if(name==='lab-notice-confirm')skin={style:'solid'};
  if(name==='scan-freeze'||name==='scan-return')skin={style:'outline',tone:'scan',color:'#e9c500'};
  if(name==='mod-status')skin.tone='status';
  if(/launcher/.test(name))skin={shape:'round',size:'xlarge',style:'translucent'};
  var el=C.create('button',{label:label,button:complex?false:skin});el.classList.add('MOONSHINE-'+name);return el;}
 function icon(offer){return (window.MOONSHINE_UPGRADE_SYMBOLS||{})[offer.id]||offer.icon||'📀';}
 function actionKind(item){
  if(item.category==='dialogue'&&/^Meditate\s+Shift a card\b/i.test(item.label))return 'alignment';
  if(item.category==='upgrade'&&item.groupKind==='rest')return 'rest';
  return item.category;
 }
 function actionIcon(kind){
  var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
  svg.classList.add('MOONSHINE-action-icon');svg.setAttribute('viewBox','0 -1 1 1');svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');
  path.setAttribute('d',actionGlyphs[kind]||actionGlyphs.dialogue);path.setAttribute('fill','currentColor');svg.append(path);return svg;
 }
 function completion(){
  var glyph=actionIcon('complete');glyph.classList.add('MOONSHINE-action-completion');return glyph;
 }
 function patchComplete(row,item){
  var check=row.toggle.querySelector('.MOONSHINE-action-completion');
  if(!check&&item.complete){check=completion();row.toggle.append(check);}
  if(check)check.toggleAttribute('hidden',!item.complete);
  if(item.complete||row.source&&row.source.complete)row.toggle.setAttribute('aria-label',item.label+(item.complete?' — Complete':''));
 }
 function availability(row,item){
  var blocked=!!item.disabled,inspect=blocked&&!row.compact&&item.activation!=='direct'&&item.requirement&&item.requirement.kind==='love'&&!item.requirement.met;
  var disabled=blocked&&!inspect;
  row.card.toggleAttribute('data-ms-action-blocked',blocked);
  if(row.toggle.disabled!==disabled)row.toggle.disabled=disabled;
  if(row.full){
   if(row.full.disabled!==disabled)row.full.disabled=disabled;
   if(inspect)row.full.setAttribute('aria-disabled','true');else row.full.removeAttribute('aria-disabled');
  }
 }
 function requirement(row,item){
  var data=item.requirement,active=!!(data&&data.kind==='love');row.card.toggleAttribute('data-ms-love-requirement',active);
  [row.full||row.toggle].forEach(function(control){var line=control.querySelector('.MOONSHINE-action-requirement');if(!active){if(line)line.remove();return;}
   if(!line){line=element('span','action-requirement');line.setAttribute('translate','no');line.append(MOONSHINE_SYMBOLS.outlined('profile_affinity'),element('span','action-requirement-value'));control.append(line);}
   var text=data.current+'/'+data.required,value=line.lastElementChild;if(value.textContent!==text)value.textContent=text;line.dataset.met=String(data.met);
   control.setAttribute('aria-label',item.label+' — LOVE '+data.current+' / '+data.required);row.toggle.setAttribute('aria-label',item.label+' — LOVE '+data.current+' / '+data.required);
  });
 }
 function row(item){
  var card=element('article','action-card');card.dataset.actionId=item.id;card.dataset.category=item.category;if(item.activation)card.dataset.activation=item.activation;if(item.affiliation)card.dataset.affiliation=item.affiliation;
  var kind=actionKind(item),compact=item.activation!=='direct'&&['scan','alignment','upgrade'].includes(kind);
  if(!item.activation)card.dataset.msActionKind=kind;
  if(compact)card.setAttribute('data-ms-action-compact','');
  var toggle=button(null,'action-summary'),label=element('span','action-label',item.summary==null?item.label:item.summary);
  toggle.append(item.activation?symbol('💬'):actionIcon(kind==='rest'?'upgrade':kind),label);
  if(item.activation==='direct'){card.dataset.activation='direct';rich(label,item.html||'');if(!label.textContent.trim())label.textContent=item.label;toggle.disabled=!!item.disabled;toggle.setAttribute('aria-label',item.label);card.append(toggle);var direct={card:card,toggle:toggle,detail:null,full:null,source:item};requirement(direct,item);return direct;}
  toggle.setAttribute(compact?'aria-pressed':'aria-expanded','false');toggle.setAttribute('aria-label',item.label);
  var detail=element('div','action-detail'),full=null;detail.inert=true;
  if(!compact&&item.category!=='upgrade'){
   full=button(null,'action-full');var fullLabel=rich(element('span','action-full-label'),item.html||'');if(!fullLabel.textContent.trim())fullLabel.textContent=item.label;
   full.append(item.activation?symbol('💬'):actionIcon(kind),fullLabel);detail.append(full);
  }
  card.append(toggle,detail);var result={card:card,toggle:toggle,detail:detail,full:full,source:item,compact:compact};
  availability(result,item);requirement(result,item);patchComplete(result,item);return result;
 }
 function upgradeArt(offer){
  var art=offer.id==='NONE'?actionIcon('none'):MOONSHINE_WORKSPACE.window.STG_MOBILE_UPGRADES.cardSymbol(offer.id);
  art.classList.add('MOONSHINE-upgrade-art');return art;
 }
 function offerCard(offer){
  if(offer.thumbnail){var card=MOONSHINE_CARD_THUMBNAIL.create(offer.thumbnail);card.classList.add('MOONSHINE-rest-offer');card.dataset.offerId=offer.id;var requirement=element('span','rest-requirement',offer.requirement.currency.toUpperCase()+' '+offer.requirement.required);card.append(requirement);card._sourceOffer=offer;return card;}
  var card=element('button','upgrade-offer');card.type='button';card.classList.add('MOONSHINE-card-thumbnail');card.dataset.msComponent='card';card.dataset.msVariant='upgrade-thumbnail';card.dataset.offerId=offer.id;
  var badge=element('span','card-thumbnail-cost');badge.classList.add('MOONSHINE-upgrade-card-badge');badge.append(MOONSHINE_SYMBOLS.outlined('build_circle'));
  var rail=element('span','card-thumbnail-rail'),box=element('span','card-thumbnail-title-box'),title=element('span','card-thumbnail-title',offer.title);
  title.dataset.long=String(offer.title.length>45);box.append(title);rail.append(badge,box);
  card.setAttribute('aria-label',offer.id==='NONE'?'NONE — skip purchase':offer.title);
  card.append(upgradeArt(offer),rail);
  card._sourceOffer=offer;return card;
 }
 function updateRow(row,item){
  var old=row.source||{};
  if(item.activation==='direct'){if(old.html!==item.html||old.label!==item.label){var direct=row.toggle.querySelector('.MOONSHINE-action-label');rich(direct,item.html||'');if(!direct.textContent.trim())direct.textContent=item.label;}}
  else if((old.summary==null?old.label:old.summary)!==(item.summary==null?item.label:item.summary))row.toggle.querySelector('.MOONSHINE-action-label').textContent=item.summary==null?item.label:item.summary;
  if(old.label!==item.label)row.toggle.setAttribute('aria-label',item.label);
  if(old.affiliation!==item.affiliation){if(item.affiliation)row.card.dataset.affiliation=item.affiliation;else delete row.card.dataset.affiliation;}
  if(row.full&&(old.html!==item.html||old.label!==item.label)){var text=row.full.querySelector('.MOONSHINE-action-full-label');rich(text,item.html||'');if(!text.textContent.trim())text.textContent=item.label;}
  availability(row,item);
  requirement(row,item);patchComplete(row,item);row.source=item;
 }
 function updateOffer(card,offer,selected){
  var old=card._sourceOffer||{};
  if(old.title!==offer.title)card.setAttribute('aria-label',offer.id==='NONE'?'NONE — skip purchase':offer.title);
  var value=String(!!selected);if(card.dataset.selected!==value){card.dataset.selected=value;card.setAttribute('aria-pressed',value);}
  value=String(offer.affordable!==false);if(card.dataset.affordable!==value)card.dataset.affordable=value;
  card._sourceOffer=offer;
 }
 function preview(offer){
  var scrim=element('div','upgrade-preview'),card=element('article','upgrade-preview-card');scrim.setAttribute('role','dialog');scrim.setAttribute('aria-modal','true');scrim.setAttribute('aria-label',offer.title);scrim.tabIndex=-1;
  card.dataset.affordable=String(offer.affordable!==false);
  var head=element('header','upgrade-preview-head');head.append(MOONSHINE_SYMBOLS.outlined('build_circle'));
  var art=element('div','upgrade-preview-art');art.append(upgradeArt(offer));
  var description=element('div','upgrade-preview-description');description.append(rich(element('div','upgrade-preview-copy'),offer.description),rich(element('em','upgrade-preview-flavor'),offer.flavor));
  card.append(head,art,element('h2','upgrade-preview-title',offer.title),description);scrim.append(card);return scrim;
 }
 window.MOONSHINE_ACTION_COMPONENTS={element:element,rich:rich,symbol:symbol,fitSymbols:fitSymbols,button:button,row:row,updateRow:updateRow,offer:offerCard,updateOffer:updateOffer,preview:preview,completion:completion,upgradeIcon:icon,upgradeArt:upgradeArt};
})();
