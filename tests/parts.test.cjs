'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const {compareParts, partsSummary} = require('../audit.js');

test('repeated paths exclude either endpoint, including repeated non-media files in totals', () => {
  const groups = [
    ['z.txt','p.jpg','q.jpg.json','p.jpg'],
    ['p.jpg.json','q.jpg','z.txt'],
    ['z.txt','q.jpg.json','p.jpg']
  ];
  const result = compareParts(groups);
  assert.deepEqual(result, {
    version:'0.3.0-rc.5', parts:3, files:10,
    repeated:[
      {path:'p.jpg',roots:[0,2]},
      {path:'q.jpg.json',roots:[0,2]},
      {path:'z.txt',roots:[0,1,2]}
    ], risks:[], across:[]
  });
  assert.deepEqual(compareParts(groups.map(names=>[...names].reverse())),result);
});

test('same-folder and other-album hits stay out, competing split candidates remain visible', () => {
  const groups = [
    ['A/a.jpg.json','B/q.jpg.json','A/a-edited.jpg.json'],
    ['A/a-edited.jpg','A/a-edited.json','A/q.jpg','A/a.jpg'],
    ['A/a.jpg.supplemental-metadata.json']
  ];
  assert.deepEqual(compareParts(groups).across, [
    {photo:'A/a-edited.jpg',from:1,json:'A/a-edited.jpg.json',to:0,rule:'direct',alternatives:true},
    {photo:'A/a-edited.jpg',from:1,json:'A/a.jpg.json',to:0,rule:'edited',alternatives:true,shared:true},
    {photo:'A/a-edited.jpg',from:1,json:'A/a.jpg.supplemental-metadata.json',to:2,rule:'edited',alternatives:true,shared:true},
    {photo:'A/a.jpg',from:1,json:'A/a.jpg.json',to:0,rule:'direct',alternatives:true,shared:true},
    {photo:'A/a.jpg',from:1,json:'A/a.jpg.supplemental-metadata.json',to:2,rule:'supplemental',alternatives:true,shared:true}
  ]);
});

test('exact relative spelling and root order survive empty groups, summary only allows totals', () => {
  const result = compareParts([[],['D/é.jpg','d/é.jpg','d/e\u0301.jpg'],['D/é.jpg.json']]);
  assert.deepEqual(result.across,[{photo:'D/é.jpg',from:1,json:'D/é.jpg.json',to:2,rule:'direct'}]);
  result.hidden = 'secret';
  assert.deepEqual(partsSummary(result),{version:'0.3.0-rc.5',parts:3,files:4,repeated:0,risks:1,across:1,competing:0});
});

function folders(t) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(),'private-test-'));
  t.after(()=>fs.rmSync(base,{recursive:true,force:true}));
  const a = path.join(base,'private-a'), b = a+'b', child = path.join(a,'sub');
  fs.mkdirSync(child,{recursive:true});
  fs.mkdirSync(b);
  return {base,a,b,child};
}

const cli = (...args) => spawnSync(process.execPath,[path.join(__dirname,'../cli.cjs'),...args],{encoding:'utf8',timeout:5000});

test('CLI parts accepts prefix siblings, ignores symlinks and prints only relative paths on request', t => {
  const {a,b} = folders(t);
  fs.writeFileSync(path.join(a,'secret(2).jpg'),'');
  fs.writeFileSync(path.join(b,'secret.jpg(2).json'),'invalid JSON');
  for (const dir of [a,b]) fs.writeFileSync(path.join(dir,'secret.txt'),'');
  if (process.platform !== 'win32') fs.symlinkSync(b,path.join(a,'link'));
  const counts = cli('--parts',a,b);
  assert.equal(counts.status,0,counts.stderr);
  assert.deepEqual(JSON.parse(counts.stdout),{version:'0.3.0-rc.5',parts:2,files:4,repeated:1,risks:0,across:1,competing:0});
  const full = cli('--parts','--paths',a,b);
  assert.equal(full.status,0,full.stderr);
  assert.doesNotMatch(full.stdout,/private/);
  assert.deepEqual(JSON.parse(full.stdout),compareParts([['secret(2).jpg','secret.txt'],['secret.jpg(2).json','secret.txt']]));
});

