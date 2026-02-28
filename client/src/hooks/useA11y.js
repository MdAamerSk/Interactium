import { useEffect, useRef, useCallback } from 'react';
import { useReducedMotionPreference } from '../animations/motionPreferences';

/**
 * Hook to trap focus within a container
 * Useful for modals, dialogs, and other components that need to trap focus
 * @param {boolean} isActive - Whether the focus trap is active
 * @param {Function} onEscape - Callback function when Escape key is pressed
 * @returns {Object} ref - Ref to attach to the container element
 */
export const useFocusTrap = (isActive = true, onEscape = () => {}) => {
  const containerRef = useRef(null);
  
  useEffect(() => {
    if (!isActive || !containerRef.current) return;
    
    const container = containerRef.current;
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    if (focusableElements.length === 0) return;
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];
    
    // Focus the first element when the trap is activated
    firstElement.focus();
    
    const handleKeyDown = (e) => {
      // Handle Escape key
      if (e.key === 'Escape') {
        onEscape();
        return;
      }
      
      // Handle Tab key for focus trapping
      if (e.key === 'Tab') {
        if (e.shiftKey) {
          // If shift+tab and on first element, go to last element
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          // If tab and on last element, go to first element
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
    };
    
    // Save previous active element to restore focus later
    const previousActiveElement = document.activeElement;
    
    document.addEventListener('keydown', handleKeyDown);
    
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      
      // Restore focus when the trap is deactivated
      if (previousActiveElement) {
        previousActiveElement.focus();
      }
    };
  }, [isActive, onEscape]);
  
  return containerRef;
};

/**
 * Hook to announce messages to screen readers
 * @returns {Function} announce - Function to announce a message
 */
export const useAnnounce = () => {
  const announceRef = useRef(null);
  
  // Create the announcer element if it doesn't exist
  useEffect(() => {
    if (!announceRef.current) {
      const element = document.createElement('div');
      element.setAttribute('aria-live', 'polite');
      element.setAttribute('aria-atomic', 'true');
      element.setAttribute('class', 'sr-only');
      document.body.appendChild(element);
      announceRef.current = element;
    }
    
    return () => {
      if (announceRef.current) {
        document.body.removeChild(announceRef.current);
      }
    };
  }, []);
  
  // Function to announce a message
  const announce = useCallback((message, priority = 'polite') => {
    if (!announceRef.current) return;
    
    // Update the aria-live attribute if priority changes
    if (announceRef.current.getAttribute('aria-live') !== priority) {
      announceRef.current.setAttribute('aria-live', priority);
    }
    
    // Set the message
    announceRef.current.textContent = message;
    
    // Clear the message after a delay (optional)
    setTimeout(() => {
      announceRef.current.textContent = '';
    }, 3000);
  }, []);
  
  return announce;
};

/**
 * Hook to manage accessible animations based on user preferences
 * @returns {Object} Animation utilities and preferences
 */
export const useAccessibleAnimations = () => {
  const prefersReducedMotion = useReducedMotionPreference();
  
  // Get appropriate animation duration based on preference
  const getDuration = useCallback((fullDuration) => {
    return prefersReducedMotion ? fullDuration * 0.5 : fullDuration;
  }, [prefersReducedMotion]);
  
  // Get appropriate animation options based on preference
  const getAnimationOptions = useCallback((fullOptions, reducedOptions) => {
    return prefersReducedMotion ? reducedOptions : fullOptions;
  }, [prefersReducedMotion]);
  
  return {
    prefersReducedMotion,
    getDuration,
    getAnimationOptions
  };
};
