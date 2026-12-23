import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
test('island resolves seven rounds, restarts in trade mode, and can skip and replay safely',async()=>{
 class E{
  constructor(){this.children=[];this.style={};this.clientWidth=900;this.clientHeight=690}
  append(...a){this.children.push(...a)}
  replaceChildren(...a){this.children=a}
  setAttribute(){}
  getContext(k){return k==='webgl'?null:{}}
  click(){this.onclick()}
  showModal(){}
 }
 const elements=new Map([...readFileSync(new URL('./index.html',import.meta.url),'utf8').matchAll(/id="([^"]+)"/g)].map(m=>[m[1],new E()]));
 const get=k=>elements.get(k);
 Object.assign(globalThis,{document:{getElementById:get,createElement:()=>new E()},matchMedia:()=>({matches:false}),devicePixelRatio:1,ResizeObserver:class{observe(){}},requestAnimationFrame(){}});
 await import('./island.js');
 assert.equal(get('name').textContent,'Claim Forest');
 get('sky').click();assert.equal(get('sky').textContent,'Sky · Sunrise');
 for(let i=0;i<7;i++){
  get('confirm').click();get('skip').click();
  const value=get('gold').textContent;get('replay').click();get('skip').click();assert.equal(get('gold').textContent,value);
 }
 assert.equal(get('confirm').textContent,'Play again');
 get('new').click();get('economy').value='trade';get('opponent').value='guardian';get('dialog').returnValue='start';get('dialog').onclose();
 get('pause').click();get('confirm').click();assert.match(get('market').textContent,/Timber 1/);
});
