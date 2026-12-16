/* Sole early presentation exception: no game access or external dependencies. */
(function(){'use strict';var overlay=document.createElement('div');overlay.id='MOONSHINE-loading';overlay.setAttribute('data-MOONSHINE-owned','');overlay.setAttribute('role','status');overlay.setAttribute('aria-label','Loading');overlay.setAttribute('translate','no');
 // 015 Major and Lavender Animation-Group21 through 40.
 var logo=document.createElement('div');logo.className='MOONSHINE-loading-logo';
 logo.innerHTML=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="122 460 258 42" aria-hidden="true" focusable="false">
  <path d="M0.343,0.018C0.281,0.018 0.226,0.009 0.176,-0.009C0.127,-0.026 0.083,-0.053 0.045,-0.09L0.145,-0.202C0.178,-0.171 0.211,-0.149 0.244,-0.137C0.277,-0.124 0.312,-0.118 0.349,-0.119C0.383,-0.119 0.411,-0.126 0.433,-0.141C0.455,-0.155 0.467,-0.175 0.467,-0.2C0.467,-0.225 0.455,-0.246 0.431,-0.262C0.408,-0.277 0.363,-0.294 0.298,-0.312C0.215,-0.334 0.157,-0.361 0.123,-0.393C0.09,-0.425 0.073,-0.468 0.073,-0.521C0.073,-0.586 0.098,-0.637 0.147,-0.676C0.197,-0.715 0.263,-0.734 0.345,-0.734C0.396,-0.734 0.445,-0.726 0.491,-0.711C0.538,-0.696 0.578,-0.676 0.61,-0.651L0.527,-0.535C0.5,-0.556 0.471,-0.573 0.439,-0.584C0.407,-0.596 0.374,-0.602 0.339,-0.602C0.305,-0.602 0.277,-0.596 0.258,-0.584C0.238,-0.572 0.228,-0.555 0.228,-0.534C0.228,-0.512 0.238,-0.494 0.259,-0.482C0.28,-0.469 0.325,-0.454 0.394,-0.434C0.479,-0.411 0.539,-0.382 0.574,-0.349C0.608,-0.316 0.626,-0.271 0.626,-0.212C0.626,-0.146 0.6,-0.092 0.549,-0.048C0.498,-0.004 0.429,0.018 0.343,0.018Z" transform="matrix(53.33333 0 0 53.3333 120.36661 500.10428)" fill="rgb(66,46,107)"/>
  <path d="M0.289,-0.268L0.02,-0.716L0.203,-0.716L0.323,-0.488L0.355,-0.397L0.38,-0.397L0.413,-0.488L0.533,-0.716L0.706,-0.716L0.44,-0.268L0.289,-0.268ZM0.285,-0L0.285,-0.332L0.445,-0.332L0.445,-0L0.285,-0Z" transform="matrix(53.33333 0 0 53.3333 154.93995 500.10428)" fill="rgb(66,46,107)"/>
  <path d="M0.098,-0L0.098,-0.716L0.272,-0.716L0.492,-0.366L0.537,-0.262L0.566,-0.262L0.559,-0.366L0.559,-0.716L0.712,-0.716L0.712,-0L0.559,-0L0.32,-0.36L0.273,-0.468L0.244,-0.468L0.251,-0.366L0.251,-0L0.098,-0Z" transform="matrix(53.33333 0 0 53.3333 193.64661 500.10428)" fill="rgb(66,46,107)"/>
  <path d="M0.098,-0L0.098,-0.716L0.367,-0.716C0.481,-0.716 0.571,-0.684 0.637,-0.621C0.703,-0.557 0.736,-0.47 0.736,-0.358C0.736,-0.25 0.702,-0.164 0.635,-0.098C0.567,-0.033 0.478,-0 0.367,-0L0.098,-0ZM0.259,-0.145L0.353,-0.145C0.421,-0.145 0.475,-0.163 0.514,-0.198C0.553,-0.233 0.573,-0.286 0.573,-0.357C0.573,-0.432 0.553,-0.487 0.513,-0.52C0.473,-0.553 0.42,-0.569 0.353,-0.569L0.259,-0.569L0.259,-0.145Z" transform="matrix(53.33333 0 0 53.3333 279.99328 500.10428)" fill="rgb(66,46,107)"/>
  <rect x="0.098" y="-0.716" width="0.161" height="0.716" transform="matrix(53.33333 0 0 53.3333 322.13994 500.10428)" fill="rgb(66,46,107)"/>
  <path d="M0.444,0.018C0.328,0.018 0.234,-0.017 0.162,-0.086C0.09,-0.156 0.054,-0.246 0.054,-0.358C0.054,-0.468 0.091,-0.558 0.165,-0.629C0.239,-0.699 0.333,-0.735 0.446,-0.735C0.48,-0.735 0.512,-0.731 0.54,-0.725C0.568,-0.719 0.595,-0.71 0.62,-0.699C0.645,-0.688 0.673,-0.67 0.705,-0.646L0.705,-0.646C0.705,-0.646 0.705,-0.646 0.705,-0.646L0.613,-0.523C0.59,-0.54 0.571,-0.552 0.556,-0.558C0.542,-0.565 0.526,-0.571 0.509,-0.575C0.492,-0.579 0.472,-0.581 0.449,-0.581C0.388,-0.582 0.335,-0.562 0.288,-0.519C0.242,-0.477 0.218,-0.423 0.218,-0.357C0.218,-0.294 0.24,-0.242 0.284,-0.199C0.328,-0.156 0.382,-0.134 0.446,-0.134C0.468,-0.134 0.489,-0.136 0.507,-0.14C0.525,-0.143 0.543,-0.149 0.561,-0.157C0.58,-0.165 0.604,-0.179 0.634,-0.199L0.715,-0.077C0.681,-0.05 0.651,-0.03 0.625,-0.018C0.599,-0.007 0.57,0.002 0.54,0.009C0.509,0.015 0.477,0.018 0.444,0.018Z" transform="matrix(53.33333 0 0 53.3333 341.09994 500.10428)" fill="rgb(66,46,107)"/>
  <svg x="237.99983" y="459.99971" width="42" height="41.99997" viewBox="235 470 42 42" overflow="hidden"><circle cx="256" cy="491" r="21" fill="#404040" opacity=".2"/><g class="MOONSHINE-loading-frames">
  <circle cx="256" cy="491" r="21" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C246.728,510.6 239.2,501.672 239.2,491C239.2,480.328 246.728,471.4 256,470Z" transform="translate(0 42)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C249.046,509.2 243.4,500.754 243.4,491C243.4,481.246 249.046,472.8 256,470Z" transform="translate(0 84)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C251.364,507.8 247.6,499.836 247.6,491C247.6,482.164 251.364,474.2 256,470Z" transform="translate(0 126)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C253.682,506.4 251.8,498.918 251.8,491C251.8,483.082 253.682,475.6 256,470Z" transform="translate(0 168)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512L256,470Z" transform="translate(0 210)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C258.318,506.4 260.2,498.918 260.2,491C260.2,483.082 258.318,475.6 256,470Z" transform="translate(0 252)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C260.636,507.8 264.4,499.836 264.4,491C264.4,482.164 260.636,474.2 256,470Z" transform="translate(0 294)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C262.954,509.2 268.6,500.754 268.6,491C268.6,481.246 262.954,472.8 256,470Z" transform="translate(0 336)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C265.272,510.6 272.8,501.672 272.8,491C272.8,480.328 265.272,471.4 256,470Z" transform="translate(0 378)" fill="#d9bb26"/>
  <path d="M256,470C267.59,470 277,479.41 277,491C277,502.59 267.59,512 256,512C267.59,512 277,502.59 277,491C277,479.41 267.59,470 256,470Z" transform="translate(0 420)" fill="#d9bb26"/>
  <path d="M256,470C246.728,471.4 239.2,480.328 239.2,491C239.2,501.672 246.728,510.6 256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 462)" fill="#d9bb26"/>
  <path d="M256,470C249.046,472.8 243.4,481.246 243.4,491C243.4,500.754 249.046,509.2 256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 504)" fill="#d9bb26"/>
  <path d="M256,470C251.364,474.2 247.6,482.164 247.6,491C247.6,499.836 251.364,507.8 256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 546)" fill="#d9bb26"/>
  <path d="M256,470C253.682,475.6 251.8,483.082 251.8,491C251.8,498.918 253.682,506.4 256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 588)" fill="#d9bb26"/>
  <path d="M256,470L256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 630)" fill="#d9bb26"/>
  <path d="M256,470C258.318,475.6 260.2,483.082 260.2,491C260.2,498.918 258.318,506.4 256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 672)" fill="#d9bb26"/>
  <path d="M256,470C260.636,474.2 264.4,482.164 264.4,491C264.4,499.836 260.636,507.8 256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 714)" fill="#d9bb26"/>
  <path d="M256,470C262.954,472.8 268.6,481.246 268.6,491C268.6,500.754 262.954,509.2 256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 756)" fill="#d9bb26"/>
  <path d="M256,470C265.272,471.4 272.8,480.328 272.8,491C272.8,501.672 265.272,510.6 256,512C244.41,512 235,502.59 235,491C235,479.41 244.41,470 256,470Z" transform="translate(0 798)" fill="#d9bb26"/></g></svg>
  </svg>`;
 overlay.appendChild(logo);document.documentElement.appendChild(overlay);
 // One opacity owner: entry and exit must not compete with CSS animations.
 // Completion follows the rendered animation, not a game-wrapped timeout.
 var completion=Promise.resolve(),complete=null,motion=null,shown=false,reduced=window.matchMedia('(prefers-reduced-motion:reduce)');
 function fade(visible){
  if(shown===visible)return completion;
  var from=visible&&overlay.hidden?0:motion?parseFloat(getComputedStyle(overlay).opacity):visible?0:1;
  shown=visible;if(motion){motion.cancel();motion=null;if(complete){complete();complete=null;}}
  overlay.hidden=false;overlay.classList.toggle('MOONSHINE-loading-leaving',!visible);
  if(reduced.matches||!overlay.animate){overlay.hidden=!visible;completion=Promise.resolve();return completion;}
  var current=overlay.animate([{opacity:from},{opacity:visible?1:0}],{duration:140,easing:'ease',fill:'both'});
  // Start against the current presentation clock, even if native boot delays
  // the next animation frame. Otherwise entry can remain pending at opacity 0.
  var clock=document.timeline&&document.timeline.currentTime;if(clock!=null)current.startTime=clock;
  motion=current;completion=new Promise(function(resolve){complete=resolve;});
  current.onfinish=function(){if(motion!==current)return;overlay.hidden=!shown;motion=null;current.cancel();if(complete){complete();complete=null;}};return completion;
 }
 performance.mark('SYNODIC.SHELL');fade(true);
 window.SYNODIC_BOOTSTRAP=Object.freeze({node:overlay,show:function(){return fade(true);},hide:function(){return fade(false);}});
})();
