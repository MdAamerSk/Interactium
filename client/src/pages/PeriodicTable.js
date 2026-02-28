import React, { useState, useEffect, useRef, useContext } from 'react';
import { useTranslation } from 'react-i18next';
import ElementGrid from '../components/periodic-table/ElementGrid';
import ElementDetailsContent from '../components/periodic-table/ElementDetailsContent';
import ElementCompareContent from '../components/periodic-table/ElementCompareContent';
import SearchBar from '../components/periodic-table/SearchBar';
import FilterBar from '../components/periodic-table/FilterBar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import PortalModal from '../components/common/PortalModal';
import { getElements } from '../api/elementService';
import { ElementContext } from '../context/ElementContext';
import { useReducedMotionPreference } from '../animations/motionPreferences';
import useAnimationSafety from '../hooks/useAnimationSafety';
import { killAllAnimations, safeDomManipulation } from '../utils/safeAnimation';

const PeriodicTable = () => {
  const { t } = useTranslation();
  const { compareElements } = useContext(ElementContext);
  const [elements, setElements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedElement, setSelectedElement] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showCompareModal, setShowCompareModal] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({
    group: '',
    period: '',
    category: '',
    phase: ''
  });

  const pageRef = useRef(null);
  const titleRef = useRef(null);
  const controlsRef = useRef(null);
  const tableRef = useRef(null);
  const prefersReducedMotion = useReducedMotionPreference();
  const { safeAnimate } = useAnimationSafety();

  // Fetch elements data
  useEffect(() => {
    const fetchElements = async () => {
      try {
        console.log('Fetching elements...');
        setLoading(true);
        const data = await getElements();
        console.log('Elements fetched successfully:', data.length);
        setElements(data);
        setError(null);
      } catch (err) {
        console.error('Error fetching elements:', err);
        setError(err.message || 'Failed to fetch elements');
      } finally {
        setLoading(false);
      }
    };

    fetchElements();
  }, []);

  // Simplified animation on component mount
  useEffect(() => {
    if (loading || prefersReducedMotion) return;

    // Simplified animations for better performance with safety system
    if (titleRef.current && controlsRef.current && tableRef.current) {
      safeAnimate([titleRef.current, controlsRef.current, tableRef.current], {
        opacity: 1,
        y: 0,
        duration: 0.5,
        stagger: 0.1,
        ease: 'power2.out'
      });
    }

    // Cleanup is handled automatically by the useAnimationSafety hook
  }, [loading, prefersReducedMotion, safeAnimate]);

  // Show compare modal when elements are added to compare
  useEffect(() => {
    if (compareElements.length > 0) {
      // Add a small button to show the compare modal if it's not already showing
      const compareButton = document.getElementById('compare-button');
      if (!showCompareModal && !compareButton) {
        const button = document.createElement('button');
        button.id = 'compare-button';
        button.className = 'fixed bottom-4 right-4 bg-blue-500 hover:bg-blue-600 text-white rounded-full p-4 shadow-lg z-40 flex items-center justify-center focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2';
        button.setAttribute('aria-label', t('periodicTable.compareElements'));
        button.innerHTML = `<span class="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs" aria-hidden="true">${compareElements.length}</span><svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>`;
        button.onclick = () => setShowCompareModal(true);
        document.body.appendChild(button);

        // Skip animation if user prefers reduced motion
        if (!prefersReducedMotion) {
          // Simplified animation for better performance with safety system
          safeAnimate(button, {
            opacity: 1,
            duration: 0.3
          });
        }
      }
    } else {
      // Remove the compare button if no elements to compare
      const compareButton = document.getElementById('compare-button');
      if (compareButton) {
        if (!prefersReducedMotion) {
          // Simplified animation for better performance with safety system
          safeAnimate(compareButton, {
            opacity: 0,
            duration: 0.2,
            onComplete: () => {
              // Use a safer approach to remove the button
              safeDomManipulation.removeChild(document.body, compareButton);
            }
          });
        } else {
          // Directly remove without animation
          safeDomManipulation.removeChild(document.body, compareButton);
        }
      }
    }

    return () => {
      // Clean up the button on unmount
      // Kill any animations first
      killAllAnimations();

      // Safely remove the button if it exists
      const compareButton = document.getElementById('compare-button');
      safeDomManipulation.removeChild(document.body, compareButton);
    };
  }, [compareElements, showCompareModal, prefersReducedMotion, t, safeAnimate]);

  // Handle element click
  const handleElementClick = (element) => {
    if (element) {
      console.log("Element clicked:", element);

      try {
        // Create a DOM log element for debugging
        const logElement = document.createElement('div');
        logElement.style.position = 'fixed';
        logElement.style.top = '10px';
        logElement.style.left = '10px';
        logElement.style.backgroundColor = 'rgba(0, 0, 255, 0.7)';
        logElement.style.color = 'white';
        logElement.style.padding = '10px';
        logElement.style.borderRadius = '5px';
        logElement.style.zIndex = '9999';
        logElement.textContent = `Clicked: ${element.name} (${element.symbol})`;
        document.body.appendChild(logElement);

        // Make a deep copy of the element to ensure it's not affected by reference issues
        const elementCopy = JSON.parse(JSON.stringify(element));

        // Set the element data and show the modal immediately
        setSelectedElement(elementCopy);
        setShowModal(true);

        // Log the state for debugging
        console.log("Modal should be visible now with element:", elementCopy);

        // Update the log element
        setTimeout(() => {
          logElement.textContent = `Modal opened for: ${element.name} (${element.symbol})`;
          logElement.style.backgroundColor = 'rgba(0, 128, 0, 0.7)';

          // Remove the log element after 5 seconds
          setTimeout(() => {
            safeDomManipulation.removeChild(document.body, logElement);
          }, 5000);
        }, 500);
      } catch (error) {
        console.error("Error in handleElementClick:", error);

        // Create an error log element
        const errorElement = document.createElement('div');
        errorElement.style.position = 'fixed';
        errorElement.style.top = '10px';
        errorElement.style.left = '10px';
        errorElement.style.backgroundColor = 'rgba(255, 0, 0, 0.7)';
        errorElement.style.color = 'white';
        errorElement.style.padding = '10px';
        errorElement.style.borderRadius = '5px';
        errorElement.style.zIndex = '9999';
        errorElement.textContent = `Error: ${error.message}`;
        document.body.appendChild(errorElement);

        // Remove the error element after 5 seconds
        setTimeout(() => {
          safeDomManipulation.removeChild(document.body, errorElement);
        }, 5000);
      }
    }
  };

  // Handle search
  const handleSearch = (term) => {
    setSearchTerm(term);
  };

  // Handle filter change
  const handleFilterChange = (name, value) => {
    setFilters(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Reset filters
  const resetFilters = () => {
    setFilters({
      group: '',
      period: '',
      category: '',
      phase: ''
    });
    setSearchTerm('');
  };

  // Filter elements based on search term and filters
  const filteredElements = elements.filter(element => {
    // Search filter
    const searchMatch =
      searchTerm === '' ||
      element.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      element.symbol.toLowerCase().includes(searchTerm.toLowerCase()) ||
      element.number.toString().includes(searchTerm);

    // Category filter
    const categoryMatch =
      filters.category === '' ||
      element.category.toLowerCase() === filters.category.toLowerCase();

    // Phase filter
    const phaseMatch =
      filters.phase === '' ||
      (element.phase && element.phase.toLowerCase() === filters.phase.toLowerCase());

    // Group filter
    const groupMatch =
      filters.group === '' ||
      (element.group && element.group.toString() === filters.group);

    // Period filter
    const periodMatch =
      filters.period === '' ||
      (element.period && element.period.toString() === filters.period);

    return searchMatch && categoryMatch && phaseMatch && groupMatch && periodMatch;
  });

  if (loading) {
    return <LoadingSpinner />;
  }

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen p-4">
        <div className="bg-red-100 dark:bg-red-900 border border-red-400 text-red-700 dark:text-red-200 px-4 py-3 rounded relative" role="alert">
          <strong className="font-bold">{t('common.error')}:</strong>
          <span className="block sm:inline"> {error}</span>
        </div>
        <button
          onClick={() => window.location.reload()}
          className="mt-4 bg-blue-500 hover:bg-blue-700 text-white font-bold py-2 px-4 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label={t('common.retry')}
        >
          {t('common.retry')}
        </button>
      </div>
    );
  }

  return (
    <div ref={pageRef} className="container mx-auto px-4 py-8">
      <h1
        ref={titleRef}
        className="text-3xl font-bold text-center mb-8"
        id="periodic-table-title"
        style={{ opacity: 0.9, transform: 'translateY(0)' }}
      >
        {t('periodicTable.title')}
      </h1>

      <div
        ref={controlsRef}
        className="controls-container mb-6"
        aria-labelledby="periodic-table-title"
        style={{ opacity: 0.9, transform: 'translateY(0)' }}
      >
        <div className="flex flex-col md:flex-row gap-4 justify-between">
          <SearchBar
            searchTerm={searchTerm}
            onSearch={handleSearch}
          />
          <FilterBar
            filters={filters}
            onFilterChange={handleFilterChange}
            onReset={resetFilters}
          />
        </div>
      </div>

      <div
        ref={tableRef}
        className="periodic-table-container overflow-x-auto flex justify-center"
        aria-labelledby="periodic-table-title"
        style={{ opacity: 0.9, transform: 'translateY(0)' }}
      >
        <ElementGrid
          elements={filteredElements}
          onElementClick={handleElementClick}
        />
      </div>

      {/* Element Details Modal - Using PortalModal */}
      <PortalModal
        isOpen={showModal && selectedElement !== null}
        onClose={() => {
          console.log("Modal close requested");
          setShowModal(false);
          setSelectedElement(null);
        }}
      >
        {selectedElement && (
          <ElementDetailsContent
            key={`element-details-${selectedElement.number}`}
            element={selectedElement}
            onClose={() => {
              console.log("Element details close button clicked");
              setShowModal(false);
              setSelectedElement(null);
            }}
            onCompare={() => setShowCompareModal(true)}
          />
        )}
      </PortalModal>

      {/* Element Compare Modal - Using PortalModal */}
      <PortalModal
        isOpen={showCompareModal}
        onClose={() => {
          console.log("Compare modal close requested from backdrop click");
          // Don't clear the compare list when just closing the modal
          setShowCompareModal(false);
        }}
      >
        <ElementCompareContent
          key={`element-compare-${Date.now()}`}
          onClose={() => {
            console.log("Compare modal close button clicked");
            setShowCompareModal(false);
          }}
        />
      </PortalModal>

      {/* Accessibility announcement for screen readers when filters change */}
      <div className="sr-only" aria-live="polite">
        {filteredElements.length === 1
          ? t('periodicTable.accessibility.oneElementFound')
          : t('periodicTable.accessibility.elementsFound', { count: filteredElements.length })}
      </div>
    </div>
  );
};

export default PeriodicTable;
