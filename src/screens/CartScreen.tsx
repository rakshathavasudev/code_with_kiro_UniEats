import React from 'react';
import TopBar from '../components/TopBar';
import BottomNav from '../components/BottomNav';
import CartItem from '../components/CartItem';
import Button from '../components/Button';
import Input from '../components/Input';
import { NavigationProps } from '../types';

interface CartScreenProps extends NavigationProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

const CartScreen: React.FC<CartScreenProps> = ({ onNavigate, activeTab, onTabChange }) => {
  const cartItems = [
    {
      icon: '🍕',
      name: 'Margherita Pizza',
      price: '$12.99',
      quantity: 1
    },
    {
      icon: '🍣',
      name: 'California Roll',
      price: '$9.99',
      quantity: 1
    }
  ];

  return (
    <div className="cart-screen">
      <TopBar 
        title="Welcome" 
        showIcons={true}
      />
      
      <div className="cart-content">
        <div className="section">
          <div className="section-header">
            <h2 className="section-title">Your Cart</h2>
          </div>
          
          <div className="cart-items">
            {cartItems.map((item, index) => (
              <CartItem
                key={index}
                icon={item.icon}
                name={item.name}
                price={item.price}
                quantity={item.quantity}
              />
            ))}
          </div>
        </div>
        
        <div className="checkout-section">
          <Input
            label="Delivery Address"
            placeholder="Confirm your address"
          />
          
          <Input
            label="Card Number"
            placeholder="Enter card number"
          />
          
          <Input
            label="Expiry Date"
            placeholder="MM/YY"
          />
          
          <Input
            label="CVV"
            placeholder="Enter CVV"
          />
          
          <div className="checkout-buttons">
            <Button variant="secondary" fullWidth>
              Continue Shopping
            </Button>
            
            <Button 
              variant="primary" 
              fullWidth
              onClick={() => onNavigate('tracking')}
            >
              Checkout
            </Button>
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

export default CartScreen;
