import test from 'node:test';
import assert from 'node:assert/strict';
import{readFileSync}from'node:fs';
import worker from '../_worker.js';
// Node lacks the layout-only HTMLRewriter wrapper. Note visibility and expiry
// run in the real inner handler; this shim leaves its response untouched.
globalThis.HTMLRewriter=class {on(){return this;}transform(response){return response;}};
const source=readFileSync(new URL('../_worker.js',import.meta.url),'utf8');const start=source.indexOf('fairNotes.push(...')+'fairNotes.push(...'.length;const notes=JSON.parse(source.slice(start,source.indexOf(');',start))).filter(x=>x.checkedAt==='2026-12-30');
test('new notes remain hidden until scheduled time and disable referral after the event ends',async t=>{
 t.mock.timers.enable({apis:['Date'],now:Date.parse('2026-12-29T00:00:00+09:00')});assert.equal(notes.length,10);
 for(const n of notes){
  const at=Date.parse(n.date+'T10:00:00+09:00');const request=new Request('https://wedding-guide.co.kr/visit-notes/'+n.slug);
  t.mock.timers.setTime(at-1);assert.equal((await worker.fetch(request,{},{})).status,404);
  t.mock.timers.setTime(at);let response=await worker.fetch(request,{},{});assert.equal(response.status,200);let body=await response.text();assert(body.includes(n.title));assert(body.includes(n.tracking.replaceAll('&','&amp;')));
  t.mock.timers.setTime(Date.parse(n.end+'T23:59:59.999+09:00')+1);body=await(await worker.fetch(request,{},{})).text();assert(!body.includes(n.tracking));assert(body.includes('이 일정은 종료'));
 }
});
