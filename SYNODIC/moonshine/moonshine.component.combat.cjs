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

 function image(action, label) {
  var node = button(action), art = element('img', 'portrait');
  node.classList.add('MOONSHINE-combat-portrait-button');
  node.setAttribute('aria-label', label);
  art.alt = '';
  art.decoding = 'async';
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

 function create() {
  var root = element('section','screen');
  root.id = 'MOONSHINE-combat';
  root.setAttribute('data-MOONSHINE-owned','');
  root.setAttribute('aria-label','Combat');

  var enemy = element('section','enemy-panel');
  var enemyHead = element('header','panel-head');
  var name = element('h2','enemy-name');
  enemyHead.append(name,icon('player','Combat objectives','flag'));
  var enemyBody = element('div','enemy-body'), ep = image('enemy','Enemy combat information');
  var enemyCopy = element('div','enemy-copy'), flavor = element('div','flavor');
  var intentBox = element('div','intent-box'), intent = element('div','intent');
  flavor.tabIndex = intent.tabIndex = 0;
  intentBox.append(element('span','intent-label','Next Move'),intent);
  enemyCopy.append(flavor,intentBox);
  enemyBody.append(ep.button,enemyCopy);
  var enemyStats = element('div','enemy-stats');
  var ehp = counter(enemyStats,'','hp',false,true), love = counter(enemyStats,'','love',false,true), eblock = counter(enemyStats,'','block',false,true);
  enemy.append(enemyHead,enemyBody,enemyStats);

  var lower = element('section','lower'), utility = element('div','utility');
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
  lower.append(utility,tools,frame,player);
  root.append(enemy,lower);
  return {root:root,ehp:ehp,eblock:eblock,love:love,ep:ep,name:name,flavor:flavor,intent:intent,prev:prev,next:next,pileLabel:pileLabel,turn:turn,
   scroll:scroll,track:track,guideHand:true,pp:pp,pname:pname,plove:plove,pblock:pblock,php:php,energy:energy,play:play,end:end};
 }

 function health(counter, actor, value, percent) {
  var amount = percent && value.maxHp > 0 ? Math.round(value.hp / value.maxHp * 100) + '%' : value.hp;
  text(counter.a,amount);
  counter.row.setAttribute('aria-label',actor+' health: '+amount+'; change health format');
  counter.row.setAttribute('aria-pressed',String(percent));
 }

 function update(v, d, percent) {
  health(v.ehp,'Enemy',d.enemy,percent);
  health(v.php,'Player',d.player,percent);
  text(v.eblock.a,d.enemy.block);
  text(v.love.a,d.enemy.love);
  picture(v.ep,d.enemy.image);
  text(v.name,d.enemy.name);
  v.name.title = d.enemy.name;
  text(v.flavor,d.flavor);
  text(v.intent,d.intent+(d.intentDescription?'\n'+d.intentDescription:''));
  text(v.turn.a,d.turn+'/'+(d.limit == null?'Inf.':d.limit));
  text(v.energy.a,d.energy);
  text(v.plove.a,d.player.love);
  text(v.pblock.a,d.player.block);
  picture(v.pp,d.player.image);
  text(v.pname,d.player.name);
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
  var exit = button(action,actionLabel,kind==='prelude'?{style:'solid'}:{});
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

 function modal(kind) {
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
    row.append(...(objective?[row._label,row._amount]:[row._amount,row._label]));
    cache.set(item.id,row);
    parent.append(row);
   }
   row.dataset.kind = item.kind;
   text(row._label,objective?item.label+':':item.name);
   text(row._amount,objective?item.current+'/'+item.required:item.amount==null?'':String(item.amount).padStart(3,'0'));
  });
  cache.forEach(function (row, key) { if (!live.has(key)) { row.remove();cache.delete(key); } });
 }

 function updateModal(v, kind, data, location) {
  if (kind==='prelude') { text(v.primary,data.join('\n\n'));return; }
  v.dialog.dataset.page = kind;
  text(v.title,'Combat Info - '+(kind==='enemy'?'Enemy':'Player'));
  v.enemy.button.hidden = kind !== 'enemy';
  v.player.hidden = kind !== 'player';
  if (kind==='enemy') {
   picture(v.enemy,data.image);
   v.enemy.button.disabled = !data.image;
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
  v.copy.prepend(v.prose);
  content.append(element('h3','section-label','Description'),v.copy);
  v.dialog.append(v.head,v.visual,content,v.footer);
  return v;
 }

 function updateAttack(v, data) {
  text(v.title,data.title);
  if (v.prose._sourceHtml !== data.html) {
   MOONSHINE_ACTION_COMPONENTS.rich(v.prose,data.html);
   v.prose._sourceHtml = data.html;
  }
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
 }

 window.MOONSHINE_COMBAT_COMPONENT = Object.freeze({create:create,update:update,modal:modal,updateModal:updateModal,attack:attack,updateAttack:updateAttack,counter:counter,text:text});
})();
