# CV Manager Pro - Desktop Application

## Building the Desktop Executable (.exe)

Your CV Manager Pro web application has been configured to work as a desktop application using Electron. Follow these steps to create executable files:

### Prerequisites

1. **Download the project** from Replit as a ZIP file
2. **Extract** the ZIP file to your computer
3. **Install Node.js** (version 16 or higher) from https://nodejs.org
4. **Open terminal/command prompt** in the project folder

### Quick Build Process

#### Option 1: Automated Build (Recommended)
```bash
# Install dependencies
npm install

# Build desktop app for Windows
node build-desktop.js
```

#### Option 2: Manual Build
```bash
# Install dependencies
npm install

# Build frontend
npx vite build

# Build backend
npx esbuild server/index.ts --platform=node --packages=external --bundle --format=cjs --outdir=dist

# Build desktop executable
npx electron-builder --config electron-builder.json --win --x64
```

### Testing the Desktop App

Before building, you can test the desktop version:

```bash
# Install dependencies
npm install

# Start the desktop app in development mode
node start-electron.js
```

### Output Files

After successful build, you'll find these files in the `build/` folder:

- **`CV-Manager-Pro Setup 1.0.0.exe`** - Full installer for Windows
- **`CV-Manager-Pro-Portable.exe`** - Portable version (no installation needed)

### Features of Desktop Version

✅ **Standalone Application** - No browser required
✅ **Offline Functionality** - Works without internet
✅ **Native Menu Bar** - File, View, Window, Help menus
✅ **Keyboard Shortcuts** - Ctrl+N (New CV), Ctrl+U (Upload), etc.
✅ **System Integration** - Desktop shortcuts and start menu entries
✅ **Professional Installer** - Easy distribution to users

### Keyboard Shortcuts

- **Ctrl+N** - Create New CV
- **Ctrl+U** - Upload CV
- **Ctrl+D** - Go to Dashboard
- **Ctrl+B** - Browse CVs
- **F11** - Toggle Fullscreen
- **F12** - Open Developer Tools (development only)

### Distribution

You can distribute the executable files to users without them needing to install Node.js, browsers, or any other dependencies. The app is completely self-contained.

### Cross-Platform Building

To build for other platforms:

```bash
# For macOS
npx electron-builder --config electron-builder.json --mac

# For Linux
npx electron-builder --config electron-builder.json --linux

# For all platforms
npx electron-builder --config electron-builder.json
```

### Troubleshooting

If you encounter issues:

1. **Make sure Node.js is installed** (check with `node --version`)
2. **Clear cache**: Delete `node_modules` and run `npm install` again
3. **Check dependencies**: Ensure all packages are installed properly
4. **Windows Defender**: May flag the executable as unknown - this is normal for new applications

### File Structure

```
project/
├── electron.js                 # Main Electron process
├── electron-builder.json       # Build configuration
├── start-electron.js          # Development launcher
├── build-desktop.js           # Build script
├── client/                     # React frontend
├── server/                     # Express backend
├── shared/                     # Shared types/schemas
└── build/                      # Output executables (after build)
```

Your CV Manager Pro is now ready to be packaged as a professional desktop application!