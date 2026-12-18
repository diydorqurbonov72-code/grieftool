const { existsSync } = require('node:fs');
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const root = __dirname;
const port = Number(process.env.SERVER_PORT || process.env.PORT || 3000);

process.env.PORT = String(port);
process.env.HOSTNAME = '0.0.0.0';
process.env.DATA_DIR = process.env.DATA_DIR || path.resolve(root, '..', 'grieftool-data');
process.env.npm_config_engine_strict = 'false';

const runtimeServer = path.join(root, 'runtime', 'server.js');

if (existsSync(runtimeServer)) {
  require(runtimeServer);
  return;
}

function run(command, args) {
  const result = spawnSync(command, args, { cwd: root, stdio: 'inherit', shell: process.platform === 'win32' });
  if (result.status !== 0) process.exit(result.status || 1);
}

if (!existsSync(path.join(root, 'node_modules', 'next'))) {
  run('npm', ['install', '--omit=dev', '--no-audit', '--no-fund', '--engine-strict=false']);
}
if (!existsSync(path.join(root, '.next', 'BUILD_ID'))) {
  run('npm', ['run', 'build']);
}

const http = require('node:http');
const next = require('next');
const app = next({ dev: false, dir: root, hostname: '0.0.0.0', port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  http.createServer((req, res) => handle(req, res)).listen(port, '0.0.0.0', () => {
    console.log(`GriefTool site listening on ${port}`);
  });
}).catch((error) => {
  console.error(error);
  process.exit(1);
});
