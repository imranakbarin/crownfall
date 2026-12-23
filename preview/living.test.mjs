import test from 'node:test';
import assert from 'node:assert/strict';
import {newSolo} from '../play/solo.js';
import {animate,build} from './world.js';
import {climate,air} from './air.js';
import {ensemble} from './music.js';

test('village, clash, retreat and construction frames are reproducible and read-only',()=>{
 const g=newSolo().game,original=JSON.stringify(g);
 const [from,to]=g.cells,action={from,to,id:'human',kind:'claim',won:false};
 const clash=[action,{...action,id:'bot',won:true}];
 for(const actions of [[],clash,[{...action,kind:'fort'}]]){
  const frame=animate(g,3,actions,.4);
  assert.ok(frame.every(Number.isFinite));
  assert.deepEqual(frame,animate(g,3,actions,.4));
  assert.notDeepEqual(frame,animate(g,4,actions,.9));
 }
 assert.equal(JSON.stringify(g),original);
 const small=build(g);
 for(const c of g.cells)if(c.q<0)c.owner='human';
 assert.ok(build(g).length>small.length);
});

test('weather loops, manual rain and clear skies draw without changing the game',()=>{
 const g=newSolo().game,draw=()=>{},grad=()=>({addColorStop:draw});
 let lines=0;
 const ctx={createLinearGradient:grad,createRadialGradient:grad,clearRect:draw,fillRect:draw,beginPath:draw,moveTo:draw,lineTo(){lines++},stroke:draw};
 const render=m=>air({getContext:()=>ctx},12,{w:800,h:500,s:25},g,()=>[1,1],climate(12,m));
 assert.deepEqual(climate(0,0),climate(120,0));
 assert.equal(climate(55,0).rain,1);
 render(2);const birds=lines;lines=0;render(4);assert.ok(lines>birds);
});

test('sound starts on demand, mutes and reuses a single context',async()=>{
 let opens=0,notes=0,paused=false;
 const param={setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){},setTargetAtTime(){}};
 const node=()=>({frequency:{...param},gain:{...param},connect(){},start(){notes++},stop(){}});
 class Audio{
  constructor(){opens++;this.sampleRate=100;this.currentTime=0}
  createBuffer(){return {getChannelData:()=>new Float32Array(300)}}
  createBiquadFilter=node;createGain=node;createOscillator=node;createBufferSource=node;
  suspend(){paused=true}resume(){paused=false}
 }
 const b=ensemble(Audio);
 b.play(0);b.march();assert.equal(opens,0);
 await b.set(true);b.play(1);b.march();assert.ok(notes>5);
 await b.set(false);assert.ok(paused);const before=notes;b.march();assert.equal(notes,before);
 await b.set(true);assert.equal(opens,1);assert.ok(!paused);
});
