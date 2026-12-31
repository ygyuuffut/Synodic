/* Portrait developer catalog. Preserve STG's shortcuts and both native warning
   gates. Only the native source nodes travel through LUNAR's existing port. */
(function () {
  'use strict';
  var L = window.LUNAR, log = L.logger.scope('LUNAR.settings');
  var installed = false, pendingLink = new WeakMap();
  var menuMode, openSettings, developerEntry = null, entryId = 0;
  // 005. Native sliders already persist. STG resets only its master flag on
  // reload, and also stores two independent PC mute flags. On mobile a zero
  // slider is the only per-channel mute. Never reapply defaults over a level.
  var masterKey = 'stg_synodic_master_sound_v1', audioInstalled = false;
  function saved(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }
  function audioState() {
    return {master:!window.STG_MUTED, music:Math.round(window.STG_VOLUME_MUSIC * 100),
      sfx:Math.round(window.STG_VOLUME_SFX * 100)};
  }
  function channel(id, value) {
    var music = id === 'music', silent = value === 0;
    if (music) {
      if (window.STG_VOLUME_MUSIC !== value) window.stgSetVolumeMusic(value);
      if (window.STG_MUTE_MUSIC !== silent) window.stgSetMuteMusic(silent);
    } else {
      if (window.STG_VOLUME_SFX !== value) window.stgSetVolumeSfx(value);
      if (window.STG_MUTE_SFX !== silent) window.stgSetMuteSfx(silent);
    }
  }
  function setAudio(id, value) {
    if (!audioInstalled || STG_DISPLAY_CONFIG.detectMode() !== 'mobile') return false;
    if (id === 'master' && typeof value === 'boolean') {
      if (window.STG_MUTED === value) window.stgToggleMute();
      try { localStorage.setItem(masterKey, value ? 'on' : 'off'); }
      catch (_) { log.warn('MASTER_SESSION_ONLY'); }
    } else if ((id === 'music' || id === 'sfx') && Number.isFinite(value) && value >= 0 && value <= 100) {
      channel(id, value / 100);
    } else return false;
    return true;
  }
  function installAudio() {
    var loader = window.stgLoadAudioPrefs;
    if (audioInstalled || typeof loader !== 'function' || typeof window.stgSetVolumeSfx !== 'function' ||
        typeof window.stgToggleMute !== 'function') return;
    audioInstalled = true;
    function restore(first) {
      if (STG_DISPLAY_CONFIG.detectMode() !== 'mobile') return;
      if (first && saved(masterKey) === 'off' && !window.STG_MUTED) window.stgToggleMute();
      function level(id, fallback, current) {
        var raw = saved('stg_audio_volume_' + id);
        var value = raw != null && raw.trim() !== '' ? Number(raw) : NaN;
        return Number.isFinite(value) && value >= 0 && value <= 1 ? value : first ? fallback : current;
      }
      channel('music',level('music',0.30,window.STG_VOLUME_MUSIC));
      channel('sfx',level('sfx',0.70,window.STG_VOLUME_SFX));
    }
    window.stgLoadAudioPrefs = function () {
      var result = loader.apply(this,arguments);
      restore(false);
      return result;
    };
    restore(true);
  }

  function mobileSettings() {
    return STG_DISPLAY_CONFIG.detectMode() === 'mobile' &&
      document.querySelector('#stg-menu-root .menu-content-settings');
  }

  // Both editions use the same body-mounted developer window. PC also
  // uses it for Playtester Links. Retire that window before the mobile
  // source snapshot, without acknowledging a warning or running a link.
  function changeMenuMode() {
    var mode = STG_DISPLAY_CONFIG.detectMode();
    if (mode === menuMode) return;
    menuMode = mode;
    developerEntry = null;
    if (mode !== 'mobile') return;
    var source = document.getElementById('stg-dev-menu');
    if (!source || source.parentNode !== document.body) return;
    var id = ++entryId, playtester = source.classList.contains('stg-pt-menu');
    var menu = document.getElementById('stg-menu-root');
    var host = menu && menu.querySelector('.menu-content-settings');
    var existing = !!host;
    try {
      window.stgCloseDevMenu();
      if (source.isConnected || !menu || menu.closest('.passage-out')) {
        log.warn('DEV_MENU_HANDOFF_SKIPPED', {id:id,reason:source.isConnected?'still_open':'no_menu'});
        return;
      }
      // A direct desktop shortcut may be over the home page. Use the
      // original STG builder once, bypassing the mobile entrance animation.
      if (!host) openSettings.call(window);
      host = mobileSettings();
      if (!host || !menu.contains(host)) {
        log.warn('DEV_MENU_HANDOFF_SKIPPED', {id:id,reason:'no_settings'});
        return;
      }
      developerEntry = {host:host, value:Object.freeze({id:id,playtester:playtester})};
      log.info('DEV_MENU_HANDOFF', {id:id,playtester:playtester,existing:existing});
    } catch (error) {
      log.error('DEV_MENU_HANDOFF_FAILED',error,{id:id});
      throw error;
    }
  }
  function takeDeveloperEntry() {
    if (!developerEntry) return null;
    var entry = developerEntry;
    developerEntry = null;
    if (entry.host !== mobileSettings() || entry.host.closest('.passage-out')) {
      log.debug('DEV_MENU_HANDOFF_SKIPPED', {id:entry.value.id,reason:'expired'});
      return null;
    }
    return entry.value;
  }

  function installMenuHandoff() {
    if (openSettings || typeof window.stgOpenSettings !== 'function' ||
        typeof window.stgCloseDevMenu !== 'function') return;
    openSettings = window.stgOpenSettings;
    menuMode = STG_DISPLAY_CONFIG.detectMode();
    window.addEventListener('stg-display-config-change',changeMenuMode,true);
    var pointer = window.matchMedia(STG_DISPLAY_CONFIG.mobile.pointerQuery);
    if (pointer.addEventListener) pointer.addEventListener('change',changeMenuMode);
  }

  function entries() {
    var body = document.getElementById('stg-dev-body');
    return body ? Array.from(body.querySelectorAll(':scope > .stg-dev-head, :scope > .stg-dev-item')) : [];
  }

  // 0.3000 supplies no bench ID on its command buttons. Match the one
  // authored shortcut exactly, independent of translation and tray order.
  var markerSelector = 'button.stg-dev-item[data-kind="tool"][onclick="stgCloseDevMenu();stgDevClipMarker()"]';
  function clipMarker() {
    var button = mobileSettings() && document.querySelector('#stg-dev-menu #stg-dev-body > ' + markerSelector);
    if (!button || button.disabled || button.dataset.clipMarker !== '1' ||
        typeof window.stgDevClipList !== 'function' || typeof window.stgDevClipMarker !== 'function') {
      log.debug('CLIP_CATALOG_UNAVAILABLE');
      return false;
    }
    // The native developer tool owns its library, not a game passage.
    // Project only the on-demand list and playback defaults. Never invoke
    // its PC player (which would also start a second media and key loop).
    var source = window.stgDevClipList();
    var clips = (Array.isArray(source) ? source : []).filter(function (clip) {
      return clip && typeof clip.url === 'string' && !!clip.url.trim();
    }).map(function (clip) {
      return {label:String(clip.label || 'clip'),url:clip.url.trim()};
    });
    var index = clips.findIndex(function (clip) {return clip.label === 'STG_MEAD_DEV_DEFEAT_VIDEO';});
    var volume = Number.isFinite(window.STG_VOLUME_SFX) ? window.STG_VOLUME_SFX : 0.75;
    log.info('CLIP_CATALOG_OPEN', {count:clips.length});
    return {clips:clips,index:Math.max(index,0),volume:Math.max(0,Math.min(1,volume))};
  }

  function install() {
    installAudio();
    installMenuHandoff();
    var show = window.stgShowDevMenu, play = window.stgShowPlaytesterMenu;
    if (installed || typeof show !== 'function' || typeof play !== 'function' ||
        typeof window.stgOpenPlaytesterMenu !== 'function') return;
    installed = true;

    // stgOpenPlaytesterMenu calls this only after acknowledgement (or if
    // previously acknowledged). A cancelled request never calls it. Keep the
    // pending intent local to this menu so reopening cannot trigger stale work.
    window.stgShowPlaytesterMenu = function () {
      var body = document.getElementById('stg-dev-body');
      var launch = body && pendingLink.get(body);
      if (!launch || !mobileSettings()) return play.apply(this, arguments);
      pendingLink.delete(body);
      if (!body.contains(launch.button) || launch.button.disabled || L.recovery.blocked() || L.assets.locked()) {
        log.debug('PLAYTESTER_BLOCKED', {reason:'unavailable'});
        return;
      }
      log.info('PLAYTESTER_CONFIRMED');
      return launch.run.call(launch.button);
    };

    window.stgShowDevMenu = function (era) {
      if (!mobileSettings()) return show.apply(this, arguments);
      // Each original builder replaces the same source overlay. Collect both
      // shelves and the playtest links synchronously, before native capture.
      show.call(this, era === 'v12' ? 'v3' : 'v12');
      var other = entries();
      play.call(this);
      var links = entries();
      var result = show.apply(this, arguments);
      var body = document.getElementById('stg-dev-body');
      if (!body) { log.warn('DEV_CATALOG_MISSING'); return result; }
      links.forEach(function (button) {
        if (!button.matches('button.stg-pt-item')) return;
        var run = button.onclick;
        if (typeof run !== 'function') { log.warn('PLAYTESTER_UNAVAILABLE'); return; }
        button.onclick = function () {
          pendingLink.set(body, {button:button, run:run});
          log.debug('PLAYTESTER_REQUESTED');
          return window.stgOpenPlaytesterMenu();
        };
      });
      body.append(...other, ...links);
      var marker = body.querySelector(markerSelector);
      if (marker && typeof window.stgDevClipList === 'function') marker.dataset.clipMarker = '1';
      log.info('DEV_CATALOG_READY', {entries:body.querySelectorAll('.stg-dev-item').length,
        playtester:body.querySelectorAll('.stg-pt-item').length});
      return result;
    };
  }

  L.bridge.settings = Object.freeze({install:install,takeDeveloperEntry:takeDeveloperEntry,
    clipMarker:clipMarker,audio:audioState,setAudio:setAudio});
})();
