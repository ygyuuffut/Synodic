/* 026 shared window. Switching its contents keeps the scanner and reports mounted. */
(function(){'use strict';var C=MOONSHINE_ACTION_COMPONENTS;
 function row(report){
  var box=C.element('section','scan-report'),label=C.element('h2','scan-report-label',report.label),body=C.element('p','scan-report-body',report.body);
  label.hidden=!report.label;box.append(label,body);box.dataset.reportId=report.id;box._source=report.text;return box;
 }
 function tab(label,key,icon,region){
  var button=C.element('button','scan-tab');button.type='button';button.dataset.intent=key;
  button.setAttribute('aria-label',label);button.setAttribute('aria-controls',region.id);button.append(MOONSHINE_SYMBOLS.outlined(icon));return button;
 }
 function statusIcon(part,label,icon){
  var mark=C.element('span',part);mark.setAttribute('role','img');mark.setAttribute('aria-label',label);
  mark.append(MOONSHINE_SYMBOLS.outlined(icon));return mark;
 }
 function footerButton(label,part,intent,style){
  var button=C.button(label,part);button.dataset.intent=intent;
  MOONSHINE_COMPONENTS.button(button,{size:'regular',style:style,appearance:'panel'});return button;
 }
 // Outlines from the 026 single-angle pin and three-angle action tab.
 var marks=["M0.5,-0.49C0.524,-0.49 0.545,-0.498 0.561,-0.514C0.577,-0.53 0.585,-0.551 0.585,-0.575C0.585,-0.599 0.577,-0.62 0.561,-0.636C0.545,-0.652 0.524,-0.66 0.5,-0.66C0.476,-0.66 0.455,-0.652 0.439,-0.636C0.423,-0.62 0.415,-0.599 0.415,-0.575C0.415,-0.551 0.423,-0.53 0.439,-0.514C0.455,-0.498 0.476,-0.49 0.5,-0.49ZM0.5,-0.227C0.578,-0.296 0.637,-0.357 0.677,-0.411C0.717,-0.465 0.738,-0.52 0.738,-0.576C0.738,-0.644 0.715,-0.701 0.67,-0.745C0.625,-0.79 0.568,-0.812 0.5,-0.812C0.432,-0.812 0.375,-0.79 0.33,-0.745C0.285,-0.701 0.263,-0.644 0.263,-0.576C0.263,-0.52 0.283,-0.465 0.323,-0.411C0.363,-0.358 0.422,-0.297 0.5,-0.227ZM0.5,-0.065C0.38,-0.163 0.29,-0.251 0.23,-0.331C0.17,-0.411 0.14,-0.493 0.14,-0.576C0.14,-0.679 0.174,-0.764 0.243,-0.833C0.312,-0.901 0.398,-0.935 0.5,-0.935C0.601,-0.935 0.687,-0.901 0.756,-0.833C0.826,-0.764 0.86,-0.679 0.86,-0.576C0.86,-0.493 0.831,-0.411 0.771,-0.332C0.711,-0.252 0.621,-0.163 0.5,-0.065Z", "M0.484,-0.3L0.575,-0.3L0.575,-0.7L0.384,-0.7L0.384,-0.609L0.484,-0.609L0.484,-0.3ZM0.237,-0.115C0.203,-0.115 0.174,-0.126 0.15,-0.15C0.126,-0.174 0.115,-0.203 0.115,-0.237L0.115,-0.762C0.115,-0.797 0.126,-0.826 0.15,-0.85C0.174,-0.874 0.203,-0.885 0.237,-0.885L0.762,-0.885C0.797,-0.885 0.826,-0.874 0.85,-0.85C0.874,-0.826 0.885,-0.797 0.885,-0.762L0.885,-0.237C0.885,-0.203 0.874,-0.174 0.85,-0.15C0.826,-0.126 0.797,-0.115 0.762,-0.115L0.237,-0.115ZM0.237,-0.237L0.762,-0.237L0.762,-0.762L0.237,-0.762L0.237,-0.237ZM0.237,-0.762L0.237,-0.237L0.237,-0.762Z", "M0.359,-0.3L0.641,-0.3L0.641,-0.391L0.45,-0.391L0.45,-0.454L0.55,-0.454C0.578,-0.454 0.6,-0.462 0.617,-0.479C0.633,-0.495 0.641,-0.518 0.641,-0.546L0.641,-0.609C0.641,-0.638 0.633,-0.66 0.617,-0.676C0.6,-0.692 0.578,-0.7 0.55,-0.7L0.359,-0.7L0.359,-0.609L0.55,-0.609L0.55,-0.546L0.45,-0.546C0.422,-0.546 0.4,-0.538 0.383,-0.521C0.367,-0.505 0.359,-0.482 0.359,-0.454L0.359,-0.3ZM0.237,-0.115C0.203,-0.115 0.174,-0.126 0.15,-0.15C0.126,-0.174 0.115,-0.203 0.115,-0.237L0.115,-0.762C0.115,-0.797 0.126,-0.826 0.15,-0.85C0.174,-0.874 0.203,-0.885 0.237,-0.885L0.762,-0.885C0.797,-0.885 0.826,-0.874 0.85,-0.85C0.874,-0.826 0.885,-0.797 0.885,-0.762L0.885,-0.237C0.885,-0.203 0.874,-0.174 0.85,-0.15C0.826,-0.126 0.797,-0.115 0.762,-0.115L0.237,-0.115ZM0.237,-0.237L0.762,-0.237L0.762,-0.762L0.237,-0.762L0.237,-0.237ZM0.237,-0.762L0.237,-0.237L0.237,-0.762Z", "M0.359,-0.3L0.55,-0.3C0.578,-0.3 0.6,-0.308 0.617,-0.324C0.633,-0.34 0.641,-0.362 0.641,-0.391L0.641,-0.45C0.641,-0.464 0.636,-0.476 0.626,-0.485C0.616,-0.495 0.605,-0.5 0.591,-0.5C0.605,-0.5 0.616,-0.505 0.626,-0.515C0.636,-0.524 0.641,-0.536 0.641,-0.55L0.641,-0.609C0.641,-0.638 0.633,-0.66 0.617,-0.676C0.6,-0.692 0.578,-0.7 0.55,-0.7L0.359,-0.7L0.359,-0.609L0.55,-0.609L0.55,-0.537L0.434,-0.537L0.434,-0.462L0.55,-0.462L0.55,-0.391L0.359,-0.391L0.359,-0.3ZM0.237,-0.115C0.203,-0.115 0.174,-0.126 0.15,-0.15C0.126,-0.174 0.115,-0.203 0.115,-0.237L0.115,-0.762C0.115,-0.797 0.126,-0.826 0.15,-0.85C0.174,-0.874 0.203,-0.885 0.237,-0.885L0.762,-0.885C0.797,-0.885 0.826,-0.874 0.85,-0.85C0.874,-0.826 0.885,-0.797 0.885,-0.762L0.885,-0.237C0.885,-0.203 0.874,-0.174 0.85,-0.15C0.826,-0.126 0.797,-0.115 0.762,-0.115L0.237,-0.115ZM0.237,-0.237L0.762,-0.237L0.762,-0.762L0.237,-0.762L0.237,-0.237ZM0.237,-0.762L0.237,-0.237L0.237,-0.762Z"];
 function mark(index){
  var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),p=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox','0 -.944 1 1');svg.setAttribute('aria-hidden','true');
  p.setAttribute('d',marks[index]);p.setAttribute('fill','currentColor');svg.append(p);return svg;
 }
 function interactive(v,m){
  v.panel.dataset.interactive='true';v.inspect.hidden=true;
  var nav=C.element('div','scan-angles'),subject=C.element('section','scan-subject');
  nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Viewing angle');
  m.angles.forEach(function(key,i){
   var b=C.element('button','scan-angle'),label={default:'View 1',kneel:'From Behind',below:'From Below',close:'Zoomed In'}[key];
   b.type='button';b.dataset.angle=key;b.setAttribute('role','tab');b.setAttribute('aria-label',label);
   b.append(mark(i+1),C.element('span','scan-angle-text',label));nav.append(b);
  });
  var portrait=C.element('img','scan-portrait');
  portrait.alt='';portrait.hidden=!m.portrait;if(m.portrait)portrait.src=m.portrait;
  portrait.onerror=function(){portrait.hidden=true;};
  var copy=C.element('div','scan-caption');
  copy.append(C.element('strong','scan-label','Subject:'),C.element('i','scan-value',m.subject),
   C.element('strong','scan-label','Posture:'),C.element('i','scan-value',m.posture));
  subject.append(portrait,copy);
  var canvas=C.element('div','scan-map'),frame=C.element('div','scan-stage'),latest=C.element('section','scan-latest');
  latest.setAttribute('aria-live','polite');latest.tabIndex=0;
  canvas.append(v.image,v.targets);v.field.append(canvas);frame.append(v.field,subject);v.scanner.replaceChildren(nav,frame,latest);
  v.angles=nav;v.canvas=canvas;v.latest=latest;
  if(m.location)latest.append(C.element('strong','scan-label','Current Location'),C.element('p','scan-value',m.location));
 }
 // Plan once in 720×900 artwork units. The 52.8px cap needs at most
 // 133 units on the narrowest supported map (286px at 320px viewport).
 function guides(points){
  function distance(a,b){return Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));}
  var marks=points.map(function(p,i){
   var span=144;
   points.forEach(function(q,j){if(i!==j)span=Math.min(span,distance(p,q));});
   return {x:p.x,y:p.y,size:Math.min(133,(span-2)*1.2)};
  });
  // Separate crowded neighbours on their wider axis. Preserve the top
  // caption band and limit each nudge to 24 units (12px at reference size).
  for(var pass=0;pass<8;pass++){
   marks.forEach(function(a,i){
    for(var j=0;j<i;j++){
     var b=marks[j],gap=(a.size+b.size)/2+2-distance(a,b);
     if(gap<=0)continue;
     var axis=Math.abs(a.x-b.x)>Math.abs(a.y-b.y)?'x':'y';
     var move=(a[axis]<b[axis]?-1:1)*gap/2;
     a[axis]+=move;b[axis]-=move;
    }
   });
   marks.forEach(function(a,i){
    var p=points[i];
    a.x=Math.max(p.x-24,Math.min(p.x+24,a.x));
    a.y=Math.max(p.y-24,Math.min(p.y,135),Math.min(p.y+24,a.y));
   });
  }
  // For denser diagrams cap only pairs that still lack clearance.
  marks.forEach(function(a,i){
   for(var j=0;j<i;j++){
    var b=marks[j],ratio=(distance(a,b)-1)*2/(a.size+b.size);
    if(ratio<1){a.size*=ratio;b.size*=ratio;}
   }
  });
  return marks;
 }
 function scene(v,m){
  Array.from(v.angles.children).forEach(function(b){
   var selected=b.dataset.angle===m.angle;b.setAttribute('aria-selected',String(selected));b.tabIndex=selected?0:-1;
  });
  if(v.angle!==m.angle){
   var old=v.angle&&v.image.complete?v.image.cloneNode(false):null;
   v.angle=m.angle;v.image.src=m.image;
   if(old){
    old.classList.add('MOONSHINE-scan-outgoing');v.canvas.append(old);
    var fade=MOONSHINE_ANIMATION.fade([old],1,0,200);
    fade.finished.then(function(){old.remove();fade.cancel();});
   }
   v.targets.replaceChildren();
   if(m.pin){
    var pin=C.element('span','scan-pin');pin.append(mark(0));pin.setAttribute('role','img');pin.setAttribute('aria-label','Current location');
    pin.style.left=(m.pin.x/7.2)+'%';pin.style.top=(m.pin.y/9)+'%';v.targets.append(pin);
   }
   // Both the tap area and dot are centred on the same art coordinate.
   var points=m.regions.map(function(r){
    var box=r.box;
    return r.point||{x:(box[0]+box[2]/2)*7.2,y:(box[1]+box[3]/2)*9};
   });
   // Compact the caption where the first guides share the profile band.
   v.scanner.toggleAttribute('data-high-guides',points.some(function(p){return p.y<135;}));
   var layout=guides(points);
   m.regions.forEach(function(r,i){
    var b=C.element('button','scan-region'),point=layout[i];
    b.type='button';b.dataset.region=r.key;b.setAttribute('aria-label',r.label);
    b.style.left=point.x/7.2+'%';b.style.top=point.y/9+'%';
    b.style.setProperty('--scan-span',point.size/7.2+'cqw');v.targets.append(b);
   });
   v.canvas.style.removeProperty('--scan-zoom');
   v.centerMap=true;
  }
  v.scanner.querySelector('.MOONSHINE-scan-value:last-child').textContent=m.posture||'';
  var unlocked=new Set(m.reports.filter(function(r){return r.unlocked;}).map(function(r){return r.id;}));
  v.targets.querySelectorAll('button').forEach(function(b){b.dataset.read=String(unlocked.has(b.dataset.region));});
 }
 function describe(v,model,key){
  var report=model.reports.find(function(r){return r.id===key&&r.unlocked;});
  if(report){
   v.targets.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',String(b.dataset.region===key));});
   v.latest.replaceChildren(row(report));v.latest.scrollTop=0;
  }
 }
 function create(value){
  var scrim=C.element('section','scan-scrim'),panel=C.element('article','scan-panel');
  scrim.setAttribute('role','dialog');scrim.setAttribute('aria-modal','true');scrim.setAttribute('aria-labelledby','MOONSHINE-scan-title');
  var heading=C.element('header','scan-header'),title=C.element('h1','scan-title','Scanner'),status=C.element('span','scan-status');
  title.id='MOONSHINE-scan-title';title.title=value.title||'';
  var pending=statusIcon('scan-pending','Capture in progress','scan_in_progress'),complete=statusIcon('scan-complete','Capture complete','scan_complete');
  status.append(pending,complete);
  var scanner=C.element('div','scan-scanner'),field=C.element('div','scan-field'),image=C.element('img','scan-image'),fallback=C.element('p','scan-fallback','Image unavailable. The scanner remains usable.'),targets=C.element('div','scan-targets');
  scanner.id='MOONSHINE-scanner-region';scanner.setAttribute('role','region');scanner.setAttribute('aria-label','Scanner image');
  image.dataset.msComponent='art';image.dataset.msArtRole='cg';image.alt='';image.decoding='async';image.draggable=false;fallback.hidden=true;field.append(image,fallback,targets);scanner.append(field);
  var reports=C.element('div','scan-reports');reports.id='MOONSHINE-scan-report-region';reports.setAttribute('role','region');reports.setAttribute('aria-label','Scan report');reports.tabIndex=0;
  (value.headerReports||[]).forEach(function(report){reports.append(row(report));});
  var rows=value.reports.map(function(report){var box=row(report);reports.append(box);return box;});
  var trait=C.element('p','scan-report');trait.hidden=true;reports.append(trait);
  var controls=C.element('div','scan-tabs');controls.setAttribute('role','group');controls.setAttribute('aria-label','Scanner views');
  var scannerTab=tab('Scanner','scanner','scanner',scanner),reportTab=tab('Report','report','scan_report',reports);
  controls.append(scannerTab,reportTab);heading.append(title,status,controls);
  var footer=C.element('footer','scan-footer'),back=footerButton('Close','scan-return','return','solid'),
   inspect=footerButton('View CG','scan-inspect','inspect','translucent'),freeze=footerButton('Freeze','scan-freeze','freeze','translucent');
  footer.append(inspect,freeze,back);panel.append(heading,scanner,reports,footer);scrim.append(panel);
  var view={scrim:scrim,panel:panel,title:title,status:status,pending:pending,complete:complete,scannerTab:scannerTab,reportTab:reportTab,scanner:scanner,field:field,image:image,fallback:fallback,targets:targets,reports:reports,rows:rows,trait:trait,back:back,freeze:freeze,inspect:inspect};
  if(value.interactive)interactive(view,value);
  select(view,'scanner');return view;
 }
 function select(view,page){
  if(view.page===page)return false;
  var scanner=page==='scanner';view.page=page;view.title.textContent=scanner?'Scanner':'Report';
  view.scanner.hidden=!scanner;view.reports.hidden=scanner;view.status.hidden=!scanner;
  view.scannerTab.setAttribute('aria-pressed',String(scanner));view.reportTab.setAttribute('aria-pressed',String(!scanner));return true;
 }
 function patch(view,value){
  if(value.interactive){
   scene(view,value);
   while(view.rows.length<value.reports.length){
    var added=row(value.reports[view.rows.length]);view.rows.push(added);view.reports.insertBefore(added,view.trait);
   }
  }
  value.reports.forEach(function(report,i){
   var row=view.rows[i];if(!row)return;
   if(row._source!==report.text){
    var label=row.querySelector('.MOONSHINE-scan-report-label');label.textContent=report.label;label.hidden=!report.label;
    row.querySelector('.MOONSHINE-scan-report-body').textContent=report.body;row._source=report.text;
   }
   row.dataset.unlocked=String(report.unlocked);
  });
  var trait=value.trait.join('\n');if(view.trait._source!==trait){view.trait.textContent=trait;view.trait._source=trait;}
  view.trait.hidden=!trait;view.pending.hidden=value.complete;view.complete.hidden=!value.complete;view.inspect.disabled=!value.complete;
  view.freeze.hidden=!value.freezeAvailable;view.targets.hidden=!value.interactive&&value.complete;view.scanner.dataset.complete=String(value.complete);
 }
 window.MOONSHINE_SCAN_COMPONENTS=Object.freeze({create:create,patch:patch,select:select,describe:describe});
})();
