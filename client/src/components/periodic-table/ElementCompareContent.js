import React, { useState, useContext, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { ElementContext } from '../../context/ElementContext';

/**
 * A simplified version of ElementCompare that doesn't handle modal functionality
 * This component only renders the content inside the modal
 */
const ElementCompareContent = ({ onClose, handleClearAll }) => {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState('properties');
  const { compareElements, removeFromCompare, clearCompare } = useContext(ElementContext);

  // Log when component mounts and when compareElements changes
  useEffect(() => {
    console.log("ElementCompareContent mounted or compareElements changed");
    console.log("Current compareElements:", compareElements);
  }, [compareElements]);

  // Function to handle clearing all elements
  const handleClearAllElements = () => {
    console.log("Clear All button clicked in ElementCompareContent");

    try {
      // First clear the elements using the context function
      clearCompare();

      // Also directly clear localStorage as a fallback
      localStorage.removeItem('compareElements');

      // Dispatch a global event to ensure the clear happens
      window.dispatchEvent(new Event('clearCompare'));

      // Force a DOM update by adding a class to the button
      const button = document.getElementById('clear-all-button');
      if (button) {
        button.classList.add('clicked');
        button.textContent = 'Cleared!';
      }

      // Then close the modal with a slight delay
      setTimeout(() => {
        if (typeof onClose === 'function') {
          console.log("Closing modal after clearing elements");
          onClose();
        }
      }, 300);
    } catch (error) {
      console.error("Error in handleClearAllElements:", error);

      // Fallback: Just close the modal and force a page reload
      if (typeof onClose === 'function') {
        onClose();
      }

      // Last resort: Force a page reload
      setTimeout(() => {
        window.location.reload();
      }, 500);
    }
  };

  // Handle tab change
  const handleTabChange = (tab) => {
    if (tab === activeTab) return;
    console.log("Changing tab to:", tab);
    setActiveTab(tab);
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
    if (mass % 1 !== 0) {
      return mass.toFixed(4).replace(/\.?0+$/, '');
    }
    return mass;
  };

  return (
    <div className="p-3 sm:p-4 md:p-6">
      <div className="flex justify-between items-center mb-4 sm:mb-6">
        <h2 id="compare-elements-title" className="text-2xl sm:text-3xl font-bold">
          {t('periodicTable.compare.title')}
        </h2>
        <div className="flex items-center space-x-2">
          <button
            id="clear-all-button"
            onClick={(e) => {
              // Visual feedback
              e.target.textContent = 'Clearing...';
              e.target.style.backgroundColor = '#4CAF50'; // Green
              e.target.style.transform = 'scale(0.95)';
              e.target.disabled = true; // Prevent multiple clicks

              // Direct approach: Clear localStorage
              localStorage.removeItem('compareElements');

              // Call the handler
              handleClearAllElements();

              // Fallback: Force reload if needed
              setTimeout(() => {
                if (compareElements.length > 0) {
                  console.log("Fallback: Force reload");
                  window.location.reload();
                }
              }, 500);
            }}
            className="text-sm bg-red-500 text-white px-3 py-1.5 rounded hover:bg-red-600 transition-all duration-300 font-medium"
            style={{
              transform: 'scale(1)',
              boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
            }}
            aria-label={t('periodicTable.compare.clearAll')}
          >
            {t('periodicTable.compare.clearAll')}
          </button>
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 transition-colors focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full p-1"
            aria-label={t('accessibility.closeModal')}
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
            </svg>
          </button>
        </div>
      </div>

      {compareElements.length === 0 ? (
        <div className="text-center py-8">
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {t('periodicTable.compare.noElements')}
          </p>
          <button
            onClick={onClose}
            className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded transition-colors"
          >
            {t('periodicTable.compare.addElements')}
          </button>
        </div>
      ) : (
        <div>
          {/* Tab navigation */}
          <div className="border-b border-gray-200 dark:border-gray-700 mb-4">
            <nav className="flex space-x-4" aria-label="Compare tabs">
              <button
                onClick={() => handleTabChange('properties')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'properties'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
                aria-selected={activeTab === 'properties'}
                role="tab"
              >
                {t('periodicTable.compare.tabs.properties')}
              </button>
              <button
                onClick={() => handleTabChange('chart')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'chart'
                    ? 'border-blue-500 text-blue-600 dark:text-blue-400'
                    : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                }`}
                aria-selected={activeTab === 'chart'}
                role="tab"
              >
                {t('periodicTable.compare.tabs.chart')}
              </button>
            </nav>
          </div>

          {activeTab === 'properties' ? (
            /* Element comparison cards */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {compareElements.map((element) => (
                <div
                  key={element.number}
                  className="border border-gray-200 dark:border-gray-700 rounded-lg overflow-hidden shadow-sm hover:shadow-md transition-shadow"
                >
                  <div className={`${getCategoryClass(element.category)} p-3 flex justify-between items-center`}>
                    <div className="flex items-center">
                      <div className="text-2xl font-bold mr-2">{element.symbol}</div>
                      <div className="text-sm">{element.name}</div>
                    </div>
                    <button
                      onClick={() => removeFromCompare(element.number)}
                      className="text-gray-600 hover:text-gray-800 dark:text-gray-400 dark:hover:text-gray-200"
                      aria-label={`Remove ${element.name} from comparison`}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                      </svg>
                    </button>
                  </div>
                  <div className="p-3">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.atomicNumber')}</div>
                      <div className="font-medium">{element.number}</div>

                      <div className="text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.atomicMass')}</div>
                      <div className="font-medium">{formatAtomicMass(element.atomic_mass)}</div>

                      <div className="text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.category')}</div>
                      <div className="font-medium">{element.category}</div>

                      <div className="text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.state')}</div>
                      <div className="font-medium">{element.phase || t('common.unknown')}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            /* Chart comparison view */
            <div className="bg-white dark:bg-gray-800 rounded-lg p-4 shadow-sm">
              <h3 className="text-lg font-medium mb-4">{t('periodicTable.compare.tabs.chart')}</h3>
              <div className="space-y-4">
                {/* Calculate grid columns based on number of elements */}
                {(() => {
                  // Create the property rows
                  const properties = [
                    { name: t('periodicTable.elementDetails.atomicMass'), key: 'atomic_mass', format: (val) => formatAtomicMass(val) },
                    { name: t('periodicTable.elementDetails.electronegativity'), key: 'electronegativity_pauling', format: (val) => val || '-' },
                    { name: t('periodicTable.elementDetails.density'), key: 'density', format: (val) => val ? `${val} g/cm³` : '-' },
                    { name: t('periodicTable.elementDetails.meltingPoint'), key: 'melt', format: (val) => val ? `${val} K` : '-' },
                    { name: t('periodicTable.elementDetails.boilingPoint'), key: 'boil', format: (val) => val ? `${val} K` : '-' },
                    { name: t('periodicTable.elementDetails.category'), key: 'category', format: (val) => val || '-' },
                    { name: t('periodicTable.elementDetails.group'), key: 'group', format: (val) => val || '-' },
                    { name: t('periodicTable.elementDetails.period'), key: 'period', format: (val) => val || '-' }
                  ];

                  return (
                    <>
                      {/* Header row with element symbols */}
                      <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                        <div className="font-medium">{t('periodicTable.elementDetails.property')}</div>
                        {compareElements.map((element, index) => (
                          <div key={index} className="font-medium text-center">{element.symbol}</div>
                        ))}
                      </div>

                      {/* Property rows */}
                      {properties.map((prop, propIndex) => (
                        <div key={propIndex} className="grid grid-cols-2 md:grid-cols-3 gap-4">
                          <div>{prop.name}</div>
                          {compareElements.map((element, elemIndex) => (
                            <div key={elemIndex} className="text-center">
                              {prop.format(element[prop.key])}
                            </div>
                          ))}
                        </div>
                      ))}
                    </>
                  );
                })()}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default ElementCompareContent;
