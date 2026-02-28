# DOM Safety Guide

This guide explains how to prevent DOM manipulation errors during navigation in React applications.

## Common Issues

### 1. DOM Manipulation Errors During Navigation
- **Problem**: Components try to manipulate DOM elements that no longer exist after navigation
- **Symptoms**: Errors like "Failed to execute 'removeChild' on 'Node'"
- **Cause**: Asynchronous operations (setTimeout, animations) executing after component unmount

### 2. Animation Cleanup Issues
- **Problem**: GSAP animations continue running after component unmount
- **Symptoms**: Console errors about missing DOM elements
- **Cause**: Animations not properly cleaned up in useEffect cleanup functions

## Solutions Implemented

### 1. Safe DOM Utilities (`utils/safeDomUtils.js`)
```javascript
import { safeQuerySelector, safeFocus, safeSetAttribute } from '../utils/safeDomUtils';

// Instead of:
const element = document.querySelector('main');
element.focus();

// Use:
const element = safeQuerySelector('main');
if (element) {
  safeFocus(element);
}
```

### 2. Safe DOM Hook (`hooks/useSafeDom.js`)
```javascript
import useSafeDom from '../hooks/useSafeDom';

const MyComponent = () => {
  const { querySelector, focus, timeoutOperation } = useSafeDom();
  
  const handleClick = () => {
    const element = querySelector('main');
    if (element) {
      focus(element);
      
      timeoutOperation(() => {
        // This will be automatically cleaned up on unmount
        console.log('Safe timeout operation');
      }, 1000);
    }
  };
};
```

### 3. DOM Error Boundary (`components/common/DomErrorBoundary.js`)
Catches and handles DOM manipulation errors gracefully with user-friendly error messages.

### 4. Enhanced Animation Cleanup
- Global animation cleanup system
- Component-level animation safety
- Automatic cleanup on navigation

## Best Practices

### 1. Always Use Safe DOM Operations
```javascript
// ❌ Unsafe
const element = document.querySelector('.my-element');
element.setAttribute('tabindex', '-1');
setTimeout(() => {
  element.removeAttribute('tabindex');
}, 1000);

// ✅ Safe
import { safeQuerySelector, safeSetAttribute, safeTimeoutOperation } from '../utils/safeDomUtils';

const element = safeQuerySelector('.my-element');
if (element) {
  safeSetAttribute(element, 'tabindex', '-1');
  safeTimeoutOperation(() => {
    safeRemoveAttribute(element, 'tabindex');
  }, 1000);
}
```

### 2. Proper useEffect Cleanup
```javascript
// ❌ Unsafe
useEffect(() => {
  const timer = setTimeout(() => {
    document.querySelector('main').focus();
  }, 100);
  
  // Missing cleanup!
}, []);

// ✅ Safe
useEffect(() => {
  const timer = setTimeout(() => {
    const element = safeQuerySelector('main');
    if (element) {
      safeFocus(element);
    }
  }, 100);
  
  return () => clearTimeout(timer);
}, []);
```

### 3. Animation Safety
```javascript
// ❌ Unsafe
useEffect(() => {
  gsap.to('.my-element', { opacity: 1, duration: 1 });
  // Missing cleanup!
}, []);

// ✅ Safe
useEffect(() => {
  const animation = gsap.to('.my-element', { opacity: 1, duration: 1 });
  
  return () => {
    if (animation) {
      animation.kill();
    }
  };
}, []);
```

### 4. Event Listener Safety
```javascript
// ❌ Unsafe
useEffect(() => {
  const handleClick = () => {
    document.querySelector('main').focus();
  };
  
  window.addEventListener('click', handleClick);
  // Missing cleanup!
}, []);

// ✅ Safe
useEffect(() => {
  const handleClick = () => {
    const element = safeQuerySelector('main');
    if (element) {
      safeFocus(element);
    }
  };
  
  window.addEventListener('click', handleClick);
  
  return () => {
    window.removeEventListener('click', handleClick);
  };
}, []);
```

## Error Prevention Checklist

- [ ] Use safe DOM utilities for all DOM operations
- [ ] Add cleanup functions to all useEffect hooks
- [ ] Clean up animations in useEffect cleanup
- [ ] Remove event listeners in useEffect cleanup
- [ ] Clear timeouts and intervals in useEffect cleanup
- [ ] Check element existence before manipulation
- [ ] Use error boundaries for graceful error handling
- [ ] Test navigation between pages thoroughly

## Debugging Tips

1. **Check Browser Console**: Look for DOM manipulation errors
2. **Test Navigation**: Navigate quickly between pages to reproduce issues
3. **Check Network Tab**: Ensure no requests are pending during navigation
4. **Use React DevTools**: Check for memory leaks and unmounted components
5. **Enable Strict Mode**: Helps catch side effects and cleanup issues

## Tools Available

- `safeDomUtils.js` - Safe DOM manipulation utilities
- `useSafeDom.js` - React hook for safe DOM operations
- `DomErrorBoundary.js` - Error boundary for DOM errors
- `globalAnimationCleanup.js` - Global animation cleanup system
- `useAnimationCleanup.js` - Hook for animation cleanup

## When to Use Each Tool

- **safeDomUtils**: For simple DOM operations
- **useSafeDom**: For components with multiple DOM operations
- **DomErrorBoundary**: Wrap around components that do DOM manipulation
- **Animation cleanup**: For any component using GSAP or CSS animations
