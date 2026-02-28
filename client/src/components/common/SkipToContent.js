import React, { useState, useRef, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

/**
 * SkipToContent component
 * Provides a way for keyboard users to skip navigation and go directly to main content
 * The link is visually hidden but becomes visible when focused
 */
const SkipToContent = () => {
  const { t } = useTranslation();
  const [focused, setFocused] = useState(false);
  const timeoutRef = useRef(null);

  const handleFocus = () => setFocused(true);
  const handleBlur = () => setFocused(false);

  // Clean up timeout on unmount
  useEffect(() => {
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, []);

  // Handle click to focus the main content
  const handleClick = (e) => {
    e.preventDefault();

    // Find the main content element
    const mainContent = document.querySelector('main');

    if (mainContent && document.body.contains(mainContent)) {
      try {
        // Set tabindex to make it focusable
        mainContent.setAttribute('tabindex', '-1');
        mainContent.focus();

        // Clear any existing timeout
        if (timeoutRef.current) {
          clearTimeout(timeoutRef.current);
        }

        // Remove tabindex after focus (cleanup) with safety check
        timeoutRef.current = setTimeout(() => {
          // Check if element still exists and is in the DOM
          if (mainContent && document.body.contains(mainContent)) {
            try {
              mainContent.removeAttribute('tabindex');
            } catch (error) {
              console.warn('Could not remove tabindex:', error);
            }
          }
          timeoutRef.current = null;
        }, 1000);
      } catch (error) {
        console.warn('Could not focus main content:', error);
      }
    }
  };

  return (
    <a
      href="#main"
      className={`
        fixed top-4 left-4 z-50 px-4 py-2 bg-blue-600 text-white rounded
        transition-transform duration-200 focus:outline-none focus:ring-2 focus:ring-blue-400
        ${focused ? 'transform-none' : 'transform -translate-y-full'}
      `}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onClick={handleClick}
    >
      {t('accessibility.skipToContent')}
    </a>
  );
};

export default SkipToContent;
