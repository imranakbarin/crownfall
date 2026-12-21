import test from 'node:test';
import assert from 'node:assert/strict';
import {newSolo} from '../play/solo.js';
import {point,land,build,animate,project} from './world.js';
test('37 dry sites with consistent world geometry and camera',()=>{
 const g=newSolo().game;
 for(const cell of g.cells){
  const [x,y,z]=point(cell);assert.ok(y>0,cell.id);assert.equal(land(x,z),y);
  assert.ok(project([x,y,z],0).every(Number.isFinite));
 }
 const scene=build(g);assert.ok(scene.length>100000);assert.equal(scene.length%18,0);
 assert.ok(scene.every(Number.isFinite));assert.deepEqual(scene,build(g));
 assert.ok(animate(g,1,[],0).every(Number.isFinite));
});
