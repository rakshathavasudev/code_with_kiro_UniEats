import React from 'react';

interface TopBarProps {
  title?: string;
  showBack?: boolean;
  showIcons?: boolean;
  onBack?: () => void;
}

const TopBar: React.FC<TopBarProps> = ({ 
  title = 'Welcome', 
  showBack = false, 
  showIcons = false,
  onBack 
}) => {
  return (
    <div className="top-bar">
      <div className="status-bar">
        <div className="time">9:41</div>
        <div className="indicators">
          <div className="cellular"></div>
          <div className="wifi"></div>
          <div className="battery"></div>
        </div>
      </div>
      <div className="header-content">
        {showBack && (
          <button className="back-button" onClick={onBack}>
            <svg width="10" height="18" viewBox="0 0 10 18" fill="none">
              <path d="M9 1L1 9L9 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        )}
        <h1 className="header-title">{title}</h1>
        {showIcons && (
          <div className="header-icons">
            <span className="icon">🔑</span>
            <span className="icon">📝</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default TopBar;
