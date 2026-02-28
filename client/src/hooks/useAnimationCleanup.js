import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { killAllAnimations } from '../utils/globalAnimationCleanup';

/**
 * Custom hook to safely handle animation cleanup
 * 
 * This hook provides several features:
 * 1. Automatically cleans up animations when the component unmounts
 * 2. Cleans up animations when the route changes
 * 3. Provides a ref that can be attached to the animated element
 * 4. Returns a cleanup function that can be called manually
 * 
 * @param {Object} options - Configuration options
 * @param {boolean} options.cleanupOnUnmount - Whether to clean up animations on unmount (default: true)
 * @param {boolean} options.cleanupOnRouteChange - Whether to clean up animations on route change (default: true)
 * @param {boolean} options.cleanupChildren - Whether to clean up animations on child elements (default: true)
 * @returns {Object} - { ref, cleanup }
 */
const useAnimationCleanup = (options = {}) => {
  const {
    cleanupOnUnmount = true,
    cleanupOnRouteChange = true,
    cleanupChildren = true
  } = options;
  
  const elementRef = useRef(null);
  const location = useLocation();
  
  // Function to clean up animations on the element and its children
  const cleanup = () => {
    try {
      if (!window.gsap) return;
      
      const element = elementRef.current;
      if (!element) return;
      
      // Kill animations on the element itself
      window.gsap.killTweensOf(element);
      
      // Kill animations on children if requested
      if (cleanupChildren) {
        const children = element.querySelectorAll('*');
        if (children.length > 0) {
          window.gsap.killTweensOf(children);
        }
      }
    } catch (error) {
      console.error('[useAnimationCleanup] Error cleaning up animations:', error);
    }
  };
  
  // Clean up animations when the component unmounts
  useEffect(() => {
    if (!cleanupOnUnmount) return;
    
    return () => {
      cleanup();
      
      // Also kill all animations as a safety measure
      killAllAnimations();
    };
  }, [cleanupOnUnmount]);
  
  // Clean up animations when the route changes
  useEffect(() => {
    if (!cleanupOnRouteChange) return;
    
    return () => {
      cleanup();
    };
  }, [location.pathname, cleanupOnRouteChange]);
  
  return { ref: elementRef, cleanup };
};

export default useAnimationCleanup;
