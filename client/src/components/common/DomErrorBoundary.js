import React from 'react';
import { killAllAnimations } from '../../utils/safeAnimation';

/**
 * Enhanced Error Boundary specifically for DOM manipulation errors
 * Handles errors that occur during navigation and component transitions
 */
class DomErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorInfo: null,
      isDomError: false
    };
  }

  static getDerivedStateFromError(error) {
    // Check if this is a DOM manipulation error
    const isDomError = error.message && (
      error.message.includes('removeChild') ||
      error.message.includes('Node') ||
      error.message.includes('DOM') ||
      error.message.includes('element') ||
      error.message.includes('querySelector') ||
      error.message.includes('focus') ||
      error.message.includes('setAttribute')
    );

    return { 
      hasError: true, 
      isDomError 
    };
  }

  componentDidCatch(error, errorInfo) {
    console.error('DomErrorBoundary caught an error:', error, errorInfo);
    
    this.setState({
      error,
      errorInfo
    });

    // If it's a DOM error, try to clean up animations
    if (this.state.isDomError) {
      try {
        killAllAnimations();
      } catch (cleanupError) {
        console.error('Error during animation cleanup:', cleanupError);
      }
    }

    // Report error to monitoring service if available
    if (window.reportError) {
      window.reportError(error);
    }
  }

  handleRetry = () => {
    // Clean up animations before retry
    try {
      killAllAnimations();
    } catch (error) {
      console.error('Error during retry cleanup:', error);
    }

    // Reset error state
    this.setState({ 
      hasError: false, 
      error: null, 
      errorInfo: null,
      isDomError: false 
    });

    // Force a small delay to let DOM settle
    setTimeout(() => {
      if (this.props.onRetry) {
        this.props.onRetry();
      }
    }, 100);
  };

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      // If it's a DOM error, show a more specific message
      if (this.state.isDomError) {
        return (
          <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6">
              <div className="flex items-center justify-center w-12 h-12 mx-auto bg-yellow-100 dark:bg-yellow-900 rounded-full mb-4">
                <svg 
                  className="w-6 h-6 text-yellow-600 dark:text-yellow-400" 
                  fill="none" 
                  stroke="currentColor" 
                  viewBox="0 0 24 24"
                >
                  <path 
                    strokeLinecap="round" 
                    strokeLinejoin="round" 
                    strokeWidth={2} 
                    d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z" 
                  />
                </svg>
              </div>
              
              <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 text-center mb-2">
                Navigation Error Detected
              </h2>
              
              <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
                A temporary error occurred during page navigation. This usually resolves automatically.
              </p>
              
              <div className="flex flex-col space-y-3">
                <button
                  onClick={this.handleRetry}
                  className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
                >
                  Try Again
                </button>
                
                <button
                  onClick={this.handleReload}
                  className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
                >
                  Reload Page
                </button>
              </div>
              
              {process.env.NODE_ENV === 'development' && this.state.error && (
                <details className="mt-4 p-3 bg-gray-100 dark:bg-gray-700 rounded text-xs">
                  <summary className="cursor-pointer font-medium text-gray-700 dark:text-gray-300">
                    Error Details (Development)
                  </summary>
                  <pre className="mt-2 text-gray-600 dark:text-gray-400 whitespace-pre-wrap">
                    {this.state.error.toString()}
                    {this.state.errorInfo.componentStack}
                  </pre>
                </details>
              )}
            </div>
          </div>
        );
      }

      // For non-DOM errors, show the regular error boundary
      return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
          <div className="max-w-md w-full bg-white dark:bg-gray-800 shadow-lg rounded-lg p-6">
            <div className="flex items-center justify-center w-12 h-12 mx-auto bg-red-100 dark:bg-red-900 rounded-full mb-4">
              <svg 
                className="w-6 h-6 text-red-600 dark:text-red-400" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
              >
                <path 
                  strokeLinecap="round" 
                  strokeLinejoin="round" 
                  strokeWidth={2} 
                  d="M6 18L18 6M6 6l12 12" 
                />
              </svg>
            </div>
            
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 text-center mb-2">
              Something went wrong
            </h2>
            
            <p className="text-sm text-gray-600 dark:text-gray-400 text-center mb-6">
              An unexpected error occurred. Please try refreshing the page.
            </p>
            
            <div className="flex flex-col space-y-3">
              <button
                onClick={this.handleRetry}
                className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                Try Again
              </button>
              
              <button
                onClick={this.handleReload}
                className="w-full px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-md transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2"
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default DomErrorBoundary;
