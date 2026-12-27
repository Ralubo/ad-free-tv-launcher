'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, read, sandbox } = require('./helpers.js');

const load = (language, search = '') => sandbox(['src/js/text.js'], { navigator: { language }, location: { search } }).Launcher;

test('Language follows the system, English is the fallback', () => {
  assert.strictEqual(load('de-DE').language, 'de');
  assert.strictEqual(load('en-GB').language, 'en');
  assert.strictEqual(load('fr').language, 'en');
  assert.strictEqual(load(undefined).language, 'en');
  assert.strictEqual(load('en', '?lang=de').language, 'de');
});

test('Every language has the same texts and placeholders', () => {
  const { languages } = load('en');
  const shape = (table) => Object.keys(table).sort().map((key) => `${key} ${Array.isArray(table[key]) ? table[key].length : (table[key].match(/%/g) || []).length}`);
  Object.values(languages).forEach((table) => assert.deepStrictEqual(shape(table), shape(languages.en)));
});

test('Every text used in the code exists and every text is used', () => {
  const files = fs.readdirSync(path.join(ROOT, 'src/js')).filter((name) => name !== 'text.js').map((name) => `src/js/${name}`)
    .concat(['platforms/browser/platform.js', 'platforms/tizen-legacy/platform.js', 'platforms/android-tv/platform.js']);
  const used = new Set(files.flatMap((file) => [...read(file).matchAll(/\b(?:L|Launcher)\.text\.(\w+)/g)].map((match) => match[1])));
  assert.deepStrictEqual([...used].sort(), Object.keys(load('en').languages.en).sort());
});

test('Placeholders are filled in order', () => {
  assert.strictEqual(load('en').fill('% cannot be opened (%).', '100%', 404), '100% cannot be opened (404).');
});
