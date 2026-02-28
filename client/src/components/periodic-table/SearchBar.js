import React, { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import gsap from 'gsap';

const SearchBar = ({ searchTerm, onSearch }) => {
  const { t } = useTranslation();
  const [localSearchTerm, setLocalSearchTerm] = useState(searchTerm);
  const inputRef = useRef(null);
  const iconRef = useRef(null);

  useEffect(() => {
    setLocalSearchTerm(searchTerm);
  }, [searchTerm]);

  useEffect(() => {
    // Animate search icon on mount
    gsap.fromTo(
      iconRef.current,
      { rotate: -45, scale: 0.8 },
      { rotate: 0, scale: 1, duration: 0.5, ease: 'elastic.out(1, 0.3)' }
    );
  }, []);

  const handleInputChange = (e) => {
    const value = e.target.value;
    setLocalSearchTerm(value);
    onSearch(value);
    
    // Animate search icon on input
    gsap.to(iconRef.current, {
      rotate: value ? 15 : 0,
      scale: value ? 1.1 : 1,
      duration: 0.3,
      ease: 'power2.out'
    });
  };

  const handleClear = () => {
    setLocalSearchTerm('');
    onSearch('');
    inputRef.current.focus();
    
    // Animate search icon on clear
    gsap.to(iconRef.current, {
      rotate: 0,
      scale: 1,
      duration: 0.3,
      ease: 'power2.out'
    });
  };

  return (
    <div className="relative w-full md:w-64">
      <div className="relative">
        <div ref={iconRef} className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg className="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          ref={inputRef}
          type="text"
          value={localSearchTerm}
          onChange={handleInputChange}
          className="block w-full pl-10 pr-10 py-2 border border-gray-300 dark:border-gray-600 rounded-md leading-5 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm transition duration-150 ease-in-out"
          placeholder={t('periodicTable.search')}
        />
        {localSearchTerm && (
          <button
            onClick={handleClear}
            className="absolute inset-y-0 right-0 pr-3 flex items-center"
            aria-label="Clear search"
          >
            <svg className="h-5 w-5 text-gray-400 hover:text-gray-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
};

export default SearchBar;
