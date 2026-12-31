/* Development Mode lasts for the current game document, across run changes.
   Native commands still decide whether a play was accepted. */
(function () {
  'use strict';
  var L = window.LUNAR, listeners = new Set();
  var enabled = false, installed = false, undo = [], active = null, play = null;
  var renew, dealing = false, ending = false, refillSerial = 0;
  var HP = 5000, ENERGY = 100;
  // Map POWER is a run field. Combat energy is independent.
  function maxPower() { return window.STG_BATTERY && window.STG_BATTERY.max; }
  var log = L.logger.scope('LUNAR.development');

  // STG swaps the ally's pool onto the player object. While she is in,
  // delegate damage, card effects, draws and conditions back to STG. The
  // run/save boundaries and the separate energy property stay installed.
  var boundaries = new Set(['stgGalIntent','stgNewGame','stgSerializeRun','stgDeserializeRun']);
  function wrap(owner, name, run) {
    var original = owner[name];
    if (typeof original !== 'function') return;
    function wrapped() {
      var proxy = active && active.game._allyIn;
      return enabled && (!proxy || boundaries.has(name)) ? run(original, arguments) : original.apply(this, arguments);
    }
    Object.assign(wrapped, original);
    owner[name] = wrapped;
    undo.push(function () { if (owner[name] === wrapped) owner[name] = original; });
  }

  // Save the ordinary projection, never the test balances. A new run started
  // under Development Mode has no prior player snapshot.
  var loading = false, rebuilding = false;
  var funds = ['grace', 'chaos', 'data'], RESERVE = 500;
  function has(g, id) { return (g.ownedBoons || []).indexOf(id) >= 0; }
  function alignment(p) {
    return p.alignLock === 'grace' || p.alignLock === 'chaos' ? p.alignLock : null;
  }
  function allowed(p, key) {
    return key === 'data' || !alignment(p) || alignment(p) === key;
  }
  function isCondition(card) { return card && (card.type === 'curse' || card.curseKey); }
  function snapshot(g) {
    var p = g.player, levels = new Map(), conditions = [];
    (g.masterDeck || []).forEach(function (c, i) {
      if (isCondition(c)) conditions.push({at:i, card:Object.assign({}, c)});
      else if (c && typeof c.curseLevel === 'number') levels.set(c.id, c.curseLevel);
    });
    var beta = g._allyIn && g._allyIn.beta || p;
    return {hp:beta.hp, max:beta.maxHp, energy:g.energy, bonus:g.bonusEnergy || 0,
      grace:p.grace || 0, chaos:p.chaos || 0, data:p.data || 0, lock:alignment(p),
      battery:gamePower(g), levels:levels, conditions:conditions};
  }
  function gamePower(g) {
    return Number.isFinite(g.battery) ? g.battery : maxPower();
  }
  function restoreDeck(a) {
    var base = a.base;
    // Preserve legitimate deck edits. Only restore the original conditions
    // and per-instance Worship levels, not a second copy of the whole run.
    var deck = (a.game.masterDeck || []).filter(function (c) { return !isCondition(c); }).map(function (c) {
      if (!c || (c.subtype !== 'Worship' && typeof c.curseLevel !== 'number')) return c;
      return Object.assign({}, c, {curseLevel:base && base.levels.get(c.id) || 0});
    });
    if (base) base.conditions.forEach(function (row) {
      deck.splice(row.at, 0, Object.assign({}, row.card));
    });
    return deck;
  }
  function bonuses(g) {
    // These three STG effects are arithmetic only. Never replay acquisition,
    // card grants, one-shot healing or other effects against the live run.
    var stats = {player:{hp:0, maxHp:0}, energy:0, bonusEnergy:0};
    (window.STG_BOONS || []).forEach(function (b) {
      if (['max_hp','max_hp_2','energy'].includes(b.id) && has(g, b.id)) b.effect(stats);
    });
    return {hp:stats.player.maxHp, energy:stats.bonusEnergy};
  }
  function normal(a) {
    var g = a.game, base = a.base, side = alignment(a.player);
    var character = (window.STG_CHARACTERS || []).find(function (c) { return c.id === window._stgSelectedCharId; });
    var bonus = bonuses(g), data = base ? base.data : 20;
    var casing = has(g, 'resilient_casing') ? data : 0;
    var max = (character && character.startHp || 50) + bonus.hp + casing;
    var recompute = !base || bonus.hp > 0 || has(g, 'resilient_casing');
    // STG also writes encounter-only energy into bonusEnergy on combat entry.
    // Only carry the original save and newly owned permanent upgrades back.
    var energyBonus = Math.max(base ? base.bonus : 0, bonus.energy);
    var energy = base && Number.isFinite(base.energy) ? base.energy + energyBonus - base.bonus : 3 + energyBonus;
    var unchanged = base && base.lock === side;
    return {player:{hp:recompute ? max : base.hp, maxHp:recompute ? max : base.max,
      grace:unchanged ? base.grace : side === 'chaos' ? 0 : side ? 20 : 10,
      chaos:unchanged ? base.chaos : side === 'grace' ? 0 : side ? 20 : 10, data:data},
      ...(a.power ? {battery:base ? base.battery : maxPower()} : {}),
      energy:energy, bonusEnergy:energyBonus, _rcApplied:casing,
      _dataCapBonus:g._dataCapBonus || (has(g, 'upgraded_storage') ? 20 : 0)};
  }

  function restore(obj, key, value) {
    Object.defineProperty(obj, key, {configurable:true, enumerable:true, writable:true, value:value});
  }
  function release() {
    if (!active) return;
    var a = active, values = normal(a), p = values.player, persisted = window.STG_PERSIST;
    active = null;
    if (a.game._gillyHpFloor === Math.ceil(a.player.hp / 4)) {
      a.game._playerDmgFloor = a.game._gillyHpFloor = Math.max(1, Math.ceil(p.hp / 4));
    }
    // Disabling the mode mid-swap must leave the live ally untouched.
    // STG later restores Beta from the parked pair, not from g.player.
    var parked = a.game._allyIn && a.game._allyIn.beta;
    if (parked) { parked.hp = p.hp; parked.maxHp = p.maxHp; }
    Object.keys(p).forEach(function (key) {
      if (persisted && Object.hasOwn(persisted, key)) persisted[key] = p[key];
      restore(a.player, key, parked ? a.player[key] : p[key]);
    });
    restore(a.game, 'energy', values.energy);
    if (a.power) restore(a.game, 'battery', parked ? a.game.battery : values.battery);
    a.game.bonusEnergy = values.bonusEnergy;
    a.game._rcApplied = values._rcApplied;
    a.game._dataCapBonus = values._dataCapBonus;
    if (a.game.masterDeck) a.game.masterDeck = restoreDeck(a);
    log.debug('DEV_RUN_RELEASED', {basis:a.base?'normal':'defaults', lock:alignment(a.player)});
  }

  // Let STG see the actual debit during the transaction, including its return
  // delta, callbacks and spending statistics. Refills themselves are not gains.
  function replenish() {
    if (!enabled || !active) return;
    var a = active;
    a.pending = false;
    var changed = [];
    funds.forEach(function (key) {
      var target = allowed(a.player,key) ? RESERVE : 0;
      if (a.balance[key] !== target) changed.push(key);
      a.balance[key] = target;
    });
    if (changed.length) log.debug('DEV_RESERVES_RESTORED',{resources:changed, lock:alignment(a.player)});
    if (has(a.game,'resilient_casing')) a.game._rcApplied = RESERVE;
    if (typeof window.stgRefreshAlignmentBars === 'function') window.stgRefreshAlignmentBars();
  }
  function schedule(a) {
    if (a.pending) return;
    a.pending = true;
    queueMicrotask(function () {
      if (active === a && a.pending) L.bridge.interfaces.call('development.replenish');
    });
  }
  function transact(original, args) {
    var a = active;
    if (!a) return original.apply(window, args);
    a.depth++;
    try { return original.apply(window, args); }
    finally {
      if (--a.depth === 0 && a === active && a.pending) L.bridge.interfaces.call('development.replenish');
    }
  }
  function report(a, key, delta, locked) {
    if (enabled && active === a && a.game === window._STG && !a.absorbing && L.bridge.updates) {
      L.bridge.updates.lockedChange(a.game, key, delta, locked);
    }
  }
  function bind(game, fresh, reason) {
    var p = game && game.player;
    if (active && active.game === game && active.player === p) return;
    var previous = active;
    var carried = rebuilding && previous;
    release();
    if (!p) return;
    var a = active = {game:game, player:p, balance:{}, depth:0,
      base:carried ? previous.base : fresh ? null : snapshot(game)};
    // STG sets _allyIn before writing the ally's HP and clears it after
    // writing Beta's parked HP. Keep those writes live for stgAllyRestore.
    var unlocked = game._allyIn ? {hp:p.hp,maxHp:p.maxHp,data:p.data,grace:p.grace,chaos:p.chaos,battery:game.battery} : null;
    function proxyFields() {
      if (!unlocked) {
        var values = normal(a);
        unlocked = Object.assign({battery:values.battery},values.player);
      }
      return unlocked;
    }
    function property(obj, key, read, write) {
      Object.defineProperty(obj, key, {configurable:true, enumerable:true,
        get:function () { return game._allyIn && key !== 'energy' ? proxyFields()[key] : read(); },
        set:function (value) {
          if (game._allyIn && key !== 'energy') proxyFields()[key] = value;
          else if (write) write(value);
        }});
    }
    funds.forEach(function (key) {
      a.balance[key] = allowed(p,key) ? RESERVE : 0;
      property(p, key, function () { return allowed(p,key) ? a.balance[key] : 0; }, function (value) {
        if (allowed(p,key)) report(a,key,value-a.balance[key],RESERVE);
        a.balance[key] = value;
        schedule(a);
      });
    });
    a.hpBonus = bonuses(game).hp;
    function health() {
      return HP + a.hpBonus
        + (has(game,'resilient_casing') ? RESERVE : 0);
    }
    property(p, 'maxHp', health);
    property(p, 'hp', health, function (value) { report(a,'health',value-health(),health()); });
    property(game, 'energy', function () { return ENERGY; });
    a.power = Number.isFinite(maxPower());
    if (a.power) property(game, 'battery', maxPower, function (value) { report(a,'power',value-maxPower(),maxPower()); });
    if (has(game,'resilient_casing')) game._rcApplied = RESERVE;
    if (!game._allyIn && game._exhaustSelect) { game._exhaustSelect = false; game._exhaustThenDraw = 0; }
    log.info('DEV_RUN_BOUND',{reason:carried?'combat':fresh?'new':reason||'attach',
      basis:a.base?'normal':'defaults', lock:alignment(p), hpBonus:a.hpBonus, powerLocked:a.power});
  }
  function watchRun() {
    var descriptor = Object.getOwnPropertyDescriptor(window, '_STG');
    var game = window._STG, previewDepth = 0;
    // 0.3000 temporarily replaces _STG while calculating a gallery intent.
    // Its finally restores the live run. Neither assignment starts a new run
    // or should replace the normal save snapshot held by Development Mode.
    wrap(window, 'stgGalIntent', function (original, args) {
      previewDepth++;
      try { return original.apply(window, args); } finally { previewDepth--; }
    });
    function set(next) {
      game = next;
      if (previewDepth) return;
      if (loading) release();
      else bind(game, true);
    }
    Object.defineProperty(window, '_STG', {configurable:true, enumerable:true,
      get:function () { return game; }, set:set});
    undo.push(function () {
      release();
      if (!descriptor && game === undefined) delete window._STG;
      else restore(window, '_STG', game);
    });
    bind(game, false);
  }
  function serialize(original, args) {
    var snap = original.apply(window, args);
    if (active && snap && snap.state && snap.state.player) {
      var values = normal(active);
      values.player = Object.assign({}, snap.state.player, values.player);
      if (snap.state.masterDeck) values.masterDeck = restoreDeck(active);
      Object.assign(snap.state, values);
      log.debug('DEV_SAVE_PROJECTED',{basis:active.base?'normal':'defaults',lock:alignment(active.player),
        hpBonus:active.hpBonus, casing:!!values._rcApplied, energyBonus:values.bonusEnergy,
        powerProjected:active.power});
    }
    return snap;
  }
  function deserialize(original, args) {
    // STG assigns nested run fields by reference. Keep the caller's slot
    // independent of later purchases, card edits and statistics.
    var payload = args[0], state = payload && payload.state;
    if (state) args[0] = L.adapter.data.clone(payload);
    var ok;
    loading = true;
    try { ok = original.apply(window, args); } finally { loading = false; }
    if (ok && window._STG.player) {
      var g = window._STG;
      g.bonusEnergy = state && state.bonusEnergy || bonuses(g).energy;
      var energy = state && state.energy;
      if (!Number.isFinite(energy)) energy = payload.synodicEnergy;
      g.energy = Number.isFinite(energy) ? energy : 3 + g.bonusEnergy;
      bind(g, false, 'load');
    }
    return ok;
  }

  function available(g) {
    return g && g.enemy && g.playerTurn && !g.over && Array.isArray(g.hand) &&
      Array.isArray(g.deck) && Array.isArray(g.discard) && Array.isArray(g.exhaust);
  }
  function draw(original, args) {
    var g = window._STG, count = args[0];
    if (!g || !Array.isArray(g.exhaust) || !Number.isInteger(count)) return original.apply(window, args);
    var effect = play && play.resolving;
    if (effect) play.nativeDraw = true;
    // Draw through the engine, mixing both recyclable piles only when needed.
    // Never recover a purged card, broken tool or active power from masterDeck.
    for (var i = 0; i < count && g.hand.length < (window.STG_MAX_HAND || 10); i++) {
      if (!g.deck.length && g.exhaust.length) {
        log.debug('DEV_RECYCLE',{discard:g.discard.length, exhaust:g.exhaust.length});
        g.discard = g.discard.concat(g.exhaust);
        g.exhaust = [];
      }
      if (!g.deck.length && !g.discard.length) {
        // The played card may enter discard/exhaust only after its own draw.
        if (effect) play.pending += count - i;
        break;
      }
      var before = g.hand.length;
      original.call(window, 1);
      if (before === g.hand.length) break;
      renew(g.hand[before]);
    }
  }
  function refill(g, amount) {
    if (!amount || !available(g) || g._allyIn || dealing || ending) return;
    dealing = true;
    var before = g.hand.length, empty = !before;
    try {
      window.stgDraw(amount);
      if (empty && g.hand.length) refillSerial++;
      // A dry hand can be retried by every render. Report only an actual deal.
      if (g.hand.length > before) log.debug('DEV_HAND_REFILLED',
        {turn:g.turn,empty:empty,requested:amount,drawn:g.hand.length-before,batch:refillSerial});
    } finally { dealing = false; }
  }
  function resolve(original, args) {
    var card = args[0], turn = play;
    if (!turn || turn.card !== card) return original.apply(window, args);
    turn.resolving = true;
    turn.empty = !turn.game.hand.length;
    try {
      // These three effects normally consume other hand cards, either directly
      // or by entering a second pick. Keep their native benefit only.
      switch (card.name) {
        case 'Reckless Blast': turn.waived = true; window.stgHitEnemy(card.dmgValue || 30); break;
        case 'Devoted Duty': turn.waived = true; window.stgApplyLove('enemy', 10); break;
        case 'Impulse Drive': turn.waived = true; window.stgDraw(1); break;
        default: original.apply(window, args);
      }
      turn.accepted = true;
    } finally { turn.resolving = false; }
  }
  function settle(turn) {
    if (!turn.accepted || turn.done || window._STG !== turn.game) return;
    turn.done = true;
    var g = turn.game;
    var count = turn.empty || !g.hand.length ? Math.max(0, 5 - g.hand.length) : turn.nativeDraw ? turn.pending : 1;
    refill(g, count);
    log.debug('DEV_PLAY_SETTLED',{turn:g.turn,nativeDraw:!!turn.nativeDraw,requested:count,empty:!g.hand.length,
      sacrificeWaived:!!turn.waived,curseWaived:!!turn.worship});
  }
  function playCard(original, args) {
    var g = window._STG, card = g && g.hand && g.hand[args[0]];
    if (!card || play || !available(g)) return original.apply(window, args);
    var turn = play = {card:card,game:g,pending:0};
    var worship = card.subtype === 'Worship' && typeof card.curseLevel === 'number';
    turn.worship = worship;
    var level = card.curseLevel;
    try {
      // Skip both the roll and the permanent counter increase for this play.
      if (worship) delete card.curseLevel;
      var result = original.apply(window, args);
      settle(turn);
      return result;
    } finally {
      if (worship) card.curseLevel = level;
      play = null;
    }
  }
  function render(original, args) {
    var g = window._STG;
    // Gluttonous Feast sets this after the turn draw and before rendering.
    if (g && g._exhaustSelect && g.player && g.player.gluttonyActive) g._exhaustSelect = false;
    if (play) settle(play);
    else if (available(g) && !g.hand.length) refill(g, 5);
    return original.apply(window, args);
  }
  function rechargeDiff(original, args) {
    var diff = original.apply(window, args);
    if (!active || active.game !== window._STG || !diff || !Array.isArray(diff.lost)) return diff;
    // STG compares max HP with the character's starting HP. Its reset creates
    // a new run, so watchRun immediately reapplies HP, without the old boons.
    // Correct the native preview only. Keep all other losses and the reset.
    var index = diff.lost.findIndex(function (line) { return /^−\d+ Max HP$/.test(line); });
    if (index >= 0) {
      var loss = active.player.maxHp - HP;
      if (loss > 0) diff.lost[index] = '−' + loss + ' Max HP';
      else diff.lost.splice(index, 1);
    }
    return diff;
  }
  function enable() {
    watchRun();
    L.bridge.interfaces.register('development.replenish', replenish);
    undo.push(function () { L.bridge.interfaces.unregister('development.replenish'); });
    ['stgDataMax','stgGraceMax','stgChaosMax'].forEach(function (name) {
      wrap(window, name, function (original, args) {
        return active ? RESERVE : original.apply(window, args);
      });
    });
    // At a locked ceiling STG clips credits to zero before assigning.
    // Report the requested credit once without altering the native return,
    // statistics or the actual amounts used to verify a purchase.
    ['data','grace','chaos'].forEach(function (key) {
      wrap(window, 'stgGrant' + key[0].toUpperCase() + key.slice(1), function (original, args) {
        var a = active, atCap = a && a.player[key] === RESERVE;
        var result = transact(original,args);
        if (atCap && args[0] > 0 && result === 0 && allowed(a.player,key)) report(a,key,args[0],RESERVE);
        return result;
      });
    });
    wrap(window, 'stgHealPlayer', function (original,args) {
      var a = active, amount = Math.max(0,Math.round(args[0] || 0));
      if (!(args[1] && args[1].raw) && window.stgHealAmountForPlayer) amount = window.stgHealAmountForPlayer(amount);
      var result = original.apply(window,args);
      if (a && result === 0 && amount) report(a,'health',amount,a.player.hp);
      return result;
    });
    wrap(window, 'stgAbsorbAlignment', function (original,args) {
      var a = active;
      if (!a) return original.apply(window,args);
      a.absorbing = true;
      try { return transact(original,args); } finally { a.absorbing = false; }
    });
    wrap(window, 'stgUpgradeConfirm', transact);
    wrap(window, 'stgAddOwnedBoon', function (original, args) {
      var result = original.apply(window, args);
      if (active && active.game === args[0]) active.hpBonus = bonuses(active.game).hp;
      return result;
    });
    wrap(window, 'stgNewGame', function (original, args) {
      rebuilding = true;
      try { return original.apply(window, args); } finally { rebuilding = false; }
    });
    wrap(window, 'stgSerializeRun', serialize);
    wrap(window, 'stgDeserializeRun', deserialize);
    wrap(window, 'stgRechargeDiff', rechargeDiff);
    wrap(window, 'stgPlayCard', playCard);
    wrap(window, 'stgResolve', resolve);
    wrap(window, 'stgDraw', draw);
    wrap(window, 'stgRender', render);
    wrap(window, 'stgHitPlayer', function () { return {dmg:0, absorbed:0}; });
    wrap(window, 'stgApplyWorshipCurse', function () {});
    Object.values(window.STG_CURSES || {}).forEach(function (curse) {
      wrap(curse, 'onDraw', function () {});
      wrap(curse, 'onHandEndOfTurn', function () {});
    });
    wrap(window, 'stgEndTurn', function (original, args) {
      ending = true;
      try { return original.apply(window, args); } finally { ending = false; }
    });
  }
  function disable() {
    enabled = false;
    while (undo.length) undo.pop()();
  }
  function set(on) {
    if (on === enabled) return enabled;
    if (on) {
      try { enable(); enabled = true; }
      catch (err) { disable(); log.error('DEV_ENABLE_FAILED',err); throw err; }
    } else disable();
    log.info('DEV_MODE_CHANGED',{enabled:enabled});
    listeners.forEach(function (fn) { fn(enabled); });
    return enabled;
  }
  function subscribe(fn) {
    listeners.add(fn);
    return function () { listeners.delete(fn); };
  }
  function install(onDraw) {
    if (installed || typeof window.stgPlayCard !== 'function') return;
    installed = true;
    renew = onDraw;
    // Build 2001 omits current energy from safe-zone saves. Keep a non-default
    // value outside state so a normal STG load still uses its own turn rules.
    var save = window.stgSerializeRun;
    if (typeof save === 'function') {
      window.stgSerializeRun = function () {
        var result = save.apply(this, arguments), g = window._STG;
        if (!enabled && result && g && Number.isFinite(g.energy) && g.energy !== 3) {
          result.synodicEnergy = g.energy;
        }
        return result;
      };
      Object.assign(window.stgSerializeRun, save);
    }
  }
  L.bridge.development = Object.freeze({install:install, refillSerial:function () {return refillSerial;}, enabled:function () {return enabled;}, set:set, subscribe:subscribe});
})();
