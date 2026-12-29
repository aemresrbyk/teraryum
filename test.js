// node test.js [seed]: does the ecosystem stay balanced through long seasons, evolution and disasters? (about half a minute)
// The same seed always gives the same run. Without one a random seed is taken and printed.
// The parts start from the same young world and run side by side; node test.js 7 winter runs one of them
const assert = require('assert');
const seed = +process.argv[2] || Date.now() % 1e6, part = process.argv[3];
const PARTS = ['winter', 'summer', 'years', 'disasters', 'copies'];
if (!part) {
  console.log('seed', seed);
  const { execFile } = require('child_process');
  let left = PARTS.length;
  for (const p of PARTS) execFile(process.execPath, [__filename, seed, p], (error, out, err) => {
    process.stdout.write(out + err);
    if (error) { process.exitCode = 1; console.log(`FAILED: ${p}`); }
    if (--left === 0 && !process.exitCode) console.log('ok');
  });
  return;
}
assert(PARTS.includes(part), `no such part: ${part}`);
let state = seed;
Math.random = () => { // mulberry32
  let t = state += 0x6D2B79F5;
  t = Math.imul(t ^ t >>> 15, t | 1);
  t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  return ((t ^ t >>> 14) >>> 0) / 2 ** 32;
};
const src = require('fs').readFileSync(__dirname + '/index.html', 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const { step, world, YEAR_MS, strike, colonies, pack, unpack } = new Function(src + '; return { step, world, YEAR_MS, strike, colonies, pack, unpack };')();
const NAMES = ['soil', 'moss', 'bugs', 'hunters'];

function run(label, steps, ms) {
  const alive = [0, 0, 0, 0], low = [Infinity, Infinity, Infinity, Infinity], before = world.arrivals;
  for (let t = 0; t < steps; t++) {
    step(ms);
    for (const k of [1, 2, 3]) {
      const v = world.count[k];
      if (v > 20) alive[k]++;
      low[k] = Math.min(low[k], v);
    }
  }
  const rescues = world.arrivals - before;
  console.log(label, '| lowest', [1, 2, 3].map(k => `${NAMES[k]} ${low[k]}`).join(', '), '| rescues', rescues);
  for (const k of [2, 3]) console.log(`  ${NAMES[k]} genes: speed, sight, birth energy, hardiness`, world.mean[k].map(v => v.toFixed(2)).join(' '));
  for (const k of [1, 2, 3]) assert(alive[k] > steps * 0.98, `${NAMES[k]} missing too often: ${alive[k]}/${steps}`);
  // Rescues are a safety net; needing them often means the rules themselves are out of balance
  assert(rescues <= 5, `too many rescues: ${rescues}`);
}

// Live, a season lasts for many thousands of steps, so hold the calendar still at its extremes
if (part === 'winter') { world.time = 0.04 * YEAR_MS; run('deep winter  ', 12000, 0); }
if (part === 'summer') { world.time = 0.54 * YEAR_MS; run('high summer  ', 6000, 0); }
// After a long absence a year can be squeezed into few steps
if (part === 'years') run('hurried years', 20 * 365, YEAR_MS / 365);
// Disasters back to back, far more often than they come by themselves
if (part === 'disasters') {
  run('growing up   ', 1500, 0);
  for (const kind of ['fire', 'flood', 'plague', 'plague']) {
    for (let t = 0; t < 5000 && !strike(kind); t++) step(0);
    assert(world.event && world.event.kind === kind, `${kind} never started`);
    const started = world.event; // another of the same kind may follow by chance
    run(kind.padEnd(13), 800, 0);
    assert(world.event !== started, `${kind} never ended`);
  }
  for (const [, text] of world.news) console.log(' ', text);
}
// The same copy always has the same future; the shared world depends on it
if (part === 'copies') {
  for (let t = 0; t < 300; t++) step(1000);
  unpack(pack());
  const copy = JSON.stringify(pack());
  const future = () => { unpack(JSON.parse(copy)); for (let t = 0; t < 300; t++) step(1000); return JSON.stringify(pack()); };
  assert(future() === future(), 'the future is not reproducible');
}
assert(colonies.length >= 2 && world.count[6] > 0, 'no ants');
