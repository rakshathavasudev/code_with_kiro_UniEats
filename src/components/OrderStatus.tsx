import React from 'react';

interface OrderStatusProps {
  title: string;
  description: string;
  isCompleted?: boolean;
}

const OrderStatus: React.FC<OrderStatusProps> = ({ title, description, isCompleted = false }) => {
  return (
    <div className="order-status-item">
      <div className="status-icon-container">
        <div className="status-icon" style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)' }}></div>
      </div>
      <div className="status-content">
        <h4 className="status-title">{title}</h4>
        <p className="status-description">{description}</p>
      </div>
      <div className="status-divider"></div>
    </div>
  );
};

export default OrderStatus;
