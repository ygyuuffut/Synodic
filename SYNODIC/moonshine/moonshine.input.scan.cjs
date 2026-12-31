/* Own scanner events before native document shortcuts see them. */
(function(){'use strict';
 // Keep native single-finger inertia. Resolve every pinch against the
 // original map point under the midpoint, including a moving midpoint.
 function gestures(field,canvas){
  var pointers=new Map(),pinch=null,blockTap=false;
  function pair(a,b){
   return {x:(a.clientX+b.clientX)/2,y:(a.clientY+b.clientY)/2,distance:Math.max(1,Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY))};
  }
  function anchor(p){
   var box=field.getBoundingClientRect(),scale=field.clientWidth/box.width;
   return {box:box,scale:scale,distance:p.distance,zoom:Number(canvas.style.getPropertyValue('--scan-zoom'))||1,
    x:field.scrollLeft+(p.x-box.left)*scale,y:field.scrollTop+(p.y-box.top)*scale};
  }
  function zoom(start,p,ratio){
   // Scale log-distance by 20% so equal opposite pinches cancel exactly
   // between the limits. Always use the initial span, never a frame delta.
   var value=Math.min(4,Math.max(1,start.zoom*Math.pow(ratio,1.2)));
   canvas.style.setProperty('--scan-zoom',String(value));
   field.scrollTo(start.x*value/start.zoom-(p.x-start.box.left)*start.scale,
    start.y*value/start.zoom-(p.y-start.box.top)*start.scale);
  }
  function begin(owner,p){
   pinch=anchor(p);pinch.owner=owner;blockTap=true;
  }
  function move(p){zoom(pinch,p,p.distance/pinch.distance);}
  function touch(e){
   var pairInside=e.touches.length===2&&Array.from(e.touches).every(function(t){return field.contains(t.target);});
   if(!pairInside){
    if(e.type==='touchstart'&&e.touches.length===1)blockTap=false;
    if(pinch&&pinch.owner==='touch')pinch=null;
    return;
   }
   // A second finger can arrive after native panning cancelled pointer
   // delivery. The touch stream then owns the pair until a finger lifts.
   if(e.cancelable)e.preventDefault();
   var p=pair(e.touches[0],e.touches[1]);
   if(!pinch||pinch.owner!=='touch')begin('touch',p);
   else if(e.type==='touchmove')move(p);
  }
  function pointer(e){
   if(e.pointerType!=='touch')return;
   if(e.type==='pointerdown'){
    if(!pointers.size)blockTap=false;
    pointers.set(e.pointerId,e);
   }else if(!pointers.has(e.pointerId))return;
   else if(e.type==='pointermove')pointers.set(e.pointerId,e);
   else pointers.delete(e.pointerId);
   if(pinch&&pinch.owner==='touch')return;
   if(pointers.size!==2){pinch=null;return;}
   var contacts=Array.from(pointers.values()),p=pair(contacts[0],contacts[1]);
   if(!pinch)begin('pointer',p);else move(p);
  }
  // Precision trackpads send a modified wheel event instead of two contacts.
  function wheel(e){
   if(!e.ctrlKey||pinch||!e.deltaY)return;
   e.preventDefault();
   var p={x:e.clientX,y:e.clientY},delta=e.deltaY*(e.deltaMode ? .08 : .002);
   zoom(anchor(p),p,Math.exp(-Math.max(-.4,Math.min(.4,delta))));
  }
  var contacts=['touchstart','touchmove','touchend','touchcancel'];
  contacts.forEach(function(type){field.addEventListener(type,touch,{capture:true,passive:false});});
  field.addEventListener('wheel',wheel,{passive:false});
  return {
   route:function(e){
    if(!field.contains(e.target))return false;
    if(e.type==='click'&&e.detail&&blockTap){blockTap=false;e.preventDefault();return true;}
    if(e.type==='pointerdown'&&e.pointerType!=='touch')blockTap=false;
    if(e.type.indexOf('pointer')===0)pointer(e);
    return true;
   },
   release:function(){
    contacts.forEach(function(type){field.removeEventListener(type,touch,true);});
    field.removeEventListener('wheel',wheel);pointers.clear();pinch=null;
   }
  };
 }
 function bind(root,handle){
  var canvas=root.querySelector('.MOONSHINE-scan-map');
  var map=canvas&&gestures(canvas.parentElement,canvas);
  function route(event){
   if(!root.contains(event.target)||event.target instanceof Element&&event.target.closest('.MOONSHINE-inspection'))return;
   // The scanner already intercepts pointerdown/up at window capture. Feed
   // the local recognizer here, before stopping native game shortcuts.
   var inside=map&&map.route(event);
   if(!inside&&(event.type==='pointermove'||event.type==='pointercancel'))return;
   event.stopImmediatePropagation();
   if((event.type==='click'&&!event.defaultPrevented)||event.type==='keydown')handle(event);
  }
  var events=['click','keydown','pointerdown','pointerup','mousedown','mouseup'];
  if(map)events.push('pointermove','pointercancel');
  events.forEach(function(type){window.addEventListener(type,route,true);});
  return function(){if(map)map.release();events.forEach(function(type){window.removeEventListener(type,route,true);});};
 }
 window.MOONSHINE_SCAN_INPUT=Object.freeze({bind:bind});
})();
