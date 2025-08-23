import React, { useState } from 'react';
import TopBar from '../components/TopBar';
import Input from '../components/Input';
import Button from '../components/Button';
import { NavigationProps } from '../types';

interface LoginScreenProps extends NavigationProps {}

const LoginScreen: React.FC<LoginScreenProps> = ({ onNavigate }) => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = () => {
    // Simple validation - in real app would authenticate
    if (email && password) {
      onNavigate('home');
    }
  };

  return (
    <div className="login-screen">
      <TopBar 
        title="Welcome" 
        showIcons={true}
      />
      
      <div className="login-content">
        <Input
          label="Email"
          placeholder="Enter your email"
          type="email"
          value={email}
          onChange={setEmail}
        />
        
        <Input
          label="Password"
          placeholder="Enter your password"
          type="password"
          value={password}
          onChange={setPassword}
        />
        
        <div className="button-group">
          <Button 
            variant="secondary" 
            fullWidth
            onClick={() => onNavigate('register')}
          >
            Register
          </Button>
          
          <Button 
            variant="primary" 
            fullWidth
            onClick={handleLogin}
          >
            Login
          </Button>
        </div>
      </div>
    </div>
  );
};

export default LoginScreen;
