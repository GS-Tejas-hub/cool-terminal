#!/usr/bin/env node
/**
 * Cool Terminal installer.
 * Adds (or updates) the `statusLine` entry in your ~/.claude/settings.json so
 * Claude Code runs this status line. Existing settings are preserved — only the
 * statusLine key is touched. Re-running is safe (idempotent).
 *
 *   node install.js          # install / update
 *   node install.js --remove # remove the status line again
 */
const fs = require('fs');
const os = require('os');
const path = require('path');

const claudeDir = path.join(os.homedir(), '.claude');
const settingsPath = path.join(claudeDir, 'settings.json');
const scriptPath = path.join(__dirname, 'statusline.js');
const remove = process.argv.includes('--remove');

try { fs.mkdirSync(claudeDir, { recursive: true }); } catch (_) {}

let settings = {};
try { settings = JSON.parse(fs.readFileSync(settingsPath, 'utf8')) || {}; } catch (_) {}

if (remove) {
  delete settings.statusLine;
  console.log('\x1b[33m✖  Removed the Cool Terminal status line.\x1b[0m');
} else {
  settings.statusLine = { type: 'command', command: `node "${scriptPath}"` };
  console.log('\x1b[32m✔  Cool Terminal installed!\x1b[0m');
}

fs.writeFileSync(settingsPath, JSON.stringify(settings, null, 2));

console.log(`   settings.json → ${settingsPath}`);
if (!remove) {
  console.log(`   status line   → ${scriptPath}`);
  console.log('\n   Restart Claude Code (or start a new session) to see it. Enjoy! ✨');
}
