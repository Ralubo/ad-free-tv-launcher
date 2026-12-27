/* Erzeugt die Bilder für README.md nach docs/images/. Nutzt den öffentlichen Build ohne fremde Logos.
   node tools/screenshots.js   (anderer Browser: BROWSER_PATH) */
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { build, ROOT } = require('./build.js');

const browser = [process.env.BROWSER_PATH, 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/usr/bin/google-chrome',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find((file) => file && fs.existsSync(file));
if (!browser) { throw new Error('Kein Chrome oder Edge gefunden, BROWSER_PATH setzen'); }

const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-shots-'));
const shots = {
  startseite: 'L.home.key("right"); L.home.key("right");',
  einstellungen: 'L.store.set("background", "verlauf"); L.wallpaper.apply(); L.settings.open(); L.settings.key("ok"); L.settings.key("down"); L.settings.key("down"); L.settings.key("down");'
};
try {
  Object.entries(shots).forEach(([name, steps]) => {
    const out = path.join(temp, name);
    build('browser', { public: true, out });
    const page = path.join(out, 'index.html');
    const script = `<script>setTimeout(function () { var L = Launcher; ${steps} document.getElementById("time").textContent = "20:15"; document.getElementById("date").textContent = "Freitag, 1. Januar"; }, 300);</script></body>`;
    fs.writeFileSync(page, fs.readFileSync(page, 'utf8').replace('</body>', script));
    const file = path.join(ROOT, 'docs', 'images', `${name}.png`);
    spawnSync(browser, ['--headless=new', '--disable-gpu', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${path.join(temp, `profil-${name}`)}`,
      '--window-size=1920,1080', '--force-device-scale-factor=0.6667', '--virtual-time-budget=4000', `--screenshot=${file}`, `${pathToFileURL(page).href}?alle=1`], { timeout: 40000 });
    console.log(file, fs.statSync(file).size);
  });
} finally {
  fs.rmSync(temp, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
}
