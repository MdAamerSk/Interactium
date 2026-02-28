import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';

/**
 * Simple hook to handle cleanup during navigation
 * This prevents DOM manipulation errors by ensuring proper cleanup
 */
const useNavigationCleanup = () => {
  const location = useLocation();

  useEffect(() => {
    // Simple cleanup function that only handles GSAP animations
    const cleanup = () => {
      // Kill GSAP animations if available
      if (window.gsap) {
        try {
          window.gsap.killTweensOf("*");
          if (window.gsap.globalTimeline) {
            window.gsap.globalTimeline.clear();
          }
        } catch (error) {
          console.warn('Animation cleanup error:', error);
        }
      }
    };

    // Run cleanup immediately when route changes
    cleanup();
  }, [location.pathname]);
};

export default useNavigationCleanup;
