/* 039. Reflow the owned portrait graph when its topology or viewport changes.
   All dimensions here are painted CSS pixels, including the 44px buttons. */
(function(){'use strict';
 function rowsOf(nodes){
  const groups=new Map();
  for(const n of nodes){
   if(!groups.has(n.y))groups.set(n.y,[]);
   groups.get(n.y).push(n);
  }
  return Array.from(groups.values(),row=>row.sort((a,b)=>a.x-b.x)).sort((a,b)=>a[0].y-b[0].y);
 }

 function manor(rows,space,foyer){
  const {axis,width,room,pad,hit,labels,points}=space;
  // Foyer reserves both side lanes even on runs with a single side vent.
  // Each tunnel has three columns. Only the eastern route has a central stop.
  const columns=foyer?[]:Array.from(new Set(rows.flat().map(n=>n.x))).sort((a,b)=>a-b);
  const ranks=new Map(columns.map((x,i)=>[x,i-(columns.length-1)/2]));
  const step=foyer?Math.min(72,Math.floor((width-2*pad)/4)):
   Math.min(columns.length===2?128:88,(width-2*pad)/Math.max(1,columns.length-1));
  const pitch=foyer?Math.min(60,Math.max(hit+12,Math.floor((room-2*pad)/Math.max(1,rows.length-1)))):step;
  const origin=rows[0][0].x;
  const side=n=>n.visualKey==='nav.vent'&&n.x!==origin;
  let y=pad;
  for(const row of rows){
   // The top and bottom vents are on the main axis. A returning side
   // vent below the wing doors can occupy a row of its own.
   const count=foyer?row.filter(n=>!side(n)).length:row.length;
   let labelHeight=0,rank=-(count-1)/2;
   for(const n of row){
    let offset;
    if(!foyer)offset=ranks.get(n.x)*step;
    else if(side(n))offset=Math.sign(n.x-origin)*Math.max(1,(count+1)/2)*step;
    else{
     // Allow the full 112px label width on either side of the rest stop.
     const spacing=n.visualKey==='nav.exit'?Math.min(96,axis-56):step;
     offset=rank++*spacing;
    }
    points.set(n.id,{x:axis+offset,y});
    labelHeight=Math.max(labelHeight,labels.get(n.id)||0);
   }
   if(row===rows[rows.length-1])return y+pad+labelHeight;
   y+=Math.max(pitch,hit+4+labelHeight);
  }
 }

 function stomach(rows,space){
  const {axis,width,room,pad,hit,points}=space;
  const xs=rows.flat().map(n=>n.x),left=Math.min(...xs),right=Math.max(...xs);
  const middle=(left+right)/2;
  // The ring has two centre stops between pairs of outer stops. Keep
  // the two outer arms straight and displace an inset only for clearance.
  const inset=rows.map((row,i)=>row.length===1&&row[0].x===middle&&
   rows[i-1]?.length>1&&rows[i+1]?.length>1);
  const steps=Math.max(1,inset.filter(v=>!v).length-1);
  const pitch=Math.min(steps<=4?88:64,Math.max(hit+12,Math.floor((room-2*pad)/steps)));
  const span=Math.min(width-2*pad,240,(right-left)*pitch*steps/Math.max(1,rows[rows.length-1][0].y-rows[0][0].y));
  const scale=span/Math.max(1,right-left);
  let y=pad;
  for(let i=0;i<rows.length;i++){
   let center=y;
   if(inset[i]){
    const close=row=>row.some(n=>Math.abs(n.x-middle)*scale<hit+4);
    const low=close(rows[i-1])?hit+4:0,high=close(rows[i+1])?hit+4:0;
    center=y-pitch+Math.max(low,Math.min(pitch/2,pitch-high));
   }else y+=pitch;
   for(const n of rows[i])points.set(n.id,{x:axis+(n.x-middle)*scale,y:center});
  }
  return 2*pad+pitch*steps;
 }

 function geometry(model,data){
  const root=model.root;
  if(!root.clientWidth||!model.nodes.size)return;
  const width=root.getBoundingClientRect().width,scale=width/root.clientWidth;
  if(!scale)return;
  const hit=model.nodes.values().next().value.button.getBoundingClientRect().height;
  // The existing scroll host budgets the safe insets and the HUD. Read
  // its CSS minimum, independent of the old map's variable content height.
  const owner=root.closest('[data-ms-class~="mapscreen-body"]');
  if(!owner)return;
  const body=getComputedStyle(owner),slot=getComputedStyle(root.parentElement);
  const trim=s=>parseFloat(s.paddingTop)+parseFloat(s.paddingBottom)+parseFloat(s.borderTopWidth)+parseFloat(s.borderBottomWidth);
  const room=((parseFloat(body.minHeight)||0)-trim(body)-trim(slot))*scale-2;
  const minHeight=(parseFloat(getComputedStyle(root).minHeight)||0)*scale;
  const points=new Map(),labels=new Map();
  for(const [id,own] of model.nodes)if(!own.label.hidden)labels.set(id,own.label.getBoundingClientRect().height);
  const rows=rowsOf(data.topology.nodes);
  const space={axis:width/2,width,room,pad:hit/2+3,hit,labels,points};
  const graph=data.profile==='manor'?manor(rows,space,data.identity==='manor:foyer'):stomach(rows,space);
  const height=Math.max(graph,minHeight);
  root.style.aspectRatio='auto';
  root.style.height=Math.ceil(height/scale)+'px';
  model.edges.setAttribute('viewBox',[0,0,width,height].join(' '));
  for(const [id,p] of points){
   p.y+=(height-graph)/2;
   const button=model.nodes.get(id).button;
   button.style.left=p.x/width*100+'%';
   button.style.top=p.y/height*100+'%';
  }
  for(const line of model.lines.values()){
   const a=points.get(line._mapEnds[0]),b=points.get(line._mapEnds[1]);
   if(!a||!b)continue;
   line.setAttribute('x1',a.x);line.setAttribute('y1',a.y);
   line.setAttribute('x2',b.x);line.setAttribute('y2',b.y);
  }
 }
 window.MOONSHINE_MAP_LAYOUT=Object.freeze({geometry});
})();
