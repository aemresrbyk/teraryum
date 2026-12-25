// node test.js — does the ecosystem stay balanced through ten years of seasons?
const assert = require('assert');
const src = require('fs').readFileSync(__dirname + '/index.html', 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const { step, world } = new Function(src + '; return { step, world };')();
const NAMES = ['soil', 'moss', 'bugs', 'hunters'], T = 3650;
const alive = [0, 0, 0, 0], low = [Infinity, Infinity, Infinity, Infinity];
for (let t = 1; t <= T; t++) {
  step();
  for (const k of [1, 2, 3]) {
    const v = world.count[k];
    if (v > 20) alive[k]++;
    low[k] = Math.min(low[k], v);
  }
  if (t % 365 === 0) console.log(`year ${t / 365}`, NAMES.map((s, k) => `${s} ${world.count[k]}`).join('  '));
}
console.log('lowest', [1, 2, 3].map(k => `${NAMES[k]} ${low[k]}`).join('  '), ' rescues', world.arrivals);
for (const k of [1, 2, 3]) assert(alive[k] > T * 0.98, `${NAMES[k]} missing too often: ${alive[k]}/${T}`);
// Rescues are a safety net; needing them often means the rules themselves are out of balance
assert(world.arrivals <= 5, `too many rescues: ${world.arrivals}`);
console.log('ok');
