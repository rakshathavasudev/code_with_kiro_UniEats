import React from 'react';

interface RestaurantCardProps {
  name: string;
  cuisine: string;
  image: string;
  status: string;
  statusColor?: string;
}

const RestaurantCard: React.FC<RestaurantCardProps> = ({ 
  name, 
  cuisine, 
  image, 
  status,
  statusColor = '#000000'
}) => {
  return (
    <div className="restaurant-card">
      <div className="card-image-container">
        <div className="card-image" style={{ backgroundColor: 'rgba(0, 0, 0, 0.05)' }}>
          <div className="image-overlay-text">{image}</div>
          <div className="status-tag" style={{ backgroundColor: statusColor }}>
            <span className="status-text">{status}</span>
          </div>
        </div>
      </div>
      <div className="card-content">
        <h3 className="card-title">{name}</h3>
        <p className="card-subtitle">{cuisine}</p>
      </div>
    </div>
  );
};

export default RestaurantCard;
