import React from 'react';
import TopBar from '../components/TopBar';
import OrderStatus from '../components/OrderStatus';
import { NavigationProps } from '../types';

interface OrderTrackingScreenProps extends NavigationProps {}

const OrderTrackingScreen: React.FC<OrderTrackingScreenProps> = ({ onNavigate }) => {
  const orderStatuses = [
    {
      title: 'Created',
      description: 'Your order has been created.'
    },
    {
      title: 'Accepted',
      description: 'Your order has been accepted by a delivery partner.'
    },
    {
      title: 'Out for Delivery',
      description: 'Your order is out for delivery.'
    },
    {
      title: 'Delivered',
      description: 'Your order has been delivered.'
    }
  ];

  return (
    <div className="tracking-screen">
      <TopBar 
        title="Order Tracking" 
        showBack={true}
        onBack={() => onNavigate('cart')}
      />
      
      <div className="tracking-content">
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Order Status</h2>
          </div>
          
          <div className="status-list">
            {orderStatuses.map((status, index) => (
              <OrderStatus
                key={index}
                title={status.title}
                description={status.description}
                isCompleted={index < 3}
              />
            ))}
          </div>
        </div>
        
        <div className="delivery-partner">
          <div className="partner-avatar"></div>
          <div className="partner-info">
            <p className="partner-title">Delivery Partner Info</p>
            <p className="partner-subtitle">Partner on the way!</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderTrackingScreen;
