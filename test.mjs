import assert from 'node:assert/strict';
import {passages} from './data.js';
import {STORAGE_KEY,readLearning,serialize,selectWords,makeQuiz} from './logic.js';
const all=passages.flatMap(p=>p.words.map(w=>({...w,group:p.id,source:p.source,unit:p.unit,label:p.label,topic:p.topic})));
const expected=['lesson2','lesson4',...[12,17,18].flatMap(u=>[1,2,3,4].map(n=>`u${u}-${n}`)),...[3,4,5,6,7,12,13,14,15,16,17,18,19,20,21,22,23].map(n=>'mini'+n),...[21,22,23,24,29,30,31,32,33,34,35,36,37,38,39,40].map(n=>'exam'+n)];
assert.deepEqual(passages.map(p=>p.id).sort(),expected.sort());
assert.equal(all.length,654);
const ids=new Set(all.map(w=>w.id));assert.equal(ids.size,all.length);
assert(all.every(w=>w.en&&w.ko&&w.pos&&w.excerpt&&w.excerpt.length<200));
assert(passages.every(p=>p.words.length>=12&&new Set(p.words.map(w=>w.en)).size===p.words.length));
assert.notEqual(STORAGE_KEY,'english-ii-vocab-2026-09-v1');
const sample={[all[0].id]:'known',[all[1].id]:'review'};
assert.deepEqual(readLearning(serialize(sample),ids),sample);
for(const raw of ['bad','null','[]','{"site":"wrong","version":1,"words":{}}'])assert.deepEqual(readLearning(raw,ids),{});
assert.deepEqual(readLearning(serialize({...sample,unknown:'known',[all[2].id]:'invalid'}),ids),sample);
assert.equal(selectWords(all,{source:'textbook'},{}).length,101);
assert.equal(selectWords(all,{source:'u17'},{}).length,48);
assert.equal(selectWords(all,{status:'known'},sample).length,1);
assert.equal(selectWords(all,{status:'new'},sample).length,652);
assert.equal(selectWords(all,{review:true},sample).length,1);
assert(selectWords(all,{query:'납'},{}).some(w=>w.en==='lead'));
assert.equal(selectWords(all,{source:'exam',passage:'lesson2'},{}).length,0);
for(const scope of [all,...passages.map(p=>all.filter(w=>w.group===p.id))]){
 for(let i=0;i<3;i++){
  const q=makeQuiz(scope,all);assert(q.length<=10&&q.length>0);assert.equal(new Set(q.map(x=>x.word.en.toLowerCase())).size,q.length);
  for(const item of q){assert(scope.some(w=>w.id===item.word.id));assert.equal(item.options.length,4);assert.equal(new Set(item.options).size,4);assert.equal(item.options.filter(x=>x===item.word.ko).length,1);}
 }
}
console.log('PASS: exact 47 scopes; 654 source entries; storage isolation and validation; filters; 144 randomized quiz sessions.');
