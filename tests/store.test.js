'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { sandbox } = require('./helpers.js');

function setup(saved, apps = [['x1.Netflix', 'Netflix'], ['x2.DAZN', 'DAZN']], tiles = ['netflix', 'dazn']) {
  const memory = { 'launcher.v1': saved };
  const { Launcher } = sandbox(['src/js/util.js', 'src/js/text.js', 'src/js/catalog.js', 'src/js/store.js'], {
    localStorage: { getItem: (key) => memory[key] ?? null, setItem: (key, value) => { memory[key] = value; } }, setTimeout, clearTimeout
  });
  Launcher.platform = { appIds: { netflix: ['x1.Netflix'] } };
  Launcher.local = { tiles, backgrounds: [] };
  Launcher.store.load();
  Launcher.store.setApps(apps.map(([id, name]) => ({ id, name, icon: null })));
  return { store: Launcher.store, saved: () => JSON.parse(memory['launcher.v1']) };
}
const names = (store) => Array.from(store.visibleTiles(), (tile) => tile.name).join();

test('Apps that are not installed are hidden', () => {
  assert.strictEqual(names(setup().store), 'PS5,PS4,Netflix,Live TV');
});

test('Broken or foreign saved data falls back to the defaults', () => {
  for (const bad of ['{broken', 'null', '[]', '{"tiles":5}']) { assert.strictEqual(names(setup(bad).store), 'PS5,PS4,Netflix,Live TV', bad); }
});

test('New catalog tiles are appended to older settings', () => {
  assert.strictEqual(names(setup('{"tiles":[{"key":"tv"},{"key":"netflix","name":"Movies"},{"key":"unknown"}]}').store), 'Live TV,Movies,PS5,PS4');
});

test('Move, rename, hide, save', () => {
  const { store, saved } = setup();
  store.move('netflix', -2);
  store.rename('netflix', '  My   movies ');
  store.show('ps4', false);
  assert.strictEqual(names(store), 'My movies,PS5,Live TV');
  assert.strictEqual(saved().tiles[0].name, 'My movies');
  store.rename('netflix', ' ');
  assert.strictEqual(names(store), 'Netflix,PS5,Live TV');
  store.reset();
  assert.strictEqual(names(store), 'PS5,PS4,Netflix,Live TV');
});

test('Add and remove apps and HDMI sources', () => {
  const { store } = setup();
  assert.strictEqual(store.addableApps().map((app) => app.name).join(), 'DAZN');
  store.addApp(store.addableApps()[0]);
  const key = store.addHdmi(3);
  assert.strictEqual(names(store), 'PS5,PS4,Netflix,Live TV,DAZN,HDMI 3');
  assert.strictEqual(store.tile('app:x2.DAZN').art, 'dazn');
  store.remove(key);
  assert.strictEqual(store.addableApps().length, 0);
  assert.strictEqual(store.tile(key), null);
});

test('No logo is requested without local logos', () => {
  assert.ok(setup(undefined, undefined, []).store.tiles().every((tile) => tile.art === null));
});

test('Settings saved before 0.3.0 keep their values', () => {
  const { store } = setup('{"tiles":[{"key":"tv"}],"background":"ozean","size":"mittel","logos":"eigen","transparency":70}');
  assert.deepStrictEqual(['background', 'size', 'logos', 'transparency'].map((name) => store.get(name)), ['ocean', 'medium', 'bundled', 70]);
  assert.strictEqual(store.size().w, 224);
});
