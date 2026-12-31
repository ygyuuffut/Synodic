/* MOONSHINE owned presentation; surface and viewDocument are local ports, not native globals. */
(function(surface, viewDocument){
var setTimeout=surface.setTimeout,setInterval=surface.setInterval,requestAnimationFrame=surface.requestAnimationFrame;
/* Portrait Compendium presentation. MOONSHINE owns the unlock window;
   catalog data, validation and detail callbacks cross the LUNAR API. */
(function () {
  "use strict";

  var api = LUNAR.api.moonshine.compendium;
  var log = LUNAR.api.moonshine.logger.scope('MOONSHINE.compendium');
  var families = surface.STG_MOBILE_UI.families.concat([{id:"Ally", color:"#7e57db"}]);
  var types = ["attack", "skill", "power"];
  var sections = [
    { id: "cards", name: "Cards", icon: "collections_bookmark" },
    { id: "upgrades", name: "Upgrades", icon: "manufacturing" },
    { id: "giantesses", name: "Giantesses", icon: "catalog_giantess" },
    { id: "tinies", name: "Tinies", icon: "portrait_outline" }
  ];
  var sortChoices = [["none", "None"], ["asc", "Ascending Cost"], ["desc", "Descending Cost"]];
  var visibleFamilies = Object.create(null), visibleTypes = Object.create(null);
  var sort = "asc", page = "cards", catalog = [];
  var nativeRender = null, nativeOpen = null, nativeClose = null;
  var unlockPrompt = null;
  var syncZoom = surface.STG_MOBILE_UI.syncZoom;
  clearFilters();

  function mobile() {
    return !!(viewDocument.body && viewDocument.body.classList.contains("stg-mobile-ui"));
  }
  function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, function (char) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char];
    });
  }
  function icon(name) {
    return MOONSHINE_CARD_THUMBNAIL.catalogSymbol(name).outerHTML;
  }
  function tool(action, label, symbol, disabled) {
    return '<button type="button" class="stg-ms-header-action" data-mc-action="' + action
      + '" aria-label="' + label + '"' + (disabled ? ' disabled' : '') + '>' + icon(symbol) + '</button>';
  }
  function selectEntries(entries, filters) {
    var familyFlags = filters ? filters.families : visibleFamilies;
    var typeFlags = filters ? filters.types : visibleTypes;
    var order = filters ? filters.sort : sort;
    var everyType = types.every(function (type) { return typeFlags[type]; });
    return entries.filter(function (entry) {
      if (!familyFlags[entry.family]) return false;
      return entry.family === "Item" || entry.family === "Condition" ? everyType : !!typeFlags[entry.type];
    }).sort(function (a, b) {
      if (a.revealed !== b.revealed) return a.revealed ? -1 : 1;
      if (order !== "none") {
        if (a.cost == null && b.cost != null) return 1;
        if (b.cost == null && a.cost != null) return -1;
        if (a.cost != null && b.cost != null && a.cost !== b.cost) return order === "asc" ? a.cost - b.cost : b.cost - a.cost;
      }
      return a.order - b.order;
    });
  }
  function renderCards(body, entries) {
    catalog = [];
    var selected = selectEntries(entries);
    body.innerHTML = '<div class="stg-mc-card-grid">' + (selected.length
      ? MOONSHINE_CARD_THUMBNAIL.slots(selected, function (entry) {
        return catalog.push(entry) - 1;
      })
      : '<p class="stg-mc-empty">No cards match these filters.</p>') + '</div>';
    MOONSHINE_CARD_THUMBNAIL.bindSlots(body, selected);
  }
  function renderUpgrades(body) {
    catalog = [];
    body.innerHTML = '<div class="stg-mc-card-grid">' + (surface.STG_BOONS || []).map(function (upgrade) {
      var index = catalog.push({ name: upgrade.title, type: "power",
        typeLabel: "Upgrade", subtype: "", cost: null, desc: upgrade.desc }) - 1;
      var face = MOONSHINE_CARD_THUMBNAIL.upgrade(upgrade);
      face.classList.add("stg-mc-upgrade");
      face.dataset.cardIndex = index;
      return face.outerHTML;
    }).join("") + '</div>';
  }
  // 010 details are owned overlays. Native playback can temporarily suspend
  // these pages without losing the selected version, focus or list position.
  var catalogRoot = null, stack = [], inspection = null, scanning = false;
  var symbols = {
    roster:"portrait_outline", profile:"catalog_profile", scans:"scanner", gallery:"catalog_album",
    combat:"dev_combat", scenes:"catalog_scene", gameOvers:"movie"
  };
  var views = {profile:"Profile",combat:"Combat",scans:"Scan",gallery:"Gallery",scenes:"Scenes",gameOvers:"Game Overs"};
  function face(row, kind) {
    if(row.fullVersion)return {revealed:false,fullVersion:true};
    var p = row.progress;
    return {revealed:!row.locked,name:row.label||"Undiscovered",image:row.thumb||row.image,blur:row.blur,
      catalogIcon:symbols[kind]||"catalog_info",count:p ? p.got+"/"+p.total : row.variants&&row.variants.length>1 ? String(row.variants.length) : ""};
  }
  function renderRoster(body) {
    var entries=api.roster().map(function (row) {
      return {revealed:!row.locked,card:row.id,thumbnail:face(row,"roster")};
    });
    catalog=[];
    body.innerHTML='<div class="stg-mc-card-grid">'+MOONSHINE_CARD_THUMBNAIL.slots(entries,function(id){
      return catalog.push(id)-1;
    })+'</div>';
    MOONSHINE_CARD_THUMBNAIL.bindSlots(body,entries);
  }
  // Keep the source strings intact. Drop pictographs only in Compendium
  // prose, including joined symbols, flag pairs, keycaps and modifiers.
  function prose(value) {
    return String(value).replace(/[#*0-9]\uFE0F?\u20E3|\p{Regional_Indicator}{2}|(?:\p{Extended_Pictographic}|\p{Emoji_Presentation})[\uFE0E\uFE0F\p{Emoji_Modifier}\u200D\u{E0020}-\u{E007F}]*/gu,'')
      .replace(/[ \t]{2,}/g,' ').trim();
  }
  function element(tag,name,value) {
    var el=document.createElement(tag);
    el.className="MOONSHINE-mc-"+name;
    if (value!=null) el.textContent=typeof value==='string'?prose(value):value;
    return el;
  }
  function fitCatalog() {
    if (!catalogRoot) return;
    var v=LUNAR.api.moonshine.display.viewport();
    catalogRoot.style.zoom=String(1/(v.scale||1));
    catalogRoot.style.width=v.width+'px';catalogRoot.style.height=v.height+'px';
    catalogRoot.style.top=(v.offsetTop||0)+'px';
  }
  function popLayer() {
    var current=stack.pop();
    if(!current)return;
    if(current.finishSlide)current.finishSlide();
    if(current.controller)current.controller.destroy();
    if(current.navObserver)current.navObserver.disconnect();
    current.el.remove();
    if(stack.length)stack[stack.length-1].el.inert=false;
    else if(catalogRoot){catalogRoot.remove();catalogRoot=null;}
    if(current.onClose)current.onClose();
    if(current.focus&&current.focus.isConnected)current.focus.focus({preventScroll:true});
    log.debug('COMPENDIUM_LAYER_CLOSED',{section:current.kind});
  }
  function closeCatalog() {
    if(catalogRoot&&catalogRoot.hidden)api.activate(null,"exit");
    if(inspection){inspection.destroy();inspection=null;}
    if(scanning){MOONSHINE_SCAN.close(false);scanning=false;}
    while(stack.length)popLayer();
  }
  function layer(kind,title) {
    if (!catalogRoot) {
      catalogRoot=element('div','root');catalogRoot.id='MOONSHINE-catalog-root';
      catalogRoot.setAttribute('data-MOONSHINE-owned','');catalogRoot.dataset.msCssLayout='true';catalogRoot.dataset.lunarArchive='';
      document.body.append(catalogRoot);fitCatalog();
    }
    var el=element('div','scrim'),panel=element('section','panel'),header=element('header','header');
    var heading=element('span','heading',title),body=element('div','body'),footer=element('footer','footer');
    var close=element('button','close','Close'),current={el:el,kind:kind,panel:panel,header:header,heading:heading,body:body,footer:footer,focus:document.activeElement};
    panel.setAttribute('role','dialog');panel.setAttribute('aria-label',title);panel.setAttribute('aria-modal','true');
    el.dataset.mcLayer=kind;
    header.append(heading);footer.append(close);panel.append(header,body,footer);el.append(panel);
    MOONSHINE_COMPONENTS.button(close,{size:'regular',style:'translucent',appearance:'panel'});
    function dismiss(){
      if(stack[stack.length-1]!==current||el.inert)return;
      if(current.dismiss)current.dismiss(false);
      else popLayer();
    }
    close.addEventListener('click',dismiss);
    el.addEventListener('keydown',function(event){
      if(event.key==='Escape'){event.preventDefault();dismiss();}
      if(event.key==='Tab'){
        var focusable=Array.from(el.querySelectorAll('button:not(:disabled):not([tabindex="-1"]),[tabindex="0"]')).filter(function(n){return n.getClientRects().length&&!n.closest('[inert]');});
        var first=focusable[0],last=focusable[focusable.length-1];
        if(event.shiftKey&&event.target===first){event.preventDefault();last.focus();}
        if(!event.shiftKey&&event.target===last){event.preventDefault();first.focus();}
      }
      event.stopPropagation();
    });
    el.addEventListener('click',function(event){event.stopPropagation();});
    if(stack.length)stack[stack.length-1].el.inert=true;
    stack.push(current);catalogRoot.append(el);close.focus({preventScroll:true});
    log.debug('COMPENDIUM_LAYER_OPENED',{section:kind});return current;
  }
  // 014 Standard Notice uses the same stack as the opener. Keep it in front
  // through the exit fade, but dispatch the native link in the user's click.
  function showFullVersion(id){
    var top=stack[stack.length-1];
    if(top&&top.kind==='full-version'){
      if(top.noticeId===id)return;
      popLayer();
    }
    if(inspection||scanning||(catalogRoot&&catalogRoot.hidden)){
      api.resolveFullVersion(id,false);return;
    }
    var view=layer('full-version','Full Version Needed'),exit=null;
    view.noticeId=id;
    view.el.classList.add('MOONSHINE-prompt-host');
    view.panel.classList.add('MOONSHINE-prompt-panel');
    view.header.classList.add('MOONSHINE-prompt-title');
    view.body.classList.add('MOONSHINE-prompt-body');
    view.footer.classList.add('MOONSHINE-prompt-actions');
    view.body.id='MOONSHINE-mc-full-copy';view.body.tabIndex=0;
    view.panel.setAttribute('aria-describedby',view.body.id);
    view.body.append(element('p','copy','The content you are trying to view requires the full version of STG.'),
      element('p','copy','Which is available on Patreon.'));
    var patreon=element('button','patreon','Patreon');
    MOONSHINE_COMPONENTS.button(patreon,{size:'regular',style:'solid',appearance:'panel'});
    view.footer.append(patreon);
    view.dismiss=function(accept){
      if(exit||stack[stack.length-1]!==view||view.el.inert||!view.el.isConnected)return;
      exit=MOONSHINE_ANIMATION.fade([view.el],null,0,120);
      exit.finished.then(function(){if(stack[stack.length-1]===view)popLayer();});
      log.info('FULL_VERSION_CHOICE',{id:id,action:accept?'patreon':'close'});
      if(!api.resolveFullVersion(id,accept)&&accept)api.resolveFullVersion(id,false);
    };
    view.onClose=function(){
      if(exit)exit.cancel();
      else api.resolveFullVersion(id,false);
      LUNAR.api.moonshine.timing.release('compendium-full-version');
    };
    patreon.addEventListener('click',function(){view.dismiss(true);});
    view.el.addEventListener('click',function(event){if(event.target===view.el)view.dismiss(false);});
    LUNAR.api.moonshine.timing.acquire('compendium-full-version');
  }
  if(api.subscribeFullVersion)api.subscribeFullVersion(showFullVersion);
  function inspectMedia(items,selected,scene) {
    var list=items.filter(function(x){return !x.locked&&!x.replay&&(x.image||x.video);});
    if(inspection||list.indexOf(selected)<0)return;
    var parent=stack[stack.length-1],previous=document.activeElement;
    var current=MOONSHINE_INSPECTION.create({
      image:selected.image,video:selected.video,label:selected.label,returnLabel:'Return to Compendium',
      gallery:scene?null:list,index:list.indexOf(selected),unavailable:'Image unavailable. You can return to the Compendium.'
    },function(){
      current.dismiss(function(){
        if(current!==inspection)return;
        current.destroy();inspection=null;parent.el.inert=false;
        if(previous&&previous.isConnected)previous.focus({preventScroll:true});
      });
    },function(){log.warn('COMPENDIUM_ART_UNAVAILABLE');});
    inspection=current;parent.el.inert=true;current.mount(catalogRoot);
  }
  function replay(gid,kind,item,index){
    if(!api.activate(gid,kind,item.index,index)){log.warn('COMPENDIUM_REPLAY_UNAVAILABLE',{section:kind});return;}
    if(catalogRoot)catalogRoot.hidden=true;
  }
  function versions(gid,kind,item){
    var view=layer('versions','Select Version');
    view.controller=MOONSHINE_ACCORDION.controller(view.body);
    item.variants.forEach(function(label,i){
      var row=MOONSHINE_ACTION_COMPONENTS.row({id:'version-'+i,category:kind==='gameOvers'?'ending-version':'scene-version',label:label});
      row.card.addEventListener('click',function(){
        if(view.controller.ready(row))replay(gid,kind,item,i);
        else view.controller.request(row);
      });
      view.body.append(row.card);
    });
  }
  function grid(view,rows,kind,open,stacked,parent) {
    var list=element('div',stacked?'hand':'grid');
    rows.forEach(function(row){
      var card=MOONSHINE_CARD_THUMBNAIL.create(face(row,kind));
      if(!row.locked)card.setAttribute('aria-pressed','false');
      card.addEventListener('click',function(){
        if(card.disabled)return;
        if(row.fullVersion){
          if(!card.isConnected||view!==stack[stack.length-1])return;
          card.focus({preventScroll:true});
          log.info('FULL_VERSION_CARD_PRESS',{section:kind});
          api.requestFullVersion();
          return;
        }
        if(view.selected===card){open(row);return;}
        if(view.selected)view.selected.setAttribute('aria-pressed','false');
        view.selected=card;card.setAttribute('aria-pressed','true');
        if(stacked)card.scrollIntoView({inline:'nearest',block:'nearest'});
      });
      list.append(card);
    });
    (parent||view.body).append(list);return list;
  }
  function gallery(view,data){
    var all=data.groups.flatMap(function(group){return group.items;});
    data.groups.forEach(function(group,i){
      var progress=group.fullVersion?'Full version':group.got+'/'+group.total;
      var card=element('section','album'),toggle=element('button','album-toggle');
      toggle.append(MOONSHINE_CARD_THUMBNAIL.catalogSymbol('catalog_album'),
        element('span','album-title',group.title+' ('+progress+')'));
      toggle.setAttribute('aria-expanded','false');
      card.append(toggle);
      var detail=grid(view,group.items,'gallery',function(it){
        if(it.replay)replay(data.id,'gallery',it,0);
        else inspectMedia(all,it);
      },true,card);
      detail.id='MOONSHINE-mc-album-'+i;detail.inert=true;
      toggle.setAttribute('aria-controls',detail.id);
      view.body.append(card);
      var row={card:card,toggle:toggle,detail:detail};
      toggle.addEventListener('click',function(){
        if(view.selected)view.selected.setAttribute('aria-pressed','false');
        view.selected=null;
        var opening=view.controller.state.requested!==row;
        view.controller.request(opening?row:null);
        log.debug('COMPENDIUM_ALBUM_TOGGLE',{index:i,opening:opening,got:group.got,total:group.total,fullVersion:group.fullVersion});
      });
    });
    view.controller=MOONSHINE_ACCORDION.controller(view.body);
  }
  function details(parent,title,rows) {
    if(!rows||!rows.length)return;
    if(title)parent.append(element('h3','section',title));
    rows.forEach(function(r){
      if(Array.isArray(r))parent.append(element('strong','subheading',r[0]),element('p','copy',r[1]));
      else parent.append(element('p','copy',r));
    });
  }
  function fight(data,row) {
    var model=api.section(data.id,'combat',row.index),d=model&&model.detail;
    if(!d)return;
    var v=layer('combat','Combat Details');
    if(d.shots.length)grid(v,d.shots,'combat',function(it){inspectMedia(d.shots,it);},true);
    var text=element('div','text');text.tabIndex=0;
    text.append(element('h2','combat-title',row.label));
    details(text,'',d.rules);
    if(d.effects.length||d.buffs.length)text.append(element('h3','section','Buffs and Debuffs'));
    d.effects.forEach(function(effect){
      var p=element('p','copy');
      p.append(element('em',effect.debuff?'debuff':'buff',effect.name),' – '+prose(effect.description));
      text.append(p);
    });
    details(text,'',d.buffs);
    details(text,'Ability Sequence',d.sequence);details(text,'Abilities',d.abilities);
    v.body.append(text);
  }
  function renderSection(view,data,kind){
    if(view.controller){view.controller.destroy();view.controller=null;}
    view.selected=null;view.body.replaceChildren();view.body.scrollTop=0;
    view.body.dataset.section=kind;
    if(kind==='profile'){
      if(data.bio)view.body.append(element('p','copy',data.bio));
      details(view.body,'',data.stats.filter(function(s){return !/^(HP|LOVE|Affinity)$/i.test(s[0]);}));
      details(view.body,'Characteristics',data.traits);details(view.body,'Body',data.parts);
    }else if(kind==='gallery'){
      gallery(view,data);
    }else if(data.items.length){
      grid(view,data.items,kind,function(it){
        if(kind==='combat')return fight(data,it);
        if(kind==='scans'){
          var next=api.section(data.id,kind,it.index);
          if(next&&next.scan)scanning=MOONSHINE_SCAN.openCompendium(next.scan,function(){scanning=false;view.el.inert=false;});
          if(scanning)view.el.inert=true;
          return;
        }
        if(!it.replay)return inspectMedia([it],it,true);
        if(it.variants.length>1)versions(data.id,kind,it);
        else replay(data.id,kind,it,0);
      });
    }
    if(!view.body.children.length)view.body.append(element('p','group','Nothing here yet.'));
  }
  // 010 A02. Keep the identity and navigation mounted while replacing only the page.
  function informationTabs(view,data) {
    var nav=element('div','nav'),active=null,enabled=[];
    nav.setAttribute('role','tablist');nav.setAttribute('aria-label','Giantess Information');
    view.body.id='MOONSHINE-mc-page';
    view.panel.insertBefore(nav,view.body);
    function reveal(){
      if(!active||!nav.clientWidth)return;
      nav.scrollLeft=active.offsetLeft+(active.offsetWidth-nav.clientWidth)/2;
    }
    // Measure both natural label widths, including any interrupted transition.
    // Keep aria selection and focus synchronous. The observer follows the moving tab.
    var motions=[];
    function labelFrame(label){
      var style=getComputedStyle(label);
      return {width:style.width,marginInlineStart:style.marginInlineStart,opacity:style.opacity,textOverflow:'clip'};
    }
    function select(tab){
      if(tab.disabled)return;
      if(tab===active){reveal();return;}
      var id=tab.dataset.view,model=id==='profile'?data:api.section(data.id,id);
      if(!model){log.warn('COMPENDIUM_SECTION_UNAVAILABLE',{section:id});return;}
      var animate=active&&tab.animate&&!matchMedia('(prefers-reduced-motion: reduce)').matches;
      var labels=animate?enabled.map(function(button){return button.lastElementChild;}):[];
      var start=labels.map(labelFrame);
      motions.forEach(function(motion){motion.cancel();});motions=[];
      if(active){
        view.navObserver.unobserve(active);
        active.setAttribute('aria-selected','false');active.tabIndex=-1;
        log.debug('COMPENDIUM_SECTION_SELECTED',{section:id});
      }
      active=tab;tab.setAttribute('aria-selected','true');tab.tabIndex=0;
      if(animate){
        var end=labels.map(labelFrame);
        LUNAR.api.moonshine.timing.ui(function(){
          labels.forEach(function(label,i){
            if(start[i].width!==end[i].width||start[i].opacity!==end[i].opacity){
              motions.push(label.animate([start[i],end[i]],{duration:200,easing:'ease'}));
            }
          });
        });
      }
      view.body.setAttribute('role','tabpanel');view.body.setAttribute('aria-labelledby',tab.id);
      view.body.tabIndex=0;
      renderSection(view,model,id);
      view.navObserver.observe(tab);reveal();
    }
    Object.keys(views).forEach(function(id){
      var tab=element('button','tab');
      tab.id='MOONSHINE-mc-tab-'+id;tab.dataset.view=id;tab.tabIndex=-1;
      tab.setAttribute('role','tab');tab.setAttribute('aria-label',views[id]);
      tab.setAttribute('aria-controls',view.body.id);tab.setAttribute('aria-selected','false');
      tab.append(MOONSHINE_CARD_THUMBNAIL.catalogSymbol(symbols[id]),element('span','tab-label',views[id]));
      tab.disabled=!data.available[id];
      if(!tab.disabled)enabled.push(tab);
      tab.addEventListener('click',function(){select(tab);});
      nav.append(tab);
    });
    if(!enabled.length){
      view.body.append(element('p','empty','Nothing to See Here'));
      return;
    }
    nav.addEventListener('keydown',function(event){
      var index=enabled.indexOf(active),count=enabled.length;
      switch(event.key){
        case 'Home':index=0;break;
        case 'End':index=count-1;break;
        case 'ArrowLeft':index=(index+count-1)%count;break;
        case 'ArrowRight':index=(index+1)%count;break;
        default:return;
      }
      event.preventDefault();select(enabled[index]);active.focus({preventScroll:true});
    });
    view.navObserver=new ResizeObserver(reveal);
    view.navObserver.observe(nav);
    select(enabled[0]);
  }
  // Only a gesture starting on the unoccupied scrim can turn a page.
  // Do not change the touch-action of the scrollable tabs or gallery.
  function profileGestures(view,gid) {
    var start=null;
    function cancel(){start=null;}
    function horizontal(touch){
      var dx=touch.clientX-start.clientX,dy=touch.clientY-start.clientY;
      return Math.abs(dx)>1.5*Math.abs(dy)?dx:0;
    }
    view.el.addEventListener('touchstart',function(e){
      start=e.target===view.el&&e.touches.length===1&&!view.finishSlide?e.touches[0]:null;
    },{passive:true});
    view.el.addEventListener('touchcancel',cancel);
    view.el.addEventListener('touchmove',function(e){
      if(!start||e.touches.length!==1)return cancel();
      if(e.cancelable&&Math.abs(horizontal(e.touches[0]))>8)e.preventDefault();
    },{passive:false});
    view.el.addEventListener('touchend',function(e){
      if(!start||e.touches.length||view.el.inert||stack[stack.length-1]!==view)return cancel();
      var dx=horizontal(e.changedTouches[0]);cancel();
      if(Math.abs(dx)<36)return;
      if(e.cancelable)e.preventDefault();
      var roster=api.roster().filter(function(r){return !r.locked;});
      var index=roster.findIndex(function(r){return r.id===gid;}),step=dx<0?1:-1;
      if(index>=0&&roster[index+step])information(roster[index+step].id,view,step);
    },{passive:false});
  }
  function slideProfile(view,old,step) {
    if(!view.panel.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
    old.inert=true;old.setAttribute('aria-hidden','true');
    old.querySelectorAll('[id]').forEach(function(el){el.removeAttribute('id');});
    view.el.prepend(old);
    var distance=step*LUNAR.api.moonshine.display.viewport().width;
    function at(x){return {transform:'translateX('+x+'px)'};}
    LUNAR.api.moonshine.timing.ui(function(){
      var timing={duration:300,easing:'cubic-bezier(.25,.1,.25,1)',fill:'both'};
      var outgoing=old.animate([at(0),at(-distance)],timing);
      var incoming=view.panel.animate([at(distance),at(0)],timing);
      function finish(){
        if(!view.finishSlide)return;
        view.finishSlide=null;old.remove();outgoing.cancel();incoming.cancel();
      }
      view.finishSlide=finish;
      incoming.finished.then(finish,finish);
    });
  }
  function information(gid,previous,step) {
    var data=api.section(gid,'profile');if(!data)return;
    if(previous){
      if(previous.navObserver)previous.navObserver.disconnect();
      stack.pop();previous.el.remove();
    }
    var v=layer('profile','Giantess Information'),p=data.progress;
    if(previous){
      v.focus=previous.focus;v.el.style.animation='none';
      log.debug('COMPENDIUM_PROFILE_SWITCHED',{direction:step>0?'next':'previous'});
    }
    v.header.append(element('span','progress',p.got+' / '+p.total));
    var top=element('div','top'),image=element('img','portrait'),summary=element('div','summary');
    image.alt='';if(data.image)image.src=data.image;
    var progress=element('div','line','Discovery Progress');
    progress.append(element('span','percent',(p.total?100*p.got/p.total:0).toFixed(1)+'%'));
    summary.append(element('strong','name',data.label),element('em','tagline',data.title),progress);
    var stats=element('div','stats');
    [['HP','save_hp'],['LOVE','profile_affinity']].forEach(function(pair){
      var record=data.stats.find(function(s){return s[0].toUpperCase()===pair[0]||(pair[0]==='LOVE'&&s[0]==='Affinity');});
      var values=record?record[1].split('/').map(Number):[],isHealth=pair[0]==='HP',canSwitch=isHealth&&values[1]>0;
      var pill=element(canSwitch?'button':'span','stat'),number=element('span','actual',record?record[1].split('/')[0].trim():'—');
      var symbol=MOONSHINE_SYMBOLS.outlined(pair[1]);
      symbol.setAttribute('viewBox','0 -1 1 1');
      pill.append(symbol,number);stats.append(pill);
      pill.setAttribute('aria-label',pair[0]+': '+(record?record[1]:'—'));
      if(canSwitch){
        var ratio=values[0]/values[1];
        pill.dataset.hp=ratio<=.2?'low':ratio>=1?'full':'normal';
        pill.addEventListener('click',function(){
          number.textContent=number.textContent.includes('%')?String(values[0]):(ratio*100).toFixed(1)+'%';
        });
      }
    });
    summary.append(stats);top.append(image,summary);v.panel.insertBefore(top,v.body);
    informationTabs(v,data);
    profileGestures(v,gid);
    if(previous){
      slideProfile(v,previous.panel,step);
      var selected=v.panel.querySelector('[aria-selected=true]');
      if(selected)selected.focus({preventScroll:true});
    }
  }
  // 042 Display-Card-Detail-New-Nest. Only the two interior pages move.
  // Keep both nodes and their translated copy for the inspection lifetime.
  function stackGlyph(){
    var ns='http://www.w3.org/2000/svg',icon=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    icon.setAttribute('class','MOONSHINE-mc-stack');
    icon.setAttribute('aria-hidden','true');icon.setAttribute('focusable','false');
    icon.setAttribute('viewBox','0 -1 1 1');
    path.setAttribute('fill','currentColor');
    path.setAttribute('d','M0.5,-0.451L0.042,-0.68L0.5,-0.909L0.958,-0.68L0.5,-0.451ZM0.5,-0.272L0.067,-0.488L0.157,-0.536L0.5,-0.366L0.843,-0.536L0.933,-0.488L0.5,-0.272ZM0.5,-0.092L0.067,-0.308L0.157,-0.356L0.5,-0.186L0.843,-0.356L0.933,-0.308L0.5,-0.092ZM0.5,-0.546L0.771,-0.68L0.5,-0.814L0.23,-0.68L0.5,-0.546Z');
    icon.append(path);return icon;
  }
  function nestedHost(data){
    var h=data.host,uses=h.uses,hero=element('div','host'),numbers=element('div','numbers');
    var cost=element('b','cost',h.cost?h.cost.magnitude:'0');cost.dataset.kind=h.cost?h.cost.kind:'zero';
    cost.setAttribute('aria-label','Cost '+(h.cost?h.cost.value:0));
    var health=uses&&uses.kind==='ally-health';
    var count=element('span','uses',uses&&(health||uses.kind==='limited')?uses.remaining+'/'+uses.maximum:'Inf.');
    if(health)count.setAttribute('aria-label','HP '+count.textContent);
    numbers.translate=false;numbers.append(cost,count);
    var art=element('div','art');
    if(h.image){
      var image=document.createElement('img');
      image.alt='';image.draggable=false;
      image.addEventListener('error',function(){image.remove();},{once:true});
      var src=LUNAR.api.moonshine.cards.art(h.image,256,210);
      if(src){image.src=src;art.append(image);}
    }
    var copy=element('div','description');copy.tabIndex=0;
    copy.append(element('div','copy',data.description));
    if(data.quote)copy.append(element('em','quote',data.quote));
    if(data.speaker)copy.append(element('em','speaker',data.speaker));
    var category=data.category.replace(/^[a-z]/,function(ch){return ch.toUpperCase();});
    var caption=element('div','caption');
    caption.append(element('div','title',h.name),element('div','category',category));
    hero.append(numbers,art,caption,copy);
    return hero;
  }
  function showContainer(data,slot){
    var key=slot.dataset.lunarSourceKey,cards=LUNAR.api.moonshine.cards,h=data.host;
    var el=element('div','scrim'),panel=element('section','panel'),body=element('div','body'),track=element('div','track');
    var header=element('header','header'),footer=element('footer','footer'),view={el:el,panel:panel};
    var opener=document.activeElement,host=nestedHost(data),grid=null,active=host,other;
    el.dataset.mcLayer='container';
    panel.setAttribute('role','dialog');panel.setAttribute('aria-modal','true');
    panel.tabIndex=0;panel.dataset.cardPage='1';
    panel.setAttribute('aria-label','Nested Card Info, '+h.name);
    panel.style.setProperty('--mc-accent',MOONSHINE_CARD_THUMBNAIL.color(h.family));
    panel.toggleAttribute('data-ms-ally',h.family==='Ally');
    header.append(element('span','heading','Nested Card Info'));footer.append(stackGlyph());
    track.append(host);body.append(track);panel.append(header,body,footer);el.append(panel);slot.append(el);
    function outcomes(){
      var list=element('div','grid');
      data.outcomes.forEach(function(row,index){
        var card=MOONSHINE_CARD_THUMBNAIL.create(row.thumbnail,{onActivate:function(){
          if(active!==list||el.inert||busy()||!cards.inspectOutcome(key,index))return;
          view.returnCard=card;view.childName=row.thumbnail.name;
          log.debug('NESTED_CARD_INSPECT',{index:index});
        }});
        var odds=element('span','chance',row.percent.toFixed(2)+'%');odds.translate=false;
        card.setAttribute('aria-label',card.getAttribute('aria-label')+', '+odds.textContent);
        card.append(odds);list.append(card);
      });
      return list;
    }
    var busy=MOONSHINE_DECK_CHANGE.swipe(body,slot,track,{
      prepare:function(direction){
        if(!grid)grid=outcomes();
        other=active===host?grid:host;
        other.style.left=direction*100+'%';
        other.inert=true;
        if(other.parentNode!==track)track.append(other);
        panel.setAttribute('data-deck-moving','');
      },
      blend:function(amount,snap){
        panel.toggleAttribute('data-mc-snap',snap);
        var blend=active===host?amount:1-amount;
        panel.style.borderColor='color-mix(in srgb,var(--mc-host-border),#7e57db '+blend*100+'%)';
      },
      finish:function(changed){
        if(changed){
          if(slot.isConnected&&!el.inert)panel.focus({preventScroll:true});
          active.remove();active=other;active.style.left='';active.inert=false;
          panel.dataset.cardPage=active===host?'1':'2';
          panel.setAttribute('aria-label','Nested Card Info, '+h.name+(active===host?'':' Contents'));
          if(panel.isConnected)log.debug('NESTED_CARD_PAGE',{page:Number(panel.dataset.cardPage)});
        }else other.remove();
        panel.style.borderColor='';
        panel.removeAttribute('data-mc-snap');
        panel.removeAttribute('data-deck-moving');
      }
    });
    function close(){
      if(el.inert||busy()||!cards.dismissPopup(key))return;
      log.info('NESTED_CARD_CLOSE',{page:Number(panel.dataset.cardPage)});
      if(opener&&opener.isConnected&&opener.closest('button')&&!opener.closest('[inert]'))opener.focus({preventScroll:true});
    }
    slot.addEventListener('dragstart',function(e){e.preventDefault();});
    slot.addEventListener('click',function(e){
      e.stopPropagation();
      if(e.target===slot||e.target===el)close();
    });
    slot.addEventListener('keydown',function(e){
      e.stopPropagation();
      if(e.key==='Escape'){e.preventDefault();close();}
      if(e.key==='Tab'){
        var nodes=[panel].concat(Array.from(active.querySelectorAll('button,[tabindex="0"]')));
        var pos=nodes.indexOf(document.activeElement),step=e.shiftKey?-1:1;
        e.preventDefault();nodes[(pos+step+nodes.length)%nodes.length].focus();
      }
    });
    return view;
  }
  function mountContainer(slot){
    var view=slot._nestedCard,first=!view;
    if(first){
      var data=LUNAR.api.moonshine.cards.change(slot.dataset.lunarSourceKey);
      if(!data||data.kind!=='container')return;
      view=slot._nestedCard=showContainer(data,slot);
      slot.setAttribute('data-deck-mounted','');
      log.debug('NESTED_CARD_MOUNT',{outcomes:data.outcomes.length});
    }
    var covered=slot.dataset.lunarControlRole==='cards.containerBackdrop';
    if(first||view.el.inert!==covered){
      view.el.inert=covered;
      queueMicrotask(function(){
        if(!slot.isConnected||view.el.inert!==covered)return;
        if(covered){
          // Catalog previews have no combat controller to focus the
          // child. Escape and Tab must stay with the frontmost dialog.
          var child=slot.parentNode.querySelector(':scope > [data-lunar-control-role="cards.detailBackdrop"]');
          if(child&&!child.contains(document.activeElement)){
            child.tabIndex=0;child.setAttribute('role','dialog');child.setAttribute('aria-modal','true');
            child.setAttribute('aria-label',view.childName||'Card Details');
            child.focus({preventScroll:true});
          }
          return;
        }
        var focus=view.returnCard||view.panel;
        if(focus.isConnected)focus.focus({preventScroll:true});
        view.returnCard=null;view.childName=null;
      });
    }
  }
  window.MOONSHINE_NESTED_CARD=Object.freeze({mount:mountContainer});
  window.addEventListener('resize',fitCatalog);
  if(window.visualViewport)window.visualViewport.addEventListener('resize',fitCatalog);

  function buildShell(root) {
    root.classList.add("stg-mobile-compendium");
    root.innerHTML = '<div class="stg-mc-shell" data-lunar-archive>'
      + '<div class="stg-ms-tabs stg-mc-tabs" role="tablist" aria-label="Compendium sections" style="--ms-settings-tab-steps:'
      + Math.max(1, sections.length - 1) + '">'
      + sections.map(function (section) {
        return '<button type="button" role="tab" id="stg-mc-tab-' + section.id + '" class="stg-ms-tab"'
          + ' data-mc-section="' + section.id + '" aria-label="' + section.name + '" aria-controls="stg-mc-content">'
          + icon(section.icon) + '<span>' + section.name + '</span></button>';
      }).join("") + '</div><section class="stg-ms-panel">'
      + '<header class="stg-ms-header"><h2 class="stg-ms-title"></h2><div class="stg-mc-header-tools"></div></header>'
      + '<div id="stg-mc-content" class="stg-ms-body stg-mc-content" role="tabpanel" tabindex="0"></div>'
      + '<footer class="stg-ms-footer"><button type="button" class="stg-ms-back" data-mc-action="back">Close</button></footer>'
      + '</section></div>';
    if (!root._stgMcBound) {
      root.addEventListener("click", onRootClick);
      root.addEventListener("keydown", onRootKey);
      root._stgMcBound = true;
    }
  }
  function render() {
    var root = viewDocument.getElementById("stg-compendium");
    if (!root || !mobile()) return;
    if (catalogRoot && catalogRoot.hidden) {
      catalogRoot.hidden=false;
      if (root.querySelector(".stg-mc-shell")) return;
    }
    if (!root.querySelector(".stg-mc-shell")) buildShell(root);
    var tabs = root.querySelector(".stg-mc-tabs");
    var index = sections.findIndex(function (section) { return section.id === page; });
    tabs.style.setProperty("--ms-settings-tab-index", index);
    tabs.dataset.activeTab = page;
    tabs.querySelectorAll("[role=tab]").forEach(function (tab) {
      var selected = tab.dataset.mcSection === page;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
    var title = root.querySelector(".stg-ms-title");
    if (title._sourceTitle !== sections[index].name) {
      title.textContent = sections[index].name;
      title._sourceTitle = sections[index].name;
    }
    var entries = page === "cards" ? api.catalog() : [];
    var complete = (page === "cards" || page === "giantesses") && (api.cardsUnlocked()
      || entries.length > 0 && entries.every(function (entry) { return entry.revealed; }));
    var tools = root.querySelector(".stg-mc-header-tools");
    var actionSet = page + ":" + complete;
    if (tools.dataset.mcActions !== actionSet) {
      tools.dataset.mcActions = actionSet;
      tools.innerHTML = page === "cards" ? tool("unlock", complete ? "All cards unlocked" : "Unlock cards",
        complete ? "lock_open" : "lock", complete) + tool("sort", "Sort by", "filter_list")
        + tool("categories", "Card categories", "filter_alt") + tool("reset", "Reset card filters", "history")
        : page === "giantesses" ? tool("unlock",complete?"All giantesses unlocked":"Unlock giantesses",complete?"lock_open":"lock",complete) : "";
    }
    var body = root.querySelector(".stg-mc-content");
    body.setAttribute("aria-labelledby", "stg-mc-tab-" + page);
    if (page === "cards") renderCards(body, entries);
    else if (page === "upgrades") renderUpgrades(body);
    else if (page === "giantesses") renderRoster(body);
    else {
      catalog = [];
      body.innerHTML = '<p class="stg-mc-coming-soon">Coming Soon</p>';
    }
    body.scrollTop = 0;
    syncZoom(root);
  }

  function clearFilters() {
    var filters = defaultFilters();
    visibleFamilies = filters.families; visibleTypes = filters.types; sort = filters.sort;
  }
  function defaultFilters() {
    return { families: Object.fromEntries(families.map(function (family) { return [family.id, true]; })),
      types: Object.fromEntries(types.map(function (type) { return [type, true]; })), sort: "asc" };
  }
  function bindDeckTools(layer, entries, draw) {
    var filters = defaultFilters();
    var dismissOptions = null;
    function update() { draw(layer.readOnly ? entries : selectEntries(entries, filters)); }
    var tools = document.createElement('div');
    tools.className = 'MOONSHINE-story-profile-tools';
    function activate(button) {
      var action = button.dataset.msDeckTool;
      if (button.disabled) return;
      if (action === 'reset') { filters = defaultFilters();update();return; }
      dismissOptions = showOptions(action, { filters: filters, opener: button, panel: layer.panel, owner: layer.owner, apply: function (value) { filters = value;update(); } });
    }
    [['sort','Sort cards','filter_list'],['categories','Filter cards','filter_alt'],['reset','Reset card filters','history']]
      .forEach(function (item) {
        var button = document.createElement('button');
        button.type = 'button';button.className = 'MOONSHINE-story-profile-icon-button';button.dataset.msDeckTool = item[0];
        button.setAttribute('aria-label', item[1]);button.append(MOONSHINE_SYMBOLS.outlined(item[2]));
        button.disabled = !!layer.readOnly;
        if (!layer.owner) button.addEventListener('click', function () { activate(button); });
        tools.append(button);
      });
    layer.header.append(tools);
    update();
    return { activate: activate, close: function () { if (dismissOptions) dismissOptions(); } };
  }
  function populateDeck(layer) {
    var entries = LUNAR.api.moonshine.cards.deck();
    var grid = document.createElement('div');
    grid.className = 'MOONSHINE-story-profile-cards';
    layer.body.append(grid);
    bindDeckTools(layer, entries, function (visible) {
      var cards = visible.map(function (entry) {
        return MOONSHINE_CARD_THUMBNAIL.create(entry.thumbnail, { onActivate: function () { LUNAR.api.moonshine.cards.inspect(entry.card); } });
      });
      if (!cards.length) {
        var empty = document.createElement('p');
        empty.className = 'MOONSHINE-story-profile-empty';
        empty.textContent = 'No cards match these filters.';
        cards.push(empty);
      }
      grid.replaceChildren.apply(grid, cards);
      layer.body.scrollTop = 0;
    });
  }
  function setPage(id) {
    log.info('COMPENDIUM_TAB',{tab:id});
    page = id;
    if (page==="giantesses") api.activate(null,"visit");
    render();
  }
  async function switchPage(root, id) {
    root._stgMcRequested = id;
    if (root._stgMcSwitching || id === page) return;
    var visible = document.getElementById("MOONSHINE-stg-compendium");
    if (!visible) {
      setPage(id);
      return;
    }
    var body = visible.querySelector("#MOONSHINE-stg-mc-content");
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPage(id);
      await MOONSHINE_RUNTIME.refresh({ domains: [], localTargets: [root] });
      body.scrollTop = 0;
      return;
    }
    var moving = [visible.querySelector('[data-ms-class~="stg-ms-title"]'),
      visible.querySelector('[data-ms-class~="stg-mc-header-tools"]'), body];
    root._stgMcSwitching = true;
    body.inert = moving[1].inert = true;
    var fade;
    try {
      while (root.isConnected && visible.isConnected && page !== root._stgMcRequested) {
        fade = MOONSHINE_ANIMATION.fade(moving, 1, 0, MOONSHINE_ACCORDION.fadeMs);
        await fade.finished;
        if (!root.isConnected || !visible.isConnected) return;
        setPage(root._stgMcRequested);
        await MOONSHINE_RUNTIME.refresh({ domains: [], localTargets: [root] });
        if (!root.isConnected || !visible.isConnected) return;
        body.scrollTop = 0;
        var incoming = MOONSHINE_ANIMATION.fade(moving, 0, 1, MOONSHINE_ACCORDION.fadeMs);
        fade.cancel();
        fade = incoming;
        await fade.finished;
        fade.cancel();
      }
    } finally {
      if (fade) fade.cancel();
      body.inert = moving[1].inert = false;
      root._stgMcSwitching = false;
    }
  }
  function onRootKey(event) {
    var tab = event.target.closest("[data-mc-section]");
    if (!tab || !["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    var index = sections.findIndex(function (section) { return section.id === tab.dataset.mcSection; });
    if (event.key === "Home") index = 0;
    else if (event.key === "End") index = sections.length - 1;
    else index = (index + sections.length + (event.key === "ArrowRight" ? 1 : -1)) % sections.length;
    var id = sections[index].id;
    switchPage(event.currentTarget, id);
    var target = document.getElementById("MOONSHINE-stg-mc-tab-" + id);
    if (target) target.focus({ preventScroll: true });
  }
  function onRootClick(event) {
    var tab = event.target.closest("[data-mc-section]");
    if (tab) { switchPage(event.currentTarget, tab.dataset.mcSection); return; }
    var card = event.target.closest("[data-card-index]");
    if (card) {
      log.debug('COMPENDIUM_CARD_INPUT',{index:Number(card.dataset.cardIndex),tab:page});
      if (card.disabled) return;
      var record=catalog[Number(card.dataset.cardIndex)];
      if (page==="giantesses") return information(record);
      // Share the same preview source and guarded child command as the deck.
      LUNAR.api.moonshine.cards.inspect(record);
      return;
    }
    var action = event.target.closest("[data-mc-action]");
    if (!action) return;
    log.debug('COMPENDIUM_INPUT',{action:action.dataset.mcAction,tab:page});
    switch (action.dataset.mcAction) {
      case "reset": clearFilters(); render(); break;
      case "unlock": showUnlock(); break;
      case "categories": showOptions("categories"); break;
      case "sort": showOptions("sort"); break;
      case "back": if (typeof surface.stgCloseCompendium === "function") surface.stgCloseCompendium(); break;
    }
  }

  function removeNotice() {
    MOONSHINE_POPUPS.clear("compendium");
  }
  function announceUnlock(success) {
    removeNotice();
    MOONSHINE_POPUPS.show({ scope: "compendium", tone: success ? "success" : "error",
      title: success ? "Compendium Passkey Verified" : "Incorrect Passkey",
      detail: success ? "Compendium has been unlocked" : "Please try again" });
  }
  function closeModal() {
    if (unlockPrompt) unlockPrompt.close();
    var modal = viewDocument.getElementById("stg-mc-modal");
    if (modal) modal.remove();
  }
  function showUnlock() {
    if (api.cardsUnlocked()) return;
    closeModal();
    unlockPrompt = MOONSHINE_TEXT_PROMPT.open({
      title: "Unlocking Compendium…", type: "password", maxLength: 12,
      inputLabel: "Compendium passkey", placeholder: "type passkey inside",
      confirmLabel: "Confirm", inputIcon: MOONSHINE_SYMBOLS.outlined("key"),
      theme: "danger", layout: "confirmation",
      onClose: function () { unlockPrompt = null; },
      onSubmit: function (value, prompt) {
        var result = api.unlockCards(value);
        if (result.success) { prompt.close(); render(); }
        else prompt.retry();
        announceUnlock(result.success);
      }
    });
  }
  function modalShell(kind, title, tools, content) {
    closeModal();
    var modal = viewDocument.createElement("div");
    modal.id = "stg-mc-modal";
    modal.className = "stg-mc-guide-modal";
    modal.dataset.mcPicker = kind;
    modal.innerHTML = '<section class="stg-ms-panel" role="dialog" aria-modal="true" aria-labelledby="stg-mc-dialog-title">'
      + '<header class="stg-ms-header"><h2 id="stg-mc-dialog-title" class="stg-ms-title">'
      + title + '</h2><div class="stg-mc-header-tools">' + tools + '</div></header>'
      + '<div class="stg-ms-body stg-mc-picker-body">' + content + '</div>'
      + '<footer class="stg-ms-footer"><button type="button" class="stg-ms-back" data-mc-apply>Apply</button></footer>'
      + '</section>';
    viewDocument.body.appendChild(modal);
    syncZoom(modal);
    return modal;
  }
  function showOptions(kind, deck) {
    log.debug('CARD_FILTER_OPEN',{kind:kind,deck:!!deck});
    var categories = kind === "categories";
    var familyDraft = Object.assign({}, deck ? deck.filters.families : visibleFamilies);
    var typeDraft = Object.assign({}, deck ? deck.filters.types : visibleTypes);
    var draftSort = deck ? deck.filters.sort : sort;
    var rows = "";
    if (categories) {
      var entries = families.map(function (family) {
        return { id: family.id, name: family.id === "Balance" ? family.label : family.id, color: family.color };
      }).concat(types.map(function (type) { return { id: type, name: type[0].toUpperCase() + type.slice(1) }; }));
      rows = entries.map(function (entry) {
        var label = "Show " + entry.name + " Cards";
        var draft = entry.color ? familyDraft : typeDraft;
        return '<label class="stg-ms-switch-row stg-mc-option"><span>Show <b' + (entry.id === 'Ally' ? ' data-ms-ally' : entry.color ? ' style="color:'
          + entry.color + '"' : '') + '>' + escapeHtml(entry.name) + '</b> Cards</span>'
          + '<button type="button" role="switch" class="stg-ms-switch" aria-label="' + escapeHtml(label)
          + '" aria-checked="' + draft[entry.id] + '" data-mc-switch="' + entry.id + '"><span aria-hidden="true"></span></button></label>';
      }).join("");
    } else {
      var sortLabel = sortChoices.find(function (choice) { return choice[0] === draftSort; })[1];
      rows = '<div class="stg-ms-scene-filter stg-mc-sort-choice"><span>Sort by</span><div data-ms-dropdown="small">'
        + '<button type="button" data-ms-dropdown-trigger aria-label="Sort by: ' + sortLabel
        + '" aria-expanded="false" aria-controls="stg-mc-sort-options"><span>' + sortLabel
        + '</span></button><div data-ms-dropdown-options id="stg-mc-sort-options" hidden><div data-ms-dropdown-list>'
        + sortChoices.map(function (choice) { return '<button type="button" data-ms-dropdown-option data-mc-sort="'
          + choice[0] + '" aria-pressed="' + (choice[0] === draftSort) + '">' + choice[1] + '</button>'; }).join("")
        + '</div></div></div></div>';
    }
    var modal = modalShell(kind, categories ? "Categories to Display…" : "Sort by…",
      categories ? tool("all", "Display all categories", "done_all") + tool("none", "Display no categories", "deselect") : "", rows);
    if (deck) { modal.dataset.storyDeckPicker = deck.owner || '';deck.panel.inert = true; }
    function dismiss() {
      closeModal();
      if (deck) { deck.panel.inert = false;if (deck.opener.isConnected) deck.opener.focus({ preventScroll: true }); }
    }
    var trigger = modal.querySelector("[data-ms-dropdown-trigger]");
    function expand(open) {
      trigger.setAttribute("aria-expanded", String(open));
      modal.querySelector("[data-ms-dropdown-options]").hidden = !open;
    }
    modal.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      event.preventDefault();
      if (trigger && trigger.getAttribute("aria-expanded") === "true") expand(false);
      else dismiss();
    });
    modal.addEventListener("click", function (event) {
      if (event.target === modal) { dismiss(); return; }
      if (event.target.closest("[data-mc-apply]")) {
        if (deck) { dismiss(); deck.apply({ families: familyDraft, types: typeDraft, sort: draftSort });return; }
        visibleFamilies = familyDraft;
        visibleTypes = typeDraft;
        sort = draftSort;
        closeModal();
        render();
        return;
      }
      var toggle = event.target.closest("[data-mc-switch]");
      if (toggle) {
        var id = toggle.dataset.mcSwitch;
        var draft = Object.prototype.hasOwnProperty.call(familyDraft, id) ? familyDraft : typeDraft;
        draft[id] = !draft[id];
        toggle.setAttribute("aria-checked", String(draft[id]));
        return;
      }
      var all = event.target.closest('[data-mc-action="all"], [data-mc-action="none"]');
      if (all) {
        var enabled = all.dataset.mcAction === "all";
        Object.keys(familyDraft).forEach(function (id) { familyDraft[id] = enabled; });
        Object.keys(typeDraft).forEach(function (id) { typeDraft[id] = enabled; });
        modal.querySelectorAll("[data-mc-switch]").forEach(function (node) { node.setAttribute("aria-checked", String(enabled)); });
      }
      if (!trigger) return;
      if (event.target.closest("[data-ms-dropdown-trigger]")) {
        expand(trigger.getAttribute("aria-expanded") !== "true");
        return;
      }
      var option = event.target.closest("[data-mc-sort]");
      if (option) {
        draftSort = option.dataset.mcSort;
        trigger.firstElementChild.textContent = option.textContent;
        trigger.setAttribute("aria-label", "Sort by: " + option.textContent);
        modal.querySelectorAll("[data-mc-sort]").forEach(function (node) {
          node.setAttribute("aria-pressed", String(node === option));
        });
      }
      expand(false);
    });
    return function () { if (modal.isConnected) dismiss(); };
  }
  function installHooks() {
    var resetFn = surface.stgResetCompendium;
    if (typeof resetFn === "function" && !resetFn._stgMobileCompendiumResetHook) {
      var wrappedReset = function () {
        if (!mobile()) return resetFn.apply(this, arguments);
        return surface.stgShowConfirmModal({
          title: "Reset the Compendium?",
          body: "All discovered cards, items, conditions, giantesses and scenes will be locked again. This cannot be undone.",
          cancelLabel: "Cancel", okLabel: "Reset", danger: true,
          onConfirm: function () {
              if (!api.reset()) return;
              closeCatalog();page="cards";
              clearFilters();
              if (viewDocument.getElementById("stg-compendium") && typeof surface.stgRenderCompendium === "function") {
                surface.stgRenderCompendium();
              }
              removeNotice();
              MOONSHINE_POPUPS.show({ scope: "compendium", tone: "reset",
                title: "Compendium Reset Complete", detail: "Compendium has been locked" });
          }
        });
      };
      wrappedReset._stgMobileCompendiumResetHook = true;
      surface.stgResetCompendium = wrappedReset;
    }
    var renderFn = surface.stgRenderCompendium;
    if (typeof renderFn === "function" && !renderFn._stgMobileCompendiumHook) {
      nativeRender = renderFn;
      var wrappedRender = function () {
        if (mobile()) return render();
        return nativeRender.apply(this, arguments);
      };
      wrappedRender._stgMobileCompendiumHook = true;
      surface.stgRenderCompendium = wrappedRender;
    }
    var openFn = surface.stgOpenCompendium;
    if (typeof openFn === "function" && !openFn._stgMobileCompendiumHook) {
      nativeOpen = openFn;
      var wrappedOpen = function () {
        if (mobile()) { closeCatalog(); page = "cards"; log.info('COMPENDIUM_OPEN'); }
        return nativeOpen.apply(this, arguments);
      };
      wrappedOpen._stgMobileCompendiumHook = true;
      surface.stgOpenCompendium = wrappedOpen;
    }
    var closeFn = surface.stgCloseCompendium;
    if (typeof closeFn === "function" && !closeFn._stgMobileCompendiumHook) {
      nativeClose = closeFn;
      var wrappedClose = function () { closeCatalog(); closeModal(); removeNotice(); return nativeClose.apply(this, arguments); };
      wrappedClose._stgMobileCompendiumHook = true;
      surface.stgCloseCompendium = wrappedClose;
    }
  }
  function mount() {
    installHooks();
    var root = viewDocument.getElementById("stg-compendium");
    if (!root || !mobile()) return;
    if (!root.classList.contains("stg-mobile-compendium")) render();
    else syncZoom(root);
    syncZoom(viewDocument.getElementById("stg-mc-modal"));
  }
  function cleanup() {
    closeCatalog();
    closeModal();
    removeNotice();
    var root = viewDocument.getElementById("stg-compendium");
    if (!root || !root.classList.contains("stg-mobile-compendium")) return;
    root.classList.remove("stg-mobile-compendium");
    root.style.zoom = "";
    if (nativeRender) nativeRender();
  }
  surface.STG_MOBILE_COMPENDIUM = { mount: mount, cleanup: cleanup, populateDeck: populateDeck, bindDeckTools: bindDeckTools };
  installHooks();
})();

})(window.MOONSHINE_WORKSPACE.window,window.MOONSHINE_WORKSPACE.document);
