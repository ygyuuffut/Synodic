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
  select(view,'scanner');return view;
 }
 function select(view,page){
  if(view.page===page)return false;
  var scanner=page==='scanner';view.page=page;view.title.textContent=scanner?'Scanner':'Report';
  view.scanner.hidden=!scanner;view.reports.hidden=scanner;view.status.hidden=!scanner;
  view.scannerTab.setAttribute('aria-pressed',String(scanner));view.reportTab.setAttribute('aria-pressed',String(!scanner));return true;
 }
 function patch(view,value){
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
  view.freeze.hidden=!value.freezeAvailable;view.targets.hidden=value.complete;view.scanner.dataset.complete=String(value.complete);
 }
 window.MOONSHINE_SCAN_COMPONENTS=Object.freeze({create:create,patch:patch,select:select});
})();
