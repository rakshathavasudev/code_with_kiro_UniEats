# Design Document

## Overview

The University Food Delivery App is a React Native mobile application built with Expo that connects students, campus dining venues, and student delivery partners. The system uses Supabase as the backend-as-a-service platform, providing PostgreSQL database, authentication, real-time subscriptions, and edge functions for business logic.

The application follows a role-based architecture supporting three user types: students (customers), delivery partners (couriers), and administrators (venue managers). The MVP implements a mock payment system to focus on core delivery functionality while establishing patterns for future payment integration.

## Architecture

### Frontend Architecture

**Mobile Application Framework:**
- React Native with Expo (Managed Workflow) for cross-platform development
- Expo Application Services (EAS) for build and deployment
- Over-the-Air (OTA) updates for rapid bug fixes and feature rollouts

**Navigation Structure:**
- React Navigation v6 with nested navigators
- Tab navigation for main sections (Browse, Orders, Profile)
- Stack navigation for hierarchical flows (Venue → Menu → Cart → Checkout)
- Deep linking support for order tracking and push notifications

**State Management:**
- TanStack React Query for server state management and caching
- Local state management (Redux Toolkit or Zustand) for cart persistence
- Expo SecureStore for sensitive data like authentication tokens

**Real-time Features:**
- Supabase Realtime subscriptions for order status updates
- Expo Push Notifications for order status changes
- React Native Maps with Google Maps API for delivery tracking

### Backend Architecture

**Database & Authentication:**
- Supabase PostgreSQL with Row Level Security (RLS) policies
- Supabase Auth for email/password authentication with JWT tokens
- Automatic API generation from database schema

**Business Logic:**
- Supabase Edge Functions (Deno runtime) for complex operations
- Order creation, payment processing, and delivery assignment
- Status transition management with business rule enforcement

**File Storage:**
- Supabase Storage for venue and menu item images
- Signed URL generation for secure image access
- CDN distribution for optimized image delivery

## Components and Interfaces

### Core Data Models

```typescript
// User Profile Types
interface UserProfile {
  id: string;
  user_id: string;
  role: 'student' | 'delivery_partner' | 'admin';
  full_name: string;
  phone_number?: string;
  default_address?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

// Venue and Menu Types
interface Venue {
  id: string;
  name: string;
  description?: string;
  address: string;
  latitude?: number;
  longitude?: number;
  phone_number?: string;
  operating_hours: Record<string, { open: string; close: string }>;
  is_active: boolean;
  created_at: string;
}

interface MenuItem {
  id: string;
  venue_id: string;
  name: string;
  description?: string;
  price_cents: number;
  category: string;
  is_available: boolean;
  image_path?: string;
  dietary_tags: string[];
  created_at: string;
  updated_at: string;
}

// Order Management Types
interface Order {
  id: string;
  student_id: string;
  venue_id: string;
  delivery_partner_id?: string;
  items: OrderItem[];
  subtotal_cents: number;
  delivery_fee_cents: number;
  tax_cents: number;
  total_cents: number;
  status: 'created' | 'accepted' | 'picked_up' | 'out_for_delivery' | 'delivered' | 'cancelled';
  delivery_address: string;
  delivery_instructions?: string;
  payment_status: 'pending' | 'approved' | 'failed' | 'refunded';
  created_at: string;
  updated_at: string;
  delivered_at?: string;
}

interface OrderItem {
  menu_item_id: string;
  quantity: number;
  price_cents: number;
  name: string;
}
```

### API Interface Design

```typescript
// Edge Function Interfaces
interface CreateOrderRequest {
  venue_id: string;
  items: { menu_item_id: string; quantity: number }[];
  delivery_address: string;
  delivery_instructions?: string;
}

interface AcceptOrderRequest {
  order_id: string;
}

interface UpdateOrderStatusRequest {
  order_id: string;
  status: 'picked_up' | 'out_for_delivery' | 'delivered';
  location?: { latitude: number; longitude: number };
}
```

### Component Architecture

**Shared Components:**
- `Button`: Primary, secondary, and text variants with loading states
- `Input`: Form inputs with validation and error display
- `Card`: Venue cards, menu item cards, order summary cards
- `StatusBadge`: Order status indicators with color coding
- `LoadingSpinner`: Consistent loading states across the app

**Screen Components:**
- `AuthScreens`: Login, registration, and password reset
- `BrowseScreens`: Venue listing, menu browsing, cart management
- `OrderScreens`: Order tracking, order history, order details
- `ProfileScreens`: User profile management and settings
- `DeliveryScreens`: Delivery partner dashboard and order management

## Data Models

### Database Schema

