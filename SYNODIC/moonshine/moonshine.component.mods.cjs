/* Generic module cards consume LUNAR metadata, never module-specific code. */
(function(){'use strict';var C=MOONSHINE_ACTION_COMPONENTS;
 function launcher(){
  var button=C.button(null,'mods-launcher');
  MOONSHINE_COMPONENTS.button(button,{style:'solid',shape:'round',size:'xlarge'});
  button.setAttribute('aria-label','Mods');
  button.setAttribute('aria-haspopup','dialog');
  var ns='http://www.w3.org/2000/svg';
  var svg=document.createElementNS(ns,'svg'),icon=document.createElementNS(ns,'path');
  svg.setAttribute('viewBox',"0.050000 -1.047500 1 1");
  svg.setAttribute('aria-hidden','true');
  svg.setAttribute('focusable','false');
  // The U+e87b outline supplied in Homepage Firsttime, centred in its icon slot.
  icon.setAttribute('d',"M0.234,-0.223L0.768,-0.223C0.771,-0.223 0.773,-0.224 0.775,-0.225C0.777,-0.227 0.777,-0.23 0.777,-0.232L0.777,-0.438L0.828,-0.443C0.842,-0.445 0.853,-0.451 0.862,-0.463C0.871,-0.474 0.875,-0.487 0.875,-0.501C0.875,-0.516 0.871,-0.529 0.862,-0.54C0.853,-0.55 0.842,-0.557 0.828,-0.559L0.777,-0.564L0.777,-0.77C0.777,-0.773 0.777,-0.775 0.775,-0.777C0.773,-0.779 0.771,-0.78 0.768,-0.78L0.568,-0.78L0.559,-0.822C0.556,-0.836 0.549,-0.848 0.538,-0.858C0.528,-0.868 0.516,-0.873 0.501,-0.873C0.487,-0.873 0.475,-0.868 0.464,-0.858C0.453,-0.848 0.446,-0.836 0.443,-0.822L0.434,-0.78L0.234,-0.78C0.231,-0.78 0.229,-0.779 0.228,-0.777C0.226,-0.775 0.225,-0.773 0.225,-0.77L0.225,-0.647C0.253,-0.635 0.276,-0.616 0.294,-0.589C0.312,-0.561 0.321,-0.532 0.321,-0.501C0.321,-0.469 0.312,-0.439 0.294,-0.412C0.276,-0.385 0.253,-0.366 0.225,-0.355L0.225,-0.232C0.225,-0.23 0.226,-0.227 0.228,-0.225C0.229,-0.224 0.232,-0.223 0.234,-0.223ZM0.234,-0.168C0.217,-0.168 0.202,-0.175 0.19,-0.187C0.177,-0.2 0.171,-0.215 0.171,-0.232L0.171,-0.395C0.198,-0.396 0.221,-0.406 0.239,-0.427C0.258,-0.447 0.267,-0.472 0.267,-0.501C0.267,-0.528 0.258,-0.552 0.239,-0.573C0.22,-0.594 0.198,-0.605 0.171,-0.608L0.171,-0.77C0.171,-0.787 0.177,-0.802 0.189,-0.815C0.202,-0.828 0.216,-0.834 0.234,-0.834L0.39,-0.834C0.395,-0.861 0.408,-0.883 0.429,-0.901C0.45,-0.918 0.474,-0.927 0.501,-0.927C0.528,-0.927 0.552,-0.918 0.573,-0.901C0.593,-0.883 0.606,-0.861 0.611,-0.834L0.768,-0.834C0.785,-0.834 0.8,-0.828 0.813,-0.815C0.825,-0.802 0.832,-0.787 0.832,-0.77L0.832,-0.614C0.86,-0.611 0.883,-0.599 0.902,-0.578C0.92,-0.556 0.929,-0.531 0.929,-0.501C0.929,-0.472 0.92,-0.447 0.902,-0.425C0.883,-0.404 0.86,-0.391 0.832,-0.387L0.832,-0.232C0.832,-0.215 0.825,-0.2 0.813,-0.187C0.8,-0.175 0.785,-0.168 0.768,-0.168L0.234,-0.168Z");
  svg.append(icon);
  button.append(svg);
  return button;
 }
 function iconButton(symbol,label,command){
  var button=C.element('button','mod-icon');button.type='button';
  button.setAttribute('aria-label',label);button.title=label;button.dataset.modCommand=command;
  button.append(MOONSHINE_SYMBOLS.outlined(symbol));
  return button;
 }
 function switchButton(label,checked){
  var button=C.element('button','mod-switch');button.type='button';
  button.setAttribute('role','switch');button.setAttribute('aria-label',label);
  button.setAttribute('aria-checked',String(checked));button.setAttribute('data-ms-switch','');
  button.append(document.createElement('span'));
  return button;
 }
 function row(mod){
  var card=C.element('article','mod-card');card.dataset.modId=mod.id;card.setAttribute('data-ms-library-row','');
  var toggle=C.element('button','mod-summary');toggle.type='button';
  toggle.append(MOONSHINE_SYMBOLS.outlined('extension'),C.element('span','mod-title',mod.title));
  toggle.setAttribute('aria-expanded','false');
  var detail=C.element('div','mod-detail');
  detail.inert=true;detail.id='MOONSHINE-mod-detail-'+mod.id;toggle.setAttribute('aria-controls',detail.id);
  var info=C.element('div','mod-info');
  info.append(C.element('div','mod-version',(mod.apiVersion?'API Version: ':'Version: ')+(mod.apiVersion||mod.version)));
  if(mod.requiresApi)info.append(C.element('div','mod-requirement','API Requirement: '+mod.requiresApi));
  if(mod.author)info.append(C.element('div','mod-author','Author: '+mod.author));
  var description=C.element('div','mod-description',mod.description);
  description.tabIndex=0;description.setAttribute('aria-label','Module description');
  var status=switchButton(mod.title,mod.enabled);status.dataset.intent='toggle';status.classList.add('MOONSHINE-mod-status');
  detail.append(status,info,description);card.append(toggle,detail);
  var result={card:card,toggle:toggle,detail:detail,status:status};update(result,mod);return result;
 }
 function update(row,mod){
  row.status.disabled=mod.locked;
  row.status.setAttribute('aria-checked',String(mod.enabled));
  row.status.title=mod.core?'Always Enabled':mod.status==='outdated'?'Incompatible API version'
   :mod.pending?'Restart the game to apply changes':mod.enabled?'Enabled':'Disabled';
 }
 function shell(title,name){
  var panel=C.element('section',name+'-panel'),head=C.element('header',name+'-head');
  panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');panel.setAttribute('data-ms-library-panel','');
  var heading=C.element('h2',name+'-title',title);heading.id='MOONSHINE-'+name+'-title';
  panel.setAttribute('aria-labelledby',heading.id);
  head.setAttribute('data-ms-library-header','');head.append(heading);
  var footer=C.element('footer',name+'-footer');footer.setAttribute('data-ms-library-footer','');
  return {panel:panel,head:head,footer:footer};
 }
 function menu(){
  var scrim=C.element('div','mods-scrim'),parts=shell('Mods','mods');
  var tools=C.element('div','mods-tools');
  tools.append(iconButton('search','Search by name','search'),iconButton('filter_list','Sort by','sort'),
   iconButton('filter_alt','Categories to display','filter'),iconButton('history','Reset mod display','reset'));
  parts.head.append(tools);
  var list=C.element('div','mods-list');list.setAttribute('data-ms-library-list','');
  var close=C.button('Close','mods-close'),exportLog=C.button('Export Log','mods-export');
  [close,exportLog].forEach(function(button){MOONSHINE_COMPONENTS.button(button,{style:'translucent',size:'regular',appearance:'panel'});});
  var exportStatus=C.element('p','mods-export-status'),note=C.element('p','mods-note');
  exportLog.hidden=true;exportLog.setAttribute('aria-label','Export Previous Log');
  exportStatus.setAttribute('role','status');note.setAttribute('role','status');
  parts.footer.append(note,exportStatus,exportLog,close);
  parts.panel.append(parts.head,list,parts.footer);scrim.append(parts.panel);
  return {scrim:scrim,panel:parts.panel,list:list,note:note,close:close,exportLog:exportLog,exportStatus:exportStatus};
 }
 var sortLabels={none:'None',az:'Sorting from A-Z',za:'Sorting from Z-A'};
 function picker(kind,draft){
  var sorting=kind==='sort',parts=shell(sorting?'Sort by…':'Categories to Display…','mods-picker');
  var scrim=C.element('div','mods-picker-scrim'),body=C.element('div','mods-picker-body');
  parts.panel.dataset.msLibraryPanel='picker';
  if(sorting){
   var row=C.element('div','mods-picker-row'),dropdown=C.element('div','mods-sort');
   var trigger=MOONSHINE_COMPONENTS.create('button',{button:false});
   dropdown.dataset.msDropdown='small';trigger.setAttribute('data-ms-dropdown-trigger','');
   trigger.dataset.modCommand='disclose';trigger.setAttribute('aria-expanded','false');
   trigger.setAttribute('aria-controls','MOONSHINE-mods-sort-options');
   trigger.append(document.createElement('span'),MOONSHINE_SYMBOLS.outlined('expand_more'));
   var options=C.element('div','mods-sort-options'),list=C.element('div','mods-sort-list');
   options.hidden=true;options.id='MOONSHINE-mods-sort-options';options.setAttribute('data-ms-dropdown-options','');
   list.setAttribute('data-ms-dropdown-list','');
   Object.keys(sortLabels).forEach(function(value){
    var button=MOONSHINE_COMPONENTS.create('button',{label:sortLabels[value],button:false});
    button.setAttribute('data-ms-dropdown-option','');
    button.dataset.modCommand='sort-value';button.value=value;list.append(button);
   });
   options.append(list);dropdown.append(trigger,options);row.append(C.element('span','mods-picker-label','Sort by'),dropdown);body.append(row);
  }else{
   var tools=C.element('div','mods-tools');
   tools.append(iconButton('done_all','Select all statuses','all'),iconButton('deselect','Clear all statuses','none'));
   parts.head.append(tools);
   ['enabled','disabled'].forEach(function(value){
    var label='Show '+(value==='enabled'?'Enabled':'Disabled')+' Mods',row=C.element('div','mods-picker-row');
    var toggle=switchButton(label,draft[value]);toggle.dataset.modCommand=value;
    row.append(C.element('span','mods-picker-label',label),toggle);body.append(row);
   });
  }
  var apply=C.button('Apply','mods-apply');apply.dataset.modCommand='apply';
  MOONSHINE_COMPONENTS.button(apply,{style:'translucent',size:'regular',appearance:'panel'});
  parts.footer.append(apply);parts.panel.append(parts.head,body,parts.footer);scrim.append(parts.panel);
  var view={scrim:scrim,panel:parts.panel,body:body,apply:apply,kind:kind,draft:draft};
  updatePicker(view);
  return view;
 }
 function updatePicker(view){
  if(view.kind==='sort'){
   var trigger=view.body.querySelector('[data-ms-dropdown-trigger]');
   trigger.firstElementChild.textContent=sortLabels[view.draft.sort];
   trigger.setAttribute('aria-label','Sort by: '+sortLabels[view.draft.sort]);
   view.body.querySelectorAll('[data-ms-dropdown-option]').forEach(function(button){
    button.setAttribute('aria-pressed',String(button.value===view.draft.sort));
   });
  }else{
   view.body.querySelectorAll('[data-ms-switch]').forEach(function(button){
    button.setAttribute('aria-checked',String(view.draft[button.dataset.modCommand]));
   });
  }
 }
 window.MOONSHINE_MOD_COMPONENTS={launcher:launcher,row:row,update:update,menu:menu,picker:picker,updatePicker:updatePicker};
})();
