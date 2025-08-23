import React from 'react';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import RestaurantCard from '../components/RestaurantCard';
import { NavigationProps } from '../types';

interface HomeScreenProps extends NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const HomeScreen: React.FC<HomeScreenProps> = ({ onNavigate, activeTab, onTabChange }) => {
  const restaurants = [
    {
      name: 'Bella Italia',
      cuisine: 'Italian',
      image: 'Pizza from Bella Italia',
      status: 'Open Now'
    },
    {
      name: 'Sushi World',
      cuisine: 'Japanese',
      image: 'Sushi from Sushi World',
      status: '12:00 - 23:00'
    },
    {
      name: 'Burger House',
      cuisine: 'American',
      image: 'Burgers from Burger House',
      status: 'Open Now'
    }
  ];

  return (
    <div className="home-screen">
      <TopBar 
        title="Welcome" 
        showIcons={true}
      />
      
      <div className="home-content">
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Popular Venues</h2>
          </div>
          
          <div className="restaurant-grid">
            {restaurants.map((restaurant, index) => (
              <RestaurantCard
                key={index}
                name={restaurant.name}
                cuisine={restaurant.cuisine}
                image={restaurant.image}
                status={restaurant.status}
              />
            ))}
          </div>
        </div>
      </div>
      
      <BottomNav 
        activeTab={activeTab} 
        onTabChange={onTabChange}
      />
    </div>
  );
};

export default HomeScreen;
