import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { killAllActiveAnimations, createCleanupFunction } from '../../utils/animationSafetyManager';

/**
 * A wrapper component that ensures animations are safely cleaned up
 * to prevent DOM manipulation errors when navigating between pages.
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 * @param {string} props.className - Additional CSS classes
 * @param {Object} props.style - Additional inline styles
 * @returns {JSX.Element} Wrapped component
 */
const AnimationSafetyWrapper = ({ children, className = "", style = {} }) => {
  const wrapperRef = useRef(null);
  const location = useLocation();

  // Clean up animations when the component unmounts
  useEffect(() => {
    return createCleanupFunction(wrapperRef);
  }, []);

  // Clean up animations when the route changes
  useEffect(() => {
    return () => {
      killAllActiveAnimations();
    };
  }, [location.pathname]);

  return (
    <div ref={wrapperRef} className={className} style={style}>
      {children}
    </div>
  );
};

export default AnimationSafetyWrapper;
