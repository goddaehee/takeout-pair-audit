#!/usr/bin/env node
'use strict';
const fs = require('node:fs/promises');
const path = require('node:path');
const {audit, summary, compareParts, partsSummary} = require('./audit.js');

class UsageError extends Error {}
const identity = stat => stat.dev + ':' + stat.ino;

async function checkedRoots(dirs) {
  const roots = [], ids = new Set();
  const overlap = 'Choose distinct folders that do not contain one another.';
  for (const dir of dirs) {
    const root = path.resolve(dir);
    const stat = await fs.lstat(root, {bigint:true});
    if (!stat.isDirectory()) throw new UsageError('Expected an extracted directory, not a ZIP, link or file.');
    if (ids.has(identity(stat))) throw new UsageError(overlap);
    ids.add(identity(stat));
    roots.push(await fs.realpath(root));
  }
  // Compare physical ancestors too, including aliases through a symlinked parent.
  const seen = new Set();
  if (roots.length > 1) {
    for (const root of roots) {
      let child = root;
      while (true) {
        const parent = path.dirname(child);
        if (parent === child || seen.has(parent)) break;
        seen.add(parent);
        if (ids.has(identity(await fs.stat(parent, {bigint:true})))) throw new UsageError(overlap);
        child = parent;
      }
    }
  }
  return roots;
}

async function enumerate(root) {
  const names = [], queue = [''];
  while (queue.length) {
    const parent = queue.pop();
    for (const file of await fs.readdir(path.join(root, parent), {withFileTypes:true})) {
      const child = parent + file.name;
      if (file.isDirectory()) queue.push(child + '/');
      else if (file.isFile()) names.push(child);
    }
  }
  return names;
}

async function main(args) {
  if (args.includes('--help')) {
    console.log('node cli.cjs [--paths] <extracted-folder>\nnode cli.cjs --parts [--paths] <folder1> <folder2> [...]\nDefault output contains totals only. --paths includes private relative names. Part indexes start at 0.');
    return;
  }
  const full = args.includes('--paths'), parts = args.includes('--parts');
  const dirs = args.filter(arg => arg !== '--paths' && arg !== '--parts');
  if (dirs.some(dir => !dir || dir.startsWith('--')) || (parts ? dirs.length < 2 : dirs.length !== 1)) {
    throw new UsageError('Specify one extracted folder or use --parts with two or more folders. Use --help for usage.');
  }
  const groups = [];
  for (const root of await checkedRoots(dirs)) groups.push(await enumerate(root));
  const result = parts ? compareParts(groups) : audit(groups[0]);
  const summarize = parts ? partsSummary : summary;
  console.log(JSON.stringify(full ? result : summarize(result), null, 2));
}

main(process.argv.slice(2)).catch(error => {
  console.error(error instanceof UsageError ? error.message : 'Cannot enumerate all files. No report generated.');
  process.exitCode = 1;
});
