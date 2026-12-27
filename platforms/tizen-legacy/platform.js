/* Samsung Tizen Legacy: TVs with Tizen 2.3 (model year 2015).
   The interface is described in ARCHITECTURE.md. */
window.Launcher = window.Launcher || {};

Launcher.platform = (function (L) {
  'use strict';

  var STORE_APP = /^[A-Za-z0-9]{10,12}\./; // keeps out system programs such as org.tizen.factory
  var OWN_APPS = /^(TVLaunch01|TVLprobe01)\./;

  // Read from a UE43JU6050. No ID is known on Tizen 2.3 for Disney+, HBO Max, RTL+ and Spotify.
  var APP_IDS = {
    netflix: ['11101200001.Netflix'],
    prime: ['111399000990.Amazon_Instant_Video'],
    youtube: ['111299001912.YouTube'],
    ard: ['SrAoJxGQUf.ARD'],
    zdf: ['yPSlpvfeTf.ZDFmediathek']
  };

  function exit() {
    tizen.application.getCurrentApplication().exit();
  }

  function getApps(done) {
    try {
      tizen.application.getAppsInfo(function (apps) {
        done(apps.filter(function (app) {
          return app.id === 'org.tizen.browser' || (STORE_APP.test(app.id) && !OWN_APPS.test(app.id));
        }).map(function (app) {
          return { id: app.id, name: app.name, listed: app.show !== false, icon: app.iconPath ? 'file://' + app.iconPath : null };
        }));
      }, function () { done([]); });
    } catch (err) { done([]); }
  }

  // On Tizen 2.3 tizen.application.launch reports success but opens nothing.
  // Samsung's local API works (see devices/samsung-ue43ju6050.md).
  function launchApp(app, done) {
    var request = new XMLHttpRequest();
    var id = app.id.replace(/^(\d+)\..*$/, '$1');
    request.open('POST', 'http://127.0.0.1:8001/api/v2/applications/' + encodeURIComponent(id));
    request.timeout = 8000;
    request.onload = function () {
      done(request.status === 200 ? null : L.fill(L.text.launchFailed, app.name, request.status));
    };
    request.onerror = request.ontimeout = function () { done(L.fill(L.text.noAnswer, app.name)); };
    request.send();
  }

  // Switch the source and leave the launcher so it keeps playing as the normal TV picture
  function openInput(type, port, done) {
    var label = type === 'TV' ? 'Live TV' : 'HDMI ' + port;
    function fail() { done(L.fill(L.text.openFailed, label)); }
    try {
      tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (info) {
        var source = L.find((info.connected || []).concat(info.disconnected || []), function (item) {
          return item.type === type && (type === 'TV' || item.number === port);
        });
        if (!source) { fail(); return; }
        try {
          tizen.tvwindow.setSource(source, function () {
            done(null);
            setTimeout(exit, 500);
          }, fail);
        } catch (err) { fail(); }
      }, fail);
    } catch (err) { fail(); }
  }

  return {
    name: 'tizen-legacy',
    appIds: APP_IDS,
    getApps: getApps,
    launchApp: launchApp,
    openInput: openInput,
    exit: exit
  };
}(window.Launcher));
