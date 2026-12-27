/* Wächter für die Veröffentlichung: prüft alles, was Git aufnehmen würde.
   Eigene Sperrwörter (Name, Kennungen) stehen lokal in local/blocklist.txt, je Zeile eines. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const { ROOT, read } = require('./helpers.js');

const files = execFileSync('git', ['ls-files', '-co', '--exclude-standard', '-z'], { cwd: ROOT, encoding: 'utf8' })
  .split('\0').filter((file) => file && fs.existsSync(path.join(ROOT, file)));
const binary = /\.(png|jpg|woff)$/;
const texts = files.filter((file) => !binary.test(file) && file !== 'tests/repository.test.js');

test('Keine Schlüssel, Pakete, privaten Ordner oder Referenzprojekte', () => {
  assert.ok(files.length > 20);
  assert.deepStrictEqual(files.filter((file) => /\.(p12|pfx|pem|key|crt|cer|csr|pwd|jks|keystore|wgt|tpk|apk|ipk|zip|t?gz)$|(^|\/)(profiles|device-profile)\.xml$|^(local|private|references|build|dist)\//i.test(file)), []);
});

const patterns = {
  'private Netzwerkadresse': /\b(192\.168\.\d{1,3}\.\d{1,3}|10\.\d{1,3}\.\d{1,3}\.\d{1,3}|172\.(1[6-9]|2\d|3[01])\.\d{1,3}\.\d{1,3})\b/,
  'Hardwareadresse': /\b([0-9a-f]{2}[:-]){5}[0-9a-f]{2}\b/i,
  'Benutzerordner': /[a-z]:[\\/]+users[\\/]|\/home\/[a-z]|\/Users\/[a-z]/i,
  'E-Mail-Adresse': /[\w.+-]+@[\w-]+\.[a-z]{2,}/i,
  'privater Schlüssel': /-----BEGIN [A-Z ]*PRIVATE KEY/,
  'Passwort oder Token': /\b(password|passwort|secret|token|api_?key)\b\s*[:=]\s*['"][^'"]+['"]/i
};
Object.entries(patterns).forEach(([label, pattern]) => test(`Text ohne: ${label}`, () => {
  assert.deepStrictEqual(texts.filter((file) => file !== 'src/fonts/LICENSE.txt' && pattern.test(read(file))), []);
}));

test('Text ohne lokale Sperrwörter', { skip: !fs.existsSync(path.join(ROOT, 'local/blocklist.txt')) }, () => {
  const words = read('local/blocklist.txt').split(/\r?\n/).map((word) => word.trim().toLowerCase()).filter(Boolean);
  assert.deepStrictEqual(files.filter((file) => {
    const content = (file + (binary.test(file) ? fs.readFileSync(path.join(ROOT, file), 'latin1') : read(file))).toLowerCase();
    return words.some((word) => content.includes(word));
  }), []);
});

test('Jede Bild- und Schriftdatei hat einen Quellennachweis', () => {
  const notices = read('THIRD_PARTY_NOTICES.md');
  assert.deepStrictEqual(files.filter((file) => binary.test(file) && !notices.includes(file.replace(/-(blur|thumb)(?=\.jpg$)/, ''))), []);
});

test('Links in der Dokumentation führen zu vorhandenen Dateien', () => {
  const broken = files.filter((file) => file.endsWith('.md')).flatMap((file) => [...read(file).matchAll(/\]\((?!https?:|#|mailto:)([^)#\s]+)/g)]
    .filter(([, target]) => !fs.existsSync(path.join(ROOT, path.dirname(file), target))).map(([, target]) => `${file} -> ${target}`));
  assert.deepStrictEqual(broken, []);
});
