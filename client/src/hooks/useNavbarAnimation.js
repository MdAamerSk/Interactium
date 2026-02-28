import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useReducedMotionPreference } from '../animations/motionPreferences';

/**
 * Custom hook for navbar animations
 * @param {boolean} isScrolled - Whether the navbar is scrolled
 * @param {boolean} isMenuOpen - Whether the mobile menu is open
 * @returns {Object} - Refs for the navbar elements
 */
const useNavbarAnimation = (isScrolled, isMenuOpen) => {
  const prefersReducedMotion = useReducedMotionPreference();

  // Refs for animation
  const navbarRef = useRef(null);
  const logoRef = useRef(null);
  const navItemsRef = useRef(null);
  const actionsRef = useRef(null);
  const mobileMenuRef = useRef(null);

  // Initial animation when component mounts
  useEffect(() => {
    if (prefersReducedMotion) return;

    // Immediately set all elements to be visible
    if (navbarRef.current) {
      navbarRef.current.style.visibility = 'visible';
      navbarRef.current.style.opacity = '1';
    }

    if (logoRef.current) {
      logoRef.current.style.visibility = 'visible';
      logoRef.current.style.opacity = '1';
    }

    if (navItemsRef.current) {
      Array.from(navItemsRef.current.children).forEach(item => {
        item.style.visibility = 'visible';
        item.style.opacity = '1';
      });
    }

    if (actionsRef.current) {
      Array.from(actionsRef.current.children).forEach(button => {
        button.style.visibility = 'visible';
        button.style.opacity = '1';
      });
    }

    // Set initial opacity to 1 for all elements to ensure they're visible
    if (navbarRef.current) {
      gsap.set(navbarRef.current, { opacity: 1, y: 0, visibility: 'visible' });
    }

    if (logoRef.current) {
      gsap.set(logoRef.current, { opacity: 1, x: 0, visibility: 'visible' });
    }

    if (navItemsRef.current) {
      gsap.set(navItemsRef.current.children, { opacity: 1, y: 0, visibility: 'visible' });
    }

    if (actionsRef.current) {
      gsap.set(actionsRef.current.children, { opacity: 1, y: 0, visibility: 'visible' });
    }

    // Only add subtle animations after ensuring everything is visible
    const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });

    // Subtle fade-in animation for a polished look
    tl.fromTo(
      navbarRef.current,
      { y: -5 },
      { y: 0, duration: 0.2 }
    );

    // Animate logo with subtle effect
    tl.fromTo(
      logoRef.current,
      { x: -2 },
      { x: 0, duration: 0.2 },
      "-=0.1"
    );

    // Animate nav items with subtle stagger
    if (navItemsRef.current) {
      const navItems = navItemsRef.current.children;
      tl.fromTo(
        navItems,
        { y: -2 },
        { y: 0, stagger: 0.02, duration: 0.2 },
        "-=0.1"
      );
    }

    // Animate action buttons with subtle stagger
    if (actionsRef.current) {
      const actionButtons = actionsRef.current.children;
      tl.fromTo(
        actionButtons,
        { y: -2 },
        { y: 0, stagger: 0.02, duration: 0.2 },
        "-=0.1"
      );
    }
  }, [prefersReducedMotion]);

  // Animation for scroll state change
  useEffect(() => {
    if (prefersReducedMotion) return;

    // Check if dark mode is enabled
    const isDarkMode = document.documentElement.classList.contains('dark');

    if (navbarRef.current) {
      // Ensure all elements remain visible during transition
      if (navItemsRef.current) {
        Array.from(navItemsRef.current.children).forEach(item => {
          item.style.visibility = 'visible';
          item.style.opacity = '1';
        });
      }

      if (actionsRef.current) {
        Array.from(actionsRef.current.children).forEach(button => {
          button.style.visibility = 'visible';
          button.style.opacity = '1';
        });
      }

      gsap.to(navbarRef.current, {
        backgroundColor: isDarkMode
          ? (isScrolled ? 'rgba(31, 41, 55, 1)' : 'rgba(31, 41, 55, 0.95)')
          : (isScrolled ? 'rgba(255, 255, 255, 1)' : 'rgba(255, 255, 255, 0.9)'),
        boxShadow: isScrolled
          ? (isDarkMode
              ? '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)'
              : '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)')
          : (isDarkMode
              ? '0 1px 3px rgba(0, 0, 0, 0.3)'
              : '0 1px 3px rgba(0, 0, 0, 0.1)'),
        padding: isScrolled ? '0.5rem 0' : '0.75rem 0',
        duration: 0.3,
        ease: 'power2.out',
        onStart: () => {
          // Ensure visibility during animation
          navbarRef.current.style.visibility = 'visible';
          navbarRef.current.style.opacity = '1';
        }
      });
    }
  }, [isScrolled, prefersReducedMotion, navItemsRef, actionsRef]);

  // Animation for mobile menu toggle
  useEffect(() => {
    if (prefersReducedMotion || !mobileMenuRef.current) return;

    if (isMenuOpen) {
      gsap.fromTo(
        mobileMenuRef.current,
        { opacity: 0, height: 0 },
        { opacity: 1, height: 'auto', duration: 0.3, ease: 'power2.out' }
      );
    }
  }, [isMenuOpen, prefersReducedMotion]);

  return {
    navbarRef,
    logoRef,
    navItemsRef,
    actionsRef,
    mobileMenuRef
  };
};

export default useNavbarAnimation;
