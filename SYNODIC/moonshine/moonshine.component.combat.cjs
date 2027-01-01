/* Guide 031 owned combat composition, including shared counters used by Story. */
(function () {
 'use strict';
 var api = LUNAR.api.moonshine;
 var symbols = MOONSHINE_COMBAT_SYMBOLS;
 var labels = {hp:'Health',love:'Affinity',block:'Block',energy:'Energy',turn:'Turn'};

 function element(tag, cls, value) {
  var node = document.createElement(tag);
  node.className = cls.split(' ').map(function (name) { return 'MOONSHINE-combat-' + name; }).join(' ');
  if (value != null) text(node, value);
  return node;
 }

 function text(node, value) {
  value = String(value);
  if (node._combatSource === value) return;
  node._combatSource = value;
  node.textContent = value;
 }

 function button(action, label, appearance) {
  var node = element('button', action, label);
  node.type = 'button';
  node.dataset.combatAction = action;
  if (appearance) MOONSHINE_COMPONENTS.button(node, Object.assign({size:'regular',style:'translucent',appearance:'panel'}, appearance));
  return node;
 }

 function icon(action, label, name) {
  var node = button(action);
  node.classList.add('MOONSHINE-combat-icon-button');
  node.setAttribute('aria-label', label);
  node.append(symbols.guide(name));
  return node;
 }

 function counter(parent, label, kind, split, guide) {
  var row = guide && kind === 'hp' ? button('health') : element('div', 'counter ' + kind);
  if (guide && kind === 'hp') row.classList.add('MOONSHINE-combat-counter','MOONSHINE-combat-hp');
  var glyph = element('span','icon',label), a = element('span','value');
  var b = split ? element('span','maximum') : null, capsule = element('span','capsule');
  glyph.setAttribute('aria-hidden','true');
  glyph.translate = a.translate = false;
  if (guide) {
   var icon = symbols.guide({hp:'save_hp',love:'profile_affinity',block:'shield',energy:'bolt',turn:'stopwatch'}[kind]);
   // Guide 031 centres each pill's Material outline around y=-0.5, not the text baseline.
   if (kind !== 'turn') icon.setAttribute('viewBox','0 -1 1 1');
   glyph.replaceChildren(icon);
  }
  else if (/^(love|damage|block|energy)$/.test(kind)) glyph.replaceChildren(symbols.create(kind));
  row.setAttribute('aria-label',labels[kind] || kind);
  capsule.append(a);
  if (b) { b.translate=false; capsule.append(b); capsule.dataset.split='true'; }
  row.append(glyph,capsule);
  parent.append(row);
  return { row:row, a:a, b:b };
 }

 function portrait() {
  var art = element('img', 'portrait');
  art.alt = '';
  art.decoding = 'async';
  return art;
 }

 function image(action, label) {
  var node = button(action), art = portrait();
  node.classList.add('MOONSHINE-combat-portrait-button');
  node.setAttribute('aria-label', label);
  node.append(art);
  return {button:node,image:art};
 }

 function picture(own, source, role) {
  if (own.original === source) return;
  own.original = source;
  var next = source ? api.resources.art(source, role || 'cg') : '';
  own.image.hidden = !next;
  if (next) own.image.src = next;
  else own.image.removeAttribute('src');
 }

 // Keep the current video through stat updates. A failed clip leaves the still visible.
 function clip(slot, source, display) {
  var url = source && display.motion !== 'off' ? api.media.source(source,display.motion === 'on') : '';
  if (slot.clipUrl === url) return;
  slot.clipUrl = url;
  if (slot.video) {
   slot.video.pause();
   slot.video.removeAttribute('src');
   slot.video.load();
   slot.video.remove();
   slot.video = null;
  }
  if (!url) return;
  var video = element('video','clip');
  slot.video = video;
  video.muted = video.loop = video.autoplay = video.playsInline = true;
  video.setAttribute('aria-hidden','true');
  video.onplaying = function(){ video.hidden=false; };
  video.onerror = function(){ video.hidden=true; };
  video.hidden = true;
  video.src = url;
  slot.button.append(video);
  // Hidden muted clips can wait for visibility indefinitely on mobile.
  // Request playback explicitly, keeping the poster until the first frame.
  video.play().catch(function(error){
   if (slot.video===video) {
    video.hidden=true;
    api.logger.scope('MOONSHINE.combat').warn('COMBAT_CLIP_UNAVAILABLE',{reason:error.name});
   }
  });
 }

 function media(v,d) {
  var state = api.media.storyDisplay();
  MOONSHINE_STORY_HUD.syncMedia(v.utility);
  v.root.dataset.fit = state.fit;
  var bg = d.background;
  v.backdrop.button.hidden = !bg.image && !bg.video;
  picture(v.backdrop,bg.image);
  clip(v.backdrop,d.over ? '' : bg.video,state);
  picture(v.ep,d.scene.image);
  clip(v.ep,d.over ? '' : d.scene.video,state);
 }

 function create() {
  var root = element('section','screen');
  root.id = 'MOONSHINE-combat';
  root.setAttribute('data-MOONSHINE-owned','');
  root.setAttribute('aria-label','Combat');

  var backdrop={button:element('div','backdrop'),image:element('img','portrait')};
  backdrop.image.alt='';
  backdrop.button.append(backdrop.image);
  var enemy = element('section','enemy-panel');
  var enemyHead = element('header','panel-head');
  var name = element('h2','enemy-name');
  var flag = icon('surrender','Surrender','flag');
  enemyHead.append(name,flag);
  var enemyBody = element('div','enemy-body'), ep = image('enemy','Enemy combat information');
  var enemyCopy = element('div','enemy-copy'), flavor = element('div','flavor');
  var intentBox = element('div','intent-box'), intent = element('div','intent');
  flavor.tabIndex = intent.tabIndex = 0;
  intentBox.append(element('span','intent-label','Next Move'),intent);
  enemyCopy.append(flavor,intentBox);
  enemyBody.append(ep.button,enemyCopy);
  var enemyStats = element('div','enemy-stats');
  var ehp = counter(enemyStats,'','hp',false,true), love = counter(enemyStats,'','love',false,true), eblock = counter(enemyStats,'','block',false,true);
  var foe=image('enemy','Enemy combat information'), ally=image('ally','Ally combat information');
  var partner=element('div','partner enemy-stats');
  var ahp=counter(partner,'','hp',false,true), affinity=counter(partner,'','love',false,true), shield=counter(partner,'','block',false,true);
  var where=element('div','where');
  enemyStats.prepend(foe.button);
  partner.append(ally.button);
  enemy.append(enemyHead,enemyStats,enemyBody,partner,where);

  var lower = element('section','lower'), utility = element('div','utility');
  ['fit','motion'].forEach(function(key){
   var control=button(key);
   control.classList.add('MOONSHINE-combat-icon-button');
   control.dataset.msChromeControl='story-'+key;
   utility.append(control);
  });
  utility.append(icon('profile','Player Profile','profile_person'),icon('settings','In-Game Settings','profile_settings'));
  var tools = element('header','tools'), turn = counter(tools,'','turn',false,true), pileLabel = element('h2','pile-label','View - Hand');
  var prev = icon('pile-prev','Previous pile','profile_prev'), next = icon('pile-next','Next pile','profile_next');
  var arrows = element('div','arrows');
  arrows.append(prev,next);
  tools.append(pileLabel,arrows);

  var frame = element('div','hand-frame'), scroll = element('div','hand-scroll'), track = element('div','hand-track');
  scroll.tabIndex = 0;
  scroll.setAttribute('aria-label','Cards');
  scroll.append(track);
  frame.append(scroll);

  var player = element('footer','player-panel'), stats = element('div','player-stats');
  var php = counter(stats,'','hp',false,true), plove = counter(stats,'','love',false,true), pblock = counter(stats,'','block',false,true);
  var controls = element('div','controls'), play = button('view-card','View Card',{}), end = button('end','End Turn',{tone:'danger'});
  var controlRow = element('div','control-row');
  controlRow.append(play,end);
  controls.append(controlRow);
  var energy = counter(controls,'','energy',false,true);
  var pp = image('player','Player combat information'), pname = element('span','player-name');
  pp.button.prepend(pname);
  player.append(stats,controls,pp.button);
  var hold=element('button','hold-prompt');
  hold.type='button';hold.dataset.combatAction='cancel-hold';hold.hidden=true;
  hold.append(element('strong','hold-title','Select a Card from the Hand to add "Holding" Attribute'),
              element('em','hold-cancel','(Click this banner to Cancel)'));
  lower.append(hold,utility,tools,frame,player);
  root.append(backdrop.button,enemy,lower);
  return {root:root,hold:hold,flag:flag,backdrop:backdrop,utility:utility,foe:foe,ally:ally,partner:partner,where:where,ahp:ahp,affinity:affinity,shield:shield,ehp:ehp,eblock:eblock,love:love,ep:ep,name:name,flavor:flavor,intent:intent,prev:prev,next:next,pileLabel:pileLabel,turn:turn,
   scroll:scroll,track:track,guideHand:true,pp:pp,pname:pname,plove:plove,pblock:pblock,php:php,energy:energy,play:play,end:end};
 }

 function health(counter, actor, value, percent) {
  var amount = percent && value.maxHp > 0 ? Math.round(value.hp / value.maxHp * 100) + '%' : value.hp;
  text(counter.a,amount);
  counter.row.setAttribute('aria-label',actor+' health: '+amount+'; change health format');
  counter.row.setAttribute('aria-pressed',String(percent));
 }

 // Reusing one <img> across actors lets a slow request keep painting
 // Beta's previous frame under the new name. Keep one alternate per HUD,
 // populated only while a proxy card is in hand or its owner is active.
 function actor(v, player) {
  var slot=v.pp;
  if (slot.proxy!==undefined && slot.proxy!==player.proxy) {
   var prior={image:slot.image,original:slot.original};
   var next=slot.reserve || {image:portrait()};
   slot.image.replaceWith(next.image);
   slot.image=next.image;
   slot.original=next.original;
   slot.reserve=prior;
  }
  slot.proxy=player.proxy;
  picture(slot,player.image);
  if (!player.proxy) {
   if (player.reserveImage) {
    if (!slot.reserve) slot.reserve={image:portrait()};
    picture(slot.reserve,player.reserveImage);
   } else slot.reserve=null;
  }
  text(v.pname,player.name);
  var label=player.name+' · Player combat information';
  if (slot.button.getAttribute('aria-label')!==label) slot.button.setAttribute('aria-label',label);
 }

 function update(v, d, percent) {
  health(v.ehp,'Enemy',d.enemy,percent);
  health(v.php,'Player',d.player,percent);
  text(v.eblock.a,d.enemy.block);
  text(v.love.a,d.enemy.love);
  var coop=!!d.ally;
  v.root.dataset.coop=String(coop);
  v.foe.button.hidden=v.partner.hidden=v.where.hidden=!coop;
  if (coop) {
   picture(v.foe,d.enemy.image);
   picture(v.ally,d.ally.image);
   health(v.ahp,d.ally.name,d.ally,percent);
   text(v.affinity.a,d.ally.love);
   text(v.shield.a,d.ally.block);
   text(v.where,d.location);
   v.where.title=d.location;
  }
  media(v,d);
  text(v.name,d.enemy.name);
  v.name.title = d.enemy.name;
  text(v.flavor,d.flavor);
  text(v.intent,d.intent+(d.intentDescription?'\n'+d.intentDescription:''));
  if (d.intentDescription && !v.intentShown) {
   v.intentShown = true;
   api.logger.scope('MOONSHINE.combat').debug('COMBAT_INTENT_REVEALED',{id:d.id,turn:d.turn});
  }
  text(v.turn.a,d.turn+'/'+(d.limit == null?'Inf.':d.limit));
  text(v.energy.a,d.energy);
  text(v.plove.a,d.player.love);
  text(v.pblock.a,d.player.block);
  actor(v,d.player);
 }

 function frame(kind, titleText, action, actionLabel) {
  var root = element('div','scrim'), dialog = element('section','dialog '+kind), head = element('header','dialog-head');
  root.id = 'MOONSHINE-combat-dialog';
  root.setAttribute('data-MOONSHINE-owned','');
  dialog.setAttribute('role','dialog');
  dialog.setAttribute('aria-modal','true');
  var title = element('h2','dialog-title',titleText), footer = element('footer','dialog-footer');
  title.id = 'MOONSHINE-combat-dialog-title';
  dialog.setAttribute('aria-labelledby',title.id);
  var exit = button(action,actionLabel,kind==='prelude'?{style:'solid'}:kind==='surrender'?{tone:'danger'}:{});
  head.append(title);
  footer.append(exit);
  root.append(dialog);
  return {root:root,dialog:dialog,head:head,title:title,footer:footer,exit:exit,kind:kind,rows:new Map()};
 }

 function scroller(cls) {
  var node = element('div',cls);
  node.tabIndex = 0;
  return node;
 }

 function modal(kind,data) {
  if (kind==='aftermath') {
   var notice=frame(kind,data.title,'branch',data.items[0].label);
   notice.root.classList.add('MOONSHINE-prompt-host');
   notice.dialog.classList.add('MOONSHINE-prompt-panel');
   notice.head.classList.add('MOONSHINE-prompt-title');
   notice.footer.classList.add('MOONSHINE-prompt-actions');
   notice.primary=scroller('aftermath-copy');
   notice.primary.classList.add('MOONSHINE-prompt-body');
   notice.primary.id='MOONSHINE-aftermath-copy';
   notice.dialog.setAttribute('aria-describedby',notice.primary.id);
   text(notice.primary,data.copy||'');
   notice.footer.replaceChildren();
   data.items.forEach(function(item){
    var choice=button('branch',item.label,{style:'solid'});
    choice.dataset.branchKey=item.key;
    choice.disabled=item.disabled;
    notice.footer.append(choice);
   });
   notice.exit=notice.footer.querySelector('button:enabled')||notice.primary;
   notice.dialog.append(notice.head,notice.primary,notice.footer);
   return notice;
  }
  if (kind==='surrender') {
   var warning = frame(kind,'Succumb to the Fight?','exit','Keep Fighting');
   var copy = element('div','warning-copy','If you choose to succumb in this combat, your adventure may irreversibly change path from this point on!');
   copy.id = 'MOONSHINE-surrender-warning';
   warning.dialog.setAttribute('aria-describedby',copy.id);
   warning.footer.append(button('succumb','Succumb',{tone:'danger',style:'solid'}));
   warning.dialog.append(warning.head,copy,warning.footer);
   return warning;
  }
  if (kind==='prelude') {
   var prelude = frame(kind,'Prelude to Combat','ok','OK');
   prelude.primary = scroller('prelude-text');
   prelude.dialog.append(prelude.head,prelude.primary,prelude.footer);
   return prelude;
  }
  var v = frame('information','Combat Info','exit','Close');
  var arrows = element('div','arrows');
  arrows.append(icon('info-prev','Previous combat information page','profile_prev'),icon('info-next','Next combat information page','profile_next'));
  v.head.append(arrows);
  v.enemy = image('art','View current enemy CG');
  v.enemy.button.classList.add('MOONSHINE-combat-info-art');
  v.player = element('div','info-player');
  var location = element('section','location-section');
  v.location = element('p','location-name');
  location.append(element('h3','section-label','Current Location'),v.location);
  var objectives = element('section','objectives');
  v.objectives = scroller('objectives-body');
  objectives.append(element('h3','section-label','Combat Segment Objectives'),v.objectives);
  v.player.append(location,objectives);
  var status = element('section','status-section');
  v.statuses = scroller('statuses');
  v.statusRows = new Map();
  status.append(element('h3','section-label','Active Buff/Debuff'),v.statuses);
  v.dialog.append(v.head,v.enemy.button,v.player,status,v.footer);
  return v;
 }

 function rows(parent, entries, cache, objective) {
  var live = new Set();
  entries.forEach(function (item) {
   live.add(item.id);
   var row = cache.get(item.id);
   if (!row) {
    row = element('div','detail-row');
    row._label = element('span','row-label');
    row._amount = element('span','row-amount');
    row._amount.translate = false;
    if(objective)row.append(row._label,row._amount);
    else{
     row._description=element('span','row-description');
     row.append(row._amount,row._label,row._description);
    }
    cache.set(item.id,row);
    parent.append(row);
   }
   row.dataset.kind = item.kind;
   if(!objective){
    row._description.hidden=!item.description;
    text(row._description,item.description?'('+item.description+')':'');
   }
   text(row._label,objective?item.label+':':item.name);
   text(row._amount,objective?item.current+'/'+item.required:item.amount==null?'':String(item.amount).padStart(3,'0'));
  });
  cache.forEach(function (row, key) { if (!live.has(key)) { row.remove();cache.delete(key); } });
 }

 function updateModal(v, kind, data, location, scene) {
  if (kind==='prelude') { text(v.primary,data.join('\n\n'));return; }
  v.dialog.dataset.page = kind;
  text(v.title,'Combat Info - '+({enemy:'Enemy',ally:'Ally',player:'Player'})[kind]);
  v.enemy.button.hidden = kind === 'player';
  v.player.hidden = kind !== 'player';
  clip(v.enemy,kind==='player'?'':scene.video,api.media.storyDisplay());
  if (kind!=='player') {
   picture(v.enemy,scene.image||data.image);
   v.enemy.button.setAttribute('aria-label','View current combat CG');
   v.enemy.button.disabled = !(scene.image||data.image);
  } else {
   text(v.location,location || '—');
   rows(v.objectives,data.objectives,v.rows,true);
  }
  var statuses = data.statuses.length ? data.statuses : [{id:'none',kind:'neutral',name:'None',amount:null}];
  rows(v.statuses,statuses,v.statusRows,false);
 }

 function attack() {
  var v = frame('attack','','advance','Continue');
  v.visual = element('div','attack-visual');
  var content = element('section','attack-content');
  v.copy = scroller('attack-copy');
  v.badges = element('ul','attack-badges');
  v.copy.append(v.badges);
  v.prose = element('div','attack-prose');
  v.prose.setAttribute('translate','yes');
  v.copy.prepend(v.prose);
  content.append(element('h3','section-label','Description'),v.copy);
  v.dialog.append(v.head,v.visual,content,v.footer);
  return v;
 }

 function updateAttack(v, data) {
  text(v.title,data.title);
  var opening = v.prose._combatSource === undefined;
  text(v.prose,data.text);
  var signature = JSON.stringify(data.badges);
  if (v.badges._source !== signature) {
   v.badges.replaceChildren(...data.badges.map(function (badge) {
    var row = element('li','attack-badge',badge.label);
    if (badge.color) row.style.color = badge.color;
    return row;
   }));
   v.badges._source = signature;
  }
  if (v.original !== data.media) {
   v.original = data.media;
   v.visual.hidden = !data.media;
   v.visual.replaceChildren();
   if (data.media) {
    var art = element(data.video?'video':'img','attack-image');
    if (data.video) { art.autoplay=true;art.muted=true;art.playsInline=true; }
    else { art.alt='';art.decoding='async'; }
    art.src=api.resources.art(data.media,'cg');
    v.visual.append(art);
   }
  }
  v.exit.disabled = !data.ready;
  if (opening) api.logger.scope('MOONSHINE.combat').debug('COMBAT_ATTACK_OPEN',{badges:data.badges.length,video:data.video});
 }

 window.MOONSHINE_COMBAT_COMPONENT = Object.freeze({create:create,update:update,media:media,stop:function(slot){if(slot)clip(slot,null);},modal:modal,updateModal:updateModal,attack:attack,updateAttack:updateAttack,counter:counter,text:text});
})();
