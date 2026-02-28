import gsap from 'gsap';

/**
 * Page transition animations
 * These animations are designed to be used when navigating between pages
 */

/**
 * Fade in animation for page content
 * @param {React.RefObject} containerRef - Reference to the container element
 * @param {Object} options - Animation options
 */
export const pageEnterAnimation = (containerRef, options = {}) => {
  const {
    duration = 0.6,
    stagger = 0.1,
    from = { y: 20, opacity: 0 },
    to = { y: 0, opacity: 1 },
    ease = 'power3.out',
    delay = 0.1
  } = options;

  if (!containerRef.current) return;

  // Get direct children of the container
  const children = Array.from(containerRef.current.children);

  // Create timeline for smoother animations
  const tl = gsap.timeline({ defaults: { ease } });

  // Animate the container first
  tl.fromTo(
    containerRef.current,
    { opacity: 0 },
    { opacity: 1, duration: duration / 2 }
  );

  // Then animate children with stagger
  tl.fromTo(
    children,
    from,
    {
      ...to,
      duration,
      stagger,
      clearProps: 'all' // Clean up after animation
    },
    '-=0.3' // Overlap with previous animation
  );

  return tl;
};

/**
 * Staggered card entrance animation
 * @param {string} selector - CSS selector for the cards
 * @param {Object} options - Animation options
 */
export const staggeredCardsAnimation = (selector, options = {}) => {
  const {
    duration = 0.5,
    stagger = 0.05,
    from = { y: 30, opacity: 0, scale: 0.95 },
    to = { y: 0, opacity: 1, scale: 1 },
    ease = 'power2.out',
    grid = null
  } = options;

  const elements = document.querySelectorAll(selector);
  if (elements.length === 0) return;

  const staggerConfig = grid
    ? { amount: stagger, grid, from: 'center' }
    : stagger;

  return gsap.fromTo(
    elements,
    from,
    {
      ...to,
      duration,
      stagger: staggerConfig,
      ease,
      clearProps: 'transform' // Clean up transform after animation
    }
  );
};

/**
 * Modal open animation
 * @param {React.RefObject} modalRef - Reference to the modal container
 * @param {React.RefObject} contentRef - Reference to the modal content
 */
export const modalOpenAnimation = (modalRef, contentRef) => {
  if (!modalRef.current || !contentRef.current) return;

  const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

  // Animate backdrop
  tl.fromTo(
    modalRef.current,
    { opacity: 0 },
    { opacity: 1, duration: 0.3 }
  );

  // Animate modal content
  tl.fromTo(
    contentRef.current,
    { y: 30, opacity: 0, scale: 0.95 },
    { y: 0, opacity: 1, scale: 1, duration: 0.4 },
    '-=0.1' // Slight overlap
  );

  return tl;
};

/**
 * Modal close animation
 * @param {React.RefObject} modalRef - Reference to the modal container
 * @param {React.RefObject} contentRef - Reference to the modal content
 * @param {Function} onComplete - Callback function to run after animation completes
 */
export const modalCloseAnimation = (modalRef, contentRef, onComplete) => {
  // Safety check to ensure refs are still valid
  if (!modalRef.current || !contentRef.current) {
    // If refs are not valid, just call onComplete and return
    if (typeof onComplete === 'function') {
      // Use requestAnimationFrame to ensure we're in a safe rendering cycle
      requestAnimationFrame(() => {
        onComplete();
      });
    }
    return;
  }

  // Kill ALL animations to prevent any potential conflicts
  gsap.killTweensOf("*");

  // Create a safe cleanup function
  const cleanup = () => {
    try {
      // Try to safely remove event listeners by cloning and replacing nodes
      if (modalRef.current && modalRef.current.parentNode) {
        const modalClone = modalRef.current.cloneNode(false);
        modalRef.current.parentNode.replaceChild(modalClone, modalRef.current);
      }

      if (contentRef.current && contentRef.current.parentNode) {
        const contentClone = contentRef.current.cloneNode(false);
        contentRef.current.parentNode.replaceChild(contentClone, contentRef.current);
      }
    } catch (e) {
      console.log("Safe cleanup attempted but failed:", e);
    }
  };

  // Create a safe callback function
  const safeCallback = () => {
    if (typeof onComplete === 'function') {
      // Use multiple approaches to ensure the callback is executed safely
      cleanup();

      // Use requestAnimationFrame to ensure we're in a safe rendering cycle
      requestAnimationFrame(() => {
        // Use a small timeout to ensure DOM operations are complete
        setTimeout(onComplete, 10);
      });

      // Also set a backup timeout in case the above fails
      setTimeout(onComplete, 100);
    }
  };

  // Use the simplest possible animation to avoid DOM issues
  try {
    // Use a simpler approach with direct animation instead of timeline
    // This helps avoid DOM manipulation issues during unmounting
    gsap.to(contentRef.current, {
      opacity: 0,
      duration: 0.2,
      ease: 'power2.in',
      onComplete: safeCallback
    });
  } catch (error) {
    // If animation fails for any reason, just call the callback directly
    console.error("Animation error:", error);
    safeCallback();
  }
};
