import React, { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useReducedMotionPreference } from '../../animations/motionPreferences';
import useAnimationSafety from '../../hooks/useAnimationSafety';

const ElementCard = ({ element, categoryClass, onClick }) => {
  const { t } = useTranslation();
  const [showTooltip, setShowTooltip] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const cardRef = useRef(null);
  const tooltipRef = useRef(null);
  const prefersReducedMotion = useReducedMotionPreference();
  const { safeAnimate } = useAnimationSafety();

  // Handle mouse enter with simplified animation
  const handleMouseEnter = () => {
    setShowTooltip(true);

    // Skip animations if user prefers reduced motion
    if (prefersReducedMotion) return;

    // Simplified animation for better performance with safety system
    if (cardRef.current) {
      safeAnimate(cardRef.current, {
        scale: 1.05,
        y: -2,
        boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
        duration: 0.2
      });
    }
  };

  // Handle mouse leave with simplified animation
  const handleMouseLeave = () => {
    if (!isFocused) {
      setShowTooltip(false);
    }

    // Skip animations if user prefers reduced motion
    if (prefersReducedMotion) return;

    // Direct animation for better performance with safety system
    if (cardRef.current) {
      safeAnimate(cardRef.current, {
        scale: 1,
        y: 0,
        boxShadow: 'none',
        duration: 0.2
      });
    }
  };

  // Handle keyboard focus with simplified animation
  const handleFocus = () => {
    setIsFocused(true);
    setShowTooltip(true);

    // Skip animations if user prefers reduced motion
    if (prefersReducedMotion) return;

    // Direct animation for better performance with safety system
    if (cardRef.current) {
      safeAnimate(cardRef.current, {
        scale: 1.05,
        y: -2,
        boxShadow: '0 0 0 2px rgba(59, 130, 246, 0.5)',
        duration: 0.2
      });
    }
  };

  // Handle blur (focus lost) with simplified animation
  const handleBlur = () => {
    setIsFocused(false);
    setShowTooltip(false);

    // Skip animations if user prefers reduced motion
    if (prefersReducedMotion) return;

    // Direct animation for better performance with safety system
    if (cardRef.current) {
      safeAnimate(cardRef.current, {
        scale: 1,
        y: 0,
        boxShadow: 'none',
        duration: 0.2
      });
    }
  };

  // Handle keyboard interaction
  const handleKeyDown = (e) => {
    // Trigger click on Enter or Space
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onClick();
    }
  };

  // Format atomic mass to show only 1 decimal place if needed
  const formatAtomicMass = (mass) => {
    if (typeof mass !== 'number') return mass;

    // Format to 1 decimal place maximum for display
    if (mass % 1 !== 0) {
      return mass.toFixed(1).replace(/\.?0+$/, '');
    }

    return mass;
  };

  // Animation cleanup is handled automatically by the useAnimationSafety hook

  return (
    <div
      ref={cardRef}
      className={`element-card ${categoryClass} cursor-pointer relative ${isFocused ? 'ring-2 ring-blue-500' : ''}`}
      style={{ opacity: 0.9, transition: 'opacity 0.2s, transform 0.2s' }}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onFocus={handleFocus}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
      tabIndex="0"
      role="button"
      aria-label={`${element.name}, atomic number ${element.number}, ${element.category}`}
    >
      <div className="text-[10px] text-left font-semibold">{element.number}</div>
      <div className="text-base font-bold text-center">{element.symbol}</div>
      <div className="text-[7px] text-center overflow-hidden whitespace-nowrap">{element.name.length > 10 ? element.name.substring(0, 10) : element.name}</div>

      {/* Tooltip */}
      {showTooltip && (
        <div
          ref={tooltipRef}
          className="fixed z-20 w-48 bg-white dark:bg-gray-800 shadow-lg rounded-md p-3 text-sm"
          style={{
            top: cardRef.current ? cardRef.current.getBoundingClientRect().top - 10 + 'px' : '0',
            left: cardRef.current ? cardRef.current.getBoundingClientRect().right + 10 + 'px' : '0'
          }}
          role="tooltip"
          aria-hidden={!showTooltip}
        >
          <div className="font-bold text-lg">{element.name} ({element.symbol})</div>
          <div className="grid grid-cols-2 gap-1 mt-2">
            <div className="text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.atomicNumber')}:</div>
            <div>{element.number}</div>

            <div className="text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.atomicMass')}:</div>
            <div>{formatAtomicMass(element.atomic_mass)}</div>

            <div className="text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.category')}:</div>
            <div>{element.category}</div>

            <div className="text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.phase')}:</div>
            <div>{element.phase || t('common.unknown')}</div>
          </div>
          <div className="text-xs text-blue-500 mt-2">{t('common.clickForMore')}</div>
        </div>
      )}
    </div>
  );
};

export default ElementCard;
