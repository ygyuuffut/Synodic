/* Scanner exchange data. Native session remains the progress authority. */
(function(){'use strict';var L=window.LUNAR;
 function normalize(text){return String(text).trim().split(/\n\s*\n/).map(function(p){return p.replace(/\s+/g,' ').trim();}).filter(Boolean).join('\n\n');}
 function report(text,id,unlocked){var clean=normalize(text),match=clean.match(/^>\s*([^:]+?)\s*:\s*([\s\S]*)$/);return {id:id,text:clean,label:match?match[1].trim():'',body:match?match[2].trim():clean,unlocked:unlocked};}
 function read(transaction,session,config,data,advanced,rules){
  var count=Math.max(0,Math.min(Number(config.maxClicks)||0,Number(session.clickedTotal)||0)),maximum=Number(config.maxClicks)||0;
  var reveals=(data.reveals||[]).map(function(text,i){return report(i<count?text:'> ???????? : [data locked — keep scanning]','reveal-'+i,i<count);});
  return {schema:1,id:transaction.id,scope:transaction.scope,key:transaction.key,title:'Scan — '+transaction.label.replace(/^scan\s+(?:[—–:-]\s*)?/i,''),image:transaction.image,
   count:count,maximum:maximum,complete:maximum>0&&count>=maximum,canContinue:maximum<=0||count>=maximum,whack:!!config.whackAMole,freezeAvailable:!!advanced&&!session.freezeUsed,
   header:(data.header||[]).map(normalize),headerReports:(data.header||[]).map(function(text,i){return report(text,'header-'+i,true);}),reports:reveals,trait:count>=maximum&&maximum>0?(data.trait||[]).map(normalize):[],
   resumed:!!transaction.resumed,spawn:rules};
 }
 function archive(transaction,data){var value=read(transaction,{clickedTotal:Math.max(1,(data.reveals||[]).length)},{maxClicks:Math.max(1,(data.reveals||[]).length)},data,false,null);value.readOnly=true;value.collectionId=transaction.collectionId;return value;}
 // The PC hit rectangles refer to labels. Match each leader's label
 // end to that rectangle and retain its opposite endpoint in 720×900 space.
 function diagram(source,offset,regions,stomach){
  var doc=new DOMParser().parseFromString(source,'image/svg+xml'),labels=[],points={};
  if(doc.querySelector('parsererror'))throw new Error('Invalid scan diagram');
  doc.querySelectorAll('g[stroke="#ffd76a"][stroke-opacity] > path,path[stroke="#ffd76a"][stroke-opacity="0.85"]').forEach(function(line){
   var d=/^M ([\d.]+) ([\d.]+) L ([\d.]+) ([\d.]+)$/.exec(line.getAttribute('d'));
   if(!d)return;
   // The stomach and optional standalone leader run from label to object.
   var start=stomach||line.hasAttribute('stroke')?1:3,end=4-start;
   var x=+d[start]/7.2,y=(+d[start+1]+offset)/9;
   var item=regions.find(function(r){
    var box=r.box;
    // Leaders stop at a column edge. Short labels can end up to 50
    // SVG units before it, while multi-line titles use the entire row.
    return x>=box[0]-8&&x<=box[0]+box[2]+8&&y>=box[1]-2&&y<=box[1]+box[3]+2;
   });
   if(item)points[item.key]={x:+d[end],y:+d[end+1]+offset};
   line.remove();
  });
  doc.querySelectorAll('text').forEach(function(t){
   var text=t.textContent;
   if(!/^(SUBJECT|POSTURE):/i.test(text)){
    labels.push({text:text,x:Number(t.getAttribute('x')),y:Number(t.getAttribute('y'))+offset,
      end:t.getAttribute('text-anchor')==='end'});
   }
  });
  // Remove label layers with their duplicate strokes, pointers and shadows.
  doc.querySelectorAll('g[font-family],text').forEach(function(n){n.remove();});
  // All three Gilly poses carry a separate moving sweep in the artwork.
  // Retain local motion and remove only the desktop overlay group.
  doc.querySelectorAll('animateTransform[type="translate"][values="0 -100;0 920"]').forEach(function(motion){
   var layer=motion.parentElement;
   if(layer.localName==='g'&&layer.querySelector('rect[width="720"][height="1.4"]'))layer.remove();
  });
  doc.querySelectorAll('rect[x="20"][width="130"][height="130"],pattern[id="ggrid"],[fill="url(#ggrid)"]').forEach(function(n){n.remove();});
  var xml=new XMLSerializer().serializeToString(doc.documentElement);
  return {image:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(xml),labels:labels,points:points};
 }
 L.adapter.scan=Object.freeze({diagram:diagram,read:read,archive:archive});
})();
