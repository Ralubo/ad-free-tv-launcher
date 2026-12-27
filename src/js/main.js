/* Startup and key handling */
(function (L) {
  'use strict';

  var KEYS = {
    37: 'left', 38: 'up', 39: 'right', 40: 'down', 13: 'ok',
    10009: 'back', 27: 'back', 8: 'back' // Samsung remote, Esc and Backspace
  };
  var IME_DONE = 65376;
  var IME_CANCEL = 65385;

  function onKey(event) {
    var action = KEYS[event.keyCode];
    if (L.settings.isTyping()) {
      if (event.keyCode === 13 || event.keyCode === IME_DONE) { L.settings.finishRename(true); event.preventDefault(); }
      if (event.keyCode === 27 || event.keyCode === 10009 || event.keyCode === IME_CANCEL) { L.settings.finishRename(false); event.preventDefault(); }
      return;
    }
    if (!action || event.ctrlKey || event.altKey || event.metaKey) { return; }
    event.preventDefault();
    if (event.repeat && (action === 'ok' || action === 'back')) { return; }
    if (L.keyTrap) { L.keyTrap(action); } else if (L.settings.isOpen()) { L.settings.key(action); } else { L.home.key(action); }
  }

  function fit() {
    var scale = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    L.transform(L.$('stage'), 'translate(' + (window.innerWidth - 1920 * scale) / 2 + 'px,' + (window.innerHeight - 1080 * scale) / 2 + 'px) scale(' + scale + ')');
  }

  function loadApps() {
    L.platform.getApps(function (apps) {
      L.store.setApps(apps);
      L.home.render();
    });
  }

  function onVisible() {
    if (document.hidden || document.webkitHidden) { return; }
    if (L.settings.isOpen()) { L.home.tick(); } else { loadApps(); }
  }

  document.documentElement.lang = L.language;
  L.store.load();
  if (L.platform.fitToWindow) {
    window.addEventListener('resize', fit);
    fit();
  }
  document.addEventListener('keydown', onKey);
  document.addEventListener('visibilitychange', onVisible);
  document.addEventListener('webkitvisibilitychange', onVisible);
  L.$('gear').addEventListener('click', function () { if (!L.settings.isOpen()) { L.settings.open(); } });
  L.wallpaper.apply();
  loadApps();
}(window.Launcher));
