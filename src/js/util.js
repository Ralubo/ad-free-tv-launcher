/* Small helpers. All code is ES5 because Tizen 2.3 does not understand newer JavaScript. */
window.Launcher = window.Launcher || {};

(function (L) {
  'use strict';

  var toastTimer = null;

  L.$ = function (id) { return document.getElementById(id); };

  L.el = function (tag, className, text) {
    var node = document.createElement(tag);
    if (className) { node.className = className; }
    if (text !== undefined) { node.textContent = text; }
    return node;
  };

  L.toggle = function (node, className, on) {
    if (on) { node.classList.add(className); } else { node.classList.remove(className); }
  };

  L.transform = function (node, value) {
    node.style.webkitTransform = value;
    node.style.transform = value;
  };

  L.find = function (list, test) {
    var i;
    for (i = 0; i < list.length; i += 1) { if (test(list[i])) { return list[i]; } }
    return null;
  };

  L.clamp = function (value, min, max) { return Math.max(min, Math.min(max, value)); };

  // Browsers report movement for a resting pointer when something changes underneath it.
  // Only a real movement may take the focus away from the keyboard.
  var pointer = null;
  L.onPointer = function (node, action) {
    node.addEventListener('mousemove', function (event) {
      var last = pointer;
      pointer = { x: event.screenX, y: event.screenY };
      if (last && (last.x !== pointer.x || last.y !== pointer.y)) { action(); }
    });
  };

  L.toast = function (text) {
    var node = L.$('toast');
    node.textContent = text;
    node.classList.add('on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { node.classList.remove('on'); }, 3600);
  };

  // Our own neutral symbols for inputs without a brand
  L.glyphs = {
    tv: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><rect x="4" y="11" width="32" height="21" rx="3.5"/><path d="M13 4l7 7 7-7M14 37h12"/></svg>',
    hdmi: '<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round" stroke-linecap="round"><path d="M4 13h32v9l-5 6H9l-5-6z"/><path d="M12 19.500h16"/></svg>'
  };
}(window.Launcher));
