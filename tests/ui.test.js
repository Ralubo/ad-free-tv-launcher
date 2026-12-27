/* Bedient den gebauten Launcher per Tastatur in einem unsichtbaren Chrome oder Edge.
   Anderer Browser: Umgebungsvariable BROWSER_PATH. Ohne Browser wird der Test übersprungen. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { build } = require('../tools/build.js');

const browser = [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((file) => file && fs.existsSync(file));

test('Bedienung per Tastatur', { skip: !browser && 'kein Chrome oder Edge gefunden', timeout: 60000 }, async (t) => {
  const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-ui-test-'));
  t.after(() => fs.rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 }));
  const out = path.join(temp, 'app');
  build('browser', { public: true, out });
  fs.copyFileSync(path.join(__dirname, 'ui-cases.js'), path.join(out, 'ui-cases.js'));
  const page = path.join(out, 'index.html');
  fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('</body>', '<script src="ui-cases.js"></script></body>'));
  const run = spawnSync(browser, ['--headless=new', '--disable-gpu', '--no-first-run', `--user-data-dir=${path.join(temp, 'profil')}`, '--window-size=1920,1080',
    '--virtual-time-budget=15000', '--dump-dom', pathToFileURL(page).href], { encoding: 'utf8', timeout: 50000, maxBuffer: 1 << 26 });
  const match = /id="results">([^<]+)</.exec(run.stdout || '');
  assert.ok(match, `Keine Ergebnisse vom Browser. ${run.error || ''} ${(run.stderr || '').slice(-500)}`);
  const results = JSON.parse(decodeURIComponent(match[1]));
  for (const result of results) { await t.test(result.name, () => assert.ok(result.ok, `ist ${result.actual}, soll ${result.expected}`)); }
  assert.ok(results.length >= 28);
});
