/* 041 · Clip Cue Marker. LUNAR supplies an immutable clip catalogue on demand.
   The preview, cursor and cue list live only as long as the mobile dialog. */
(function () {
  'use strict';
  var api = LUNAR.api.moonshine, log = api.logger.scope('MOONSHINE.settings'), view;
  // SVG outlines from 041 Control-Panel and its external legend. The mark
  // row uses Lavender / Clip-Cue-Marker / Accordion-Chat-Default49.
  var glyphs = {
    'mark':'M0.242,-0.137L0.242,-0.772C0.242,-0.796 0.25,-0.817 0.267,-0.834C0.283,-0.851 0.304,-0.859 0.328,-0.858L0.549,-0.858L0.549,-0.772L0.328,-0.772L0.328,-0.266L0.5,-0.334L0.672,-0.266L0.672,-0.551L0.758,-0.551L0.758,-0.137L0.5,-0.241L0.242,-0.137ZM0.328,-0.772L0.549,-0.772L0.328,-0.772ZM0.711,-0.638L0.711,-0.713L0.636,-0.713L0.636,-0.796L0.711,-0.796L0.711,-0.871L0.794,-0.871L0.794,-0.796L0.869,-0.796L0.869,-0.713L0.794,-0.713L0.794,-0.638L0.711,-0.638Z',
    'pause':'M0.55,-0.185L0.55,-0.815L0.815,-0.815L0.815,-0.185L0.55,-0.185ZM0.185,-0.185L0.185,-0.815L0.45,-0.815L0.45,-0.185L0.185,-0.185ZM0.636,-0.271L0.729,-0.271L0.729,-0.729L0.636,-0.729L0.636,-0.271ZM0.271,-0.271L0.364,-0.271L0.364,-0.729L0.271,-0.729L0.271,-0.271ZM0.271,-0.729L0.271,-0.271L0.271,-0.729ZM0.636,-0.729L0.636,-0.271L0.636,-0.729Z',
    'left':'M0.234,-0.234L0.234,-0.766L0.321,-0.766L0.321,-0.234L0.234,-0.234ZM0.766,-0.259L0.392,-0.5L0.766,-0.741L0.766,-0.259ZM0.679,-0.418L0.679,-0.582L0.551,-0.5L0.679,-0.418Z',
    'clear':'M0.322,-0.142C0.298,-0.142 0.278,-0.15 0.261,-0.167C0.244,-0.184 0.236,-0.204 0.236,-0.228L0.236,-0.722L0.18,-0.722L0.18,-0.809L0.394,-0.809L0.394,-0.864L0.605,-0.864L0.605,-0.809L0.82,-0.809L0.82,-0.722L0.764,-0.722L0.764,-0.228C0.764,-0.204 0.756,-0.183 0.739,-0.167C0.722,-0.15 0.702,-0.142 0.678,-0.142L0.322,-0.142ZM0.678,-0.722L0.322,-0.722L0.322,-0.228L0.678,-0.228L0.678,-0.722ZM0.396,-0.3L0.476,-0.3L0.476,-0.65L0.396,-0.65L0.396,-0.3ZM0.524,-0.3L0.604,-0.3L0.604,-0.65L0.524,-0.65L0.524,-0.3ZM0.322,-0.722L0.322,-0.228L0.322,-0.722Z',
    'copy':'M0.142,-0.248L0.142,-0.334L0.228,-0.334L0.228,-0.248L0.142,-0.248ZM0.142,-0.404L0.142,-0.491L0.228,-0.491L0.228,-0.404L0.142,-0.404ZM0.142,-0.561L0.142,-0.648L0.228,-0.648L0.228,-0.561L0.142,-0.561ZM0.298,-0.092L0.298,-0.178L0.384,-0.178L0.384,-0.092L0.298,-0.092ZM0.384,-0.248C0.358,-0.248 0.337,-0.256 0.322,-0.272C0.306,-0.287 0.298,-0.308 0.298,-0.334L0.298,-0.822C0.298,-0.848 0.306,-0.869 0.322,-0.885C0.337,-0.901 0.358,-0.908 0.384,-0.908L0.772,-0.908C0.798,-0.908 0.819,-0.901 0.835,-0.885C0.851,-0.869 0.858,-0.848 0.858,-0.822L0.858,-0.334C0.858,-0.308 0.851,-0.287 0.835,-0.272C0.819,-0.256 0.798,-0.248 0.772,-0.248L0.384,-0.248ZM0.384,-0.334L0.772,-0.334L0.772,-0.822L0.384,-0.822L0.384,-0.334ZM0.454,-0.092L0.454,-0.178L0.541,-0.178L0.541,-0.092L0.454,-0.092ZM0.228,-0.092C0.204,-0.092 0.184,-0.1 0.167,-0.117C0.15,-0.134 0.142,-0.154 0.142,-0.178L0.228,-0.178L0.228,-0.092ZM0.611,-0.092L0.611,-0.178L0.697,-0.178C0.697,-0.154 0.689,-0.133 0.672,-0.117C0.655,-0.1 0.635,-0.092 0.611,-0.092ZM0.142,-0.718C0.142,-0.742 0.15,-0.762 0.167,-0.779C0.184,-0.796 0.204,-0.804 0.228,-0.804L0.228,-0.718L0.142,-0.718Z',
    'remove':'M0.303,-0.242L0.242,-0.303L0.439,-0.5L0.242,-0.697L0.303,-0.758L0.5,-0.561L0.697,-0.758L0.758,-0.697L0.561,-0.5L0.758,-0.303L0.697,-0.242L0.5,-0.439L0.303,-0.242Z',
    'play':'M0.342,-0.21L0.342,-0.79L0.791,-0.5L0.342,-0.21ZM0.428,-0.368L0.632,-0.5L0.428,-0.632L0.428,-0.368Z',
    'x1':'M0.2,-0.192C0.186,-0.192 0.172,-0.195 0.16,-0.203C0.148,-0.21 0.138,-0.22 0.13,-0.232C0.115,-0.258 0.105,-0.285 0.1,-0.314C0.094,-0.343 0.092,-0.372 0.092,-0.402C0.092,-0.459 0.102,-0.512 0.124,-0.561C0.145,-0.61 0.175,-0.653 0.212,-0.69C0.249,-0.726 0.292,-0.755 0.342,-0.777C0.392,-0.798 0.445,-0.808 0.501,-0.808C0.515,-0.808 0.53,-0.808 0.544,-0.806C0.558,-0.804 0.573,-0.802 0.587,-0.799L0.53,-0.72C0.525,-0.721 0.52,-0.721 0.515,-0.722C0.511,-0.722 0.506,-0.722 0.501,-0.722C0.411,-0.722 0.335,-0.691 0.272,-0.628C0.209,-0.565 0.178,-0.489 0.178,-0.4C0.178,-0.379 0.18,-0.358 0.184,-0.338C0.188,-0.318 0.194,-0.298 0.201,-0.278L0.798,-0.278C0.806,-0.298 0.811,-0.318 0.816,-0.338C0.82,-0.359 0.822,-0.379 0.822,-0.4C0.822,-0.447 0.812,-0.491 0.793,-0.533C0.773,-0.575 0.745,-0.612 0.709,-0.643L0.734,-0.736C0.789,-0.698 0.832,-0.649 0.863,-0.591C0.893,-0.532 0.909,-0.469 0.909,-0.402C0.909,-0.372 0.906,-0.343 0.9,-0.314C0.895,-0.285 0.885,-0.258 0.87,-0.232C0.862,-0.22 0.852,-0.21 0.84,-0.203C0.828,-0.195 0.815,-0.192 0.8,-0.192L0.2,-0.192ZM0.468,-0.355C0.489,-0.345 0.51,-0.344 0.53,-0.352C0.551,-0.361 0.564,-0.376 0.571,-0.397C0.588,-0.46 0.604,-0.523 0.619,-0.586C0.634,-0.648 0.649,-0.711 0.664,-0.775C0.625,-0.723 0.586,-0.671 0.549,-0.618C0.511,-0.566 0.474,-0.513 0.437,-0.46C0.424,-0.442 0.421,-0.422 0.427,-0.401C0.434,-0.38 0.447,-0.364 0.468,-0.355Z',
    'x1.25':'M0.447,-0.373C0.463,-0.358 0.483,-0.351 0.506,-0.352C0.529,-0.353 0.547,-0.361 0.558,-0.378L0.781,-0.706L0.453,-0.483C0.436,-0.471 0.426,-0.454 0.425,-0.43C0.424,-0.407 0.431,-0.388 0.447,-0.373ZM0.501,-0.808C0.544,-0.808 0.583,-0.803 0.618,-0.792C0.653,-0.78 0.684,-0.767 0.711,-0.75L0.629,-0.695C0.609,-0.704 0.59,-0.711 0.569,-0.715C0.549,-0.72 0.527,-0.722 0.501,-0.722C0.412,-0.722 0.336,-0.69 0.273,-0.625C0.21,-0.561 0.178,-0.486 0.178,-0.4C0.178,-0.374 0.18,-0.352 0.183,-0.336C0.187,-0.32 0.193,-0.301 0.201,-0.278L0.798,-0.278C0.807,-0.301 0.813,-0.321 0.817,-0.34C0.82,-0.358 0.822,-0.378 0.822,-0.4C0.822,-0.428 0.818,-0.457 0.811,-0.485C0.803,-0.514 0.792,-0.54 0.777,-0.565L0.829,-0.642C0.855,-0.608 0.874,-0.571 0.888,-0.529C0.902,-0.487 0.909,-0.445 0.908,-0.402C0.908,-0.366 0.905,-0.335 0.899,-0.307C0.893,-0.28 0.883,-0.255 0.87,-0.232C0.862,-0.219 0.852,-0.209 0.84,-0.202C0.828,-0.195 0.815,-0.192 0.8,-0.192L0.2,-0.192C0.185,-0.192 0.172,-0.195 0.16,-0.202C0.148,-0.209 0.138,-0.219 0.13,-0.232C0.117,-0.255 0.107,-0.28 0.101,-0.307C0.095,-0.334 0.092,-0.366 0.092,-0.402C0.092,-0.458 0.102,-0.511 0.124,-0.561C0.146,-0.61 0.175,-0.653 0.212,-0.69C0.248,-0.726 0.292,-0.755 0.342,-0.777C0.392,-0.798 0.445,-0.808 0.501,-0.808Z',
    'x0.25':'M0.554,-0.372C0.57,-0.388 0.578,-0.407 0.577,-0.429C0.576,-0.451 0.566,-0.469 0.548,-0.483C0.493,-0.521 0.438,-0.558 0.385,-0.593C0.332,-0.627 0.278,-0.663 0.224,-0.701C0.261,-0.646 0.296,-0.592 0.331,-0.538C0.366,-0.484 0.403,-0.43 0.443,-0.377C0.456,-0.359 0.474,-0.35 0.496,-0.348C0.517,-0.347 0.537,-0.355 0.554,-0.372ZM0.199,-0.192C0.185,-0.192 0.171,-0.195 0.159,-0.202C0.147,-0.209 0.137,-0.219 0.13,-0.232C0.115,-0.257 0.105,-0.284 0.1,-0.313C0.094,-0.342 0.092,-0.372 0.092,-0.402C0.092,-0.445 0.098,-0.487 0.111,-0.528C0.124,-0.569 0.144,-0.607 0.17,-0.642L0.223,-0.565C0.207,-0.54 0.196,-0.513 0.189,-0.485C0.182,-0.457 0.178,-0.428 0.178,-0.4C0.178,-0.379 0.18,-0.358 0.184,-0.338C0.189,-0.317 0.194,-0.297 0.201,-0.278L0.799,-0.278C0.806,-0.298 0.812,-0.318 0.816,-0.338C0.82,-0.358 0.822,-0.378 0.822,-0.4C0.822,-0.489 0.791,-0.565 0.728,-0.628C0.665,-0.691 0.588,-0.722 0.499,-0.722C0.476,-0.722 0.454,-0.72 0.433,-0.716C0.411,-0.712 0.391,-0.705 0.371,-0.695L0.289,-0.75C0.32,-0.769 0.354,-0.784 0.389,-0.793C0.425,-0.803 0.461,-0.808 0.499,-0.808C0.556,-0.808 0.609,-0.798 0.658,-0.776C0.708,-0.755 0.751,-0.726 0.788,-0.689C0.825,-0.652 0.854,-0.609 0.876,-0.56C0.897,-0.511 0.908,-0.458 0.908,-0.402C0.908,-0.372 0.905,-0.342 0.9,-0.313C0.894,-0.284 0.884,-0.257 0.869,-0.232C0.862,-0.219 0.852,-0.209 0.84,-0.202C0.827,-0.195 0.814,-0.192 0.8,-0.192L0.199,-0.192Z',
    'x0.5':'M0.2,-0.192C0.185,-0.192 0.172,-0.195 0.16,-0.203C0.148,-0.21 0.138,-0.22 0.13,-0.232C0.115,-0.258 0.105,-0.285 0.1,-0.314C0.094,-0.343 0.091,-0.372 0.091,-0.402C0.091,-0.469 0.107,-0.532 0.137,-0.591C0.168,-0.649 0.211,-0.698 0.266,-0.736L0.291,-0.643C0.255,-0.612 0.227,-0.575 0.207,-0.533C0.188,-0.491 0.178,-0.447 0.178,-0.4C0.178,-0.379 0.18,-0.359 0.184,-0.338C0.189,-0.318 0.194,-0.298 0.202,-0.278L0.799,-0.278C0.806,-0.298 0.812,-0.318 0.816,-0.338C0.82,-0.358 0.822,-0.379 0.822,-0.4C0.822,-0.489 0.791,-0.565 0.728,-0.628C0.665,-0.691 0.589,-0.722 0.499,-0.722C0.494,-0.722 0.489,-0.722 0.485,-0.722C0.48,-0.721 0.475,-0.721 0.47,-0.72L0.413,-0.799C0.427,-0.802 0.442,-0.804 0.456,-0.806C0.47,-0.808 0.485,-0.808 0.499,-0.808C0.556,-0.808 0.609,-0.798 0.659,-0.777C0.708,-0.755 0.752,-0.726 0.789,-0.69C0.826,-0.653 0.855,-0.61 0.876,-0.561C0.898,-0.512 0.908,-0.459 0.908,-0.402C0.908,-0.372 0.906,-0.343 0.9,-0.314C0.895,-0.285 0.885,-0.258 0.87,-0.232C0.862,-0.22 0.852,-0.21 0.84,-0.203C0.828,-0.195 0.814,-0.192 0.8,-0.192L0.2,-0.192ZM0.532,-0.355C0.553,-0.364 0.566,-0.38 0.573,-0.401C0.579,-0.422 0.576,-0.442 0.563,-0.46C0.526,-0.513 0.489,-0.566 0.451,-0.618C0.414,-0.671 0.375,-0.723 0.336,-0.775C0.351,-0.711 0.366,-0.648 0.381,-0.586C0.396,-0.523 0.412,-0.46 0.429,-0.397C0.436,-0.376 0.449,-0.361 0.47,-0.352C0.49,-0.344 0.511,-0.345 0.532,-0.355Z',
  };
  var speeds = [1, 1.25, 0.25, 0.5];
  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = 'MOONSHINE-clip-' + cls;
    if (text != null) el.textContent = text;
    return el;
  }
  function glyph(name) {
    if (name === 'right') return MOONSHINE_SYMBOLS.outlined('story_skip');
    if (name === 'watch') return MOONSHINE_COMBAT_SYMBOLS.guide('stopwatch');
    var ns = 'http://www.w3.org/2000/svg';
    var svg = document.createElementNS(ns, 'svg'), path = document.createElementNS(ns, 'path');
    svg.setAttribute('viewBox', '0 -1 1 1');
    svg.setAttribute('aria-hidden', 'true');
    path.setAttribute('d', glyphs[name]);
    path.setAttribute('fill', 'currentColor');
    svg.append(path);
    return svg;
  }
  function iconButton(action, name, icon) {
    var b = node('button', 'icon');
    b.type = 'button';
    b.dataset.clipAction = action;
    b.setAttribute('aria-label', name);
    b.append(glyph(icon));
    return b;
  }
  function format(seconds) {
    return (Math.round(seconds * 100) / 100).toFixed(2);
  }
  function geometry() {
    if (!view) return;
    var size = api.display.viewport(), style = view.root.style;
    style.zoom = String(1 / (size.scale || 1));
    style.width = size.width + 'px';
    style.height = size.height + 'px';
    style.top = (size.offsetTop || 0) + 'px';
  }
  function refresh() {
    if (!view) return;
    if (!view.root.isConnected || !view.opener.isConnected || view.opener.closest('[hidden]')) destroy();
    else geometry();
  }
  function destroy() {
    if (!view) return;
    var old = view;
    view = null;
    window.removeEventListener('keydown', old.keys, true);
    window.removeEventListener('pagehide', destroy);
    old.stop();
    if (old.root.open) old.root.close();
    old.root.remove();
    api.timing.release('clip-marker');
    if (old.opener.isConnected) old.opener.focus({preventScroll:true});
    log.info('CLIP_MARKER_CLOSE');
  }
  function open(model, opener) {
    if (view || !model || !opener || !opener.isConnected) return;
    var clips = model.clips;
    var root = node('dialog'), panel = node('section','panel'), title = node('div','title','Clip Cue Marker');
    root.id = 'MOONSHINE-clip-marker';
    title.id = root.id + '-title';
    root.setAttribute('aria-labelledby', title.id);
    root.setAttribute('aria-modal', 'true');
    panel.tabIndex = -1;
    var stage = node('div','stage'), video = node('video'), error = node('span','error');
    video.playsInline = true;
    video.preload = 'auto';
    video.disablePictureInPicture = true;
    video.volume = model.volume;
    error.hidden = true;
    stage.append(video, error);

    var row = node('div','row'), dropdown = node('div'), trigger = node('button');
    var caption = node('span'), options = node('div'), list = node('div');
    row.append(node('strong', null, 'Select Scenes'), dropdown);
    dropdown.dataset.msDropdown = 'small';
    trigger.type = 'button';
    trigger.dataset.clipAction = 'pick';
    trigger.dataset.msDropdownTrigger = '';
    trigger.setAttribute('aria-expanded','false');
    trigger.append(caption, MOONSHINE_SYMBOLS.outlined('expand_more'));
    options.hidden = true;
    options.id = root.id + '-choices';
    trigger.setAttribute('aria-controls', options.id);
    options.dataset.msDropdownOptions = '';
    list.dataset.msDropdownList = '';
    options.append(list);
    dropdown.append(trigger, options);
    clips.forEach(function (clip, index) {
      var button = node('button', null, clip.label);
      button.type = 'button';
      button.dataset.msDropdownOption = '';
      button.dataset.clipIndex = index;
      button.setAttribute('aria-pressed','false');
      list.append(button);
    });

    var scroll = node('div','marks'), empty = node('div','empty','Nothing Here Yet'), marks = node('ol');
    var fallback = node('textarea','fallback');
    fallback.readOnly = true;
    fallback.hidden = true;
    fallback.setAttribute('aria-label','Copy marks manually');
    scroll.dataset.clipMarks = '';
    scroll.append(fallback, empty, marks);
    var info = node('div','info'), controls = node('div','controls'), footer = node('div','footer');
    var clock = node('div','clock'), time = node('span'), speed = node('span');
    time.dataset.clipTime = '';
    speed.dataset.clipRate = '';
    clock.setAttribute('translate','no');
    clock.append(time, speed);
    var clear = iconButton('clear','Clear all marks','clear'), copy = iconButton('copy','Copy marks','copy');
    info.append(clear, clock, copy);
    var play = iconButton('play','Play','play'), rate = iconButton('rate','Cycle playback speed','x1');
    var previous = iconButton('back','Previous frame','left'), next = iconButton('forward','Next frame','right');
    controls.append(rate, previous, play, next, iconButton('mark','Add mark','mark'));
    var close = node('button',null,'Close');
    close.type = 'button';
    close.dataset.clipAction = 'close';
    MOONSHINE_COMPONENTS.button(close, {size:'regular',style:'translucent',appearance:'panel'});
    footer.append(close);
    panel.append(title, stage, row, scroll, info, controls, footer);
    root.append(panel);

    var selected, cues = [], playing = false, raf = 0, copyTimer, copyVersion = 0;
    var keyboardFocus = false;
    function current() { return view && view.root === root; }
    function cancelFrame() {
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
    }
    function stop() {
      cancelFrame();
      clearTimeout(copyTimer);
      video.pause();
      video.removeAttribute('src');
      video.load();
    }
    function duration() { return Number.isFinite(video.duration) && video.duration > 0; }
    function readClock() {
      var label = format(video.currentTime || 0) + ' s / ' + (duration() ? format(video.duration) : '0.00') + ' s';
      if (time.textContent !== label) time.textContent = label;
    }
    // Update only this numeric readout while playing. Manual seeks and
    // duration changes use media events, including when paused.
    function frame() {
      raf = 0;
      if (!current() || video.paused || video.ended) return;
      readClock();
      raf = requestAnimationFrame(frame);
    }
    function playback() {
      if (!current()) return;
      var active = !video.paused && !video.ended;
      readClock();
      if (playing === active) return;
      playing = active;
      play.replaceChildren(glyph(active ? 'pause' : 'play'));
      play.setAttribute('aria-label', active ? 'Pause' : 'Play');
      if (active) api.timing.ui(function () { raf = requestAnimationFrame(frame); });
      else cancelFrame();
    }
    function setRate(value) {
      video.playbackRate = value;
      var label = value === 1 ? '1.0' : String(value);
      rate.replaceChildren(glyph('x' + value));
      speed.textContent = '(×' + label + ')';
      rate.setAttribute('aria-label', 'Cycle playback speed, currently ' + label + 'x');
    }
    function closePicker() {
      options.hidden = true;
      trigger.setAttribute('aria-expanded','false');
    }
    function picker() {
      if (!options.hidden) return closePicker();
      trigger.setAttribute('aria-expanded','true');
      options.hidden = false;
      var option = list.children[selected];
      list.scrollTop = option.offsetTop - list.firstElementChild.offsetTop;
    }
    function resetCopy() {
      copyVersion++;
      clearTimeout(copyTimer);
      fallback.hidden = true;
      copy.removeAttribute('data-copied');
      copy.setAttribute('aria-label','Copy marks');
    }
    function clearMarks() {
      resetCopy();
      cues.length = 0;
      marks.replaceChildren();
      empty.hidden = false;
    }
    function load(index) {
      closePicker();
      if (selected !== undefined) list.children[selected].setAttribute('aria-pressed','false');
      selected = index;
      var clip = clips[selected];
      clearMarks();
      list.children[index].setAttribute('aria-pressed','true');
      caption.textContent = clip.label;
      trigger.setAttribute('aria-label', 'Select Scenes: ' + clip.label);
      video.setAttribute('aria-label', clip.label);
      error.hidden = true;
      video.pause();
      video.src = clip.url;
      video.load();
      setRate(1);
      playback();
      log.info('CLIP_MARKER_LOAD',{index:index});
    }
    function toggle() {
      if (video.paused) {
        var index = selected;
        var task = api.timing.ui(function () { return video.play(); });
        if (task) task.catch(function (reason) {
          if (!current() || index !== selected || reason.name === 'AbortError') return;
          playback();
          log.warn('CLIP_PLAY_FAILED', {index:index});
        });
      } else video.pause();
      playback();
    }
    function step(delta) {
      if (delta != null) video.pause();
      video.currentTime = delta == null ? 0 :
        Math.max(0, Math.min(duration() ? video.duration : Infinity, (video.currentTime || 0) + delta));
      playback();
    }
    function numberFrom(index) {
      resetCopy();
      empty.hidden = !!cues.length;
      for (var i=index; i<cues.length; i++) {
        var row = marks.children[i];
        row.children[1].textContent = (i + 1) + '. ' + format(cues[i]) + 's';
        row.lastElementChild.setAttribute('aria-label','Delete mark ' + (i + 1));
      }
    }
    function mark() {
      var value = video.currentTime || 0;
      var index = cues.findIndex(function (time) { return time > value; });
      if (index < 0) index = cues.length;
      cues.splice(index, 0, value);
      var item = node('li');
      item.setAttribute('translate','no');
      item.append(glyph('watch'), node('span'), iconButton('delete','Delete mark','remove'));
      marks.insertBefore(item, marks.children[index] || null);
      numberFrom(index);
      item.scrollIntoView({block:'nearest'});
      log.info('CLIP_MARK_ADDED',{index:index,count:cues.length});
    }
    function remove(button) {
      var item = button.parentElement, index = Array.prototype.indexOf.call(marks.children,item);
      if (index < 0) return;
      cues.splice(index,1);
      item.remove();
      numberFrom(index);
      var sibling = marks.children[index] || marks.lastElementChild;
      (sibling ? sibling.lastElementChild : clear).focus({preventScroll:true});
      log.info('CLIP_MARK_REMOVED',{index:index,count:cues.length});
    }
    async function copyMarks() {
      resetCopy();
      var version = copyVersion;
      var text = clips[selected].label + ': ' + (cues.length ? cues.map(function (t) {
        return format(t) + ' s';
      }).join(', ') : 'no marks') + (duration() ? ' (clip ' + format(video.duration) + ' s)' : '');
      try {
        await navigator.clipboard.writeText(text);
      } catch (_) {
        if (!current() || copyVersion !== version) return;
        fallback.value = text;
        fallback.hidden = false;
        scroll.scrollTop = 0;
        fallback.focus();
        fallback.select();
        log.warn('CLIP_MARK_COPY_MANUAL');
        return;
      }
      if (!current() || copyVersion !== version) return;
      copy.dataset.copied = 'true';
      copy.setAttribute('aria-label','Copied');
      log.info('CLIP_MARK_COPIED',{count:cues.length});
      api.timing.ui(function () { copyTimer = setTimeout(resetCopy, 1400); });
    }
    var actions = {
      pick:picker, play:toggle, mark:mark, copy:copyMarks, delete:remove,
      clear:function () { clearMarks(); log.info('CLIP_MARKS_CLEARED'); },
      close:destroy,
      back:function () { step(-1/30); },
      forward:function () { step(1/30); },
      rate:function () { setRate(speeds[(speeds.indexOf(video.playbackRate) + 1) % speeds.length]); }
    };
    root.addEventListener('pointerdown', function () { keyboardFocus = false; });
    root.addEventListener('click', function (event) {
      event.stopPropagation();
      if (!current()) return;
      var button = event.target.closest('button');
      if (!event.target.closest('[data-ms-dropdown]')) closePicker();
      if (!button || button.disabled) return;
      if (button.dataset.clipIndex != null) {
        load(Number(button.dataset.clipIndex));
        trigger.focus({preventScroll:true});
      } else if (Object.hasOwn(actions, button.dataset.clipAction)) actions[button.dataset.clipAction](button);
    });
    function keys(event) {
      if (!current() || !root.contains(event.target)) return;
      event.stopImmediatePropagation();
      var key = event.key;
      if (key === 'Tab') { keyboardFocus = true; return; }
      if (key === 'Escape') {
        event.preventDefault();
        if (options.hidden) destroy();
        else { closePicker(); trigger.focus({preventScroll:true}); }
        return;
      }
      if (event.metaKey || event.ctrlKey || event.altKey || !clips.length || event.target === fallback) return;
      if (key === 'ArrowDown' || key === 'ArrowUp') {
        if (!dropdown.contains(event.target)) return;
        keyboardFocus = true;
        event.preventDefault();
        if (options.hidden) picker();
        var index = Number(event.target.dataset.clipIndex);
        var nextIndex = Number.isFinite(index) ? (index + (key === 'ArrowDown' ? 1 : -1) + clips.length) % clips.length : selected;
        list.children[nextIndex].focus();
        return;
      }
      // A tap leaves a button focused in some browsers. Preserve M / Enter
      // and Space after taps, but keep Tab-navigated buttons operable.
      if (keyboardFocus && (key === 'Enter' || key === ' ') && event.target.closest('button')) return;
      if (!options.hidden) return;
      if (key === ' ' || key === 'Spacebar') toggle();
      else if (key === 'm' || key === 'M' || key === 'Enter') mark();
      else if (key === 'ArrowLeft' || key === 'ArrowRight') step((event.shiftKey ? .5 : 1/30) * (key === 'ArrowLeft' ? -1 : 1));
      else if (key === 'r' || key === 'R') step();
      else if (key === '1' || key === '2' || key === '3') setRate([1,.5,.25][Number(key)-1]);
      else return;
      event.preventDefault();
    }
    root.addEventListener('cancel', function (event) {
      event.preventDefault();
      if (current()) destroy();
    });
    root.addEventListener('close', function () { if (current()) destroy(); });
    ['play','pause','timeupdate','durationchange','seeked'].forEach(function (name) {
      video.addEventListener(name, playback);
    });
    video.addEventListener('error', function () {
      if (!current() || !video.error) return;
      playback();
      error.hidden = false;
      error.textContent = 'Unable to load clip';
      log.warn('CLIP_MEDIA_ERROR',{index:selected});
    });
    view = {root:root, opener:opener, keys:keys, stop:stop};
    MOONSHINE_RUNTIME.root().append(root);
    geometry();
    root.showModal();
    panel.focus({preventScroll:true});
    window.addEventListener('keydown', keys, true);
    window.addEventListener('pagehide', destroy);
    api.timing.acquire('clip-marker');
    if (clips.length) load(model.index);
    else {
      caption.textContent = 'No clips available';
      root.querySelectorAll('button:not([data-clip-action="close"])').forEach(function (button) { button.disabled = true; });
      readClock();
      setRate(1);
    }
    log.info('CLIP_MARKER_OPEN',{count:clips.length});
  }
  api.recovery.subscribe(function (state) { if (state.phase === 'RECOVERY_ACTIVE') destroy(); });
  window.MOONSHINE_CLIP_MARKER = Object.freeze({open:open, refresh:refresh, destroy:destroy});
})();
