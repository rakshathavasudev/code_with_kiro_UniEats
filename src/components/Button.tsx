import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
  fullWidth?: boolean;
  onClick?: () => void;
  className?: string;
}

const Button: React.FC<ButtonProps> = ({ 
  children, 
  variant = 'primary', 
  fullWidth = false,
  onClick,
  className = ''
}) => {
  const baseClass = 'button';
  const variantClass = variant === 'primary' ? 'button-primary' : 'button-secondary';
  const widthClass = fullWidth ? 'button-full-width' : '';
  
  return (
    <button 
      className={`${baseClass} ${variantClass} ${widthClass} ${className}`.trim()}
      onClick={onClick}
    >
      {children}
    </button>
  );
};

export default Button;
