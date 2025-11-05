import React from 'react';

function LoadingIndicator({ text = 'Loading...' }) {
  return (
    <div className="d-flex justify-content-center align-items-center vh-100">
      <div
        className="spinner-border text-primary"
        role="status"
        style={{ width: '5rem', height: '5rem' }}
      >
        <span className="visually-hidden">{text}</span>
      </div>
    </div>
  );
}

export default LoadingIndicator;
