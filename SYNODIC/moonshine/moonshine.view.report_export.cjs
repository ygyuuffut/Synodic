/* Explicit long PNG export of owned, translated report geometry. No DOM mutation. */
(function(){'use strict';var api=LUNAR.api.moonshine;
 function image(url,deadline){return new Promise(function(resolve){if(!url){resolve(null);return;}var img=new Image(),done=false,timer;img.dataset.msArtRole='cg';img.crossOrigin='anonymous';function finish(value){if(done)return;done=true;clearTimeout(timer);img.onload=img.onerror=null;if(!value)img.removeAttribute('src');resolve(value);}img.onload=function(){img.decode().then(function(){finish(img);},function(){finish(null);});};img.onerror=function(){finish(null);};api.timing.ui(function(){timer=setTimeout(function(){finish(null);},deadline);});api.resources.withResolved(function(){img.src=url;});});}
 function rounded(ctx,x,y,w,h,r){ctx.beginPath();ctx.roundRect(x,y,w,h,Math.min(r,w/2,h/2));}
 async function capture(view,model){var id=model.id,missing=[],source=view.background.style.backgroundImage,paint=api.resources.withResolved(function(){return api.resources.backgroundImage(!source||source==='none'?model.background.image:source);}),art=await image(paint.url,Math.min(5000,api.graphicsQuality.status().animationDeadlineMs));
  await api.fonts.load('menu');
  if(!api.runReport.valid(id)||!view.root.isConnected)throw new Error('Report changed during export');
  // Use the scrollport and title, never the live control bar. Coordinates
  // remain relative to the *unscrolled* contents, even after inspection.
  var content=view.content,box=content.getBoundingClientRect(),frame=view.scroll.getBoundingClientRect();
  var header=view.title.parentElement.getBoundingClientRect(),headerCSS=getComputedStyle(view.title.parentElement);
  var scrollCSS=getComputedStyle(view.scroll),padTop=parseFloat(scrollCSS.paddingTop)+header.height;
  var width=Math.ceil(frame.width),height=Math.ceil(header.height+view.scroll.scrollHeight);
  var scale=Math.min(devicePixelRatio||1,2,32760/Math.max(width,height),Math.sqrt(32000000/(width*height)));
  function position(n){var r=n.getBoundingClientRect();return {x:r.left-frame.left,y:r.top-box.top+padTop,width:r.width,height:r.height};}
  var canvas=document.createElement('canvas');canvas.width=Math.ceil(width*scale);canvas.height=Math.ceil(height*scale);
  var ctx=canvas.getContext('2d');ctx.scale(scale,scale);ctx.fillStyle='#000';ctx.fillRect(0,0,width,height);
  if(art){
    var factor=Math.max(width/art.naturalWidth,frame.height/art.naturalHeight);
    ctx.save();ctx.beginPath();ctx.rect(0,header.height,width,frame.height);ctx.clip();
    ctx.drawImage(art,(width-art.naturalWidth*factor)/2,header.height+(frame.height-art.naturalHeight*factor)/2,art.naturalWidth*factor,art.naturalHeight*factor);
    ctx.restore();art.removeAttribute('src');
  }else if(model.background.image!=='none'){missing.push(paint.assetId||'background');}
  var shade=ctx.createLinearGradient(0,header.height,0,header.height+frame.height);
  shade.addColorStop(0,'rgba(0,0,0,.5)');shade.addColorStop(1,'#000');
  ctx.fillStyle=shade;ctx.fillRect(0,header.height,width,height-header.height);
  ctx.fillStyle=headerCSS.backgroundColor;ctx.fillRect(0,0,width,header.height);
  content.querySelectorAll('.MOONSHINE-report-card,.MOONSHINE-report-upgrade,.MOONSHINE-report-alignment-chip').forEach(function(n){
    var r=position(n),s=getComputedStyle(n),stroke=parseFloat(s.borderTopWidth)||0;
    var radius=s.borderRadius.endsWith('%')?r.height/2:parseFloat(s.borderRadius)||0;
    rounded(ctx,r.x+stroke/2,r.y+stroke/2,r.width-stroke,r.height-stroke,Math.max(0,radius-stroke/2));
    ctx.fillStyle=s.backgroundColor;ctx.fill();
    if(stroke){ctx.strokeStyle=s.borderTopColor;ctx.lineWidth=stroke;ctx.stroke();}
  });
  // 032 resource icons are the same local outlines shown on screen. Paint
  // them in the scroll content's coordinates even after the report moved.
  content.querySelectorAll('.MOONSHINE-report-gain svg').forEach(function(icon){
    var r=position(icon),v=icon.viewBox.baseVal;
    ctx.save();
    ctx.translate(r.x,r.y);ctx.scale(r.width/v.width,r.height/v.height);ctx.translate(-v.x,-v.y);
    ctx.fillStyle=getComputedStyle(icon).color;
    ctx.fill(new Path2D(icon.querySelector('path').getAttribute('d')));
    ctx.restore();
  });
  // Follow actual translated line boxes. Hidden lines of clamped card titles
  // must not be drawn over the next row on the exported sheet.
  function paintText(host,offset){
    var walker=document.createTreeWalker(host,NodeFilter.SHOW_TEXT),node;
    while((node=walker.nextNode())){
      if(!node.nodeValue.trim())continue;
      var parent=node.parentElement,s=getComputedStyle(parent);
      if(s.visibility==='hidden'||s.display==='none')continue;
      var mini=parent.closest('.MOONSHINE-report-mini-label'),clip=mini&&mini.getBoundingClientRect();
      ctx.font=s.fontStyle+' '+s.fontWeight+' '+s.fontSize+' '+s.fontFamily;
      ctx.fillStyle=s.color;ctx.textBaseline='alphabetic';
      var range=document.createRange(),lines=[];
      for(var i=0;i<node.length;i++){
        range.setStart(node,i);range.setEnd(node,i+1);
        var r=range.getBoundingClientRect(),last=lines[lines.length-1];
        if(!r.width&&!r.height)continue;
        if(clip&&r.top+r.height/2>clip.bottom){if(last)last.clamp=true;break;}
        if(last&&Math.abs(last.top-r.top)<1)last.text+=node.nodeValue[i];
        else lines.push({x:r.left-frame.left,top:r.top,height:r.height,text:node.nodeValue[i]});
      }
      lines.forEach(function(l){
        if(l.clamp){
          while(l.text.length&&ctx.measureText(l.text+'…').width>clip.width)l.text=l.text.slice(0,-1);
          l.text+='…';l.x=clip.left-frame.left+(clip.width-ctx.measureText(l.text).width)/2;
        }
        ctx.fillText(l.text,l.x,l.top+offset+l.height*.79);
      });
      range.detach();
    }
  }
  paintText(view.title,-header.top);
  ctx.shadowColor='black';ctx.shadowBlur=3;ctx.shadowOffsetY=1;
  paintText(content,padTop-box.top);
  var blob=await new Promise(function(resolve){canvas.toBlob(resolve,'image/png');});if(!blob)throw new Error('PNG export unavailable');return {blob:blob,width:canvas.width,height:canvas.height,missing:missing};
 }
 window.MOONSHINE_REPORT_EXPORT=Object.freeze({capture:capture});
})();
