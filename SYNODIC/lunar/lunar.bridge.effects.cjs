/* Native visual intent only. MOONSHINE owns scheduling and all motion. */
(function(){'use strict';var L=window.LUNAR,listeners=new Set(),log=L.logger.scope('LUNAR.effects');
 var pageMotion=/^(?:stg-shake|stg-screen-shake|arc-dlg-shaking-hard)$/;
 var storyMotion=/^(?:stg-shaking(?:-centered|--heavy|--slow)?|arc-dlg-shaking-soft)$/;
 function enabled(){return typeof window.stgScreenFxEnabled!=='function'||window.stgScreenFxEnabled();}
 function emit(target){var transition=L.transitions.status(),value=Object.freeze({target:target,transition:transition.id,scope:L.buffer.getScope()});if(transition.kind!=='silent')log.info('EFFECT_DEFERRED',{target:target,transition:transition.id});listeners.forEach(function(fn){fn(value);});}
 function install(){
  var select=window.stgSelectCharacter;if(typeof select==='function'&&!select._lunarEffects){var wrapped=function(id){var result=select.apply(this,arguments);if(STG_DISPLAY_CONFIG.detectMode()==='mobile'&&window._stgSelectedCharId===id&&enabled())emit('character');return result;};Object.assign(wrapped,select);wrapped._lunarEffects=true;window.stgSelectCharacter=wrapped;}
  var shake=window.stgShake;if(typeof shake==='function'&&!shake._lunarEffects){var wrapper=function(){if(STG_DISPLAY_CONFIG.detectMode()!=='mobile')return shake.apply(this,arguments);if(enabled())emit(window.SugarCube?.State?.passage==='Start'&&!document.getElementById('stg-defeat-cine')?'combat':'background');};Object.assign(wrapper,shake);wrapper._lunarEffects=true;window.stgShake=wrapper;}
 }
 function motionFor(node){
  if(node===document.body)return pageMotion;
  if(node.matches('.ev-bg,.ev-image-panel,#enc-text-panel')&&node.closest('.passage:not(.passage-out)'))return storyMotion;
  return null;
 }
 function classes(node,value){
  if(!/(?:stg-(?:screen-)?|arc-dlg-)shak/.test(value))return value;
  var motion=motionFor(node);
  return motion?value.split(/\s+/).filter(function(token){return token&&!motion.test(token);}).join(' '):value;
 }
 function classCue(node,previous){
  var current=node.getAttribute('class')||'',before=String(previous||'');
  if(!/(?:stg-(?:screen-)?|arc-dlg-)shak/.test(before+' '+current)||STG_DISPLAY_CONFIG.detectMode()!=='mobile')return false;
  var motion=motionFor(node);
  if(!motion)return false;
  var cue=node===document.body?/^(?:stg-screen-shake|arc-dlg-shaking-hard)$/:motion;
  var tokens=before.split(/\s+/);
  if(enabled()&&Array.from(node.classList).some(function(token){return cue.test(token)&&!tokens.includes(token);}))emit('background');
  return classes(node,before)===classes(node,current);
 }
 L.bridge.effects=Object.freeze({install:install,classes:classes,classCue:classCue,subscribe:function(fn){listeners.add(fn);return function(){listeners.delete(fn);};}});
})();
