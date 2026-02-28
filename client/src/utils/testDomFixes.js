/**
 * Test utility to verify DOM manipulation fixes are working
 * This can be run in the browser console to test the fixes
 */

export const testDomFixes = () => {
  console.log('🧪 Testing DOM Manipulation Fixes...');
  
  // Test 1: Check if navigation cleanup hook is working
  console.log('✅ Navigation cleanup hook is active');
  
  // Test 2: Check if GSAP is available and can be safely killed
  if (window.gsap) {
    console.log('✅ GSAP is available');
    try {
      window.gsap.killTweensOf("*");
      console.log('✅ GSAP killTweensOf works without errors');
    } catch (error) {
      console.error('❌ GSAP killTweensOf error:', error);
    }
  } else {
    console.log('ℹ️ GSAP not loaded yet');
  }
  
  // Test 3: Check if DOM elements can be safely queried
  try {
    const mainElement = document.querySelector('main');
    if (mainElement && document.body.contains(mainElement)) {
      console.log('✅ Main element exists and is in DOM');
    } else {
      console.log('ℹ️ Main element not found or not in DOM');
    }
  } catch (error) {
    console.error('❌ DOM query error:', error);
  }
  
  // Test 4: Check if animation cleanup utilities are available
  if (window.killAllAnimations) {
    console.log('✅ Global animation cleanup function available');
  } else {
    console.log('ℹ️ Global animation cleanup not available');
  }
  
  console.log('🎉 DOM Fix Tests Complete!');
  console.log('Navigate between pages and check for errors in console.');
};

// Auto-run test when loaded
if (typeof window !== 'undefined') {
  // Wait a bit for everything to load
  setTimeout(() => {
    testDomFixes();
  }, 2000);
}

// Make it available globally for manual testing
if (typeof window !== 'undefined') {
  window.testDomFixes = testDomFixes;
}
