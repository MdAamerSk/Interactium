import React, { useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { killAllAnimations } from '../../utils/globalAnimationCleanup';

/**
 * A wrapper component that safely handles GSAP animations
 * This component ensures all animations are properly cleaned up
 * when the component unmounts, preventing React DOM manipulation errors
 */
const AnimationSafeWrapper = ({ children, className = "", style = {} }) => {
  const wrapperRef = useRef(null);
  const location = useLocation();
  const navigate = useNavigate();

  // Kill all GSAP animations targeting this component when unmounting
  useEffect(() => {
    return () => {
      try {
        // Ensure GSAP is available
        if (window.gsap) {
          // Kill all animations targeting this component
          if (wrapperRef.current) {
            window.gsap.killTweensOf(wrapperRef.current);

            // Also kill animations on all children
            const children = wrapperRef.current.querySelectorAll('*');
            if (children.length > 0) {
              window.gsap.killTweensOf(children);
            }
          }
        }
      } catch (error) {
        console.error("Error cleaning up animations:", error);
      }
    };
  }, []);

  // Monitor for location changes and clean up animations
  useEffect(() => {
    // This will run before the component updates due to location change
    return () => {
      // Kill all animations when navigating away
      killAllAnimations();
    };
  }, [location.pathname]);

  // Patch the navigate function to clean up animations before navigation
  useEffect(() => {
    if (navigate) {
      // Store the original navigate function
      const originalNavigate = navigate;

      // Create a patched version that cleans up animations
      const patchedNavigate = (...args) => {
        // Kill all animations before navigating
        killAllAnimations();

        // Call the original navigate function
        return originalNavigate(...args);
      };

      // Replace the navigate function in the global window object
      // This is a bit of a hack, but it ensures all navigation calls are safe
      if (window) {
        window.__safeNavigate = patchedNavigate;
      }
    }
  }, [navigate]);

  return (
    <div ref={wrapperRef} className={className} style={style}>
      {children}
    </div>
  );
};

export default AnimationSafeWrapper;
