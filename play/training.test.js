import test from 'node:test';
import assert from 'node:assert/strict';
import {score,supplied} from './engine.js';
import {createTraining,trainingLesson,applyTraining} from './training.js';
const action=(s,target,bid)=>applyTraining(s,{type:'commit',target,bid});
function ok(result){assert.equal(result.ok,true,result.reason);return result.state}
function reachAttack(){let s=createTraining();s=ok(applyTraining(s,{type:'inspect',target:'3,0'}));s=ok(action(s,'2,0',1));s=ok(applyTraining(s,{type:'continue'}));s=ok(action(s,'1,0',1));s=ok(action(s,'0,0',1));return ok(action(s,'0,0',2))}
test('first-time training is a five-round actual engine replay, not a fabricated victory',()=>{
 let s=createTraining();assert.equal(trainingLesson(s).step,'home');assert.equal(s.game.treasury.you,4);assert.equal(score(s.game,'you'),0);
 s=ok(applyTraining(s,{type:'inspect',target:'3,0'}));assert.equal(s.step,'claim');assert.equal(s.game.round,1);
 s=ok(action(s,'2,0',1));assert.equal(s.step,'gold');assert.equal(s.game.treasury.you,5);assert.equal(score(s.game,'you'),1);assert.deepEqual(s.last.gold,{before:4,spent:1,income:2,after:5});assert.equal(s.game.cells.find(c=>c.id==='2,0').owner,'you');
 s=ok(applyTraining(s,{type:'continue'}));s=ok(action(s,'1,0',1));assert.equal(s.step,'crown');assert.equal(score(s.game,'you'),2);
 s=ok(action(s,'0,0',1));assert.equal(s.step,'fort');assert.equal(score(s.game,'you'),6);assert.ok(supplied(s.game.cells,'you').has('0,0'));
 s=ok(action(s,'0,0',2));assert.equal(s.step,'attack');assert.equal(s.game.cells.find(c=>c.id==='0,0').fort,1);assert.ok(s.last.events.some(e=>e.kind==='blocked'&&e.target==='0,0'&&e.bid===2&&e.defense===2));
 s=ok(action(s,'-1,0',2));assert.equal(s.step,'complete');assert.equal(score(s.game,'you'),7);assert.equal(s.game.log.length,5);assert.equal(s.game.finished,false);assert.equal(s.game.round,6);assert.equal(trainingLesson(s).target,null);
});
test('incorrect actions are rejected without spending gold, advancing or corrupting the sandbox',()=>{
 const initial=createTraining();let result=applyTraining(initial,{type:'inspect',target:'0,0'});assert.equal(result.ok,false);assert.equal(result.state,initial);
 const claim=ok(applyTraining(initial,{type:'inspect',target:'3,0'}));const before=structuredClone(claim);
 for(const a of [{type:'commit',target:'0,0',bid:1},{type:'commit',target:'2,0',bid:3},{type:'continue'},{type:'commit',target:'2,0',bid:NaN}]){result=applyTraining(claim,a);assert.equal(result.ok,false);assert.deepEqual(claim,before);assert.equal(result.state,claim)}
 const attack=reachAttack(),saved=structuredClone(attack);result=action(attack,'-1,0',1);assert.equal(result.ok,false);assert.match(result.reason,/more than.*1/i);assert.deepEqual(attack,saved);
 result=action(attack,'-1,0',3);assert.equal(result.ok,true);assert.equal(result.state.step,'complete');assert.equal(result.state.last.gold.spent,3);
});
test('practice is deterministic, separate, and restart creates fresh game state',()=>{
 const a=reachAttack(),b=reachAttack();assert.deepEqual(a,b);assert.notEqual(a.game,b.game);const fresh=createTraining();assert.equal(fresh.step,'home');assert.equal(fresh.game.round,1);assert.equal(fresh.game.log.length,0);assert.equal(fresh.game.treasury.you,4);
});
