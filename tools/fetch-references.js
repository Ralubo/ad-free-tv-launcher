/* Downloads the reference projects at the documented commits into references/ (ignored by Git).
   The commits are listed in THIRD_PARTY_NOTICES.md. Existing folders stay untouched. */
'use strict';
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const table = fs.readFileSync(path.join(ROOT, 'THIRD_PARTY_NOTICES.md'), 'utf8');

(async () => {
  for (const [, repo, commit] of table.matchAll(/\| \[([\w.-]+\/[\w.-]+)\]\([^)]+\) \| `([0-9a-f]{40})`/g)) {
    const name = repo.split('/')[1];
    const target = path.join(ROOT, 'references', name);
    if (fs.existsSync(target)) { console.log(`${name}: already there`); continue; }
    const response = await fetch(`https://codeload.github.com/${repo}/tar.gz/${commit}`);
    if (!response.ok) { throw new Error(`${repo}: HTTP ${response.status}`); }
    fs.mkdirSync(target, { recursive: true });
    fs.writeFileSync(path.join(target, '.archive.tgz'), Buffer.from(await response.arrayBuffer()));
    execFileSync('tar', ['-xzf', '.archive.tgz', '--strip-components=1'], { cwd: target });
    fs.rmSync(path.join(target, '.archive.tgz'));
    console.log(`${name}: ${commit.slice(0, 7)}`);
  }
})();
