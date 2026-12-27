/* Prüf-App für Tizen 2.3 (ES5). Ändert nichts dauerhaft: Quelle und Apps wechseln nur auf Tastendruck. */
(function () {
  'use strict';

  var VIDEO_TIMEOUT = 30000; // Rückkehr zur App, falls die Zurück-Taste im HDMI-Bild nicht ankommt
  var items = [];
  var pos = 0;
  var lines = [];
  var videoTimer = null;
  var animating = false;
  var testing = false; // nur Meldungen eines laufenden Tests werden gespeichert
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
    return err ? (err.name || 'Fehler') + ': ' + (err.message || err) : 'unbekannter Fehler';
  }

  function guard(name, fn) {
    try { fn(); } catch (err) { log(name + ' -> ' + describe(err)); }
  }

  function failed(name) {
    return function (err) { note(name + ' -> ' + describe(err)); };
  }

  /* ---------- Liste ---------- */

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
    var order = ['Eingänge', 'Apps', 'Grafik'];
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

  // Weg 1: umschalten, dann Samsungs TV-Ansicht öffnen und die App verlassen
  function viaViewer(source) {
    begin('Weg 1, HDMI ' + source.number);
    setSource(source, function () {
      launchSystem('org.tizen.tv-viewer', function () { setTimeout(exitApp, 1500); });
    });
  }

  // Weg 2: über den TV-Empfang umschalten, damit der Fernseher einen echten Wechsel sieht
  function viaTuner(source, tuner) {
    begin('Weg 2, HDMI ' + source.number);
    setSource(tuner, function () {
      setTimeout(function () {
        setSource(source, function () { setTimeout(exitApp, 1500); });
      }, 2500);
    });
  }

  // Weg 3: Samsungs eigenes Quellenmenü öffnen
  function viaSourceMenu() {
    begin('Weg 3, Quellenmenü');
    launchSystem('org.tizen.source-list', function () {});
  }

  function showInWindow(source) {
    begin('HDMI ' + source.number + ' im Fenster');
    setSource(source, function () {
      guard('show', function () {
        tizen.tvwindow.show(function () {
          note('show -> OK');
          document.body.className = 'video';
          videoTimer = setTimeout(function () { hideSource('Zeitablauf'); }, VIDEO_TIMEOUT);
        }, failed('show'), ['0px', '0px', '1920px', '1080px'], 'MAIN');
      });
    });
  }

  function hideSource(reason) {
    clearTimeout(videoTimer);
    note('Rückkehr durch ' + reason);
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
        // HDMI 1 auch ohne Signal anbieten, damit sich das Aufwecken der PS5 testen lässt
        var asleep = (info.disconnected || []).filter(function (source) { return source.number === 1; });
        connected.concat(asleep).forEach(function (source) {
          var name = 'HDMI ' + source.number + (asleep.indexOf(source) < 0 ? '' : ' (kein Signal)');
          if (source.type !== 'HDMI') { return; }
          entries.push({ label: name + ', Weg 1: TV-Ansicht', run: function () { viaViewer(source); } });
          if (tuner) {
            entries.push({ label: name + ', Weg 2: über TV-Empfang', run: function () { viaTuner(source, tuner); } });
          }
          entries.push({ label: name + ', im Fenster', run: function () { showInWindow(source); } });
        });
        entries.push({ label: 'Weg 3: Quellenmenü öffnen', run: viaSourceMenu });
        log('HDMI verbunden: ' + connected.filter(function (source) {
          return source.type === 'HDMI';
        }).map(function (source) { return source.number; }).join(', '));
        setGroup('Eingänge', entries);
      }, failed('VIDEOSOURCE'));
    });
  }

  /* ---------- Apps ---------- */

  // Ergebnis überlebt einen Neustart der App, falls der Start sie beendet
  function note(text) {
    log(text);
    if (!testing) { return; }
    guard('Speicher', function () { localStorage.setItem('starttest', lines.join('\n')); });
  }

  function checkRunning(id, seconds) {
    setTimeout(function () {
      guard('getAppsContext', function () {
        tizen.application.getAppsContext(function (contexts) {
          var found = contexts.some(function (context) { return context.appId === id; });
          note('nach ' + seconds + ' s: Ziel läuft ' + (found ? 'ja' : 'nein') +
            ', Test verdeckt ' + (document.hidden || document.webkitHidden ? 'ja' : 'nein'));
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
    request.onerror = function () { fail({ name: 'HTTP', message: 'nicht erreichbar' }); };
    request.ontimeout = function () { fail({ name: 'HTTP', message: 'Zeitüberschreitung' }); };
    request.send();
  }

  // tizen.application.launch und launchAppControl melden auf Tizen 2.3 nur OK, öffnen aber nichts
  function launch(id) {
    begin(id);
    smartHubLaunch(id, function () { note(id + ' -> OK'); }, failed(id));
    checkRunning(id, 3);
    checkRunning(id, 10);
  }

  // Systemprogramme wie factory oder smarthub-reset dürfen nicht startbar sein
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
    title.textContent = 'Apps, Seite ' + (page + 1) + ' von ' + pages + '   (OK: nächste Seite, Zurück: schließen)';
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
        log('Apps gefunden: ' + apps.length);
        apps.forEach(function (app) {
          if (window.console) { console.log('[probe] app ' + app.id + ' | ' + app.name + ' | show=' + app.show); }
        });
        allApps = apps.filter(function (app) { return app.show !== false; }).sort(function (a, b) {
          return a.name.toLowerCase() < b.name.toLowerCase() ? -1 : 1;
        });
        log('davon sichtbar: ' + allApps.length);
        ['org.tizen.tv-viewer', 'org.tizen.source-list'].forEach(function (id) {
          log(id + ': ' + (apps.some(function (app) { return app.id === id; }) ? 'vorhanden' : 'nicht gelistet'));
        });
        setGroup('Apps', [{ label: 'Übersicht aller Apps (für Foto)', run: openSheet }].concat(allApps.filter(isUserApp).map(function (app) {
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
    if (animating) { log('Messung läuft noch'); return; }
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
      log(label + ' -> ' + Math.round((frames - 1) * 1000 / t) + ' Bilder/s');
    }
    window.requestAnimationFrame(step);
  }

  function loadGraphics() {
    setGroup('Grafik', [
      { label: 'Glas ohne Unschärfe', run: function () { measure('ohne Unschärfe', ''); } },
      { label: 'Glas auf weichgezeichnetem Hintergrund', run: function () { measure('filter: blur', 'blur'); } },
      { label: 'Glas mit Live-Unschärfe', run: function () { measure('backdrop-filter', 'backdrop'); } }
    ]);
    log('filter: ' + supports(['filter', 'webkitFilter']) +
      ', backdrop-filter: ' + supports(['backdropFilter', 'webkitBackdropFilter']) +
      ', flex: ' + supports(['flexWrap', 'webkitFlexWrap']) +
      ', grid: ' + supports(['gridTemplateColumns']));
  }

  /* ---------- Start und Tasten ---------- */

  function onKey(event) {
    var video = document.body.className === 'video';
    if (video) { note('Taste ' + event.keyCode); }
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
        if (video) { hideSource('Zurück-Taste'); } else { guard('exit', exitApp); }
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
    guard('Speicher', function () { last = localStorage.getItem('starttest'); });
    log(navigator.userAgent);
    loadGraphics();
    if (typeof tizen === 'undefined') { log('Keine Tizen-Schnittstelle vorhanden'); return; }
    guard('Version', function () {
      $('platform').textContent = 'Tizen ' + tizen.systeminfo.getCapability('http://tizen.org/feature/platform.version');
    });
    loadSources();
    loadApps();
    if (last) { log('--- letzter Test ---\n' + last); }
  }

  document.addEventListener('keydown', onKey);
  ['visibilitychange', 'webkitvisibilitychange'].forEach(function (type) {
    document.addEventListener(type, function () {
      note(document.hidden || document.webkitHidden ? 'Test wurde verdeckt' : 'Test wieder sichtbar');
    });
  });
  window.probeStart = start;
  start();
}());
