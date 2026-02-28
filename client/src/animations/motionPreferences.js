import { useEffect, useState } from 'react';

/**
 * Check if the user prefers reduced motion
 * @returns {boolean} True if the user prefers reduced motion
 */
export const prefersReducedMotion = () => {
  // Check if window is defined (for SSR)
  if (typeof window === 'undefined') return false;
  
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
};

/**
 * Hook to track the user's motion preference
 * @returns {boolean} True if the user prefers reduced motion
 */
export const useReducedMotionPreference = () => {
  // Initialize with the current preference
  const [prefersReduced, setPrefersReduced] = useState(
    typeof window !== 'undefined' 
      ? window.matchMedia('(prefers-reduced-motion: reduce)').matches 
      : false
  );

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    
    // Define the handler
    const handleChange = () => {
      setPrefersReduced(mediaQuery.matches);
    };

    // Add the listener
    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleChange);
    } else {
      // Fallback for older browsers
      mediaQuery.addListener(handleChange);
    }

    // Clean up
    return () => {
      if (mediaQuery.removeEventListener) {
        mediaQuery.removeEventListener('change', handleChange);
      } else {
        // Fallback for older browsers
        mediaQuery.removeListener(handleChange);
      }
    };
  }, []);

  return prefersReduced;
};

/**
 * Get animation options based on motion preference
 * @param {Object} fullMotionOptions - Options for full motion
 * @param {Object} reducedMotionOptions - Options for reduced motion
 * @returns {Object} The appropriate options based on user preference
 */
export const getMotionPreferenceOptions = (fullMotionOptions, reducedMotionOptions) => {
  return prefersReducedMotion() ? reducedMotionOptions : fullMotionOptions;
};

/**
 * Animation duration multiplier based on motion preference
 * @returns {number} Duration multiplier (1 for full motion, smaller for reduced)
 */
export const getMotionDurationMultiplier = () => {
  return prefersReducedMotion() ? 0.5 : 1;
};

/**
 * Get appropriate animation settings based on motion preference
 * @param {string} animationType - Type of animation (e.g., 'fade', 'slide', etc.)
 * @returns {Object} Animation settings
 */
export const getAccessibleAnimationSettings = (animationType) => {
  const isReduced = prefersReducedMotion();
  
  // Base settings for reduced motion - minimal and quick
  if (isReduced) {
    return {
      duration: 0.2,
      ease: 'power1.out',
      // No transforms for reduced motion, just opacity changes
      from: { opacity: 0 },
      to: { opacity: 1 }
    };
  }
  
  // Full motion settings based on animation type
  switch (animationType) {
    case 'fade':
      return {
        duration: 0.5,
        ease: 'power2.out',
        from: { opacity: 0 },
        to: { opacity: 1 }
      };
    case 'slide-up':
      return {
        duration: 0.6,
        ease: 'power3.out',
        from: { y: 30, opacity: 0 },
        to: { y: 0, opacity: 1 }
      };
    case 'slide-down':
      return {
        duration: 0.6,
        ease: 'power3.out',
        from: { y: -30, opacity: 0 },
        to: { y: 0, opacity: 1 }
      };
    case 'scale':
      return {
        duration: 0.5,
        ease: 'back.out(1.7)',
        from: { scale: 0.9, opacity: 0 },
        to: { scale: 1, opacity: 1 }
      };
    default:
      return {
        duration: 0.5,
        ease: 'power2.out',
        from: { opacity: 0 },
        to: { opacity: 1 }
      };
  }
};
