/* 035 receipts, 042 related cards and 043 tutorials share the same
   threshold, cancellation, reversal and settling. Page contents stay with the view. */
(function(){'use strict';
 function bind(handle,keys,track,view){
   var drag=null,side=0,settling=false,motion=null;
   function busy(){return !!drag||settling;}
   function prepare(direction){
     if(side===direction)return;
     side=direction;
     view.prepare(side);
   }
   function settle(commit){
     if(!side)return;
     settling=true;
     var end=commit?-side*100:0;
     if(view.blend)view.blend(commit?1:0,true);
     function finish(){
       motion=null;
       track.style.transform='';
       view.finish(commit?side:0);
       side=0;settling=false;
     }
     if(matchMedia('(prefers-reduced-motion: reduce)').matches||!track.animate){finish();return;}
     motion=track.animate([{transform:track.style.transform||'translateX(0%)'},{transform:'translateX('+end+'%)'}],
       {duration:185,easing:'cubic-bezier(.2,0,0,1)'});
     var pending=motion;
     function completed(){if(motion===pending)finish();}
     pending.finished.then(completed,completed);
   }
   function cancel(){
     if(motion){motion.cancel();motion=null;}
     var moving=side;
     side=0;drag=null;settling=false;track.style.transform='';
     if(moving)view.finish(0);
   }
   function turn(direction){
     if(busy())return;
     prepare(direction);settle(true);
   }
   handle.addEventListener('pointerdown',function(e){
     if(busy()||!e.isPrimary||e.button!==0)return;
     var width=handle.getBoundingClientRect().width;
     if(!width)return;
     drag={id:e.pointerId,x:e.clientX,y:e.clientY,width:width,
       travel:view.followPointer?track.getBoundingClientRect().width:width};
     // Leave thumbnail taps on the button until this is a horizontal
     // gesture. Moving capture to the window then suppresses its click.
     var tap=e.target.closest('button')||(view.tapTarget&&view.tapTarget(e.target))||handle;
     tap.setPointerCapture(e.pointerId);
   });
   handle.addEventListener('pointermove',function(e){
     if(!drag||drag.id!==e.pointerId)return;
     var dx=e.clientX-drag.x,dy=e.clientY-drag.y;
     if(!side){
       if(Math.max(Math.abs(dx),Math.abs(dy))<6)return;
       if(Math.abs(dx)<Math.abs(dy)){drag=null;return;}
       handle.setPointerCapture(e.pointerId);
     }
     prepare(dx<0?1:-1);
     var amount=Math.min(1,Math.abs(dx)/drag.travel);
     track.style.transform='translateX('+(-side*amount*100)+'%)';
     if(view.blend)view.blend(amount,false);
   });
   function release(e){
     if(!drag||drag.id!==e.pointerId)return;
     if(e.type==='lostpointercapture'&&e.target!==handle&&handle.hasPointerCapture(e.pointerId))return;
     // Touch coordinates are floats. Compare in half layout units to
     // prevent a rounding error at exactly 50% from turning a page.
     var delta=e.clientX-drag.x,dx=Math.abs(delta);
     var commit=e.type==='pointerup'&&Math.round(dx*128)>Math.round(drag.width*64)&&dx>Math.abs(e.clientY-drag.y);
     drag=null;
     if(commit)prepare(delta<0?1:-1);
     settle(commit);
   }
   ['pointerup','pointercancel','lostpointercapture'].forEach(function(type){handle.addEventListener(type,release);});
   keys.addEventListener('keydown',function(e){
     if(busy()||!['ArrowLeft','ArrowRight'].includes(e.key))return;
     e.preventDefault();turn(e.key==='ArrowRight'?1:-1);
   });
   return {busy:busy,turn:turn,cancel:cancel};
 }
 window.MOONSHINE_PAGER=Object.freeze({bind:bind});
})();
