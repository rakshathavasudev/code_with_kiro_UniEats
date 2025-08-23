import React from 'react';
import Button from '../components/Button';
import { NavigationProps } from '../types';

interface WelcomeScreenProps extends NavigationProps {}

const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onNavigate }) => {
  return (
    <div className="welcome-screen">
      <div className="welcome-content">
        <div className="logo"></div>
        <h1 className="app-title">University Eats</h1>
        
        <div className="button-container">
          <Button 
            variant="primary" 
            fullWidth 
            onClick={() => onNavigate('login')}
          >
            Login
          </Button>
          
          <Button 
            variant="primary" 
            fullWidth 
            onClick={() => onNavigate('register')}
          >
            Register
          </Button>
        </div>
      </div>
    </div>
  );
};

export default WelcomeScreen;
