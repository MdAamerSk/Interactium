import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

/**
 * A modal component that uses React Portal to avoid DOM manipulation issues
 * This component creates a portal to a div that's appended to the body
 * When the modal is closed, the portal is removed cleanly by React
 */
const PortalModal = ({ isOpen, onClose, children, className = '' }) => {
  // State to track if the modal has been mounted to the DOM
  const [mounted, setMounted] = useState(false);
  
  // Create a div element for the portal when the component mounts
  useEffect(() => {
    setMounted(true);
    
    // Prevent scrolling when modal is open
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    }
    
    // Cleanup function to restore scrolling
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);
  
  // Handle ESC key press
  useEffect(() => {
    const handleEsc = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };
    
    if (isOpen) {
      window.addEventListener('keydown', handleEsc);
    }
    
    // Cleanup function to remove event listener
    return () => {
      window.removeEventListener('keydown', handleEsc);
    };
  }, [isOpen, onClose]);
  
  // If the component hasn't mounted yet or the modal is not open, don't render anything
  if (!mounted || !isOpen) return null;
  
  // Create a portal to render the modal outside the normal DOM hierarchy
  return createPortal(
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

export default PortalModal;
