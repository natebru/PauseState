const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const build = path.resolve(__dirname, '../build');
const read = file => fs.readFileSync(path.join(build, file), 'utf8');

assert.equal(read('CNAME').trim(), 'pausestate.net');
assert.match(read('index.html'), /Guided sessions/);
assert.match(read('v1/index.html'), /id="root"/);
for (const prefix of ['/', '/v1/']) {
  for (const [, url] of read(prefix + 'index.html').matchAll(/(?:href|src)="(\/[^"]+)"/g)) {
    assert.ok(url.startsWith(prefix), url);
    assert.ok(fs.existsSync(path.join(build, url)), url);
  }
}
for (const url of Object.values(JSON.parse(read('v1/asset-manifest.json')).files)) {
  assert.ok(url.startsWith('/v1/'), url);
  assert.ok(fs.existsSync(path.join(build, url)), url);
}
for (const file of ['preview.mp3','practice-5.mp3','practice-10.mp3','scene.js','practices.js']) {
  assert.ok(fs.statSync(path.join(build, file)).size > 0, file);
}
console.log('Verified homepage, guided audio, domain and v1 assets.');
