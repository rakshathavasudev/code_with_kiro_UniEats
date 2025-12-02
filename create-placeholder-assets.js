const fs = require('fs');
const path = require('path');

// Create a simple 1x1 transparent PNG as base64
const transparentPng = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==';

// Create assets directory
const assetsDir = './assets';
if (!fs.existsSync(assetsDir)) {
  fs.mkdirSync(assetsDir, { recursive: true });
}

// Create placeholder PNG files
const assets = [
  'icon.png',
  'adaptive-icon.png', 
  'splash.png',
  'favicon.png',
  'notification-icon.png'
];

assets.forEach(asset => {
  const filePath = path.join(assetsDir, asset);
  fs.writeFileSync(filePath, Buffer.from(transparentPng, 'base64'));
  console.log(`✅ Created placeholder: ${asset}`);
});

console.log('\n🎉 Placeholder assets created!');
console.log('⚠️  These are minimal placeholders - replace with real assets later');