import React from 'react';

interface InputProps {
  label: string;
  placeholder: string;
  type?: string;
  value?: string;
  onChange?: (value: string) => void;
}

const Input: React.FC<InputProps> = ({ 
  label, 
  placeholder, 
  type = 'text',
  value,
  onChange 
}) => {
  return (
    <div className="input-group">
      <label className="input-label">{label}</label>
      <div className="input-field">
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          className="input"
        />
      </div>
    </div>
  );
};

export default Input;
