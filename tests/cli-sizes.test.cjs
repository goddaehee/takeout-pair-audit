'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {version} = require('../audit.js');
const cli = path.join(__dirname,'../cli.cjs');

function folders(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(),'audit-sizes-'));
  t.after(() => fs.rmSync(base,{recursive:true,force:true}));
  return ['a','b','c'].map(part => {
    const root = path.join(base,part);
    fs.mkdirSync(path.join(root,'album'),{recursive:true});
    return root;
  });
}

function run(args, options=[]) {
  return spawnSync(process.execPath,[...options,cli,...args],{encoding:'utf8',timeout:10000});
}

function report(args, options) {
  const res = run(args,options);
  assert.equal(res.status,0,res.stderr);
  assert.equal(res.stderr,'');
  return JSON.parse(res.stdout);
}

test('--sizes alone fails before inspecting the supplied path', () => {
  const res = run(['--sizes','private-name']);
  assert.equal(res.status,1);
  assert.equal(res.stdout,'');
  assert.match(res.stderr,/--parts/);
  assert.doesNotMatch(res.stderr,/private-name/);
});

test('size comparison is opt-in and reports only counts or per-path status', t => {
  const roots = folders(t);
  for (const [i,root] of roots.entries()) {
    fs.writeFileSync(path.join(root,'album','private.jpg'),Buffer.alloc(i===2 ? 23456 : 12345));
    fs.writeFileSync(path.join(root,'album','equal.txt'),String(i));
    fs.writeFileSync(path.join(root,'empty'), '');
  }
  const base = {version,parts:3,files:9,repeated:3,risks:0,across:0,competing:0};
  assert.deepEqual(report(['--parts',...roots]),base);
  assert.deepEqual(report(['--parts','--sizes',...roots]),{...base,differentSizes:1,unknownSizes:2});
  const full = report(['--sizes','--paths','--parts',...roots]);
  assert.deepEqual(Object.fromEntries(full.repeated.map(r=>[r.path,r.sizeStatus])),{
    'album/private.jpg':'different','album/equal.txt':'unknown',empty:'unknown'
  });
  assert.doesNotMatch(JSON.stringify(full),/12345|23456|audit-sizes-/);
});

test('a disappearing file remains unknown and unique names are never measured', t => {
  const [a,b] = folders(t);
  fs.writeFileSync(path.join(a,'missing.jpg'),'');
  fs.writeFileSync(path.join(b,'missing.jpg'),'larger');
  fs.writeFileSync(path.join(a,'unique.jpg'),'abc');
  if (process.platform !== 'win32') fs.symlinkSync(path.join(b,'missing.jpg'),path.join(b,'unique.jpg'));
  // Simulate a failed metadata lookup between enumeration and comparison.
  const hook = path.join(path.dirname(a),'probe.cjs');
  fs.writeFileSync(hook,`
    const fs = require('node:fs/promises'), path = require('node:path');
    const lstat = fs.lstat;
    fs.lstat = async (file, options) => {
      if (path.basename(file)==='unique.jpg') process.exit(9);
      if (path.basename(file)==='missing.jpg' && path.basename(path.dirname(file))==='b') throw Error('unavailable');
      return lstat(file, options);
    };
  `);
  const result = report(['--parts','--sizes',a,b],['--require',hook]);
  assert.equal(result.files,3);
  assert.equal(result.repeated,1);
  assert.equal(result.differentSizes,0);
  assert.equal(result.unknownSizes,1);
});

test('no repeated paths produces zero size counts', t => {
  const roots = folders(t);
  fs.writeFileSync(path.join(roots[0],'only.jpg'),'x');
  assert.deepEqual(report(['--parts','--sizes',...roots]),{
    version,parts:3,files:1,repeated:0,risks:0,across:0,competing:0,differentSizes:0,unknownSizes:0
  });
});
