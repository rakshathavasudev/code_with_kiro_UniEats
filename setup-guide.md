# University Eats - Mobile App Setup Guide

## Prerequisites ✅
- [x] Node.js (v18+) 
- [x] Expo CLI
- [x] EAS CLI
- [x] Project dependencies installed

## Required Services Setup

### 1. Supabase Backend Setup
1. **Create Supabase Account**: Go to [supabase.com](https://supabase.com)
2. **Create New Project**: 
   - Project name: "University Eats"
   - Database password: (save this securely)
   - Region: Choose closest to your location
3. **Get API Keys**:
   - Go to Settings → API
   - Copy "Project URL" and "anon public" key
   - Add to your `.env` file

### 2. Google Maps API Setup
1. **Google Cloud Console**: Go to [console.cloud.google.com](https://console.cloud.google.com)
2. **Create/Select Project**: "University Eats"
3. **Enable APIs**:
   - Maps SDK for Android
   - Maps SDK for iOS  
   - Places API
4. **Create API Key**:
   - Go to Credentials → Create Credentials → API Key
   - Restrict to your app (optional for development)
   - Add to your `.env` file

### 3. Expo Account Setup
1. **Create Account**: Go to [expo.dev](https://expo.dev)
2. **Login via CLI**: Run `eas login`
3. **Create Project**: Run `eas init` in project directory

## Environment Configuration

Edit your `.env` file with your actual values:

```env
# Supabase Configuration
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your_anon_key_here

# Google Maps API Key
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=your_google_maps_key_here

# EAS Build Configuration (after running eas init)
EAS_PROJECT_ID=your_eas_project_id

# Development Configuration
NODE_ENV=development
```

## Database Setup

Run the database migrations:
```bash
# Install Supabase CLI
npm install -g supabase

# Link to your project
supabase link --project-ref your-project-ref

# Run migrations
supabase db push
```

## Development Commands

### Start Development Server
```bash
npm start
```

### Run on Specific Platform
```bash
npm run ios      # iOS Simulator
npm run android  # Android Emulator  
npm run web      # Web browser (limited functionality)
```

### Testing
```bash
npm test         # Run tests
npm run lint     # Check code quality
```

## Mobile Device Setup

### iOS (Mac required)
1. **Install Xcode**: From Mac App Store
2. **iOS Simulator**: Included with Xcode
3. **Physical Device**: Install Expo Go app from App Store

### Android
1. **Android Studio**: Download from [developer.android.com](https://developer.android.com/studio)
2. **Create AVD**: Android Virtual Device in Android Studio
3. **Physical Device**: Install Expo Go app from Play Store

## Troubleshooting

### Common Issues:

1. **Metro bundler issues**: 
   ```bash
   npx expo start --clear
   ```

2. **Node modules issues**:
   ```bash
   rm -rf node_modules package-lock.json
   npm install
   ```

3. **Environment variables not loading**:
   - Restart the development server
   - Check `.env` file syntax (no spaces around =)

4. **Supabase connection issues**:
   - Verify URL and keys in Supabase dashboard
   - Check network connectivity

## Next Steps

1. ✅ Complete service setup (Supabase, Google Maps, Expo)
2. ✅ Configure environment variables
3. ✅ Run database migrations
4. ✅ Start development server
5. ✅ Test on device/simulator
6. 🔄 Begin development!

## Need Help?

- **Expo Docs**: [docs.expo.dev](https://docs.expo.dev)
- **Supabase Docs**: [supabase.com/docs](https://supabase.com/docs)
- **React Native Docs**: [reactnative.dev](https://reactnative.dev)