/**
 * Utility functions for safely handling GSAP animations and preventing React DOM manipulation errors
 */

/**
 * Safely kills all GSAP animations
 * This can be called before navigation or component unmounting to prevent DOM manipulation errors
 */
export const safeKillAllAnimations = () => {
  try {
    if (window.gsap) {
      window.gsap.killAll();
    }
  } catch (error) {
    console.error("Error killing animations:", error);
  }
};

/**
 * Safely kills animations targeting a specific element
 * @param {React.RefObject} elementRef - Reference to the element with animations to kill
 */
export const safeKillElementAnimations = (elementRef) => {
  try {
    if (window.gsap && elementRef.current) {
      window.gsap.killTweensOf(elementRef.current);
    }
  } catch (error) {
    console.error("Error killing element animations:", error);
  }
};

/**
 * Safely navigates to a new route after killing animations
 * @param {Function} navigate - React Router's navigate function
 * @param {string} path - Path to navigate to
 * @param {Object} options - Navigation options
 */
export const safeNavigate = (navigate, path, options = {}) => {
  // First kill all animations
  safeKillAllAnimations();
  
  // Use setTimeout to ensure React has time to complete current operations
  setTimeout(() => {
    navigate(path, options);
  }, 50);
};

/**
 * Patch for React's useEffect cleanup to safely handle GSAP animations
 * @param {React.RefObject} elementRef - Reference to the element with animations
 * @param {Object} animation - GSAP animation timeline or tween
 * @returns {Function} Cleanup function for useEffect
 */
export const createAnimationCleanup = (elementRef, animation) => {
  return () => {
    try {
      // Kill specific animation if it exists
      if (animation) {
        animation.kill();
      }
      
      // Also try to kill any animations targeting the element
      safeKillElementAnimations(elementRef);
    } catch (error) {
      console.error("Animation cleanup error:", error);
    }
  };
};
