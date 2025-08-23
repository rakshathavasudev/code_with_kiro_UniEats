import React, { useState } from 'react';
import './App.css';
import { Screen } from './types';

// Import screens
import WelcomeScreen from './screens/WelcomeScreen';
import LoginScreen from './screens/LoginScreen';
import HomeScreen from './screens/HomeScreen';
import CartScreen from './screens/CartScreen';
import OrderTrackingScreen from './screens/OrderTrackingScreen';
import DeliveryDashboard from './screens/DeliveryDashboard';
import DeliveryDetailsScreen from './screens/DeliveryDetailsScreen';
import AdminDashboard from './screens/AdminDashboard';

function App() {
  const [currentScreen, setCurrentScreen] = useState<Screen>('welcome');
  const [activeTab, setActiveTab] = useState<string>('home');

  const handleNavigation = (screen: Screen) => {
    setCurrentScreen(screen);
    
    // Update active tab when navigating to tab screens
    if (['home', 'cart', 'orders', 'profile'].includes(screen)) {
      setActiveTab(screen);
    }
  };

  const handleTabChange = (tab: string) => {
    setActiveTab(tab);
    if (tab === 'home') {
      setCurrentScreen('home');
    } else if (tab === 'cart') {
      setCurrentScreen('cart');
    } else if (tab === 'orders') {
      setCurrentScreen('tracking');
    } else if (tab === 'profile') {
      // Could add profile screen here
      setCurrentScreen('home');
    }
  };

  const renderScreen = () => {
    switch (currentScreen) {
      case 'welcome':
        return <WelcomeScreen onNavigate={handleNavigation} />;
      case 'login':
      case 'register':
        return <LoginScreen onNavigate={handleNavigation} />;
      case 'home':
        return (
          <HomeScreen 
            onNavigate={handleNavigation}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />
        );
      case 'cart':
        return (
          <CartScreen 
            onNavigate={handleNavigation}
            activeTab={activeTab}
            onTabChange={handleTabChange}
          />
        );
      case 'tracking':
        return <OrderTrackingScreen onNavigate={handleNavigation} />;
      case 'delivery-dashboard':
        return <DeliveryDashboard onNavigate={handleNavigation} />;
      case 'delivery-details':
        return <DeliveryDetailsScreen onNavigate={handleNavigation} />;
      case 'admin-dashboard':
        return <AdminDashboard onNavigate={handleNavigation} />;
      default:
        return <WelcomeScreen onNavigate={handleNavigation} />;
    }
  };

  return (
    <div className="app-container">
      {renderScreen()}
      
      {/* Quick navigation for demo purposes */}
      <div className="demo-nav">
        <button onClick={() => handleNavigation('welcome')}>Welcome</button>
        <button onClick={() => handleNavigation('home')}>Home</button>
        <button onClick={() => handleNavigation('cart')}>Cart</button>
        <button onClick={() => handleNavigation('delivery-dashboard')}>Delivery</button>
        <button onClick={() => handleNavigation('admin-dashboard')}>Admin</button>
      </div>
    </div>
  );
}

export default App;
