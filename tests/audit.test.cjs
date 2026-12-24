const {test} = require('node:test');
const assert = require('node:assert/strict');
const {audit, summary} = require('../audit.js');
const {spawnSync} = require('node:child_process');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');

for (const [name, sidecar, rule, kind] of [
  ['사과.사진.JPG','사과.사진.JPG.json','direct','single'],
  ['IMG(1).JPG','IMG.JPG(1).json','numbered','single'],
  ['IMG (10).JPG','IMG.JPG(10).json','numbered','single'],
  ['a.b(1).mp4','a.b.mp4.supplemental-metadata(1).json','numbered','single'],
  ['a.b(1).mp4','a.b(1).mp4.supplemental-metadata.json','supplemental','single'],
  ['long(3).jpg','long.jpg.supple(3).json','short','hint'],
  ['a.png','a.png.supplemental-metada.json','short','hint'],
  ['IMG.jpg','IMG.json','stem','hint'],
  ['IMG-edited.jpg','IMG.jpg.json','edited','hint'],
  ['IMG-edited(1).jpg','IMG.jpg(1).json','edited','hint']
]) test(rule+' '+name,()=>{
  const [r]=audit([name,sidecar]).rows;
  assert.equal(r.kind,kind);
  assert.deepEqual(r.candidates,[{path:sidecar,rule}]);
});
test('a duplicate with no matching number cannot take the original or another number',()=>{
  assert.equal(audit(['p(1).jpg','p.jpg.json','p.jpg(2).json']).rows[0].kind,'missing');
});
test('one shared JSON or multiple JSONs: no winner, regardless of directory order',()=>{
  const files=['D/a.jpg','D/a-edited.jpg','D/a.jpg.json','D/a.jpg.supplemental-metadata.json'];
  const x=audit(files);
  assert.deepEqual(x,audit(files.reverse()));
  assert.equal(x.counts.ambiguous,2);
  assert.ok(x.rows.every(r=>r.shared));
});
test('cross-album paths are warnings, never matches',()=>{
  for (const [file,sidecar] of [
    ['Trip-edited/IMG.jpg','Trip/IMG.jpg.json'],
    ['Trip-2024/IMG.jpg','Trip2024/IMG.json'],
    ['A-edited/B-C/IMG.jpg','A/BC/IMG.jpg.json'],
    ['A-edited/IMG.jpg','A/IMG.jpg.supplemental-metadata.json']
  ]){
    const x=audit([file,sidecar]);
    assert.equal(x.counts.album,1);assert.equal(x.counts.missing,1);
    assert.deepEqual(x.rows[0].candidates,[]);
    assert.deepEqual(x.rows[0].nearby,[sidecar]);
  }
});
test('album hazard remains visible when local candidates compete',()=>{
  const x=audit(['A-edited/x.jpg','A-edited/x.jpg.json','A-edited/x.json','A/x.jpg.json']);
  assert.equal(x.counts.album,1);assert.equal(x.counts.ambiguous,1);
  assert.equal(x.rows[0].candidates.length,2);
});
test('no prefix guessing, no cross-folder fallback, ignores unrelated files',()=>{
  const x=audit(['root/x.jpg','root/x1.jpg.json','elsewhere/x.jpg.json','root/x.txt','root/album.json']);
  assert.equal(x.total,1);assert.equal(x.counts.missing,1);assert.equal(x.counts.album,0);
});
test('counts are stable and exclude names, paths and injected fields',()=>{
  const x=audit(['private/secret.mp4','private/secret.mp4.json']);
  x.counts.hidden='secret';
  assert.doesNotMatch(JSON.stringify(summary(x)),/private|secret|hidden/);
});
test('CLI ignores symlink entries and does not parse file contents',t=>{
  const folder=fs.mkdtempSync(path.join(os.tmpdir(),'pair-test-'));
  t.after(()=>fs.rmSync(folder,{recursive:true,force:true}));
  fs.writeFileSync(path.join(folder,'private.jpg'),'');
  fs.writeFileSync(path.join(folder,'private.jpg.json'),'not valid JSON');
  if(process.platform!=='win32')fs.symlinkSync(folder,path.join(folder,'loop'));
  const cli=path.join(__dirname,'../cli.cjs');
  const run=(...args)=>spawnSync(process.execPath,[cli,...args],{encoding:'utf8',timeout:5000});
  const result=run(folder);
  assert.equal(result.status,0);assert.equal(JSON.parse(result.stdout).counts.single,1);
  assert.doesNotMatch(result.stdout,/private|pair-test-/);
  assert.match(run('--paths',folder).stdout,/private.jpg/);
  const bad=run(path.join(folder,'private-missing'));
  assert.equal(bad.status,1);assert.doesNotMatch(bad.stderr,/private|pair-test-/);
});
