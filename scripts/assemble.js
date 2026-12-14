const fs = require('node:fs');
const path = require('node:path');
const build = path.resolve(__dirname, '../build');
const archive = path.join(build, 'v1');

// CRA uses the homepage setting for its entry points, lazy chunks and media.
const files = fs.readdirSync(build);
fs.mkdirSync(archive);
for (const file of files) {
  if (['CNAME', 'robots.txt'].includes(file)) continue;
  fs.renameSync(path.join(build, file), path.join(archive, file));
}
fs.copyFileSync(path.join(archive, 'favicon.ico'), path.join(build, 'favicon.ico'));
fs.cpSync(path.resolve(__dirname, '../guided'), build, {recursive: true});
