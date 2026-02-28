/**
 * Global animation cleanup system
 * This module provides global event listeners and utilities to ensure
 * animations are properly cleaned up during navigation and component unmounting
 */

// Flag to track if the cleanup system is initialized
let isInitialized = false;

/**
 * Safely kills all GSAP animations
 */
const killAllAnimations = () => {
  try {
    if (window.gsap) {
      console.log('[Animation Cleanup] Killing all GSAP animations');

      // Kill all tweens and timelines
      window.gsap.killTweensOf("*");
      window.gsap.globalTimeline.clear();

      // Also try the killAll method if available
      if (window.gsap.killAll) {
        window.gsap.killAll();
      }
    }
  } catch (error) {
    console.error('[Animation Cleanup] Error killing animations:', error);
  }
};

/**
 * Initialize global animation cleanup
 * This adds event listeners to ensure animations are cleaned up during navigation
 */
export const initGlobalAnimationCleanup = () => {
  if (isInitialized) return;

  // Clean up animations before unload
  window.addEventListener('beforeunload', () => {
    killAllAnimations();
  });

  // Patch history methods to clean up animations before navigation
  const originalPushState = window.history.pushState;
  const originalReplaceState = window.history.replaceState;

  window.history.pushState = function() {
    killAllAnimations();
    return originalPushState.apply(this, arguments);
  };

  window.history.replaceState = function() {
    killAllAnimations();
    return originalReplaceState.apply(this, arguments);
  };

  // Listen for popstate events (back/forward buttons)
  window.addEventListener('popstate', () => {
    killAllAnimations();
  });

  // Simple cleanup on hash change and other navigation events
  window.addEventListener('hashchange', () => {
    killAllAnimations();
  });

  // Listen for React Router navigation events if available
  if (typeof window !== 'undefined') {
    // Add a simple event listener for custom navigation events
    window.addEventListener('beforeNavigate', () => {
      killAllAnimations();
    });
  }

  // Mark as initialized
  isInitialized = true;
  console.log('[Animation Cleanup] Global animation cleanup initialized');
};

/**
 * Manually trigger animation cleanup
 * This can be called before any potentially problematic navigation
 */
export const cleanupAnimationsBeforeNavigation = () => {
  killAllAnimations();
};

// Export the killAllAnimations function for direct use
export { killAllAnimations };
