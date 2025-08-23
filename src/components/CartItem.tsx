import React from 'react';

interface CartItemProps {
  icon: string;
  name: string;
  price: string;
  quantity: number;
}

const CartItem: React.FC<CartItemProps> = ({ icon, name, price, quantity }) => {
  return (
    <div className="cart-item">
      <div className="item-icon-container">
        <span className="item-icon">{icon}</span>
      </div>
      <div className="item-details">
        <h4 className="item-name">{name}</h4>
        <p className="item-price">{quantity} x {price}</p>
      </div>
      <div className="item-divider"></div>
    </div>
  );
};

export default CartItem;
