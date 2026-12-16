/* Guide 021. Each caller owns its art source, return path and cinematic state. */
(function () {
  'use strict';
  var C = MOONSHINE_ACTION_COMPONENTS;

  function control(label, part, symbol) {
    var button = C.element('button', part);
    button.type = 'button';
    button.dataset.msComponent = 'button';
    button.setAttribute('aria-label', label);
    button.append(MOONSHINE_SYMBOLS.outlined(symbol));
    return button;
  }

  function create(options, onReturn, onFailure) {
    var root = C.element('div', 'inspection');
    var viewport = C.element('div', 'inspection-viewport');
    var stage = C.element('div', 'inspection-stage');
    var image = C.element('img', 'inspection-image');
    var fallback = C.element('p', 'inspection-fallback', options.unavailable);
    var toolbar = C.element('div', 'inspection-footer');
    var fit = control('Fit artwork to screen', 'inspection-fit', 'cg_fit');
    var back = control(options.returnLabel, 'inspection-return', 'cg_exit');
    root.setAttribute('data-MOONSHINE-owned', '');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    root.setAttribute('aria-label', options.label);
    root.dataset.msCssLayout = 'true';
    root.setAttribute('data-ms-art-pending', '');
    image.dataset.msArtRole = 'cg';
    image.alt = options.label;
    image.draggable = false;
    image.decoding = 'async';
    image.hidden = fallback.hidden = fit.disabled = true;
    fallback.setAttribute('role', 'status');
    stage.append(image, fallback);
    viewport.append(stage);
    // Keep the source frame intact during decode. The dialog can still cancel
    // the request without exposing two floating controls over the story.
    root.tabIndex = -1;
    toolbar.hidden = true;
    toolbar.append(fit, back);
    root.append(viewport, toolbar);

    var ratio = 1, frame = null, observer, motion = null, closing = false;
    var pointers = new Map();

    function layout(preserveCenter) {
      var vw = viewport.clientWidth, vh = viewport.clientHeight;
      if (!vw || !vh || fit.disabled) return;
      var x = .5, y = .5;
      if (preserveCenter) {
        x = (viewport.scrollLeft + (vw - stage.offsetWidth + image.offsetWidth) / 2) / image.offsetWidth;
        y = (viewport.scrollTop + (vh - stage.offsetHeight + image.offsetHeight) / 2) / image.offsetHeight;
      }
      var scale = Math.min(vw / image.naturalWidth, vh / image.naturalHeight) * ratio;
      var w = Math.max(1, Math.round(image.naturalWidth * scale));
      var h = Math.max(1, Math.round(image.naturalHeight * scale));
      var sw = Math.max(vw, w), sh = Math.max(vh, h);
      image.style.width = w + 'px';
      image.style.height = h + 'px';
      stage.style.width = sw + 'px';
      stage.style.height = sh + 'px';
      viewport.scrollTo(x * w + (sw - w - vw) / 2, y * h + (sh - h - vh) / 2);
    }

    function scheduleLayout() {
      if (frame !== null) return;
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

    root.addEventListener('click', function (event) {
      event.stopPropagation();
      var button = event.target.closest('button');
      if (closing) return;
      if (toolbar.hidden || button === back) onReturn();
      if (button === fit && !fit.disabled) reset();
    });
    root.addEventListener('keydown', function (event) {
      event.stopPropagation();
      if (closing) return;
      switch (event.key) {
        case 'Escape': onReturn(); break;
        case 'Tab':
          if (!toolbar.hidden) (fit.disabled || event.target === fit ? back : fit).focus({ preventScroll: true });
          break;
        case '+': case '=': zoom(1.25); break;
        case '-': zoom(.8); break;
        case '0': reset(); break;
        default: return;
      }
      event.preventDefault();
    });

    function present(available) {
      if (!root.isConnected || closing || !root.hasAttribute('data-ms-art-pending')) return;
      image.hidden = fit.disabled = !available;
      fallback.hidden = available;
      if (available) reset();
      else onFailure(options.image ? 'image-error' : 'missing-source');
      toolbar.hidden = false;
      root.removeAttribute('data-ms-art-pending');
      if (document.activeElement === root) back.focus({ preventScroll: true });
      fade(0, 1, options.onPresented);
    }

    function mount(parent) {
      parent.append(root);
      observer = new ResizeObserver(scheduleLayout);
      observer.observe(viewport);
      image.onload = function () { image.decode().then(function () { present(true); }, function () { present(false); }); };
      image.onerror = function () { present(false); };
      root.focus({ preventScroll: true });
      if (options.image) image.src = options.image;
      else present(false);
    }

    function dismiss(complete) {
      if (closing) return;
      closing = true;
      if (root.hasAttribute('data-ms-art-pending')) complete();
      else fade(Number(getComputedStyle(root).opacity), 0, complete);
    }

    function destroy() {
      if (observer) observer.disconnect();
      if (frame !== null) cancelAnimationFrame(frame);
      if (motion) motion.cancel();
      motion = null;
      pointers.clear();
      image.onload = image.onerror = null;
      image.removeAttribute('src');
      root.remove();
    }

    return Object.freeze({ root: root, mount: mount, dismiss: dismiss, destroy: destroy });
  }

  window.MOONSHINE_INSPECTION = Object.freeze({ create: create });
})();
