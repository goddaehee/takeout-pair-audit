'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {compareParts,partsSummary}=require('../audit.js');
function inspect(...values) {
  const paths=values.map((_,i)=>['rep.jpg','unique'+i]);
  const sizes=values.map(value=>({get(path){
    assert.equal(path,'rep.jpg');
    return value;
  }}));
  return compareParts(paths,sizes);
}

test('zero, unavailable, equal and invalid sizes never imply duplicates',()=>{
  for(const pair of [[0,0n],[3n,3],[undefined,2],[-1,4],[NaN,4],[Infinity,0],[2.5,3],[null,3],['0',3],[2**55,7]]){
    const result=inspect(...pair);
    assert.equal(result.repeated[0].sizeStatus,'unknown');
    assert.equal(partsSummary(result).unknownSizes,1);
  }
  assert.equal(inspect(0n,1).repeated[0].sizeStatus,'different');
  assert.equal(inspect(2n**60n,2n**60n+1n).repeated[0].sizeStatus,'different');
});

test('two distinct known lengths anywhere among the roots suffice for one warning',()=>{
  for(const values of [[undefined,0n,1n],[1,undefined,0],[0,1,undefined],[0,0,1],[1,0,0]]){
    const result=inspect(...values);
    assert.equal(result.repeated[0].sizeStatus,'different');
    assert.equal(partsSummary(result).differentSizes,1);
    assert.equal(partsSummary(result).unknownSizes,0);
  }
});

test('sizes do not merge spelling variants or change JSON candidates',()=>{
  const groups=[['X.jpg','A.jpg','a.txt','z.txt'],['x.jpg','A.jpg.json','a.txt','z.txt']];
  const plain=compareParts(groups);
  const withSizes=compareParts(groups,[new Map([['z.txt',20]]),new Map([['z.txt',200]])]);
  assert.deepEqual(plain.across,withSizes.across);
  assert.deepEqual(plain.risks,withSizes.risks);
  assert.deepEqual(withSizes.repeated.map(r=>r.path),['z.txt','a.txt']);
  assert.equal('differentSizes' in partsSummary(plain),false);
  assert.doesNotMatch(JSON.stringify(withSizes),/200/);
});
