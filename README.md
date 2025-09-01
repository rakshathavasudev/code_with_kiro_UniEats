# University Eats - Campus Food Delivery App

A React Native mobile application built with Expo that connects students with on-campus dining venues and facilitates delivery by student couriers.

## Features

- **Student Experience**: Browse campus venues, order food, track deliveries in real-time
- **Delivery Partner Dashboard**: Accept orders, manage deliveries, track earnings
- **Real-time Updates**: Live order tracking with push notifications
- **Campus-Focused**: Designed specifically for university environments
- **Cross-Platform**: iOS and Android support with Expo

## Tech Stack

- **Frontend**: React Native with Expo (TypeScript)
- **Backend**: Supabase (PostgreSQL, Auth, Real-time, Edge Functions)
- **Navigation**: React Navigation v6
- **State Management**: TanStack React Query + Context API
- **Maps**: React Native Maps with Google Maps
- **Notifications**: Expo Push Notifications
- **Storage**: Expo SecureStore + AsyncStorage

## Prerequisites

- Node.js (v18 or later)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- iOS Simulator (for iOS development)
- Android Studio/Emulator (for Android development)

## Getting Started

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd university-eats
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Set up environment variables**

   ```bash
   cp .env.example .env
   # Edit .env with your Supabase and Google Maps credentials
   ```

4. **Start the development server**

   ```bash
   npm start
   ```

5. **Run on device/simulator**
   - Press `i` for iOS simulator
   - Press `a` for Android emulator
   - Scan QR code with Expo Go app for physical device

## Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android device/emulator
- `npm run ios` - Run on iOS device/simulator
- `npm run web` - Run web version (limited functionality)
- `npm test` - Run Jest tests
- `npm run lint` - Run ESLint
- `npm run build` - Build with EAS Build
- `npm run submit` - Submit to app stores with EAS Submit

## Project Structure

```
src/
├── components/         # Reusable UI components
├── screens/           # Application screens
├── navigation/        # Navigation configuration
├── providers/         # Context providers (Auth, Cart)
├── services/          # API services and Supabase client
├── hooks/            # Custom React hooks
├── utils/            # Utility functions
├── constants/        # App constants and theme
├── types.ts          # TypeScript type definitions
└── App.tsx           # Root application component
```

## Configuration

### Supabase Setup

1. Create a new Supabase project
2. Set up the database schema (see design document)
3. Configure Row Level Security policies
4. Add your Supabase URL and anon key to environment variables

### Google Maps Setup

1. Create a Google Cloud Platform project
2. Enable Maps SDK for iOS/Android
3. Generate API keys
4. Add the API key to environment variables

### Push Notifications

1. Configure Expo Push Notifications
2. Set up notification channels for Android
3. Handle notification permissions

## Development Workflow

1. **Authentication Flow**: Users can register as students or delivery partners
2. **Student Flow**: Browse venues → Select items → Add to cart → Checkout → Track order
3. **Delivery Partner Flow**: View available orders → Accept order → Update status → Complete delivery
4. **Real-time Updates**: Order status changes are broadcast to all relevant users

## Testing

- **Unit Tests**: Jest with React Native Testing Library
- **Integration Tests**: API endpoints and database operations
- **E2E Tests**: Critical user flows with Detox (future enhancement)

## Deployment

### Development Builds

```bash
eas build --profile development
```

### Production Builds

```bash
eas build --profile production
```

### App Store Submission

```bash
eas submit --profile production
```

## Environment Variables

Required environment variables (see `.env.example`):

- `EXPO_PUBLIC_SUPABASE_URL` - Your Supabase project URL
- `EXPO_PUBLIC_SUPABASE_ANON_KEY` - Your Supabase anonymous key
- `EXPO_PUBLIC_GOOGLE_MAPS_API_KEY` - Google Maps API key
- `EXPO_PUBLIC_EAS_PROJECT_ID` - EAS project ID

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Architecture Notes

- **Role-based Navigation**: Different UI flows for students vs delivery partners
- **Offline Support**: Cart persistence and cached data
- **Real-time Features**: Supabase Realtime for order updates
- **Security**: Row Level Security policies and JWT authentication
- **Performance**: Image caching, query optimization, and list virtualization

## License

This project is licensed under the MIT License - see the LICENSE file for details.
