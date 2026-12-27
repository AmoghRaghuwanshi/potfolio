import test from 'node:test';
import assert from 'node:assert/strict';
import { statSync } from 'node:fs';
import { entries } from '../src/milestones/entries.js';
import { readingPosition } from '../src/milestones/flow.js';

test('each story has a unique anchor and a photo directory', () => {
  assert.equal(new Set(entries.map(entry=>entry.id)).size, entries.length);
  for(const {id, story, lesson, screenshot} of entries) {
    assert.match(id, /^[a-z0-9-]+$/);
    assert.ok(story && lesson);
    assert.ok(statSync('public/milestones/'+id).isDirectory());
    if(screenshot) assert.ok(statSync('public/'+screenshot).isFile());
  }
});

const rects=[{top:0,bottom:400},{top:500,bottom:1400},{top:1500,bottom:1900}];
const read=(y,motion=true)=>readingPosition(rects,y,y+400,motion);
test('a long chapter stays open while reading and can be revisited', () => {
  assert.equal(read(0),0);
  assert.equal(read(250),.5);
  for(let y=500;y<=1000;y+=10) assert.equal(read(y),1);
  assert.equal(read(1250),1.5);
  assert.equal(read(1500),2);
  assert.equal(read(1250),1.5);
  assert.equal(read(250),.5);
});
test('page turns are monotone, bounded, and discrete with motion off', () => {
  let last=0;
  for(let y=-50;y<=2000;y+=3) {
    const current=read(y);
    assert.ok(current>=last && current<=2);
    assert.equal(read(y,false),Math.round(current));
    last=current;
  }
});
