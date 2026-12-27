/* Einstellungen und Kacheln. Gespeichert wird nur, was vom Standard abweichen kann. */
(function (L) {
  'use strict';

  var KEY = 'launcher.v1';
  var SIZES = [
    { key: 'klein', name: 'Klein', w: 192, h: 108 },
    { key: 'mittel', name: 'Mittel', w: 224, h: 126 },
    { key: 'gross', name: 'Groß', w: 256, h: 144 }
  ];
  var state = null;
  var apps = [];

  function known(key) {
    return L.find(L.catalog, function (entry) { return entry.key === key; });
  }

  function defaults() {
    return {
      tiles: L.catalog.map(function (entry) { return { key: entry.key }; }),
      background: 'bergsee', transparency: 40, size: 'gross', clock: true, logos: 'tv'
    };
  }

  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (err) { L.toast('Die Einstellung konnte nicht gespeichert werden.'); }
  }

  function load() {
    var base = defaults();
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem(KEY)); } catch (err) { saved = null; }
    state = base;
    if (!saved || !Array.isArray(saved.tiles)) { return; }
    Object.keys(base).forEach(function (name) {
      if (typeof saved[name] === typeof base[name]) { state[name] = saved[name]; }
    });
    state.tiles = saved.tiles.filter(function (tile) { return tile && tile.key && (tile.kind || known(tile.key)); });
    // Kacheln, die eine neue Version mitbringt, hinten anfügen
    defaults().tiles.forEach(function (tile) {
      if (indexOfKey(tile.key) < 0) { state.tiles.push(tile); }
    });
  }

  function indexOfKey(key) {
    return state.tiles.map(function (tile) { return tile.key; }).indexOf(key);
  }

  function installed(entry) {
    var i, app;
    var ids = L.platform.appIds[entry.key] || [];
    for (i = 0; i < ids.length; i += 1) {
      app = byId(ids[i]);
      if (app) { return app; }
    }
    return entry.match ? L.find(apps, function (item) { return entry.match.test(item.name); }) : null;
  }

  function byId(id) {
    return L.find(apps, function (app) { return app.id === id; });
  }

  // Führt Katalog, gespeicherte Änderungen und installierte Apps zu einer Kachel zusammen
  function resolve(tile) {
    var entry = known(tile.key) || tile;
    var kind = entry.kind;
    var app = kind !== 'app' ? null : (tile.appId ? byId(tile.appId) : installed(entry));
    var extra = !entry.art && kind === 'app' ? L.find(L.extraArt, function (item) { return item.match.test(tile.baseName || ''); }) : null;
    var art = entry.art || (extra && extra.art);
    var available = kind !== 'app' || !!app;
    var port = tile.port || entry.port;
    var defaultName = known(tile.key) ? entry.name : (kind === 'hdmi' ? 'HDMI ' + port : tile.baseName);
    return {
      key: tile.key, kind: kind, app: app, available: available,
      name: tile.name || defaultName,
      port: port,
      art: art && L.local.tiles.indexOf(art) >= 0 ? art : null,
      visible: tile.show === undefined ? available : tile.show,
      removable: !known(tile.key)
    };
  }

  function change(edit) {
    edit();
    save();
    if (L.home) { L.home.render(); }
  }

  function tileOf(key) { return state.tiles[indexOfKey(key)]; }

  L.store = {
    sizes: SIZES,
    load: load,
    get: function (name) { return state[name]; },
    set: function (name, value) { change(function () { state[name] = value; }); },
    size: function () { return L.find(SIZES, function (size) { return size.key === state.size; }) || SIZES[2]; },
    setApps: function (list) { apps = list; },
    apps: function () { return apps; },
    tiles: function () { return state.tiles.map(resolve); },
    visibleTiles: function () { return state.tiles.map(resolve).filter(function (tile) { return tile.visible; }); },
    tile: function (key) { return indexOfKey(key) < 0 ? null : resolve(tileOf(key)); },

    move: function (key, step) {
      var from = indexOfKey(key);
      var to = L.clamp(from + step, 0, state.tiles.length - 1);
      if (from !== to) { change(function () { state.tiles.splice(to, 0, state.tiles.splice(from, 1)[0]); }); }
      return to;
    },
    show: function (key, on) { change(function () { tileOf(key).show = on; }); },
    rename: function (key, name) {
      change(function () {
        name = name.replace(/\s+/g, ' ').trim().slice(0, 40);
        if (name) { tileOf(key).name = name; } else { delete tileOf(key).name; }
      });
    },
    setPort: function (key, port) { change(function () { tileOf(key).port = port; }); },
    remove: function (key) { change(function () { state.tiles.splice(indexOfKey(key), 1); }); },

    // Apps, für die es noch keine Kachel gibt
    addableApps: function () {
      var used = state.tiles.map(resolve).map(function (tile) { return tile.app && tile.app.id; });
      return apps.filter(function (app) { return app.listed !== false && used.indexOf(app.id) < 0; }).sort(function (a, b) {
        return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1;
      });
    },
    addApp: function (app) {
      change(function () { state.tiles.push({ key: 'app:' + app.id, kind: 'app', appId: app.id, baseName: app.name }); });
    },
    addHdmi: function (port) {
      var number = 1;
      while (indexOfKey('hdmi:' + number) >= 0) { number += 1; }
      change(function () { state.tiles.push({ key: 'hdmi:' + number, kind: 'hdmi', port: port }); });
      return 'hdmi:' + number;
    },
    reset: function () { change(function () { state = defaults(); }); }
  };
}(window.Launcher));
