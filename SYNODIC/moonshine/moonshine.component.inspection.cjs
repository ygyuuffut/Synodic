/* Guide 021. Each caller owns its art source, return path and cinematic state. */
(function () {
  'use strict';
  var C = MOONSHINE_ACTION_COMPONENTS;
  var log = LUNAR.api.moonshine.logger.scope('MOONSHINE.art'), sequence = 0;

  var api = LUNAR.api.moonshine;
  var paths = {
    pause:'M6 5h4v14H6zm8 0h4v14h-4z',
    // 021 static View CG uses outlined bars. Scene transport keeps the solid pause.
    cg_static:'M5 5h6v14H5zM7 7h2v10H7zM13 5h6v14h-6zM15 7h2v10h-2z',
    play_arrow:'M8 5v14l11-7zm2 3.64L15.27 12 10 15.36z',
    fast_forward:'M4 18l8-6-8-6zm9-12v12l8-6zm-7 4 2.67 2L6 14zm9 0 2.67 2L15 14z',
    volume_off:'M3.27 2 2 3.27 6.73 8H3v8h4l5 5v-7.73l4.25 4.25a7 7 0 0 1-2.25 1.19v2.06a9 9 0 0 0 3.65-1.85L20.73 22 22 20.73zM10 16.17 7.83 14H5v-4h3.73L10 11.27zM12 3 9.91 5.09 12 7.18zM14 3.23v2.06a7 7 0 0 1 4.67 8.81l1.54 1.54A9 9 0 0 0 14 3.23zm0 4.29v1.66l2.44 2.44A5 5 0 0 0 14 7.52z'
  };
  function icon(name) {
    if (!paths[name]) return MOONSHINE_SYMBOLS.outlined(name);
    var svg = MOONSHINE_SYMBOLS.outlined('volume_up'), path = svg.firstElementChild;
    svg.setAttribute('viewBox', '0 0 24 24');
    path.setAttribute('fill-rule', 'evenodd');
    path.setAttribute('d', paths[name]);
    return svg;
  }

  function control(label, part, symbol) {
    var button = C.element('button', part);
    button.type = 'button';
    button.dataset.msComponent = 'button';
    button.setAttribute('aria-label', label);
    button.append(icon(symbol));
    return button;
  }

  function create(options, onReturn, onFailure) {
    var id = ++sequence, generation = 0, deadline, poll, historyOwned = false;
    var gallery = options.gallery && options.gallery.length ? options.gallery : null;
    var index = gallery ? Math.max(0,Math.min(gallery.length - 1, options.index || 0)) : 0;
    var nativeReplay = options.replay, scene = !!(nativeReplay || !gallery && options.video);
    var mode = scene ? 'scene' : gallery ? 'gallery' : 'standard', muted = false, paused = false;
    var passage = options.passage, toggle, animated = !!(passage && passage.playing);
    var root = C.element('div', 'inspection');
    var viewport = C.element('div', 'inspection-viewport');
    var stage = C.element('div', 'inspection-stage');
    var image, previous;
    var fallback = C.element('p', 'inspection-fallback', options.unavailable || 'Media unavailable.');
    var toolbar = C.element('div', 'inspection-footer');
    var fit = control('Fit artwork to screen', 'inspection-fit', 'cg_fit');
    var back = control(options.returnLabel || 'Return to gallery', 'inspection-return', 'cg_exit');
    root.setAttribute('data-MOONSHINE-owned', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', options.label);
    root.dataset.msCssLayout = 'true';
    root.setAttribute('data-ms-art-pending', '');
    root.dataset.msInspection = mode;
    fallback.hidden = fit.disabled = true;
    fallback.setAttribute('role', 'status');
    stage.append(fallback);
    var title, detail, volume, left, right;
    if (scene || gallery) {
      title = C.element('span', 'inspection-title');
      detail = C.element('span', 'inspection-counter');
      detail.translate = false;
      volume = control('Mute', 'inspection-volume', 'volume_up');
      left = scene ? control('Pause', 'inspection-play', 'pause') : control('Previous image', 'inspection-prev', 'profile_prev');
      right = scene ? control('Forward 5 seconds', 'inspection-forward', 'fast_forward') : control('Next image', 'inspection-next', 'profile_next');
      toolbar.append(title, detail, volume, left, right);
    }
    if (nativeReplay) root.dataset.msReplay = '';
    viewport.append(stage);
    // Keep the source frame intact during decode. The dialog can still cancel
    // the request without exposing two floating controls over the story.
    root.tabIndex = -1;
    toolbar.hidden = true;
    if (passage) {
      toggle = control('Use animated CG', 'inspection-motion', 'cg_static');
      toolbar.append(toggle);
      muted = true;
    }
    toolbar.append(fit, back);
    root.append(viewport, toolbar);

    var ratio = 1, frame = null, observer, motion = null, closing = false;
    var host, watch, presented = false;
    var pointers = new Map();

    // Opt-in for owners that block gameplay. Observe only this viewer and
    // its mount point, never the scene tree or each frame of a zoom gesture.
    function concealed(node) {
      var css = getComputedStyle(node);
      return css.display === 'none' || css.visibility === 'hidden' || Number(css.opacity) === 0;
    }

    function checkSurface() {
      if (!watch || closing) return;
      if (!root.isConnected || root.parentNode !== host) return options.onLost('detached');
      if (host.inert || host.hidden) return; // a nested window owns the foreground
      if (!root.contains(stage) || !root.contains(back)) return options.onLost('controls-removed');
      // A parked parent or a collapsed browser viewport can have no layout.
      // The existing viewport observer checks again when the box returns.
      if (!innerWidth || !innerHeight || !host.getClientRects().length) return;
      var style = getComputedStyle(root);
      if (root.hidden || style.display === 'none' ||
          style.visibility === 'hidden' && getComputedStyle(host).visibility !== 'hidden') return options.onLost('hidden');
      // Pending decode and both fades may intentionally expose the underlay.
      if (!presented) return;
      if (Number(style.opacity) === 0) return options.onLost('transparent');
      if (style.visibility === 'hidden') return; // the entire host is parked
      if (concealed(toolbar) || concealed(back) || concealed(viewport)) return options.onLost('controls-hidden');
      if (!fit.disabled && (!stage.contains(image) || image.hidden || concealed(image))) return options.onLost('media-removed');
      var box = root.getBoundingClientRect();
      if (!box.width || !box.height || box.bottom <= 0 || box.right <= 0 ||
          box.top >= innerHeight || box.left >= innerWidth) options.onLost('outside-viewport');
    }

    function stopWatching() {
      if (watch) {
        watch.disconnect();
        root.removeEventListener('transitionend', checkSurface, true);
        root.removeEventListener('transitioncancel', checkSurface, true);
        root.removeEventListener('animationend', checkSurface, true);
      }
      watch = null;
    }

    function layout(preserveCenter) {
      if (root.parentNode === document.body) root.style.zoom = String(1 / api.display.viewport().scale);
      var vw = viewport.clientWidth, vh = viewport.clientHeight;
      if (!vw || !vh || fit.disabled) return;
      var x = .5, y = .5;
      if (preserveCenter) {
        x = (viewport.scrollLeft + (vw - stage.offsetWidth + image.offsetWidth) / 2) / image.offsetWidth;
        y = (viewport.scrollTop + (vh - stage.offsetHeight + image.offsetHeight) / 2) / image.offsetHeight;
      }
      var iw = image.naturalWidth || image.videoWidth || vw;
      var ih = image.naturalHeight || image.videoHeight || vh;
      var scale = Math.min(vw / iw, vh / ih) * ratio;
      var w = Math.max(1, Math.round(iw * scale));
      var h = Math.max(1, Math.round(ih * scale));
      var sw = Math.max(vw, w), sh = Math.max(vh, h);
      image.style.width = w + 'px';
      image.style.height = h + 'px';
      stage.style.width = sw + 'px';
      stage.style.height = sh + 'px';
      viewport.scrollTo(x * w + (sw - w - vw) / 2, y * h + (sh - h - vh) / 2);
      if (nativeReplay) position();
    }

    if (nativeReplay) viewport.addEventListener('scroll', position);
    function position() {
      api.media.viewport(ratio, (stage.offsetWidth - viewport.clientWidth) / 2 - viewport.scrollLeft,
        (stage.offsetHeight - viewport.clientHeight) / 2 - viewport.scrollTop);
    }

    function scheduleLayout() {
      if (closing || frame !== null) return;
      // CG geometry still runs while the scanner has paused gameplay timing.
      frame = LUNAR.api.moonshine.timing.ui(function () {
        return requestAnimationFrame(function () {
          frame = null;
          layout(true);
        });
      });
    }

    function zoom(factor) {
      if (fit.disabled) return;
      ratio = Math.max(.75, Math.min(4, ratio * factor));
      scheduleLayout();
    }

    function reset() {
      ratio = 1;
      layout(false);
    }

    function fade(from, to, complete) {
      if (motion) motion.cancel();
      root.style.opacity = String(to);
      var animation = MOONSHINE_ANIMATION.fade([root], from, to, 150);
      motion = animation;
      animation.finished.then(function () {
        if (motion !== animation) return;
        motion = null;
        animation.cancel();
        if (complete) complete();
      });
    }

    function point(event) {
      return { x: event.clientX, y: event.clientY };
    }

    viewport.addEventListener('pointerdown', function (event) {
      if (fit.disabled || event.button !== 0 || pointers.size >= 2) return;
      event.preventDefault();
      pointers.set(event.pointerId, point(event));
      viewport.setPointerCapture(event.pointerId);
    });
    viewport.addEventListener('pointermove', function (event) {
      var previous = pointers.get(event.pointerId);
      if (!previous) return;
      var current = point(event);
      pointers.set(event.pointerId, current);
      if (pointers.size === 1) {
        viewport.scrollBy(previous.x - current.x, previous.y - current.y);
        return;
      }
      pointers.forEach(function (other, id) {
        if (event.pointerId === id) return;
        var distance = Math.hypot(previous.x - other.x, previous.y - other.y);
        if (distance > 1) zoom(Math.hypot(current.x - other.x, current.y - other.y) / distance);
      });
    });
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(function (type) {
      viewport.addEventListener(type, function (event) { pointers.delete(event.pointerId); });
    });
    viewport.addEventListener('wheel', function (event) {
      if (!event.ctrlKey) return;
      event.preventDefault();
      zoom(event.deltaY < 0 ? 1.08 : 1 / 1.08);
    }, { passive: false });

    function indicator(button, state, label, symbol) {
      if (button.getAttribute('aria-label') === label && button.getAttribute('aria-pressed') === String(state)) return;
      button.setAttribute('aria-label', label);
      button.setAttribute('aria-pressed', String(state));
      button.replaceChildren(icon(symbol));
    }
    function update() {
      if (!volume || closing) return;
      var playback = nativeReplay && api.media.replay();
      if (playback) { muted = playback.muted; paused = playback.paused; }
      indicator(volume, muted, muted ? 'Unmute' : 'Mute', muted ? 'volume_off' : 'volume_up');
      if (!scene) { detail.textContent = (index + 1) + ' / ' + gallery.length; return; }
      var movie = !fit.disabled && image && image.tagName === 'VIDEO';
      var ended = playback ? playback.ended : movie && image.ended;
      if (movie) paused = image.paused;
      // 021 keeps the last frame until an explicit play-from-start or exit.
      if (ended) paused = true;
      indicator(left, paused, ended ? 'Replay scene' : paused ? 'Play' : 'Pause', paused ? 'play_arrow' : 'pause');
      left.disabled = !playback && !movie;
      right.disabled = left.disabled || !!ended;
      var seconds = playback ? playback.seconds : movie ? Math.max(0, Math.ceil(image.duration - image.currentTime)) : NaN;
      var text = Number.isFinite(seconds) ? Math.floor(seconds / 60) + ':' + String(seconds % 60).padStart(2, '0') : '–:––';
      if (detail.textContent !== text) detail.textContent = text;
    }
    function play(movie) {
      // Combat details hold the game pause until the viewer is dismissed.
      // The inspection decoder is UI-owned and must not queue on that pause.
      api.timing.ui(function () { return movie.play(); }).catch(function (error) {
        if (image !== movie || closing || movie.error || error.name === 'AbortError') return;
        if (!movie.muted) { muted = movie.muted = true; play(movie); }
        else log.warn('INSPECTION_PLAY_BLOCKED', {id:id});
        update();
      });
    }
    // Local two-state control. A single-source scene keeps its current frame,
    // camera and decoder when only the state of the button changes.
    function showPassage() {
      indicator(toggle, animated, animated ? 'Use static CG' : 'Use animated CG', animated ? 'play_arrow' : 'cg_static');
      var clip = (animated || !options.image) && passage.video;
      if (image && !image.hidden && (image.tagName === 'VIDEO') === !!clip) return;
      load({image:options.image,video:clip});
    }
    function activate(button) {
      if (closing || button && button.disabled) return;
      if (toolbar.hidden || button === back) return onReturn();
      if (toggle && button === toggle) {
        animated = !animated;
        log.info('INSPECTION_MOTION',{id:id,animated:animated,hasClip:!!passage.video});
        showPassage();
        return;
      }
      if (button === fit) {
        reset();
        if (nativeReplay) api.media.viewport(1, 0, 0, true);
        return;
      }
      if (!button || !volume) return;
      if (nativeReplay) api.media.control(button === volume ? 'mute' : button === left ? 'pause' : 'forward');
      else if (button === volume) { muted = !muted; if (image.tagName === 'VIDEO') image.muted = muted; }
      else if (gallery) {
        index = (index + (button === left ? -1 : 1) + gallery.length) % gallery.length;
        load(gallery[index]);
      } else if (button === left) {
        if (image.ended) image.currentTime = 0;
        if (image.paused) play(image); else image.pause();
      } else if (button === right) image.currentTime = Math.min(image.duration || Infinity, image.currentTime + 5);
      update();
    }
    root.addEventListener('click', function (event) {
      event.stopPropagation(); activate(event.target.closest('button'));
    });
    function key(event) {
      if (closing) return;
      event.stopPropagation();
      switch (event.key) {
        case 'Escape': onReturn(); break;
        case 'Tab': {
          var controls = Array.from(toolbar.querySelectorAll('button:enabled'));
          if (!toolbar.hidden) controls[(controls.indexOf(event.target) + (event.shiftKey ? -1 : 1) + controls.length) % controls.length].focus({preventScroll:true});
          break;
        }
        case ' ': if (!scene) return; activate(left); break;
        case 'ArrowLeft': if (!gallery) return; activate(left); break;
        case 'ArrowRight': if (!right) return; activate(right); break;
        case '+': case '=': zoom(1.25); break;
        case '-': zoom(.8); break;
        case '0': reset(); break;
        default: return;
      }
      event.preventDefault();
    }
    if (!nativeReplay) root.addEventListener('keydown', key);
    function pop() {
      if (!historyOwned || history.state && history.state.moonshineMedia === id) return;
      historyOwned = false;
      if (!closing) onReturn();
    }

    function retire(node) {
      if (!node) return;
      node.onload = node.onerror = node.onloadeddata = node.ontimeupdate = node.onended = node.onpause = node.onplay = null;
      if (node.tagName === 'VIDEO') { node.pause(); node.removeAttribute('src'); node.load(); }
      else node.removeAttribute('src');
      node.remove();
    }

    function load(item) {
      var epoch = ++generation, showing = !toolbar.hidden;
      clearTimeout(deadline); pointers.clear();
      // Keep the last decoded frame until the replacement can be shown.
      // Rapid toggles retire only the pending request, never this frame.
      if (passage && image && !image.hidden) previous = image;
      else retire(image);
      image = C.element(nativeReplay ? 'div' : item.video ? 'video' : 'img', 'inspection-image');
      var current = image;
      image.dataset.msArtRole = 'cg';
      image.draggable = false;
      image.hidden = fallback.hidden = fit.disabled = true;
      stage.prepend(image);
      if (title) { title.textContent = item.label || options.label; title.scrollTop = 0; }
      function alive() { return epoch === generation && root.isConnected && !closing; }
      function present(available) {
        if (!alive()) return;
        clearTimeout(deadline);
        retire(previous); previous = null;
        current.onerror = current.onload = current.onloadeddata = null;
        image.hidden = fit.disabled = !available;
        fallback.hidden = available;
        if (available) reset();
        else {
          stage.style.width = stage.style.height = '';
          viewport.scrollTo(0, 0);
          if (onFailure) onFailure(item.video ? 'video-error' : item.image ? 'image-error' : 'missing-source');
        }
        toolbar.hidden = false;
        update();
        if (!available && scene) left.disabled = right.disabled = true;
        log.info('INSPECTION_PRESENT',{id:id,available:available,mode:mode});
        root.removeAttribute('data-ms-art-pending');
        if (!showing) {
          if (document.activeElement === root) back.focus({ preventScroll: true });
          fade(0, 1, !watch ? options.onPresented : function () {
            presented = true;
            checkSurface();
            if (!closing && options.onPresented) options.onPresented();
          });
        }
      }
      function error() {
        if (!alive()) return;
        if (item.video) {
          log.warn('INSPECTION_VIDEO_UNAVAILABLE', {id:id});
          if (item.image) return load({image:item.image,label:item.label});
          retire(image);
        }
        present(false);
      }
      if (nativeReplay) { present(true); return; }
      deadline = api.timing.ui(function () { return setTimeout(error, 10000); });
      image.onerror = error;
      if (item.video) {
        current.playsInline = true;
        current.loop = !!gallery || !!passage;
        current.muted = muted;
        current.ontimeupdate = current.onpause = current.onplay = current.onended = update;
        current.onloadeddata = function () { present(true); current.onerror = error; };
        current.src = api.media.source(item.video, true);
        play(current);
      } else if (item.image) {
        current.alt = item.label || options.label;
        current.decoding = 'async';
        current.onload = function () { current.decode().then(function () { present(true); }, error); };
        current.src = item.image;
      } else error();
    }

    function mount(parent) {
      if (parent === document.body) root.style.zoom = String(1 / api.display.viewport().scale);
      parent.append(root);
      log.debug('INSPECTION_MOUNT',{id:id,mode:mode});
      if (options.onLost) {
        host = parent;
        // CSS can still report the previous visibility in the mutation
        // microtask, even for the short transition in reduced motion mode.
        root.addEventListener('transitionend', checkSurface, true);
        root.addEventListener('transitioncancel', checkSurface, true);
        root.addEventListener('animationend', checkSurface, true);
        watch = new MutationObserver(checkSurface);
        watch.observe(host, {childList:true,attributeFilter:['hidden','inert']});
        watch.observe(root, {childList:true,attributeFilter:['hidden','class','style']});
        watch.observe(viewport, {childList:true,attributeFilter:['hidden','style','class']});
        watch.observe(toolbar, {childList:true,attributeFilter:['hidden','style','class']});
        // Track the current frame through its stage. Do not retain
        // retired video/image nodes after a still/motion swap.
        watch.observe(stage, {childList:true,subtree:true,attributeFilter:['hidden','class','style']});
        watch.observe(back, {attributeFilter:['hidden','style','class']});
      }
      observer = new ResizeObserver(watch ? function () { checkSurface(); scheduleLayout(); } : scheduleLayout);
      observer.observe(viewport);
      if (scene || gallery) {
        try {
          history.pushState({moonshineMedia:id}, '');
          historyOwned = true;
          window.addEventListener('popstate', pop);
        } catch (_) { log.warn('INSPECTION_BACK_UNAVAILABLE',{id:id}); }
      }
      if (nativeReplay) {
        window.addEventListener('keydown', key, true);
        poll = api.timing.ui(function () { return setInterval(update, 250); });
      }
      root.focus({ preventScroll: true });
      if (passage) showPassage();
      else load(gallery ? gallery[index] : options);
    }

    function dismiss(complete) {
      if (closing) return;
      closing = true;
      stopWatching();
      if (root.hasAttribute('data-ms-art-pending')) complete();
      else fade(Number(getComputedStyle(root).opacity), 0, complete);
    }

    function destroy() {
      closing = true;
      stopWatching();
      if (observer) observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      if (motion) motion.cancel();
      motion = null;
      pointers.clear();
      generation++;
      clearTimeout(deadline); retire(previous); retire(image); clearInterval(poll);
      window.removeEventListener('keydown', key, true);
      window.removeEventListener('popstate', pop);
      if (historyOwned && history.state && history.state.moonshineMedia === id) history.back();
      historyOwned = false;
      log.debug('INSPECTION_CLOSE',{id:id});
      root.remove();
    }

    return Object.freeze({ root: root, mount: mount, dismiss: dismiss, destroy: destroy, update: update });
  }

  // Game Over narrations have a native next-page gate, not a seekable clock.
  // Keep the same return target throughout the cinematic and the 020 panel.
  function finaleView(state) {
    var root=C.element('section','inspection'), toolbar=C.element('div','inspection-footer');
    var leave=control('Return to gallery','inspection-return','cg_exit');
    var panel=C.element('section','mc-panel'), title=C.element('header','mc-header',state.label);
    var copy=C.element('div','mc-body'), footer=C.element('footer','mc-footer');
    var view=C.element('button','mc-close','View CG'), next=C.element('button','mc-close','Continue');
    var paragraph, previousText, art, motion, entrance, historyOwned=false;
    root.setAttribute('data-MOONSHINE-owned','');
    root.setAttribute('role','dialog');
    root.setAttribute('aria-label',state.label);
    root.dataset.msFinale='';
    root.dataset.msInspection='standard';
    root.dataset.msCssLayout='true';
    toolbar.append(leave);
    MOONSHINE_COMPONENTS.button(view,{size:'regular',style:'translucent',appearance:'panel'});
    MOONSHINE_COMPONENTS.button(next,{size:'regular',style:'solid',appearance:'panel'});
    footer.append(view,next);panel.append(title,copy,footer);root.append(toolbar,panel);
    toolbar.hidden=panel.hidden=true;
    function update(data) {
      state=data;
      var entering=panel.hidden&&(data.text||data.ready);
      panel.hidden=!data.text&&!data.ready;
      // A non-narrated finale has no panel cue. Keep its return path available.
      toolbar.hidden=data.narrated&&panel.hidden;
      if(entering){
        if(entrance)entrance.cancel();
        entrance=MOONSHINE_ANIMATION.fade([toolbar,panel],0,1,200);
        leave.focus({preventScroll:true});
      }
      view.disabled=!data.image;
      next.disabled=!(data.next||data.ready);
      if(paragraph===data.paragraph&&previousText===data.text)return;
      if(motion){motion.cancel();motion=null;}
      paragraph=data.paragraph;previousText=data.text;
      copy.textContent=data.text;copy.scrollTop=0;
      if(!data.text||!paragraph)return;
      var fade=motion=entering?entrance:MOONSHINE_ANIMATION.fade([copy],0,1,200);
      fade.finished.then(function(){
        if(fade!==motion)return;
        motion=null;fade.cancel();
        if(root.isConnected&&api.media.replay()?.id===data.id)api.story.complete(data.paragraph);
      });
    }
    function exit(){api.media.control('exit');}
    function pop(){historyOwned=false;exit();}
    leave.addEventListener('click',exit);
    next.addEventListener('click',function(){api.media.control('next');});
    view.addEventListener('click',function(){
      if(art||!state.image)return;
      art=create({image:state.image,label:state.label,returnLabel:'Return to narration'},function(){
        art.dismiss(function(){art.destroy();art=null;root.inert=false;view.focus({preventScroll:true});});
      });
      root.inert=true;art.mount(document.body);
    });
    return {update:update,mount:function(parent){
      root.style.zoom=String(1/api.display.viewport().scale);
      parent.append(root);update(state);
      if(!state.narrated)leave.focus({preventScroll:true});
      try {
        history.pushState({moonshineFinale:state.id},'');
        historyOwned=true;window.addEventListener('popstate',pop);
      } catch (_) {log.warn('INSPECTION_BACK_UNAVAILABLE',{id:state.id});}
    },destroy:function(){
      window.removeEventListener('popstate',pop);
      if(motion){motion.cancel();motion=null;}
      if(entrance)entrance.cancel();
      if(art)art.destroy();
      root.remove();
      if(historyOwned&&history.state?.moonshineFinale===state.id)history.back();
    }};
  }
  var activeReplay;
  if (api.media) api.media.subscribe(function () {
    var state = api.media.replay();
    if (activeReplay && (!state || state.id !== activeReplay.id)) {
      activeReplay.view.destroy();
      activeReplay = null;
    }
    if (!state) return;
    if (activeReplay) {
      // Transport state changes immediately. The interval only advances the clock.
      activeReplay.view.update(state);
      return;
    }
    var view = state.finale ? finaleView(state) : create({replay:state, label:state.label, returnLabel:'Return to gallery'}, function () {
      api.media.control('exit');
    });
    activeReplay = {id:state.id, view:view};
    view.mount(document.body);
  });
  window.MOONSHINE_INSPECTION = Object.freeze({ create: create });
})();
