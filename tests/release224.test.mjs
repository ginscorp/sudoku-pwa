import test from 'node:test';
import assert from 'node:assert/strict';
import {reasonLines,trends} from '../dist/js/why.js';
import {coachStep} from '../dist/js/coach.js';
import {CATALOG} from '../dist/js/catalog.js';
import {parseGrid} from '../dist/js/engine.js';
import {LESSONS} from '../dist/js/academy.js';
import {LESSON_EXAMPLES} from '../dist/js/lesson-examples.js';
test('Every alternative of a single cites an actual peer',()=>{
 const g=parseGrid(CATALOG.levels.easy[0].solution);g[0]=0;
 const s=coachStep(g),lines=reasonLines(g,s);assert.equal(lines.length,9);
 for(const l of lines.slice(0,8)){const [,r,c]=l.match(/с(\d)к(\d)/);assert.equal(g[(r-1)*9+c*1-1],Number(l[0]))}
});
test('Every lesson has targets for guided practice',()=>{
 for(const lesson of LESSONS){const ex=LESSON_EXAMPLES[lesson.id];assert.ok(ex.cells.length);assert.equal(ex.steps.length,3)}
});
test('Historical stats with no view count stay unclassified',()=>{
 const html=trends([{at:new Date().toISOString(),hints:0,mistakes:0,elapsedMs:1}],String);assert.ok(!html.includes('Без помощи'))
});
