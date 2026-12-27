/* Settings side panel. Each page provides a title and rows, everything else is shared. */
(function (L) {
  'use strict';

  var ROW = 90;
  var VISIBLE = 8;
  var stack = [];      // open pages: { build, index, first }
  var page = null;     // top page as built
  var nodes = [];
  var moving = null;   // key of the tile being moved
  var input = null;    // open text field while renaming
  var renaming = null; // key of the tile being renamed

  function top() { return stack[stack.length - 1]; }

  function go(build) {
    stack.push({ build: build, index: 0, first: 0 });
    render();
  }

  function back() {
    stack.pop();
    if (stack.length) { render(); } else { close(); }
  }

  /* ---------- Pages ---------- */

  function onOff(on) { return on ? L.text.on : L.text.off; }

  // Row whose value changes with left and right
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
      { label: L.text.tiles, value: '›', hint: L.text.tilesHint, ok: function () { go(tilesPage); } },
      { label: L.text.background, value: L.wallpaper.find(L.store.get('background')).name + '  ›', hint: L.text.backgroundHint, ok: function () { go(backgroundPage); } },
      { label: L.text.motion, value: onOff(L.store.get('motion')), hint: L.text.motionHint, ok: function () { L.store.set('motion', !L.store.get('motion')); L.wallpaper.apply(); render(); } },
      choice(L.text.transparency, L.text.transparencyHint, levels.map(function (n) { return n + ' %'; }),
        Math.max(0, levels.indexOf(L.store.get('transparency'))), function (i) { L.store.set('transparency', levels[i]); }),
      choice(L.text.tileSize, L.text.tileSizeHint, sizes.map(function (size) { return size.name; }),
        sizes.indexOf(L.store.size()), function (i) { L.store.set('size', sizes[i].key); }),
      { label: L.text.clock, value: onOff(L.store.get('clock')), hint: L.text.clockHint, ok: function () { L.store.set('clock', !L.store.get('clock')); render(); } }
    ];
    if (hasTvIcons) {
      rows.push({
        label: L.text.logos, value: L.store.get('logos') === 'tv' ? L.text.logosTv : L.text.logosBundled, hint: L.text.logosHint,
        ok: function () { L.store.set('logos', L.store.get('logos') === 'tv' ? 'bundled' : 'tv'); render(); }
      });
    }
    if (L.platform.autoStart) {
      rows.push({
        label: L.text.autoStart, value: onOff(L.platform.autoStart.get()), hint: L.text.autoStartHint,
        ok: function () { L.platform.autoStart.set(!L.platform.autoStart.get()); render(); }
      });
    }
    rows.push({ label: L.text.reset, value: '›', hint: L.text.resetHint, ok: function () { go(resetPage); } });
    return { title: L.text.settings, rows: rows };
  }

  function resetPage() {
    return {
      title: L.text.resetTitle,
      rows: [
        { label: L.text.cancel, hint: L.text.cancelHint, ok: back },
        { label: L.text.resetAll, hint: L.text.resetAllHint, ok: function () { L.store.reset(); L.wallpaper.apply(); back(); L.toast(L.text.resetDone); } }
      ]
    };
  }

  function stateOf(tile) {
    if (!tile.available) { return tile.visible ? L.text.visibleNotInstalled : L.text.notInstalled; }
    return tile.visible ? L.text.visible : L.text.hidden;
  }

  function tilesPage() {
    var rows = L.store.tiles().map(function (tile) {
      return {
        key: tile.key, label: tile.name, value: tile.key === moving ? '▲ ▼' : stateOf(tile), tile: tile,
        hint: tile.key === moving ? L.text.moveHint : L.text.tileHint,
        ok: function () { go(function () { return tilePage(tile.key); }); }
      };
    });
    if (!L.platform.noInputs) { rows.unshift({ label: L.text.addHdmi, value: '›', hint: L.text.addHdmiHint, ok: function () { go(hdmiPage); } }); }
    rows.unshift({ label: L.text.addApp, value: '›', hint: L.text.addAppHint, ok: function () { go(appsPage); } });
    return { title: L.text.tiles, rows: rows };
  }

  function tilePage(key) {
    var tile = L.store.tile(key);
    var ports = [1, 2, 3, 4];
    var rows = [
      { label: tile.visible ? L.text.hide : L.text.show, hint: tile.available ? L.text.hideHint : L.text.notFoundHint, ok: function () { L.store.show(key, !tile.visible); render(); } },
      { label: L.text.rename, hint: L.text.renameHint, ok: function () { rename(tile); } },
      { label: L.text.move, hint: L.text.moveTileHint, ok: function () { moving = key; back(); focusKey(key); } }
    ];
    if (tile.kind === 'hdmi') {
      rows.push(choice(L.text.port, L.text.portHint, ports.map(function (n) { return 'HDMI ' + n; }), tile.port - 1, function (i) { L.store.setPort(key, ports[i]); }));
    }
    if (tile.removable) {
      rows.push({ label: L.text.remove, hint: L.text.removeHint, ok: function () { L.store.remove(key); back(); } });
    }
    return { title: tile.name, rows: rows };
  }

  function appsPage() {
    var rows = L.store.addableApps().map(function (app) {
      return { label: app.name, hint: L.text.appHint, ok: function () { L.store.addApp(app); back(); focusKey('app:' + app.id); } };
    });
    if (!rows.length) { rows = [{ label: L.text.noMoreApps, hint: '', ok: back }]; }
    return { title: L.text.addApp, rows: rows };
  }

  function hdmiPage() {
    return {
      title: L.text.addHdmi,
      rows: [1, 2, 3, 4].map(function (port) {
        return { label: 'HDMI ' + port, hint: L.text.hdmiHint, ok: function () { var key = L.store.addHdmi(port); back(); focusKey(key); } };
      })
    };
  }

  function backgroundPage() {
    var active = L.wallpaper.find(L.store.get('background'));
    var rows = L.wallpaper.list().map(function (item) {
      return {
        label: item.name, thumb: item.thumb, value: item.key === active.key ? L.text.active : '', hint: L.text.useImage,
        ok: function () { L.store.set('background', item.key); L.wallpaper.apply(); render(); }
      };
    });
    if (L.platform.pickImage) {
      rows.push({
        label: L.text.addImage, value: '›', hint: L.text.addImageHint,
        ok: function () {
          L.platform.pickImage(function (url, name) {
            L.wallpaper.add(url, name, function (error) { L.toast(error || L.text.imageAdded); if (stack.length) { render(); } });
          });
        }
      });
    }
    if (active.own) {
      rows.push({ label: L.text.removeImage, hint: active.name, ok: function () { L.wallpaper.remove(active.key); render(); } });
    }
    return { title: L.text.background, rows: rows };
  }

  /* ---------- Renaming ---------- */

  function rename(tile) {
    var label = nodes[top().index].querySelector('.line-label');
    renaming = tile.key;
    input = document.createElement('input');
    input.type = 'text';
    input.maxLength = 40;
    input.value = tile.name;
    label.textContent = '';
    label.appendChild(input);
    L.$('panel-hint').textContent = L.text.renameKeys;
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

  /* ---------- Rendering ---------- */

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

  /* ---------- Keys ---------- */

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
