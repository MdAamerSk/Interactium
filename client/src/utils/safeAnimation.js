/**
 * Safe Animation Utility
 * 
 * This utility provides safe animation functions that properly handle component unmounting
 * and navigation. It ensures that animations are properly cleaned up when components unmount
 * and prevents DOM manipulation errors.
 */

import gsap from 'gsap';

// Store for active animations by component ID
const activeAnimations = new Map();

/**
 * Generate a unique ID for tracking animations
 */
const generateId = () => `anim_${Math.random().toString(36).substr(2, 9)}`;

/**
 * Create a safe animation context for a component
 * @returns {Object} Animation context with safe animation methods
 */
export const useSafeAnimation = () => {
  // Generate a unique ID for this component instance
  const componentId = generateId();
  
  // Initialize component's animation store
  if (!activeAnimations.has(componentId)) {
    activeAnimations.set(componentId, new Set());
  }

  /**
   * Safely animate an element with proper tracking and cleanup
   * @param {Element|Element[]|NodeList} targets - Element(s) to animate
   * @param {Object} vars - GSAP animation variables
   * @returns {gsap.core.Tween} The GSAP tween instance
   */
  const animate = (targets, vars) => {
    try {
      // Skip if no targets
      if (!targets) return null;
      
      // Create the animation
      const animation = gsap.to(targets, {
        ...vars,
        onComplete: () => {
          // Remove from active animations when complete
          if (activeAnimations.has(componentId)) {
            const animations = activeAnimations.get(componentId);
            animations.delete(animation);
          }
          
          // Call the original onComplete if provided
          if (vars.onComplete) vars.onComplete();
        }
      });
      
      // Track this animation
      if (activeAnimations.has(componentId)) {
        const animations = activeAnimations.get(componentId);
        animations.add(animation);
      }
      
      return animation;
    } catch (error) {
      console.error('Animation error:', error);
      return null;
    }
  };

  /**
   * Clean up all animations for this component
   */
  const cleanup = () => {
    try {
      if (activeAnimations.has(componentId)) {
        const animations = activeAnimations.get(componentId);
        
        // Kill all animations for this component
        animations.forEach(animation => {
          if (animation && animation.kill) {
            animation.kill();
          }
        });
        
        // Clear the set
        animations.clear();
        
        // Remove the component entry
        activeAnimations.delete(componentId);
      }
    } catch (error) {
      console.error('Animation cleanup error:', error);
    }
  };

  return {
    animate,
    cleanup,
    componentId
  };
};

/**
 * Kill all active animations across all components
 * Useful for global cleanup during major navigation events
 */
export const killAllAnimations = () => {
  try {
    // Iterate through all component animations
    activeAnimations.forEach((animations, componentId) => {
      // Kill each animation
      animations.forEach(animation => {
        if (animation && animation.kill) {
          animation.kill();
        }
      });
      
      // Clear the set
      animations.clear();
    });
    
    // Clear the entire map
    activeAnimations.clear();
    
    // Also kill any animations that might not be tracked
    gsap.killTweensOf("*");
  } catch (error) {
    console.error('Kill all animations error:', error);
  }
};

/**
 * Safe DOM manipulation utility
 * Checks if an element exists in the document before manipulating it
 */
export const safeDomManipulation = {
  /**
   * Safely remove a child element
   * @param {Element} parent - Parent element
   * @param {Element} child - Child element to remove
   * @returns {boolean} Success status
   */
  removeChild: (parent, child) => {
    try {
      if (!parent || !child) return false;
      
      // Check if the child is actually a child of the parent
      if (document.body.contains(child) && parent.contains(child)) {
        parent.removeChild(child);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Safe removeChild error:', error);
      return false;
    }
  },
  
  /**
   * Safely add a class to an element
   * @param {Element} element - Element to modify
   * @param {string} className - Class to add
   * @returns {boolean} Success status
   */
  addClass: (element, className) => {
    try {
      if (!element || !className) return false;
      
      if (document.body.contains(element)) {
        element.classList.add(className);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Safe addClass error:', error);
      return false;
    }
  },
  
  /**
   * Safely remove a class from an element
   * @param {Element} element - Element to modify
   * @param {string} className - Class to remove
   * @returns {boolean} Success status
   */
  removeClass: (element, className) => {
    try {
      if (!element || !className) return false;
      
      if (document.body.contains(element)) {
        element.classList.remove(className);
        return true;
      }
      return false;
    } catch (error) {
      console.error('Safe removeClass error:', error);
      return false;
    }
  }
};
