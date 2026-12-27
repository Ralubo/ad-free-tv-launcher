/* Startseite: Uhr, Einstellungsknopf und Dock mit den Kacheln */
(function (L) {
  'use strict';

  var COLUMNS = 6;
  var VISIBLE_ROWS = 2;
  var GAP = 28;
  var PAD_TOP = 34;
  var PAD_BOTTOM = 20;
  var NAME_SPACE = 70;
  var DAYS = ['Sonntag', 'Montag', 'Dienstag', 'Mittwoch', 'Donnerstag', 'Freitag', 'Samstag'];
  var MONTHS = ['Januar', 'Februar', 'März', 'April', 'Mai', 'Juni', 'Juli', 'August', 'September', 'Oktober', 'November', 'Dezember'];

  var tiles = [];
  var nodes = [];
  var rows = [];       // je Zeile die Indizes ihrer Kacheln
  var focus = 0;       // Index der Kachel, -1 für den Einstellungsknopf
  var column = 0;      // gemerkte waagerechte Position für Auf und Ab
  var firstRow = 0;
  var clockTimer = null;
  var busy = false;

  /* ---------- Uhr ---------- */

  function tick() {
    var now = new Date();
    function two(n) { return (n < 10 ? '0' : '') + n; }
    L.$('time').textContent = two(now.getHours()) + ':' + two(now.getMinutes());
    L.$('date').textContent = DAYS[now.getDay()] + ', ' + now.getDate() + '. ' + MONTHS[now.getMonth()];
    clearTimeout(clockTimer);
    if (L.store.get('clock') && !document.hidden && !document.webkitHidden) {
      clockTimer = setTimeout(tick, 60050 - (now.getSeconds() * 1000 + now.getMilliseconds()));
    }
  }

  /* ---------- Kacheln ---------- */

  // Inhalt einer Kachel, auch für die kleinen Bilder in den Einstellungen
  function face(tile, parent) {
    var image;
    var tvIcon = tile.app && tile.app.icon && L.store.get('logos') === 'tv';
    if (tvIcon || tile.art) {
      image = document.createElement('img');
      image.alt = '';
      image.className = tvIcon ? 'tv-icon' : '';
      image.onerror = function () {
        image.onerror = null;
        parent.removeChild(image);
        if (tvIcon) { tile.app = null; } else { tile.art = null; }
        face(tile, parent);
      };
      image.src = tvIcon ? tile.app.icon : 'img/tiles/' + tile.art + '.png';
      parent.appendChild(image);
    } else if (L.glyphs[tile.kind]) {
      parent.insertAdjacentHTML('beforeend', L.glyphs[tile.kind]);
    } else {
      parent.appendChild(L.el('div', 'tile-text', tile.name));
    }
  }

  function build(tile, size) {
    var node = L.el('div', 'tile');
    var box = L.el('div', 'tile-box');
    var front = L.el('div', 'tile-face');
    var name = L.el('div', 'tile-name', tile.name);
    node.style.width = (size.w + GAP) + 'px';
    node.style.height = (size.h + NAME_SPACE) + 'px';
    box.style.width = size.w + 'px';
    box.style.height = size.h + 'px';
    name.style.top = (size.h + 12) + 'px';
    face(tile, front);
    if (tile.kind === 'hdmi' && !tile.art) { front.appendChild(L.el('div', 'tile-badge', String(tile.port))); }
    front.appendChild(L.el('div', 'tile-sheen'));
    box.appendChild(front);
    box.appendChild(L.el('span', 'ring'));
    node.appendChild(box);
    node.appendChild(name);
    return node;
  }

  function render() {
    var size = L.store.size();
    var focused = tiles[focus] && tiles[focus].key;
    var container = L.$('dock-rows');
    var dock = L.$('dock');
    var transparency = L.store.get('transparency') / 100;
    var width, height, left;

    tiles = L.store.visibleTiles();
    nodes = [];
    rows = arrange(tiles.length);
    container.innerHTML = '';
    container.style.paddingTop = PAD_TOP + 'px';
    rows.forEach(function () { container.appendChild(L.el('div', 'row')); });
    tiles.forEach(function (tile, index) {
      var node = build(tile, size);
      container.childNodes[rowOf(index)].appendChild(node);
      nodes.push(node);
      L.onPointer(node, function () { if (focus !== index && !L.settings.isOpen()) { setFocus(index); } });
      node.addEventListener('click', function () { if (!L.settings.isOpen()) { setFocus(index); open(); } });
    });

    width = Math.max(3, rows.length ? rows[rows.length - 1].length : 0) * (size.w + GAP) + GAP * 2;
    height = PAD_TOP + PAD_BOTTOM + Math.max(1, Math.min(rows.length, VISIBLE_ROWS)) * (size.h + NAME_SPACE);
    left = Math.round((1920 - width) / 2);
    dock.style.width = width + 'px';
    dock.style.height = height + 'px';
    dock.style.left = left + 'px';
    L.$('dock-blur').style.backgroundPosition = -left + 'px ' + -(1080 - 80 - height) + 'px';
    L.$('dock-blur').style.opacity = 1 - transparency * transparency * 0.85;
    L.$('dock-tint').style.opacity = 0.56 - transparency * 0.46;
    L.$('dock-empty').style.display = tiles.length ? 'none' : 'block';
    L.$('clock').style.display = L.store.get('clock') ? 'block' : 'none';
    tick();

    // Der Fokus bleibt auf derselben Kachel, auch wenn sie verschoben wurde
    tiles.forEach(function (tile, index) { if (tile.key === focused) { focus = index; } });
    setFocus(tiles.length ? L.clamp(focus, -1, tiles.length - 1) : -1);
  }

  // Verteilt die Kacheln gleichmäßig auf so wenige Reihen wie nötig, der Rest kommt nach unten: 7 = 3 + 4, 8 = 4 + 4
  function arrange(count) {
    var total = Math.ceil(count / COLUMNS);
    var result = [];
    var next = 0;
    var row, end;
    for (row = 0; row < total; row += 1) {
      result.push([]);
      end = next + Math.floor((count - next) / (total - row));
      while (next < end) { result[row].push(next); next += 1; }
    }
    return result;
  }

  function rowOf(index) {
    var row = 0;
    while (rows[row].indexOf(index) < 0) { row += 1; }
    return row;
  }

  // Mitte einer Kachel in Kachelbreiten, gemessen ab der Bildschirmmitte
  function centerOf(index) {
    var list = rows[rowOf(index)];
    return index - list[0] - (list.length - 1) / 2;
  }

  function setFocus(index, keepColumn) {
    var row;
    focus = index;
    nodes.forEach(function (node, i) { L.toggle(node, 'on', i === index); });
    L.toggle(L.$('gear'), 'on', index < 0);
    if (index < 0) { return; }
    if (!keepColumn) { column = centerOf(index); }
    row = rowOf(index);
    firstRow = L.clamp(firstRow, Math.max(0, row - VISIBLE_ROWS + 1), row);
    firstRow = Math.min(firstRow, Math.max(0, rows.length - VISIBLE_ROWS));
    rows.forEach(function (list, i) { L.toggle(nodes[list[0]].parentNode, 'past', i < firstRow); });
    L.transform(L.$('dock-rows'), 'translate3d(0,' + -firstRow * (L.store.size().h + NAME_SPACE) + 'px,0)');
  }

  function nearest(row) {
    return rows[row].reduce(function (best, index) {
      return Math.abs(centerOf(index) - column) < Math.abs(centerOf(best) - column) ? index : best;
    });
  }

  /* ---------- Aktionen ---------- */

  function open() {
    var tile = tiles[focus];
    function done(error) {
      busy = false;
      if (error) { L.toast(error); }
    }
    if (focus < 0) { L.settings.open(); return; }
    if (busy) { return; }
    if (!tile.available) { L.toast(tile.name + ' ist auf diesem Gerät nicht installiert.'); return; }
    busy = true;
    if (tile.kind === 'app') { L.platform.launchApp(tile.app, done); } else { L.platform.openInput(tile.kind === 'tv' ? 'TV' : 'HDMI', tile.port, done); }
  }

  function key(action) {
    var row = focus < 0 ? -1 : rowOf(focus);
    if (action === 'ok') { open(); }
    if (action === 'back') { L.platform.exit(); }
    if (action === 'left' && focus > 0 && rowOf(focus - 1) === row) { setFocus(focus - 1); }
    if (action === 'right' && focus >= 0 && focus < tiles.length - 1 && rowOf(focus + 1) === row) { setFocus(focus + 1); }
    if (action === 'up' && row >= 0) { setFocus(row ? nearest(row - 1) : -1, true); }
    if (action === 'down' && row < rows.length - 1) { setFocus(nearest(row + 1), true); }
  }

  L.home = { render: render, key: key, tick: tick, face: face, focusGear: function () { setFocus(-1); } };
}(window.Launcher));
