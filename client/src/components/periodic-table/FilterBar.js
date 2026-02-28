import React, { useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';

const FilterBar = ({ filters, onFilterChange, onReset }) => {
  const { t } = useTranslation();
  const filterBarRef = useRef(null);

  useEffect(() => {
    // Animate filter options on mount
    gsap.fromTo(
      filterBarRef.current.querySelectorAll('select, button'),
      { y: -10, opacity: 0 },
      { 
        y: 0, 
        opacity: 1, 
        duration: 0.5, 
        stagger: 0.1,
        ease: 'power2.out'
      }
    );
  }, []);

  // Categories for the filter
  const categories = [
    { value: '', label: t('common.all') },
    { value: 'alkali metal', label: t('periodicTable.categories.alkaliMetal') },
    { value: 'alkaline earth metal', label: t('periodicTable.categories.alkalineEarthMetal') },
    { value: 'transition metal', label: t('periodicTable.categories.transitionMetal') },
    { value: 'post-transition metal', label: t('periodicTable.categories.postTransitionMetal') },
    { value: 'metalloid', label: t('periodicTable.categories.metalloid') },
    { value: 'polyatomic nonmetal', label: t('periodicTable.categories.nonmetal') },
    { value: 'diatomic nonmetal', label: t('periodicTable.categories.nonmetal') },
    { value: 'noble gas', label: t('periodicTable.categories.nobleGas') },
    { value: 'lanthanide', label: t('periodicTable.categories.lanthanide') },
    { value: 'actinide', label: t('periodicTable.categories.actinide') },
    { value: 'halogen', label: t('periodicTable.categories.halogen') }
  ];

  // Phases for the filter
  const phases = [
    { value: '', label: t('common.all') },
    { value: 'Solid', label: t('periodicTable.states.solid') },
    { value: 'Liquid', label: t('periodicTable.states.liquid') },
    { value: 'Gas', label: t('periodicTable.states.gas') }
  ];

  // Groups for the filter (1-18)
  const groups = [
    { value: '', label: t('common.all') },
    ...Array.from({ length: 18 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))
  ];

  // Periods for the filter (1-7)
  const periods = [
    { value: '', label: t('common.all') },
    ...Array.from({ length: 7 }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))
  ];

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    onFilterChange(name, value);
    
    // Animate the changed filter
    gsap.fromTo(
      e.target,
      { scale: 0.95 },
      { scale: 1, duration: 0.3, ease: 'elastic.out(1, 0.3)' }
    );
  };

  const handleReset = () => {
    onReset();
    
    // Animate all filters on reset
    gsap.fromTo(
      filterBarRef.current.querySelectorAll('select'),
      { scale: 0.95 },
      { scale: 1, duration: 0.3, stagger: 0.05, ease: 'elastic.out(1, 0.3)' }
    );
  };

  return (
    <div ref={filterBarRef} className="flex flex-wrap gap-2 items-center">
      <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
        {t('periodicTable.filters.title')}:
      </div>
      
      {/* Category Filter */}
      <select
        name="category"
        value={filters.category}
        onChange={handleFilterChange}
        className="block w-full sm:w-auto pl-3 pr-10 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
      >
        <optgroup label={t('periodicTable.filters.category')}>
          {categories.map((category) => (
            <option key={category.value} value={category.value}>
              {category.label}
            </option>
          ))}
        </optgroup>
      </select>
      
      {/* Phase Filter */}
      <select
        name="phase"
        value={filters.phase}
        onChange={handleFilterChange}
        className="block w-full sm:w-auto pl-3 pr-10 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
      >
        <optgroup label={t('periodicTable.filters.state')}>
          {phases.map((phase) => (
            <option key={phase.value} value={phase.value}>
              {phase.label}
            </option>
          ))}
        </optgroup>
      </select>
      
      {/* Group Filter */}
      <select
        name="group"
        value={filters.group}
        onChange={handleFilterChange}
        className="block w-full sm:w-auto pl-3 pr-10 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
      >
        <optgroup label={t('periodicTable.filters.group')}>
          {groups.map((group) => (
            <option key={group.value} value={group.value}>
              {group.label}
            </option>
          ))}
        </optgroup>
      </select>
      
      {/* Period Filter */}
      <select
        name="period"
        value={filters.period}
        onChange={handleFilterChange}
        className="block w-full sm:w-auto pl-3 pr-10 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
      >
        <optgroup label={t('periodicTable.filters.period')}>
          {periods.map((period) => (
            <option key={period.value} value={period.value}>
              {period.label}
            </option>
          ))}
        </optgroup>
      </select>
      
      {/* Reset Button */}
      <button
        onClick={handleReset}
        className="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
      >
        {t('periodicTable.filters.reset')}
      </button>
    </div>
  );
};

export default FilterBar;
