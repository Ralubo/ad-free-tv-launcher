/* Probe app for Tizen 2.3 (ES5). Changes nothing permanently: source and apps only switch on a key press. */
(function () {
  'use strict';

  var VIDEO_TIMEOUT = 30000; // return to the app in case the Back key does not arrive during HDMI video
  var items = [];
  var pos = 0;
  var lines = [];
  var videoTimer = null;
  var animating = false;
  var testing = false; // only messages of a running test are saved
  var allApps = [];
  var page = 0;
  var PAGE_SIZE = 72;

  function $(id) { return document.getElementById(id); }

  function log(text) {
    lines.push(text);
    if (lines.length > 14) { lines.shift(); }
    $('log').textContent = lines.join('\n');
    if (window.console) { console.log('[probe] ' + text); }
  }

  function describe(err) {
    return err ? (err.name || 'Error') + ': ' + (err.message || err) : 'unknown error';
  }

  function guard(name, fn) {
    try { fn(); } catch (err) { log(name + ' -> ' + describe(err)); }
  }

  function failed(name) {
    return function (err) { note(name + ' -> ' + describe(err)); };
  }

  /* ---------- List ---------- */

  function render() {
    var list = $('list');
    var group = null;
    var selected = null;
    list.innerHTML = '';
    items.forEach(function (item, i) {
      var el;
      if (item.group !== group) {
        group = item.group;
        el = document.createElement('div');
        el.className = 'head';
        el.textContent = group;
        list.appendChild(el);
      }
      el = document.createElement('div');
      el.className = i === pos ? 'item on' : 'item';
      el.textContent = item.label;
      list.appendChild(el);
      if (i === pos) { selected = el; }
    });
    if (selected) {
      list.scrollTop = Math.max(0, selected.offsetTop - list.clientHeight / 2);
    }
  }

  function setGroup(group, entries) {
    var order = ['Inputs', 'Apps', 'Graphics'];
    items = items.filter(function (item) { return item.group !== group; });
    entries.forEach(function (entry) { entry.group = group; items.push(entry); });
    items = order.reduce(function (all, name) {
      return all.concat(items.filter(function (item) { return item.group === name; }));
    }, []);
    pos = Math.min(pos, items.length - 1);
    render();
  }

  /* ---------- HDMI ---------- */

  function exitApp() {
    tizen.application.getCurrentApplication().exit();
  }

  function setSource(source, next) {
    guard('setSource', function () {
      tizen.tvwindow.setSource(source, function () {
        note('setSource ' + source.type + ' ' + source.number + ' -> OK');
        next();
      }, failed('setSource ' + source.type + ' ' + source.number));
    });
  }

  function launchSystem(id, next) {
    guard(id, function () {
      tizen.application.launch(id, function () { note(id + ' -> OK'); next(); }, failed(id));
    });
  }

  function begin(text) {
    testing = true;
    lines = [];
    note('Start ' + text);
  }

  // Way 1: switch, then open the Samsung TV view and leave the app
  function viaViewer(source) {
    begin('Way 1, HDMI ' + source.number);
    setSource(source, function () {
      launchSystem('org.tizen.tv-viewer', function () { setTimeout(exitApp, 1500); });
    });
  }

  // Way 2: switch by way of TV reception so the TV sees a real change
  function viaTuner(source, tuner) {
    begin('Way 2, HDMI ' + source.number);
    setSource(tuner, function () {
      setTimeout(function () {
        setSource(source, function () { setTimeout(exitApp, 1500); });
      }, 2500);
    });
  }

  // Way 3: open the source menu of the TV
  function viaSourceMenu() {
    begin('Way 3, source menu');
    launchSystem('org.tizen.source-list', function () {});
  }

  function showInWindow(source) {
    begin('HDMI ' + source.number + ' in a window');
    setSource(source, function () {
      guard('show', function () {
        tizen.tvwindow.show(function () {
          note('show -> OK');
          document.body.className = 'video';
          videoTimer = setTimeout(function () { hideSource('timeout'); }, VIDEO_TIMEOUT);
        }, failed('show'), ['0px', '0px', '1920px', '1080px'], 'MAIN');
      });
    });
  }

  function hideSource(reason) {
    clearTimeout(videoTimer);
    note('Returned by ' + reason);
    document.body.className = '';
    guard('hide', function () {
      tizen.tvwindow.hide(function () { note('hide -> OK'); }, failed('hide'), 'MAIN');
    });
  }

  function loadSources() {
    guard('VIDEOSOURCE', function () {
      tizen.systeminfo.getPropertyValue('VIDEOSOURCE', function (info) {
        var connected = info.connected || [];
        var tuner = connected.filter(function (source) { return source.type === 'TV'; })[0];
        var entries = [];
        // Offer HDMI 1 without a signal too, to test waking the PS5
        var asleep = (info.disconnected || []).filter(function (source) { return source.number === 1; });
        connected.concat(asleep).forEach(function (source) {
          var name = 'HDMI ' + source.number + (asleep.indexOf(source) < 0 ? '' : ' (no signal)');
          if (source.type !== 'HDMI') { return; }
          entries.push({ label: name + ', way 1: TV view', run: function () { viaViewer(source); } });
          if (tuner) {
            entries.push({ label: name + ', way 2: through TV reception', run: function () { viaTuner(source, tuner); } });
          }
          entries.push({ label: name + ', in a window', run: function () { showInWindow(source); } });
        });
        entries.push({ label: 'Way 3: open source menu', run: viaSourceMenu });
        log('HDMI connected: ' + connected.filter(function (source) {
          return source.type === 'HDMI';
        }).map(function (source) { return source.number; }).join(', '));
        setGroup('Inputs', entries);
      }, failed('VIDEOSOURCE'));
    });
  }

  /* ---------- Apps ---------- */

  // The result survives a restart in case launching ends this app
  function note(text) {
    log(text);
    if (!testing) { return; }
    guard('Storage', function () { localStorage.setItem('last-test', lines.join('\n')); });
  }

  function checkRunning(id, seconds) {
    setTimeout(function () {
      guard('getAppsContext', function () {
        tizen.application.getAppsContext(function (contexts) {
          var found = contexts.some(function (context) { return context.appId === id; });
          note('after ' + seconds + ' s: target running ' + (found ? 'yes' : 'no') +
            ', test hidden ' + (document.hidden || document.webkitHidden ? 'yes' : 'no'));
        }, failed('getAppsContext'));
      });
    }, seconds * 1000);
  }

  function smartHubLaunch(id, ok, fail) {
    var request = new XMLHttpRequest();
    request.open('POST', 'http://127.0.0.1:8001/api/v2/applications/' + id.replace(/^(\d+)\..*$/, '$1'));
    request.timeout = 8000;
    request.onload = function () {
      if (request.status === 200) { ok(); } else { fail({ name: 'HTTP', message: String(request.status) }); }
    };
    request.onerror = function () { fail({ name: 'HTTP', message: 'unreachable' }); };
    request.ontimeout = function () { fail({ name: 'HTTP', message: 'timeout' }); };
    request.send();
  }

  // On Tizen 2.3 tizen.application.launch and launchAppControl report OK but open nothing
  function launch(id) {
    begin(id);
    smartHubLaunch(id, function () { note(id + ' -> OK'); }, failed(id));
    checkRunning(id, 3);
    checkRunning(id, 10);
  }

  // System programs such as factory or smarthub-reset must not be startable
  function isUserApp(app) {
    return /^[A-Za-z0-9]{10,12}\./.test(app.id) && app.id.indexOf('TVLprobe01') !== 0;
  }

  function renderSheet() {
    var sheet = $('sheet');
    var pages = Math.max(1, Math.ceil(allApps.length / PAGE_SIZE));
    var title = document.createElement('div');
    page = page % pages;
    sheet.innerHTML = '';
    title.className = 'title';
    title.textContent = 'Apps, page ' + (page + 1) + ' of ' + pages + '   (OK: next page, Back: close)';
    sheet.appendChild(title);
    allApps.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE).forEach(function (app) {
      var cell = document.createElement('div');
      var id = document.createElement('b');
      cell.className = 'cell';
      id.textContent = app.id + ' ';
      cell.appendChild(id);
      cell.appendChild(document.createTextNode(app.name));
      sheet.appendChild(cell);
    });
  }

  function openSheet() {
    page = 0;
    renderSheet();
    document.body.className = 'sheet';
  }

  function loadApps() {
    guard('getAppsInfo', function () {
      tizen.application.getAppsInfo(function (apps) {
        log('Apps found: ' + apps.length);
        apps.forEach(function (app) {
          if (window.console) { console.log('[probe] app ' + app.id + ' | ' + app.name + ' | show=' + app.show); }
        });
        allApps = apps.filter(function (app) { return app.show !== false; }).sort(function (a, b) {
          return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1;
        });
        log('of these visible: ' + allApps.length);
        ['org.tizen.tv-viewer', 'org.tizen.source-list'].forEach(function (id) {
          log(id + ': ' + (apps.some(function (app) { return app.id === id; }) ? 'present' : 'not listed'));
        });
        setGroup('Apps', [{ label: 'Overview of all apps (for a photo)', run: openSheet }].concat(allApps.filter(isUserApp).map(function (app) {
          return { label: app.name + '  [' + app.id + ']', run: function () { launch(app.id); } };
        })));
      }, failed('getAppsInfo'));
    });
  }

  /* ---------- Grafik ---------- */

  function supports(names) {
    var style = document.documentElement.style;
    return names.some(function (name) { return name in style; });
  }

  function measure(label, className) {
    var glass = $('glass');
    var frames = 0;
    var start = null;
    if (animating) { log('Measurement still running'); return; }
    animating = true;
    $('stage').className = className;
    function step(now) {
      var t;
      if (start === null) { start = now; }
      t = now - start;
      frames += 1;
      glass.style.webkitTransform = glass.style.transform =
        'translate3d(' + Math.round(Math.sin(t / 400) * 200) + 'px, 0, 0)';
      if (t < 3000) { window.requestAnimationFrame(step); return; }
      glass.style.webkitTransform = glass.style.transform = '';
      animating = false;
      log(label + ' -> ' + Math.round((frames - 1) * 1000 / t) + ' frames/s');
    }
    window.requestAnimationFrame(step);
  }

  function loadGraphics() {
    setGroup('Graphics', [
      { label: 'Glass without blur', run: function () { measure('without blur', ''); } },
      { label: 'Glass on a blurred background', run: function () { measure('filter: blur', 'blur'); } },
      { label: 'Glass with live blur', run: function () { measure('backdrop-filter', 'backdrop'); } }
    ]);
    log('filter: ' + supports(['filter', 'webkitFilter']) +
      ', backdrop-filter: ' + supports(['backdropFilter', 'webkitBackdropFilter']) +
      ', flex: ' + supports(['flexWrap', 'webkitFlexWrap']) +
      ', grid: ' + supports(['gridTemplateColumns']));
  }

  /* ---------- Startup and keys ---------- */

  function onKey(event) {
    var video = document.body.className === 'video';
    if (video) { note('Key ' + event.keyCode); }
    if (document.body.className === 'sheet') {
      if (event.keyCode === 13) { page += 1; renderSheet(); }
      if (event.keyCode === 10009) { document.body.className = ''; }
      event.preventDefault();
      return;
    }
    switch (event.keyCode) {
      case 38: if (!video && pos > 0) { pos -= 1; render(); } break;
      case 40: if (!video && pos < items.length - 1) { pos += 1; render(); } break;
      case 13: if (!video && items[pos]) { items[pos].run(); } break;
      case 10009:
        if (video) { hideSource('Back key'); } else { guard('exit', exitApp); }
        break;
      default: return;
    }
    event.preventDefault();
  }

  function start() {
    var last = null;
    testing = false;
    items = [];
    pos = 0;
    lines = [];
    guard('Storage', function () { last = localStorage.getItem('last-test'); });
    log(navigator.userAgent);
    loadGraphics();
    if (typeof tizen === 'undefined') { log('No Tizen API available'); return; }
    guard('Version', function () {
      $('platform').textContent = 'Tizen ' + tizen.systeminfo.getCapability('http://tizen.org/feature/platform.version');
    });
    loadSources();
    loadApps();
    if (last) { log('--- last test ---\n' + last); }
  }

  document.addEventListener('keydown', onKey);
  ['visibilitychange', 'webkitvisibilitychange'].forEach(function (type) {
    document.addEventListener(type, function () {
      note(document.hidden || document.webkitHidden ? 'Test was hidden' : 'Test visible again');
    });
  });
  window.probeStart = start;
  start();
}());
