import { useRef, useEffect, useCallback } from 'react';
import { 
  safeQuerySelector, 
  safeSetAttribute, 
  safeRemoveAttribute, 
  safeFocus, 
  safeTimeoutOperation,
  safeAddEventListener,
  isElementSafe
} from '../utils/safeDomUtils';

/**
 * Custom hook for safe DOM operations
 * Provides methods that automatically handle cleanup and safety checks
 */
const useSafeDom = () => {
  const timeoutsRef = useRef(new Set());
  const eventListenersRef = useRef(new Set());

  // Cleanup all timeouts and event listeners on unmount
  useEffect(() => {
    return () => {
      // Clear all timeouts
      timeoutsRef.current.forEach(timeoutId => {
        clearTimeout(timeoutId);
      });
      timeoutsRef.current.clear();

      // Remove all event listeners
      eventListenersRef.current.forEach(cleanup => {
        cleanup();
      });
      eventListenersRef.current.clear();
    };
  }, []);

  // Safe query selector with automatic cleanup tracking
  const querySelector = useCallback((selector, context = document) => {
    return safeQuerySelector(selector, context);
  }, []);

  // Safe attribute operations
  const setAttribute = useCallback((element, attribute, value) => {
    return safeSetAttribute(element, attribute, value);
  }, []);

  const removeAttribute = useCallback((element, attribute) => {
    return safeRemoveAttribute(element, attribute);
  }, []);

  // Safe focus operation
  const focus = useCallback((element) => {
    return safeFocus(element);
  }, []);

  // Safe timeout operation with automatic cleanup tracking
  const timeoutOperation = useCallback((operation, delay = 0) => {
    const timeoutRef = { current: null };
    
    safeTimeoutOperation(operation, delay, timeoutRef);
    
    if (timeoutRef.current) {
      timeoutsRef.current.add(timeoutRef.current);
      
      // Remove from tracking when it completes
      setTimeout(() => {
        timeoutsRef.current.delete(timeoutRef.current);
      }, delay + 100);
    }
    
    return timeoutRef.current;
  }, []);

  // Safe event listener with automatic cleanup tracking
  const addEventListener = useCallback((target, event, handler, options = {}) => {
    const cleanup = safeAddEventListener(target, event, handler, options);
    eventListenersRef.current.add(cleanup);
    
    // Return a function to manually remove this specific listener
    return () => {
      cleanup();
      eventListenersRef.current.delete(cleanup);
    };
  }, []);

  // Check if element is safe to use
  const isElementSafeToUse = useCallback((element) => {
    return isElementSafe(element);
  }, []);

  // Safe DOM manipulation with retry logic
  const safeManipulate = useCallback((element, operation, retries = 3) => {
    const attempt = (remainingRetries) => {
      if (!isElementSafe(element)) {
        if (remainingRetries > 0) {
          setTimeout(() => attempt(remainingRetries - 1), 50);
        }
        return false;
      }
      
      try {
        operation(element);
        return true;
      } catch (error) {
        console.warn('Safe DOM manipulation error:', error);
        if (remainingRetries > 0) {
          setTimeout(() => attempt(remainingRetries - 1), 50);
        }
        return false;
      }
    };
    
    return attempt(retries);
  }, []);

  // Batch DOM operations safely
  const batchOperations = useCallback((operations, delay = 16) => {
    return new Promise((resolve) => {
      const executeOperations = () => {
        const results = operations.map(operation => {
          try {
            return operation();
          } catch (error) {
            console.warn('Batch operation error:', error);
            return false;
          }
        });
        resolve(results);
      };
      
      timeoutOperation(executeOperations, delay);
    });
  }, [timeoutOperation]);

  // Safe scroll operations
  const scrollTo = useCallback((x = 0, y = 0) => {
    try {
      if (window && window.scrollTo) {
        window.scrollTo(x, y);
        return true;
      }
      return false;
    } catch (error) {
      console.warn('Safe scroll error:', error);
      return false;
    }
  }, []);

  // Safe scroll into view
  const scrollIntoView = useCallback((element, options = {}) => {
    if (!isElementSafe(element)) {
      return false;
    }
    
    try {
      element.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        ...options
      });
      return true;
    } catch (error) {
      console.warn('Safe scroll into view error:', error);
      return false;
    }
  }, []);

  return {
    querySelector,
    setAttribute,
    removeAttribute,
    focus,
    timeoutOperation,
    addEventListener,
    isElementSafeToUse,
    safeManipulate,
    batchOperations,
    scrollTo,
    scrollIntoView
  };
};

export default useSafeDom;
