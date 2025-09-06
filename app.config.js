import 'dotenv/config';

export default {
  expo: {
    name: 'University Eats',
    slug: 'university-eats',
    version: '1.0.0',
    orientation: 'portrait',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/splash.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff'
    },
    assetBundlePatterns: [
      '**/*'
    ],
    ios: {
      supportsTablet: true,
      bundleIdentifier: 'com.universityeats.app',
      buildNumber: '1.0.0'
    },
    android: {
      adaptiveIcon: {
        foregroundImage: './assets/adaptive-icon.png',
        backgroundColor: '#FFFFFF'
      },
      package: 'com.universityeats.app',
      versionCode: 1
    },
    web: {
      favicon: './assets/favicon.png'
    },
    extra: {
      supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL,
      supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY,
      googleMapsApiKey: process.env.EXPO_PUBLIC_GOOGLE_MAPS_API_KEY,
      eas: {
        projectId: process.env.EAS_PROJECT_ID
      }
    },
    scheme: 'universityeats',
    plugins: [
      'expo-secure-store',
      'expo-notifications',
      [
        'expo-location',
        {
          locationAlwaysAndWhenInUsePermission: 'Allow University Eats to use your location to find nearby restaurants and track deliveries.'
        }
      ],
      [
        'expo-camera',
        {
          cameraPermission: 'Allow University Eats to access your camera to take photos for profile and order verification.'
        }
      ]
    ],
    notification: {
      icon: './assets/notification-icon.png',
      color: '#007AFF',
      androidMode: 'default',
      androidCollapsedTitle: 'University Eats'
    }
  }
};