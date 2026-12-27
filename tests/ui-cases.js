/* Runs in the browser against the built launcher, started by ui.test.js */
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
  const focus = () => ($('.tile.on .tile-name') || { textContent: $('#gear.on') ? 'SETTINGS' : '' }).textContent;
  const names = () => [...document.querySelectorAll('.tile-name')].map((node) => node.textContent);
  const rows = () => [...document.querySelectorAll('.row')].map((row) => row.childNodes.length).join('+');
  const app = () => ($('#simulation .big') || {}).textContent;
  const line = () => $('.line.on .line-label').textContent;
  const go = (label) => {
    press('u'.repeat(40));
    for (let i = 0; i < 40 && line() !== label; i += 1) { press('d'); }
    if (line() !== label) { throw new Error(`Row "${label}" is missing`); }
  };
  const is = (name, actual, expected) => results.push({ name, ok: actual === expected, actual, expected });

  try {
    await new Promise((done) => { setTimeout(done, 300); });
    is('default tiles', names().join(), 'PS5,PS4,Netflix,Prime Video,YouTube,ARD Mediathek,ZDF Mediathek,Live TV');
    is('layout 8', rows(), '4+4');
    is('initial focus', focus(), 'PS5');
    press('lrrrrr'); is('right edge', focus(), 'Prime Video');
    press('d'); is('down', focus(), 'Live TV');
    press('o'); is('live TV opens', app(), 'Switching to TV reception'); press('b'); is('back', app(), undefined);
    press('uo'); is('app opens', app(), 'Amazon Video opens'); press('b');
    press('lllo'); is('PS5 opens', app(), 'Switching to HDMI 1'); press('b');
    press('u'); is('settings button', focus(), 'SETTINGS');
    press('oo'); go('Netflix'); press('oo'); is('hidden', names().includes('Netflix'), false); is('layout 7', rows(), '3+4');
    press('o'); go('Rename'); press('o'); $('.line input').value = '<b>Movies</b>'; press('o');
    is('renamed, no HTML', names()[2], '<b>Movies</b>');
    press('o'); $('.line input').value = 'x'; press('b'); is('renaming cancelled', names()[2], '<b>Movies</b>');
    press('o'); $('.line input').value = ''; press('o'); is('empty name restores', names()[2], 'Netflix');
    go('Move'); press('ouuo'); is('moved', names().slice(0, 3).join(), 'Netflix,PS5,PS4');
    go('Add app'); press('o'); go('DAZN'); press('o'); is('app added', names().includes('DAZN'), true); is('layout 9', rows(), '4+5');
    go('Add HDMI source'); press('oddo'); go('HDMI 3'); press('o'); go('Port'); press('r'); is('port changed', names().includes('HDMI 4'), true);
    go('Remove'); press('o'); is('removed', names().includes('HDMI 4'), false);
    press('b'); go('Tile size'); press('ll'); is('tile size', $('.tile-box').style.width, '192px'); press('rr');
    go('Clock and date'); press('o'); is('clock off', $('#clock').style.display, 'none'); press('o');
    go('Moving background'); press('o'); is('moving background', getComputedStyle($('#wallpaper-a')).animationName, 'drift'); press('o'); is('still background', getComputedStyle($('#wallpaper-a')).animationName, 'none');
    go('Background'); press('o'); go('Ocean'); press('o'); is('background', L.store.get('background'), 'ocean');
    press('bb'); is('closed', focus(), 'SETTINGS');
    L.store.tiles().forEach((tile) => L.store.show(tile.key, false)); is('note without tiles', $('#dock-empty').style.display, 'block');
    L.store.reset(); L.platform.getApps((apps) => { apps.forEach((item) => { if (!L.store.tiles().some((tile) => tile.app && tile.app.id === item.id)) { L.store.addApp(item); } }); });
    is('layout beyond two rows', rows(), '4+5+5');
    is('no missing pictures', [...document.images].filter((image) => image.complete && !image.naturalWidth).length, 0);
    const canvas = document.createElement('canvas'); canvas.width = 900; canvas.height = 1600; canvas.getContext('2d').fillRect(0, 0, 900, 1600);
    is('own picture', await new Promise((done) => { L.wallpaper.add(canvas.toDataURL(), 'Test', done); }), null);
    is('own picture active', L.wallpaper.find(L.store.get('background')).name, 'Test');
  } catch (error) { results.push({ name: 'run', ok: false, actual: String(error.stack) }); }
  const output = document.createElement('script');
  output.type = 'application/json';
  output.id = 'results';
  output.textContent = encodeURIComponent(JSON.stringify(results));
  document.body.appendChild(output);
});
