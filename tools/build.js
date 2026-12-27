/* Setzt aus src/ und einer Plattform einen fertigen Launcher zusammen. Braucht nur Node.js.
   node tools/build.js <plattform> [--public] [--out <ordner>]
   --public lässt alles aus local/ weg (eigene Logos und Bilder). */
'use strict';
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const GENERATED = path.join(ROOT, 'local', 'generated');

function platforms() {
  return fs.readdirSync(path.join(ROOT, 'platforms')).filter((name) => fs.existsSync(path.join(ROOT, 'platforms', name, 'platform.js')));
}

function build(platform, options = {}) {
  if (!platforms().includes(platform)) { throw new Error(`Unbekannte Plattform „${platform}“. Vorhanden: ${platforms().join(', ')}`); }
  const out = options.out || path.join(ROOT, 'build', platform);
  const source = path.join(ROOT, 'platforms', platform);
  const { version } = JSON.parse(fs.readFileSync(path.join(ROOT, 'package.json'), 'utf8'));
  const local = { tiles: [], backgrounds: [] };

  fs.rmSync(out, { recursive: true, force: true });
  fs.cpSync(path.join(ROOT, 'src'), out, { recursive: true });
  fs.copyFileSync(path.join(source, 'platform.js'), path.join(out, 'js', 'platform.js'));
  if (fs.existsSync(path.join(source, 'config.xml'))) {
    const config = fs.readFileSync(path.join(source, 'config.xml'), 'utf8').replace('@VERSION@', version);
    fs.writeFileSync(path.join(out, 'config.xml'), config);
    fs.copyFileSync(path.join(source, 'icon.png'), path.join(out, 'icon.png'));
  }
  if (!options.public && fs.existsSync(path.join(GENERATED, 'backgrounds.json'))) {
    fs.cpSync(path.join(GENERATED, 'tiles'), path.join(out, 'img', 'tiles'), { recursive: true });
    fs.cpSync(path.join(GENERATED, 'backgrounds'), path.join(out, 'img', 'backgrounds'), { recursive: true });
    local.tiles = fs.readdirSync(path.join(GENERATED, 'tiles')).map((file) => path.parse(file).name).sort();
    local.backgrounds = JSON.parse(fs.readFileSync(path.join(GENERATED, 'backgrounds.json'), 'utf8'));
  }
  fs.writeFileSync(path.join(out, 'js', 'local.js'), `/* Erzeugt von tools/build.js */\nwindow.Launcher = window.Launcher || {};\nLauncher.version = '${version}';\nLauncher.local = ${JSON.stringify(local)};\n`);
  return { out, version, local };
}

module.exports = { build, platforms, ROOT };

if (require.main === module) {
  const args = process.argv.slice(2);
  const outIndex = args.indexOf('--out');
  const result = build(args[0], { public: args.includes('--public'), out: outIndex > 0 ? path.resolve(args[outIndex + 1]) : undefined });
  console.log(`${result.out}\nVersion ${result.version}, ${result.local.tiles.length} lokale Logos, ${result.local.backgrounds.length} eigene Hintergründe`);
}
