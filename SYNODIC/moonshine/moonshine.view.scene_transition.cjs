/* Owned scene layers: no native DOM, gameplay reads, polling or resource semantics. */
(function(){'use strict';var api=LUNAR.api.moonshine,transitions=api.transitions,layer=null,old=null,next=null,veil=null,dim=null,label=null,activeId=0,version=0,heldBackground=null,motions=[],decodes=[],reduced=matchMedia('(prefers-reduced-motion:reduce)');
 function shadeStyle(node,root){
  if(node.hasAttribute('data-ms-native-scrim'))return getComputedStyle(node,'::before');
  if(node.matches('[data-ms-vignette],[data-ms-class~="blessing-bg"]'))return getComputedStyle(node,'::after');
  var shade=node.querySelector('.MOONSHINE-story-background-shade');
  if(!shade&&node.matches('[data-ms-class~="ev-bg"]'))shade=node.parentElement.querySelector('[data-ms-class~="ev-gradient"]');
  if(!shade&&node.matches('[data-ms-class~="stg-body-bg-layer"]'))shade=root.querySelector('[data-ms-id="stg-body-root"] [data-ms-class~="ev-gradient"]');
  return shade&&getComputedStyle(shade);
 }
 function background(){var root=window.MOONSHINE_RUNTIME&&MOONSHINE_RUNTIME.root();if(!root)return null;
  var passage=root.querySelector('[data-ms-class~="passage"]:not([data-ms-class~="passage-out"])')||root;
  var nodes=Array.from(passage.querySelectorAll('[data-ms-class~="menu-bg"],[data-ms-class~="charsel-bg"],[data-ms-class~="mapscreen-bg"],[data-ms-class~="ev-bg"],[data-ms-class~="rest-bg"],[data-ms-class~="stg-bg"],[data-ms-id="upgrade-bg-el"],[data-ms-id="blessing-bg-el"]'));
  var story=root.querySelector('#MOONSHINE-story-choice-background');if(story)nodes.unshift(story);
  nodes.push.apply(nodes,Array.from(root.querySelectorAll('[data-ms-class~="stg-body-bg-layer"],[data-ms-class~="stomach-bg-layer"]')));
  for(var i=0;i<Math.min(nodes.length,8);i++){
   var node=nodes[i],css=getComputedStyle(node);
   if(css.display==='none'||css.visibility!=='visible'||!Number(css.opacity)||css.backgroundImage==='none')continue;
   var tint=shadeStyle(node,root);
   var chrome=root.querySelector('#MOONSHINE-persistent-chrome');
   var veil=chrome&&getComputedStyle(chrome,'::before').backgroundColor;
   return {image:css.backgroundImage,color:css.backgroundColor,size:css.backgroundSize,position:css.backgroundPosition,
    tint:tint&&{image:tint.backgroundImage,opacity:tint.opacity},veil:veil||'transparent'};
  }return null;
 }
 function apply(node,value){node.style.backgroundImage=value?value.image:'none';node.style.backgroundColor=value?value.color:'#000';node.style.backgroundSize=value?value.size:'cover';node.style.backgroundPosition=value?value.position:'center';node.style.backgroundRepeat='no-repeat';}
 function build(){
  if(layer)return;
  layer=document.createElement('section');
  layer.id='MOONSHINE-scene-transition';layer.hidden=true;
  layer.setAttribute('data-MOONSHINE-owned','');layer.setAttribute('translate','no');
  layer.setAttribute('aria-label','Loading');layer.setAttribute('role','status');
  old=document.createElement('div');next=document.createElement('div');
  dim=document.createElement('div');label=document.createElement('div');
  old.className=next.className='MOONSHINE-scene-background';dim.className='MOONSHINE-scene-dim';
  label.className='MOONSHINE-scene-label';label.setAttribute('aria-hidden','true');
  // 015 Minor and the Lavender frame sequence. Each frame rotates the same O outline by 18 degrees.
  label.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="200 809 217 54" aria-hidden="true" focusable="false">
  <path d="M0.102,-0L0.102,-0.714L0.141,-0.714L0.141,-0.036L0.489,-0.036L0.489,-0L0.102,-0Z" transform="matrix(53.33333 0 0 53.3333 195.38497 850.10426)" fill="rgb(192,173,235)"/>
  <path d="M0.269,-0.539C0.326,-0.539 0.368,-0.524 0.396,-0.494C0.424,-0.465 0.439,-0.418 0.439,-0.353L0.439,-0L0.408,-0L0.401,-0.098L0.399,-0.098C0.388,-0.078 0.375,-0.059 0.359,-0.043C0.342,-0.027 0.322,-0.014 0.298,-0.004C0.274,0.005 0.244,0.01 0.209,0.01C0.175,0.01 0.145,0.004 0.121,-0.007C0.097,-0.019 0.079,-0.035 0.066,-0.057C0.054,-0.078 0.048,-0.103 0.048,-0.133C0.048,-0.186 0.07,-0.226 0.113,-0.253C0.157,-0.279 0.219,-0.295 0.3,-0.299L0.4,-0.305L0.4,-0.345C0.4,-0.402 0.389,-0.443 0.367,-0.468C0.345,-0.492 0.312,-0.504 0.268,-0.504C0.241,-0.504 0.215,-0.501 0.19,-0.495C0.165,-0.488 0.139,-0.478 0.111,-0.464L0.099,-0.498C0.125,-0.51 0.152,-0.52 0.18,-0.528C0.209,-0.535 0.238,-0.539 0.269,-0.539ZM0.304,-0.268C0.236,-0.265 0.183,-0.252 0.145,-0.231C0.107,-0.21 0.088,-0.177 0.088,-0.133C0.088,-0.099 0.099,-0.072 0.121,-0.053C0.143,-0.034 0.174,-0.024 0.213,-0.024C0.276,-0.024 0.322,-0.042 0.353,-0.077C0.384,-0.113 0.4,-0.16 0.4,-0.219L0.4,-0.272L0.304,-0.268Z" transform="matrix(53.33333 0 0 53.3333 250.29997 850.10426)" fill="rgb(192,173,235)"/>
  <path d="M0.281,0.01C0.207,0.01 0.152,-0.013 0.114,-0.058C0.077,-0.104 0.058,-0.17 0.058,-0.257C0.058,-0.348 0.078,-0.418 0.118,-0.467C0.158,-0.515 0.215,-0.54 0.288,-0.54C0.319,-0.54 0.346,-0.535 0.369,-0.524C0.392,-0.514 0.412,-0.5 0.427,-0.483C0.443,-0.466 0.455,-0.446 0.463,-0.425L0.466,-0.425C0.465,-0.445 0.464,-0.465 0.464,-0.485C0.463,-0.506 0.463,-0.525 0.463,-0.544L0.463,-0.76L0.501,-0.76L0.501,-0L0.469,-0L0.465,-0.105L0.463,-0.105C0.454,-0.084 0.442,-0.065 0.427,-0.048C0.411,-0.03 0.391,-0.016 0.368,-0.006C0.344,0.005 0.315,0.01 0.281,0.01ZM0.284,-0.025C0.349,-0.025 0.395,-0.045 0.422,-0.086C0.449,-0.127 0.463,-0.185 0.463,-0.26L0.463,-0.266C0.463,-0.343 0.449,-0.402 0.421,-0.443C0.393,-0.484 0.35,-0.505 0.29,-0.505C0.228,-0.505 0.181,-0.484 0.148,-0.442C0.115,-0.4 0.098,-0.338 0.098,-0.256C0.098,-0.179 0.113,-0.122 0.144,-0.083C0.175,-0.044 0.221,-0.025 0.284,-0.025Z" transform="matrix(53.33333 0 0 53.3333 278.09497 850.10426)" fill="rgb(192,173,235)"/>
  <path d="M0.128,-0.53L0.128,-0L0.089,-0L0.089,-0.53L0.128,-0.53ZM0.108,-0.724C0.121,-0.724 0.129,-0.721 0.134,-0.714C0.138,-0.707 0.14,-0.698 0.14,-0.688C0.14,-0.677 0.138,-0.669 0.134,-0.662C0.129,-0.655 0.121,-0.652 0.108,-0.652C0.098,-0.652 0.09,-0.655 0.085,-0.662C0.08,-0.669 0.078,-0.677 0.078,-0.688C0.078,-0.698 0.08,-0.707 0.085,-0.714C0.09,-0.721 0.098,-0.724 0.108,-0.724Z" transform="matrix(53.33333 0 0 53.3333 309.53497 850.10426)" fill="rgb(192,173,235)"/>
  <path d="M0.316,-0.54C0.375,-0.54 0.42,-0.524 0.451,-0.493C0.483,-0.461 0.499,-0.413 0.499,-0.347L0.499,-0L0.46,-0L0.46,-0.345C0.46,-0.4 0.448,-0.441 0.422,-0.466C0.397,-0.492 0.36,-0.505 0.313,-0.505C0.256,-0.505 0.21,-0.488 0.177,-0.453C0.144,-0.419 0.128,-0.367 0.128,-0.297L0.128,-0L0.089,-0L0.089,-0.53L0.12,-0.53L0.126,-0.426L0.129,-0.426C0.137,-0.447 0.15,-0.465 0.166,-0.482C0.182,-0.5 0.202,-0.513 0.227,-0.524C0.252,-0.534 0.282,-0.54 0.316,-0.54Z" transform="matrix(53.33333 0 0 53.3333 321.12747 850.10426)" fill="rgb(192,173,235)"/>
  <path d="M0.287,-0.54C0.333,-0.54 0.369,-0.531 0.396,-0.513C0.423,-0.495 0.444,-0.472 0.459,-0.443L0.462,-0.443L0.468,-0.53L0.5,-0.53L0.5,0.022C0.5,0.066 0.492,0.104 0.477,0.137C0.462,0.169 0.439,0.195 0.406,0.213C0.373,0.231 0.33,0.24 0.276,0.24C0.236,0.24 0.201,0.237 0.171,0.23C0.141,0.223 0.113,0.214 0.089,0.204L0.089,0.163C0.113,0.175 0.141,0.185 0.173,0.193C0.205,0.201 0.24,0.205 0.277,0.205C0.343,0.205 0.39,0.189 0.419,0.156C0.447,0.122 0.461,0.078 0.461,0.023L0.461,-0.015C0.461,-0.032 0.462,-0.047 0.462,-0.061C0.462,-0.076 0.463,-0.091 0.464,-0.108L0.461,-0.108C0.448,-0.069 0.425,-0.04 0.394,-0.02C0.362,0 0.323,0.01 0.276,0.01C0.208,0.01 0.154,-0.013 0.116,-0.059C0.077,-0.104 0.058,-0.171 0.058,-0.258C0.058,-0.345 0.078,-0.414 0.116,-0.464C0.155,-0.514 0.212,-0.54 0.287,-0.54ZM0.289,-0.505C0.246,-0.505 0.21,-0.495 0.182,-0.475C0.154,-0.456 0.133,-0.428 0.119,-0.391C0.105,-0.354 0.098,-0.31 0.098,-0.258C0.098,-0.182 0.114,-0.124 0.145,-0.084C0.176,-0.044 0.221,-0.025 0.279,-0.025C0.316,-0.025 0.346,-0.031 0.369,-0.043C0.393,-0.055 0.411,-0.072 0.425,-0.093C0.438,-0.114 0.448,-0.137 0.453,-0.164C0.459,-0.19 0.462,-0.218 0.462,-0.246L0.462,-0.289C0.462,-0.332 0.456,-0.37 0.445,-0.402C0.435,-0.435 0.417,-0.46 0.392,-0.478C0.367,-0.496 0.333,-0.505 0.289,-0.505Z" transform="matrix(53.33333 0 0 53.3333 352.17497 850.10426)" fill="rgb(192,173,235)"/>
  <path d="M0.082,-0.029C0.082,-0.041 0.085,-0.05 0.09,-0.057C0.095,-0.064 0.103,-0.068 0.115,-0.068C0.128,-0.068 0.137,-0.064 0.142,-0.057C0.147,-0.05 0.149,-0.041 0.149,-0.029C0.149,-0.018 0.147,-0.008 0.142,-0.001C0.137,0.006 0.128,0.009 0.115,0.009C0.103,0.009 0.095,0.006 0.09,-0.001C0.085,-0.008 0.082,-0.018 0.082,-0.029Z" transform="matrix(53.33333 0 0 53.3333 383.61496 850.10426)" fill="rgb(192,173,235)"/>
  <path d="M0.082,-0.029C0.082,-0.041 0.085,-0.05 0.09,-0.057C0.095,-0.064 0.103,-0.068 0.115,-0.068C0.128,-0.068 0.137,-0.064 0.142,-0.057C0.147,-0.05 0.149,-0.041 0.149,-0.029C0.149,-0.018 0.147,-0.008 0.142,-0.001C0.137,0.006 0.128,0.009 0.115,0.009C0.103,0.009 0.095,0.006 0.09,-0.001C0.085,-0.008 0.082,-0.018 0.082,-0.029Z" transform="matrix(53.33333 0 0 53.3333 395.8683 850.10426)" fill="rgb(192,173,235)"/>
  <path d="M0.082,-0.029C0.082,-0.041 0.085,-0.05 0.09,-0.057C0.095,-0.064 0.103,-0.068 0.115,-0.068C0.128,-0.068 0.137,-0.064 0.142,-0.057C0.147,-0.05 0.149,-0.041 0.149,-0.029C0.149,-0.018 0.147,-0.008 0.142,-0.001C0.137,0.006 0.128,0.009 0.115,0.009C0.103,0.009 0.095,0.006 0.09,-0.001C0.085,-0.008 0.082,-0.018 0.082,-0.029Z" transform="matrix(53.33333 0 0 53.3333 408.12163 850.10426)" fill="rgb(192,173,235)"/>
  <svg x="217.01331" y="816.43997" width="40" height="40" viewBox="-20 -20 40 40" overflow="visible"><g class="MOONSHINE-scene-arc"><path d="M0.501,-0.092C0.444,-0.092 0.391,-0.102 0.341,-0.124C0.292,-0.145 0.248,-0.174 0.211,-0.211C0.174,-0.248 0.145,-0.292 0.123,-0.342C0.102,-0.391 0.092,-0.444 0.092,-0.501C0.092,-0.557 0.102,-0.61 0.124,-0.659C0.145,-0.708 0.174,-0.752 0.211,-0.789C0.248,-0.826 0.292,-0.855 0.341,-0.876C0.391,-0.898 0.444,-0.908 0.5,-0.908C0.513,-0.908 0.523,-0.904 0.531,-0.896C0.539,-0.888 0.543,-0.878 0.543,-0.866C0.543,-0.853 0.539,-0.843 0.531,-0.835C0.523,-0.826 0.513,-0.822 0.5,-0.822C0.411,-0.822 0.335,-0.791 0.272,-0.729C0.209,-0.666 0.178,-0.59 0.178,-0.501C0.178,-0.411 0.209,-0.335 0.272,-0.272C0.335,-0.209 0.411,-0.178 0.5,-0.178C0.59,-0.178 0.666,-0.209 0.729,-0.272C0.791,-0.335 0.822,-0.411 0.822,-0.5C0.822,-0.513 0.826,-0.523 0.835,-0.531C0.843,-0.539 0.853,-0.543 0.866,-0.543C0.878,-0.543 0.888,-0.539 0.896,-0.531C0.904,-0.523 0.908,-0.513 0.908,-0.5C0.908,-0.444 0.898,-0.391 0.876,-0.341C0.855,-0.292 0.826,-0.248 0.789,-0.211C0.752,-0.174 0.708,-0.145 0.659,-0.124C0.61,-0.102 0.557,-0.092 0.501,-0.092Z" transform="matrix(33.74774 0 0 33.74772 -16.8739 16.87205)" fill="rgb(192,173,235)"/></g></svg>
  </svg>`;
  veil=document.createElement('div');veil.className='MOONSHINE-scene-background';
  layer.append(old,next,veil,dim,label);document.body.append(layer);}
 async function prepare(){var policy=api.assets.presentation();await Promise.all((policy.criticalURLs||[]).map(function(url){return new Promise(function(resolve,reject){var image=new Image(),done=false,timer,entry={image:image,cancel:function(){finish(new Error('Stale critical decode'));}};decodes.push(entry);function finish(error){if(done)return;done=true;clearTimeout(timer);image.onload=image.onerror=null;image.removeAttribute('src');if(error){api.logger.scope('MOONSHINE.transition').error('ASSET_DECODE_TIMEOUT',error,{tier:'critical'});reject(error);}else resolve();}api.timing.ui(function(){timer=setTimeout(function(){finish(new Error('Critical artwork decode timed out'));},policy.decodeTimeoutMs);});image.onload=function(){image.decode().then(function(){finish();},finish);};image.onerror=function(){finish(new Error('Critical artwork unavailable'));};image.src=url;});}));decodes=[];}
 function reset(){decodes.forEach(function(entry){entry.image.onload=entry.image.onerror=null;entry.image.removeAttribute('src');entry.cancel();});decodes=[];motions.forEach(function(a){a.cancel();});motions=[];if(!layer)return;layer.hidden=true;layer.classList.remove('MOONSHINE-scene-ready','MOONSHINE-scene-reveal');next.style.opacity='0';dim.style.opacity='0';apply(old,null);apply(next,null);}
 function capture(value){
  var previous=activeId?heldBackground:background();version++;reset();build();activeId=value.id;heldBackground=previous;apply(old,previous);
  var tint=previous&&previous.tint;
  next.style.backgroundImage=tint?tint.image:'none';
  next.style.backgroundColor='transparent';
  next.style.opacity=tint?tint.opacity:'0';
  // The minor loading dimmer goes over the outgoing scene's existing veil.
  veil.style.backgroundColor=previous?previous.veil:'transparent';
 }
 function show(value){if(activeId!==value.id)capture(value);layer.hidden=false;dim.style.opacity='.5';label.style.opacity='1';var width=parseFloat(getComputedStyle(layer).width),painted=layer.getBoundingClientRect().width;if(width&&painted)layer.style.setProperty('--MOONSHINE-loading-scale',String(width/painted));}
 function stop(){version++;reset();activeId=0;heldBackground=null;}
 window.MOONSHINE_SCENE_TRANSITION=Object.freeze({prepare:prepare,capture:capture,show:show,stop:stop,visible:function(){return !!layer&&!layer.hidden;}});
})();