test('CLI rejects invalid, overlapping and aliased roots without reporting private paths or partial totals', t => {
  const {base,a,b,child} = folders(t);
  const bad = [[a,b],['--parts',a],['--parts',a,a],['--parts',a,child],['--parts',child,b,a],
    ['--parts',a,b+'-missing'],['--parts',a,''],['--parts',a,'--private']];
  if (process.platform !== 'win32') {
    const alias = path.join(base,'private-link');
    fs.symlinkSync(a,alias);
    bad.push(['--parts',b,alias],['--parts',a,path.join(alias,'sub')],['--parts',child,path.join(alias,'sub')]);
  }
  for (const args of bad) {
    const result = cli('--paths',...args);
    assert.equal(result.status,1);
    assert.equal(result.stdout,'');
    assert.doesNotMatch(result.stderr,/private|missing|sub/);
  }
});

test('a local candidate competes even when only one pair crosses folders', () => {
  const result = compareParts([['A.jpg','A.jpg.json'],['A.jpg.supplemental-metadata.json']]);
  assert.equal(result.across.length, 1);
  assert.equal(result.across[0].alternatives, true);
  assert.equal(partsSummary(result).competing, 1);
});

test('a shared JSON flags both pairs, without double-counting a second reason', () => {
  const result = compareParts([['A.jpg','A-edited.jpg','A.jpg.json'],['A.jpg.supplemental-metadata.json']]);
  assert.equal(result.across.length, 2);
  assert.ok(result.across.every(p=>p.shared && p.alternatives));
  assert.equal(partsSummary(result).competing, 2);
});

test('repeating a media path does not hide its claim on another pair', () => {
  const result = compareParts([['A.jpg','A-edited.jpg'],['A.jpg','A.jpg.json']]);
  assert.deepEqual(result.across.map(p=>[p.photo,p.shared,!!p.alternatives]), [['A-edited.jpg',true,false]]);
  assert.equal(partsSummary(result).competing, 1);
});

test('case-only risk does not turn a different album into a JSON candidate', () => {
  const result = compareParts([['Trip/IMG.JPG'],['trip/img.jpg','trip/IMG.JPG.json']]);
  assert.deepEqual(result.repeated, []);
  assert.deepEqual(result.across, []);
  assert.deepEqual(result.risks, [{casing:true,unicode:false,variants:[
    {path:'Trip/IMG.JPG',roots:[0]}, {path:'trip/img.jpg',roots:[1]}
  ]}]);
});

test('Hangul variants remain distinct but get one warning with no private names in totals', () => {
  const original = '개인/봄.jpg', variant = original.normalize('NFD');
  const result = compareParts([[original], [variant], [original]]);
  assert.deepEqual(result.repeated, [{path:original,roots:[0,2]}]);
  assert.equal(result.risks[0].unicode, true);
  assert.equal(result.risks[0].casing, false);
  assert.deepEqual(result.risks[0].variants.find(v=>v.path===original).roots,[0,2]);
  assert.deepEqual(partsSummary(result),{version:result.version,parts:3,files:3,repeated:1,risks:1,across:0,competing:0});
});

test('group all spellings, count once, and keep exact matches and original inputs', () => {
  const parts=[['A.jpg','a.JPG','A.JPG'],['A.jpg.json','A.jpg1','B/a.jpg']];
  const result=compareParts(parts);
  assert.equal(result.risks.length,1);
  assert.equal(result.risks[0].variants.length,3);
  assert.equal(result.across.length,1);
  assert.equal(result.across[0].photo,'A.jpg');
  assert.deepEqual(compareParts(parts.map(p=>[...p].reverse())),result);
  assert.equal(parts[0][0],'A.jpg');
});

test('different album, spaces, accents, compatibility characters and numbers remain separate', () => {
  const result=compareParts([['A/P.jpg','fi.jpg','F  1','봄.jpg','e.jpg','IMG1.jpg'],['B/P.jpg','ﬁ.jpg','F 1','봄.jpg','é.jpg','IMG2.jpg']]);
  assert.deepEqual(result.risks,[]);
  assert.equal(result.repeated.length,1);
});

test('CLI reports risk counts without exposing private names', t => {
  const {a,b}=folders(t);
  fs.writeFileSync(path.join(a,'secret.JPG'),'abc');
  fs.writeFileSync(path.join(b,'Secret.jpg'),'abcd');
  const {status,stdout,stderr}=cli('--parts',a,b);
  assert.equal(status,0,stderr);
  assert.doesNotMatch(stdout,/secret/i);
  assert.equal(JSON.parse(stdout).risks,1);
  assert.equal(JSON.parse(stdout).repeated,0);
});
