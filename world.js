// node world.js <outDir> [savedWorld.json.gz] [fire|flood|plague|rain]
// Computes the shared world some hours ahead and writes a copy for every ten minutes. The simulation is
// seeded, so these copies are exactly what viewers' own browsers arrive at when they get there.
const fs = require('fs'), path = require('path'), zlib = require('zlib');
// Copies, of ten minutes each: a day. GitHub starts the two-hourly runs 4 to 12 hours apart
const AHEAD = +process.env.AHEAD || 144;
const MAX_STEPS = 90000; // most steps spent on catching up after an outage
const [, , out, saved, wish] = process.argv;
const src = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8').match(/<script>([\s\S]*)<\/script>/)[1];
const { step, pack, unpack, world, strike, rain, rnd, bornAt, lines, SLOT_MS, W, H } =
  new Function(src + '; return { step, pack, unpack, world, strike, rain, rnd, bornAt, lines, SLOT_MS, W, H };')();

const now = Math.floor(Date.now() / SLOT_MS);
if (saved) unpack(JSON.parse(zlib.gunzipSync(fs.readFileSync(saved))));
else {
  world.born = world.time = now * SLOT_MS;
  bornAt.fill(world.time);
  for (const l of lines.values()) l.born = world.time;
  unpack(pack());
}
world.shared = true;

const slot = () => world.time / SLOT_MS;
if (!Number.isInteger(slot())) throw new Error('The saved world is not on a ten minute mark');
const behind = (now - slot()) * SLOT_MS;
if (behind > 0) { // normally zero: only after an outage
  const steps = Math.min(behind / 1000, MAX_STEPS), stride = Math.max(1000, Math.ceil(behind / steps / 1000) * 1000);
  console.log(`Catching up ${behind / 1000} s`);
  while (now * SLOT_MS - world.time >= stride) step(stride);
  while (slot() < now) step(1000);
}

fs.mkdirSync(path.join(out, 'world'), { recursive: true });
const write = () => fs.writeFileSync(path.join(out, 'world', `${slot()}.json.gz`), zlib.gzipSync(JSON.stringify(pack())));
const first = slot(), last = now + AHEAD;
// Leave time to publish before a wish comes true
const due = wish ? now + (Date.now() % SLOT_MS < SLOT_MS / 2 ? 1 : 2) : -1;
write();
while (slot() < last) {
  step(1000);
  if (!Number.isInteger(slot())) continue;
  if (slot() === due) {
    if (wish === 'rain') for (let k = 0; k < 40; k++) rain(rnd(W), rnd(H), 20, 0.7);
    else if (!strike(wish)) console.log(`::warning::No ${wish} now: another disaster is under way, or a species is too weak`);
    unpack(pack());
  }
  write();
}
fs.writeFileSync(path.join(out, 'world', 'index.json'), JSON.stringify({ first, last }));
console.log(`Copies ${first} to ${last}; moss, bugs, hunters:`, world.count.slice(1, 4).join(' '), '| rescues', world.arrivals);
