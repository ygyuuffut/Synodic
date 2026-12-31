/* Owned hand geometry and bounded scroll animation. No native state reads. */
(function(){'use strict';var api=LUNAR.api.moonshine;
 var log=api.logger.scope('MOONSHINE.combat');
 // 031. Lavender's hand-only markers never enter a card's shared artwork.
 var marks={
  hold:'M0.399,-0.689L0.585,-0.689L0.585,-0.758C0.585,-0.787 0.576,-0.811 0.558,-0.828C0.539,-0.845 0.517,-0.854 0.492,-0.854C0.466,-0.854 0.444,-0.845 0.426,-0.828C0.408,-0.811 0.399,-0.787 0.399,-0.758L0.399,-0.689ZM0.509,-0.068L0.28,-0.068C0.246,-0.068 0.217,-0.08 0.193,-0.103C0.169,-0.127 0.157,-0.156 0.157,-0.191L0.157,-0.566C0.157,-0.6 0.169,-0.629 0.193,-0.653C0.217,-0.677 0.246,-0.689 0.28,-0.689L0.276,-0.689L0.276,-0.758C0.276,-0.821 0.297,-0.874 0.339,-0.915C0.381,-0.956 0.432,-0.977 0.492,-0.977C0.552,-0.977 0.603,-0.956 0.645,-0.915C0.687,-0.874 0.708,-0.821 0.708,-0.758L0.708,-0.689L0.704,-0.689C0.739,-0.689 0.768,-0.677 0.792,-0.653C0.815,-0.629 0.827,-0.6 0.827,-0.566L0.827,-0.486C0.809,-0.493 0.789,-0.497 0.766,-0.498C0.743,-0.5 0.722,-0.5 0.704,-0.497L0.704,-0.566L0.28,-0.566L0.28,-0.191L0.459,-0.191C0.462,-0.169 0.468,-0.147 0.478,-0.125C0.487,-0.103 0.498,-0.084 0.509,-0.068ZM0.732,-0.029C0.677,-0.029 0.63,-0.049 0.591,-0.088C0.552,-0.127 0.532,-0.174 0.532,-0.229C0.532,-0.285 0.552,-0.332 0.591,-0.371C0.63,-0.41 0.677,-0.429 0.733,-0.429C0.788,-0.429 0.835,-0.41 0.874,-0.371C0.913,-0.332 0.932,-0.284 0.932,-0.229C0.932,-0.174 0.913,-0.126 0.874,-0.087C0.835,-0.049 0.787,-0.029 0.732,-0.029ZM0.79,-0.125L0.835,-0.172L0.765,-0.243L0.765,-0.338L0.699,-0.338L0.699,-0.216L0.79,-0.125ZM0.28,-0.566L0.28,-0.244C0.28,-0.206 0.28,-0.188 0.28,-0.191L0.28,-0.566Z',
  bound:'M0.5,-0.065C0.44,-0.065 0.384,-0.076 0.331,-0.099C0.278,-0.122 0.232,-0.153 0.192,-0.193C0.152,-0.233 0.121,-0.28 0.098,-0.333C0.076,-0.386 0.065,-0.442 0.065,-0.502C0.065,-0.562 0.076,-0.618 0.099,-0.671C0.121,-0.723 0.152,-0.769 0.192,-0.808C0.232,-0.848 0.278,-0.879 0.331,-0.902C0.384,-0.924 0.44,-0.935 0.5,-0.935C0.561,-0.935 0.617,-0.924 0.669,-0.902C0.722,-0.879 0.768,-0.848 0.808,-0.808C0.848,-0.769 0.879,-0.723 0.901,-0.671C0.924,-0.618 0.935,-0.562 0.935,-0.502C0.935,-0.442 0.924,-0.386 0.902,-0.333C0.879,-0.28 0.848,-0.233 0.808,-0.193C0.768,-0.153 0.722,-0.122 0.669,-0.099C0.617,-0.076 0.56,-0.065 0.5,-0.065ZM0.5,-0.188C0.533,-0.188 0.564,-0.192 0.594,-0.201C0.624,-0.21 0.65,-0.224 0.674,-0.243L0.241,-0.675C0.223,-0.65 0.21,-0.623 0.201,-0.594C0.192,-0.565 0.188,-0.534 0.188,-0.502C0.188,-0.415 0.218,-0.341 0.279,-0.28C0.34,-0.218 0.414,-0.188 0.5,-0.188ZM0.76,-0.329C0.777,-0.354 0.79,-0.381 0.799,-0.41C0.808,-0.44 0.812,-0.47 0.812,-0.502C0.812,-0.588 0.782,-0.662 0.721,-0.722C0.66,-0.782 0.586,-0.812 0.5,-0.812C0.468,-0.812 0.438,-0.808 0.409,-0.8C0.38,-0.792 0.353,-0.779 0.328,-0.762L0.76,-0.329Z'
 };
 function mark(button,entry){
  var kind=entry.boundLocked?'locked':entry.bound?'bound':'';
  var value=kind+(entry.temporaryHold?' held':'');
  if(button.dataset.handMark!==value){
   button.dataset.handMark=value;
   button.querySelectorAll('.MOONSHINE-combat-hand-mark').forEach(function(el){el.remove();});
   function glyph(type){
    var ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg'),path=document.createElementNS(ns,'path');
    svg.setAttribute('class','MOONSHINE-combat-hand-mark');svg.setAttribute('viewBox','0 -1 1 1');
    svg.setAttribute('aria-hidden','true');svg.setAttribute('focusable','false');svg.dataset.mark=type;
    path.setAttribute('d',marks[type==='hold'?'hold':'bound']);path.setAttribute('fill','currentColor');
    svg.append(path);button.append(svg);
   }
   if(kind)glyph(kind);
   if(entry.temporaryHold)glyph('hold');
  }
  if(value)button.setAttribute('aria-description',[kind==='locked'?'Bound, locked':kind?'Bound':'',entry.temporaryHold?'Temporary Hold':''].filter(Boolean).join(', '));
  else button.removeAttribute('aria-description');
 }
 function create(view){var nodes=new Map(),entries=[],selection=null,ready=false,token=0,geometry=null;
  function state(){nodes.forEach(function(node,key){node.classList.toggle('MOONSHINE-combat-selected',key===selection&&ready);node.firstChild.setAttribute('aria-pressed',String(key===selection&&ready));});}
  function cancel(){token++;selection=null;ready=false;state();}
  // 14px reserves the shared 7px blur kernel + 2px spread at all scroll edges.
  function layout(remeasure){if(view.grid)return;var width=geometry&&!remeasure?geometry.width:view.scroll.clientWidth,gutter=14,usable=width-2*gutter,height=view.guideHand?Math.min(140,Math.max(80,view.scroll.clientHeight-30)):Math.min(174,Math.max(84,usable*.31))*4/3,card=view.guideHand?height*108/140:height*3/4,lift=view.guideHand?14:Math.max(16,height*.17),top=view.guideHand?22:lift+gutter,n=entries.length,step=n<3?card+8:n<=8?(usable-card)/Math.max(1,n-1):(usable-card)/7,total=n?card+step*(n-1):0,offset=gutter+(n<3?Math.max(0,(usable-total)/2):0);total+=2*gutter;
   // An effect can trigger a viewport refresh on the first frame of a deal.
   // Keep the flight unless its actual coordinate space changed.
   if (remeasure && geometry && (width !== geometry.width || card !== geometry.card)) stopDraw();
   geometry={width:width,gutter:gutter,card:card,lift:lift,total:Math.max(width,total)};view.track.style.width=Math.max(width,total)+'px';view.track.style.height=(height+top+(view.guideHand?8:gutter))+'px';view.track.style.setProperty('--combat-lift',lift+'px');entries.forEach(function(entry,i){var node=nodes.get(entry.key);node.style.width=card+'px';node.style.height=height+'px';node._combatLeft=offset+i*step;node.style.left=node._combatLeft+'px';node.style.top=top+'px';node.style.zIndex=String(i+1);
    // Only the visible part of an overlapped card can show a corner
    // marker. Selecting it exposes the full 031 card without moving it.
    if(view.guideHand){
     var slice=i===n-1?card:Math.min(step,card);
     node.style.setProperty('--hand-slice',slice+'px');
     node.style.setProperty('--hand-mark-size',Math.min(card*.15,Math.max(8,slice-card*.225))+'px');
    }
   });if(selection){var chosen=selection,revision=++token;ready=false;state();api.timing.ui(function(){requestAnimationFrame(function(){if(revision===token&&selection===chosen)select(chosen,view.onSelection);});});}}
  // A play can replace one card with another without changing the count.
  // Only a new suffix in the authoritative HAND qualifies, never a pile switch.
  var drawMotion = [];
  function stopDraw() {
   drawMotion.forEach(function(a){ a.cancel(); });
   drawMotion = [];
  }
  function drawOrigin(next,returning) {
   if (!geometry || !view.guideHand || !next.length ||
       !returning&&nodes.has(next[next.length-1].key)) return null;
   var scroll = view.scroll.scrollLeft, positions = new Map();
   nodes.forEach(function(slot,key) {
    var moving = drawMotion.length ? parseFloat(getComputedStyle(slot).translate) || 0 : 0;
    positions.set(key, slot._combatLeft - scroll + moving);
   });
   return positions;
  }
  function revealDraw(positions) {
   // Commit the final density and scroll range first. Only the visible offset
   // interpolates, so a swipe never competes with a scroll animation.
   var scroll = view.scroll;
   scroll.scrollLeft = Math.max(0, geometry.total - geometry.width);
   if (!view.track.animate || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
   var x = scroll.scrollLeft, index = 0;
   var incomingCount = entries.filter(function (entry) { return !positions.has(entry.key); }).length;
   var stagger = Math.min(65, 180 / Math.max(1, incomingCount - 1));
   api.timing.ui(function() {
    entries.forEach(function(entry) {
     var slot = nodes.get(entry.key), incoming = !positions.has(entry.key);
     var start = incoming ? geometry.width + geometry.gutter : positions.get(entry.key);
     var delta = start - (slot._combatLeft - x);
     if (Math.abs(delta) < .5) return;
     drawMotion.push(slot.animate([{translate:delta+'px'}, {translate:'0px'}], {
      duration:incoming ? 320 : 230, delay:incoming ? index++ * stagger : 0,
      easing:incoming ? 'cubic-bezier(.25,.1,.35,1)' : 'ease-out', fill:'backwards'
     }));
    });
   });
   var current = drawMotion;
   log.debug('HAND_DRAW_MOTION',{incoming:incomingCount,total:entries.length});
   Promise.allSettled(current.map(function(a){return a.finished;})).then(function() {
    if (drawMotion === current) drawMotion = [];
   });
  }
  function update(next,afterPlay,returning) {
   var changed = entries.length !== next.length || next.some(function(e,i){return entries[i].key !== e.key;});
   var origin = changed && afterPlay && drawOrigin(next,returning);
   if (changed) stopDraw();
   var seen = new Set();
   entries = next;
   next.forEach(function(entry,index) {
    seen.add(entry.key);
    var node = nodes.get(entry.key);
    if (!node) {
     node = document.createElement('div');
     node.className = 'MOONSHINE-combat-card-slot';
     var card = MOONSHINE_CARD_THUMBNAIL.create(entry.thumbnail);
     card.setAttribute(view.cardAttribute || 'data-combat-card', entry.key);
     node.append(card);
     nodes.set(entry.key,node);
     view.track.append(node);
    }
    if (view.grid && view.track.children[index] !== node) view.track.insertBefore(node,view.track.children[index] || null);
    MOONSHINE_CARD_THUMBNAIL.update(node.firstChild,entry.thumbnail);
    node.firstChild.dataset.playable = String(entry.playable);
    if(view.guideHand)mark(node.firstChild,entry);
   });
   nodes.forEach(function(node,key){if(!seen.has(key)){node.remove();nodes.delete(key);}});
   if (selection && !seen.has(selection)) cancel();
   if (changed || !geometry) layout();
   state();
   if (origin) revealDraw(origin);
  }
  function select(key,done){var node=nodes.get(key);if(!node)return;var own=++token;selection=key;ready=view.grid===true;state();if(ready){done();return;}var left=node._combatLeft,right=left+geometry.card,start=view.scroll.scrollLeft,target=Math.max(0,Math.min(geometry.total-geometry.width,left<start+geometry.gutter?left-geometry.gutter:right>start+geometry.width-geometry.gutter?right-geometry.width+geometry.gutter:start));
   function finish(){if(own!==token||!node.isConnected)return;var x=view.scroll.scrollLeft;ready=left>=x+geometry.gutter-1&&right<=x+geometry.width-geometry.gutter+1;state();done();}
   if(Math.abs(target-start)<1){finish();return;}var began=null;api.timing.ui(function(){requestAnimationFrame(function tick(t){if(own!==token||!node.isConnected)return;if(began===null)began=t;var p=Math.min(1,(t-began)/180);view.scroll.scrollLeft=start+(target-start)*(1-Math.pow(1-p,3));if(p<1)requestAnimationFrame(tick);else finish();});});
  }
  if(!view.grid)view.scroll.addEventListener('scroll',function(){if(!ready||!selection)return;var node=nodes.get(selection),x=view.scroll.scrollLeft;if(node&&(node._combatLeft<x+geometry.gutter-1||node._combatLeft+geometry.card>x+geometry.width-geometry.gutter+1)){cancel();view.onSelection();}},{passive:true});
  // Move the visible slots in hand order. Keep each phase below 220ms even for
  // bonus draws. No clones and no per-frame reads or changes to the game clock.
  var flights=[];
  function stopFlights(){flights.forEach(function(animation){animation.cancel();});flights=[];}
  async function fly(dealing){
   stopDraw();
   if(!geometry||!view.track.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   var x=view.scroll.scrollLeft,width=geometry.width;
   var visible=entries.map(function(entry){return nodes.get(entry.key);}).filter(function(slot){
    return slot._combatLeft+geometry.card>x && slot._combatLeft<x+width;
   });
   log.debug('HAND_TURN_MOTION',{phase:dealing?'deal':'discard',count:visible.length});
   var stagger=Math.min(24,96/Math.max(1,visible.length-1));
   var resting={translate:'0px'},outside={translate:((dealing?1:-1)*(width+geometry.card))+'px'};
   flights=api.timing.ui(function(){return visible.map(function(slot,index){
    return slot.animate(dealing?[outside,resting]:[resting,outside],{
     duration:120,delay:index*stagger,easing:dealing?'ease-out':'ease-in',fill:'both'
    });
   });});
   await Promise.allSettled(flights.map(function(animation){return animation.finished;}));
   stopFlights();
  }
  return {update:update,fly:fly,layout:function(){layout(true);},select:select,clear:cancel,selected:function(){return ready?selection:null;},pending:function(){return selection;},entry:function(key){return entries.find(function(e){return e.key===key;});},focus:function(){var node=nodes.get(selection);if(node)node.firstChild.focus({preventScroll:true});},destroy:function(){stopDraw();stopFlights();cancel();nodes.clear();}};
 }
 window.MOONSHINE_CARD_HAND=Object.freeze({create:create});
})();
