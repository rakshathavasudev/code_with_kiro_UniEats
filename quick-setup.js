#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 University Eats - Quick Setup Script\n');

// Check if .env exists
if (!fs.existsSync('.env')) {
  console.log('❌ .env file not found. Please copy .env.example to .env first.');
  console.log('Run: cp .env.example .env\n');
  process.exit(1);
}

// Read .env file
const envContent = fs.readFileSync('.env', 'utf8');
const missingVars = [];

// Check required environment variables
const requiredVars = [
  'EXPO_PUBLIC_SUPABASE_URL',
  'EXPO_PUBLIC_SUPABASE_ANON_KEY',
  'EXPO_PUBLIC_GOOGLE_MAPS_API_KEY'
];

requiredVars.forEach(varName => {
  const regex = new RegExp(`${varName}=(.+)`);
  const match = envContent.match(regex);
  if (!match || match[1].includes('your_') || match[1].trim() === '') {
    missingVars.push(varName);
  }
});

if (missingVars.length > 0) {
  console.log('❌ Missing or incomplete environment variables:');
  missingVars.forEach(varName => {
    console.log(`   - ${varName}`);
  });
  console.log('\nPlease update your .env file with actual values.');
  console.log('See setup-guide.md for detailed instructions.\n');
  process.exit(1);
}

console.log('✅ Environment variables configured');

// Check if node_modules exists
if (!fs.existsSync('node_modules')) {
  console.log('📦 Installing dependencies...');
  try {
    execSync('npm install', { stdio: 'inherit' });
    console.log('✅ Dependencies installed');
  } catch (error) {
    console.log('❌ Failed to install dependencies');
    process.exit(1);
  }
}

// Check Expo CLI
try {
  execSync('expo --version', { stdio: 'pipe' });
  console.log('✅ Expo CLI available');
} catch (error) {
  console.log('❌ Expo CLI not found. Install with: npm install -g @expo/cli');
  process.exit(1);
}

console.log('\n🎉 Setup complete! You can now run:');
console.log('   npm start     - Start development server');
console.log('   npm run ios   - Run on iOS simulator');
console.log('   npm run android - Run on Android emulator');
console.log('\nSee setup-guide.md for detailed instructions.');