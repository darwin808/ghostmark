#!/usr/bin/env node

import { cpSync, rmSync, existsSync, mkdirSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const root = resolve(__dirname, '..');
const src = resolve(root, 'src');
const dist = resolve(root, 'dist');

// Clean dist
if (existsSync(dist)) {
  rmSync(dist, { recursive: true });
}

// Create dist directory
mkdirSync(dist, { recursive: true });

// Copy all source files to dist
cpSync(src, dist, { recursive: true });

console.log('Build complete! Extension ready in ./dist');
console.log('');
console.log('To load in Chrome:');
console.log('1. Open chrome://extensions');
console.log('2. Enable "Developer mode"');
console.log('3. Click "Load unpacked"');
console.log('4. Select the dist folder');
