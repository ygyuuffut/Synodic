/* Normalize action labels and offer data; no commands or presentation. */
(function(){'use strict';var L=window.LUNAR;
 var edge=/^[\s\uFE0E\uFE0F◀◂◁←▶►▸▷→▲△▴▵▼▽▾▿↑↓↔↕«»]+/,end=/[\s\uFE0E\uFE0F◀◂◁←▶►▸▷→▲△▴▵▼▽▾▿↑↓↔↕«»]+$/;
 function label(text){return String(text||'').replace(edge,'').replace(end,'').replace(/\s+/g,' ').trim();}
 // STG declares these alongside the primary affiliation. They do not
 // replace the alignment used for requirements, sorting or rewards.
 var pairs={ci:'chaos-instinct',gv:'grace-void',gh:'grace-harmony',shift:'grace-chaos',devote:'grace-worship'};
 L.adapter.storyActions={
  label:label,
  affiliationPair:function(classes){
   var pair=/(?:^|\s)enc-choice-(ci|gv|gh|shift|devote)(?=\s|$)/.exec(classes);
   return pair?pairs[pair[1]]:null;
  },
  // Read authored values only. The native button and callback still own admission.
  conditions:function(source){
   var needs=[],costs=[],p=source.player||{},choice=source.choice||{},event=source.event;
   function need(kind,current,required,maximum){
    if(!Number.isFinite(current)||!Number.isFinite(required))return;
    var entry={kind:kind,current:current,required:required,met:maximum?current<=required:current>=required};
    if(maximum)entry.maximum=true;
    needs.push(entry);
   }
   function cost(kind,amount){if(amount>0&&Number.isFinite(amount))costs.push({kind:kind,amount:amount});}
   function minimum(kind,n){need(kind,p[kind]||0,n);}
   var love=source.love;
   if(love)needs.push(love);
   var g=source.gilly;
   if(g){
    if(g.mouth)need('mouth',g.mouth.current,g.mouth.required);
    if(g.butt)need('butt',g.butt.current,g.butt.required);
    if(g.affinity)need('love',g.affinity.current,g.affinity.required);
    if(g.hp)need('health',g.hp.current,g.hp.required,true);
   }
   (source.charges||[]).forEach(function(c){
    if(source.arcPayment&&(c.kind==='grace'||c.kind==='chaos'))minimum(c.kind,c.amount);
    cost(c.kind,c.amount);
   });
   var tip=choice.disabledTip||'',kind=choice.alignment||this.affiliation(choice.choiceClass);
   if(event==='gen_cheese_vent'){
    if(kind==='chaos'||kind==='grace')minimum(kind,3);
    if(kind==='harmony'){minimum('data',5);minimum('grace',1);}
   }else if(event==='stom_void'){
    if(kind==='chaos')minimum('chaos',(p.grace||0)+1);
    if(kind==='grace')minimum('grace',p.chaos||0);
    if(kind==='balance'){need('health',p.hp,source.resist+1);cost('health',source.resist);}
   }else if(event==='crotch_avery_intro'&&kind==='grace'&&tip&&!source.worshipLock){
    minimum('grace',(p.chaos||0)+1);
   }else if(event==='pre_avery_boss_caught'&&tip){
    if(kind==='chaos')minimum(kind,p.grace||0);
    if(kind==='grace')minimum(kind,p.chaos||0);
   }else if(event==='beth_go_maw'&&tip&&(kind==='grace'||kind==='chaos')){
    minimum(kind,1);cost(kind,source.spend);
   }
   var damage=-(choice.effect||{}).hp;
   if(damage>0){
    cost('health',damage);
    if(/HP or less/.test(tip))need('health',p.hp,damage+1);
   }
   if(source.logicHurt&&choice.disabledIf)need('health',p.hp,source.logicHurt+1);
   if(!needs.length&&!costs.length)return null;
   return {requirement:needs[0]||null,requirements:needs,costs:costs};
  },
  deadEnd:function(choice,eventId){
   if(!choice)return false;
   // 0.3000: these VOID effects commit to death without another decision.
   // The same label on inside_deeper_anal opens a reversible warning.
   if(this.affiliation(choice.choiceClass)==='void'&&
      ['stom_pyloric_pre','mead_devour_b','inside_deeper_vag','inside_womb_vag',
       'inside_bowelslip_anal','inside_bowelslip_anal_noscat','inside_bowels_anal','inside_bowels_anal_noscat'].includes(eventId))return true;
   return choice.goto==='voidend'||choice.goto==='cinematic'&&
    // Gilly and Arc's Devotion rebuild a body without ending the run.
    // Arc's Punishment releases the player without a rebuild.
    ['stgBethSwallowedFinale','stgAgathaCrushedFinale','stgGlSwallowedFinale','stgArcDvFinale'].includes(choice.cinematicFn);
  },
  loveRequirement:function(text,met){var match=String(text||'').match(/♥\s*(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)/);if(!match)return null;var current=Number(match[1]),required=Number(match[2]);return Number.isFinite(current)&&Number.isFinite(required)?{kind:'love',current:current,required:required,met:!!met}:null;},
  summary:function(lines){var values=String(lines||'').split('\n').map(label).filter(Boolean);return values.length?values[0]+(values.length>1&&!/(?:\.{3}|…)\s*$/.test(values[0])?'…':''):'';},
  affiliation:function(classes){
   if(/(?:^|\s)arc-dlg-opt-stinky(?=\s|$)/.test(classes))return 'chaos';
   var chip=String(classes||'').match(/(?:^|\s)gl-opt-(grace|chaos)(?=\s|$)/);
   if(chip)return chip[1];
   var match=String(classes||'').match(/(?:^|\s)(?:enc-choice|arc-dlg-opt)-(chaos|grace|logic|balance|instinct|harmony|worship|alpha|void)(?=\s|$)/i);return match?match[1].toLowerCase():null;},
  labelHtml:function(html){
   var parts=String(html||'').replace(/(<\/span>)\s*(<span\b[^>]*class=["'][^"']*\brest-opt-sub\b[^"']*["'][^>]*>)/gi,'$1<br>$2').replace(/&nbsp;/gi,'\u00a0').split(/(<(?:[^>"']|"[^"]*"|'[^']*')*>)/g);
   for(var i=0;i<parts.length;i+=2){parts[i]=parts[i].replace(edge,'');if(parts[i].trim())break;}
   for(var j=parts.length-1;j>=0;j-=2){parts[j]=parts[j].replace(end,'');if(parts[j].trim())break;}
   return parts.join('');
  },
  hasContent:function(html){return /<(?:img|video|audio|svg|canvas)\b/i.test(html||'')||String(html||'').replace(/<!--[\s\S]*?-->|<[^>]*>/g,'').replace(/&(?:nbsp|#160|#xA0);/gi,' ').trim().length>0;},
  category:function(label){return /explore/i.test(label)?'explore':/embark/i.test(label)?'embark':'dialogue';},
  offers:function(items,costs,flavors){return (items||[]).map(function(item,i){return {id:String(item.id||'offer-'+i),title:String(item.title||''),description:String(item.desc||''),icon:String(item.icon||''),flavor:String((flavors||{})[item.title]||''),price:Math.max(0,Number((costs||[])[i])||0),nativeIndex:i};});}
 };
})();
