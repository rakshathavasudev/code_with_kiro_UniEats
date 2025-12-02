import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline' | 'text';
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
  let variantClass = 'button-primary';
  if (variant === 'secondary') variantClass = 'button-secondary';
  if (variant === 'outline') variantClass = 'button-outline';
  if (variant === 'text') variantClass = 'button-text';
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
