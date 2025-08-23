import React from 'react';
import TopBar from '../components/TopBar';
import MetricCard from '../components/MetricCard';
import CartItem from '../components/CartItem';
import Input from '../components/Input';
import Button from '../components/Button';
import { NavigationProps } from '../types';

interface DeliveryDashboardProps extends NavigationProps {}

const DeliveryDashboard: React.FC<DeliveryDashboardProps> = ({ onNavigate }) => {
  const metrics = [
    { title: 'Orders Pending', value: '2' },
    { title: 'Earnings This Week', value: '$50' }
  ];

  const currentDeliveries = [
    {
      icon: '🛍️',
      name: 'Order 123',
      price: 'Pickup: Pizza Place',
      quantity: 1
    },
    {
      icon: '🛍️',
      name: 'Order 124',
      price: 'Pickup: Sushi Spot',
      quantity: 1
    }
  ];

  return (
    <div className="delivery-dashboard">
      <TopBar title="Delivery Partner Dashboard" />
      
      <div className="dashboard-content">
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Available Orders</h2>
          </div>
          
          <div className="metrics-grid">
            {metrics.map((metric, index) => (
              <MetricCard
                key={index}
                title={metric.title}
                value={metric.value}
              />
            ))}
          </div>
        </div>
        
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Current Deliveries</h2>
          </div>
          
          <div className="delivery-items">
            {currentDeliveries.map((delivery, index) => (
              <CartItem
                key={index}
                icon={delivery.icon}
                name={delivery.name}
                price={delivery.price}
                quantity={delivery.quantity}
              />
            ))}
          </div>
        </div>
        
        <div className="delivery-details">
          <Button 
            variant="primary" 
            fullWidth
            onClick={() => onNavigate('delivery-details')}
          >
            View Order Details
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeliveryDashboard;
