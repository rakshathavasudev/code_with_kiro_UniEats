import React from 'react';

interface MetricCardProps {
  title: string;
  value: string;
}

const MetricCard: React.FC<MetricCardProps> = ({ title, value }) => {
  return (
    <div className="metric-card">
      <p className="metric-title">{title}</p>
      <h3 className="metric-value">{value}</h3>
    </div>
  );
};

export default MetricCard;
