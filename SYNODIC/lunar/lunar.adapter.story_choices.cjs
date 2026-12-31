/* Full-screen narrative choice DTOs. Rich copy is not an accessible label. */
(function(){'use strict';var L=window.LUNAR;
 L.adapter.storyChoices={
  normalize:function(source){return {
   sceneId:source.sceneId,branchId:source.id,available:true,title:source.title,
   // Never flatten HTML/CRLF with whitespace regexes. DOM serialization has
   // already normalized CRLF to LF; BR, paragraphs and inline markup survive.
   html:String(source.html||''),blocks:[],background:source.background,
   actionsAvailable:!source.consumed,viewArtAvailable:false,
   items:source.items.map(function(item){
    var label=L.adapter.storyActions.label(item.text);
    var result={id:item.id,label:label,summary:label,html:String(item.html||''),
     category:item.role.startsWith('inside-')?'decision':'dialogue',
     activation:item.role==='menu'?'direct':item.role==='warning'?'prompt':item.role.startsWith('vision-')?null:'accordion',
     disabled:!!(source.consumed||item.disabled)};
    if(item.spent)result.spent=true;
    if(item.slay)result.category='slay';
    if(item.deadEnd)result.affiliation='void';
    if(item.deal)result.commitOnConfirm=true;
    if(item.blockedReason)result.blockedReason=item.blockedReason;
    if(item.requirement)result.requirement=item.requirement;
    if(item.hoverTip)result.hoverTip=item.hoverTip;
    if(item.deadEnd)result.deadEnd=true;
    return result;
   })
  };}
 };
})();
