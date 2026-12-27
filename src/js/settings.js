/* Einstellungen als Seitenleiste. Jede Seite liefert Titel und Zeilen, der Rest ist gemeinsame Bedienung. */
(function (L) {
  'use strict';

  var ROW = 90;
  var VISIBLE = 8;
  var stack = [];      // offene Seiten: { build, index, first }
  var page = null;     // aufgebaute oberste Seite
  var nodes = [];
  var moving = null;   // Schlüssel der Kachel, die gerade verschoben wird
  var input = null;    // offenes Eingabefeld beim Umbenennen
  var renaming = null; // Schlüssel der Kachel dazu

  function top() { return stack[stack.length - 1]; }

  function go(build) {
    stack.push({ build: build, index: 0, first: 0 });
    render();
  }

  function back() {
    stack.pop();
    if (stack.length) { render(); } else { close(); }
  }

  /* ---------- Seiten ---------- */

  function onOff(on) { return on ? 'An' : 'Aus'; }

  // Zeile, deren Wert sich mit Links und Rechts ändern lässt
  function choice(label, hint, options, index, pick) {
    function step(by) {
      var next = index + by;
      if (next >= 0 && next < options.length) { pick(next); render(); }
    }
    return {
      label: label, hint: hint,
      value: (index > 0 ? '‹  ' : '') + options[index] + (index < options.length - 1 ? '  ›' : ''),
      left: function () { step(-1); }, right: function () { step(1); },
      ok: function () { pick((index + 1) % options.length); render(); }
    };
  }

  function mainPage() {
    var levels = [0, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100];
    var sizes = L.store.sizes;
    var hasTvIcons = L.store.apps().some(function (app) { return app.icon; });
    var rows = [
      { label: 'Kacheln', value: '›', hint: 'Hinzufügen, ausblenden, umbenennen und verschieben', ok: function () { go(tilesPage); } },
      { label: 'Hintergrund', value: L.wallpaper.find(L.store.get('background')).name + '  ›', hint: 'Bild für den gesamten Bildschirm wählen', ok: function () { go(backgroundPage); } },
      choice('Transparenz', 'Wie stark der Hintergrund durch das Glas scheint', levels.map(function (n) { return n + ' %'; }),
        Math.max(0, levels.indexOf(L.store.get('transparency'))), function (i) { L.store.set('transparency', levels[i]); }),
      choice('Kachelgröße', 'Höchstens sechs Kacheln pro Reihe', sizes.map(function (size) { return size.name; }),
        sizes.indexOf(L.store.size()), function (i) { L.store.set('size', sizes[i].key); }),
      { label: 'Uhr und Datum', value: onOff(L.store.get('clock')), hint: 'Anzeige oben links', ok: function () { L.store.set('clock', !L.store.get('clock')); render(); } }
    ];
    if (hasTvIcons) {
      rows.push({
        label: 'App-Logos', value: L.store.get('logos') === 'tv' ? 'Vom Fernseher' : 'Mitgeliefert', hint: 'Symbole der installierten Apps oder die Logos des Launchers',
        ok: function () { L.store.set('logos', L.store.get('logos') === 'tv' ? 'eigen' : 'tv'); render(); }
      });
    }
    rows.push({ label: 'Zurücksetzen', value: '›', hint: 'Kacheln und Darstellung auf den Anfangszustand setzen', ok: function () { go(resetPage); } });
    return { title: 'Einstellungen', rows: rows };
  }

  function resetPage() {
    return {
      title: 'Zurücksetzen?',
      rows: [
        { label: 'Abbrechen', hint: 'Alles bleibt, wie es ist', ok: back },
        { label: 'Alles zurücksetzen', hint: 'Eigene Hintergrundbilder bleiben gespeichert', ok: function () { L.store.reset(); L.wallpaper.apply(); back(); L.toast('Der Anfangszustand ist wiederhergestellt.'); } }
      ]
    };
  }

  function stateOf(tile) {
    if (!tile.available) { return tile.visible ? 'Sichtbar, nicht installiert' : 'Nicht installiert'; }
    return tile.visible ? 'Sichtbar' : 'Ausgeblendet';
  }

  function tilesPage() {
    var rows = L.store.tiles().map(function (tile) {
      return {
        key: tile.key, label: tile.name, value: tile.key === moving ? '▲ ▼' : stateOf(tile), tile: tile,
        hint: tile.key === moving ? 'Mit Auf und Ab verschieben, OK zum Ablegen' : 'OK öffnet die Optionen dieser Kachel',
        ok: function () { go(function () { return tilePage(tile.key); }); }
      };
    });
    rows.unshift(
      { label: 'App hinzufügen', value: '›', hint: 'Installierte Apps, die noch keine Kachel haben', ok: function () { go(appsPage); } },
      { label: 'HDMI-Quelle hinzufügen', value: '›', hint: 'Zum Beispiel für einen Receiver oder Blu-ray-Player', ok: function () { go(hdmiPage); } }
    );
    return { title: 'Kacheln', rows: rows };
  }

  function tilePage(key) {
    var tile = L.store.tile(key);
    var ports = [1, 2, 3, 4];
    var rows = [
      { label: tile.visible ? 'Ausblenden' : 'Einblenden', hint: tile.available ? 'Die Kachel bleibt in den Einstellungen erhalten' : 'Diese App wurde auf dem Gerät nicht gefunden', ok: function () { L.store.show(key, !tile.visible); render(); } },
      { label: 'Umbenennen', hint: 'Leer lassen für den ursprünglichen Namen', ok: function () { rename(tile); } },
      { label: 'Verschieben', hint: 'Reihenfolge auf der Startseite ändern', ok: function () { moving = key; back(); focusKey(key); } }
    ];
    if (tile.kind === 'hdmi') {
      rows.push(choice('Anschluss', 'HDMI-Buchse, an der das Gerät steckt', ports.map(function (n) { return 'HDMI ' + n; }), tile.port - 1, function (i) { L.store.setPort(key, ports[i]); }));
    }
    if (tile.removable) {
      rows.push({ label: 'Entfernen', hint: 'Löscht nur die Kachel, nicht die App', ok: function () { L.store.remove(key); back(); } });
    }
    return { title: tile.name, rows: rows };
  }

  function appsPage() {
    var rows = L.store.addableApps().map(function (app) {
      return { label: app.name, hint: 'OK legt eine Kachel am Ende an', ok: function () { L.store.addApp(app); back(); focusKey('app:' + app.id); } };
    });
    if (!rows.length) { rows = [{ label: 'Alle Apps haben schon eine Kachel', hint: '', ok: back }]; }
    return { title: 'App hinzufügen', rows: rows };
  }

  function hdmiPage() {
    return {
      title: 'HDMI-Quelle hinzufügen',
      rows: [1, 2, 3, 4].map(function (port) {
        return { label: 'HDMI ' + port, hint: 'Den Namen kannst du danach ändern', ok: function () { var key = L.store.addHdmi(port); back(); focusKey(key); } };
      })
    };
  }

  function backgroundPage() {
    var active = L.wallpaper.find(L.store.get('background'));
    var rows = L.wallpaper.list().map(function (item) {
      return {
        label: item.name, thumb: item.thumb, value: item.key === active.key ? 'Aktiv' : '', hint: 'OK übernimmt dieses Bild',
        ok: function () { L.store.set('background', item.key); L.wallpaper.apply(); render(); }
      };
    });
    if (L.platform.pickImage) {
      rows.push({
        label: 'Eigenes Bild hinzufügen', value: '›', hint: 'Wird auf 1920 × 1080 zugeschnitten',
        ok: function () {
          L.platform.pickImage(function (url, name) {
            L.wallpaper.add(url, name, function (error) { L.toast(error || 'Das Bild ist hinzugefügt.'); if (stack.length) { render(); } });
          });
        }
      });
    }
    if (active.own) {
      rows.push({ label: 'Aktives eigenes Bild entfernen', hint: active.name, ok: function () { L.wallpaper.remove(active.key); render(); } });
    }
    return { title: 'Hintergrund', rows: rows };
  }

  /* ---------- Umbenennen ---------- */

  function rename(tile) {
    var label = nodes[top().index].querySelector('.line-label');
    renaming = tile.key;
    input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 40;
    input.value = tile.name;
    label.textContent = '';
    label.appendChild(input);
    L.$('panel-hint').textContent = 'OK speichert, Zurück bricht ab';
    input.focus();
    input.select();
  }

  function finishRename(keep) {
    var field = input;
    input = null;
    field.blur();
    if (keep) { L.store.rename(renaming, field.value); }
    render();
  }

  /* ---------- Darstellung ---------- */

  function line(row) {
    var node = L.el('div', 'line');
    var body = L.el('div', 'line-body');
    var thumb, image;
    node.appendChild(L.el('div', 'line-back'));
    if (row.tile || row.thumb) {
      thumb = L.el('div', 'line-thumb');
      if (row.thumb) {
        image = document.createElement('img');
        image.alt = '';
        image.src = row.thumb;
        thumb.appendChild(image);
      } else if (row.tile.art || row.tile.kind !== 'app') {
        L.home.face(row.tile, thumb);
      } else {
        thumb.appendChild(L.el('div', 'line-initial', row.tile.name.charAt(0)));
      }
      body.appendChild(thumb);
    }
    body.appendChild(L.el('div', 'line-label', row.label));
    if (row.value) { body.appendChild(L.el('div', 'line-value', row.value)); }
    node.appendChild(body);
    L.toggle(node, 'moving', !!row.key && row.key === moving);
    return node;
  }

  function render() {
    var container = L.$('panel-rows');
    page = top().build();
    container.innerHTML = '';
    nodes = page.rows.map(function (row, index) {
      var node = line(row);
      L.onPointer(node, function () { if (top().index !== index && !moving && !input) { select(index); } });
      node.addEventListener('click', function () { if (!input && !moving) { select(index); row.ok(); } else if (moving) { drop(); } });
      container.appendChild(node);
      return node;
    });
    L.$('panel-title').textContent = page.title;
    select(L.clamp(top().index, 0, page.rows.length - 1));
  }

  function select(index) {
    var view = top();
    view.index = index;
    view.first = L.clamp(view.first, Math.max(0, index - VISIBLE + 1), index);
    view.first = Math.min(view.first, Math.max(0, nodes.length - VISIBLE));
    nodes.forEach(function (node, i) { L.toggle(node, 'on', i === index); });
    L.transform(L.$('panel-rows'), 'translate3d(0,' + -view.first * ROW + 'px,0)');
    L.$('panel-hint').textContent = page.rows[index].hint || '';
  }

  function focusKey(key) {
    page.rows.forEach(function (row, index) { if (row.key === key) { select(index); } });
  }

  function drop() {
    moving = null;
    render();
  }

  /* ---------- Bedienung ---------- */

  function key(action) {
    var index = top().index;
    var row = page.rows[index];
    if (moving) {
      if (action === 'up' || action === 'down') {
        L.store.move(moving, action === 'up' ? -1 : 1);
        render();
        focusKey(moving);
      }
      if (action === 'ok' || action === 'back') { drop(); }
      return;
    }
    if (action === 'up' && index > 0) { select(index - 1); }
    if (action === 'down' && index < nodes.length - 1) { select(index + 1); }
    if (action === 'left' && row.left) { row.left(); }
    if (action === 'right' && row.right) { row.right(); }
    if (action === 'ok') { row.ok(); }
    if (action === 'back') { back(); }
  }

  function close() {
    stack = [];
    moving = null;
    L.$('panel').classList.remove('open');
    L.$('home').classList.remove('behind');
    L.home.focusGear();
  }

  L.settings = {
    isOpen: function () { return stack.length > 0; },
    isTyping: function () { return !!input; },
    finishRename: finishRename,
    key: key,
    open: function () {
      L.$('panel-blur').style.backgroundPosition = '-1060px -60px';
      go(mainPage);
      L.$('panel').classList.add('open');
      L.$('home').classList.add('behind');
    }
  };
}(window.Launcher));
