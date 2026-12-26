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

const zip = require('../zip/compare.js');
const archiveName = n => 'takeout-20260101T000000Z-'+n+'.zip';
const checkZip = (files,numbers=['1-001','1-002']) => zip.compare(
  files.map(paths=>paths.map(path=>({path,size:17}))),numbers.map(archiveName)
);
test('ZIP pairs are held across series even without repeated paths',()=>{
 const result=checkZip([['A.jpg'],['A.jpg.json']],['1-001','2-001']);
 assert.deepEqual(result.repeated,{media:[],json:[]});
 assert.deepEqual(result.rows[0].targets,[]);
 assert.deepEqual(result.rows[0].related,['A.jpg.json']);
 assert.deepEqual(result.rows[0].reasons,['cross']);
});
test('ZIP sidecar can be in another part of the same series',()=>{
 assert.equal(checkZip([['A.jpg'],['A.jpg.json']]).counts.split,1);
});
test('repeated JSON counts include orphan paths without inflating media counts',()=>{
 const report=checkZip([['a.jpg','b.json'],['a.jpg','b.json','other/b.json']]);
 assert.deepEqual(report.repeated,{media:['a.jpg'],json:['b.json']});
 assert.equal(report.rows.length,1);
});
test('cross-directory name warnings survive batching',()=>{
 const row=checkZip([['Trip-edited/A.jpg','Trip-edited/A.jpg.json'],['Trip/A.jpg.json']]).rows[0];
 assert.deepEqual(row.related,['Trip/A.jpg.json']);
 assert.deepEqual(row.reasons,['nearby']);
});
test('bounded part gaps and conflicting exports',()=>{
 assert.deepEqual(zip.selection(['2-003','1-001','2-001'].map(archiveName)).gaps,[{series:2,start:2,end:2}]);
 assert.equal(zip.grouping(['1-001','01-1'].map(archiveName)),'duplicate');
 assert.equal(zip.grouping([archiveName('1-001'),'takeout-20260102T000000Z-2-001.zip']),'separate');
});
test('Unicode and empty sidecars require a review',()=>{
 const r=zip.compare([[{path:'한.png',size:8},{path:'한.png.json',size:0},{path:'한.png.json'.normalize('NFD'),size:5}]]);
 assert.deepEqual(r.rows[0].reasons,['zero','spelling']);
});
test('ZIP and folder views share the release version',()=>{
 const {version}=require('../audit.js');
 for(const file of ['index.html','zip/index.html'])assert.ok(fs.readFileSync(path.join(__dirname,'..',file),'utf8').includes('v'+version));
});
test('ZIP folders cannot separate two sidecars inside one archive',()=>{
 const result=checkZip([['A.jpg','A.jpg.json','A.jpg.json']],['1-001']);
 assert.deepEqual([...result.within],['A.jpg.json']);
 assert.equal(result.counts.hold,1);
 assert.deepEqual(result.locations.get('A.jpg.json').map(loc=>loc.position),[2,3]);
});
test('repeated paths across archives alone do not trigger the single ZIP warning',()=>{
 const result=checkZip([['a.jpg','a.jpg.json'],['a.jpg','a.jpg.json']]);
 assert.equal(result.within.size,0);
 assert.equal(result.counts.hold,1);
});
test('single ZIP warning includes orphan JSON and media repeated in the later part',()=>{
 const result=checkZip([['a.jpg'],['a.jpg','notes.json','a.jpg','notes.json','x.txt','x.txt']]);
 assert.deepEqual([...result.within].sort(),['a.jpg','notes.json']);
});
test('mixed ZIP collisions keep the bulk extraction warning on filtered paths',()=>{
 const report=checkZip([['Sea.jpg','Sea.jpg.json','Cloud.jpg','Sea.jpg.json'],['Cloud.jpg']]);
 assert.equal(zip.copyWarning(report,['Sea.jpg','Sea.jpg.json'],'copies'),'inside');
 for(const fallback of ['copies','samePath']){
  assert.equal(zip.copyWarning(report,['Cloud.jpg'],fallback),'mixed');
  const across=checkZip([['Cloud.jpg'],['Cloud.jpg']]);
  assert.equal(zip.copyWarning(across,['Cloud.jpg'],fallback),fallback);
 }
});
test('an orphan JSON repeating in one ZIP changes advice on other repeated media',()=>{
 const report=checkZip([['x.json','Cloud.jpg','x.json'],['Cloud.jpg']]);
 assert.equal(zip.copyWarning(report,['Cloud.jpg'],'copies'),'mixed');
 assert.equal(zip.copyWarning(report,['x.json'],'samePath'),'inside');
});
test('ZIP spelling collisions include orphan sidecars but do not change exact counts',()=>{
 const a='Trip/Sea.jpg.json',b='Trip/SEA.JPG.JSON';
 const report=checkZip([[a,b,'cloud.jpg'],['cloud.jpg']]);
 assert.deepEqual(report.variantPaths,[a,b]);
 assert.deepEqual(report.repeated.json,[]);
 assert.equal(report.within.size,0);
 assert.equal(zip.copyWarning(report,['cloud.jpg'],'copies'),'variantRisk');
});
test('ZIP composed and decomposed Korean names keep separate original positions',()=>{
 const a='바다.jpg.json',b=a.normalize('NFD');
 const report=checkZip([[a,b,a]],['1-001']);
 assert.deepEqual(report.variantPaths,[a,b]);
 assert.deepEqual(report.locations.get(a).map(e=>e.position),[1,3]);
 assert.deepEqual(report.locations.get(b).map(e=>e.position),[2]);
 assert.equal(zip.copyWarning(report,[a],'copies'),'inside');
});
test('ZIP spelling warning is limited to variants within the same archive',()=>{
 for(const pair of [[['a.json'],['A.json']],[['b/a.json','c/A.json'],[]],[['a.json','a.json'],['A.json']],[['a.txt','A.txt'],[]]]){
  assert.deepEqual(checkZip(pair).variantPaths,[]);
 }
 const paths=['TRIP/SEA.JPG','Trip/sea.jpg'];
 assert.deepEqual(checkZip([[],paths]).variantPaths,paths);
});

test('Greek final sigma can collide on disk without becoming an exact pair',()=>{
 const paths=['ος.json','οσ.json'];
 const result=checkZip([paths],['1-001']);
 assert.deepEqual(result.variantPaths,paths);
 assert.equal(result.repeated.json.length,0);
 assert.equal(zip.fold('ΟΣ.json'),zip.fold(paths[1]));
 assert.deepEqual(checkZip([[paths[0]],[paths[1]]]).variantPaths,[]);
});
