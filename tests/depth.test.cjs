'use strict';
const {test} = require('node:test');
const assert = require('node:assert/strict');
const {compareParts, partsSummary} = require('../audit.js');
const {execFileSync} = require('node:child_process');
const fs = require('node:fs'), path = require('node:path'), os = require('node:os');

for (const service of ['Google Photos', 'Google 포토']) {
  test(service + ' flags all three mixed levels in either order', () => {
    const names = ['Part', 'Takeout', service];
    const paths = names.map((_, i) => [names.slice(i+1).concat('Trip','Sea.jpg').join('/')]);
    for (const a of [0,1,2]) for (const b of [0,1,2]) {
      const groups = [paths[a],paths[b]];
      const result = compareParts(groups, undefined, [names[a],names[b]]);
      assert.equal(result.possibleDepthMismatch, a===b ? undefined : true);
      assert.equal(result.repeated.length, a===b ? 1 : 0);
      const totals = partsSummary(result);
      assert.equal(totals.possibleDepthMismatch, result.possibleDepthMismatch);
      if (a!==b) delete totals.possibleDepthMismatch;
      assert.deepEqual(totals, partsSummary(compareParts(groups)));
    }
  });
}

test('unrelated folders and unanchored name matches do not imply mixed levels', () => {
  const outer = ['Takeout/Photos/Trip/a.jpg', 'Trip/a.jpg'];
  for (const [other,root] of [['Other/Trip/a.jpg','Takeout'],['Trip/a.jpg','Other'],['Else/b.jpg','Photos']]) {
    assert.equal(compareParts([outer,[other]], undefined, ['Part',root]).possibleDepthMismatch, undefined);
  }
  assert.equal(compareParts([['Photos/Trip/a.jpg'],['Trip/a.jpg']], undefined, ['A','Photos']).possibleDepthMismatch, undefined);
});

test('a mixed third root preserves exact matches, size results and privacy in CLI totals', t => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(),'tpa-depth-'));
  t.after(() => fs.rmSync(dir,{recursive:true,force:true}));
  const roots = ['A','B','C'].map((id,i) => {
    const root = path.join(dir,id,'Takeout'), service = path.join(root,'Google Photos');
    fs.mkdirSync(path.join(service,'Trip'),{recursive:true});
    fs.writeFileSync(path.join(service,'Trip','Sea.jpg'),'x'.repeat(i+1));
    return i===2 ? service : root;
  });
  const run = (...args) => JSON.parse(execFileSync(process.execPath,[path.join(__dirname,'..','cli.cjs'),'--parts',...args,...roots]));
  const totals = run('--sizes');
  assert.equal(totals.possibleDepthMismatch,true);
  assert.equal(totals.repeated,1);
  assert.equal(totals.differentSizes,1);
  assert.doesNotMatch(JSON.stringify(totals),/Trip|Google|Sea|Takeout|tpa-depth/);
  assert.deepEqual(totals,partsSummary(run('--sizes','--paths')));
  assert.equal(run().possibleDepthMismatch,true);
});
