import gsap from 'gsap';

/**
 * Micro-interaction animations for UI elements
 * These are small animations that provide feedback to user interactions
 */

/**
 * Button click animation
 * @param {HTMLElement} element - The button element
 */
export const buttonClickAnimation = (element) => {
  if (!element) return;
  
  // Quick scale down and up animation
  gsap.timeline()
    .to(element, { 
      scale: 0.95, 
      duration: 0.1, 
      ease: 'power2.out' 
    })
    .to(element, { 
      scale: 1, 
      duration: 0.2, 
      ease: 'elastic.out(1, 0.3)' 
    });
};

/**
 * Hover animation for cards and interactive elements
 * @param {HTMLElement} element - The element to animate
 * @param {Object} options - Animation options
 */
export const hoverAnimation = (element, options = {}) => {
  if (!element) return;
  
  const { 
    scale = 1.03, 
    y = -3, 
    duration = 0.3, 
    ease = 'power2.out',
    shadowDepth = '0 8px 20px rgba(0, 0, 0, 0.15)'
  } = options;
  
  return gsap.to(element, { 
    scale, 
    y, 
    boxShadow: shadowDepth,
    duration, 
    ease 
  });
};

/**
 * Reset hover animation (for mouseout)
 * @param {HTMLElement} element - The element to animate
 */
export const resetHoverAnimation = (element) => {
  if (!element) return;
  
  return gsap.to(element, { 
    scale: 1, 
    y: 0, 
    boxShadow: '0 2px 5px rgba(0, 0, 0, 0.08)',
    duration: 0.3, 
    ease: 'power2.out' 
  });
};

/**
 * Notification or badge animation
 * @param {HTMLElement} element - The notification element
 */
export const notificationAnimation = (element) => {
  if (!element) return;
  
  gsap.fromTo(
    element,
    { scale: 0, opacity: 0 },
    { 
      scale: 1, 
      opacity: 1, 
      duration: 0.4, 
      ease: 'back.out(1.7)' 
    }
  );
};

/**
 * Highlight animation for form fields or elements that need attention
 * @param {HTMLElement} element - The element to highlight
 * @param {string} color - The highlight color (default: light blue)
 */
export const highlightAnimation = (element, color = 'rgba(59, 130, 246, 0.2)') => {
  if (!element) return;
  
  const originalBackground = element.style.backgroundColor;
  
  gsap.timeline()
    .to(element, { 
      backgroundColor: color, 
      duration: 0.3, 
      ease: 'power2.inOut' 
    })
    .to(element, { 
      backgroundColor: originalBackground, 
      duration: 0.5, 
      delay: 0.2,
      ease: 'power2.inOut' 
    });
};

/**
 * Success animation (checkmark or success indicator)
 * @param {HTMLElement} element - The element to animate
 */
export const successAnimation = (element) => {
  if (!element) return;
  
  gsap.timeline()
    .fromTo(
      element,
      { scale: 0, opacity: 0 },
      { scale: 1.2, opacity: 1, duration: 0.4, ease: 'back.out(1.7)' }
    )
    .to(element, { 
      scale: 1, 
      duration: 0.2, 
      ease: 'power2.out' 
    });
};

/**
 * Error shake animation
 * @param {HTMLElement} element - The element to animate
 */
export const errorShakeAnimation = (element) => {
  if (!element) return;
  
  gsap.timeline()
    .to(element, { 
      x: -6, 
      duration: 0.1, 
      ease: 'power2.inOut' 
    })
    .to(element, { 
      x: 6, 
      duration: 0.1, 
      ease: 'power2.inOut' 
    })
    .to(element, { 
      x: -6, 
      duration: 0.1, 
      ease: 'power2.inOut' 
    })
    .to(element, { 
      x: 0, 
      duration: 0.1, 
      ease: 'power2.inOut' 
    });
};
