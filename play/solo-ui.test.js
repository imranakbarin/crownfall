// DOM-contract smoke test, not a rendered browser test.
import test from "node:test";
import assert from "node:assert/strict";
import {readFileSync} from "node:fs";

test("solo controls and guided tutorial resolve, reveal, skip, and restart",async()=>{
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
    get("restart").onclick();get("beginGuide").onclick();
    assert.equal(get("guide").hidden,false);assert.match(get("lessonProgress").textContent,/Lesson 1 of 7/);
    assert.ok(get("board").children.some(c=>c.className.includes("recommended-target")));
    get("useSuggestion").onclick();assert.match(get("round").textContent,/Round 1/);
    assert.equal(get("lockOrder").disabled,false);assert.match(get("draftExplain").textContent,/Cost: 1 gold/);
    get("lockOrder").onclick();assert.match(get("lessonProgress").textContent,/Lesson 2 of 7/);
    assert.match(get("lessonFeedback").textContent,/Round 1: You captured/);assert.equal(document.activeElement,get("lessonTitle"));assert.match(get("orderReason").textContent,/Select a tile/);
    get("skipGuide").onclick();assert.equal(get("guide").hidden,true);assert.match(get("round").textContent,/Round 2/);
    get("restart").onclick();get("beginGuide").onclick();
    for(let i=1;i<=7;i++){get("useSuggestion").onclick();assert.equal(get("lockOrder").disabled,false);get("lockOrder").onclick();}
    assert.equal(get("suggestionBox").hidden,true);assert.match(get("lessonTitle").textContent,/complete/);
    assert.match(get("result").textContent,/Final score:/);
  } finally {delete globalThis.document;delete globalThis.window}
});
