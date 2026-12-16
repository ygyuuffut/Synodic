/* Guide 031 combat settlement. Native outcome and reward data arrive through LUNAR. */
(function () {
 'use strict';
 function node(tag,part,text) {
  var el = document.createElement(tag);
  el.className='MOONSHINE-result-'+part;
  if (text!=null) el.textContent=text;
  return el;
 }
 function button(action,label,style) {
  var control = node('button','button',label);
  control.type='button';
  control.dataset.resultAction=action;
  return MOONSHINE_COMPONENTS.button(control,{size:'regular',style:style,appearance:'panel'});
 }
 function create() {
  var root = node('div','root');
  root.id='MOONSHINE-result';
  root.setAttribute('data-MOONSHINE-owned','');
  root.setAttribute('data-ms-css-layout','');
  var panel = node('section','panel');
  panel.setAttribute('role','dialog');
  panel.setAttribute('aria-modal','true');
  panel.setAttribute('aria-labelledby','MOONSHINE-result-title');

  var header = node('header','header'), title = node('h1','title'), quote = node('div','quote');
  title.id='MOONSHINE-result-title';
  quote.tabIndex=0;
  header.append(title);
  var rewards = node('section','rewards'), label = node('h2','rewards-label','Rewards'), row = node('div','reward-row'), values={};
  Object.entries({data:'save_data',grace:'profile_grace',chaos:'profile_chaos'}).forEach(function (pair) {
   var chip=node('div','reward'), value=node('span','value');
   chip.dataset.kind=pair[0];
   value.translate=false;
   chip.append(MOONSHINE_SYMBOLS.outlined(pair[1]),value);
   row.append(chip);
   values[pair[0]]=value;
  });
  rewards.append(label,row);
  var footer=node('footer','footer'), skip=button('skip','Decline','translucent'), claim=button('claim','Accept','solid');
  footer.append(skip,claim);
  panel.append(header,quote,rewards,footer);
  root.append(panel);
  return {root:root,panel:panel,title:title,quote:quote,rewards:rewards,values:values,skip:skip,claim:claim};
 }
 function text(el,value) { if (el._sourceText!==value) { el.textContent=value;el._sourceText=value; } }
 function update(v,data) {
  text(v.title,data.title);
  if (v.quote._sourceHtml!==data.quote) { MOONSHINE_ACTION_COMPONENTS.rich(v.quote,data.quote);v.quote._sourceHtml=data.quote; }
  data.rewards.forEach(function (reward) {
   var value=v.values[reward.kind];
   if (!value) return;
   text(value,String(reward.amount));
   value.parentNode.setAttribute('aria-label',reward.kind.toUpperCase()+' '+reward.amount);
  });
  var won=data.outcome==='win';
  v.rewards.hidden=v.skip.hidden=!won;
  v.skip.disabled=!won;
  text(v.claim,won?'Accept':'Continue');
 }
 window.MOONSHINE_RESULT_COMPONENT=Object.freeze({create:create,update:update});
})();
