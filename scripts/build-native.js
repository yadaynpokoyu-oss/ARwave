const { spawnSync } = require('node:child_process');
const path = require('node:path');

if (process.platform !== 'win32') {
  console.error('The Discord audio monitor is available only on Windows.');
  process.exit(1);
}

const electronVersion = require('../node_modules/electron/package.json').version;
const nodeGyp = path.join(__dirname, '..', 'node_modules', 'node-gyp', 'bin', 'node-gyp.js');
const result = spawnSync(process.execPath, [
  nodeGyp,
  'rebuild',
  `--target=${electronVersion}`,
  '--dist-url=https://electronjs.org/headers'
], { stdio: 'inherit' });

if (result.error) {
  console.error('Could not start node-gyp:', result.error);
  process.exit(1);
}
process.exit(result.status ?? 1);
