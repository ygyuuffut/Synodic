/* Release visual effects after Loading's final fade; never animate the page. */
(function(){'use strict';var api=LUNAR.api.moonshine,queued=new Map(),motions=new Set(),inline=new Map(),generation=0,transition=api.transitions.status().id,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 function node(target){var root=window.MOONSHINE_RUNTIME&&MOONSHINE_RUNTIME.root();if(target==='background')return root&&(root.querySelector('#MOONSHINE-story-choice-background')||root.querySelector('#MOONSHINE-scene [data-ms-in-scene-background],#MOONSHINE-scene [data-ms-dynamic-background]'));return root&&Array.from(root.querySelectorAll('[data-ms-class~="stg-mobile-character-card"]')).find(function(el){return !el.closest('[data-ms-class~="passage-out"]');});}
 var backgroundMotion=null;
 function animate(target,kind){
  if(!target||!target.isConnected||reduced.matches)return;
  var motion,background=kind==='background',frames;
  if(background){
   if(backgroundMotion)backgroundMotion.cancel();
   // Overscan by the maximum travel so the clipped plate never shows a bare edge.
   frames=[{translate:'0px',scale:'1'},{translate:'-4px',scale:'1.04'},
    {translate:'4px',scale:'1.04'},{translate:'-2px',scale:'1.04'},{translate:'0px',scale:'1'}];
  }
  else frames=[{translate:'0px'},{translate:'-3px',offset:.25},{translate:'3px',offset:.5},{translate:'-2px',offset:.75},{translate:'0px'}];
  api.timing.ui(function(){motion=target.animate(frames,{duration:background?360:420,easing:'ease-in-out'});});
  if(background)backgroundMotion=motion;
  motions.add(motion);motion.finished.catch(function(){}).then(function(){
   motion.cancel();motions.delete(motion);if(backgroundMotion===motion)backgroundMotion=null;
  });
 }
 function release(){if(!queued.size&&!inline.size)return;var version=generation;api.timing.ui(function(){requestAnimationFrame(function(){requestAnimationFrame(function(){if(version!==generation||api.transitions.status().kind!=='silent')return;queued.forEach(function(value){animate(node(value.target),value.target);});queued.clear();inline.forEach(function(value,target){if(target.isConnected&&!reduced.matches){var motion=target.animate(value.frames,value.timing);motions.add(motion);motion.finished.catch(function(){}).then(function(){motion.cancel();motions.delete(motion);});}});inline.clear();});});});}
 // Build 2001 issues combat shake *after* closing the attack. The panel owns its entry impact.
 api.effects.subscribe(function(value){if(value.target==='combat')return;queued.set(value.target,value);if(api.transitions.status().kind==='silent')release();});
 api.transitions.subscribe(function(value){if(value.kind!=='silent'&&value.id!==transition){transition=value.id;generation++;queued.clear();inline.clear();motions.forEach(function(a){a.cancel();});motions.clear();}if(value.kind==='silent')release();});
 // Existing inline CSS shake cues also stay parked during scene preparation.
 // Observe the animation's own element only; no tree scan or frame polling.
 document.addEventListener('animationstart',function(e){var root=window.MOONSHINE_RUNTIME&&MOONSHINE_RUNTIME.root();if(!root||!root.contains(e.target)||api.transitions.status().kind==='silent'||!/shake/.test(e.animationName))return;var animation=e.target.getAnimations().find(function(a){return a.animationName===e.animationName;});if(!animation||!animation.effect)return;inline.set(e.target,{frames:animation.effect.getKeyframes(),timing:animation.effect.getTiming()});animation.cancel();});
})();
