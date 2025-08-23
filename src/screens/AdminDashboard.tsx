import React from 'react';
import TopBar from '../components/TopBar';
import MetricCard from '../components/MetricCard';
import { NavigationProps } from '../types';

interface AdminDashboardProps extends NavigationProps {}

const AdminDashboard: React.FC<AdminDashboardProps> = ({ onNavigate }) => {
  const performanceMetrics = [
    { title: 'Users Online', value: '100' },
    { title: 'Total Orders Today', value: '150' }
  ];

  return (
    <div className="admin-dashboard">
      <TopBar title="Admin Dashboard" />
      
      <div className="admin-content">
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Site Performance</h2>
          </div>
          
          <div className="metrics-grid">
            {performanceMetrics.map((metric, index) => (
              <MetricCard
                key={index}
                title={metric.title}
                value={metric.value}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
