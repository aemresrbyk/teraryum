// node test-world.js: does world.js continue the shared world exactly, also after a pause, and grant wishes?
const assert = require('assert'), fs = require('fs'), os = require('os'), path = require('path'), zlib = require('zlib');
const { execFileSync } = require('child_process');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'teraryum-')), SLOT = 600000;
const clock = path.join(dir, 'clock.js');
fs.writeFileSync(clock, 'Date.now = () => +process.env.NOW;');

const start = 3000000 * SLOT + 1000;
function run(name, now, ahead, ...args) {
  const out = path.join(dir, name);
  execFileSync(process.execPath, ['-r', clock, path.join(__dirname, 'world.js'), out, ...args], { env: { ...process.env, NOW: now, AHEAD: ahead } });
  const file = slot => path.join(out, 'world', `${slot}.json.gz`);
  return { file, index: JSON.parse(fs.readFileSync(path.join(out, 'world', 'index.json'))), read: slot => zlib.gunzipSync(fs.readFileSync(file(slot))).toString() };
}

const a = run('a', start, 4, '');
assert.deepEqual(a.index, { first: 3000000, last: 3000004 });
// The next run starts from a published copy and must write the same future
const b = run('b', start + 2 * SLOT, 4, a.file(3000002));
for (const slot of [3000002, 3000003, 3000004]) assert(a.read(slot) === b.read(slot), `copy ${slot} differs`);
// A pause longer than the copies reach: continuing from the last copy gives the world that never paused
const late = run('late', start + 6 * SLOT, 1, a.file(3000004));
assert.deepEqual(late.index, { first: 3000006, last: 3000007 });
assert(late.read(3000006) === b.read(3000006), 'the pause changed the world');
// A wish comes true in the next copy, and not before
const wish = run('wish', start, 2, a.file(3000000), 'rain');
assert(wish.read(3000000) === a.read(3000000) && wish.read(3000001) !== a.read(3000001), 'no rain');
fs.rmSync(dir, { recursive: true });
console.log('ok');
