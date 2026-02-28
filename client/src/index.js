import React from 'react';
import ReactDOM from 'react-dom/client';
import './styles/index.css';
import App from './App';
import { BrowserRouter } from 'react-router-dom';
import './i18n/i18n';
import './api/axiosConfig';
import { initGlobalAnimationCleanup } from './utils/globalAnimationCleanup';

// Add global error handler
window.addEventListener('error', (event) => {
  console.error('Global error caught:', event.error);
});

// Add unhandled promise rejection handler
window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

// Log that the app is starting
console.log('Application starting...');

// Initialize global animation cleanup system
initGlobalAnimationCleanup();

// Log to document
document.addEventListener('DOMContentLoaded', () => {
  const logElement = document.createElement('div');
  logElement.style.position = 'fixed';
  logElement.style.bottom = '10px';
  logElement.style.right = '10px';
  logElement.style.backgroundColor = 'rgba(0, 0, 0, 0.7)';
  logElement.style.color = 'white';
  logElement.style.padding = '10px';
  logElement.style.borderRadius = '5px';
  logElement.style.zIndex = '9999';
  logElement.textContent = 'App initialized';
  document.body.appendChild(logElement);

  // Add a global error handler that logs to the DOM
  window.addEventListener('error', (event) => {
    logElement.textContent = `Error: ${event.error?.message || 'Unknown error'}`;
    logElement.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
  });
});

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);
