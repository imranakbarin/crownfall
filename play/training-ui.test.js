// DOM contract for the beginner funnel. Not a visual browser/device test.
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
test('newcomer landing and game entries point to the dedicated training',()=>{
 assert.match(read('../index.html'),/class="welcome-primary" href="\.\/play\/training\.html"/);
 assert.match(read('./solo.html'),/href="\.\/training\.html"/);
 assert.match(read('./index.html'),/href="\.\/training\.html"/);
 assert.match(read('./training.html'),/href="\.\/solo\.html#coach"/);
});
test('training reveals only the necessary controls, completes and resets',async()=>{
 const html=read('./training.html'),elements=new Map();
 class Element{
  constructor(){this.children=[];this.style={setProperty(){}};this.dataset={};this.value='';this.textContent='';this.hidden=false;this.disabled=false;this.checked=false;this.attrs={}}
  append(...items){this.children.push(...items)}
  replaceChildren(...items){this.children=items}
  setAttribute(k,v){this.attrs[k]=v}
  focus(){document.activeElement=this}
 }
 for(const m of html.matchAll(/\bid="([^"]+)"/g))elements.set(m[1],new Element());
 const get=id=>{assert.ok(elements.has(id),'Missing HTML id: '+id);return elements.get(id)};
 const tile=id=>get('trainingBoard').children.find(c=>c.dataset.cell===id);
 const commit=()=>{assert.equal(get('commitTraining').disabled,false);get('commitTraining').onclick()};
 globalThis.document={getElementById:get,createElement:()=>new Element(),activeElement:null};
 globalThis.window={confirm:()=>true};
 try{
  await import('./training-app.js');
  assert.equal(get('trainingBoard').children.length,4);
  assert.equal(get('goldStat').hidden,true);assert.equal(get('pointsStat').hidden,true);
  assert.equal(get('commitTraining').hidden,true);
  tile('2,0').onclick();assert.match(get('trainingError').textContent,/castle/);
  tile('3,0').onclick();assert.match(get('lessonTitle').textContent,/first land/);
  assert.equal(get('commitTraining').disabled,true);
  tile('3,-1').onclick();assert.equal(get('commitTraining').disabled,true);
  tile('2,0').onclick();commit();
  assert.equal(get('goldMath').hidden,false);
  assert.equal(String(get('mathBefore').textContent),'4');
  assert.equal(get('mathSpent').textContent,'−1');assert.equal(get('mathEarned').textContent,'+2');
  assert.equal(String(get('mathAfter').textContent),'5');assert.equal(get('pointsCount').textContent,'1');
  commit();assert.equal(get('trainingBoard').children.length,37);
  get('selectTarget').onclick();commit();
  tile('0,0').onclick();commit();assert.equal(get('pointsCount').textContent,'6');
  tile('0,0').onclick();commit();assert.match(get('lessonFeedback').textContent,/attack failed/);
  tile('-1,0').onclick();assert.equal(get('attackBid').hidden,false);assert.equal(get('commitTraining').disabled,true);
  get('bidTwo').onchange();commit();assert.equal(get('pointsCount').textContent,'7');
  assert.equal(get('finishActions').hidden,false);assert.equal(get('commitTraining').hidden,true);
  assert.match(get('lessonFeedback').textContent,/five practice rounds/);
  get('restartTraining').onclick();assert.equal(get('trainingBoard').children.length,4);assert.equal(get('goldStat').hidden,true);
 }finally{delete globalThis.document;delete globalThis.window}
});
