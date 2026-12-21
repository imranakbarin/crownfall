import test from 'node:test';
import assert from 'node:assert/strict';
import {newGame,score} from './engine.js';
import {readTiles} from './tile-view.js';
const players=[{id:'human',name:'You'},{id:'bot',name:'Guardian'}];
const find=(tiles,id)=>tiles.find(t=>t.id===id);
test('terrain read model reflects protected capitals, neutral defense, and potential crown score',()=>{
 const g=newGame(players),before=structuredClone(g),tiles=readTiles(g,players,'human');
 assert.equal(tiles.length,37);assert.deepEqual(g,before);
 const home=find(tiles,'3,0'),rival=find(tiles,'-3,0'),crown=find(tiles,'0,0');
 assert.equal(home.ownerLabel,'YOU');assert.equal(home.protected,true);assert.equal(home.defense,null);assert.equal(home.points,0);
 assert.equal(rival.ownerLabel,'P2');assert.equal(rival.supply,'connected');
 assert.equal(crown.ownerLabel,'');assert.equal(crown.potentialPoints,4);assert.equal(crown.points,0);assert.equal(crown.defense,0);
 assert.match(crown.ariaLabel,/4 VP if claimed and connected/);
 assert.ok(tiles.filter(t=>t.terrain==='quarry'&&t.owner===null).every(t=>t.defense===0));
});
test('owned quarry defenses, forts, isolated crown, and exact connected VP',()=>{
 const g=newGame(players);for(const id of ['2,0','1,0','0,0','3,-1']){const c=g.cells.find(c=>c.id===id);c.owner='human'}
 const quarry=g.cells.find(c=>c.id==='3,-1');quarry.fort=2;
 let tiles=readTiles(g,players,'human');const q=find(tiles,'3,-1');
 assert.equal(q.terrain,'quarry');assert.equal(q.defense,4);assert.equal(q.fort,2);assert.equal(q.supply,'connected');assert.match(q.ariaLabel,/defense 4/);
 assert.equal(find(tiles,'0,0').points,4);assert.equal(tiles.filter(t=>t.owner==='human').reduce((n,t)=>n+t.points,0),score(g,'human'));
 g.cells.find(c=>c.id==='1,0').owner='bot';tiles=readTiles(g,players,'human');
 const cut=find(tiles,'0,0');assert.equal(cut.supply,'cut');assert.equal(cut.points,0);assert.match(cut.ariaLabel,/disconnected.*0 VP/);assert.equal(cut.ownerLabel,'YOU');
 assert.equal(tiles.filter(t=>t.owner==='human').reduce((n,t)=>n+t.points,0),score(g,'human'));
});
test('seat identity is independent of color and remains consistent for six players',()=>{
 const ps=Array.from({length:6},(_,i)=>({id:'p'+i,name:'Realm '+(i+1)}));const g=newGame(ps);const ts=readTiles(g,ps,'p4');
 assert.equal(ts.filter(t=>t.protected).length,6);for(const t of ts.filter(t=>t.protected)){assert.equal(t.ownerLabel,t.owner==='p4'?'YOU':`P${t.seat+1}`);assert.match(t.ariaLabel,/protected capital/)}
});
