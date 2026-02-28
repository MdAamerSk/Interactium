import React, { Component } from 'react';
import { killAllActiveAnimations } from '../utils/animationSafetyManager';

class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = {
      hasError: false,
      error: null,
      errorInfo: null
    };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // Log the error to the console
    console.error('ErrorBoundary caught an error:', error, errorInfo);

    // Update state to include the error info
    this.setState({
      error,
      errorInfo
    });

    // Use our animation safety manager to kill all animations
    try {
      console.log('Attempting to kill all animations via AnimationSafetyManager');
      killAllActiveAnimations();
    } catch (cleanupError) {
      console.error('Error while trying to clean up animations:', cleanupError);
    }

    // Create a DOM log element for debugging
    const logElement = document.createElement('div');
    logElement.style.position = 'fixed';
    logElement.style.top = '130px';
    logElement.style.left = '10px';
    logElement.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
    logElement.style.color = 'white';
    logElement.style.padding = '10px';
    logElement.style.borderRadius = '5px';
    logElement.style.zIndex = '9999';
    logElement.style.maxWidth = '80%';
    logElement.style.maxHeight = '50%';
    logElement.style.overflow = 'auto';

    // Check if it's a DOM manipulation error
    const isDOMError = error.message && (
      error.message.includes('removeChild') ||
      error.message.includes('appendChild') ||
      error.message.includes('insertBefore') ||
      error.message.includes('Node')
    );

    let errorMessage = `Error: ${error.message}\n\nComponent Stack: ${errorInfo.componentStack}`;

    if (isDOMError) {
      errorMessage = `DOM MANIPULATION ERROR DETECTED: ${errorMessage}\n\nThis is likely caused by animations trying to manipulate elements that no longer exist.`;
    }

    logElement.textContent = errorMessage;
    document.body.appendChild(logElement);
  }

  render() {
    if (this.state.hasError) {
      // Check if it's a DOM manipulation error
      const error = this.state.error || {};
      const isDOMError = error.message && (
        error.message.includes('removeChild') ||
        error.message.includes('appendChild') ||
        error.message.includes('insertBefore') ||
        error.message.includes('Node')
      );

      // Render fallback UI
      return (
        <div style={{
          padding: '20px',
          backgroundColor: '#ffebee',
          border: '1px solid #f44336',
          borderRadius: '4px',
          margin: '20px',
          color: '#d32f2f',
          maxWidth: '800px'
        }}>
          <h2>Something went wrong</h2>

          {isDOMError ? (
            <div>
              <p><strong>DOM Manipulation Error Detected</strong></p>
              <p>This error is likely caused by animations trying to manipulate elements that no longer exist.</p>
              <p>Error details: {this.state.error && this.state.error.toString()}</p>
              <div style={{
                backgroundColor: '#fff3cd',
                color: '#856404',
                padding: '10px',
                borderRadius: '4px',
                margin: '10px 0'
              }}>
                <p><strong>Possible solutions:</strong></p>
                <ul style={{ marginLeft: '20px', listStyleType: 'disc' }}>
                  <li>Make sure animations are properly cleaned up when components unmount</li>
                  <li>Use the AnimationSafetyWrapper component around animated elements</li>
                  <li>Call killAllActiveAnimations() before navigating to another page</li>
                  <li>Use registerAnimation() to track and automatically clean up animations</li>
                </ul>
              </div>
            </div>
          ) : (
            <p>{this.state.error && this.state.error.toString()}</p>
          )}

          <details style={{ whiteSpace: 'pre-wrap', marginTop: '10px' }}>
            <summary>Component Stack</summary>
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>

          <div style={{ marginTop: '15px', display: 'flex', gap: '10px' }}>
            <button
              onClick={() => window.location.reload()}
              style={{
                padding: '8px 16px',
                backgroundColor: '#d32f2f',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Reload Page
            </button>

            <button
              onClick={() => {
                // Use our animation safety manager to kill all animations before navigating
                try {
                  killAllActiveAnimations();
                } catch (e) {
                  console.error('Error killing animations:', e);
                }

                // Navigate to home page
                window.location.href = '/';
              }}
              style={{
                padding: '8px 16px',
                backgroundColor: '#2196f3',
                color: 'white',
                border: 'none',
                borderRadius: '4px',
                cursor: 'pointer'
              }}
            >
              Go to Home Page
            </button>
          </div>
        </div>
      );
    }

    // If no error, render children normally
    return this.props.children;
  }
}

export default ErrorBoundary;
