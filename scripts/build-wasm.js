// Compiles rust/ to WebAssembly and copies the result to wasm/, which is committed
// because Vercel only serves static files.
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..');
execFileSync('cargo', ['build', '--release', '--target', 'wasm32-unknown-unknown'],
    { cwd: path.join(root, 'rust'), stdio: 'inherit' });
fs.mkdirSync(path.join(root, 'wasm'), { recursive: true });
fs.copyFileSync(path.join(root, 'rust/target/wasm32-unknown-unknown/release/raycast.wasm'),
    path.join(root, 'wasm/raycast.wasm'));
