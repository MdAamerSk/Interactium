/**
 * Safe DOM manipulation utilities
 * Provides safe methods for DOM operations that prevent React errors during navigation
 */

/**
 * Safely query a DOM element with existence checks
 * @param {string} selector - CSS selector
 * @param {Element} context - Context element (default: document)
 * @returns {Element|null} Found element or null
 */
export const safeQuerySelector = (selector, context = document) => {
  try {
    if (!context || !context.querySelector) {
      return null;
    }
    
    const element = context.querySelector(selector);
    
    // Check if element exists and is still in the DOM
    if (element && document.body.contains(element)) {
      return element;
    }
    
    return null;
  } catch (error) {
    console.warn('Safe query selector error:', error);
    return null;
  }
};

/**
 * Safely set an attribute on an element
 * @param {Element} element - Target element
 * @param {string} attribute - Attribute name
 * @param {string} value - Attribute value
 * @returns {boolean} Success status
 */
export const safeSetAttribute = (element, attribute, value) => {
  try {
    if (!element || !document.body.contains(element)) {
      return false;
    }
    
    element.setAttribute(attribute, value);
    return true;
  } catch (error) {
    console.warn('Safe set attribute error:', error);
    return false;
  }
};

/**
 * Safely remove an attribute from an element
 * @param {Element} element - Target element
 * @param {string} attribute - Attribute name
 * @returns {boolean} Success status
 */
export const safeRemoveAttribute = (element, attribute) => {
  try {
    if (!element || !document.body.contains(element)) {
      return false;
    }
    
    element.removeAttribute(attribute);
    return true;
  } catch (error) {
    console.warn('Safe remove attribute error:', error);
    return false;
  }
};

/**
 * Safely focus an element
 * @param {Element} element - Target element
 * @returns {boolean} Success status
 */
export const safeFocus = (element) => {
  try {
    if (!element || !document.body.contains(element)) {
      return false;
    }
    
    element.focus();
    return true;
  } catch (error) {
    console.warn('Safe focus error:', error);
    return false;
  }
};

/**
 * Safely execute a DOM operation with a timeout and cleanup
 * @param {Function} operation - DOM operation to execute
 * @param {number} delay - Delay in milliseconds
 * @param {React.RefObject} timeoutRef - Ref to store timeout ID for cleanup
 * @returns {void}
 */
export const safeTimeoutOperation = (operation, delay = 0, timeoutRef = null) => {
  const timeoutId = setTimeout(() => {
    try {
      operation();
    } catch (error) {
      console.warn('Safe timeout operation error:', error);
    } finally {
      if (timeoutRef && timeoutRef.current === timeoutId) {
        timeoutRef.current = null;
      }
    }
  }, delay);
  
  if (timeoutRef) {
    // Clear any existing timeout
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = timeoutId;
  }
  
  return timeoutId;
};

/**
 * Safely add an event listener with automatic cleanup
 * @param {Element|Window} target - Target element or window
 * @param {string} event - Event name
 * @param {Function} handler - Event handler
 * @param {Object} options - Event listener options
 * @returns {Function} Cleanup function
 */
export const safeAddEventListener = (target, event, handler, options = {}) => {
  try {
    if (!target || !target.addEventListener) {
      return () => {}; // Return empty cleanup function
    }
    
    target.addEventListener(event, handler, options);
    
    // Return cleanup function
    return () => {
      try {
        if (target && target.removeEventListener) {
          target.removeEventListener(event, handler, options);
        }
      } catch (error) {
        console.warn('Safe remove event listener error:', error);
      }
    };
  } catch (error) {
    console.warn('Safe add event listener error:', error);
    return () => {}; // Return empty cleanup function
  }
};

/**
 * Safely scroll to a position
 * @param {number} x - X coordinate
 * @param {number} y - Y coordinate
 * @returns {boolean} Success status
 */
export const safeScrollTo = (x = 0, y = 0) => {
  try {
    if (window && window.scrollTo) {
      window.scrollTo(x, y);
      return true;
    }
    return false;
  } catch (error) {
    console.warn('Safe scroll to error:', error);
    return false;
  }
};

/**
 * Check if an element is safely accessible
 * @param {Element} element - Element to check
 * @returns {boolean} Whether element is safe to use
 */
export const isElementSafe = (element) => {
  return element && 
         typeof element === 'object' && 
         document.body.contains(element);
};

/**
 * Safely execute multiple DOM operations in sequence
 * @param {Array} operations - Array of operation functions
 * @param {number} delay - Delay between operations
 * @returns {Promise} Promise that resolves when all operations complete
 */
export const safeSequentialOperations = async (operations, delay = 50) => {
  for (const operation of operations) {
    try {
      await new Promise(resolve => {
        setTimeout(() => {
          try {
            operation();
          } catch (error) {
            console.warn('Sequential operation error:', error);
          }
          resolve();
        }, delay);
      });
    } catch (error) {
      console.warn('Safe sequential operations error:', error);
    }
  }
};
