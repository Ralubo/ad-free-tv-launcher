/* Baut und signiert ein Tizen-Paket nach dist/. Installiert nichts.
   node tools/package-tizen.js tizen-legacy [--public]
   Pfad zur Tizen-CLI und Zertifikatsprofil: Umgebungsvariablen TIZEN_CLI und TIZEN_PROFILE
   oder local/settings.json (Vorlage: tools/settings.example.json). */
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { build, ROOT } = require('./build.js');

const settingsFile = path.join(ROOT, 'local', 'settings.json');
const settings = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : {};
const cli = process.env.TIZEN_CLI || settings.tizenCli;
const profile = process.env.TIZEN_PROFILE || settings.tizenProfile;
if (!cli || !profile) {
  console.error('Es fehlt der Pfad zur Tizen-CLI oder das Zertifikatsprofil, siehe tools/settings.example.json.');
  process.exit(1);
}

// Die Tizen-CLI verträgt keine Leerzeichen im Pfad, deshalb ein Zwischenordner
const work = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), 'tv-launcher-'));
try {
  const platform = process.argv[2];
  const { version } = build(platform, { public: process.argv.includes('--public'), out: path.join(work, 'src') });
  const out = path.join(work, 'out');
  fs.mkdirSync(out);
  const result = spawnSync(cli, ['package', '-t', 'wgt', '-s', profile, '-o', out, '--', path.join(work, 'src')], {
    shell: process.platform === 'win32', stdio: ['ignore', 'pipe', 'pipe'], encoding: 'utf8', timeout: 100000
  });
  const file = fs.readdirSync(out).find((name) => name.endsWith('.wgt'));
  if (result.status !== 0 || !file) { throw new Error((result.stdout || '') + (result.stderr || '') || String(result.error)); }
  const target = path.join(ROOT, 'dist', `smart-tv-launcher-${version}-${platform}.wgt`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.copyFileSync(path.join(out, file), target);
  console.log(target);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
