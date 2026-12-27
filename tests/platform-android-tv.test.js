/* Checks the platform code against an imitated bridge. Does not replace a test on a real device. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { read, sandbox } = require('./helpers.js');

function setup(apps, autoStart = 'on') {
  const calls = [];
  const memory = {};
  const box = sandbox(['src/js/util.js', 'src/js/text.js', 'src/js/catalog.js', 'platforms/android-tv/platform.js', 'src/js/store.js'], {
    localStorage: { getItem: (key) => memory[key] ?? null, setItem: (key, value) => { memory[key] = value; } }, setTimeout, clearTimeout,
    document: { createEvent: () => ({ initEvent(type) { this.type = type; } }), dispatchEvent: (event) => calls.push(`${event.type} ${event.keyCode}`) },
    AndroidTv: { getApps: () => apps, launch: (id) => { calls.push(`launch ${id}`); return id !== 'broken'; }, exit: () => calls.push('exit'),
      getAutoStart: () => autoStart, setAutoStart: (on) => { autoStart = on ? 'on' : 'off'; } }
  });
  box.Launcher.local = { tiles: [], backgrounds: [] };
  box.Launcher.store.load();
  box.Launcher.platform.getApps((list) => box.Launcher.store.setApps(list));
  return { tv: box.Launcher.platform, store: box.Launcher.store, catalog: box.Launcher.catalog, calls };
}

test('Tiles: by ID or name, no inputs', () => {
  const { store } = setup(JSON.stringify([{ id: 'com.netflix.ninja', name: 'N' }, { id: 'any.id', name: 'Paramount+' }, { id: 'other', name: 'Other' }]));
  assert.deepStrictEqual(Array.from(store.visibleTiles(), (tile) => tile.name), ['Netflix', 'Paramount+']);
  assert.ok(store.tiles().every((tile) => tile.kind === 'app'));
  assert.deepStrictEqual(Array.from(store.addableApps(), (app) => app.id), ['other']);
});

test('Default tiles and app IDs exist in the catalog', () => {
  const { tv, catalog } = setup('[]');
  const keys = Array.from(catalog, (entry) => entry.key);
  assert.deepStrictEqual(Array.from(tv.tiles).concat(Object.keys(tv.appIds)).filter((key) => !keys.includes(key)), []);
});

test('Launch, Back, exit, broken app list', () => {
  const { tv, calls } = setup('{broken');
  const results = [];
  tv.launchApp({ id: 'a', name: 'A' }, (error) => results.push(error));
  tv.launchApp({ id: 'broken', name: 'B' }, (error) => results.push(error));
  tv.back();
  tv.exit();
  assert.deepStrictEqual(calls, ['launch a', 'launch broken', 'keydown 27', 'exit']);
  assert.strictEqual(results[0], null);
  assert.match(results[1], /B/);
});

test('Opening automatically can be switched where the system allows it', () => {
  const { autoStart } = setup('[]').tv;
  assert.strictEqual(autoStart.get(), true);
  autoStart.set(false);
  assert.strictEqual(autoStart.get(), false);
  assert.strictEqual(setup('[]', '').tv.autoStart, null);
});

test('The app has no access to the internet and does not register as home screen', () => {
  const manifest = read('platforms/android-tv/AndroidManifest.xml');
  assert.deepStrictEqual([...manifest.matchAll(/uses-permission android:name="android\.permission\.(\w+)"/g)].map((match) => match[1]), ['RECEIVE_BOOT_COMPLETED', 'FOREGROUND_SERVICE']);
  assert.doesNotMatch(manifest, /category\.HOME/);
});
