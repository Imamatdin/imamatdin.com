// Regression check for the pinned native recording and the approved renderer's decoder.
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
const html = readFileSync(new URL('../public/studies/selected-works.html', import.meta.url), 'utf8');
const raw = readFileSync(new URL('../public/studies/zeroth-law/replay.json', import.meta.url));
const sha = createHash('sha1').update('blob ' + raw.length + '\0').update(raw).digest('hex');
assert.equal(sha, 'e94bbb13ca47f2c8dc30a8a5a7efc77dbd33283d');
const recording = JSON.parse(raw.toString('utf8'));
const start = html.indexOf('function floorIndex(', 690000);
const end = html.indexOf('// Offline excerpt: retain', start);
const begin = html.indexOf('function decodeNative(j)');
const finish = html.indexOf('async function validateText', begin);
assert.ok(start >= 0 && end > start && begin >= 0 && finish > begin);
const { decodeNative, poseAt } = new Function('REF_W', 'REF_H', 'prepareNative',
  html.slice(start, end) + html.slice(begin, finish) + ';return {decodeNative,poseAt};'
)(1920, 1080, track => track);
const data = decodeNative(recording);
assert.equal(data.tracks.length, 452);
assert.equal(data.n, 31938);
assert.equal(data.duration, 127.6275);
const capacity = [231, 6, 2, 178, 9, 26];
let count = 0;
for (let i = 0; i <= 2552; i++) {
  const t = i * .05;
  const visible = [0, 0, 0, 0, 0, 0];
  for (const tr of data.tracks) {
    const pose = poseAt(tr, t);
    if (!pose) continue;
    assert.ok(Number.isFinite(pose.x) && Number.isFinite(pose.y) && pose.i >= 0);
    visible[tr.cls]++;
    count++;
  }
  visible.forEach((n, k) => assert.ok(n <= capacity[k], 'class capacity exceeded'));
}
assert.equal(count, 132117);
assert.ok(html.includes("const SOURCE_URLS=['/studies/zeroth-law/replay.json'];"));
console.log('PASS: pinned recording, 452 tracks, 31,938 samples, 2,553 timestamps, 132,117 active poses.');
