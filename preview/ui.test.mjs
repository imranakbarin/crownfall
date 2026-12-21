import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('board controls play through a campaign and reset',async()=>{
 class Element{
  constructor(){this.dataset={};this.children=[];this.style={setProperty(){}};this.classList={toggle(){},add(){}}}
  append(...items){this.children.push(...items)}
  add(o){this.append(o);if(o.selected)this.value=o.value}
  replaceChildren(...items){this.children=items}
  setAttribute(){}
  focus(){}
  getContext(){return new Proxy({},{get:()=>()=>{}})}
  showModal(){}
 }
 const ids=new Map([...readFileSync(new URL('./classic.html',import.meta.url),'utf8').matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new Element()]));
 const get=k=>k==='mode'?ids.get('content').children[2]:k==='profile'?ids.get('content').children[0]:ids.get(k);
 Object.assign(globalThis,{document:{getElementById:get,createElement:()=>new Element(),body:new Element()},Option:class{constructor(t,v,d,s){this.value=v;this.selected=s}},matchMedia:()=>({matches:true}),cancelAnimationFrame(){}});
 await import('./isles.js');
 assert.equal(get('tiles').children.length,37);
 get('tiles').children.find(x=>x.dataset.id==='0,0').onclick();assert.ok(get('go').disabled);
 get('suggest').onclick();assert.match(get('go').textContent,/Claim/);
 get('go').onclick();assert.equal(get('you').textContent,1);
 get('tiles').children.find(x=>x.dataset.id==='2,0').onclick();assert.match(get('go').textContent,/Fortify/);
 get('go').onclick();
 for(let i=2;i<7;i++){get('hold').onclick();get('go').onclick()}
 assert.equal(get('go').textContent,'Play again');
 get('go').onclick();get('modal').returnValue='start';get('modal').onclose();
 assert.equal(get('you').textContent,0);assert.equal(get('round').textContent,'Round 1 / 7');
 get("reset").onclick();get("mode").value="trade";get("modal").returnValue="start";get("modal").onclose();
 let tick;globalThis.requestAnimationFrame=f=>{tick=f;return 1};Element.prototype.animate=()=>{};
 get("motion").onclick();get("go").onclick();assert.equal(get("stage").hidden,false);
 tick(performance.now()+900);tick(performance.now()+2500);assert.equal(get("stage").hidden,true);
 assert.match(get("market").textContent,/Timber 1/);const purse=get("gold").textContent;
 get("replay").onclick();assert.match(get("market").textContent,/Timber 0/);get("replay").onclick();assert.equal(get("gold").textContent,purse);assert.equal(get("round").textContent,"Round 2 / 7");
});
