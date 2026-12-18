import test from "node:test";
import assert from "node:assert/strict";
import {newGame,gameAction,publicGame,supplied,score,resolveRound} from "./engine.js";
import {initialRoom,changeRoom,projectRoom} from "./core.js";
const players=[{id:"host"},{id:"guest"}];
test("37 hexes, protected capitals, legal adjacency, bid bounds",()=>{
 const g=newGame(players);assert.equal(g.cells.length,37);assert.equal(g.cells.filter(c=>c.capital).length,2);assert.equal(supplied(g.cells,"host").size,1);
 for(const [target,bid] of [["-3,0",3],["2,0",6],["2,0",5]])assert.equal(gameAction(g,"host",{kind:"claim",round:1,target,bid}).ok,false);
});
test("hidden order, duplicate rejection, income, scoring and stale rejection",()=>{
 let g=newGame(players);g=gameAction(g,"host",{kind:"claim",round:1,target:"2,0",bid:2}).game;
 assert.deepEqual(publicGame(g).locked,["host"]);assert.equal(Object.hasOwn(publicGame(g),"orders"),false);
 assert.equal(gameAction(g,"host",{kind:"hold",round:1}).ok,false);
 g=gameAction(g,"guest",{kind:"claim",round:1,target:"-2,0",bid:1}).game;
 assert.equal(g.round,2);assert.equal(g.cells.find(c=>c.id==="2,0").owner,"host");assert.equal(g.treasury.host,4);assert.equal(score(g,"host"),1);
 assert.equal(gameAction(g,"host",{kind:"hold",round:1}).ok,false);
});
test("fortification, seven-round end and six seats",()=>{
 let g=newGame(players);g=gameAction(g,"host",{kind:"claim",round:1,target:"2,0",bid:1}).game;g=gameAction(g,"guest",{kind:"hold",round:1}).game;
 g=gameAction(g,"host",{kind:"fort",round:2,target:"2,0"}).game;g=gameAction(g,"guest",{kind:"hold",round:2}).game;
 assert.equal(g.cells.find(c=>c.id==="2,0").fort,1);
 for(let round=3;round<=7;round++)for(const id of ["host","guest"])g=gameAction(g,id,{kind:"hold",round}).game;
 assert.equal(g.finished,true);assert.equal(gameAction(g,"host",{kind:"hold",round:7}).ok,false);
 assert.equal(newGame(Array.from({length:6},(_,i)=>({id:"p"+i}))).cells.filter(c=>c.capital).length,6);
});
test("highest bid can beat maximum fortified quarry; tied attacks do not capture",()=>{
 let g=newGame(players);const target=g.cells.find(c=>c.id==="0,0");Object.assign(target,{terrain:"quarry",owner:"guest",fort:2});
 g.treasury.host=8;g.orders={host:{kind:"claim",round:1,target:target.id,bid:5},guest:{kind:"hold",round:1}};
 let n=resolveRound(g);assert.equal(n.cells.find(c=>c.id===target.id).owner,"host");assert.equal(n.cells.find(c=>c.id===target.id).fort,0);
 Object.assign(target,{owner:null,fort:0});g.orders={host:{kind:"claim",round:1,target:target.id,bid:3},guest:{kind:"claim",round:1,target:target.id,bid:3}};
 n=resolveRound(g);assert.equal(n.cells.find(c=>c.id===target.id).owner,null);
});
test("room integration: start gate, guest-bound orders and projected state",()=>{
 let r=initialRoom("TEST","Host");const apply=a=>{const x=changeRoom(r,a);if(x.ok)r=x.state;return x};
 assert.equal(apply({type:"start",id:"host"}).ok,false);
 for(const a of [{type:"join",id:"guest",name:"Guest"},{type:"ready",id:"host",value:true},{type:"ready",id:"guest",value:true},{type:"start",id:"host"}])assert.equal(apply(a).ok,true);
 assert.equal(apply({type:"order",id:"guest",order:{kind:"claim",round:1,target:"2,0",bid:1}}).ok,false);
 assert.equal(apply({type:"order",id:"host",order:{kind:"claim",round:1,target:"2,0",bid:1}}).ok,true);
 assert.deepEqual(projectRoom(r).game.locked,["host"]);assert.equal(Object.hasOwn(projectRoom(r).game,"orders"),false);
 assert.equal(apply({type:"order",id:"guest",order:{kind:"hold",round:1}}).ok,true);assert.equal(projectRoom(r).game.round,2);
});
