import test from 'node:test';
import assert from 'node:assert/strict';
import {newSolo,playSolo} from '../play/solo.js';
import {plan,report} from './map.js';
test('preview shows exactly the connected route and actual first income',()=>{
 let s=newSolo('guardian');
 assert.equal(plan(s,'0,0').order,null);
 assert.equal(plan(s,'3,0').order,null);
 for(const id of ['2,0','1,0','0,0']){
  const p=plan(s,id);
  assert.equal(p.route.length,s.game.round+1);
  assert.equal(p.route[0],'3,0');
  const r=playSolo(s,p.order);
  assert.ok(r.ok);
  if(id==='2,0')assert.match(report(s,r,p.order),/4 − 1 \+ 2 = 5/);
  s=r.state;
 }
});
test('fort, cut, exhausted budget and closed match',()=>{
 const s=newSolo(),g=s.game,c=g.cells.find(c=>c.id==='2,0');
 c.owner='human';assert.equal(plan(s,c.id).order.kind,'fort');
 c.fort=2;assert.equal(plan(s,c.id).order,null);
 c.owner='bot';assert.equal(plan(s,c.id).order.bid,4);
 g.treasury.human=2;assert.equal(plan(s,c.id).order,null);
 g.finished=true;assert.equal(plan(s,null).order,null);
});
test('all personalities finish with reports and legal recommendations',()=>{
 for(const profile of ['guardian','strategist','conqueror']){
  let s=newSolo(profile);
  for(let i=0;i<7;i++){
   const p=s.game.cells.map(c=>plan(s,c.id)).find(p=>p.order?.kind==='claim')??plan(s,null);
   const r=playSolo(s,p.order);assert.ok(r.ok);
   assert.doesNotMatch(report(s,r,p.order),/undefined|NaN/);s=r.state;
  }
  assert.equal(s.game.finished,true);
 }
});
