import React, { useState, useEffect, useRef, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ElementContext } from '../../context/ElementContext';
import { modalOpenAnimation, modalCloseAnimation } from '../../animations/transitions';
import { useReducedMotionPreference } from '../../animations/motionPreferences';
import { useFocusTrap, useAnnounce } from '../../hooks/useA11y';

const ElementDetails = ({ element, onClose, onCompare }) => {
  const { t } = useTranslation();
  const modalRef = useRef(null);
  const contentRef = useRef(null);

  // Debug log to check if element data is available
  console.log("ElementDetails rendering with element:", element);

  // Initialize all hooks unconditionally (React's rules of hooks)
  const [activeTab, setActiveTab] = useState('overview');
  const [tooltipVisible, setTooltipVisible] = useState({});
  const [copied, setCopied] = useState(false);
  const prefersReducedMotion = useReducedMotionPreference();
  const announce = useAnnounce();

  // Get context values - must be called unconditionally
  const {
    addToFavorites,
    removeFromFavorites,
    isElementFavorite,
    addToCompare,
    addToRecentlyViewed
  } = useContext(ElementContext);

  // Define handleClose function before using it in hooks
  const handleClose = () => {
    console.log("Closing modal, refs:", {
      modalRef: modalRef.current,
      contentRef: contentRef.current
    });

    // Announce to screen readers
    announce(t('periodicTable.accessibility.modalClosed'), 'polite');

    // Simply call onClose without any DOM manipulation
    // This is the safest approach to avoid React DOM manipulation errors
    if (typeof onClose === 'function') {
      // Kill any GSAP animations that might be running
      gsap.killTweensOf("*");

      // Use setTimeout to ensure we're outside of any React rendering cycle
      setTimeout(() => {
        onClose();
      }, 0);
    }
  };

  // Use focus trap for modal - must be called before any conditional returns
  const focusTrapRef = useFocusTrap(true, handleClose);

  // First useEffect - for element modal animations and setup
  useEffect(() => {
    let animations = [];

    // Only run animations and setup if element exists
    if (element && element.name) {
      // Skip complex animations if user prefers reduced motion
      if (!prefersReducedMotion) {
        // Use our modal animation utility
        modalOpenAnimation(modalRef, contentRef);

        // Animate header elements - store animation references
        const headerAnim = gsap.fromTo(
          ".element-symbol",
          { y: -20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.4, stagger: 0.1, delay: 0.3 }
        );
        animations.push(headerAnim);

        // Animate tabs
        const tabsAnim = gsap.fromTo(
          "button[role='tab']",
          { y: 20, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.3, stagger: 0.05, delay: 0.4 }
        );
        animations.push(tabsAnim);

        // Animate initial tab content
        const contentAnim = gsap.fromTo(
          `.tab-content-${activeTab}`,
          { opacity: 0, y: 20 },
          { opacity: 1, y: 0, duration: 0.4, delay: 0.5 }
        );
        animations.push(contentAnim);
      }

      // Prevent body scrolling
      document.body.style.overflow = 'hidden';

      // Add to recently viewed
      addToRecentlyViewed(element);

      // Announce to screen readers
      announce(t('periodicTable.accessibility.modalOpened'), 'assertive');
    }

    return () => {
      // Clean up animations
      animations.forEach(anim => {
        if (anim && anim.kill) {
          anim.kill();
        }
      });

      // Kill any remaining animations targeting these elements
      try {
        gsap.killTweensOf(".element-symbol");
        gsap.killTweensOf("button[role='tab']");
        gsap.killTweensOf(`.tab-content-${activeTab}`);
      } catch (error) {
        console.warn('Animation cleanup error:', error);
      }

      document.body.style.overflow = 'auto';
    };
  }, [element, addToRecentlyViewed, activeTab, prefersReducedMotion, announce, t, modalRef, contentRef]);

  // Reset copied state after 2 seconds
  useEffect(() => {
    if (copied) {
      const timer = setTimeout(() => {
        setCopied(false);
      }, 2000);

      return () => clearTimeout(timer);
    }
  }, [copied]);

  // If no element is provided, render a fallback after all hooks are called
  if (!element || !element.name) {
    console.error("ElementDetails: No valid element data provided");
    return null;
  }



  const handleTabChange = (tab) => {
    if (tab === activeTab) return;

    // Set the active tab
    setActiveTab(tab);

    // Skip animations if user prefers reduced motion
    if (!prefersReducedMotion) {
      // Kill any existing animations for tab content
      try {
        gsap.killTweensOf(`.tab-content-${activeTab}`);
        gsap.killTweensOf(`.tab-content-${tab}`);
        gsap.killTweensOf(`.tab-indicator-${tab}`);
        gsap.killTweensOf(`.tab-content-${tab} h3`);
      } catch (error) {
        console.warn('Tab animation cleanup error:', error);
      }

      // Animate tab content change
      gsap.fromTo(
        `.tab-content-${tab}`,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.4 }
      );

      // Animate tab indicator
      gsap.fromTo(
        `.tab-indicator-${tab}`,
        { width: 0 },
        { width: "100%", duration: 0.3 }
      );

      // Add a subtle pulse animation to key elements in the new tab
      gsap.fromTo(
        `.tab-content-${tab} h3`,
        { scale: 0.95 },
        { scale: 1, duration: 0.4, stagger: 0.1, ease: "back.out(1.7)" }
      );
    }

    // Announce tab change to screen readers
    announce(`${t(`periodicTable.elementDetails.tabs.${tab}`)} tab selected`, 'polite');
  };

  // Get category class for styling
  const getCategoryClass = (category) => {
    if (!category) return 'bg-gray-100 dark:bg-gray-700';

    const categoryMap = {
      'alkali metal': 'alkali-metal',
      'alkaline earth metal': 'alkaline-earth-metal',
      'transition metal': 'transition-metal',
      'post-transition metal': 'post-transition-metal',
      'metalloid': 'metalloid',
      'polyatomic nonmetal': 'nonmetal',
      'diatomic nonmetal': 'nonmetal',
      'noble gas': 'noble-gas',
      'lanthanide': 'lanthanide',
      'actinide': 'actinide',
      'halogen': 'halogen'
    };

    return categoryMap[category.toLowerCase()] || 'bg-gray-100 dark:bg-gray-700';
  };

  // Format atomic mass to show only 4 decimal places if needed
  const formatAtomicMass = (mass) => {
    if (typeof mass !== 'number') return mass;

    // If the number has more than 4 decimal places, format it
    if (mass % 1 !== 0) {
      return mass.toFixed(4).replace(/\.?0+$/, '');
    }

    return mass;
  };

  // Render electron shells visualization
  const renderElectronShells = () => {
    if (!element.shells || element.shells.length === 0) return null;

    // Calculate scale factor based on screen size and number of shells
    const getScaleFactor = () => {
      const isMobile = window.innerWidth < 640;
      const baseScale = isMobile ? 0.8 : 1;

      // Reduce scale for elements with many shells
      if (element.shells.length > 6) return baseScale * 0.7;
      if (element.shells.length > 5) return baseScale * 0.8;
      if (element.shells.length > 4) return baseScale * 0.9;

      return baseScale;
    };

    const scaleFactor = getScaleFactor();
    const centerPoint = 100;

    return (
      <div className="electron-shells flex justify-center my-4">
        <div className="relative">
          {/* Orbital shells */}
          {element.shells.map((electrons, index) => (
            <div
              key={`shell-${index}`}
              className="absolute rounded-full border-2 border-gray-300 dark:border-gray-600 orbital-shell"
              style={{
                width: `${(index + 1) * 50 * scaleFactor}px`,
                height: `${(index + 1) * 50 * scaleFactor}px`,
                top: `${-((index + 1) * 25 * scaleFactor) + centerPoint}px`,
                left: `${-((index + 1) * 25 * scaleFactor) + centerPoint}px`,
                animationDelay: `${index * 0.2}s`,
                opacity: 0.7
              }}
            >
              {/* Shell label */}
              <div
                className="absolute -top-3 sm:-top-4 left-1/2 transform -translate-x-1/2 text-[10px] sm:text-xs font-semibold bg-white dark:bg-gray-800 px-1 rounded"
              >
                {index === 0 ? 'K' : index === 1 ? 'L' : index === 2 ? 'M' : index === 3 ? 'N' : index === 4 ? 'O' : index === 5 ? 'P' : 'Q'}
              </div>

              {/* Electrons */}
              {Array.from({ length: electrons }).map((_, electronIndex) => {
                const angle = (electronIndex * (360 / electrons) + (index * 15)) * (Math.PI / 180);
                const radius = (index + 1) * 25 * scaleFactor;
                const x = radius * Math.cos(angle) + centerPoint;
                const y = radius * Math.sin(angle) + centerPoint;
                const electronSize = scaleFactor < 0.9 ? 2 : 3;

                return (
                  <div
                    key={`electron-${index}-${electronIndex}`}
                    className="absolute bg-blue-500 dark:bg-blue-400 rounded-full electron"
                    style={{
                      width: `${electronSize}px`,
                      height: `${electronSize}px`,
                      top: `${y - (electronSize/2)}px`,
                      left: `${x - (electronSize/2)}px`,
                      animationDelay: `${(electronIndex * 0.1) + (index * 0.2)}s`,
                      boxShadow: `0 0 ${electronSize * 2}px rgba(59, 130, 246, 0.8)`
                    }}
                  />
                );
              })}
            </div>
          ))}

          {/* Nucleus */}
          <div
            className={`rounded-full ${getCategoryClass(element.category)} flex items-center justify-center z-20 absolute nucleus-glow`}
            style={{
              width: `${10 * scaleFactor}px`,
              height: `${10 * scaleFactor}px`,
              top: `${centerPoint - (5 * scaleFactor)}px`,
              left: `${centerPoint - (5 * scaleFactor)}px`
            }}
          >
            <span className={`text-[8px] sm:text-xs font-bold ${scaleFactor < 0.8 ? 'opacity-0 sm:opacity-100' : ''}`}>{element.symbol}</span>
          </div>
        </div>
      </div>
    );
  };

  // Get phase indicator color
  const getPhaseColor = (phase) => {
    if (!phase) return 'bg-gray-400';

    const phaseMap = {
      'Gas': 'bg-blue-400 dark:bg-blue-600',
      'Liquid': 'bg-indigo-400 dark:bg-indigo-600',
      'Solid': 'bg-purple-400 dark:bg-purple-600'
    };

    return phaseMap[phase] || 'bg-gray-400 dark:bg-gray-600';
  };

  // Toggle favorite status
  const toggleFavorite = () => {
    if (isElementFavorite(element.number)) {
      removeFromFavorites(element.number);
      announce(t('periodicTable.accessibility.favoriteRemoved', { name: element.name }), 'polite');
    } else {
      addToFavorites(element);
      announce(t('periodicTable.accessibility.favoriteAdded', { name: element.name }), 'polite');
    }
  };

  // Add to compare list
  const handleAddToCompare = () => {
    const added = addToCompare(element);
    if (added) {
      announce(t('periodicTable.accessibility.compareAdded', { name: element.name }), 'polite');
      if (onCompare) {
        onCompare();
      }
    }
  };

  // Copy element data to clipboard
  const copyElementData = () => {
    const data = `
Element: ${element.name} (${element.symbol})
Atomic Number: ${element.number}
Atomic Mass: ${formatAtomicMass(element.atomic_mass)}
Category: ${element.category}
Phase: ${element.phase || 'Unknown'}
${element.electron_configuration ? `Electron Configuration: ${element.electron_configuration}` : ''}
${element.discovered_by ? `Discovered by: ${element.discovered_by}` : ''}
    `.trim();

    navigator.clipboard.writeText(data).then(() => {
      setCopied(true);
      announce(t('common.copied'), 'polite');
    }).catch(() => {
      announce(t('common.error'), 'assertive');
    });
  };

  // Show tooltip
  const showTooltip = (id) => {
    setTooltipVisible(prev => ({ ...prev, [id]: true }));
  };

  // Hide tooltip
  const hideTooltip = (id) => {
    setTooltipVisible(prev => ({ ...prev, [id]: false }));
  };

  // Render tooltip - using React Portal for better DOM management
  const renderTooltip = (id, content) => {
    if (!tooltipVisible[id]) return null;

    // Use a more stable approach for tooltips
    return (
      <div
        className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 px-3 py-2 bg-gray-900 text-white text-xs rounded shadow-lg z-50 w-48 text-center"
        key={`tooltip-${id}`}
      >
        {content}
        <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-gray-900"></div>
      </div>
    );
  };

  return (
    <div
      ref={(el) => {
        focusTrapRef.current = el;
        contentRef.current = el;
        modalRef.current = el;
      }}
    >
      <div className="p-3 sm:p-4 md:p-6">
        {/* Header with element symbol and close button */}
        <div className="flex flex-col sm:flex-row justify-between items-start">
            {/* Close button for mobile - top right */}
            <button
              onClick={handleClose}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors sm:hidden focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full p-1"
              aria-label={t('accessibility.closeModal')}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>

            {/* Element info section */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start w-full sm:w-auto">
              <div className={`${getCategoryClass(element.category)} p-4 sm:p-6 rounded-lg mb-3 sm:mb-0 sm:mr-4 shadow-lg transform transition-transform hover:scale-105 element-symbol`}>
                <div className="text-xs">{element.number}</div>
                <div className="text-3xl sm:text-4xl font-bold">{element.symbol}</div>
                <div className="text-xs">{formatAtomicMass(element.atomic_mass)}</div>
              </div>

              <div className="text-center sm:text-left">
                <div className="flex items-center justify-center sm:justify-start">
                  <h2 id="element-details-title" className="text-2xl sm:text-3xl font-bold element-symbol">{element.name}</h2>
                  <span className={`phase-indicator ${getPhaseColor(element.phase)} ml-3`} title={`Phase: ${element.phase || 'Unknown'}`}></span>
                </div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">{element.category}</p>
                <div className="flex flex-wrap justify-center sm:justify-start text-sm text-gray-500 dark:text-gray-400">
                  <span className="mr-3">
                    <span className="font-semibold">Period:</span> {element.period}
                  </span>
                  {element.group && (
                    <span>
                      <span className="font-semibold">Group:</span> {element.group}
                    </span>
                  )}
                </div>

                {/* Interactive buttons */}
                <div className="flex mt-3 space-x-2 justify-center sm:justify-start">
                  <div className="relative">
                    <button
                      onClick={toggleFavorite}
                      onMouseEnter={() => showTooltip('favorite')}
                      onMouseLeave={() => hideTooltip('favorite')}
                      className={`p-2 rounded-full transition-colors ${
                        isElementFavorite(element.number)
                          ? 'bg-yellow-100 text-yellow-600 dark:bg-yellow-900 dark:text-yellow-300'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                      aria-label={isElementFavorite(element.number) ? 'Remove from favorites' : 'Add to favorites'}
                    >
                      <svg className="w-5 h-5" fill={isElementFavorite(element.number) ? 'currentColor' : 'none'} stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z"></path>
                      </svg>
                    </button>
                    {renderTooltip('favorite', isElementFavorite(element.number) ? 'Remove from favorites' : 'Add to favorites')}
                  </div>

                  <div className="relative">
                    <button
                      onClick={handleAddToCompare}
                      onMouseEnter={() => showTooltip('compare')}
                      onMouseLeave={() => hideTooltip('compare')}
                      className="p-2 bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 rounded-full hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                      aria-label="Add to comparison"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path>
                      </svg>
                    </button>
                    {renderTooltip('compare', 'Add to comparison')}
                  </div>

                  <div className="relative">
                    <button
                      onClick={copyElementData}
                      onMouseEnter={() => showTooltip('copy')}
                      onMouseLeave={() => hideTooltip('copy')}
                      className={`p-2 rounded-full transition-colors ${
                        copied
                          ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-300'
                          : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                      }`}
                      aria-label="Copy element data"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m2 4H10m0 0l3-3m-3 3l3 3"></path>
                      </svg>
                    </button>
                    {renderTooltip('copy', copied ? 'Copied!' : 'Copy element data')}
                  </div>
                </div>
              </div>
            </div>

            {/* Right side content */}
            <div className="hidden sm:flex flex-col items-end">
              {/* Close button for desktop */}
              <button
                onClick={handleClose}
                className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full p-1"
                aria-label={t('accessibility.closeModal')}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </button>

              {/* Periodic table position indicator */}
              {element.xpos && element.ypos && (
                <div className="mt-4 bg-gray-100 dark:bg-gray-700 p-2 rounded-lg shadow-sm">
                  <div className="text-xs text-center mb-1 font-medium">Position in Table</div>
                  <div className="grid grid-cols-5 gap-1 w-20 h-20">
                    {Array.from({ length: 25 }).map((_, index) => {
                      const x = index % 5 + 1;
                      const y = Math.floor(index / 5) + 1;
                      const isElement = x === (element.xpos > 18 ? element.wxpos : element.xpos) % 5 &&
                                        y === (element.ypos > 7 ? element.wypos : element.ypos) % 5;

                      return (
                        <div
                          key={`pos-${index}`}
                          className={`w-full h-full rounded-sm ${
                            isElement
                              ? getCategoryClass(element.category) + ' shadow-sm'
                              : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Mobile position indicator */}
            <div className="flex sm:hidden justify-center w-full mt-3">
              {element.xpos && element.ypos && (
                <div className="bg-gray-100 dark:bg-gray-700 p-2 rounded-lg shadow-sm">
                  <div className="text-xs text-center mb-1 font-medium">Position in Table</div>
                  <div className="grid grid-cols-5 gap-1 w-20 h-20">
                    {Array.from({ length: 25 }).map((_, index) => {
                      const x = index % 5 + 1;
                      const y = Math.floor(index / 5) + 1;
                      const isElement = x === (element.xpos > 18 ? element.wxpos : element.xpos) % 5 &&
                                        y === (element.ypos > 7 ? element.wypos : element.ypos) % 5;

                      return (
                        <div
                          key={`pos-${index}`}
                          className={`w-full h-full rounded-sm ${
                            isElement
                              ? getCategoryClass(element.category) + ' shadow-sm'
                              : 'bg-gray-200 dark:bg-gray-600'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

        {/* Tabs navigation */}
        <div className="mt-6 border-b border-gray-200 dark:border-gray-700 overflow-x-auto">
          <nav className="flex space-x-1 sm:space-x-2 min-w-max" role="tablist" aria-label="Element details tabs">
            <button
              onClick={() => handleTabChange('overview')}
              className={`py-2 px-3 sm:py-3 sm:px-5 font-medium text-xs sm:text-sm rounded-t-lg transition-all duration-200 flex items-center relative ${
                activeTab === 'overview'
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
              aria-selected={activeTab === 'overview'}
              role="tab"
              id="tab-overview"
              aria-controls="panel-overview"
            >
              <svg className="w-4 h-4 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span className="whitespace-nowrap">Overview</span>
              <div
                className={`tab-indicator-overview absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all ${
                  activeTab === 'overview' ? 'w-full' : 'w-0'
                }`}
              ></div>
            </button>
            <button
              onClick={() => handleTabChange('properties')}
              className={`py-2 px-3 sm:py-3 sm:px-5 font-medium text-xs sm:text-sm rounded-t-lg transition-all duration-200 flex items-center relative ${
                activeTab === 'properties'
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
              aria-selected={activeTab === 'properties'}
              role="tab"
            >
              <svg className="w-4 h-4 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"></path>
              </svg>
              <span className="whitespace-nowrap">Properties</span>
              <div
                className={`tab-indicator-properties absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all ${
                  activeTab === 'properties' ? 'w-full' : 'w-0'
                }`}
              ></div>
            </button>
            <button
              onClick={() => handleTabChange('structure')}
              className={`py-2 px-3 sm:py-3 sm:px-5 font-medium text-xs sm:text-sm rounded-t-lg transition-all duration-200 flex items-center relative ${
                activeTab === 'structure'
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
              aria-selected={activeTab === 'structure'}
              role="tab"
            >
              <svg className="w-4 h-4 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z"></path>
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M20.488 9H15V3.512A9.025 9.025 0 0120.488 9z"></path>
              </svg>
              <span className="whitespace-nowrap">Structure</span>
              <div
                className={`tab-indicator-structure absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all ${
                  activeTab === 'structure' ? 'w-full' : 'w-0'
                }`}
              ></div>
            </button>
            <button
              onClick={() => handleTabChange('history')}
              className={`py-2 px-3 sm:py-3 sm:px-5 font-medium text-xs sm:text-sm rounded-t-lg transition-all duration-200 flex items-center relative ${
                activeTab === 'history'
                  ? 'bg-blue-50 dark:bg-blue-900/30 text-blue-700 dark:text-blue-300 shadow-sm'
                  : 'text-gray-600 dark:text-gray-400 hover:text-gray-800 dark:hover:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
              aria-selected={activeTab === 'history'}
              role="tab"
            >
              <svg className="w-4 h-4 mr-1 sm:mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path>
              </svg>
              <span className="whitespace-nowrap">History</span>
              <div
                className={`tab-indicator-history absolute bottom-0 left-0 h-0.5 bg-blue-500 transition-all ${
                  activeTab === 'history' ? 'w-full' : 'w-0'
                }`}
              ></div>
            </button>
          </nav>
        </div>

        {/* Tab content */}
        <div className="mt-6 px-4" style={{ minHeight: '300px', opacity: 1, visibility: 'visible' }}>
          {/* Overview Tab */}
          <div
            className={`tab-content-overview ${activeTab === 'overview' ? 'block' : 'hidden'}`}
            style={{ opacity: 1, visibility: 'visible' }}
            role="tabpanel"
            id="panel-overview"
            aria-labelledby="tab-overview"
          >
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 sm:gap-6">
              <div className="md:col-span-2">
                {element.summary && (
                  <div className="bg-blue-50 dark:bg-blue-900/20 p-3 sm:p-4 rounded-lg shadow-sm mb-4 sm:mb-6 border-l-4 border-blue-500">
                    <h3 className="text-lg sm:text-xl font-semibold mb-2">Summary</h3>
                    <p className="text-sm sm:text-base text-gray-800 dark:text-gray-200">{element.summary}</p>
                  </div>
                )}

                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 sm:p-4 shadow-sm">
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">{t('periodicTable.elementDetails.basicProperties')}</h3>
                  <div className="overflow-hidden rounded-md shadow-sm">
                    <div className="overflow-x-auto">
                      <table className="w-full">
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          <tr className="bg-white dark:bg-gray-700">
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.atomicNumber')}</td>
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm font-medium">{element.number}</td>
                          </tr>
                          <tr className="bg-gray-50 dark:bg-gray-800">
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.atomicMass')}</td>
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm font-medium">{formatAtomicMass(element.atomic_mass)}</td>
                          </tr>
                          <tr className="bg-white dark:bg-gray-700">
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.category')}</td>
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm font-medium">{element.category}</td>
                          </tr>
                          <tr className="bg-gray-50 dark:bg-gray-800">
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.group')}</td>
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm font-medium">{element.group || '-'}</td>
                          </tr>
                          <tr className="bg-white dark:bg-gray-700">
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.period')}</td>
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm font-medium">{element.period}</td>
                          </tr>
                          <tr className="bg-gray-50 dark:bg-gray-800">
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.phase')}</td>
                            <td className="py-2 sm:py-3 px-2 sm:px-4 text-sm font-medium">
                              <span className={`phase-indicator ${getPhaseColor(element.phase)}`}></span>
                              {element.phase || '-'}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              </div>

              <div>
                {element.image && element.image.url && (
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 sm:p-4 shadow-sm">
                    <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">{t('periodicTable.elementDetails.image')}</h3>
                    <div className="flex justify-center">
                      <figure className="max-w-full">
                        <img
                          src={element.image.url}
                          alt={element.name}
                          className="rounded-lg shadow-md max-h-48 sm:max-h-64 object-contain mx-auto"
                          loading="lazy"
                        />
                        {element.image.title && (
                          <figcaption className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mt-2 text-center">
                            {element.image.title}
                          </figcaption>
                        )}
                      </figure>
                    </div>
                  </div>
                )}

                {element.spectral_img && (
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 sm:p-4 shadow-sm mt-4 sm:mt-6">
                    <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Spectral Lines</h3>
                    <div className="flex justify-center">
                      <a
                        href={element.spectral_img}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="block"
                      >
                        <div className="bg-gradient-to-r from-violet-500 via-blue-500 to-red-500 h-8 sm:h-12 rounded-lg shadow-md"></div>
                        <p className="text-xs sm:text-sm text-center mt-2 text-blue-600 dark:text-blue-400">View spectral image</p>
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Properties Tab */}
          <div
            className={`tab-content-properties ${activeTab === 'properties' ? 'block' : 'hidden'}`}
            style={{ opacity: 1, visibility: 'visible' }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-xl font-semibold mb-3">{t('periodicTable.elementDetails.physicalProperties')}</h3>
                <table className="w-full">
                  <tbody>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.phase')}</td>
                      <td className="py-2">{element.phase}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.appearance')}</td>
                      <td className="py-2">{element.appearance || '-'}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.density')}</td>
                      <td className="py-2">{element.density ? `${element.density} g/cm³` : '-'}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.meltingPoint')}</td>
                      <td className="py-2">{element.melt ? `${element.melt} K` : '-'}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.boilingPoint')}</td>
                      <td className="py-2">{element.boil ? `${element.boil} K` : '-'}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.molarHeat')}</td>
                      <td className="py-2">{element.molar_heat ? `${element.molar_heat} J/(mol·K)` : '-'}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div>
                <h3 className="text-xl font-semibold mb-3">{t('periodicTable.elementDetails.atomicProperties')}</h3>
                <table className="w-full">
                  <tbody>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.block')}</td>
                      <td className="py-2">{element.block}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.electronConfiguration')}</td>
                      <td className="py-2">{element.electron_configuration}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.electronegativity')}</td>
                      <td className="py-2">{element.electronegativity_pauling || '-'}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.electronAffinity')}</td>
                      <td className="py-2">{element.electron_affinity ? `${element.electron_affinity} kJ/mol` : '-'}</td>
                    </tr>
                    <tr className="border-b dark:border-gray-700">
                      <td className="py-2 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.ionizationEnergy')}</td>
                      <td className="py-2">
                        {element.ionization_energies && element.ionization_energies.length > 0
                          ? `${element.ionization_energies[0]} kJ/mol`
                          : '-'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Structure Tab */}
          <div
            className={`tab-content-structure ${activeTab === 'structure' ? 'block' : 'hidden'}`}
            style={{ opacity: 1, visibility: 'visible' }}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
              <div>
                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 sm:p-4 shadow-sm mb-4 sm:mb-6">
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Electron Configuration</h3>
                  <div className="bg-white dark:bg-gray-700 p-2 sm:p-3 rounded-md shadow-inner mb-3 sm:mb-4 overflow-x-auto">
                    <p className="mb-2 font-mono text-xs sm:text-sm whitespace-nowrap">
                      {element.electron_configuration}
                    </p>
                    {element.electron_configuration_semantic && (
                      <p className="font-mono text-xs sm:text-sm text-gray-600 dark:text-gray-400 whitespace-nowrap">
                        {element.electron_configuration_semantic}
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 sm:p-4 shadow-sm">
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Shell Information</h3>
                  {element.shells && element.shells.length > 0 ? (
                    <div>
                      <div className="mb-3 sm:mb-4">
                        <h4 className="text-sm sm:text-base font-medium mb-2">Electrons per shell:</h4>
                        <div className="flex flex-wrap gap-1 sm:gap-2">
                          {element.shells.map((electrons, index) => (
                            <div
                              key={`shell-info-${index}`}
                              className="bg-white dark:bg-gray-700 px-2 sm:px-3 py-1 sm:py-2 rounded-md shadow-sm text-xs sm:text-sm"
                            >
                              <span className="font-semibold mr-1">
                                {index === 0 ? 'K' : index === 1 ? 'L' : index === 2 ? 'M' : index === 3 ? 'N' : index === 4 ? 'O' : index === 5 ? 'P' : 'Q'}:
                              </span>
                              {electrons}
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <p className="text-sm sm:text-base">No electron shell data available.</p>
                  )}
                </div>
              </div>

              <div>
                <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-lg p-3 sm:p-4 shadow-md mb-4 sm:mb-6">
                  <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3 text-white">Electron Shell Model</h3>
                  {element.shells && element.shells.length > 0 ? (
                    <div className="h-[200px] sm:h-[250px] flex items-center justify-center">
                      {renderElectronShells()}
                    </div>
                  ) : (
                    <p className="text-white text-sm sm:text-base">No electron shell data available.</p>
                  )}
                </div>

                {element.bohr_model_image && (
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3 sm:p-4 shadow-sm">
                    <h3 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3">Bohr Model</h3>
                    <div className="flex justify-center">
                      <img
                        src={element.bohr_model_image}
                        alt={`Bohr model of ${element.name}`}
                        className="rounded-lg shadow-md max-h-48 sm:max-h-64 object-contain"
                        loading="lazy"
                      />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* History Tab */}
          <div
            className={`tab-content-history ${activeTab === 'history' ? 'block' : 'hidden'}`}
            style={{ opacity: 1, visibility: 'visible' }}>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <h3 className="text-xl font-semibold mb-3">{t('periodicTable.elementDetails.history')}</h3>
                    <div className="overflow-hidden rounded-md shadow-sm">
                      <table className="w-full">
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                          <tr className="bg-white dark:bg-gray-700">
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.discoveredBy')}</td>
                            <td className="py-3 px-4 font-medium">{element.discovered_by || '-'}</td>
                          </tr>
                          <tr className="bg-gray-50 dark:bg-gray-800">
                            <td className="py-3 px-4 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.namedBy')}</td>
                            <td className="py-3 px-4 font-medium">{element.named_by || '-'}</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  {element.source && (
                    <div className="mt-6 bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg shadow-sm">
                      <h3 className="text-lg font-semibold mb-2">Additional Resources</h3>
                      <a
                        href={element.source}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center p-3 bg-white dark:bg-gray-700 rounded-md shadow-sm hover:shadow-md transition-shadow"
                      >
                        <svg className="w-5 h-5 mr-2 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14"></path>
                        </svg>
                        <span className="text-blue-600 dark:text-blue-400">{t('periodicTable.elementDetails.source')}</span>
                      </a>
                    </div>
                  )}
                </div>

                <div>
                  {element.summary && (
                    <div className="bg-gradient-to-r from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20 p-5 rounded-lg shadow-sm border-l-4 border-amber-400">
                      <h3 className="text-xl font-semibold mb-3 text-amber-800 dark:text-amber-300">Historical Summary</h3>
                      <p className="text-gray-800 dark:text-gray-200 italic">{element.summary}</p>
                    </div>
                  )}

                  <div className="mt-6 bg-gray-50 dark:bg-gray-800 rounded-lg p-4 shadow-sm">
                    <h3 className="text-xl font-semibold mb-3">Timeline</h3>
                    <div className="relative pl-8 border-l-2 border-gray-300 dark:border-gray-600 py-2">
                      <div className="absolute -left-2 top-0 w-4 h-4 rounded-full bg-blue-500"></div>
                      <div className="mb-4">
                        <div className="text-sm text-gray-500 dark:text-gray-400">Discovery</div>
                        <div className="font-medium">{element.discovered_by || 'Unknown'}</div>
                      </div>

                      {element.named_by && (
                        <>
                          <div className="absolute -left-2 top-16 w-4 h-4 rounded-full bg-green-500"></div>
                          <div className="mb-4">
                            <div className="text-sm text-gray-500 dark:text-gray-400">Naming</div>
                            <div className="font-medium">{element.named_by}</div>
                          </div>
                        </>
                      )}

                      <div className="absolute -left-2 bottom-0 w-4 h-4 rounded-full bg-purple-500"></div>
                      <div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">Modern Classification</div>
                        <div className="font-medium">{element.category}</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ElementDetails;
