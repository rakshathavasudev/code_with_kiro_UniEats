# Requirements Document

## Introduction

The University Food Delivery App is a campus-focused mobile application that enables students to order food from on-campus venues and facilitates delivery by student couriers. The MVP focuses on core functionality to validate market demand while establishing a scalable technical foundation using React Native with Expo and Supabase backend services.

## Requirements

### Requirement 1

**User Story:** As a student, I want to authenticate securely using my email and password, so that I can access the app and place orders safely.

#### Acceptance Criteria

1. WHEN a student enters valid email and password THEN the system SHALL authenticate them using Supabase Auth
2. WHEN a student registers for the first time THEN the system SHALL create a user profile with student role
3. WHEN authentication fails THEN the system SHALL display appropriate error messages
4. WHEN a student is authenticated THEN the system SHALL maintain their session securely

### Requirement 2

**User Story:** As a student, I want to browse available campus venues with real-time availability, so that I can see which dining options are currently open.

#### Acceptance Criteria

1. WHEN a student opens the browse tab THEN the system SHALL display all active venues
2. WHEN a venue is closed THEN the system SHALL show the venue as unavailable with operating hours
3. WHEN venue data is updated THEN the system SHALL refresh the display within 5 seconds
4. WHEN no venues are available THEN the system SHALL display an appropriate message

### Requirement 3

**User Story:** As a student, I want to view categorized menu items with descriptions, prices, and images, so that I can make informed ordering decisions.

#### Acceptance Criteria

1. WHEN a student selects a venue THEN the system SHALL display all available menu items
2. WHEN displaying menu items THEN the system SHALL show name, description, price, and image
3. WHEN menu items have dietary tags THEN the system SHALL display them clearly
4. WHEN a menu item is unavailable THEN the system SHALL mark it as out of stock

### Requirement 4

**User Story:** As a student, I want to add items to my cart and modify quantities, so that I can build my order before checkout.

#### Acceptance Criteria

1. WHEN a student taps add to cart THEN the system SHALL add the item with quantity 1
2. WHEN a student modifies quantity THEN the system SHALL update the cart total immediately
3. WHEN a student removes an item THEN the system SHALL update the cart and totals
4. WHEN the cart is empty THEN the system SHALL disable the checkout button

### Requirement 5

**User Story:** As a student, I want to complete orders using a payment system, so that I can finalize my food purchase.

#### Acceptance Criteria

1. WHEN a student proceeds to checkout THEN the system SHALL calculate subtotal, delivery fee, and tax
2. WHEN payment is processed THEN the system SHALL automatically approve it for MVP
3. WHEN an order is created THEN the system SHALL generate a unique order ID
4. WHEN payment fails THEN the system SHALL display error and allow retry

### Requirement 6

**User Story:** As a student, I want to track my order status in real-time, so that I know when my food will arrive.

#### Acceptance Criteria

1. WHEN an order is placed THEN the system SHALL show initial status as "created"
2. WHEN order status changes THEN the system SHALL update the display within 5 seconds
3. WHEN an order is out for delivery THEN the system SHALL show estimated delivery time
4. WHEN an order is delivered THEN the system SHALL mark it as completed

### Requirement 7

**User Story:** As a student, I want to receive push notifications for order updates, so that I stay informed about my delivery progress.

#### Acceptance Criteria

1. WHEN order status changes THEN the system SHALL send a push notification
2. WHEN a student taps a notification THEN the system SHALL open the order tracking screen
3. WHEN notifications are disabled THEN the system SHALL respect user preferences
4. WHEN the app is in background THEN notifications SHALL still be delivered

### Requirement 8

**User Story:** As a delivery partner, I want to register and login with delivery partner role, so that I can access delivery opportunities.

#### Acceptance Criteria

1. WHEN a delivery partner registers THEN the system SHALL create a profile with delivery_partner role
2. WHEN a delivery partner logs in THEN the system SHALL show the delivery dashboard
3. WHEN registration includes vehicle info THEN the system SHALL store it in the profile
4. WHEN profile is incomplete THEN the system SHALL prompt for required information

### Requirement 9

**User Story:** As a delivery partner, I want to view and accept available delivery orders, so that I can earn money by delivering food.

#### Acceptance Criteria

1. WHEN a delivery partner opens the app THEN the system SHALL show unassigned orders
2. WHEN an order is accepted THEN the system SHALL assign it exclusively to that partner
3. WHEN displaying orders THEN the system SHALL show pickup location, delivery address, and estimated earnings
4. WHEN no orders are available THEN the system SHALL display an appropriate message

### Requirement 10

**User Story:** As a delivery partner, I want to update order status through the delivery process, so that customers can track their orders.

#### Acceptance Criteria

1. WHEN a delivery partner picks up an order THEN the system SHALL update status to "picked_up"
2. WHEN a delivery partner starts delivery THEN the system SHALL update status to "out_for_delivery"
3. WHEN a delivery is completed THEN the system SHALL update status to "delivered"
4. WHEN status is updated THEN the system SHALL notify the customer immediately

### Requirement 11

**User Story:** As a delivery partner, I want to track my earnings from completed deliveries, so that I can monitor my income.

#### Acceptance Criteria

1. WHEN a delivery is completed THEN the system SHALL calculate and record earnings
2. WHEN a delivery partner views earnings THEN the system SHALL show cumulative totals
3. WHEN displaying earnings THEN the system SHALL break down by time period
4. WHEN earnings are calculated THEN the system SHALL include delivery fees and tips

### Requirement 12

**User Story:** As an administrator, I want to manage venues and menu items, so that I can maintain accurate dining options.

#### Acceptance Criteria

1. WHEN an admin accesses Supabase Studio THEN the system SHALL allow venue management
2. WHEN venue information is updated THEN the system SHALL reflect changes in the app
3. WHEN menu items are modified THEN the system SHALL update availability immediately
4. WHEN venues are deactivated THEN the system SHALL hide them from student view