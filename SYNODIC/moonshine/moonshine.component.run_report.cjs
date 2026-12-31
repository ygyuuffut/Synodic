/* Direct owned report/notice primitives; no compatibility workspace or game reads. */
(function(){'use strict';var C=MOONSHINE_ACTION_COMPONENTS;
 function el(tag,part,text){var n=document.createElement(tag);n.className='MOONSHINE-report-'+part;if(text!=null)n.textContent=text;return n;}
 function button(text,intent,key,options){var b=el('button',intent,text);b.type='button';if(intent==='continue'||options)MOONSHINE_COMPONENTS.button(b,options);b.dataset.reportIntent=intent;if(key)b.dataset.reportKey=key;return b;}
 function noticeView(root,bg,data){
  var legacy=data.variant==='demo',cutoff=data.variant==='demo-teaser',
   notice=el('article','notice'),title=el('h1','notice-title',legacy?data.title.replace(/\bdemo\b/i,'DEMO'):data.kicker||data.title),
   copy=C.rich(el('div','notice-copy'),data.html),pill={size:'regular',style:'translucent',appearance:'panel'},
   menu=button(legacy||cutoff?'Return to Main Menu':data.exitLabel||'OK','continue',null,legacy?undefined:cutoff?pill:{size:'regular',style:'solid',appearance:'panel'}),
   view={root:root,background:bg,content:notice,continue:menu};
  root.setAttribute('data-ms-css-layout','');
  if(legacy){
   root.dataset.variant='demo';
   var body=el('div','notice-body'),actions=el('div','notice-actions');
   body.append(copy,el('p','thanks','Presented by SYNODIC '+data.version));
   if(data.link){
    var link=el('a','demo-link',data.link.label.replace(/\s*↗\s*$/,'').replace(/full game/i,'Full Game'));
    link.href=data.link.href;link.target='_blank';link.rel='noopener noreferrer';actions.append(link);
   }
   actions.append(menu);
   notice.append(title,body,actions);
  }else{
   root.classList.add('MOONSHINE-prompt-host');
   notice.classList.add('MOONSHINE-prompt-panel');
   title.classList.add('MOONSHINE-prompt-title');
   var content=el('div','notice-content'),footer=el('footer','notice-footer');
   content.classList.add('MOONSHINE-prompt-body');
   footer.classList.add('MOONSHINE-prompt-actions');
   if(cutoff){
    // 014 End of Demo keeps only the kicker fixed. The authored title
    // scrolls with the body, above two full-width panel actions.
    root.dataset.variant=data.variant;
    root.dataset.collapsed='false';
    root.setAttribute('aria-label',[data.kicker,data.title].filter(Boolean).join(' · '));
    root.setAttribute('aria-keyshortcuts','Escape');
    content.id='MOONSHINE-demo-details';content.tabIndex=0;
    if(data.title&&data.title!==data.kicker)content.append(el('h2','scene-title',data.title));
    content.append(copy);
    view.details=content;view.heading=title;
    view.patreon=button('Continue to Patreon','patreon',null,pill);
    view.patreon.disabled=!data.canPatreon;
    view.restore=button('Show Details','restore',null,pill);
    view.restore.hidden=true;
    view.restore.setAttribute('aria-controls',content.id);
    footer.append(view.patreon,view.restore);
   }else if(data.exitLabel){
    // A desktop Lab preview can also arrive after its message was closed.
    root.dataset.variant='teaser-exit';
    root.setAttribute('aria-label',data.exitLabel);
   }else content.append(copy,el('p','thanks','And thank you for using Synodic'));
   footer.append(menu);
   if(!data.exitLabel)notice.append(title,content);
   notice.append(footer);
  }
  root.append(notice);
  return view;
 }
 function create(data){var root=el('section','root');root.id='MOONSHINE-run-report';root.dataset.reportId=data.id;root.dataset.kind=data.kind;root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('translate','yes');root.setAttribute('role','dialog');root.setAttribute('aria-modal','true');root.setAttribute('aria-label',data.title);
  var bg=el('div','background');bg.dataset.msArtRole='cg';bg.setAttribute('aria-hidden','true');bg.dataset.msInSceneBackground='';var dim=el('div','dim');dim.setAttribute('aria-hidden','true');root.append(bg,dim);
  if(data.kind==='notice')return noticeView(root,bg,data);
  root.dataset.variant=data.variant;
  root.setAttribute('data-ms-css-layout','');
  var panel=el('div','panel'), header=el('header','header'), title=el('h1','title',data.title);
  var save=button(null,'save');
  save.setAttribute('aria-label','Download report');
  save.title='Download report';
  save.append(MOONSHINE_SYMBOLS.outlined('download'));
  header.append(title,save);
  var viewport=el('div','viewport'),scroll=el('div','scroll'),content=el('article','content');
  var axes=el('div','axes');
  data.axes.forEach(function(a){
    var axis=el('div','axis');
    axis.style.color=MOONSHINE_CARD_THUMBNAIL.color(a.id[0].toUpperCase()+a.id.slice(1));
    axis.dataset.axis=a.id;
    axis.append(el('strong','axis-name',a.label+':'),el('span','axis-percent',a.percent.toFixed(1)+'%'));
    axes.append(axis);
  });
  content.append(axes);
  var alignment=el('div','alignment'),chip=el('span','alignment-chip');
  chip.style.backgroundColor=data.alignmentColor;
  chip.setAttribute('role','img');
  chip.setAttribute('aria-label',data.alignmentColor);
  alignment.append(el('span','alignment-label','Alignment Color:'),chip);
  content.append(alignment);
  if(data.score)content.append(el('p','logic-score',data.score));
  content.append(statistics(data.statistics));
  content.append(el('h2','section-title','Final Deck ('+data.deckTotal+')'));
  var deck=el('div','deck');
  data.deck.forEach(function(c){
    var b=mini(c.name+' ('+c.count+')','card',c.id);
    b.style.borderColor=MOONSHINE_CARD_THUMBNAIL.color(c.family);
    b.dataset.family=c.family;
    deck.append(b);
  });
  if(!data.deck.length)deck.append(el('p','empty','No cards remaining.'));
  content.append(deck,el('h2','section-title','Final Upgrades ('+data.upgrades.length+')'));
  var upgrades=el('div','upgrades');
  data.upgrades.forEach(function(u){upgrades.append(mini(u.title,'upgrade',u.key));});
  if(!data.upgrades.length)upgrades.append(el('p','empty','No upgrades collected.'));
  var footer=el('footer','attribution','Slain the Giantess ');
  footer.append(el('span','connector','on'),' ',brand(data.version));
  content.append(upgrades);
  if(data.recovery)content.append(recovery(data.recovery));
  content.append(footer);
  scroll.append(content);
  viewport.append(bg,dim,scroll);
  var bar=el('footer','buttons'),proceed=button('Continue','continue',null,{size:'regular',style:'translucent',appearance:'panel'});
  bar.append(brand(data.version),proceed);
  var status=el('div','status');
  status.setAttribute('role','status');
  panel.append(header,viewport,bar,status);
  root.append(panel);
  return {root:root,background:bg,scroll:scroll,content:content,continue:proceed,save:save,status:status,title:title};
 }
 function recovery(values){
   var group=el('section','recovery'),list=el('div','gains');
   group.append(el('h2','section-title','Statistics Recovery'),list);
   [['chaos','profile_chaos','Chaos'],['data','save_data','Data'],['grace','profile_grace','Grace']].forEach(function(row){
     var key=row[0],cell=el('span','gain'),icon=MOONSHINE_SYMBOLS.outlined(row[1]);
     cell.dataset.resource=key;
     cell.translate=false;
     cell.setAttribute('role','img');
     cell.setAttribute('aria-label',row[2]+' '+values[key]);
     cell.append(icon,el('span','amount',values[key]));
     list.append(cell);
   });
   if(values.note)group.append(el('p','recovery-note',values.note));
   return group;
 }
 function brand(version){
   var mark=el('span','version');
   mark.setAttribute('translate','no');
   mark.append('SYN',el('span','moon','O'),'DIC '+version);
   return mark;
 }
 function mini(label,intent,key){
   var b=button(null,intent,key);
   b.setAttribute('aria-label',label);
   b.title=label;
   b.append(el('span','mini-label',label));
   return b;
 }
 // Only the pairings shown in 032 are folded. Keep native-only rows, including Logic.
 function statistics(rows){
   var stats=el('dl','statistics'),values=new Map(rows.map(function(r){return [r.label,r.value];}));
   function line(label,value){
     stats.append(el('dt','stat-label',label+':'),el('dd','stat-value',value));
   }
   function group(label,keys){
     if(!keys.every(function(key){return values.has(key);}))return;
     line(label,keys.map(function(key){var v=values.get(key);values.delete(key);return v;}).join(' / '));
   }
   group('Data Spent/Gained',['DATA Spent','DATA Gained']);
   group('Damage Taken/Dealt',['Damage Taken','Damage Dealt']);
   group('Damage Healed',['Damage Healed']);
   group('Event Defeated/Encountered',['Encounters Defeated','Events Encountered']);
   values.forEach(function(value,label){line(label==='HP'?'End Game HP':label,value);});
   return stats;
 }
 window.MOONSHINE_REPORT_COMPONENTS=Object.freeze({create:create});
})();
