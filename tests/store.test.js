'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { sandbox } = require('./helpers.js');

function setup(saved, apps = [['x1.Netflix', 'Netflix'], ['x2.DAZN', 'DAZN']], tiles = ['netflix', 'dazn']) {
  const memory = { 'launcher.v1': saved };
  const { Launcher } = sandbox(['src/js/util.js', 'src/js/catalog.js', 'src/js/store.js'], {
    localStorage: { getItem: (key) => memory[key] ?? null, setItem: (key, value) => { memory[key] = value; } }, setTimeout, clearTimeout
  });
  Launcher.platform = { appIds: { netflix: ['x1.Netflix'] } };
  Launcher.local = { tiles, backgrounds: [] };
  Launcher.store.load();
  Launcher.store.setApps(apps.map(([id, name]) => ({ id, name, icon: null })));
  return { store: Launcher.store, saved: () => JSON.parse(memory['launcher.v1']) };
}
const names = (store) => Array.from(store.visibleTiles(), (tile) => tile.name).join();

test('Nicht installierte Apps sind ausgeblendet', () => {
  assert.strictEqual(names(setup().store), 'PS5,PS4,Netflix,Live TV');
});

test('Kaputte oder fremde gespeicherte Daten führen zum Standard', () => {
  for (const bad of ['{kaputt', 'null', '[]', '{"tiles":5}']) { assert.strictEqual(names(setup(bad).store), 'PS5,PS4,Netflix,Live TV', bad); }
});

test('Neue Katalogkacheln kommen bei alten Einstellungen hinten dazu', () => {
  assert.strictEqual(names(setup('{"tiles":[{"key":"tv"},{"key":"netflix","name":"Filme"},{"key":"gibtsnicht"}]}').store), 'Live TV,Filme,PS5,PS4');
});

test('Verschieben, umbenennen, ausblenden, speichern', () => {
  const { store, saved } = setup();
  store.move('netflix', -2);
  store.rename('netflix', '  Meine   Filme ');
  store.show('ps4', false);
  assert.strictEqual(names(store), 'Meine Filme,PS5,Live TV');
  assert.strictEqual(saved().tiles[0].name, 'Meine Filme');
  store.rename('netflix', ' ');
  assert.strictEqual(names(store), 'Netflix,PS5,Live TV');
  store.reset();
  assert.strictEqual(names(store), 'PS5,PS4,Netflix,Live TV');
});

test('Apps und HDMI-Quellen hinzufügen und entfernen', () => {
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

test('Ohne lokale Logos wird kein Logo angefordert', () => {
  assert.ok(setup(undefined, undefined, []).store.tiles().every((tile) => tile.art === null));
});