```sql
-- Enumerated types
CREATE TYPE user_role_enum AS ENUM ('student', 'delivery_partner', 'admin');
CREATE TYPE order_status_enum AS ENUM ('created', 'accepted', 'picked_up', 'out_for_delivery', 'delivered', 'cancelled');
CREATE TYPE payment_status_enum AS ENUM ('pending', 'approved', 'failed', 'refunded');

-- User profiles with role-based access
CREATE TABLE user_profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    role user_role_enum NOT NULL DEFAULT 'student',
    full_name TEXT NOT NULL,
    phone_number TEXT,
    default_address TEXT,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Campus dining venues
CREATE TABLE venues (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    description TEXT,
    address TEXT NOT NULL,
    latitude DECIMAL(10, 8),
    longitude DECIMAL(11, 8),
    phone_number TEXT,
    operating_hours JSONB,
    is_active BOOLEAN DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Menu items for each venue
CREATE TABLE menu_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    venue_id UUID REFERENCES venues(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price_cents INTEGER NOT NULL,
    category TEXT NOT NULL,
    is_available BOOLEAN DEFAULT true,
    image_path TEXT,
    dietary_tags TEXT[],
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);

-- Order management
CREATE TABLE orders (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    student_id UUID REFERENCES user_profiles(id) ON DELETE CASCADE,
    venue_id UUID REFERENCES venues(id),
    delivery_partner_id UUID REFERENCES user_profiles(id),
    items JSONB NOT NULL,
    subtotal_cents INTEGER NOT NULL,
    delivery_fee_cents INTEGER NOT NULL,
    tax_cents INTEGER NOT NULL,
    total_cents INTEGER NOT NULL,
    status order_status_enum DEFAULT 'created',
    delivery_address TEXT NOT NULL,
    delivery_instructions TEXT,
    payment_status payment_status_enum DEFAULT 'approved',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()),
    delivered_at TIMESTAMP WITH TIME ZONE
);
```

### Row Level Security Policies

```sql
-- Users can only access their own profile data
CREATE POLICY "Users can view own profile" ON user_profiles
    FOR SELECT USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile" ON user_profiles
    FOR UPDATE USING (auth.uid() = user_id);

-- Public access to venues and menu items
CREATE POLICY "Public venue access" ON venues
    FOR SELECT USING (is_active = true);

CREATE POLICY "Public menu access" ON menu_items
    FOR SELECT USING (is_available = true);

-- Role-based order access
CREATE POLICY "Students view own orders" ON orders
    FOR SELECT USING (auth.uid() = (SELECT user_id FROM user_profiles WHERE id = student_id));

CREATE POLICY "Delivery partners view assigned orders" ON orders
    FOR SELECT USING (
        auth.uid() = (SELECT user_id FROM user_profiles WHERE id = delivery_partner_id)
        OR (status = 'created' AND delivery_partner_id IS NULL)
    );
```

## Error Handling

### Client-Side Error Handling

**Network Errors:**
- Automatic retry with exponential backoff for transient failures
- Offline mode with cached data when network is unavailable
- User-friendly error messages for connection issues

**Authentication Errors:**
- Automatic token refresh for expired sessions
- Redirect to login screen for invalid authentication
- Secure token storage and session management

**Validation Errors:**
- Real-time form validation with immediate feedback
- Server-side validation error display
- Input sanitization and type checking

### Server-Side Error Handling

**Edge Function Error Handling:**
```typescript
export default async function handler(req: Request) {
  try {
    // Business logic
    return new Response(JSON.stringify(result), {
      headers: { 'Content-Type': 'application/json' },
      status: 200
    });
  } catch (error) {
    console.error('Function error:', error);
    return new Response(JSON.stringify({ 
      error: 'Internal server error',
      message: error.message 
    }), {
      headers: { 'Content-Type': 'application/json' },
      status: 500
    });
  }
}
```

**Database Error Handling:**
- Constraint violation handling with user-friendly messages
- Transaction rollback for data consistency
- Connection pooling and retry logic for database operations

## Testing Strategy

### Unit Testing
- Jest with React Native Testing Library for component testing
- Mock Supabase client for isolated unit tests
- Test coverage requirements: minimum 80% for business logic
- Snapshot testing for UI component consistency

### Integration Testing
- End-to-end API testing with real Supabase instance
- Authentication flow testing with test user accounts
- Real-time subscription testing for order updates
- Database RLS policy validation

### Performance Testing
- React Native performance profiling for rendering optimization
- API response time monitoring and optimization
- Database query performance analysis
- Memory usage and battery consumption testing

### Security Testing
- Authentication security testing with invalid tokens
- RLS policy effectiveness testing
- Input validation and SQL injection prevention
- File upload security and access control validation

## UI/UX Design Implementation

### Design System Compliance
All UI implementations must precisely match the Figma designs hosted on the MCP server, including:
- Exact layout specifications and component positioning
- Typography hierarchy with specified font families, sizes, and weights
- Color palette adherence for all UI elements
- Interactive states and micro-animations
- Responsive design patterns for different screen sizes

### Screen Architecture
- **Authentication Flow**: Login → Registration → Profile Setup
- **Student Flow**: Browse Venues → Menu Selection → Cart → Checkout → Order Tracking
- **Delivery Partner Flow**: Dashboard → Available Orders → Order Acceptance → Delivery Management
- **Navigation**: Tab-based navigation with stack navigation for detailed flows

### Accessibility
- Screen reader support with proper accessibility labels
- High contrast mode support
- Touch target sizing following platform guidelines
- Keyboard navigation support where applicable