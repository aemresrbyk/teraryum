// node test.js — does the ecosystem stay balanced over a long run?
const assert = require('assert');
const src = require('fs').readFileSync(__dirname + '/index.html', 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const { step, type } = new Function(src + '; return { step, type };')();
const alive = [0, 0, 0, 0], T = 4000;
for (let t = 1; t <= T; t++) {
  step();
  const n = [0, 0, 0, 0];
  for (const v of type) n[v]++;
  n.forEach((v, k) => { if (v > 20) alive[k]++; });
  if (t % 400 === 0) console.log(t, 'soil/moss/bugs/hunters', n.join(' '));
}
for (const k of [1, 2, 3]) assert(alive[k] > T * 0.9, `species ${k} is missing too often: ${alive[k]}/${T}`);
console.log('ok');
