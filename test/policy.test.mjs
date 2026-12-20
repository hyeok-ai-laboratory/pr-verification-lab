import {test} from 'node:test';
import assert from 'node:assert/strict';
import {risk, confirmed, combine} from '../lib/policy.mjs';
const ok={status:'ok',findings:[],impacts:[]};
const comment={user:{login:'author',type:'User'},body:'/confirm abc',created_at:1,updated_at:1};
test('L2 fixture: failed review is not a clean review',()=>assert.throws(()=>combine([ok,null])));
test('L2 fixture: duplicate findings retain the block',()=>{
  const a=blocking=>({...ok,findings:[{key:'overspend',blocking}]});
  assert.deepEqual(combine([a(true),a(false)]),{count:1,blocked:true,impacts:[]});
});
test('L2 fixture: one sensitive signal raises risk',()=>{
  const result=combine([ok,{...ok,impacts:['sensitive']}]);
  assert.equal(risk(['lib/display.mjs'],result.impacts),'HIGH');
});
test('L5: low, medium, high',()=>{
  assert.equal(risk(['docs/x.md']),'LOW');
  assert.equal(risk(['lib/display.mjs']),'MEDIUM');
  assert.equal(risk(['docs/x.md','lib/points.mjs']),'HIGH');
});
test('L5: stale, edited or wrong-author confirmations fail',()=>{
  assert.ok(confirmed('LOW','abc','author',[]));
  assert.ok(confirmed('MEDIUM','abc','author',[comment]));
  assert.ok(!confirmed('HIGH','new','author',[comment]));
  assert.ok(!confirmed('HIGH','abc','other',[comment]));
  assert.ok(!confirmed('HIGH','abc','author',[{...comment,updated_at:2}]));
});
