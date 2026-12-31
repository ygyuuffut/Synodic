/* Plain chrome content normalization; no visibility, layout or animation. */
(function(){'use strict';var L=window.LUNAR;
 // Expand attested STG dialogue in the presentation copy only. Raw story
 // buffers, identifiers, attributes and native callbacks keep their spelling.
 var spoken={
  toldja:'told you',ashhole:'asshole',gonna:'going to',wanna:'want to',kinda:'kind of',
  gotta:'have to',shoulda:'should have',outta:'out of',whaddya:'what do you',
  dunno:"I don't know",cuz:'because',"y'know":'you know',"s'posed":'supposed',
  "c'mon":'come on',"c'mere":'come here',"lil'":'little',
  "runnin'":'running',"starin'":'staring',"lookin'":'looking',"gettin'":'getting',
  "peepin'":'peeping',"eatin'":'eating',"kickin'":'kicking',"fightin'":'fighting',"beggin'":'begging'
 };
 var dialect=new RegExp('(?<![\\w-])(?:'+Object.keys(spoken).join('|').replace(/'/g,"['’]")+')(?![\\w-])','gi');
 function narrative(text){
  return text.replace(dialect,function(word){
   var expanded=spoken[word.toLowerCase().replace(/’/g,"'")];
   if(word===word.toUpperCase())return expanded.toUpperCase();
   return word[0]===word[0].toUpperCase()?expanded[0].toUpperCase()+expanded.slice(1):expanded;
  });
 }
 function block(node,path){return copyBlock(node,path,false);}
 function copyBlock(node,path,verbatim){path=String(path==null?'0':path);var key='MOONSHINE-chrome-content-'+path;
  if(node.tag==='#text')return {tag:'#text',key:key,text:verbatim?node.text:narrative(node.text)};
  if(/^(img|picture|svg|image|canvas|video|iframe|object|embed)$/.test(node.tag))return null;
  var attrs=Object.assign({},node.attrs),classes=attrs['data-ms-class']||'';
  if(node.tag==='button'||/\b(?:arc-dlg-name|enc-title|ev-title|arc-dlg-opts|enc-choices|ev-choices|blessing-actions|body-senses-row|enc-sense-row|body-exit-btn|enc-collapse-btn|enc-page-continue|enc-continue|avery-love-wrap|avery-love-num|avery-love-track|fate-avery-hpnum)\b/.test(classes))return null;
  // Content identity is semantic position, independent of native node replacement.
  // Narrative commands use the formal story ID; these blocks carry no controls.
  if(attrs['data-ms-id'])attrs.id='MOONSHINE-'+attrs['data-ms-id'];
  var literal=verbatim||attrs.translate==='no'||attrs.lang&&!/^en(?:-|$)/i.test(attrs.lang)||
    /^(code|pre|kbd|samp)$/.test(node.tag)||classes.split(/\s+/).includes('notranslate');
  var children=node.children.map(function(child,index){return copyBlock(child,path+'.'+index,literal);}).filter(Boolean);
  // Only the native result labels prefix their category with a decorative emoji.
  if(classes.split(/\s+/).includes('mm-nbar-lbl')&&children[0]&&children[0].tag==='#text'){
   children[0].text=children[0].text.replace(/^[🔥⚡💠]\uFE0F?\s*/u,'');
  }
  return {tag:node.tag,key:key,attrs:attrs,svg:node.svg,children:children};
 }
 function love(text){var match=String(text||'').match(/^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*♥\s*LOVE\s*$/i);if(!match)return null;var current=Number(match[1]),maximum=Number(match[2]);return Number.isFinite(current)&&Number.isFinite(maximum)&&maximum>0?{current:current,maximum:maximum}:null;}
 function hp(text){var match=String(text||'').match(/^\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\s*HP\s*$/i);if(!match)return null;var current=Number(match[1]),maximum=Number(match[2]);return Number.isFinite(current)&&Number.isFinite(maximum)&&maximum>0?{current:current,maximum:maximum}:null;}
 // The 0.3000 author badge starts with a route identifier. Only its
 // trailing current/total pair is public story progress.
 function progress(text){var pair=String(text||'').match(/(\d+)\s*\/\s*(\d+)\s*$/);return pair?pair[1]+'/'+pair[2]:'';}
 function marionStats(v){return {chaos:v.Chaos||0,logic:v.Logic||0,grace:v.Grace||0};}
 L.adapter.chrome={progress:progress,marionStats:marionStats,block:block,love:love,hp:hp,mode:function(scene){return scene==='Start'?'COMBAT':/^(?:MapScreen|StomachMap|Lab)$/.test(scene)?'MAP':/^(?:boot|Menu|CharacterSelect)$/.test(scene)?'OUTSIDE':'NORMAL';}};
})();
