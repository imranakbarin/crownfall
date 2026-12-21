import test from 'node:test';
import assert from 'node:assert/strict';
import {newSolo,playSolo} from '../play/solo.js';
import {trade,settle,marches} from './campaign.js';
test('goods use supply, full sets clear and treasury caps equally',()=>{
 const s=newSolo(),g=s.game;
 for(const c of g.cells)if(['2,0','2,1','3,-1','-2,0','-2,-1','-3,1'].includes(c.id))c.owner=c.q>0?'human':'bot';
 const before=JSON.stringify(g);
 const h=trade(g,'human',[0,0,0]),b=trade(g,'bot',[0,0,0]);
 assert.deepEqual(h,b);assert.equal(h.bonus,2);assert.deepEqual(h.stock,[0,0,0]);
 assert.equal(JSON.stringify(g),before);
 g.cells.find(c=>c.id==='3,-1').owner=null;
 g.cells.find(c=>c.id==='-3,3').owner='human';
 assert.equal(trade(g,'human',[0,0,0]).bonus,0);
 assert.equal(trade(g,'human',[0,0,1]).bonus,2);
 g.treasury.bot=12;assert.equal(trade(g,'bot',[0,0,0]).bonus,0);
});
test('each move creates a replay from supplied land without changing classic outcomes',()=>{
 const s=newSolo(),o={round:1,kind:'claim',target:'2,0',bid:1},r=playSolo(s,o);
 assert.deepEqual(settle(r,false).state,r.state);
 const a=marches(s,r,o);assert.equal(a.length,2);assert.equal(a[0].from.id,'3,0');assert.equal(a[0].won,true);
 const rich=settle(r,true);assert.deepEqual(rich.state.stock.human,[0,1,0]);assert.equal(r.state.stock,undefined);
});
test('a tied claim shows both parties repelled and leaves ownership neutral',()=>{
 const s=newSolo(),g=s.game;
 for(const c of g.cells)if(['2,0','1,0','-2,0','-1,0'].includes(c.id))c.owner=c.q>0?'human':'bot';
 const o={kind:'claim',bid:2,target:'0,0',round:1};
 const r={botOrder:{...o},state:{game:{log:[{events:[{kind:'blocked',target:'0,0',tied:true,defense:0}]}]}}};
 assert.ok(marches(s,r,o).every(a=>a.tie&&!a.won));
 assert.equal(g.cells.find(c=>c.id==='0,0').owner,null);
});
