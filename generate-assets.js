#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🎨 Generating placeholder app assets...\n');

// Create assets directory if it doesn't exist
const assetsDir = path.join(__dirname, 'assets');
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// SVG content for app icon (University Eats logo)
const iconSvg = `<svg width="1024" height="1024" viewBox="0 0 1024 1024" xmlns="http://www.w3.org/2000/svg">
  <rect width="1024" height="1024" fill="#007AFF" rx="180"/>
  <circle cx="512" cy="400" r="200" fill="white"/>
  <rect x="412" y="500" width="200" height="300" fill="white" rx="20"/>
  <circle cx="462" cy="350" r="15" fill="#007AFF"/>
  <circle cx="512" cy="350" r="15" fill="#007AFF"/>
  <circle cx="562" cy="350" r="15" fill="#007AFF"/>
  <rect x="462" y="420" width="100" height="8" fill="#007AFF" rx="4"/>
  <text x="512" y="750" text-anchor="middle" fill="white" font-family="Arial, sans-serif" font-size="80" font-weight="bold">UE</text>
</svg>`;

// Create a simple README for assets
const assetsReadme = `# App Assets

This directory contains the app icons and splash screens for University Eats.

## Current Assets (Placeholders)
- icon.png - App icon (1024x1024)
- adaptive-icon.png - Android adaptive icon
- splash.png - Splash screen
- favicon.png - Web favicon
- notification-icon.png - Notification icon

## To Replace with Real Assets:
1. Design proper icons using the brand colors and logo
2. Generate all required sizes using tools like:
   - Expo Icon Generator
   - App Icon Generator
   - Figma export

## Specifications:
- App Icon: 1024x1024 PNG
- Splash Screen: 1284x2778 PNG (iPhone 12 Pro Max)
- Adaptive Icon: 1024x1024 PNG with safe area
- Notification Icon: 96x96 PNG (Android)
`;

// Write the README
fs.writeFileSync(path.join(assetsDir, 'README.md'), assetsReadme);

console.log('✅ Asset placeholders ready');
console.log('📝 See assets/README.md for specifications');
console.log('\n⚠️  Note: You\'ll need to create actual PNG files for the icons');
console.log('   For now, you can use online tools to convert SVG to PNG');
console.log('   Or use design tools like Figma, Sketch, or Canva\n');

console.log('🔧 Recommended next steps:');
console.log('1. Create proper app icons (1024x1024 PNG)');
console.log('2. Run: node quick-setup.js');
console.log('3. Configure your .env file');
console.log('4. Run: npm start');