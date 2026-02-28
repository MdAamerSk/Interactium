import React, { useContext, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';
import { ElementContext } from '../../context/ElementContext';
import { modalCloseAnimation } from '../../animations/transitions';
import { useReducedMotionPreference } from '../../animations/motionPreferences';

const ElementCompare = ({ onClose }) => {
  const { t } = useTranslation();
  const { compareElements, removeFromCompare, clearCompare } = useContext(ElementContext);
  const modalRef = useRef(null);
  const contentRef = useRef(null);
  const prefersReducedMotion = useReducedMotionPreference();

  // Handle close function with simplified approach
  const handleClose = () => {
    console.log("Closing compare modal");

    // Simply call onClose without any DOM manipulation
    if (typeof onClose === 'function') {
      // Kill any GSAP animations that might be running
      gsap.killTweensOf("*");

      // Use setTimeout to ensure we're outside of any React rendering cycle
      setTimeout(() => {
        onClose();
      }, 0);
    }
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

  // Render a property comparison row
  const renderComparisonRow = (label, property, unit = '') => {
    const values = compareElements.map(element => {
      const value = element[property];
      return value !== undefined && value !== null ? `${value}${unit}` : '-';
    });

    const areEqual = values.every(v => v === values[0]);

    return (
      <tr className="border-b dark:border-gray-700">
        <td className="py-2 px-4 font-medium">{label}</td>
        {values.map((value, index) => (
          <td
            key={index}
            className={`py-2 px-4 ${areEqual ? '' : 'font-medium'} ${
              areEqual ? 'text-gray-600 dark:text-gray-400' : 'text-black dark:text-white'
            }`}
          >
            {value}
          </td>
        ))}
      </tr>
    );
  };

  return (
    <div
      ref={(el) => {
        modalRef.current = el;
        contentRef.current = el;
      }}
    >
      <div className="p-3 sm:p-4 md:p-6">
        <div className="flex justify-between items-center mb-4 sm:mb-6">
          <h2 className="text-xl sm:text-2xl font-bold">
            {t('periodicTable.compareElements')}
          </h2>
          <div className="flex space-x-2">
            <button
              onClick={clearCompare}
              className="px-2 sm:px-3 py-1 bg-gray-200 dark:bg-gray-700 rounded-md text-xs sm:text-sm hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              {t('common.clear')}
            </button>
            <button
              onClick={handleClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 rounded-full p-1"
              aria-label={t('accessibility.closeModal')}
            >
              <svg className="w-5 h-5 sm:w-6 sm:h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
              </svg>
            </button>
          </div>
        </div>

        {compareElements.length === 0 ? (
            <div className="text-center py-6 sm:py-8">
              <p className="text-gray-600 dark:text-gray-400 mb-4 text-sm sm:text-base">
                {t('periodicTable.noElementsToCompare')}
              </p>
              <button
                onClick={handleClose}
                className="px-3 sm:px-4 py-1.5 sm:py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors text-sm sm:text-base focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
              >
                {t('common.close')}
              </button>
            </div>
          ) : (
            <>
              {/* Element headers */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 sm:gap-4 mb-4 sm:mb-6">
                <div className="hidden sm:block md:col-span-1">
                  {/* Empty cell for property labels */}
                </div>
                {compareElements.map((element, index) => (
                  <div key={index} className="relative">
                    <div className={`${getCategoryClass(element.category)} p-3 sm:p-4 rounded-lg text-center`}>
                      <div className="text-xs">{element.number}</div>
                      <div className="text-2xl sm:text-3xl font-bold">{element.symbol}</div>
                      <div className="text-xs sm:text-sm font-medium">{element.name}</div>
                      <div className="text-xs">{formatAtomicMass(element.atomic_mass)}</div>
                      <div className="flex items-center justify-center mt-1 sm:mt-2">
                        <span className={`phase-indicator ${getPhaseColor(element.phase)}`}></span>
                        <span className="text-xs">{element.phase || '-'}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => removeFromCompare(element.number)}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-5 h-5 sm:w-6 sm:h-6 flex items-center justify-center hover:bg-red-600 transition-colors"
                      aria-label="Remove element"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>

              {/* Comparison table */}
              <div className="overflow-x-auto rounded-lg shadow-sm border border-gray-200 dark:border-gray-700">
                <table className="w-full text-sm">
                  <thead className="bg-gray-50 dark:bg-gray-800">
                    <tr>
                      <th className="py-2 px-3 sm:px-4 text-left font-medium text-gray-700 dark:text-gray-300">Property</th>
                      {compareElements.map((element, index) => (
                        <th key={index} className="py-2 px-3 sm:px-4 text-left font-medium text-gray-700 dark:text-gray-300 hidden sm:table-cell">
                          {element.symbol}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                    {/* Mobile view - one row per property per element */}
                    <tr className="sm:hidden">
                      <td colSpan="3" className="p-0">
                        {compareElements.map((element, elementIndex) => (
                          <div key={elementIndex} className="mb-4 last:mb-0">
                            <div className="bg-gray-100 dark:bg-gray-700 py-1 px-3 font-medium">{element.symbol}</div>
                            <table className="w-full">
                              <tbody>
                                <tr className="border-b dark:border-gray-700">
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400 w-1/2">{t('periodicTable.elementDetails.category')}</td>
                                  <td className="py-2 px-3 font-medium">{element.category || '-'}</td>
                                </tr>
                                <tr className="border-b dark:border-gray-700">
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.group')}</td>
                                  <td className="py-2 px-3 font-medium">{element.group || '-'}</td>
                                </tr>
                                <tr className="border-b dark:border-gray-700">
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.period')}</td>
                                  <td className="py-2 px-3 font-medium">{element.period || '-'}</td>
                                </tr>
                                <tr className="border-b dark:border-gray-700">
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.block')}</td>
                                  <td className="py-2 px-3 font-medium">{element.block || '-'}</td>
                                </tr>
                                <tr className="border-b dark:border-gray-700">
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.density')}</td>
                                  <td className="py-2 px-3 font-medium">{element.density ? `${element.density} g/cm³` : '-'}</td>
                                </tr>
                                <tr className="border-b dark:border-gray-700">
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.meltingPoint')}</td>
                                  <td className="py-2 px-3 font-medium">{element.melt ? `${element.melt} K` : '-'}</td>
                                </tr>
                                <tr className="border-b dark:border-gray-700">
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.boilingPoint')}</td>
                                  <td className="py-2 px-3 font-medium">{element.boil ? `${element.boil} K` : '-'}</td>
                                </tr>
                                <tr className="border-b dark:border-gray-700">
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.electronegativity')}</td>
                                  <td className="py-2 px-3 font-medium">{element.electronegativity_pauling || '-'}</td>
                                </tr>
                                <tr>
                                  <td className="py-2 px-3 text-gray-600 dark:text-gray-400">{t('periodicTable.elementDetails.electronAffinity')}</td>
                                  <td className="py-2 px-3 font-medium">{element.electron_affinity ? `${element.electron_affinity} kJ/mol` : '-'}</td>
                                </tr>
                              </tbody>
                            </table>
                          </div>
                        ))}
                      </td>
                    </tr>

                    {/* Desktop view - standard comparison table */}
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.category')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.category || '-'}</td>
                      ))}
                    </tr>
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.group')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.group || '-'}</td>
                      ))}
                    </tr>
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.period')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.period || '-'}</td>
                      ))}
                    </tr>
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.block')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.block || '-'}</td>
                      ))}
                    </tr>
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.density')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.density ? `${element.density} g/cm³` : '-'}</td>
                      ))}
                    </tr>
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.meltingPoint')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.melt ? `${element.melt} K` : '-'}</td>
                      ))}
                    </tr>
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.boilingPoint')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.boil ? `${element.boil} K` : '-'}</td>
                      ))}
                    </tr>
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.electronegativity')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.electronegativity_pauling || '-'}</td>
                      ))}
                    </tr>
                    <tr className="hidden sm:table-row">
                      <td className="py-2 px-3 sm:px-4 font-medium">{t('periodicTable.elementDetails.electronAffinity')}</td>
                      {compareElements.map((element, index) => (
                        <td key={index} className="py-2 px-3 sm:px-4 font-medium">{element.electron_affinity ? `${element.electron_affinity} kJ/mol` : '-'}</td>
                      ))}
                    </tr>
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ElementCompare;
