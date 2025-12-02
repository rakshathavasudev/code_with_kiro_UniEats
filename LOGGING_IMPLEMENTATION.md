# Logging Implementation Summary

This document outlines the comprehensive logging system implemented throughout the UniEats application.

## 🎯 Overview

A complete logging system has been implemented to track:
- API requests and responses
- User interactions (button clicks, form submissions)
- Screen navigation and views
- Authentication events
- Cart operations
- Errors and debugging information

## 📁 Files Created/Modified

### New Files
- `src/utils/logger.ts` - Core logging utility with multiple log levels
- `src/services/apiLogger.ts` - Specialized API request/response logging
- `src/hooks/useScreenLogger.ts` - React hook for easy screen-level logging
- `src/screens/DebugLogsScreen.tsx` - Debug screen to view logs in development

### Modified Files
- `src/providers/AuthProvider.tsx` - Added authentication event logging
- `src/providers/CartProvider.tsx` - Added cart operation logging
- `src/screens/LoginScreen.tsx` - Added user interaction logging
- `src/screens/HomeScreen.tsx` - Added screen view and user action logging
- `src/screens/CartScreen.tsx` - Added cart-specific user interaction logging
- `src/components/Button.tsx` - Added automatic button click logging
- `src/navigation/RootNavigator.tsx` - Added navigation state change logging
- `src/navigation/MainNavigator.tsx` - Added tab navigation logging

## 🔧 Logger Features

### Log Levels
- `DEBUG` - Development debugging information
- `INFO` - General application information
- `WARN` - Warning messages
- `ERROR` - Error conditions

### Specialized Logging Methods
- `apiRequest()` - Log API requests with sanitized data
- `apiResponse()` - Log API responses with status codes
- `apiError()` - Log API errors
- `buttonClick()` - Log button interactions
- `screenView()` - Log screen navigation
- `userAction()` - Log general user actions
- `authEvent()` - Log authentication events
- `cartAction()` - Log cart operations
- `orderEvent()` - Log order-related events
- `analyticsEvent()` - Log analytics events

### Data Sanitization
- Automatically removes sensitive data (passwords, tokens, etc.)
- Configurable sensitive field detection
- Recursive sanitization for nested objects

## 📊 What Gets Logged

### Authentication Events
- Sign in attempts and results
- Sign up attempts and results
- Sign out events
- Session restoration
- User profile loading
- Auth state changes

### User Interactions
- Button clicks with context
- Form field changes
- Screen navigation
- Tab switches
- Pull-to-refresh actions
- Menu selections

### API Operations
- All HTTP requests with method, URL, and sanitized data
- Response status codes and sanitized response data
- Error conditions with stack traces
- Supabase database operations

### Cart Operations
- Items added/removed
- Quantity changes
- Cart clearing
- Checkout initiation
- Cart persistence (load/save)

### Screen Navigation
- Screen views with user context
- Tab navigation
- Navigation state changes
- Focus events

### Error Tracking
- Application errors with context
- API failures
- Validation errors
- Network issues

## 🛠 Usage Examples

### Basic Logging
```typescript
import { logger } from '@/utils/logger';

// Simple info log
logger.info('User performed action', { actionType: 'click' });

// Error logging
logger.error('API call failed', error, userId, 'HomeScreen');

// Button click logging
logger.buttonClick('submit_button', 'LoginScreen', userId, { formValid: true });
```

### Using the Screen Logger Hook
```typescript
import { useScreenLogger } from '@/hooks/useScreenLogger';

const MyScreen = () => {
  const { logUserAction, logButtonClick, logError } = useScreenLogger({
    screenName: 'MyScreen',
    additionalData: { screenType: 'main' }
  });

  const handleButtonPress = () => {
    logButtonClick('my_button', { buttonType: 'primary' });
    // ... button logic
  };

  return (
    // ... component JSX
  );
};
```

### API Logging
```typescript
import { apiLogger } from '@/services/apiLogger';

// Automatic request/response logging
const response = await apiLogger.loggedFetch('/api/users', {
  method: 'POST',
  body: JSON.stringify(userData)
}, userId);

// Manual Supabase operation logging
apiLogger.logSupabaseOperation('users', 'select', { id: userId }, undefined, userId);
```

## 🔍 Debug Features

### Development Console
- All logs appear in development console with timestamps
- Color-coded by log level
- Structured data formatting

### Debug Screen
- In-app log viewer (`DebugLogsScreen`)
- Filter by log level
- Export logs for analysis
- Real-time log updates
- Clear logs functionality

### Log Management
- Automatic log rotation (keeps last 1000 entries)
- Persistent storage using AsyncStorage
- Export functionality for debugging

## 🚀 Benefits

### For Development
- Easy debugging with comprehensive context
- Track user flows and identify issues
- Monitor API performance and errors
- Understand user behavior patterns

### For Production
- Error tracking and monitoring
- User analytics and insights
- Performance monitoring
- Support and troubleshooting

### For QA/Testing
- Detailed test execution logs
- User interaction verification
- API call validation
- Error reproduction assistance

## 📈 Analytics Integration Ready

The logging system is designed to easily integrate with analytics services:
- Structured event data
- User context preservation
- Custom properties support
- Privacy-compliant data handling

## 🔒 Privacy & Security

- Automatic PII detection and redaction
- Configurable sensitive field filtering
- No sensitive data in logs
- Development-only detailed logging
- Production log level controls

## 🎛 Configuration

The logger can be configured for different environments:
- Development: Full logging with console output
- Staging: Reduced logging with remote collection
- Production: Error-only logging with monitoring integration

This comprehensive logging system provides full visibility into application behavior while maintaining security and performance standards.