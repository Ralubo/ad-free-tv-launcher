/* Tizen 2.3 uses WebKit 538: ES5 only, old CSS prefixes, no grid. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, read } = require('./helpers.js');

const files = fs.readdirSync(path.join(ROOT, 'src/js')).map((name) => `src/js/${name}`)
  .concat(['platforms/tizen-legacy/platform.js', 'platforms/android-tv/platform.js', 'tools/probe-app/main.js']);
const modern = /=>|`|\b(let|const|class|async|await|Promise|fetch|Symbol|Map|Set)\b(?!['\w-])|\.(includes|find|findIndex|startsWith|endsWith|padStart|closest|append|remove|replaceWith|from|assign|values|entries)\(/;

files.forEach((file) => test(`ES5: ${file}`, () => {
  const code = read(file).replace(/\/\*[\s\S]*?\*\/|\/\/ .*$/gm, '').replace(/'(?:[^'\\\n]|\\.)*'/g, "''")
    .replace(/\bL(auncher)?\.(find|wallpaper\.find|wallpaper\.remove|store\.remove)\(/g, 'own(').replace(/classList\.remove\(/g, 'own(');
  assert.deepStrictEqual(code.split('\n').filter((line) => modern.test(line)), []);
}));

const css = read('src/css/style.css').replace(/\/\*[\s\S]*?\*\//g, '');

test('CSS avoids features missing in WebKit 538', () => {
  assert.doesNotMatch(css, /display:\s*grid|\bgap:|var\(|\binset:|backdrop-filter|woff2/);
});

test('CSS prefixes are complete', () => {
  for (const prop of ['transform', 'transition', 'border-radius', 'box-shadow', 'align-items', 'justify-content']) {
    const plain = css.match(new RegExp(`[^-]\\b${prop}:`, 'g')) || [];
    const prefixed = css.match(new RegExp(`-webkit-${prop}:`, 'g')) || [];
    assert.strictEqual(prefixed.length, plain.length, prop);
  }
});

test('Only transform and opacity are animated', () => {
  const props = (css.match(/[^-]transition:[^;]+/g) || []).flatMap((rule) => rule.split('transition:')[1].split(',').map((part) => part.trim().split(' ')[0]));
  assert.ok(props.length > 0);
  assert.deepStrictEqual(props.filter((prop) => !['transform', 'opacity'].includes(prop)), []);
});
