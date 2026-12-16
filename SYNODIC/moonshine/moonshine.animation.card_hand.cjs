/* Owned hand geometry and bounded scroll animation. No native state reads. */
(function(){'use strict';var api=LUNAR.api.moonshine;
 function create(view){var nodes=new Map(),entries=[],selection=null,ready=false,token=0,geometry=null;
  function state(){nodes.forEach(function(node,key){node.classList.toggle('MOONSHINE-combat-selected',key===selection&&ready);node.firstChild.setAttribute('aria-pressed',String(key===selection&&ready));});}
  function cancel(){token++;selection=null;ready=false;state();}
  // 14px reserves the shared 7px blur kernel + 2px spread at all scroll edges.
  function layout(remeasure){if(view.grid)return;var width=geometry&&!remeasure?geometry.width:view.scroll.clientWidth,gutter=14,usable=width-2*gutter,height=view.guideHand?Math.min(140,Math.max(80,view.scroll.clientHeight-30)):Math.min(174,Math.max(84,usable*.31))*4/3,card=view.guideHand?height*108/140:height*3/4,lift=view.guideHand?14:Math.max(16,height*.17),top=view.guideHand?22:lift+gutter,n=entries.length,step=n<3?card+8:n<=8?(usable-card)/Math.max(1,n-1):(usable-card)/7,total=n?card+step*(n-1):0,offset=gutter+(n<3?Math.max(0,(usable-total)/2):0);total+=2*gutter;geometry={width:width,gutter:gutter,card:card,lift:lift,total:Math.max(width,total)};view.track.style.width=Math.max(width,total)+'px';view.track.style.height=(height+top+(view.guideHand?8:gutter))+'px';view.track.style.setProperty('--combat-lift',lift+'px');entries.forEach(function(entry,i){var node=nodes.get(entry.key);node.style.width=card+'px';node.style.height=height+'px';node._combatLeft=offset+i*step;node.style.left=node._combatLeft+'px';node.style.top=top+'px';node.style.zIndex=String(i+1);});if(selection){var chosen=selection,revision=++token;ready=false;state();api.timing.ui(function(){requestAnimationFrame(function(){if(revision===token&&selection===chosen)select(chosen,view.onSelection);});});}}
  function update(next){var oldOrder=entries.map(function(e){return e.key;}).join('|'),seen=new Set();entries=next;next.forEach(function(entry,index){seen.add(entry.key);var node=nodes.get(entry.key);if(!node){node=document.createElement('div');node.className='MOONSHINE-combat-card-slot';var card=MOONSHINE_CARD_THUMBNAIL.create(entry.thumbnail);card.setAttribute(view.cardAttribute||'data-combat-card',entry.key);node.append(card);nodes.set(entry.key,node);view.track.append(node);}if(view.grid&&view.track.children[index]!==node)view.track.insertBefore(node,view.track.children[index]||null);MOONSHINE_CARD_THUMBNAIL.update(node.firstChild,entry.thumbnail);node.firstChild.dataset.playable=String(entry.playable);});nodes.forEach(function(node,key){if(!seen.has(key)){node.remove();nodes.delete(key);}});if(selection&&!seen.has(selection))cancel();if(oldOrder!==next.map(function(e){return e.key;}).join('|')||!geometry)layout();state();}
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
   if(!geometry||!view.track.animate||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
   var x=view.scroll.scrollLeft,width=geometry.width;
   var visible=entries.map(function(entry){return nodes.get(entry.key);}).filter(function(slot){
    return slot._combatLeft+geometry.card>x && slot._combatLeft<x+width;
   });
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
  return {update:update,fly:fly,layout:function(){layout(true);},select:select,clear:cancel,selected:function(){return ready?selection:null;},pending:function(){return selection;},entry:function(key){return entries.find(function(e){return e.key===key;});},focus:function(){var node=nodes.get(selection);if(node)node.firstChild.focus({preventScroll:true});},destroy:function(){stopFlights();cancel();nodes.clear();}};
 }
 window.MOONSHINE_CARD_HAND=Object.freeze({create:create});
})();
