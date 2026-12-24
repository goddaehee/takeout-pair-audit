const {test}=require('node:test');
const assert=require('node:assert/strict');
const {audit,summary}=require('../audit.js');
const only=(name,sidecar)=>audit(['day/'+name,'day/'+sidecar]).rows[0];

for(const marker of ['modifié','modifie\u0301','bearbeitet','edytowany','editado','ha editado','bewerkt','編集済み']){
  test('Recognized edit marker is only a hint: '+marker,()=>{
    const row=only('Sun-'+marker+'.jpg','Sun.jpg.json');
    assert.equal(row.kind,'hint');
    assert.equal(row.candidates[0].rule,'edited');
  });
}
test('Numbered localized edits need the same index and album',()=>{
  assert.equal(only('Sun-modifié(2).jpg','Sun.jpg(2).json').kind,'hint');
  assert.equal(only('Sun-modifié(2).jpg','Sun.jpg(1).json').kind,'missing');
  assert.equal(only('Sun(2)-modifié.jpg','Sun.jpg(2).json').kind,'hint');
  assert.equal(audit(['D/Sun-modifié.jpg','E/Sun.jpg.json']).rows[0].kind,'missing');
});
test('No guessing based on partial marker or arbitrary suffix',()=>{
  for(const word of ['edi','ha edi','bear','favorite','2026','edited-2','vacation','editor']){
    assert.equal(only('x-'+word+'.jpg','x.jpg.json').kind,'missing');
  }
});
test('Possible original and explicit edit are surfaced together',()=>{
  const paths=['x-bearbeitet.jpg','x-bearbeitet.jpg.json','x.jpg.json'];
  const result=audit(paths);
  assert.equal(result.counts.ambiguous,1);
  assert.equal(result.rows[0].candidates.length,2);
  assert.deepEqual(audit(paths.reverse()),result);
});
test('Shared original and edit remain a review case, not two confirmed matches',()=>{
  const result=audit(['x.jpg','x.jpg.json','x-編集済み.jpg']);
  assert.equal(result.counts.ambiguous,2);
});
test('46 UTF-16 units: clipped extension or base name are weak clues',()=>{
  for(const stem of ['x'.repeat(43),'y'.repeat(44),'z'.repeat(47),'🎂'.repeat(24)]){
    const media=stem+'.jpg';
    const row=only(media,media.slice(0,46)+'.json');
    assert.equal(row.kind,'hint');
    assert.equal(row.candidates[0].rule,'clipped');
  }
});
test('Do not strip duplicate indexes, even when Google truncates the name',()=>{
  const long='z'.repeat(44), clip=long+'.j';
  assert.equal(only(long+'(3).jpg',clip+'(3).json').kind,'hint');
  assert.equal(only(long+'(3).jpg',clip+'(4).json').kind,'missing');
  assert.equal(only(long+'(3).jpg',clip+'.json').kind,'missing');
  assert.equal(only(long+'.jpg',clip+'(3).json').kind,'missing');
});
test('Short prefixes and partial Unicode characters cannot collide',()=>{
  const stem='x'.repeat(45);
  assert.equal(only(stem+'ab.jpg',stem+'.json').kind,'missing');
  assert.equal(only(stem+'🎂.jpg',stem+'\uFFFD.json').kind,'missing');
  assert.equal(only('z'.repeat(60)+'.jpg','z'.repeat(46)+'.json').kind,'missing');
});
test('Two long names sharing a boundary are a collision, including across different extensions',()=>{
  const stem='p'.repeat(46);
  const files=[stem+'a.jpg',stem+'b.png',stem+'.json'];
  const result=audit(files);
  assert.equal(result.counts.ambiguous,2);
  assert.equal(result.rows.every(r=>r.shared),true);
  assert.ok(!JSON.stringify(summary(result)).includes(stem));
  assert.deepEqual(audit(files.reverse()),result);
});
test('A dedicated full sidecar and clipped one do not silently supersede each other',()=>{
  const stem='d'.repeat(47);
  const result=audit([stem+'.jpg',stem+'.jpg.json',stem.slice(0,46)+'.json']);
  assert.equal(result.counts.ambiguous,1);
  assert.equal(result.rows[0].candidates.length,2);
});
test('A full-length direct name is still a single strong candidate',()=>{
  const media='x'.repeat(42)+'.jpg';
  assert.equal(only(media,media+'.json').kind,'single');
});

test('An edited photo may have an extensionless supplemental sidecar',()=>{
  assert.equal(only('Summer-edited.jpg','Summer.supplemental-metadata.json').kind,'hint');
  assert.equal(only('Summer-edited.jpg','Summer.json').kind,'missing');
  assert.equal(only('Summer-edited(2).jpg','Summer.supplemental-metadata.json').kind,'missing');
  assert.equal(only('-edited.jpg','.jpg.json').kind,'missing');
});
test('An extensionless supplemental clue is shared by the original and edit',()=>{
  const files=['X.jpg','X-modifié.jpg','X.supplemental-metadata.json'];
  assert.equal(audit(files).counts.ambiguous,2);
  assert.equal(audit(['X.jpg',files[2]]).rows[0].kind,'hint');
});
