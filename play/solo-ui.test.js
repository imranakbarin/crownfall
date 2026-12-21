// DOM-contract smoke test, not a rendered browser test.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

test("solo controls start, resolve seven rounds, reveal the bot, and restart",async()=>{
  const html=readFileSync(new URL("./solo.html",import.meta.url),"utf8");
  const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1]));
  const elements=new Map();
  class Element {
    constructor(){this.children=[];this.style={setProperty(){}};this.dataset={};this.value="";this.textContent="";this.hidden=false;this.disabled=false;}
    append(...items){this.children.push(...items)}
    replaceChildren(...items){this.children=items}
    setAttribute(){}
    contains(x){return this.children.includes(x)}
    querySelector(){return this.children[0]}
    focus(){document.activeElement=this}
  }
  for(const id of ids)elements.set(id,new Element());
  const get=id=>{assert.ok(elements.has(id),"Missing HTML id: "+id);return elements.get(id)};
  let profile="conqueror";
  globalThis.document={getElementById:get,querySelector:()=>({value:profile}),createElement:()=>new Element(),activeElement:null};
  globalThis.window={confirm:()=>true};
  try{
    await import("./solo-app.js");
    assert.equal(get("setup").hidden,false);assert.equal(get("boardPanel").hidden,true);
    get("begin").onclick();
    assert.equal(get("opponent").textContent,"The Conqueror");
    assert.equal(get("board").children.length,37);
    get("board").children.find(c=>c.dataset.cell==="2,0").onclick();
    assert.equal(get("lockOrder").disabled,false);
    get("lockOrder").onclick();
    assert.match(get("round").textContent,/Round 2/);
    assert.match(get("botReveal").textContent,/The Conqueror chose/);
    for(let round=2;round<=7;round++){
      get("orderKind").value="hold";get("orderKind").onchange();
      get("lockOrder").onclick();
    }
    assert.equal(get("lockOrder").disabled,true);
    assert.match(get("result").textContent,/Final score:/);
    get("restart").onclick();assert.equal(get("setup").hidden,false);
    profile="guardian";get("begin").onclick();
    assert.equal(get("opponent").textContent,"The Guardian");
    assert.match(get("round").textContent,/Round 1/);
  } finally {delete globalThis.document;delete globalThis.window}
});
