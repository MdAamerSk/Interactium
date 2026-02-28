/**
 * Animation Safety Manager
 * 
 * This utility provides robust animation cleanup and safety mechanisms
 * to prevent DOM manipulation errors when navigating between pages.
 */

// Track active animations for cleanup
const activeAnimations = new Set();
let isNavigating = false;

/**
 * Register an animation for tracking and automatic cleanup
 * @param {Object} animation - GSAP animation or timeline
 * @returns {Object} The same animation (for chaining)
 */
export const registerAnimation = (animation) => {
  if (!animation) return null;
  
  try {
    // Add to tracking set
    activeAnimations.add(animation);
    
    // Ensure it's removed from tracking when complete
    const originalOnComplete = animation.vars?.onComplete;
    animation.eventCallback('onComplete', () => {
      activeAnimations.delete(animation);
      if (typeof originalOnComplete === 'function') {
        originalOnComplete();
      }
    });
    
    return animation;
  } catch (error) {
    console.error('[AnimationSafetyManager] Error registering animation:', error);
    return animation;
  }
};

/**
 * Kill all active animations safely
 */
export const killAllActiveAnimations = () => {
  try {
    // First set navigating flag to prevent new animations
    isNavigating = true;
    
    // Kill all tracked animations
    activeAnimations.forEach(animation => {
      try {
        animation.kill();
      } catch (err) {
        // Ignore errors from individual animation kills
      }
    });
    
    // Clear the set
    activeAnimations.clear();
    
    // Also use GSAP's global kill as a backup
    if (window.gsap) {
      window.gsap.killTweensOf("*");
    }
  } catch (error) {
    console.error('[AnimationSafetyManager] Error killing animations:', error);
  }
};

/**
 * Safe animation creator that handles navigation state
 * @param {Function} animationFn - Function that creates and returns a GSAP animation
 * @returns {Object|null} The created animation or null if navigating
 */
export const createSafeAnimation = (animationFn) => {
  // Don't create new animations during navigation
  if (isNavigating) return null;
  
  try {
    const animation = animationFn();
    return registerAnimation(animation);
  } catch (error) {
    console.error('[AnimationSafetyManager] Error creating animation:', error);
    return null;
  }
};

/**
 * Reset navigation state (call after navigation completes)
 */
export const resetNavigationState = () => {
  isNavigating = false;
};

/**
 * Setup global navigation listeners to automatically clean up animations
 */
export const setupGlobalCleanup = () => {
  // Clean up before unload
  window.addEventListener('beforeunload', killAllActiveAnimations);
  
  // Patch history methods
  const originalPushState = window.history.pushState;
  window.history.pushState = function() {
    killAllActiveAnimations();
    return originalPushState.apply(this, arguments);
  };
  
  // Patch React Router if available
  setTimeout(() => {
    try {
      // Find React Router navigate function
      for (const key in window) {
        if (
          key.startsWith('__reactRouter') || 
          key.includes('Router') || 
          key.includes('router')
        ) {
          const obj = window[key];
          if (obj && typeof obj.navigate === 'function') {
            const originalNavigate = obj.navigate;
            obj.navigate = function() {
              killAllActiveAnimations();
              return originalNavigate.apply(this, arguments);
            };
          }
        }
      }
    } catch (error) {
      console.error('[AnimationSafetyManager] Error patching React Router:', error);
    }
  }, 1000);
  
  console.log('[AnimationSafetyManager] Global cleanup initialized');
};

/**
 * Create a safe animation cleanup function for useEffect
 * @param {React.RefObject} elementRef - Reference to the animated element
 * @returns {Function} Cleanup function for useEffect
 */
export const createCleanupFunction = (elementRef) => {
  return () => {
    try {
      // Kill animations on the element
      if (window.gsap && elementRef.current) {
        window.gsap.killTweensOf(elementRef.current);
        
        // Also kill animations on children
        const children = elementRef.current.querySelectorAll('*');
        if (children.length > 0) {
          window.gsap.killTweensOf(children);
        }
      }
    } catch (error) {
      console.error('[AnimationSafetyManager] Cleanup error:', error);
    }
  };
};
