/* Builds and signs an Android package into dist/. Installs nothing and needs no Gradle.
   node tools/package-android.js [--public]
   Needs the Android SDK (build-tools and one platform) and a JDK 17: environment variables ANDROID_HOME and JAVA_HOME
   or local/settings.json (template: tools/settings.example.json).
   The signing key is created once in local/android/. Keep it: updates only install with the same key. */
'use strict';
const { spawnSync } = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { build, ROOT } = require('./build.js');

const MIN_SDK = '23';
const TARGET_SDK = '33';
const SOURCE = path.join(ROOT, 'platforms', 'android-tv');
const EXE = process.platform === 'win32' ? '.exe' : '';

const settingsFile = path.join(ROOT, 'local', 'settings.json');
const settings = fs.existsSync(settingsFile) ? JSON.parse(fs.readFileSync(settingsFile, 'utf8')) : {};
const sdk = process.env.ANDROID_HOME || settings.androidSdk;
const jdk = settings.javaHome || process.env.JAVA_HOME;
if (!sdk || !jdk) {
  console.error('The Android SDK or the JDK is missing, see tools/settings.example.json.');
  process.exit(1);
}

function run(file, args) {
  const result = spawnSync(file, args, { encoding: 'utf8', timeout: 100000 });
  if (result.status !== 0) { throw new Error(`${path.basename(file)} ${args[0]}\n${result.stdout || ''}${result.stderr || ''}${result.error || ''}`); }
}

function newest(folder) {
  const names = fs.readdirSync(folder).sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  return path.join(folder, names[names.length - 1]);
}

const tools = newest(path.join(sdk, 'build-tools'));
const androidJar = path.join(newest(path.join(sdk, 'platforms')), 'android.jar');
const java = (name) => path.join(jdk, 'bin', name + EXE);

// Android's debug convention. The key protects nothing but the update path on your own device.
const keystore = path.join(ROOT, 'local', 'android', 'debug.keystore');
const KEY = ['android', 'androiddebugkey'];
if (!fs.existsSync(keystore)) {
  fs.mkdirSync(path.dirname(keystore), { recursive: true });
  run(java('keytool'), ['-genkeypair', '-keystore', keystore, '-storetype', 'PKCS12', '-storepass', KEY[0], '-alias', KEY[1], '-keyalg', 'RSA', '-keysize', '2048',
    '-validity', '10950', '-dname', 'CN=Android Debug']);
}

const work = fs.mkdtempSync(path.join(fs.realpathSync.native(os.tmpdir()), 'tv-launcher-'));
const at = (...parts) => path.join(work, ...parts);
try {
  const { version } = build('android-tv', { public: process.argv.includes('--public'), out: at('assets') });
  const [major, minor, patch] = version.split('.').map(Number);
  ['classes', 'dex', 'generated'].forEach((name) => fs.mkdirSync(at(name)));

  run(path.join(tools, `aapt2${EXE}`), ['compile', '--dir', path.join(SOURCE, 'res'), '-o', at('res.zip')]);
  run(path.join(tools, `aapt2${EXE}`), ['link', '-o', at('raw.apk'), '-I', androidJar, '--manifest', path.join(SOURCE, 'AndroidManifest.xml'), '--java', at('generated'),
    '--min-sdk-version', MIN_SDK, '--target-sdk-version', TARGET_SDK, '--version-code', String(major * 10000 + minor * 100 + patch), '--version-name', version, at('res.zip')]);
  const sources = [path.join(SOURCE, 'java'), at('generated')].flatMap((folder) => fs.readdirSync(folder, { recursive: true })
    .filter((name) => name.endsWith('.java')).map((name) => path.join(folder, name)));
  run(java('javac'), ['-encoding', 'UTF-8', '-source', '8', '-target', '8', '-Xlint:-options', '-classpath', androidJar, '-d', at('classes'), ...sources]);
  const classes = fs.readdirSync(at('classes'), { recursive: true }).filter((name) => name.endsWith('.class')).map((name) => at('classes', name));
  run(java('java'), ['-cp', path.join(tools, 'lib', 'd8.jar'), 'com.android.tools.r8.D8', '--release', '--lib', androidJar, '--min-api', MIN_SDK, '--output', at('dex'), ...classes]);
  // aapt2 writes backslashes into asset paths on Windows, jar does not
  run(java('jar'), ['-uMf', at('raw.apk'), '-C', at('dex'), 'classes.dex', '-C', work, 'assets']);
  run(path.join(tools, `zipalign${EXE}`), ['-p', '4', at('raw.apk'), at('aligned.apk')]);

  const target = path.join(ROOT, 'dist', `ad-free-tv-launcher-${version}-android-tv.apk`);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  run(java('java'), ['-jar', path.join(tools, 'lib', 'apksigner.jar'), 'sign', '--ks', keystore, '--ks-pass', `pass:${KEY[0]}`, '--ks-key-alias', KEY[1],
    '--v4-signing-enabled', 'false', '--out', target, at('aligned.apk')]);
  console.log(target);
} finally {
  fs.rmSync(work, { recursive: true, force: true });
}
