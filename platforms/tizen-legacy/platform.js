/* Samsung Tizen Legacy: Fernseher mit Tizen 2.3 (Baujahr 2015).
   Die Schnittstelle beschreibt ARCHITECTURE.md. */
window.Launcher = window.Launcher || {};

Launcher.platform = (function () {
  'use strict';

  var STORE_APP = /^[A-Za-z0-9]{10,12}\./; // Systemprogramme wie org.tizen.factory bleiben außen vor
  var OWN_APPS = /^(TVLaunch01|TVLprobe01)\./;

  // Abgelesen am UE43JU6050. Für Disney+, HBO Max, RTL+ und Spotify ist auf Tizen 2.3 keine Kennung bekannt.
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

  // tizen.application.launch meldet auf Tizen 2.3 nur Erfolg, ohne etwas zu öffnen.
  // Samsungs lokale Schnittstelle funktioniert (siehe devices/samsung-ue43ju6050.md).
  function launchApp(app, done) {
    var request = new XMLHttpRequest();
    var id = app.id.replace(/^(\d+)\..*$/, '$1');
    request.open('POST', 'http://127.0.0.1:8001/api/v2/applications/' + encodeURIComponent(id));
    request.timeout = 8000;
    request.onload = function () {
      done(request.status === 200 ? null : app.name + ' lässt sich nicht öffnen (' + request.status + ').');
    };
    request.onerror = request.ontimeout = function () { done(app.name + ' antwortet nicht.'); };
    request.send();
  }

  // Quelle umschalten und den Launcher verlassen, damit sie als normales TV-Bild läuft
  function openInput(type, port, done) {
    var label = type === 'TV' ? 'Live TV' : 'HDMI ' + port;
    function fail() { done(label + ' lässt sich nicht öffnen.'); }
    try {
      tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (info) {
        var source = Launcher.find((info.connected || []).concat(info.disconnected || []), function (item) {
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
}());
