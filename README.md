# University Eats - Food Delivery App

A comprehensive food delivery application built with React and TypeScript, featuring multiple user interfaces including customer app, delivery partner dashboard, and admin panel.

## Features

### Customer App
- **Welcome Screen**: Landing page with login/register options
- **Authentication**: Email/password login flow
- **Home Screen**: Browse popular restaurants with status indicators
- **Shopping Cart**: Add items, enter delivery details, and payment information
- **Order Tracking**: Real-time order status updates with delivery partner info

### Delivery Partner Dashboard
- **Dashboard Overview**: View pending orders and weekly earnings
- **Order Management**: See current deliveries and order details
- **Delivery Workflow**: Pickup/drop-off locations and completion flow

### Admin Dashboard
- **Performance Metrics**: Monitor users online and daily orders
- **Site Analytics**: Real-time platform statistics

## Design

This application replicates the exact design from the provided Figma file, including:
- **Colors**: Exact color palette (#336699 primary, #99B2CC accent, etc.)
- **Typography**: Roboto and Inter fonts with precise sizing
- **Layout**: Mobile-first responsive design (375px max width)
- **Components**: Pixel-perfect recreation of all UI elements
- **Spacing**: Exact padding, margins, and gap specifications
- **Shadows**: Box shadows and visual effects as per design

## Getting Started

### Prerequisites
- Node.js (version 16 or higher)
- npm or yarn

### Installation

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start the development server**:
   ```bash
   npm start
   ```

3. **Open your browser** and navigate to `http://localhost:3000`

### Demo Navigation

The app includes quick navigation buttons in the top-right corner for easy demo purposes:
- **Welcome**: Landing page
- **Home**: Customer home screen
- **Cart**: Shopping cart and checkout
- **Delivery**: Delivery partner dashboard
- **Admin**: Administrative dashboard

## Project Structure

```
src/
├── components/          # Reusable UI components
│   ├── TopBar.tsx      # Header with status bar
│   ├── Button.tsx      # Primary/secondary buttons
│   ├── Input.tsx       # Form input fields
│   ├── BottomNav.tsx   # Bottom navigation
│   ├── RestaurantCard.tsx  # Restaurant display cards
│   ├── CartItem.tsx    # Shopping cart items
│   ├── OrderStatus.tsx # Order tracking components
│   └── MetricCard.tsx  # Dashboard metrics
├── screens/            # Full screen components
│   ├── WelcomeScreen.tsx
│   ├── LoginScreen.tsx
│   ├── HomeScreen.tsx
│   ├── CartScreen.tsx
│   ├── OrderTrackingScreen.tsx
│   ├── DeliveryDashboard.tsx
│   ├── DeliveryDetailsScreen.tsx
│   └── AdminDashboard.tsx
├── App.tsx            # Main app component with routing
├── App.css           # Comprehensive styling
└── index.tsx         # React entry point
```

## Technologies Used

- **React 18** with TypeScript
- **CSS3** for styling (no external CSS frameworks)
- **Google Fonts** (Roboto & Inter)
- **Mobile-first responsive design**

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Safari (latest)
- Edge (latest)

## Development

### Available Scripts

- `npm start`: Runs the app in development mode
- `npm build`: Builds the app for production
- `npm test`: Launches the test runner
- `npm eject`: Ejects from Create React App (one-way operation)

### Customization

The design is fully customizable through the CSS variables and component props. All colors, fonts, and spacing can be adjusted in `src/App.css`.

## License

This project is created for educational and demonstration purposes.
