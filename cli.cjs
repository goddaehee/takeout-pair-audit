#!/usr/bin/env node
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const {audit, summary} = require('./audit.js');

async function main(args) {
  if (args.includes('--help')) {
    console.log('node cli.cjs [--paths] <extracted-folder>\nDefault output contains totals only. --paths includes private relative names.');
    return;
  }
  const full = args.includes('--paths');
  const dirs = args.filter(arg => arg !== '--paths');
  if (dirs.length !== 1 || dirs[0].startsWith('--')) throw Error('Specify one extracted folder. Use --help for usage.');
  const root = path.resolve(dirs[0]);
  if (!(await fs.lstat(root)).isDirectory()) throw Error('Expected an extracted directory, not a ZIP, link or file.');
  const names = [], queue = [''];
  while (queue.length) {
    const parent = queue.pop();
    for (const file of await fs.readdir(path.join(root, parent), {withFileTypes:true})) {
      const child = parent + file.name;
      if (file.isDirectory()) queue.push(child + '/');
      else if (file.isFile()) names.push(child);
    }
  }
  const result = audit(names);
  console.log(JSON.stringify(full ? result : summary(result), null, 2));
}

main(process.argv.slice(2)).catch(error => {
  console.error(error.code ? 'Cannot enumerate the entire folder ('+error.code+'). No report generated.' : error.message);
  process.exitCode = 1;
});
