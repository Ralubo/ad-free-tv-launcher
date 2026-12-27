/* Checks the platform code against an imitated Tizen API. Does not replace a test on a real TV. */
'use strict';
const test = require('node:test');
const assert = require('node:assert');
const { sandbox } = require('./helpers.js');

function setup() {
  const calls = [];
  function Request() {}
  Request.prototype = {
    open(method, url) { this.url = url; calls.push(`${method} ${url}`); },
    send() { this.status = /Broken/.test(this.url) ? 404 : 200; this.onload(); }
  };
  const sources = { connected: [{ type: 'TV', number: 1 }, { type: 'HDMI', number: 1 }], disconnected: [{ type: 'HDMI', number: 2 }] };
  const box = sandbox(['src/js/util.js', 'src/js/text.js', 'platforms/tizen-legacy/platform.js'], {
    XMLHttpRequest: Request, setTimeout: (run) => run(), encodeURIComponent,
    tizen: {
      application: {
        getAppsInfo: (done) => done([
          { id: '11101200001.Netflix', name: 'Netflix', show: true }, { id: 'org.tizen.factory', name: 'factory' },
          { id: 'TVLaunch01.Home', name: 'Launcher' }, { id: 'SrAoJxGQUf.ARD', name: 'ARD', show: false, iconPath: '/opt/x.png' }]),
        getCurrentApplication: () => ({ exit: () => calls.push('exit') })
      },
      systeminfo: { getPropertyValue: (name, done) => done(sources) },
      tvwindow: { setSource: (source, done) => { calls.push(`setSource ${source.type}${source.number}`); done(); } }
    }
  });
  return { tv: box.Launcher.platform, calls };
}

test('App list leaves out system programs and the launcher itself', () => {
  setup().tv.getApps((apps) => {
    assert.deepStrictEqual(Array.from(apps, (app) => app.id), ['11101200001.Netflix', 'SrAoJxGQUf.ARD']);
    assert.strictEqual(apps[0].icon, null);
    assert.strictEqual(apps[1].icon, 'file:///opt/x.png');
    assert.strictEqual(apps[1].listed, false);
  });
});

test('App launch: short ID for digits, full ID otherwise', () => {
  const { tv, calls } = setup();
  let result;
  tv.launchApp({ id: '11101200001.Netflix', name: 'Netflix' }, (error) => { result = error; });
  assert.strictEqual(result, null);
  tv.launchApp({ id: 'SrAoJxGQUf.ARD', name: 'ARD' }, () => {});
  assert.deepStrictEqual(calls, ['POST http://127.0.0.1:8001/api/v2/applications/11101200001', 'POST http://127.0.0.1:8001/api/v2/applications/SrAoJxGQUf.ARD']);
  tv.launchApp({ id: 'Broken0001.X', name: 'X' }, (error) => { result = error; });
  assert.match(result, /404/);
});

test('HDMI and live TV: switch, then exit', () => {
  const { tv, calls } = setup();
  let result;
  tv.openInput('HDMI', 2, () => {});
  tv.openInput('TV', undefined, () => {});
  assert.deepStrictEqual(calls, ['setSource HDMI2', 'exit', 'setSource TV1', 'exit']);
  tv.openInput('HDMI', 4, (error) => { result = error; });
  assert.match(result, /HDMI 4/);
});
