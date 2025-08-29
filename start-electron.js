// Simple script to start Electron app
const { spawn } = require('child_process');
const path = require('path');

console.log('Starting CV Manager Pro Desktop Application...');

// Start Electron
const electronProcess = spawn('npx', ['electron', '.'], {
  stdio: 'inherit',
  shell: true,
  cwd: process.cwd()
});

electronProcess.on('close', (code) => {
  console.log(`Electron process exited with code ${code}`);
  process.exit(code);
});

electronProcess.on('error', (error) => {
  console.error('Failed to start Electron:', error);
  process.exit(1);
});