import test from "node:test";
import assert from "node:assert/strict";
import {newGame, publicGame, orderCheck, score, supplied} from "./engine.js";
import {chooseOrder, legalOrders, PERSONALITIES} from "./ai.js";
import {newSolo, playSolo, projectSolo} from "./solo.js";

const ids = [{id:"human"}, {id:"bot"}];
function fixture() {
  const game = newGame(ids);
  game.round = 3;
  game.treasury = {human:8, bot:8};
  for (const id of ["-2,0", "-1,0"]) game.cells.find(c=>c.id===id).owner = "bot";
  return game;
}
test("all candidates obey engine validation; finished games produce no proposal", () => {
  const g=fixture();
  for (const o of legalOrders(publicGame(g),"bot")) assert.equal(orderCheck(g,"bot",o),null);
  assert.equal(legalOrders(publicGame(g),"missing").length,0);
  assert.equal(chooseOrder(publicGame({...g,finished:true}),"bot","strategist"),null);
});
test("all three personalities are deterministic, legal and do not mutate the snapshot", () => {
  const g=fixture(), view=publicGame(g), before=JSON.stringify(view);
  for(const profile of Object.keys(PERSONALITIES)){
    const o=chooseOrder(view,"bot",profile);
    assert.deepEqual(o,chooseOrder(view,"bot",profile));
    assert.equal(orderCheck(g,"bot",o),null);
  }
  assert.equal(JSON.stringify(view),before);
});
test("strategist captures an uncontested crown within reach", () => {
  const g=fixture();
  const o=chooseOrder(publicGame(g),"bot","strategist");
  assert.equal(o.kind,"claim");
  assert.equal(o.target,"0,0");
  assert.equal(o.bid,1);
});
test("bot never conditions its choice on the submitted human order", () => {
  const s=newSolo("strategist");
  const a=playSolo(s,{kind:"hold",round:1});
  const b=playSolo(s,{kind:"claim",target:"2,0",bid:4,round:1});
  assert.equal(a.ok,true);assert.equal(b.ok,true);
  assert.deepEqual(a.botOrder,b.botOrder);
  assert.equal(Object.hasOwn(projectSolo(s).game,"orders"),false);
});
test("invalid or stale orders leave the session unchanged", () => {
  const s=newSolo("guardian");
  const r=playSolo(s,{kind:"claim",target:"-3,0",bid:5,round:1});
  assert.equal(r.ok,false);assert.equal(r.state,s);
  assert.equal(playSolo(s,{kind:"hold",round:0}).ok,false);
  assert.throws(()=>newSolo("unknown"),/personality/i);
});
test("each profile completes a seven-round match with deterministic replay and valid budgets", () => {
  for(const profile of Object.keys(PERSONALITIES)){
    function run(){
      let s=newSolo(profile);
      for(let round=1;round<=7;round++){
        const o=chooseOrder(publicGame(s.game),"human","strategist");
        const r=playSolo(s,o);assert.equal(r.ok,true);s=r.state;
        assert.equal(s.game.log.length,round);
        for(const id of ["human","bot"]){
          assert.ok(s.game.treasury[id]>=0 && s.game.treasury[id]<=12);
          assert.ok(supplied(s.game.cells,id).size>=1);
          assert.ok(score(s.game,id)>=0);
        }
        assert.equal(s.game.cells.length,37);
        assert.equal(Object.keys(s.game.orders).length,0);
      }
      assert.equal(s.game.finished,true);
      assert.equal(playSolo(s,{kind:"hold",round:7}).ok,false);
      return s;
    }
    assert.deepEqual(run(),run());
  }
});

test("public tied-bid history causes the strategist to look elsewhere", () => {
  const g=fixture();
  for (const id of ["2,0","1,0"]) g.cells.find(c=>c.id===id).owner="human";
  assert.equal(chooseOrder(publicGame(g),"bot","strategist").target,"0,0");
  g.round=4;
  g.log=[{round:3,events:[{kind:"blocked",target:"0,0",bid:5,defense:0,tied:true}]}];
  assert.notEqual(chooseOrder(publicGame(g),"bot","strategist").target,"0,0");
});
test("personalities choose different actions in a contested central position", () => {
  const g=fixture();
  for(const id of ["2,0","1,0"])g.cells.find(c=>c.id===id).owner="human";
  assert.notDeepEqual(chooseOrder(publicGame(g),"bot","guardian"),chooseOrder(publicGame(g),"bot","conqueror"));
});

test("strategist attacks a supply bridge to disconnect several enemy territories", () => {
  const g=fixture();g.round=7;g.treasury={human:0,bot:5};
  for(const id of ["2,0","1,0","1,-1","0,-1","0,-2"])g.cells.find(c=>c.id===id).owner="human";
  g.cells.find(c=>c.id==="0,0").owner="bot";
  const order=chooseOrder(publicGame(g),"bot","strategist");
  assert.equal(order.target,"1,0");
  assert.equal(order.kind,"claim");
});
