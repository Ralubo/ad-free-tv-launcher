/* Android TV, Google TV and Fire TV. AndroidTv is provided by MainActivity.java.
   The interface is described in ARCHITECTURE.md. */
window.Launcher = window.Launcher || {};

Launcher.platform = (function (L) {
  'use strict';

  // Read from a Fire TV Stick (3rd generation). Everything else is recognised by its name.
  var APP_IDS = {
    netflix: ['com.netflix.ninja'],
    prime: ['com.amazon.firebat'],
    youtube: ['com.amazon.firetv.youtube'],
    disney: ['com.disney.disneyplus'],
    paramount: ['com.cbs.ca'],
    rtlplus: ['de.cbc.tvnow.firetv'],
    ard: ['de.swr.ard.avp.mobile.android.amazon'],
    zdf: ['com.zdf.android.mediathek'],
    joyn: ['de.prosiebensat1digital.seventv'],
    spotify: ['com.spotify.tv.android'],
    crunchyroll: ['com.crunchyroll.crunchyroid']
  };

  function getApps(done) {
    var apps = [];
    try { apps = JSON.parse(AndroidTv.getApps()); } catch (err) { apps = []; }
    done(apps);
  }

  // Android keeps the Back key for itself, so MainActivity passes it on as Esc
  function back() {
    var event = document.createEvent('Event');
    event.initEvent('keydown', true, true);
    event.keyCode = 27;
    document.dispatchEvent(event);
  }

  // Not offered where Android does not allow it
  function autoStart() {
    return AndroidTv.getAutoStart() ? { get: function () { return AndroidTv.getAutoStart() === 'on'; }, set: function (on) { AndroidTv.setAutoStart(on); } } : null;
  }

  return {
    name: 'android-tv',
    appIds: APP_IDS,
    tiles: ['netflix', 'prime', 'youtube', 'disney', 'hbomax', 'appletv', 'wow', 'paramount', 'rtlplus', 'joyn', 'ard', 'zdf', 'crunchyroll', 'spotify'],
    noInputs: true,
    autoStart: autoStart(),
    getApps: getApps,
    launchApp: function (app, done) { done(AndroidTv.launch(app.id) ? null : L.fill(L.text.openFailed, app.name)); },
    openInput: function (type, port, done) { done(L.fill(L.text.openFailed, type)); },
    exit: function () { AndroidTv.exit(); },
    back: back
  };
}(window.Launcher));
