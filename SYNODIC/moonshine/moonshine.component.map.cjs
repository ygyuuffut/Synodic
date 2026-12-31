/* Stable owned nodes/edges. All symbols share the Legend preview factory. */
(function(){'use strict';var V=MOONSHINE_MAP_VISUALS;
 function el(tag,cls){var node=document.createElement(tag);node.className='MOONSHINE-map-'+cls;return node;}
 function text(node,value){if(node._source===value)return;node._source=value;node.textContent=value;}
 function create(){var root=el('div','canvas'),edges=V.svg('svg',{'aria-hidden':'true',translate:'no'});root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('data-ms-css-layout','');root.setAttribute('translate','yes');edges.classList.add('MOONSHINE-map-edges');root.append(edges);return {root:root,edges:edges,nodes:new Map(),lines:new Map(),topology:null};}
 function node(data){var button=el('button','node'),label=el('span','label'),marker=el('span','marker');button.type='button';button.dataset.mapNode=data.id;button.dataset.visualKey=data.visualKey;button.dataset.direction=data.direction||'';button.setAttribute('aria-label',data.label||data.name);marker.setAttribute('aria-hidden','true');marker.hidden=true;button.append(V.preview(data.visualKey,data.direction,data.portrait),label,marker);text(label,data.label);label.hidden=!data.label;return {button:button,label:label,marker:marker,portrait:data.portrait,state:''};}
 function coordinates(x,y){return x.toFixed(2)+':'+y.toFixed(2);}
 function structure(model,data){
  if(model.topology===data.topology)return;
  model.topology=data.topology;
  model.root.dataset.mapProfile=data.profile;
  model.edges.setAttribute('preserveAspectRatio','none');
  var positions=new Map(),active=new Set();
  data.topology.nodes.forEach(function(n){
   active.add(n.id);
   positions.set(coordinates(n.x,n.y),n.id);
   var own=model.nodes.get(n.id);
   if(!own){
    own=node(n);model.nodes.set(n.id,own);model.root.append(own.button);
   }else if(own.portrait!==n.portrait||own.button.dataset.visualKey!==n.visualKey||own.button.dataset.direction!==(n.direction||'')){
    own.button.firstChild.replaceWith(V.preview(n.visualKey,n.direction,n.portrait));
    own.portrait=n.portrait;
    own.button.dataset.visualKey=n.visualKey;
    own.button.dataset.direction=n.direction||'';
    own.state='';
   }
   text(own.label,n.label);own.label.hidden=!n.label;
   var name=n.label||n.name;
   if(own.name!==name){own.name=name;own.button.setAttribute('aria-label',name);}
  });
  model.nodes.forEach(function(own,key){if(!active.has(key)){own.button.remove();model.nodes.delete(key);}});
  active.clear();
  data.topology.edges.forEach(function(e){
   var ends=[positions.get(coordinates(e.x1,e.y1)),positions.get(coordinates(e.x2,e.y2))];
   // Lab also draws fading stubs towards the desktop screen boundary.
   // Only lines between actual locations are connections in 039.
   if(data.profile==='lab'&&ends.includes(undefined))return;
   active.add(e.id);
   var line=model.lines.get(e.id);
   if(!line){line=V.svg('line',{'vector-effect':'non-scaling-stroke'});model.lines.set(e.id,line);model.edges.append(line);}
   line._mapEnds=ends;
  });
  model.lines.forEach(function(line,key){if(!active.has(key)){line.remove();model.lines.delete(key);}});
 }

 // Centres from the two 360 x 800 artboards. Preserve STG's graph, including
 // its optional locations. Short phones compress the gaps, never the buttons.
 var lab={vent:[180,224],arc:[180,400],merlin:[41,400],neura:[315,400],recharge:[180,512],explore:[180,606]};
 var annex={back:[180,319],comp:[73,383],holiday:[286,383],gilly:[180,463]};
 function geometry(model,data){
  if(!model.nodes.size||!model.root.clientWidth)return;
  if(data.profile!=='lab')return MOONSHINE_MAP_LAYOUT.geometry(model,data);
  var width=model.root.getBoundingClientRect().width,scale=width/model.root.clientWidth;
  if(!scale)return;
  var body=model.root.closest('[data-ms-class~="mapscreen-body"]');
  if(!body)return;
  var band=parseFloat(getComputedStyle(body).minHeight)*scale;
  if(!Number.isFinite(band))return;
  var home=data.identity==='lab:annex'?annex:lab;
  var sx=Math.min(1.2,(width-43)/278),sy=Math.max(.68,Math.min(1.13,(band+64)/800));
  var points=new Map();
  data.topology.nodes.forEach(function(n){
   var anchor=home[n.id];if(!anchor)return;
   var x=width/2+(anchor[0]-180)*sx;
   points.set(n.id,[x,(anchor[1]-400)*sy]);
   // Only the outermost labels need to move inwards on narrow screens.
   var centerCap=Math.min(112,width*.37),cap=centerCap,shift=0;
   if(x!==width/2){
    // Cap the side lanes before measuring line breaks. A long translation
    // may wrap below its own icon but cannot extend into the centre column.
    var outer=Math.min(x,width-x),space=width/2-centerCap/2-5;
    cap=Math.min(cap,2*(outer+19),space);
    var middle=Math.max(cap/2,Math.min(outer,space-cap/2));
    shift=(middle-outer)*(x<width/2?1:-1);
   }
   var label=model.nodes.get(n.id).label;
   label.style.maxWidth=cap/scale+'px';
   label.style.marginLeft=shift/scale+'px';
  });
  function labelHeight(key){
   var own=model.nodes.get(key);return own?own.label.getBoundingClientRect().height:0;
  }
  // Keep vertical labels clear of the next target even with larger type.
  // Longer translations can extend the existing scroll host.
  var height=Math.min(band-48,(home===lab?576:328)*sy);
  var above,below;
  if(home===lab){
   var charge=Math.max(112*sy,64+labelHeight('arc'));
   var explore=charge+Math.max(94*sy,52+labelHeight('recharge'));
   if(points.has('recharge'))points.get('recharge')[1]=charge;
   if(points.has('explore'))points.get('explore')[1]=explore;
   above=176*sy+28+labelHeight('vent');
   below=Math.max(explore+28+labelHeight('explore'),28+Math.max(labelHeight('merlin'),labelHeight('neura')));
  }else{
   above=81*sy+28+labelHeight('back');
   below=Math.max(63*sy+40+labelHeight('gilly'),12+Math.max(labelHeight('comp'),labelHeight('holiday')));
  }
  height=Math.max(height,above+below);
  // The native scroller reserves 64px for the HUD plus 8px extra bottom padding.
  var middle=Math.max(above,Math.min(height/2+36,height-below));
  model.root.style.height=Math.round(height/scale)+'px';
  model.edges.setAttribute('viewBox',[0,0,width,height].join(' '));
  points.forEach(function(pt,key){
   pt[1]+=middle;
   var button=model.nodes.get(key).button;
   button.style.left=(100*pt[0]/width)+'%';
   button.style.top=(100*pt[1]/height)+'%';
  });
  model.lines.forEach(function(line){
   line._mapEnds.forEach(function(id,i){
    var pt=points.get(id);if(!pt)return;
    line.setAttribute('x'+(i+1),pt[0]);line.setAttribute('y'+(i+1),pt[1]);
   });
  });
 }

 // A location marker is presentation only. Travel points keep their
 // direction, and only native cleared flags can complete connecting edges.
 function completedLevel(node,key,profile){
  if(profile==='lab')return false; // The hub keeps every location icon, including the current one.
  return (node.current||node.cleared)&&!key.startsWith('nav.')&&key!=='logic.pylorus';
 }
 function state(model,data){
  var states=new Map(),destination=data.state.destination;
  data.state.nodes.forEach(function(n){
   states.set(n.id,n);
   var own=model.nodes.get(n.id);if(!own)return;
   var key=[data.profile,n.current,n.available,n.cleared,n.news,n.muted,n.locked,destination].join(':');
   if(own.state===key)return;
   own.state=key;
   var button=own.button;
   button.dataset.news=String(n.news);
   button.dataset.muted=String(n.muted);
   button.dataset.current=String(n.current);
   button.toggleAttribute('data-destination',n.id===destination);
   button.dataset.available=String(n.available&&(!destination||n.id===destination));
   button.dataset.cleared=String(n.cleared);
   button.setAttribute('aria-disabled',String(!n.available||!!destination));
   button.tabIndex=n.available&&!destination?0:-1;
   own.marker.hidden=!n.current;
   if(n.current)button.setAttribute('aria-current','location');else button.removeAttribute('aria-current');
   if(n.locked&&!own.lock){own.lock=V.lock();button.append(own.lock);}
   if(!n.locked&&own.lock){own.lock.remove();own.lock=null;}
   V.complete(button.firstChild,completedLevel(n,button.dataset.visualKey,data.profile),button.dataset.direction);
  });
  data.state.edges.forEach(function(e){
   var line=model.lines.get(e.id);if(!line)return;
   var a=states.get(line._mapEnds[0]),b=states.get(line._mapEnds[1]);
   var paint='default';
   if(data.profile==='lab')paint='free';
   else if(a&&b){
    if(a.cleared&&b.cleared)paint='completed';
    else if((a.current&&b.available&&(!destination||destination===b.id))||
            (b.current&&a.available&&(!destination||destination===a.id)))paint='active';
   }
   if(line.dataset.mapEdge!==paint)line.dataset.mapEdge=paint;
   if(line.dataset.emphasized!==String(e.emphasized))line.dataset.emphasized=String(e.emphasized);
  });
 }
 window.MOONSHINE_MAP_COMPONENTS=Object.freeze({create:create,structure:structure,state:state,geometry:geometry});
})();
