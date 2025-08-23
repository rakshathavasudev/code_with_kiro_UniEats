import React from 'react';
import TopBar from '../components/TopBar';
import OrderStatus from '../components/OrderStatus';
import Input from '../components/Input';
import Button from '../components/Button';
import { NavigationProps } from '../types';

interface DeliveryDetailsScreenProps extends NavigationProps {}

const DeliveryDetailsScreen: React.FC<DeliveryDetailsScreenProps> = ({ onNavigate }) => {
  const orderItems = [
    {
      title: 'Pizza',
      description: '1 x Margherita Pizza'
    },
    {
      title: 'Sushi',
      description: '2 x California Rolls'
    }
  ];

  return (
    <div className="delivery-details-screen">
      <TopBar 
        title="Delivery Order Details" 
        showBack={true}
        onBack={() => onNavigate('delivery-dashboard')}
      />
      
      <div className="details-content">
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Order Items</h2>
          </div>
          
          <div className="order-items">
            {orderItems.map((item, index) => (
              <OrderStatus
                key={index}
                title={item.title}
                description={item.description}
              />
            ))}
          </div>
        </div>
        
        <div className="location-section">
          <Input
            label="Pickup Location"
            placeholder="Enter pickup address"
          />
          
          <Input
            label="Drop-off Location"
            placeholder="Enter drop-off address"
          />
        </div>
        
        <div className="action-buttons">
          <Button variant="secondary" fullWidth>
            Cancel
          </Button>
          
          <Button variant="primary" fullWidth>
            Start Delivery
          </Button>
        </div>
        
        <div className="completion-buttons">
          <Button variant="secondary" fullWidth>
            Add Note
          </Button>
          
          <Button variant="primary" fullWidth>
            Complete Delivery
          </Button>
        </div>
      </div>
    </div>
  );
};

export default DeliveryDetailsScreen;
