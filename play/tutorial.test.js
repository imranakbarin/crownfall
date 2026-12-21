import test from 'node:test';
import assert from 'node:assert/strict';
import {newSolo,playSolo} from './solo.js';
import {orderCheck,score,supplied} from './engine.js';
import {lessonFor,explainRound,describeTarget} from './tutorial.js';

test('seven guided lessons suggest legal orders without mutating the game',()=>{
 for(const profile of ['conqueror','guardian','strategist']){
  let s=newSolo(profile);
  for(let round=1;round<=7;round++){
   const before=structuredClone(s.game), lesson=lessonFor(s.game,'human');
   assert.equal(lesson.round,round);assert.ok(lesson.title);assert.ok(lesson.tip);
   assert.equal(orderCheck(s.game,'human',lesson.order),null);assert.deepEqual(s.game,before);
   const result=playSolo(s,lesson.order);assert.ok(result.ok);
   const explanation=explainRound(s.game,result.state.game,'human',lesson.order);
   assert.match(explanation,/Round \d/);assert.match(explanation,/gold/);assert.match(explanation,/VP/);
   s=result.state;
  }
  assert.equal(s.game.finished,true);assert.equal(lessonFor(s.game,'human').order,null);
 }
});
test('guide adapts when behind, unaffordable fort, and no supplied noncapital land',()=>{
 let s=newSolo();
 for(let i=1;i<=5;i++)s=playSolo(s,{round:i,kind:'hold'}).state;
 const lesson=lessonFor(s.game,'human');assert.equal(orderCheck(s.game,'human',lesson.order),null);
 const g={...s.game,treasury:{...s.game.treasury,human:0}};
 assert.equal(lessonFor(g,'human').order.kind,'hold');
});
test('target descriptions distinguish neutral, enemy forts, capital, and unsupplied owned territory',()=>{
 const g=newSolo().game, neutral=g.cells.find(c=>c.terrain==='quarry'&&!c.owner);
 assert.match(describeTarget(g,'human',neutral),/defense 0/i);
 assert.match(describeTarget(g,'human',{...neutral,owner:'bot',fort:2}),/defense 4/i);
 assert.match(describeTarget(g,'human',g.cells.find(c=>c.capital==='bot')),/protected/i);
 assert.match(describeTarget(g,'human',{...neutral,owner:'human'}),/not connected/i);
});
