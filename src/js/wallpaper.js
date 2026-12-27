/* Hintergründe: mitgelieferte Bilder, Bilder aus local/ und auf dem Gerät hinzugefügte. Die Unschärfe liegt immer als fertiges kleines Bild vor. */
(function (L) {
  'use strict';

  var LIST = 'launcher.images';
  var front = 'a';
  var current = null;

  function own() {
    try { return JSON.parse(localStorage.getItem(LIST)) || []; } catch (err) { return []; }
  }

  function list() {
    return L.bundledBackgrounds.concat(L.local.backgrounds).map(function (item) {
      var base = 'img/backgrounds/' + item.key;
      return { key: item.key, name: item.name, full: base + '.jpg', blur: base + '-blur.jpg', thumb: base + '-thumb.jpg' };
    }).concat(own().map(function (item) {
      return { key: item.key, name: item.name, own: true, full: item.full, blur: item.blur, thumb: item.thumb };
    }));
  }

  function find(key) {
    var all = list();
    return L.find(all, function (item) { return item.key === key; }) || all[0];
  }

  function apply() {
    var item = find(L.store.get('background'));
    var image;
    if (current === item.key) { return; }
    current = item.key;
    image = new Image();
    image.onload = function () {
      var next = front === 'a' ? 'b' : 'a';
      if (current !== item.key) { return; }
      L.$('wallpaper-' + next).style.backgroundImage = 'url("' + item.full + '")';
      L.$('wallpaper-' + next).classList.add('on');
      L.$('wallpaper-' + front).classList.remove('on');
      front = next;
      L.$('dock-blur').style.backgroundImage = 'url("' + item.blur + '")';
      L.$('panel-blur').style.backgroundImage = 'url("' + item.blur + '")';
    };
    image.src = item.full;
  }

  // Schneidet auf Zielgröße zu wie „background-size: cover“
  function draw(source, width, height) {
    var canvas = document.createElement('canvas');
    var scale = Math.max(width / source.width, height / source.height);
    canvas.width = width;
    canvas.height = height;
    canvas.getContext('2d').drawImage(source, (width - source.width * scale) / 2, (height - source.height * scale) / 2,
      source.width * scale, source.height * scale);
    return canvas;
  }

  function blurPass(input, output, width, height, radius) {
    // Mittelwert je Zeile, Ergebnis gedreht ablegen: zwei Durchläufe ergeben beide Richtungen
    var x, y, k, c, sum;
    var span = radius * 2 + 1;
    for (y = 0; y < height; y += 1) {
      for (c = 0; c < 3; c += 1) {
        sum = 0;
        for (k = -radius; k <= radius; k += 1) { sum += input[(y * width + L.clamp(k, 0, width - 1)) * 4 + c]; }
        for (x = 0; x < width; x += 1) {
          output[(x * height + y) * 4 + c] = sum / span;
          sum += input[(y * width + Math.min(x + radius + 1, width - 1)) * 4 + c] - input[(y * width + Math.max(x - radius, 0)) * 4 + c];
        }
      }
    }
  }

  function blurred(source) {
    var canvas = draw(source, 480, 270);
    var context = canvas.getContext('2d');
    var image = context.getImageData(0, 0, 480, 270);
    var a = new Float32Array(image.data);
    var b = new Float32Array(a.length);
    var i;
    for (i = 0; i < 3; i += 1) {
      blurPass(a, b, 480, 270, 11);
      blurPass(b, a, 270, 480, 11);
    }
    for (i = 0; i < a.length; i += 1) { image.data[i] = i % 4 === 3 ? 255 : Math.round(a[i]); }
    context.putImageData(image, 0, 0);
    return canvas;
  }

  function add(url, name, done) {
    var image = new Image();
    image.onerror = function () { done('Dieses Bild lässt sich nicht lesen.'); };
    image.onload = function () {
      var full = draw(image, 1920, 1080);
      var images = own();
      var item = {
        key: 'own-' + Date.now(), name: name || 'Eigenes Bild',
        full: full.toDataURL('image/jpeg', 0.8), blur: blurred(full).toDataURL('image/jpeg', 0.86), thumb: draw(full, 320, 180).toDataURL('image/jpeg', 0.8)
      };
      images.push(item);
      try { localStorage.setItem(LIST, JSON.stringify(images)); } catch (err) {
        done('Der Speicher ist voll. Entferne zuerst ein eigenes Bild.');
        return;
      }
      L.store.set('background', item.key);
      apply();
      done(null);
    };
    image.src = url;
  }

  function remove(key) {
    localStorage.setItem(LIST, JSON.stringify(own().filter(function (item) { return item.key !== key; })));
    if (L.store.get('background') === key) { L.store.set('background', L.bundledBackgrounds[0].key); }
    apply();
  }

  L.wallpaper = { list: list, find: find, apply: apply, add: add, remove: remove };
}(window.Launcher));
