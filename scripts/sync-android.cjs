const { existsSync } = require('node:fs');
const { execFileSync } = require('node:child_process');
const path = require('node:path');
const cli = require.resolve('@capacitor/cli/bin/capacitor');
const run = (...args) => execFileSync(process.execPath, args, { stdio: 'inherit' });

if (!existsSync('android/app/src/main/AndroidManifest.xml')) run(cli, 'add', 'android');
run(path.join(__dirname, 'prepare-android.cjs'));
run(cli, 'sync', 'android');
