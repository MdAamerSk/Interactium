import React, { useEffect } from 'react';
import ReactDOM from 'react-dom';

/**
 * A simple modal component that uses React Portal to avoid DOM manipulation issues
 * This component creates a portal to a new div that's appended to the body
 * When the modal is closed, the portal is removed cleanly by React
 */
const SimpleModal = ({ isOpen, onClose, children, className = '' }) => {
  // Handle ESC key press
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      // Prevent body scrolling when modal is open
      document.body.style.overflow = 'hidden';
      // Add event listener for ESC key
      window.addEventListener('keydown', handleEsc);
    }

    // Cleanup function
    return () => {
      // Restore body scrolling when modal is closed
      document.body.style.overflow = 'auto';
      // Remove event listener
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);

  // If modal is not open, don't render anything
  if (!isOpen) return null;

  // Create a portal to render the modal outside the normal DOM hierarchy
  return ReactDOM.createPortal(
    <div 
      className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-2 sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div 
        className={`bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto ${className}`}
        onClick={(e) => e.stopPropagation()}
        style={{
          minHeight: '50vh',
          maxHeight: '90vh',
          position: 'relative',
          zIndex: 60
        }}
      >
        {children}
      </div>
    </div>,
    document.body // Attach the portal to the body element
  );
};

export default SimpleModal;
