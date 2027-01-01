/* Versioned consumer API. MOONSHINE never receives native DOM or game functions. */
(function () {
  'use strict';
  var L=window.LUNAR, sourceCycle=-1, sourceScope=null, sourceSnapshot=null,sourceProfile=null;
  function blocked(){return L.recovery.blocked()?'recovery':L.assets&&L.assets.locked()?'assets':null;}
  var log=L.logger.scope('LUNAR.api');
  // Use only constant operation IDs. Arguments can include input, cards and saves.
  function command(name,fn){
    var trace=name!=='scan.token'; // automatic target allocation, not a player action
    return function(){
      var reason=blocked();
      if(reason){
        if(trace)log.debug('API_COMMAND_BLOCKED',{command:name,reason:reason});
        return false;
      }
      try{
        var result=fn.apply(null,arguments);
        // A return is not a commit. In particular set(false) returns false on success.
        if(trace)log.debug('API_COMMAND_RETURN',{command:name,outcome:typeof result==='boolean'?result:result==null?'empty':'returned'});
        return result;
      }catch(error){
        log.error('API_COMMAND_FAILED',error,{command:name});
        throw error;
      }
    };
  }
  function install(){L.bridge.saves.install();L.bridge.chrome.install();L.bridge.native.install();L.bridge.resources.install();L.bridge.scan.install();L.bridge.collectedData.install();L.bridge.effects.install();L.bridge.combat.install();L.bridge.cardPanel.install();L.bridge.labNotice.install();L.bridge.settings.install();}
  function immutable(value){if(value&&typeof value==='object'&&!Object.isFrozen(value)){Object.values(value).forEach(immutable);Object.freeze(value);}return value;}
  // One converted, read-only exchange snapshot per native update cycle.
  // Neither consumers nor buffers can turn this cache into game authority.
  function sources(){
    var cycle=L.bridge.port.revision(),scope=L.buffer.getScope();
    if(sourceSnapshot&&sourceCycle===cycle&&sourceScope===scope&&sourceProfile===(L.assets&&L.assets.status().profile))return sourceSnapshot;
    install();var views=L.bridge.native.capture();
    var body=Object.fromEntries(Array.from(document.body.attributes).map(function(a){return [a.name,a.value];}));
    if(body.class&&STG_DISPLAY_CONFIG.detectMode()==='mobile')body.class=L.bridge.effects.classes(document.body,body.class);
    sourceSnapshot=immutable({views:views,body:L.adapter.data.snapshot(body),html:L.adapter.data.snapshot(Object.fromEntries(Array.from(document.documentElement.attributes).map(function(a){return [a.name,a.value];})))});
    sourceCycle=L.bridge.port.revision();sourceScope=L.buffer.getScope();sourceProfile=L.assets&&L.assets.status().profile;return sourceSnapshot;
  }
  // Retire the local confirmation even during a mode change or asset
  // barrier. Only accepting it issues a native command.
  var acceptFullVersion=command('compendium.resolveFullVersion',L.bridge.compendium.resolveFullVersion);
  L.api.moonshine=Object.freeze({
    version:1,apiVersion:L.bridge.mods.apiVersion,
    settings:Object.freeze({takeDeveloperEntry:L.bridge.settings.takeDeveloperEntry}),
    audio:Object.freeze({read:function(){return immutable(L.bridge.settings.audio());},
      set:command('audio.set',L.bridge.settings.setAudio)}),
    clipMarker:Object.freeze({open:command('clipMarker.open',function(){return immutable(L.bridge.settings.clipMarker());})}),
    development:Object.freeze({enabled:L.bridge.development.enabled,set:command('development.set',L.bridge.development.set),subscribe:L.bridge.development.subscribe}),
    neura:Object.freeze({read:function(){return immutable(L.bridge.neura.read());},contribute:command('neura.contribute',L.bridge.neura.contribute),close:command('neura.close',L.bridge.neura.close)}),
    labNotice:Object.freeze({read:function(){return immutable(L.bridge.labNotice.read());},close:command('labNotice.close',L.bridge.labNotice.close),confirm:command('labNotice.confirm',L.bridge.labNotice.confirm)}),
    runReport:Object.freeze({read:function(){return immutable(L.bridge.runReport.read());},valid:L.bridge.runReport.valid,proceed:command('runReport.proceed',L.bridge.runReport.proceed),
      patreon:command('runReport.patreon',L.bridge.runReport.patreon),inspect:command('runReport.inspect',L.bridge.runReport.inspect)}),
    recovery:Object.freeze({status:L.recovery.status,subscribe:L.recovery.subscribe,acknowledge:function(){return false;},exportCrash:L.recovery.exportCrash,exportFailed:L.recovery.exportFailed,restart:L.recovery.restart}),
    graphicsQuality:Object.freeze({status:L.assetQuality.status,subscribe:L.assetQuality.subscribe,commit:L.assets.changeQuality,apply:L.assets.applyQuality,onPrepare:L.assets.onQualityPrepare}),
    combat:Object.freeze({result:function(id){return immutable(L.bridge.combat.result(id));},settle:command('combat.settle',L.bridge.combat.settle),surrender:command('combat.surrender',L.bridge.combat.surrender),advance:command('combat.advance',L.bridge.combat.advance),read:function(){return immutable(L.bridge.combat.read());},pile:function(id,mode){return immutable(L.bridge.combat.pile(id,mode));},details:function(id,who){return immutable(L.bridge.combat.details(id,who));},acknowledge:command('combat.acknowledge',L.bridge.combat.acknowledge),play:command('combat.play',L.bridge.combat.play),cancelHold:command('combat.cancelHold',L.bridge.combat.cancelHold),end:command('combat.end',L.bridge.combat.end),inspect:command('combat.inspect',L.bridge.combat.inspect),previewOpen:L.bridge.combat.previewOpen}),
    chrome:Object.freeze({batteryContinue:command('chrome.batteryContinue',L.bridge.chrome.batteryContinue),skipMarion:command('chrome.skipMarion',L.bridge.chrome.skipMarion),exitMarion:command('chrome.exitMarion',L.bridge.chrome.exitMarion),background:function(){return immutable(L.bridge.chrome.background());},sceneReady:L.bridge.chrome.sceneReady,story:function(){return immutable(L.bridge.chrome.story());},presentation:L.bridge.chrome.presentation,subscribe:L.bridge.chrome.subscribe,viewArt:command('chrome.viewArt',function(){return L.bridge.native.call('stgToggleViewArt');})}),
    fonts:L.fonts,
    assets:Object.freeze(Object.fromEntries(['readiness','presentationFallback','presentation','status','resolve','source','allow','request','cancelOwner','start','presented','scene','subscribe','keep','accept','onRestore','locked'].map(function(name){return [name,L.assets[name]];}))),
    transitions:Object.freeze({timing:L.transitions.timing,onCover:L.transitions.onCover,status:L.transitions.status,subscribe:L.transitions.subscribe,onPresent:L.transitions.onPresent}),
    scan:Object.freeze({
      interactive:function(){return immutable(L.bridge.scan.interactive());},
      source:L.bridge.scan.source,
      part:command('scan.part',function(id,key){return immutable(L.bridge.scan.part(id,key));}),
      angle:command('scan.angle',function(id,key){return immutable(L.bridge.scan.angle(id,key));}),
      read:function(){return immutable(L.bridge.scan.read());},inspection:function(id){return L.assets.locked()?null:immutable(L.bridge.scan.inspection(id));},token:command('scan.token',L.bridge.scan.token),release:L.bridge.scan.release,hit:command('scan.hit',function(id,token){return immutable(L.bridge.scan.hit(id,token));}),freeze:command('scan.freeze',L.bridge.scan.freeze),suspend:L.bridge.scan.suspend}),
    collectedData:Object.freeze({read:function(character,id,origin){return L.assets.locked()?null:immutable(L.bridge.collectedData.read(character,id,origin));},detail:function(id,key){return L.assets.locked()?null:immutable(L.bridge.collectedData.detail(id,key));},inspection:function(id,key){return L.assets.locked()?null:immutable(L.bridge.collectedData.inspection(id,key));},valid:L.bridge.collectedData.valid,release:L.bridge.collectedData.release}),
    effects:Object.freeze({subscribe:L.bridge.effects.subscribe}),
    logger:L.logger,
    diagnostics:L.api.diagnostics,
    display:Object.freeze({viewport:L.bridge.main_menu.viewport,resetRecommended:function(){return L.bridge.native.call('stgResetToRecommended');}}),
    cardPanel:Object.freeze({read:function(){return immutable(L.bridge.cardPanel.read());},inspect:command('cardPanel.inspect',L.bridge.cardPanel.inspect),submit:command('cardPanel.submit',L.bridge.cardPanel.submit),cancel:command('cardPanel.cancel',L.bridge.cardPanel.cancel)}),
    cards:Object.freeze({change:function(key){return immutable(L.bridge.native.deckChange(key));},previewOpen:L.bridge.cards.previewOpen,deck:function(){return immutable(L.bridge.cards.deck());},inspect:command('cards.inspect',L.bridge.cards.inspect),
      inspectOutcome:command('cards.inspectOutcome',L.bridge.native.inspectOutcome),
      art:L.bridge.cards.art,dismissPopup:command('native.dismissCardPopup',L.bridge.native.dismissCardPopup)}),
    compendium:Object.freeze({catalog:function(){return immutable(L.bridge.cards.catalog());},cardsUnlocked:L.bridge.compendium.unlocked,unlockCards:command('compendium.unlockCards',L.bridge.compendium.unlockCards),
      roster:function(){return immutable(L.bridge.compendium.roster());},
      demo:L.bridge.compendium.demo,
      subscribeFullVersion:L.bridge.compendium.subscribeFullVersion,
      requestFullVersion:command('compendium.requestFullVersion',L.bridge.compendium.requestFullVersion),
      resolveFullVersion:function(id,accept){
        if(accept===false)return L.bridge.compendium.resolveFullVersion(id,false);
        return acceptFullVersion(id,accept);
      },
      section:function(gid,section,index){return immutable(L.bridge.compendium.section(gid,section,index));},
      activate:command('compendium.activate',L.bridge.compendium.activate),
      container:function(card){return immutable(L.bridge.compendium.container(card));},
      reset:command('compendium.reset',L.bridge.compendium.reset)}),
    media:Object.freeze({restartStory:command('media.restartStory',L.bridge.resources.restartStory),
      mode:L.bridge.resources.videoMode,set:command('media.set',L.bridge.resources.setVideoMode),
      storyDisplay:L.bridge.resources.storyDisplay,cycleStory:command('media.cycleStory',L.bridge.resources.cycleStory),
      source:L.bridge.resources.videoSource,background:L.bridge.resources.storyVideo,subscribe:L.bridge.resources.mediaSubscribe,
      replay:L.bridge.resources.replay,control:command('media.control',L.bridge.resources.controlReplay),viewport:L.bridge.resources.replayViewport}),
    saves:Object.freeze({
      awaitingReload:L.bridge.saves.awaitingReload,
      acknowledgeReload:command('saves.acknowledgeReload',L.bridge.saves.acknowledgeReload),
      edition:L.bridge.saves.edition,hasSave:L.bridge.saves.hasSave,hasLegacy:L.bridge.saves.hasLegacy,
      legacy:L.bridge.saves.legacy,
      exportLegacy:command('saves.exportLegacy',L.bridge.saves.exportLegacy),
      beginImport:command('saves.beginImport',L.bridge.saves.beginImport),
      subscribeImport:L.bridge.saves.subscribeImport,
      // Cancellation always releases the file and its destination receipts.
      // The bridge checks the recovery and asset barriers on acceptance.
      resolveImport:L.bridge.saves.resolveImport,
      renameLegacy:command('saves.renameLegacy',L.bridge.saves.renameLegacy),
      deleteLegacy:command('saves.deleteLegacy',L.bridge.saves.deleteLegacy),
      exportCurrent:command('saves.exportCurrent',L.bridge.saves.exportCurrent),
      renameCurrent:command('saves.renameCurrent',L.bridge.saves.renameCurrent),
      deleteCurrent:command('saves.deleteCurrent',L.bridge.saves.deleteCurrent),
      refreshMenu:command('saves.refreshMenu',L.bridge.main_menu.refreshSaves),
      subscribeAutosave:L.bridge.saves.subscribeAutosave,
      loadAutosave:command('saves.loadAutosave',L.bridge.saves.loadAutosave)
    }),
    map:Object.freeze({read:L.bridge.map.read,enter:command('map.enter',L.bridge.map.enter)}),
    location:Object.freeze({context:L.bridge.location.context,read:L.bridge.location.read,storyProfile:function(kind){return immutable(L.bridge.location.storyProfile(kind));},storyUpgrades:function(){return immutable(L.bridge.location.storyUpgrades());}}),
    mainMenu:Object.freeze({read:L.bridge.main_menu.read,watermark:L.bridge.main_menu.watermark}),
  mods:Object.freeze({context:L.bridge.mods.context,read:L.bridge.mods.read,setEnabled:L.bridge.mods.setEnabled}),
    mode:function(){return STG_DISPLAY_CONFIG.detectMode();},
    profile:function(){return L.adapter.data.snapshot(STG_DISPLAY_CONFIG.mobile);},
    setMode:function(mode){STG_DISPLAY_CONFIG.mode=mode;window.dispatchEvent(new Event('stg-display-config-change'));},
    sources:sources,
    updates:Object.freeze({domains:L.bridge.updates.domains,scalars:L.bridge.updates.scalars,partial:L.bridge.native.partial,subscribeStatistics:L.bridge.updates.subscribeStatistics}),
    stylesRevision:L.bridge.native.stylesRevision,
    styles:function(){return L.bridge.native.styles();},
    subscribe:function(fn){return L.bridge.port.subscribe(function(){fn(L.bridge.port.change());});},
    dispatch:function(key,type,data){if(L.recovery.blocked())return false;if(L.assets&&L.assets.locked()){
      if(/^(click|submit|change)$/.test(type))log.debug('API_COMMAND_BLOCKED',{command:'dispatch',event:type,reason:'assets'});
      return false;
    }return L.bridge.native.dispatch(key,type,data);},
    action:function(name){
      var reason=blocked();
      if(reason){log.debug('API_COMMAND_BLOCKED',{command:'action',reason:reason});return false;}
      var args=Array.prototype.slice.call(arguments,1);if(L.adapter.actions.list().includes(name)){var command=L.adapter.actions.translate(name,args);return L.bridge.native.call.apply(null,[command.nativeName].concat(command.args));}return L.bridge.interfaces.call.apply(null,[name].concat(args));},
    presented:function(ids){return L.bridge.story.presented(ids);},
    detach:function(){L.bridge.native.restore();},
    snapshot:function(){L.bridge.game.refresh();return L.buffer.game.read('normalized');},
    catalogs:function(){return L.buffer.game.read('catalogs');},
    pending:function(){return L.buffer.story.pending();},
    story:Object.freeze({read:L.bridge.story.read,complete:command('story.complete',L.bridge.story.complete),presentation:L.bridge.story.presentation}),
    actions:Object.freeze({inspect:command('actions.inspect',L.bridge.actions.inspect),flags:L.bridge.actions.flags,state:L.bridge.actions.state,read:function(){install();return L.bridge.actions.read();},select:command('actions.select',L.bridge.actions.select),confirm:command('actions.confirm',L.bridge.actions.confirm),execute:command('actions.execute',L.bridge.actions.execute)}),
    viewport:function(value){return value?L.buffer.ui.write('viewport',value):L.buffer.ui.read('viewport');},
    exchange:function(data){return L.buffer.presentation.write('active',data);},
    resources:Object.freeze({plan:L.adapter.images.plan,reselect:L.adapter.images.reselect,backgroundImage:L.adapter.images.backgroundImage,withResolved:L.adapter.images.withResolved,resolve:L.assets.resolve,background:L.assets.background,backgroundDegraded:L.assets.backgroundDegraded,encounter:L.bridge.resources.encounter,variant:function(){return L.adapter.images.variant.apply(L.adapter.images,arguments);},art:function(){return L.adapter.images.art.apply(L.adapter.images,arguments);}}),
    timing:Object.freeze({subscribe:function(fn){return LUNAR.bridge.pause.subscribe(fn);},ui:function(fn){return LUNAR.bridge.pause.ui(fn);},acquire:function(owner){LUNAR.bridge.pause.acquire(owner);},release:function(owner){LUNAR.bridge.pause.release(owner);},active:function(){return LUNAR.bridge.pause.active();},mount:function(){LUNAR.bridge.pause.mount();}}),
    // Native-symbol compatibility is a translation adapter, not a native object.
    port:Object.freeze({read:L.bridge.port.read,write:L.bridge.port.write,invoke:L.bridge.port.invoke,route:L.bridge.port.route}),
    storage:Object.freeze({getItem:function(key){return localStorage.getItem(key);},setItem:function(key,value){localStorage.setItem(key,value);},removeItem:function(key){localStorage.removeItem(key);}}),
    resetStorage:command('saves.resetStorage',L.bridge.saves.resetStorage),
    nativeAlert:function(message){return (window._stgNativeAlert||window.alert)(message);}
  });
})();
