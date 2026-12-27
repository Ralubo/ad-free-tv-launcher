'use strict';
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const ROOT = path.join(__dirname, '..');
const read = (...parts) => fs.readFileSync(path.join(ROOT, ...parts), 'utf8');

// Führt Launcher-Dateien ohne Browser in einer abgeschotteten Umgebung aus
function sandbox(files, globals = {}) {
  const box = { console, ...globals };
  box.window = box;
  vm.createContext(box);
  files.forEach((file) => vm.runInContext(read(file), box, { filename: file }));
  return box;
}

module.exports = { ROOT, read, sandbox };
