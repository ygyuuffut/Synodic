/* Stable owned nodes/edges. All symbols share the Legend preview factory. */
(function(){'use strict';var V=MOONSHINE_MAP_VISUALS;
 function el(tag,cls){var node=document.createElement(tag);node.className='MOONSHINE-map-'+cls;return node;}
 function text(node,value){if(node._source===value)return;node._source=value;node.textContent=value;}
 function create(){var root=el('div','canvas'),edges=V.svg('svg',{'aria-hidden':'true',translate:'no'});root.setAttribute('data-MOONSHINE-owned','');root.setAttribute('data-ms-css-layout','');root.setAttribute('translate','yes');edges.classList.add('MOONSHINE-map-edges');root.append(edges);return {root:root,edges:edges,nodes:new Map(),lines:new Map(),topology:null};}
 function node(data){var button=el('button','node'),label=el('span','label'),marker=el('span','marker');button.type='button';button.dataset.mapNode=data.id;button.dataset.visualKey=data.visualKey;button.dataset.direction=data.direction||'';button.setAttribute('aria-label',data.label||data.name);marker.setAttribute('aria-hidden','true');marker.hidden=true;button.append(V.preview(data.visualKey,data.direction),label,marker);text(label,data.label);label.hidden=!data.label;return {button:button,label:label,marker:marker,state:''};}
 function coordinates(x,y){return x.toFixed(2)+':'+y.toFixed(2);}
 function structure(model,data){if(model.topology===data.topology)return;model.topology=data.topology;var nodes=data.topology.nodes,active=new Set(),minX=Math.min.apply(null,nodes.map(function(n){return n.x;}))-110,minY=Math.min.apply(null,nodes.map(function(n){return n.y;}))-110,maxX=Math.max.apply(null,nodes.map(function(n){return n.x;}))+110,maxY=Math.max.apply(null,nodes.map(function(n){return n.y;}))+150,w=Math.max(1,maxX-minX),h=Math.max(1,maxY-minY);
  model.root.dataset.mapProfile=data.profile;model.crop={w:w,h:h,minX:minX};model.root.style.aspectRatio=w+' / '+h;model.edges.setAttribute('viewBox',[minX,minY,w,h].join(' '));model.edges.setAttribute('preserveAspectRatio','none');
  var positions=new Map();
  nodes.forEach(function(n){active.add(n.id);positions.set(coordinates(n.x,n.y),n.id);var own=model.nodes.get(n.id);if(!own){own=node(n);model.nodes.set(n.id,own);model.root.append(own.button);}else if(own.button.dataset.visualKey!==n.visualKey||own.button.dataset.direction!==(n.direction||'')){own.button.firstChild.replaceWith(V.preview(n.visualKey,n.direction));own.button.dataset.visualKey=n.visualKey;own.button.dataset.direction=n.direction||'';own.state='';}
   text(own.label,n.label);own.label.hidden=!n.label;var name=n.label||n.name;if(own.name!==name){own.name=name;own.button.setAttribute('aria-label',name);}own.button.style.left=((n.x-minX)/w*100)+'%';own.button.style.top=((n.y-minY)/h*100)+'%';});
  model.nodes.forEach(function(own,key){if(!active.has(key)){own.button.remove();model.nodes.delete(key);}});
  active.clear();data.topology.edges.forEach(function(e){active.add(e.id);var line=model.lines.get(e.id);if(!line){line=V.svg('line',{'vector-effect':'non-scaling-stroke'});model.lines.set(e.id,line);model.edges.append(line);}['x1','x2','y1','y2'].forEach(function(k){line.setAttribute(k,e[k]);});line.setAttribute('stroke-dasharray',e.dash);line._mapEnds=[positions.get(coordinates(e.x1,e.y1)),positions.get(coordinates(e.x2,e.y2))];});model.lines.forEach(function(line,key){if(!active.has(key)){line.remove();model.lines.delete(key);}});
 }
 // Unlabelled stomach maps. Preserve every route, column and row, but
 // increase clearance only between rows whose actual hit boxes would meet.
 function stomachHeight(model,data,rect,box,scale){
  var crop=model.crop,points=data.topology.nodes.slice().sort(function(a,b){return a.y-b.y;});
  var rows=new Map(),first=points[0].y,gutter=box.height/2+3,step=rect.width/crop.w;
  // Diagonals get the same four-pixel clearance as vertical neighbours.
  // Keep the compact portrait spacing on larger screens to avoid a jump
  // between adjacent phone widths while the browser relays a resize.
  var hitStep=Math.min(rect.width,320)/crop.w;
  var lastY=first,last=gutter;
  points.forEach(function(n,i){
   var y=Math.max(gutter+(n.y-first)*step,last+Math.min((n.y-lastY)*step,box.height/2));
   for(var j=0;j<i;j++){
    var above=points[j];
    if(above.y<n.y&&Math.abs(n.x-above.x)*hitStep<box.width+4)y=Math.max(y,rows.get(above.y)+box.height+4);
   }
   rows.set(n.y,y);
   lastY=n.y;
   last=y;
  });
  var height=last+gutter;
  model.edges.setAttribute('viewBox',[crop.minX,0,crop.w,height].join(' '));
  points.forEach(function(n){model.nodes.get(n.id).button.style.top=(100*rows.get(n.y)/height)+'%';});
  data.topology.edges.forEach(function(edge){
   var line=model.lines.get(edge.id);
   line.setAttribute('y1',rows.get(edge.y1));
   line.setAttribute('y2',rows.get(edge.y2));
  });
  return height/scale;
 }
 function geometry(model,data){if(!model.crop||!model.nodes.size||!model.root.clientWidth)return;var button=model.nodes.values().next().value.button,box=button.getBoundingClientRect(),rect=model.root.getBoundingClientRect(),scale=rect.width/model.root.clientWidth||1;
  if(data.profile.indexOf('stomach.')===0){
   model.root.style.height=Math.ceil(stomachHeight(model,data,rect,box,scale))+'px';
   model.root.style.aspectRatio='auto';
   return;
  }
  var points=data.topology.nodes.slice().sort(function(a,b){return a.x-b.x;}),minimum=180,xLimit=(box.width+4)/scale/model.root.clientWidth*model.crop.w;
  // Cold geometry only: neighboring horizontal bands determine vertical touch
  // clearance. Unrelated columns need not become separate stretched rows.
  for(var i=0;i<points.length;i++)for(var j=i+1;j<points.length&&points[j].x-points[i].x<xLimit;j++){var gap=Math.abs(points[j].y-points[i].y)/model.crop.h;if(gap)minimum=Math.max(minimum,(box.height+8)/scale/gap);}
  // Keep the old center points and pack the vertical projection without shrinking hit targets.
  var height=Math.ceil(Math.max(minimum,model.root.clientWidth*model.crop.h/model.crop.w));if(model.height!==height){model.height=height;model.root.style.height=height+'px';}model.root.style.aspectRatio='auto';}

 // A location marker is presentation only. Travel points keep their
 // direction, and only native cleared flags can complete connecting edges.
 function completedLevel(node,key){
  return (node.current||node.cleared)&&!key.startsWith('nav.')&&key!=='logic.pylorus';
 }
 function state(model,data){data.state.nodes.forEach(function(n){var own=model.nodes.get(n.id);if(!own)return;var key=[n.current,n.available,n.cleared].join(':');if(own.state!==key){own.state=key;own.button.dataset.current=String(n.current);own.button.dataset.available=String(n.available);own.button.dataset.cleared=String(n.cleared);own.button.setAttribute('aria-disabled',String(!n.available));own.button.tabIndex=n.available?0:-1;own.marker.hidden=!n.current;if(n.current)own.button.setAttribute('aria-current','location');else own.button.removeAttribute('aria-current');V.complete(own.button.firstChild,completedLevel(n,own.button.dataset.visualKey),own.button.dataset.direction);}
  });data.state.edges.forEach(function(e){var line=model.lines.get(e.id);if(!line)return;var complete=line._mapEnds.every(function(id){var node=model.nodes.get(id);return node&&node.button.dataset.cleared==='true';});var paint=complete?'completed':e.emphasized?'active':'default';if(line.dataset.mapEdge!==paint)line.dataset.mapEdge=paint;if(line.dataset.emphasized!==String(e.emphasized))line.dataset.emphasized=String(e.emphasized);});}
 window.MOONSHINE_MAP_COMPONENTS=Object.freeze({create:create,structure:structure,state:state,geometry:geometry});
})();
