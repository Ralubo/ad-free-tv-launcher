/* PC-Browser: stellt einen Fernseher nach, damit sich die Oberfläche mit der Tastatur testen lässt.
   Standard sind die am UE43JU6050 gefundenen Apps. Mit ?alle=1 gelten alle bekannten Apps als installiert. */
window.Launcher = window.Launcher || {};

Launcher.platform = (function (L) {
  'use strict';

  var TV_APPS = [
    ['11101200001.Netflix', 'Netflix'], ['111299001912.YouTube', 'YouTube'],
    ['111399000990.Amazon_Instant_Video', 'Amazon Video'], ['SrAoJxGQUf.ARD', 'ARD Mediathek'],
    ['yPSlpvfeTf.ZDFmediathek', 'ZDF mediathek'], ['8HwqClkwtp.DAZN', 'DAZN'],
    ['Mo5FtpAjGy.Skyonline', 'Sky Ticket'], ['vbUQClczfR.Wuakitv', 'Rakuten TV'],
    ['Kbeo5u275B.maxdome', 'maxdome'], ['vYlbEeT4gk.ChiliTizen', 'CHILI'], ['org.tizen.browser', 'Web Browser']
  ];
  var EXTRA_APPS = [
    ['MCmYXNxgcu.DisneyPlus', 'Disney+'], ['beispiel01.HBOMax', 'HBO Max'],
    ['beispiel02.RTLplus', 'RTL+'], ['beispiel03.Spotify', 'Spotify']
  ];

  function show(title) {
    var node = L.el('div');
    node.id = 'simulation';
    node.appendChild(L.el('div', 'big', title));
    node.appendChild(L.el('div', 'small', 'Vorschau im Browser. Mit Esc geht es zurück zum Launcher.'));
    L.$('stage').appendChild(node);
    function close() {
      node.parentNode.removeChild(node);
      L.keyTrap = null;
    }
    node.addEventListener('click', close);
    L.keyTrap = function (action) { if (action === 'back') { close(); } };
  }

  function pickImage(done) {
    var input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.addEventListener('change', function () {
      var reader = new FileReader();
      if (!input.files[0]) { return; }
      reader.onload = function () { done(reader.result, input.files[0].name.replace(/\.[^.]+$/, '')); };
      reader.readAsDataURL(input.files[0]);
    });
    input.click();
  }

  return {
    name: 'browser',
    fitToWindow: true,
    appIds: {}, // die nachgestellten Apps werden am Namen erkannt
    getApps: function (done) {
      var list = /[?&]alle=1/.test(location.search) ? TV_APPS.concat(EXTRA_APPS) : TV_APPS;
      done(list.map(function (app) { return { id: app[0], name: app[1], icon: null }; }));
    },
    launchApp: function (app, done) { done(null); show(app.name + ' öffnet sich'); },
    openInput: function (type, port, done) {
      done(null);
      show(type === 'TV' ? 'Umschalten auf den TV-Empfang' : 'Umschalten auf HDMI ' + port);
    },
    exit: function () { L.toast('Auf dem Fernseher schließt „Zurück“ hier den Launcher.'); },
    pickImage: pickImage
  };
}(window.Launcher));
