import React from 'react';
import './Loading.css';

const Loading = ({ fullScreen }) => {
  const className = `loading ${fullScreen ? 'loading-fullscreen' : ''}`;
  
  return (
    <div className={className}>
      <div className="loading-spinner"></div>
      <p className="loading-text">Загрузка...</p>
    </div>
  );
};

export default Loading; 