/* Stable location DTOs. Native names and shapes stop at the bridge. */
(function(){'use strict';var L=window.LUNAR;
 function number(value){return Number.isFinite(Number(value))?Math.max(0,Math.round(Number(value))):0;}
 function scalar(value){return Number.isFinite(value)?Math.max(0,value):0;}
 function nearby(value){return Object.freeze({id:value.id,name:String(value.name||''),subtitle:String(value.subtitle||''),portrait:String(value.portrait||''),hp:scalar(value.hp),maxHp:scalar(value.maxHp),affinity:scalar(value.affinity),collectedData:number(value.collectedData),collectedDataTotal:number(value.collectedDataTotal)});}
 L.adapter.location=Object.freeze({number:number,nearby:nearby});
})();
