'use strict';
const test = require('node:test');
const assert = require('node:assert');
const crypto = require('node:crypto');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { build, platforms, ROOT } = require('../tools/build.js');

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-build-test-'));
test.after(() => fs.rmSync(temp, { recursive: true, force: true }));

function hashes(dir) {
  return fs.readdirSync(dir, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map((entry) => {
    const file = path.join(entry.parentPath, entry.name);
    return `${path.relative(dir, file)} ${crypto.createHash('sha256').update(fs.readFileSync(file)).digest('hex')}`;
  }).sort();
}

platforms().forEach((platform) => test(`Build ${platform}: wiederholbar, vollständig, ohne Logos`, () => {
  const a = path.join(temp, `${platform}-a`);
  build(platform, { public: true, out: a });
  const b = path.join(temp, `${platform}-b`);
  build(platform, { public: true, out: b });
  assert.deepStrictEqual(hashes(a), hashes(b));
  assert.ok(!fs.existsSync(path.join(a, 'img', 'tiles')));
  const html = fs.readFileSync(path.join(a, 'index.html'), 'utf8');
  for (const [, file] of html.matchAll(/(?:src|href)="([^"#]+)"/g)) { assert.ok(fs.existsSync(path.join(a, file)), file); }
}));

test('Versionsnummer landet im Paket', () => {
  const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  build('tizen-legacy', { public: true, out: path.join(temp, 'v') });
  assert.ok(fs.readFileSync(path.join(temp, 'v', 'config.xml'), 'utf8').includes(` version="${version}"`));
  assert.ok(fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8').includes(`## [${version}]`), 'CHANGELOG.md nennt die Version nicht');
});

test('Unbekannte Plattform wird abgelehnt', () => {
  assert.throws(() => build('../src'), /Unbekannte Plattform/);
});
