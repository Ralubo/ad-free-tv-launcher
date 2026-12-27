/* PC browser: imitates a TV so the interface can be tested with a keyboard.
   Uses the apps found on the UE43JU6050. With ?all=1 every known app counts as installed. */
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
    ['MCmYXNxgcu.DisneyPlus', 'Disney+'], ['example01.HBOMax', 'HBO Max'],
    ['example02.RTLplus', 'RTL+'], ['example03.Spotify', 'Spotify']
  ];

  function show(title) {
    var node = L.el('div');
    node.id = 'simulation';
    node.appendChild(L.el('div', 'big', title));
    node.appendChild(L.el('div', 'small', L.text.previewHint));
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
    appIds: {}, // the imitated apps are recognised by name
    getApps: function (done) {
      var list = /[?&]all=1/.test(location.search) ? TV_APPS.concat(EXTRA_APPS) : TV_APPS;
      done(list.map(function (app) { return { id: app[0], name: app[1], icon: null }; }));
    },
    launchApp: function (app, done) { done(null); show(L.fill(L.text.previewApp, app.name)); },
    openInput: function (type, port, done) {
      done(null);
      show(type === 'TV' ? L.text.previewTv : L.fill(L.text.previewHdmi, port));
    },
    exit: function () { L.toast(L.text.previewExit); },
    pickImage: pickImage
  };
}(window.Launcher));
