// Build script for creating desktop executable
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

async function runCommand(command, args, options = {}) {
  return new Promise((resolve, reject) => {
    console.log(`Running: ${command} ${args.join(' ')}`);
    const process = spawn(command, args, {
      stdio: 'inherit',
      shell: true,
      ...options
    });

    process.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Command failed with code ${code}`));
      }
    });

    process.on('error', reject);
  });
}

async function buildDesktopApp() {
  try {
    console.log('🏗️  Building CV Manager Pro Desktop Application...\n');

    // Step 1: Build the frontend
    console.log('📦 Step 1: Building frontend...');
    await runCommand('npx', ['vite', 'build']);

    // Step 2: Build the backend
    console.log('🖥️  Step 2: Building backend...');
    await runCommand('npx', ['esbuild', 'server/index.ts', '--platform=node', '--packages=external', '--bundle', '--format=cjs', '--outdir=dist']);

    // Step 3: Build Electron app
    console.log('⚡ Step 3: Building Electron application...');
    
    // Build for Windows (default)
    await runCommand('npx', ['electron-builder', '--config', 'electron-builder.json', '--win', '--x64']);

    console.log('✅ Build completed successfully!');
    console.log('📁 Check the "build" folder for your executable files.');
    console.log('🖥️  Windows executable: build/CV-Manager-Pro Setup 1.0.0.exe');
    console.log('💾 Portable version: build/CV-Manager-Pro-Portable.exe');

  } catch (error) {
    console.error('❌ Build failed:', error.message);
    process.exit(1);
  }
}

// Check if this is being run directly
if (require.main === module) {
  buildDesktopApp();
}

module.exports = { buildDesktopApp };