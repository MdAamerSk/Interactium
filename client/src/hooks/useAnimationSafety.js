/**
 * Animation Safety Hook
 * 
 * This hook provides a safe way to use animations in React components.
 * It ensures that animations are properly cleaned up when components unmount
 * and prevents DOM manipulation errors.
 */

import { useEffect, useRef } from 'react';
import { useSafeAnimation } from '../utils/safeAnimation';

/**
 * Hook for safely using animations in React components
 * @returns {Object} Animation utilities and refs
 */
const useAnimationSafety = () => {
  // Get the safe animation utilities
  const { animate, cleanup, componentId } = useSafeAnimation();
  
  // Create a ref to track if the component is mounted
  const isMounted = useRef(true);
  
  // Set up cleanup on unmount
  useEffect(() => {
    // Component is mounted
    isMounted.current = true;
    
    // Clean up animations when component unmounts
    return () => {
      isMounted.current = false;
      cleanup();
    };
  }, [cleanup]);
  
  /**
   * Safely animate an element only if the component is still mounted
   * @param {Element|Element[]|NodeList} targets - Element(s) to animate
   * @param {Object} vars - GSAP animation variables
   * @returns {gsap.core.Tween|null} The GSAP tween instance or null if component is unmounted
   */
  const safeAnimate = (targets, vars) => {
    if (isMounted.current) {
      return animate(targets, vars);
    }
    return null;
  };
  
  return {
    safeAnimate,
    isMounted,
    componentId
  };
};

export default useAnimationSafety;
