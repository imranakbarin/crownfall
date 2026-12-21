import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {newGame,publicGame} from './engine.js';
import {mountBoard,renderBoard,setBoardDraft} from './board.js';

test('illustrated board exposes ownership, defense, fort, disconnected land, and legal actions for six seats',()=>{
 const html=readFileSync(new URL('./index.html',import.meta.url),'utf8');
 const ids=new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(m=>m[1])),els=new Map();
 class El{constructor(){this.children=[];this.style={setProperty(){}};this.dataset={};this.attrs={};this.className='';this.value='';this.textContent=''}append(...c){this.children.push(...c)}replaceChildren(){this.children=[]}contains(el){return this.children.includes(el)}setAttribute(k,v){this.attrs[k]=v}focus(){document.activeElement=this}}
 for(const id of ids)els.set(id,new El());const $=id=>els.get(id);
 globalThis.document={getElementById:$,createElement:()=>new El(),activeElement:null};
 try{
  const players=Array.from({length:6},(_,i)=>({id:'p'+i,name:'Kingdom '+(i+1)}));const g=newGame(players);$('orderKind').value='claim';$('bid').value='1';
  let submitted;mountBoard(o=>submitted=o);renderBoard({players,game:publicGame(g)},'p0',true);
  const tile=id=>$('board').children.find(x=>x.dataset.cell===id);assert.equal($('board').children.length,37);
  assert.match(tile('3,0').attrs['aria-label'],/your kingdom.*protected capital/);assert.equal(tile('3,0').children.find(c=>c.className==='tile-owner').textContent,'YOU');
  assert.match(tile('0,3').attrs['aria-label'],/Kingdom 2.*protected capital/);assert.equal(tile('0,3').children.find(c=>c.className==='tile-owner').textContent,'P2');
  assert.match(tile('2,0').className,/legal-target/);assert.match(tile('2,0').attrs['aria-label'],/valid order target/);assert.doesNotMatch(tile('0,0').className,/legal-target/);
  tile('2,0').onclick();assert.match($('targetExplain').textContent,/Neutral forest.*Defense 0/);$('lockOrder').onclick();assert.equal(submitted.target,'2,0');
  const next=structuredClone(g);next.cells.find(c=>c.id==='2,0').owner='p0';next.cells.find(c=>c.id==='2,0').fort=1;next.cells.find(c=>c.id==='0,0').owner='p0';
  renderBoard({players,game:publicGame(next)},'p0',true);assert.match(tile('0,0').className,/cut/);assert.equal(tile('0,0').children.find(c=>c.className==='tile-cut').textContent,'CUT');assert.match(tile('0,0').attrs['aria-label'],/disconnected.*0 VP/);assert.equal(tile('2,0').children.find(c=>c.className==='tile-defense').textContent,'D2');assert.equal(tile('2,0').children.find(c=>c.className==='tile-fort').textContent,'F1');
  $('orderKind').value='fort';$('orderKind').onchange();assert.match(tile('2,0').className,/legal-target/);assert.doesNotMatch(tile('0,0').className,/legal-target/);
  renderBoard({players,game:publicGame(next)},'p0',false);assert.equal($('board').children.filter(c=>c.className.includes('legal-target')).length,0);assert.equal(setBoardDraft({kind:'hold',round:next.round}),false);
 }finally{delete globalThis.document}
});
test('both play routes ship the same self-hosted terrain key and valid compressed atlas',()=>{
 for(const file of ['index.html','solo.html']){const html=readFileSync(new URL('./'+file,import.meta.url),'utf8');assert.match(html,/class="terrain-key"/);assert.match(html,/class="terrain-preview crown"/);assert.match(html,/frontier.css\?v=terrain-v1/);assert.match(html,/id="targetExplain"/)}
 const bytes=readFileSync(new URL('./assets/frontier-terrain-v1.webp',import.meta.url));assert.equal(bytes.subarray(0,4).toString(),'RIFF');assert.equal(bytes.subarray(8,12).toString(),'WEBP');assert.ok(bytes.length<400_000);
});
