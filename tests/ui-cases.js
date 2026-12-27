/* Läuft im Browser gegen den gebauten Launcher, gestartet von ui.test.js */
window.addEventListener('load', async () => {
  const results = [];
  const L = window.Launcher;
  const codes = { l: 37, u: 38, r: 39, d: 40, o: 13, b: 27 };
  const $ = (selector) => document.querySelector(selector);
  const press = (keys) => {
    for (const key of keys) {
      const event = new KeyboardEvent('keydown', { bubbles: true, cancelable: true });
      Object.defineProperty(event, 'keyCode', { value: codes[key] });
      (document.activeElement || document).dispatchEvent(event);
    }
  };
  const focus = () => ($('.tile.on .tile-name') || { textContent: $('#gear.on') ? 'EINSTELLUNGEN' : '' }).textContent;
  const names = () => [...document.querySelectorAll('.tile-name')].map((node) => node.textContent);
  const rows = () => [...document.querySelectorAll('.row')].map((row) => row.childNodes.length).join('+');
  const app = () => ($('#simulation .big') || {}).textContent;
  const line = () => $('.line.on .line-label').textContent;
  const go = (label) => {
    press('u'.repeat(40));
    for (let i = 0; i < 40 && line() !== label; i += 1) { press('d'); }
    if (line() !== label) { throw new Error(`Zeile „${label}“ fehlt`); }
  };
  const is = (name, actual, expected) => results.push({ name, ok: actual === expected, actual, expected });

  try {
    await new Promise((done) => { setTimeout(done, 300); });
    is('Standardkacheln', names().join(), 'PS5,PS4,Netflix,Prime Video,YouTube,ARD Mediathek,ZDF Mediathek,Live TV');
    is('Anordnung 8', rows(), '4+4');
    is('Startfokus', focus(), 'PS5');
    press('lrrrrr'); is('Rand rechts', focus(), 'Prime Video');
    press('d'); is('nach unten', focus(), 'Live TV');
    press('o'); is('Live TV öffnet', app(), 'Umschalten auf den TV-Empfang'); press('b'); is('zurück', app(), undefined);
    press('uo'); is('App öffnet', app(), 'Amazon Video öffnet sich'); press('b');
    press('lllo'); is('PS5 öffnet', app(), 'Umschalten auf HDMI 1'); press('b');
    press('u'); is('Einstellungsknopf', focus(), 'EINSTELLUNGEN');
    press('oo'); go('Netflix'); press('oo'); is('ausgeblendet', names().includes('Netflix'), false); is('Anordnung 7', rows(), '3+4');
    press('o'); go('Umbenennen'); press('o'); $('.line input').value = '<b>Filme</b>'; press('o');
    is('umbenannt, kein HTML', names()[2], '<b>Filme</b>');
    press('o'); $('.line input').value = 'x'; press('b'); is('Umbenennen abgebrochen', names()[2], '<b>Filme</b>');
    press('o'); $('.line input').value = ''; press('o'); is('leerer Name stellt zurück', names()[2], 'Netflix');
    go('Verschieben'); press('ouuo'); is('verschoben', names().slice(0, 3).join(), 'Netflix,PS5,PS4');
    go('App hinzufügen'); press('o'); go('DAZN'); press('o'); is('App hinzugefügt', names().includes('DAZN'), true); is('Anordnung 9', rows(), '4+5');
    go('HDMI-Quelle hinzufügen'); press('oddo'); go('HDMI 3'); press('o'); go('Anschluss'); press('r'); is('Anschluss geändert', names().includes('HDMI 4'), true);
    go('Entfernen'); press('o'); is('entfernt', names().includes('HDMI 4'), false);
    press('b'); go('Kachelgröße'); press('ll'); is('Kachelgröße', $('.tile-box').style.width, '192px'); press('rr');
    go('Uhr und Datum'); press('o'); is('Uhr aus', $('#clock').style.display, 'none'); press('o');
    go('Hintergrund'); press('o'); go('Ozean'); press('o'); is('Hintergrund', L.store.get('background'), 'ozean');
    press('bb'); is('geschlossen', focus(), 'EINSTELLUNGEN');
    L.store.tiles().forEach((tile) => L.store.show(tile.key, false)); is('Hinweis ohne Kacheln', $('#dock-empty').style.display, 'block');
    L.store.reset(); L.platform.getApps((apps) => { apps.forEach((item) => { if (!L.store.tiles().some((tile) => tile.app && tile.app.id === item.id)) { L.store.addApp(item); } }); });
    is('Anordnung über zwei Reihen', rows(), '4+5+5');
    is('keine fehlenden Bilder', [...document.images].filter((image) => image.complete && !image.naturalWidth).length, 0);
    const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 1600; canvas.getContext('2d').fillRect(0, 0, 900, 1600);
    is('eigenes Bild', await new Promise((done) => { L.wallpaper.add(canvas.toDataURL(), 'Test', done); }), null);
    is('eigenes Bild aktiv', L.wallpaper.find(L.store.get('background')).name, 'Test');
  } catch (error) { results.push({ name: 'Ablauf', ok: false, actual: String(error.stack) }); }
  const output = document.createElement('script');
  output.type = 'application/json';
  output.id = 'results';
  output.textContent = encodeURIComponent(JSON.stringify(results));
  document.body.appendChild(output);
});
